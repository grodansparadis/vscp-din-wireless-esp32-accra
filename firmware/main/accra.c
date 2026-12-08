/*
  accra.c - VSCP Accra counter module for the ESP32: the node

  The VSCP firmware (vscp-firmware, vscp-firmware-level2.c) runs in one task,
  the VSCP core task. It runs as a Level I node when the transport is CAN
  (nickname discovery, CAN4VSCP frames) and as a Level II node when the
  transport is Wi-Fi. It handles the VSCP protocol (register read/write, ...),
  runs the decision matrix and does the Accra work:

   - four counter channels, counted by GPIO interrupts
   - frequency (pulses per second) for each channel
   - counter and frequency alarms with hysteresis
   - counter, frequency and linearized measurement events at set intervals

  Events from the transports come in through a queue (vscp_core_post) and
  events from the node are given to the active transport(s).

  This file is part of the VSCP (https://www.vscp.org)

  The MIT License (MIT)
  Copyright (C) 2022-2026 Ake Hedman, the VSCP project <info@vscp.org>
*/

#include <string.h>
#include <sys/time.h>

#include <freertos/FreeRTOS.h>
#include <freertos/queue.h>
#include <freertos/task.h>

#include <driver/gpio.h>
#include <esp_attr.h>
#include <esp_log.h>
#include <esp_netif.h>
#include <esp_system.h>
#include <esp_timer.h>
#include <nvs.h>
#include <sdkconfig.h>

#include "vscp-compiler.h"
#include "vscp-projdefs.h"

#include <vscp-class.h>
#include <vscp-crc.h>
#include <vscp-firmware-helper.h>
#include <vscp-firmware-level2.h>
#include <vscp-type.h>
#include <vscp.h>

#include "accra.h"

static const char *TAG = "accra";

#define CORE_QUEUE_SIZE    32
#define CORE_TASK_STACK    8192
#define CORE_TASK_PRIORITY 5
#define CORE_LOOP_MS       5 // Longest wait for an event; also the button poll interval

#define NVS_NAMESPACE    "accra"
#define NVS_KEY_REGS     "regs"
#define NVS_KEY_COUNTERS "counters"
#define REGS_VERSION     1

#define NICKNAME_FREE 0xffff // No nickname (Level I nickname discovery)

// Saved registers. The register pages are kept as they are read and
// written (multi byte values MSB first).
typedef struct {
  uint8_t version; // REGS_VERSION
  uint8_t pg0[REG0_COUNT];
  uint8_t pg1[REG1_COUNT];
  uint8_t pg2[REG2_COUNT];
  uint8_t dm[ACCRA_DM_ROWS * ACCRA_DM_ROW_SIZE];
  uint8_t user_id[5];
  uint16_t nickname;
} accra_regs_t;

static accra_regs_t s_regs;

// A counter channel. Written by the input interrupt and the core task (under s_mux).
typedef struct {
  uint32_t counter; // The counter (registers 18-33)
  uint32_t pulses;  // All pulses on the input, also when the counter is disabled (frequency)
  int64_t last_us;  // Time of the last pulse (debounce)
  uint8_t ctrl;     // Copy of the counter control register
  uint32_t reload;  // Copy of the reload value
  uint8_t gpio;
} channel_t;

static channel_t s_ch[ACCRA_CHANNELS];
static portMUX_TYPE s_mux               = portMUX_INITIALIZER_UNLOCKED;
static volatile int64_t s_debounce_us   = 0;
static const int s_gpio[ACCRA_CHANNELS] = { CONFIG_ACCRA_CH0_GPIO,
                                            CONFIG_ACCRA_CH1_GPIO,
                                            CONFIG_ACCRA_CH2_GPIO,
                                            CONFIG_ACCRA_CH3_GPIO };

// Per channel state of the one second work
static uint32_t s_frequency[ACCRA_CHANNELS];   // Pulses per second (page 1, 0-15)
static uint32_t s_last_pulses[ACCRA_CHANNELS]; // Pulse count at the last frequency calculation
static uint8_t s_counter_alarm[ACCRA_CHANNELS];   // Counter alarm is active
static uint8_t s_freq_low_alarm[ACCRA_CHANNELS];  // Frequency low alarm is active
static uint8_t s_freq_high_alarm[ACCRA_CHANNELS]; // Frequency high alarm is active
static uint8_t s_counter_reports[ACCRA_CHANNELS]; // Seconds since the last report
static uint8_t s_freq_reports[ACCRA_CHANNELS];
static uint8_t s_meas_reports[ACCRA_CHANNELS];

static int s_transport;
static QueueHandle_t s_queue;
static vscp_frmw2_firmware_context_t s_fw;

static int s_save_pending;   // Registers changed and not saved yet
static uint32_t s_save_time; // Time of the last change
static volatile int s_restart_requested;
static volatile uint32_t s_ip_addr; // IPv4 address, network byte order (set by the Wi-Fi code)

// ****************************************************************************
//                                  Helpers
// ****************************************************************************

static uint32_t
millis(void)
{
  return (uint32_t) (esp_timer_get_time() / 1000);
}

static uint32_t
get_u32(const uint8_t *p)
{
  return ((uint32_t) p[0] << 24) | ((uint32_t) p[1] << 16) | ((uint32_t) p[2] << 8) | p[3];
}

static uint16_t
get_u16(const uint8_t *p)
{
  return (uint16_t) ((p[0] << 8) | p[1]);
}

static void
put_u32(uint8_t *p, uint32_t v)
{
  p[0] = (v >> 24) & 0xff;
  p[1] = (v >> 16) & 0xff;
  p[2] = (v >> 8) & 0xff;
  p[3] = v & 0xff;
}

static void
put_u16(uint8_t *p, uint16_t v)
{
  p[0] = (v >> 8) & 0xff;
  p[1] = v & 0xff;
}

// IEEE 754 single precision, MSB first
static float
get_float(const uint8_t *p)
{
  uint32_t bits = get_u32(p);
  float f;
  memcpy(&f, &bits, sizeof(f));
  return f;
}

uint64_t
vscp_core_timestamp_ns(void)
{
  struct timeval tv;
  gettimeofday(&tv, NULL);
  if (tv.tv_sec > 1600000000) { // The time is set (SNTP)
    return (uint64_t) tv.tv_sec * 1000000000ull + (uint64_t) tv.tv_usec * 1000ull;
  }
  return (uint64_t) esp_timer_get_time() * 1000ull;
}

const uint8_t *
vscp_core_guid(void)
{
  return s_fw.guid;
}

void
vscp_core_set_ip(uint32_t addr)
{
  s_ip_addr = addr; // Copied to the firmware context by the core task
}

void
vscp_core_request_restart(void)
{
  s_restart_requested = 1;
}

int
vscp_core_post(vscp_event_t *pev)
{
  if (NULL == pev) {
    return VSCP_ERROR_INVALID_POINTER;
  }
  if ((NULL == s_queue) || (pdTRUE != xQueueSend(s_queue, &pev, 0))) {
    return VSCP_ERROR_FIFO_FULL; // The caller still owns the event
  }
  return VSCP_ERROR_SUCCESS;
}

// ****************************************************************************
//                                 Counting
// ****************************************************************************

// One step of a counter (s_mux held)
static inline void IRAM_ATTR
count_step(channel_t *ch)
{
  if (ch->ctrl & COUNTER_CTRL_DIRECTION) {
    ch->counter--;
  }
  else {
    ch->counter++;
  }
  // Reload on zero (counting down to zero or counting up and wrapping)
  if ((0 == ch->counter) && (ch->ctrl & COUNTER_CTRL_RELOAD_ZERO)) {
    ch->counter = ch->reload;
  }
}

// A pulse on a counter input
static void IRAM_ATTR
input_isr(void *arg)
{
  channel_t *ch = (channel_t *) arg;
  int64_t now   = esp_timer_get_time();

  portENTER_CRITICAL_ISR(&s_mux);
  if ((0 == s_debounce_us) || ((now - ch->last_us) >= s_debounce_us)) {
    ch->last_us = now;
    ch->pulses++;
    if (ch->ctrl & COUNTER_CTRL_ENABLED) {
      count_step(ch);
    }
  }
  portEXIT_CRITICAL_ISR(&s_mux);
}

static uint32_t
counter_get(int i)
{
  portENTER_CRITICAL(&s_mux);
  uint32_t v = s_ch[i].counter;
  portEXIT_CRITICAL(&s_mux);
  return v;
}

static void
counter_set(int i, uint32_t v)
{
  portENTER_CRITICAL(&s_mux);
  s_ch[i].counter = v;
  portEXIT_CRITICAL(&s_mux);
}

// Reset: the reload value if reload on zero is set, else zero
static void
counter_reset(int i)
{
  portENTER_CRITICAL(&s_mux);
  s_ch[i].counter = (s_ch[i].ctrl & COUNTER_CTRL_RELOAD_ZERO) ? s_ch[i].reload : 0;
  portEXIT_CRITICAL(&s_mux);
}

// Copy the control register and reload value the interrupt uses
static void
channels_update(void)
{
  portENTER_CRITICAL(&s_mux);
  for (int i = 0; i < ACCRA_CHANNELS; i++) {
    s_ch[i].ctrl   = s_regs.pg0[REG0_CTRL_COUNTER_CH0 + i];
    s_ch[i].reload = get_u32(&s_regs.pg0[REG0_COUNTER_RELOAD_CH0 + 4 * i]);
  }
  s_debounce_us = (int64_t) s_regs.pg0[REG0_DEBOUNCE] * 1000;
  portEXIT_CRITICAL(&s_mux);
}

static void
inputs_init(void)
{
  ESP_ERROR_CHECK(gpio_install_isr_service(0));
  for (int i = 0; i < ACCRA_CHANNELS; i++) {
    s_ch[i].gpio          = s_gpio[i];
    gpio_config_t io_conf = {
      .pin_bit_mask = 1ULL << s_gpio[i],
      .mode         = GPIO_MODE_INPUT,
#ifdef CONFIG_ACCRA_INPUT_PULLUP
      .pull_up_en = GPIO_PULLUP_ENABLE,
#else
      .pull_up_en = GPIO_PULLUP_DISABLE,
#endif
      .pull_down_en = GPIO_PULLDOWN_DISABLE,
#ifdef CONFIG_ACCRA_COUNT_FALLING_EDGE
      .intr_type = GPIO_INTR_NEGEDGE,
#else
      .intr_type = GPIO_INTR_POSEDGE,
#endif
    };
    ESP_ERROR_CHECK(gpio_config(&io_conf));
    ESP_ERROR_CHECK(gpio_isr_handler_add(s_gpio[i], input_isr, &s_ch[i]));
  }
}

// ****************************************************************************
//                              Saved registers
// ****************************************************************************

static void
regs_defaults(void)
{
  uint16_t nickname = s_regs.nickname;
  uint8_t transport = s_regs.pg0[REG0_TRANSPORT];
  int keep          = (REGS_VERSION == s_regs.version); // Restore defaults keeps nickname and transport

  memset(&s_regs, 0, sizeof(s_regs));
  s_regs.version = REGS_VERSION;
  for (int i = 0; i < ACCRA_CHANNELS; i++) {
    s_regs.pg0[REG0_CH0_SUBZONE + i]      = i;
    s_regs.pg0[REG0_CTRL_COUNTER_CH0 + i] = COUNTER_CTRL_ENABLED;
    s_regs.pg0[REG0_CTRL_FREQ_CH0 + i]    = FREQ_CTRL_ENABLED;
    put_u16(&s_regs.pg0[REG0_COUNTER_HYST_CH0 + 2 * i], DEFAULT_COUNTER_HYSTERESIS);
    put_u16(&s_regs.pg1[REG1_FREQ_HYST_CH0 + 2 * i], DEFAULT_FREQ_HYSTERESIS);
    s_regs.pg0[REG0_LIN_CLASS_CH0 + 3 * i] = VSCP_CLASS1_MEASUREMENT; // As in the MDF
  }
  if (keep) {
    s_regs.nickname                = nickname;
    s_regs.pg0[REG0_TRANSPORT] = transport;
  }
  else {
    s_regs.nickname = NICKNAME_FREE;
#ifdef CONFIG_ACCRA_TRANSPORT_DEFAULT_WIFI
    s_regs.pg0[REG0_TRANSPORT] = ACCRA_TRANSPORT_WIFI;
#else
    s_regs.pg0[REG0_TRANSPORT] = ACCRA_TRANSPORT_CAN;
#endif
  }
}

static void
regs_load(void)
{
  nvs_handle_t h;
  size_t size = sizeof(s_regs);
  if ((ESP_OK == nvs_open(NVS_NAMESPACE, NVS_READONLY, &h))) {
    esp_err_t rv = nvs_get_blob(h, NVS_KEY_REGS, &s_regs, &size);
    nvs_close(h);
    if ((ESP_OK == rv) && (sizeof(s_regs) == size) && (REGS_VERSION == s_regs.version)) {
      return;
    }
  }
  ESP_LOGI(TAG, "No saved registers, using the defaults");
  memset(&s_regs, 0, sizeof(s_regs));
  regs_defaults();
}

static void
regs_save(void)
{
  nvs_handle_t h;
  s_save_pending = 0;
  if (ESP_OK != nvs_open(NVS_NAMESPACE, NVS_READWRITE, &h)) {
    ESP_LOGE(TAG, "Failed to open NVS");
    return;
  }
  if ((ESP_OK != nvs_set_blob(h, NVS_KEY_REGS, &s_regs, sizeof(s_regs))) || (ESP_OK != nvs_commit(h))) {
    ESP_LOGE(TAG, "Failed to save the registers");
  }
  nvs_close(h);
}

// Saved a little later, so a burst of register writes is one save
static void
regs_changed(void)
{
  s_save_pending = 1;
  s_save_time    = millis();
}

// Counter values (register 100 sets how often)
static void
counters_save(void)
{
  uint32_t counters[ACCRA_CHANNELS];
  nvs_handle_t h;
  for (int i = 0; i < ACCRA_CHANNELS; i++) {
    counters[i] = counter_get(i);
  }
  if (ESP_OK != nvs_open(NVS_NAMESPACE, NVS_READWRITE, &h)) {
    return;
  }
  if ((ESP_OK != nvs_set_blob(h, NVS_KEY_COUNTERS, counters, sizeof(counters))) || (ESP_OK != nvs_commit(h))) {
    ESP_LOGE(TAG, "Failed to save the counters");
  }
  nvs_close(h);
}

static void
counters_load(void)
{
  uint32_t counters[ACCRA_CHANNELS];
  size_t size = sizeof(counters);
  nvs_handle_t h;
  if (ESP_OK != nvs_open(NVS_NAMESPACE, NVS_READONLY, &h)) {
    return;
  }
  if ((ESP_OK == nvs_get_blob(h, NVS_KEY_COUNTERS, counters, &size)) && (sizeof(counters) == size)) {
    for (int i = 0; i < ACCRA_CHANNELS; i++) {
      counter_set(i, counters[i]);
    }
    ESP_LOGI(TAG,
             "Counters restored: %lu %lu %lu %lu",
             (unsigned long) counters[0],
             (unsigned long) counters[1],
             (unsigned long) counters[2],
             (unsigned long) counters[3]);
  }
  nvs_close(h);
}

static void
counters_erase(void)
{
  nvs_handle_t h;
  if (ESP_OK == nvs_open(NVS_NAMESPACE, NVS_READWRITE, &h)) {
    nvs_erase_key(h, NVS_KEY_COUNTERS);
    nvs_commit(h);
    nvs_close(h);
  }
}

// Copy the saved values the firmware keeps in its context
static void
regs_to_context(void)
{
  s_fw.zone    = s_regs.pg0[REG0_ZONE];
  s_fw.subzone = s_regs.pg0[REG0_SUBZONE];
  memcpy(s_fw.userId, s_regs.user_id, sizeof(s_fw.userId));
  s_fw.nickname = s_regs.nickname;
  if ((ACCRA_TRANSPORT_WIFI == s_transport) && (NICKNAME_FREE == s_fw.nickname)) {
    // Level II has no nickname discovery; CLASS1.PROTOCOL register access uses this one
    s_fw.nickname = CONFIG_ACCRA_WIFI_NICKNAME;
  }
}

// ****************************************************************************
//                                  Events
// ****************************************************************************

static int
send_event(uint16_t vscp_class, uint16_t vscp_type, uint8_t priority, const uint8_t *pdata, uint8_t size)
{
  vscp_event_t ev;
  memset(&ev, 0, sizeof(ev));

  // Not before the node has a nickname (Level I)
  if (FRMW2_STATE_ACTIVE != s_fw.state) {
    return VSCP_ERROR_NOT_SUPPORTED;
  }

  if (VSCP_ERROR_SUCCESS != vscp_frmw2_setup_event(&s_fw, &ev, size)) { // Header, GUID, time, data buffer
    return VSCP_ERROR_MEMORY;
  }
  ev.head       = (ev.head & ~VSCP_HEADER_PRIORITY_MASK) | (priority & VSCP_HEADER_PRIORITY_MASK);
  ev.vscp_class = vscp_class;
  ev.vscp_type  = vscp_type;
  if (size) {
    memcpy(ev.pdata, pdata, size);
  }
  int rv = s_fw.ops->send_event(&s_fw, &ev);
  free(ev.pdata);
  return rv;
}

// CLASS1.ALARM, Alarm occurred. Index 0-3 counter, 4-7 frequency low, 8-11 frequency high
static void
send_alarm(uint8_t index)
{
  uint8_t data[3];
  data[0] = index;
  data[1] = s_regs.pg0[REG0_ZONE];
  data[2] = s_regs.pg0[REG0_CH0_SUBZONE + (index & 0x03)];
  send_event(VSCP_CLASS1_ALARM, VSCP_TYPE_ALARM_ALARM, VSCP_PRIORITY_HIGH, data, 3);
}

// CLASS1.MEASUREMENT with a 32-bit integer. Data coding 0b011 (integer), unit 0, index = channel
static void
send_integer_measurement(uint8_t vscp_type, int channel, uint32_t value)
{
  uint8_t data[5];
  data[0] = 0x60 | channel;
  put_u32(&data[1], value);
  send_event(VSCP_CLASS1_MEASUREMENT, vscp_type, VSCP_PRIORITY_NORMAL, data, 5);
}

// Linearized value y = k*x + m as a 32-bit float. Data coding 0b101 (float), unit from the setting
static void
send_linearized_measurement(int channel)
{
  uint8_t setting = s_regs.pg0[REG0_LIN_SETTING_CH0 + 3 * channel];
  float k         = get_float(&s_regs.pg2[REG2_LIN_K_CH0 + 4 * channel]);
  float m         = get_float(&s_regs.pg2[REG2_LIN_M_CH0 + 4 * channel]);
  double x        = (setting & LIN_CTRL_USE_FREQUENCY) ? (double) s_frequency[channel] : (double) counter_get(channel);
  float y         = (float) (k * x + m);

  uint32_t bits;
  memcpy(&bits, &y, sizeof(bits));

  uint8_t data[5];
  data[0] = 0xA0 | (setting & LIN_CTRL_UNIT_MASK) | channel;
  put_u32(&data[1], bits);

  uint16_t vscp_class = ((setting & LIN_CTRL_CLASS_BIT8) ? 0x100 : 0) + s_regs.pg0[REG0_LIN_CLASS_CH0 + 3 * channel];
  uint8_t vscp_type   = s_regs.pg0[REG0_LIN_TYPE_CH0 + 3 * channel];
  send_event(vscp_class, vscp_type, VSCP_PRIORITY_NORMAL, data, 5);
}

// ****************************************************************************
//                              One second work
// ****************************************************************************

static void
frequency_work(void)
{
  static int64_t last_us = 0;
  int64_t now            = esp_timer_get_time();
  int64_t elapsed        = now - last_us;
  int first              = (0 == last_us); // Only take the start values the first time

  last_us = now;

  for (int i = 0; i < ACCRA_CHANNELS; i++) {
    portENTER_CRITICAL(&s_mux);
    uint32_t pulses = s_ch[i].pulses;
    portEXIT_CRITICAL(&s_mux);

    uint32_t delta   = pulses - s_last_pulses[i];
    s_last_pulses[i] = pulses;

    if (!first && (elapsed > 0) && (s_regs.pg0[REG0_CTRL_FREQ_CH0 + i] & FREQ_CTRL_ENABLED)) {
      // Pulses per second, rounded
      s_frequency[i] = (uint32_t) (((uint64_t) delta * 1000000ull + (uint64_t) (elapsed / 2)) / (uint64_t) elapsed);
    }
    else {
      s_frequency[i] = 0;
    }
  }
}

static void
alarm_work(void)
{
  for (int i = 0; i < ACCRA_CHANNELS; i++) {

    // * * * Counter alarm * * *
    // Counting up: when the counter reaches the alarm level.
    // Counting down: when the counter goes down to the alarm level.
    // Armed again when the counter is hysteresis away from the level.
    uint8_t ctrl = s_regs.pg0[REG0_CTRL_COUNTER_CH0 + i];
    if ((ctrl & COUNTER_CTRL_ENABLED) && (ctrl & COUNTER_CTRL_ALARM)) {
      int64_t counter = counter_get(i);
      int64_t level   = get_u32(&s_regs.pg0[REG0_COUNTER_ALARM_CH0 + 4 * i]);
      int64_t hyst    = get_u16(&s_regs.pg0[REG0_COUNTER_HYST_CH0 + 2 * i]);
      int down        = (ctrl & COUNTER_CTRL_DIRECTION) ? 1 : 0;

      if (!s_counter_alarm[i] && (down ? (counter <= level) : (counter >= level))) {
        s_counter_alarm[i] = 1;
        s_fw.alarm_status |= (ALARM_COUNTER0 << i);
        send_alarm(ALARM_INDEX_COUNTER + i);
      }
      else if (s_counter_alarm[i] && (down ? (counter > level + hyst) : (counter < level - hyst))) {
        s_counter_alarm[i] = 0;
      }
    }
    else {
      s_counter_alarm[i] = 0;
    }

    // * * * Frequency alarms * * *
    uint8_t fctrl = s_regs.pg0[REG0_CTRL_FREQ_CH0 + i];
    int64_t freq  = s_frequency[i];
    int64_t fhyst = get_u16(&s_regs.pg1[REG1_FREQ_HYST_CH0 + 2 * i]);

    if ((fctrl & FREQ_CTRL_ENABLED) && (fctrl & FREQ_CTRL_LOW_ALARM)) {
      int64_t low = get_u32(&s_regs.pg1[REG1_FREQ_LOW_CH0 + 4 * i]);
      if (!s_freq_low_alarm[i] && (freq < low)) {
        s_freq_low_alarm[i] = 1;
        s_fw.alarm_status |= (ALARM_FREQUENCY0 << i);
        send_alarm(ALARM_INDEX_FREQ_LOW + i);
      }
      else if (s_freq_low_alarm[i] && (freq > low + fhyst)) {
        s_freq_low_alarm[i] = 0;
      }
    }
    else {
      s_freq_low_alarm[i] = 0;
    }

    if ((fctrl & FREQ_CTRL_ENABLED) && (fctrl & FREQ_CTRL_HIGH_ALARM)) {
      int64_t high = get_u32(&s_regs.pg1[REG1_FREQ_HIGH_CH0 + 4 * i]);
      if (!s_freq_high_alarm[i] && (freq > high)) {
        s_freq_high_alarm[i] = 1;
        s_fw.alarm_status |= (ALARM_FREQUENCY0 << i);
        send_alarm(ALARM_INDEX_FREQ_HIGH + i);
      }
      else if (s_freq_high_alarm[i] && (freq < high - fhyst)) {
        s_freq_high_alarm[i] = 0;
      }
    }
    else {
      s_freq_high_alarm[i] = 0;
    }
  }
}

// Returns non zero when it is time for a report (interval in seconds, 0 = off)
static int
report_due(uint8_t *pcount, uint8_t interval)
{
  if (0 == interval) {
    *pcount = 0;
    return 0;
  }
  if (++*pcount >= interval) {
    *pcount = 0;
    return 1;
  }
  return 0;
}

static void
report_work(void)
{
  for (int i = 0; i < ACCRA_CHANNELS; i++) {

    // Counter: CLASS1.MEASUREMENT, Count
    if ((s_regs.pg0[REG0_CTRL_COUNTER_CH0 + i] & COUNTER_CTRL_ENABLED) &&
        report_due(&s_counter_reports[i], s_regs.pg0[REG0_COUNTER_REPORT_CH0 + i])) {
      send_integer_measurement(VSCP_TYPE_MEASUREMENT_COUNT, i, counter_get(i));
    }

    // Frequency: CLASS1.MEASUREMENT, Frequency (Hz)
    if ((s_regs.pg0[REG0_CTRL_FREQ_CH0 + i] & FREQ_CTRL_ENABLED) &&
        report_due(&s_freq_reports[i], s_regs.pg0[REG0_FREQ_REPORT_CH0 + i])) {
      send_integer_measurement(VSCP_TYPE_MEASUREMENT_FREQUENCY, i, s_frequency[i]);
    }

    // Linearized measurement: class and type from the registers
    if ((s_regs.pg0[REG0_LIN_SETTING_CH0 + 3 * i] & LIN_CTRL_ENABLED) &&
        report_due(&s_meas_reports[i], s_regs.pg0[REG0_MEAS_REPORT_CH0 + i])) {
      send_linearized_measurement(i);
    }
  }
}

static void
one_second_work(void)
{
  static uint32_t seconds = 0;

  frequency_work();

  if (FRMW2_STATE_ACTIVE == s_fw.state) {
    alarm_work();
    report_work();
  }

  // Save the counters every n minutes (register 100)
  seconds++;
  if (s_regs.pg0[REG0_COUNTER_SAVE] && (seconds >= 60u * s_regs.pg0[REG0_COUNTER_SAVE])) {
    seconds = 0;
    counters_save();
  }
}

// ****************************************************************************
//                         Status LED and init button
// ****************************************************************************

static void
led_set(int on)
{
  gpio_set_level(CONFIG_ACCRA_STATUS_LED_GPIO, (on ? 1 : 0) ^ (CONFIG_ACCRA_STATUS_LED_ACTIVE_HIGH ? 0 : 1));
}

static void
led_work(int button_long)
{
  uint32_t now = millis();
  uint32_t period;

  if (button_long) {
    period = 50; // The button has been held long enough to change transport
  }
  else if (ACCRA_TRANSPORT_CAN == s_transport) {
    if (FRMW2_STATE_ACTIVE == s_fw.state) {
      led_set(1);
      return;
    }
    if (FRMW2_STATE_ERROR == s_fw.state) {
      led_set(0);
      return;
    }
    period = 100; // Nickname discovery
  }
  else {
    if (s_ip_addr) {
      led_set(1);
      return;
    }
    period = 500; // Connecting to Wi-Fi
  }
  led_set((now / period) & 1);
}

// Restart with the other transport
static void
toggle_transport(void)
{
  s_regs.pg0[REG0_TRANSPORT] =
    (ACCRA_TRANSPORT_CAN == s_regs.pg0[REG0_TRANSPORT]) ? ACCRA_TRANSPORT_WIFI : ACCRA_TRANSPORT_CAN;
  ESP_LOGW(TAG, "Transport changed to %s", (ACCRA_TRANSPORT_CAN == s_regs.pg0[REG0_TRANSPORT]) ? "CAN" : "Wi-Fi");
  regs_changed();
  vscp_core_request_restart();
}

// Polled and debounced. Pressed = low.
static int
button_work(void)
{
  static int stable = 0, last = 0, count = 0;
  static uint32_t pressed_at = 0;

  int pressed = (0 == gpio_get_level(CONFIG_ACCRA_INIT_BUTTON_GPIO));
  if (pressed != last) {
    last  = pressed;
    count = 0;
  }
  else if ((pressed != stable) && (++count >= 3)) {
    stable = pressed;
    if (pressed) {
      pressed_at = millis();
    }
    else {
      uint32_t held = millis() - pressed_at;
      if (held >= ACCRA_BUTTON_TRANSPORT_MS) {
        toggle_transport();
      }
      else if (held >= ACCRA_BUTTON_NICKNAME_MS) {
        if (ACCRA_TRANSPORT_CAN == s_transport) {
          // As on the CAN4VSCP modules: drop the nickname and find a new one
          ESP_LOGI(TAG, "Init button: new nickname discovery");
          s_fw.nickname = NICKNAME_FREE;
          vscp_frmw2_init(&s_fw);
        }
        else {
          ESP_LOGI(TAG, "Init button: no nickname discovery on Wi-Fi");
        }
      }
    }
  }
  return stable && ((millis() - pressed_at) >= ACCRA_BUTTON_TRANSPORT_MS);
}

// ****************************************************************************
//                         Level II firmware callbacks
// ****************************************************************************

static uint32_t
cb_get_milliseconds(vscp_frmw2_firmware_context_t *pctx)
{
  return millis();
}

static uint64_t
cb_get_timestamp(vscp_frmw2_firmware_context_t *pctx)
{
  return (uint64_t) esp_timer_get_time(); // Microseconds (used for short delays)
}

// An event from the node: give it to the transport(s) (they copy it)
static int
cb_send_event(vscp_frmw2_firmware_context_t *pctx, vscp_event_t *pev)
{
  if (NULL == pev) {
    return VSCP_ERROR_INVALID_POINTER;
  }
  if (ACCRA_TRANSPORT_CAN == s_transport) {
    return can_transport_send_event(pev);
  }
  link_server_send_event(pev);
  udp_transport_send_event(pev);
  mqtt_transport_send_event(pev);
  return VSCP_ERROR_SUCCESS;
}

static int
cb_dm_action(vscp_frmw2_firmware_context_t *pctx, const vscp_event_t *pev, uint8_t action, const uint8_t *pparam)
{
  const uint8_t ch = (NULL != pparam) ? pparam[0] : 0;

  // Protocol events are not for the decision matrix
  if ((VSCP_CLASS1_PROTOCOL == pctx->vscp_class) || (VSCP_CLASS2_PROTOCOL == pctx->vscp_class)) {
    return VSCP_ERROR_SUCCESS;
  }

  if (ACCRA_ACTION_NOOP == action) {
    return VSCP_ERROR_SUCCESS;
  }

  if (ch >= ACCRA_CHANNELS) {
    ESP_LOGW(TAG, "Decision matrix action %d: no channel %d", action, ch);
    return VSCP_ERROR_SUCCESS; // Let the other rows run
  }

  ESP_LOGI(TAG, "Decision matrix action %d channel %d", action, ch);

  switch (action) {
    case ACCRA_ACTION_START:
      s_regs.pg0[REG0_CTRL_COUNTER_CH0 + ch] |= COUNTER_CTRL_ENABLED;
      channels_update();
      regs_changed();
      break;
    case ACCRA_ACTION_STOP:
      s_regs.pg0[REG0_CTRL_COUNTER_CH0 + ch] &= ~COUNTER_CTRL_ENABLED;
      channels_update();
      regs_changed();
      break;
    case ACCRA_ACTION_CLEAR:
      counter_set(ch, 0);
      break;
    case ACCRA_ACTION_RELOAD:
      counter_set(ch, get_u32(&s_regs.pg0[REG0_COUNTER_RELOAD_CH0 + 4 * ch]));
      break;
    case ACCRA_ACTION_COUNT:
      portENTER_CRITICAL(&s_mux);
      count_step(&s_ch[ch]);
      portEXIT_CRITICAL(&s_mux);
      break;
    default:
      break; // Unknown actions do nothing
  }
  return VSCP_ERROR_SUCCESS;
}

static int
cb_segment_ctrl_heartbeat(vscp_frmw2_firmware_context_t *pctx, uint16_t segcrc, uint32_t time)
{
  return VSCP_ERROR_SUCCESS; // Not used on this node
}

static int
cb_report_events_of_interest(vscp_frmw2_firmware_context_t *pctx)
{
  return VSCP_ERROR_SUCCESS; // Interested in all events
}

static int
cb_set_event_time(vscp_frmw2_firmware_context_t *pctx, vscp_event_t *pev)
{
  if (NULL == pev) {
    return VSCP_ERROR_INVALID_POINTER;
  }
  pev->head |= VSCP_HEADER16_FRAME_VERSION_UNIX_NS;
  pev->timestamp_ns = vscp_core_timestamp_ns();
  return VSCP_ERROR_SUCCESS;
}

static int
cb_get_ip_addr(vscp_frmw2_firmware_context_t *pctx, uint8_t *ip, uint8_t size)
{
  if ((NULL == ip) || (size < 4)) {
    return VSCP_ERROR_INVALID_POINTER;
  }
  memset(ip, 0, size);
  uint32_t addr = s_ip_addr;
  memcpy(ip, &addr, 4); // Network byte order
  return addr ? VSCP_ERROR_SUCCESS : VSCP_ERROR_ERROR;
}

// Level I clients select the page with the page select registers. Level II
// clients can also use a flat address: page * 256 + register.
static void
reg_address(uint16_t *ppage, uint32_t *preg)
{
  if (*preg > 0xff) {
    *ppage = (uint16_t) (*preg >> 8);
    *preg &= 0xff;
  }
}

static int
cb_read_reg(vscp_frmw2_firmware_context_t *pctx, uint16_t page, uint32_t reg, uint8_t *pval)
{
  if (NULL == pval) {
    return VSCP_ERROR_INVALID_POINTER;
  }
  reg_address(&page, &reg);
  *pval = 0;

  switch (page) {

    case 0:
      if ((reg >= REG0_RESET_COUNTER_CH0) && (reg < REG0_RESET_COUNTER_CH0 + ACCRA_CHANNELS)) {
        *pval = 0; // Always read as zero
      }
      else if ((reg >= REG0_COUNTER_CH0) && (reg < REG0_COUNTER_CH0 + 4 * ACCRA_CHANNELS)) {
        uint8_t buf[4];
        put_u32(buf, counter_get((reg - REG0_COUNTER_CH0) / 4));
        *pval = buf[(reg - REG0_COUNTER_CH0) % 4];
      }
      else if (reg < REG0_COUNT) {
        *pval = s_regs.pg0[reg];
      }
      else {
        return VSCP_ERROR_INDEX_OOB;
      }
      break;

    case 1:
      if (reg < REG1_FREQ_LOW_CH0) {
        uint8_t buf[4];
        put_u32(buf, s_frequency[reg / 4]);
        *pval = buf[reg % 4];
      }
      else if (reg < REG1_COUNT) {
        *pval = s_regs.pg1[reg];
      }
      else {
        return VSCP_ERROR_INDEX_OOB;
      }
      break;

    case 2:
      if (reg >= REG2_COUNT) {
        return VSCP_ERROR_INDEX_OOB;
      }
      *pval = s_regs.pg2[reg];
      break;

    case ACCRA_DM_PAGE:
      if (reg >= sizeof(s_regs.dm)) {
        return VSCP_ERROR_INDEX_OOB;
      }
      *pval = s_regs.dm[reg];
      break;

    default:
      return VSCP_ERROR_INDEX_OOB;
  }
  return VSCP_ERROR_SUCCESS;
}

static int
cb_write_reg(vscp_frmw2_firmware_context_t *pctx, uint16_t page, uint32_t reg, uint8_t val)
{
  reg_address(&page, &reg);

  switch (page) {

    case 0:
      if (REG0_ZONE == reg) {
        s_regs.pg0[reg] = pctx->zone = val; // The firmware uses its copy for the decision matrix
      }
      else if (REG0_SUBZONE == reg) {
        s_regs.pg0[reg] = pctx->subzone = val;
      }
      else if ((reg >= REG0_RESET_COUNTER_CH0) && (reg < REG0_RESET_COUNTER_CH0 + ACCRA_CHANNELS)) {
        if (ACCRA_RESET_MAGIC == val) {
          counter_reset(reg - REG0_RESET_COUNTER_CH0);
        }
        return VSCP_ERROR_SUCCESS; // Not saved
      }
      else if ((reg >= REG0_COUNTER_CH0) && (reg < REG0_COUNTER_CH0 + 4 * ACCRA_CHANNELS)) {
        return VSCP_ERROR_PARAMETER; // Read only
      }
      else if (REG0_TRANSPORT == reg) {
        if (val > ACCRA_TRANSPORT_WIFI) {
          return VSCP_ERROR_PARAMETER;
        }
        s_regs.pg0[reg] = val; // Used after the next restart
      }
      else if (reg < REG0_COUNT) {
        s_regs.pg0[reg] = val;
        if (((reg >= REG0_CTRL_COUNTER_CH0) && (reg < REG0_CTRL_COUNTER_CH0 + ACCRA_CHANNELS)) ||
            ((reg >= REG0_COUNTER_RELOAD_CH0) && (reg < REG0_COUNTER_RELOAD_CH0 + 4 * ACCRA_CHANNELS)) ||
            (REG0_DEBOUNCE == reg)) {
          channels_update();
        }
      }
      else {
        return VSCP_ERROR_INDEX_OOB;
      }
      break;

    case 1:
      if (reg < REG1_FREQ_LOW_CH0) {
        return VSCP_ERROR_PARAMETER; // Frequency is read only
      }
      if (reg >= REG1_COUNT) {
        return VSCP_ERROR_INDEX_OOB;
      }
      s_regs.pg1[reg] = val;
      break;

    case 2:
      if (reg >= REG2_COUNT) {
        return VSCP_ERROR_INDEX_OOB;
      }
      s_regs.pg2[reg] = val;
      break;

    case ACCRA_DM_PAGE:
      if (reg >= sizeof(s_regs.dm)) {
        return VSCP_ERROR_INDEX_OOB;
      }
      s_regs.dm[reg] = val;
      break;

    default:
      return VSCP_ERROR_INDEX_OOB;
  }
  regs_changed();
  return VSCP_ERROR_SUCCESS;
}

// The firmware keeps the user id and nickname in its context; save them
static int
cb_stdreg_change(vscp_frmw2_firmware_context_t *pctx, uint32_t stdreg)
{
  if (VSCP_STD_REGISTER_USER_ID == stdreg) {
    memcpy(s_regs.user_id, pctx->userId, sizeof(s_regs.user_id));
    regs_changed();
  }
  else if ((VSCP_STD_REGISTER_NICKNAME_ID_LSB == stdreg) || (VSCP_STD_REGISTER_NICKNAME_ID_MSB == stdreg)) {
    s_regs.nickname = pctx->nickname;
    regs_changed();
  }
  return VSCP_ERROR_SUCCESS;
}

static void
app_ram_init(void)
{
  for (int i = 0; i < ACCRA_CHANNELS; i++) {
    counter_set(i, 0);
    s_frequency[i]       = 0;
    s_counter_alarm[i]   = 0;
    s_freq_low_alarm[i]  = 0;
    s_freq_high_alarm[i] = 0;
    s_counter_reports[i] = 0;
    s_freq_reports[i]    = 0;
    s_meas_reports[i]    = 0;
  }
}

static int
cb_restore_defaults(vscp_frmw2_firmware_context_t *pctx)
{
  ESP_LOGI(TAG, "Restoring the defaults");
  regs_defaults(); // Keeps nickname and transport
  pctx->zone    = s_regs.pg0[REG0_ZONE];
  pctx->subzone = s_regs.pg0[REG0_SUBZONE];
  memcpy(pctx->userId, s_regs.user_id, sizeof(pctx->userId));
  app_ram_init();
  channels_update();
  counters_erase();
  regs_changed();
  return VSCP_ERROR_SUCCESS;
}

static void
cb_enter_bootloader(vscp_frmw2_firmware_context_t *pctx)
{
  // No VSCP bootloader. Firmware is updated over USB/serial (idf.py flash).
}

static void
cb_reset(vscp_frmw2_firmware_context_t *pctx)
{
  vscp_core_request_restart();
}

static void
cb_feed_watchdog(vscp_frmw2_firmware_context_t *pctx)
{
  vTaskDelay(1); // Long waits in the firmware (drop nickname delay) must not starve the idle task
}

static const vscp_frmw2_ops_t s_fw_ops = {
  .get_milliseconds          = cb_get_milliseconds,
  .get_timestamp             = cb_get_timestamp,
  .send_event                = cb_send_event,
  .dm_action                 = cb_dm_action,
  .segment_ctrl_heartbeat    = cb_segment_ctrl_heartbeat,
  .report_events_of_interest = cb_report_events_of_interest,
  .set_event_time            = cb_set_event_time,
  .get_ip_addr               = cb_get_ip_addr,
  .read_reg                  = cb_read_reg,
  .write_reg                 = cb_write_reg,
  .stdreg_change             = cb_stdreg_change,
  .restore_defaults          = cb_restore_defaults,
  .enter_bootloader          = cb_enter_bootloader,
  .reset                     = cb_reset,
  .feed_watchdog             = cb_feed_watchdog,
};

// ****************************************************************************
//                                 Core task
// ****************************************************************************

static void
core_task(void *arg)
{
  uint32_t ip          = 0;
  uint32_t last_second = millis();

  for (;;) {
    // IP address for the capabilities event: IPv4 in the first four bytes,
    // MSB first, the rest zero (as the VSCP daemon does)
    if (ip != s_ip_addr) {
      ip = s_ip_addr;
      memset(s_fw.ipaddr, 0, sizeof(s_fw.ipaddr));
      memcpy(s_fw.ipaddr, (const void *) &ip, 4); // Network byte order is MSB first
    }

    vscp_event_t *pev = NULL;
    if (pdTRUE == xQueueReceive(s_queue, &pev, pdMS_TO_TICKS(CORE_LOOP_MS))) {
      // Protocol events (register read/write, ...), nickname discovery and the decision matrix
      vscp_frmw2_work(&s_fw, pev);
      vscp_fwhlp_deleteEvent(&pev);
    }
    else {
      vscp_frmw2_work(&s_fw, NULL); // Nickname discovery timing, heartbeat and capabilities
    }

    // The firmware can change the nickname without telling (drop nickname)
    if ((ACCRA_TRANSPORT_CAN == s_transport) && (s_fw.nickname != s_regs.nickname)) {
      s_regs.nickname = s_fw.nickname;
      regs_changed();
    }

    led_work(button_work());

    if ((millis() - last_second) >= 1000) {
      last_second += 1000;
      one_second_work();
    }

    // * * * Save changed registers * * *
    if (s_save_pending && ((millis() - s_save_time) >= ACCRA_SAVE_DELAY_MS)) {
      regs_save();
    }

    if (s_restart_requested) {
      if (s_save_pending) {
        regs_save();
      }
      if (s_regs.pg0[REG0_COUNTER_SAVE]) {
        counters_save();
      }
      ESP_LOGI(TAG, "Restarting");
      vTaskDelay(pdMS_TO_TICKS(200)); // Let replies go out
      esp_restart();
    }
  }
}

int
vscp_core_init(void)
{
  regs_load();
  s_transport = (ACCRA_TRANSPORT_WIFI == s_regs.pg0[REG0_TRANSPORT]) ? ACCRA_TRANSPORT_WIFI : ACCRA_TRANSPORT_CAN;
  return s_transport;
}

void
vscp_core_start(const uint8_t *guid)
{
  // Status LED
  gpio_reset_pin(CONFIG_ACCRA_STATUS_LED_GPIO);
  gpio_set_direction(CONFIG_ACCRA_STATUS_LED_GPIO, GPIO_MODE_OUTPUT);
  led_set(0);

  // Init button (pressed = low)
  gpio_reset_pin(CONFIG_ACCRA_INIT_BUTTON_GPIO);
  gpio_set_direction(CONFIG_ACCRA_INIT_BUTTON_GPIO, GPIO_MODE_INPUT);
  gpio_set_pull_mode(CONFIG_ACCRA_INIT_BUTTON_GPIO, GPIO_PULLUP_ONLY);

  // Counter channels
  app_ram_init();
  channels_update();
  if (s_regs.pg0[REG0_COUNTER_SAVE]) {
    counters_load();
  }
  inputs_init();

  // VSCP firmware: Level I on CAN, Level II on Wi-Fi
  memset(&s_fw, 0, sizeof(s_fw));
  s_fw.level                      = (ACCRA_TRANSPORT_CAN == s_transport) ? VSCP_LEVEL1 : VSCP_LEVEL2;
  s_fw.state                      = FRMW2_STATE_NONE;
  s_fw.probe_timeout              = VSCP_FRMW2_UNASSIGNED;
  s_fw.probe_timeout_count        = VSCP_FRMW2_UNASSIGNED;
  s_fw.bEnableErrorReporting      = 1;
  s_fw.bInterestedInAllEvents     = 1;
  s_fw.bDmLevel1Rows              = 1; // Level I (8 byte) decision matrix rows, as in the MDF
  s_fw.interval_heartbeat         = 60000;
  s_fw.interval_caps              = 60000;
  s_fw.pDm                        = s_regs.dm;
  s_fw.nDmRows                    = ACCRA_DM_ROWS;
  s_fw.sizeDmRow                  = ACCRA_DM_ROW_SIZE;
  s_fw.regOffsetDm                = ACCRA_DM_OFFSET;
  s_fw.pageDm                     = ACCRA_DM_PAGE;
  s_fw.high_end_srv_port          = 9598;
  s_fw.vscp_major_version         = 1;
  s_fw.vscp_minor_version         = 6;
  s_fw.manufacturerId             = 0;
  s_fw.manufacturerSubId          = 0;
  s_fw.firmware_major_version     = THIS_FIRMWARE_MAJOR_VERSION;
  s_fw.firmware_minor_version     = THIS_FIRMWARE_MINOR_VERSION;
  s_fw.firmware_sub_minor_version = THIS_FIRMWARE_RELEASE_VERSION;
  s_fw.bootloader_algorithm       = VSCP_BOOTLOADER_NONE15; // No bootloader (0xff)
  s_fw.standard_device_family     = 0;
  s_fw.standard_device_type       = 0;
  s_fw.firmware_device_code       = 0;
  memcpy(s_fw.guid, guid, 16);
  // Up to 32 characters, zero filled (not terminated when it is 32 long)
  memcpy(s_fw.mdfurl, CONFIG_ACCRA_MDF_URL, strnlen(CONFIG_ACCRA_MDF_URL, sizeof(s_fw.mdfurl)));
  strncpy((char *) s_fw.deviceName, THIS_FIRMWARE_DEVICE_NAME, sizeof(s_fw.deviceName) - 1);
  s_fw.ops = &s_fw_ops;
  regs_to_context();

  crcInit(); // Frame CRCs (UDP/multicast)

  s_queue = xQueueCreate(CORE_QUEUE_SIZE, sizeof(vscp_event_t *));
  if (VSCP_ERROR_SUCCESS != vscp_frmw2_init(&s_fw)) {
    ESP_LOGE(TAG, "Failed to start the VSCP firmware");
  }
  ESP_LOGI(TAG,
           "VSCP %s node, nickname 0x%04x",
           (ACCRA_TRANSPORT_CAN == s_transport) ? "Level I (CAN)" : "Level II (Wi-Fi)",
           s_fw.nickname);
  xTaskCreate(core_task, "vscp-core", CORE_TASK_STACK, NULL, CORE_TASK_PRIORITY, NULL);
}

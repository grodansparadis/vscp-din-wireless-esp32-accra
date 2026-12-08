/*
  accra.h - VSCP Accra counter module for the ESP32

  Four counter channels that count pulses, measure frequency, raise alarms
  and translate pulses to measurements (y = k*x + m). Register map, events
  and decision matrix are the same as on the CAN4VSCP Accra module
  (https://github.com/grodansparadis/can4vscp-accra), so the same tools and
  setups work.

  The node talks VSCP over one of two transports, selected in a register
  (page 0, register 98), with the init button or in menuconfig:

    CAN   - Level I node on a CAN4VSCP bus (125 kbit/s, nickname discovery)
    Wi-Fi - Level II node: VSCP link protocol, UDP, multicast and MQTT

  This file is part of the VSCP (https://www.vscp.org)

  The MIT License (MIT)
  Copyright (C) 2022-2026 Ake Hedman, the VSCP project <info@vscp.org>
*/

#ifndef _ACCRA_H_
#define _ACCRA_H_

#include <stdint.h>

#include <vscp.h>
#include <vscp-firmware-helper.h>

#define ACCRA_CHANNELS 4

// ---------------------------------------------------------------------------
//                                Registers
// ---------------------------------------------------------------------------
// Multi byte values are stored MSB first. [P] = saved in flash.

// * * * Page 0 * * *
#define REG0_ZONE               0  // Zone [P]
#define REG0_SUBZONE            1  // Subzone [P]
#define REG0_CH0_SUBZONE        2  // Subzone channel 0-3 (2-5) [P]
#define REG0_CTRL_COUNTER_CH0   6  // Counter control channel 0-3 (6-9) [P]
#define REG0_CTRL_FREQ_CH0      10 // Frequency control channel 0-3 (10-13) [P]
#define REG0_RESET_COUNTER_CH0  14 // Write 0x55 to reset counter 0-3 (14-17)
#define REG0_COUNTER_CH0        18 // 32-bit counter 0-3 (18-33)
#define REG0_COUNTER_ALARM_CH0  34 // 32-bit counter alarm level 0-3 (34-49) [P]
#define REG0_COUNTER_RELOAD_CH0 50 // 32-bit counter reload value 0-3 (50-65) [P]
#define REG0_COUNTER_HYST_CH0   66 // 16-bit counter hysteresis 0-3 (66-73) [P]
#define REG0_COUNTER_REPORT_CH0 74 // Counter report interval (s) 0-3 (74-77) [P]
#define REG0_FREQ_REPORT_CH0    78 // Frequency report interval (s) 0-3 (78-81) [P]
#define REG0_MEAS_REPORT_CH0    82 // Measurement report interval (s) 0-3 (82-85) [P]
#define REG0_LIN_SETTING_CH0    86 // Linearization: setting, class, type 0-3 (86-97) [P]
#define REG0_LIN_CLASS_CH0      87
#define REG0_LIN_TYPE_CH0       88
// ESP32 extensions
#define REG0_TRANSPORT          98  // 0 = CAN, 1 = Wi-Fi. Used after a restart [P]
#define REG0_DEBOUNCE           99  // Shortest time between two pulses in ms (0 = off) [P]
#define REG0_COUNTER_SAVE       100 // Save the counters every n minutes (0 = never) [P]
#define REG0_COUNT              101

// * * * Page 1 * * *
#define REG1_FREQ_CH0      0  // 32-bit frequency (Hz) 0-3 (0-15)
#define REG1_FREQ_LOW_CH0  16 // 32-bit frequency low alarm level 0-3 (16-31) [P]
#define REG1_FREQ_HIGH_CH0 32 // 32-bit frequency high alarm level 0-3 (32-47) [P]
#define REG1_FREQ_HYST_CH0 48 // 16-bit frequency hysteresis 0-3 (48-55) [P]
#define REG1_COUNT         56

// * * * Page 2 * * *
#define REG2_LIN_K_CH0 0  // 32-bit float k 0-3 (0-15) [P]
#define REG2_LIN_M_CH0 16 // 32-bit float m 0-3 (16-31) [P]
#define REG2_COUNT     32

// * * * Page 3 * * *
#define ACCRA_DM_PAGE     3 // Decision matrix [P]
#define ACCRA_DM_OFFSET   0
#define ACCRA_DM_ROWS     4
#define ACCRA_DM_ROW_SIZE 8

#define ACCRA_PAGES 4

// Counter control register bits (page 0, 6-9)
#define COUNTER_CTRL_DIRECTION   0x01 // 0 = count up, 1 = count down
#define COUNTER_CTRL_ALARM       0x02 // Alarm level enabled
#define COUNTER_CTRL_RELOAD_ZERO 0x04 // Load the reload value when the counter reaches zero
#define COUNTER_CTRL_ENABLED     0x80 // Counter enabled

// Frequency control register bits (page 0, 10-13)
#define FREQ_CTRL_LOW_ALARM  0x01 // Low alarm enabled
#define FREQ_CTRL_HIGH_ALARM 0x02 // High alarm enabled
#define FREQ_CTRL_ENABLED    0x80 // Frequency measurement enabled

// Linearization setting register bits (page 0, 86, 89, 92, 95)
#define LIN_CTRL_USE_FREQUENCY 0x01 // 0 = y = k*counter + m, 1 = y = k*frequency + m
#define LIN_CTRL_UNIT_MASK     0x18 // Unit (bits 3-4), put in the data coding byte
#define LIN_CTRL_CLASS_BIT8    0x40 // Bit 8 of the event class
#define LIN_CTRL_ENABLED       0x80 // Measurement events enabled

// Alarm status bits (standard register 0x80)
#define ALARM_COUNTER0   0x01 // Bit 0-3 counter alarm channel 0-3
#define ALARM_FREQUENCY0 0x10 // Bit 4-7 frequency alarm (low or high) channel 0-3

// Index (byte 0) of the alarm event
#define ALARM_INDEX_COUNTER   0 // 0-3 counter alarm
#define ALARM_INDEX_FREQ_LOW  4 // 4-7 frequency low alarm
#define ALARM_INDEX_FREQ_HIGH 8 // 8-11 frequency high alarm

// Reset counter magic value
#define ACCRA_RESET_MAGIC 0x55

// Transports (page 0, register 98)
#define ACCRA_TRANSPORT_CAN  0
#define ACCRA_TRANSPORT_WIFI 1

// Defaults
#define DEFAULT_COUNTER_HYSTERESIS 200
#define DEFAULT_FREQ_HYSTERESIS    50

// Decision matrix actions (parameter = channel 0-3)
#define ACCRA_ACTION_NOOP   0 // No operation
#define ACCRA_ACTION_START  1 // Set the enable bit of the counter
#define ACCRA_ACTION_STOP   2 // Clear the enable bit of the counter
#define ACCRA_ACTION_CLEAR  3 // Set the counter to zero
#define ACCRA_ACTION_RELOAD 4 // Load the reload value into the counter
#define ACCRA_ACTION_COUNT  5 // Count one step (up or down as set for the counter)

// Init button
#define ACCRA_BUTTON_NICKNAME_MS  2500  // Hold this long: new nickname (CAN)
#define ACCRA_BUTTON_TRANSPORT_MS 10000 // Hold this long: change transport and restart

// Registers are saved this long after the last change
#define ACCRA_SAVE_DELAY_MS 1000u

// ---------------------------------------------------------------------------
//                                VSCP core
// ---------------------------------------------------------------------------

/*!
  Load the saved registers. Must be called first.
  @return The transport to use (ACCRA_TRANSPORT_CAN or ACCRA_TRANSPORT_WIFI)
*/
int
vscp_core_init(void);

/*!
  Start the VSCP node: set up the inputs, LED and button and start the task
  that runs the VSCP firmware. All VSCP work (protocol, decision matrix,
  register access, counting) is done in that task; the transports give it the
  events they receive with vscp_core_post().

  @param guid GUID of the node
*/
void
vscp_core_start(const uint8_t *guid);

/*!
  Give an event received by a transport to the node.

  @param pev Event (allocated with vscp_fwhlp_newEvent). On success the node
             owns it and deletes it; on an error the caller still owns it.
  @return VSCP_ERROR_SUCCESS or VSCP_ERROR_FIFO_FULL
*/
int
vscp_core_post(vscp_event_t *pev);

/*!
  @return The GUID of the node (16 bytes)
*/
const uint8_t *
vscp_core_guid(void);

/*!
  Set the IPv4 address of the node (Wi-Fi). Zero when there is no address.

  @param addr IPv4 address in network byte order (esp_ip4_addr_t.addr)
*/
void
vscp_core_set_ip(uint32_t addr);

/*!
  Save pending register changes and restart the node (from the core task).
*/
void
vscp_core_request_restart(void);

/*!
  @return The time as a VSCP timestamp: nanoseconds since 1970 when the time
          is set (SNTP), else nanoseconds since the start.
*/
uint64_t
vscp_core_timestamp_ns(void);

// ---------------------------------------------------------------------------
//                     Transports (events from the node)
// ---------------------------------------------------------------------------

// Wi-Fi. Each one copies the event if it wants it; the caller keeps ownership.
void
link_server_send_event(const vscp_event_t *pev);
void
udp_transport_send_event(const vscp_event_t *pev);
void
mqtt_transport_send_event(const vscp_event_t *pev);

void
link_server_start(void);
void
udp_transport_start(void);
void
mqtt_transport_start(void);

// CAN (CAN4VSCP, Level I)

/*!
  Start the TWAI (CAN) controller at 125 kbit/s and the receive task.
  Received VSCP frames are given to the node with vscp_core_post().
  @return 0 on success
*/
int
can_transport_start(void);

/*!
  Send a Level I event as a CAN4VSCP frame.
  @param pev Event (class < 512, at most 8 data bytes). The nickname is taken
             from GUID[15].
  @return VSCP_ERROR_SUCCESS, VSCP_ERROR_PARAMETER for an event that can not
          be sent on CAN or VSCP_ERROR_TIMEOUT when the send queue is full.
*/
int
can_transport_send_event(const vscp_event_t *pev);

#endif // _ACCRA_H_

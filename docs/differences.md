# Differences from the CAN4VSCP Accra

The ESP32 module has the same register map (pages 0-3), events, alarms and decision matrix as the [CAN4VSCP Accra](https://github.com/grodansparadis/can4vscp-accra) (firmware 1.0.4, MDF version 6). On a CAN4VSCP bus it works as the CAN4VSCP Accra. These are the differences.

## New

| | |
| - | - |
| Wi-Fi | VSCP Level II over the link protocol, UDP, multicast and MQTT, as an alternative to CAN. See [Transports](./transports.md). |
| Page 0, register 98 | Transport (0 = CAN, 1 = Wi-Fi). |
| Page 0, register 99 | Input debounce time in ms. |
| Page 0, register 100 | Save the counters in flash every *n* minutes, so they survive a power loss. |
| Init button held 10 s | Changes the transport and restarts. |
| Frequency | Measured from all pulses on the input, also when the counter is stopped or counts down. |
| MDF | `accra_esp32_1.xml` in the [mdf](https://github.com/grodansparadis/vscp-din-wireless-esp32-accra/tree/main/mdf) folder, with the new registers and the events as they are sent. |

## Fixed

These are things the CAN4VSCP Accra firmware 1.0.4 or its documentation did not do as documented. The ESP32 firmware does it the documented way.

| CAN4VSCP Accra 1.0.4 | ESP32 |
| -------------------- | ----- |
| The reload value was read with an operator precedence error, so *reload on zero*, reset with reload and the RELOAD action did not load the set value. | The 32-bit reload value is loaded. |
| Counters on channel 2 and 3 were polled in the main loop and could miss short pulses. | All four channels are counted by interrupts. |
| The decision matrix actions (START, STOP, CLEAR, RELOAD, COUNT) were documented but not done. | All actions are done. |
| Report intervals were one second longer than set (an interval of 10 gave an event every 11 s). | An event every *n* seconds. |
| The hysteresis of channels 1-3 was read from the wrong registers. | Each channel uses its own hysteresis. |
| Frequency low alarms set the counter alarm bits, and the alarm index of frequency alarms overlapped (3-6, 6-9). | Frequency alarms set bits 4-7. Alarm index 0-3 counter, 4-7 frequency low, 8-11 frequency high. |
| A counter alarm was only checked when counting up (counter > level). | Up: counter ≥ level. Down: counter ≤ level (alarm at zero with level 0). |
| Class bit 8 of the linearization event added 512 to the class. | It adds 256, which is class bit 8. |
| The CAN acceptance filter for the decision matrix was calculated from the wrong EEPROM area, which could keep events from reaching the decision matrix. | All CAN frames are received; the decision matrix does the filtering. |
| The documentation listed the counter event as CLASS1.DATA, Type 6 and the alarm as Type 1. | The events are CLASS1.MEASUREMENT, Count (10, 1) and CLASS1.ALARM, Alarm occurred (1, 2), as the firmware always sent them; the documentation and MDF now say so. |
| Linearization class registers started at 0 although the MDF default is 10. | 10, CLASS1.MEASUREMENT. |

## Not the same

- **No VSCP bootloader.** The firmware is updated over USB or serial (`idf.py flash`). The bootloader algorithm register reads 0xFF.
- **GUID** is made from the Wi-Fi MAC address instead of being programmed.
- **Inputs are 3.3 V** logic on the ESP32-C3 board (5 V on the CAN4VSCP Accra).
- **Floating point.** k and m are IEEE 754 single precision; the CAN4VSCP Accra used the PIC compiler's float format.

[filename](./bottom-copyright.md ':include')

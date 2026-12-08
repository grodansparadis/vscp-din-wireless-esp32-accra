# Recipes

Register values are in decimal unless they start with 0x. Floats are IEEE 754 single precision, MSB first.

## Energy meter with an S0 output

A meter with 1000 pulses/kWh on channel 0. Send the energy in kWh every minute.

The energy is the counter divided by 1000: `y = 0.001 * counter + 0`.

| Page | Register | Value | |
| ---- | -------- | ----- | - |
| 2 | 0-3 | 0x3A 0x83 0x12 0x6F | k = 0.001 |
| 2 | 16-19 | 0x00 0x00 0x00 0x00 | m = 0 |
| 0 | 86 | 0x88 | Enabled, unit 1 (kWh), use the counter |
| 0 | 87 | 10 | CLASS1.MEASUREMENT |
| 0 | 88 | 13 | Energy |
| 0 | 82 | 60 | Every 60 seconds |
| 0 | 100 | 10 | Save the counters every ten minutes |

Connect the S0+ to the channel 0 input and S0- to GND and enable the pull-up (J3 1-2). A debounce time (page 0, register 99) of a few ms does no harm for S0 pulses, which are at least 30 ms long.

To start at the meter reading, put the reading in pulses in the reload value (page 0, 50-53), set *reload on zero* (page 0, register 6 = 0x84), write 0x55 to page 0 register 14, and set register 6 back to 0x80.

> The frequency is counted in whole pulses per second, so power calculated from the frequency of a 1000 pulses/kWh meter has 3.6 kW steps. Use it for fast pulse sources, not for slow meters.

## Water meter

A meter with one pulse per liter on channel 1. Send the volume in m³ every four minutes: `y = 0.001 * counter`.

| Page | Register | Value | |
| ---- | -------- | ----- | - |
| 2 | 4-7 | 0x3A 0x83 0x12 0x6F | k = 0.001 |
| 0 | 89 | 0x80 | Enabled, unit 0 (m³), use the counter |
| 0 | 90 | 10 | CLASS1.MEASUREMENT |
| 0 | 91 | 28 | Volume |
| 0 | 83 | 240 | Every four minutes (the longest interval is 255 s) |
| 0 | 99 | 50 | 50 ms debounce for the reed contact |

Units are listed for each measurement type in the [VSCP specification](https://grodansparadis.github.io/vscp-doc-spec/#/./class1.measurement).

## Alarm when a counter reaches a limit

Alarm when counter 3 reaches 10000:

| Page | Register | Value | |
| ---- | -------- | ----- | - |
| 0 | 46-49 | 0x00 0x00 0x27 0x10 | Alarm level 10000 |
| 0 | 9 | 0x82 | Enabled, alarm level enabled, count up |

The module sends CLASS1.ALARM, Alarm occurred (1, 2) with index 3, and bit 3 is set in the alarm status register.

[filename](./bottom-copyright.md ':include')

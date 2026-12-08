# Registers

All registers are eight bits. Values of more than one byte are stored MSB first (big endian), as on the CAN4VSCP Accra. Registers marked *rw* are saved in flash one second after the last write. Read the registers of a page by first selecting the page with the page select standard registers (0x92 MSB, 0x93 LSB). Over Wi-Fi the registers can also be read with Level II register events at address *page × 256 + register* (see [Transports](./transports.md)).

Reading a register that does not exist gives zero.

## Page 0

### Zone information

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 0 | 0 | rw | 0 | Zone the module belongs to |
| 1 | 0 | rw | 0 | Subzone the module belongs to |
| 2 | 0 | rw | 0 | Subzone for channel 0 |
| 3 | 0 | rw | 1 | Subzone for channel 1 |
| 4 | 0 | rw | 2 | Subzone for channel 2 |
| 5 | 0 | rw | 3 | Subzone for channel 3 |

### Counter control

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 6 | 0 | rw | 0x80 | Control register for channel 0 counter<br><br>**Bit 0** - Counting direction (0 = up, 1 = down).<br>**Bit 1** - Enable alarm level.<br>**Bit 2** - Reload on zero: load the reload value when the counter reaches zero.<br>**Bit 3-6** - Reserved.<br>**Bit 7** - Enable counter. |
| 7 | 0 | rw | 0x80 | Control register for channel 1 counter<br><br>**Bit 0** - Counting direction (0 = up, 1 = down).<br>**Bit 1** - Enable alarm level.<br>**Bit 2** - Reload on zero: load the reload value when the counter reaches zero.<br>**Bit 3-6** - Reserved.<br>**Bit 7** - Enable counter. |
| 8 | 0 | rw | 0x80 | Control register for channel 2 counter<br><br>**Bit 0** - Counting direction (0 = up, 1 = down).<br>**Bit 1** - Enable alarm level.<br>**Bit 2** - Reload on zero: load the reload value when the counter reaches zero.<br>**Bit 3-6** - Reserved.<br>**Bit 7** - Enable counter. |
| 9 | 0 | rw | 0x80 | Control register for channel 3 counter<br><br>**Bit 0** - Counting direction (0 = up, 1 = down).<br>**Bit 1** - Enable alarm level.<br>**Bit 2** - Reload on zero: load the reload value when the counter reaches zero.<br>**Bit 3-6** - Reserved.<br>**Bit 7** - Enable counter. |

### Frequency control

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 10 | 0 | rw | 0x80 | Control register for channel 0 frequency<br><br>**Bit 0** - Enable frequency low alarm.<br>**Bit 1** - Enable frequency high alarm.<br>**Bit 2-6** - Reserved.<br>**Bit 7** - Enable frequency measurement. |
| 11 | 0 | rw | 0x80 | Control register for channel 1 frequency<br><br>**Bit 0** - Enable frequency low alarm.<br>**Bit 1** - Enable frequency high alarm.<br>**Bit 2-6** - Reserved.<br>**Bit 7** - Enable frequency measurement. |
| 12 | 0 | rw | 0x80 | Control register for channel 2 frequency<br><br>**Bit 0** - Enable frequency low alarm.<br>**Bit 1** - Enable frequency high alarm.<br>**Bit 2-6** - Reserved.<br>**Bit 7** - Enable frequency measurement. |
| 13 | 0 | rw | 0x80 | Control register for channel 3 frequency<br><br>**Bit 0** - Enable frequency low alarm.<br>**Bit 1** - Enable frequency high alarm.<br>**Bit 2-6** - Reserved.<br>**Bit 7** - Enable frequency measurement. |

### Counter reset

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 14 | 0 | w |  | Write 0x55 to reset counter 0. The counter is set to the reload value if *reload on zero* (control bit 2) is set, else to zero. Always reads as zero. |
| 15 | 0 | w |  | Write 0x55 to reset counter 1. The counter is set to the reload value if *reload on zero* (control bit 2) is set, else to zero. Always reads as zero. |
| 16 | 0 | w |  | Write 0x55 to reset counter 2. The counter is set to the reload value if *reload on zero* (control bit 2) is set, else to zero. Always reads as zero. |
| 17 | 0 | w |  | Write 0x55 to reset counter 3. The counter is set to the reload value if *reload on zero* (control bit 2) is set, else to zero. Always reads as zero. |

### Counters

The counters are read only. Set a start value by writing it to the reload registers, setting *reload on zero* and resetting the counter.

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 18 | 0 | r | 0 | 32-bit counter channel 0 (MSB) |
| 19 | 0 | r | 0 | 32-bit counter channel 0 |
| 20 | 0 | r | 0 | 32-bit counter channel 0 |
| 21 | 0 | r | 0 | 32-bit counter channel 0 (LSB) |
| 22 | 0 | r | 0 | 32-bit counter channel 1 (MSB) |
| 23 | 0 | r | 0 | 32-bit counter channel 1 |
| 24 | 0 | r | 0 | 32-bit counter channel 1 |
| 25 | 0 | r | 0 | 32-bit counter channel 1 (LSB) |
| 26 | 0 | r | 0 | 32-bit counter channel 2 (MSB) |
| 27 | 0 | r | 0 | 32-bit counter channel 2 |
| 28 | 0 | r | 0 | 32-bit counter channel 2 |
| 29 | 0 | r | 0 | 32-bit counter channel 2 (LSB) |
| 30 | 0 | r | 0 | 32-bit counter channel 3 (MSB) |
| 31 | 0 | r | 0 | 32-bit counter channel 3 |
| 32 | 0 | r | 0 | 32-bit counter channel 3 |
| 33 | 0 | r | 0 | 32-bit counter channel 3 (LSB) |

### Counter alarm level

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 34 | 0 | rw | 0 | 32-bit counter alarm level channel 0 (MSB) |
| 35 | 0 | rw | 0 | 32-bit counter alarm level channel 0 |
| 36 | 0 | rw | 0 | 32-bit counter alarm level channel 0 |
| 37 | 0 | rw | 0 | 32-bit counter alarm level channel 0 (LSB) |
| 38 | 0 | rw | 0 | 32-bit counter alarm level channel 1 (MSB) |
| 39 | 0 | rw | 0 | 32-bit counter alarm level channel 1 |
| 40 | 0 | rw | 0 | 32-bit counter alarm level channel 1 |
| 41 | 0 | rw | 0 | 32-bit counter alarm level channel 1 (LSB) |
| 42 | 0 | rw | 0 | 32-bit counter alarm level channel 2 (MSB) |
| 43 | 0 | rw | 0 | 32-bit counter alarm level channel 2 |
| 44 | 0 | rw | 0 | 32-bit counter alarm level channel 2 |
| 45 | 0 | rw | 0 | 32-bit counter alarm level channel 2 (LSB) |
| 46 | 0 | rw | 0 | 32-bit counter alarm level channel 3 (MSB) |
| 47 | 0 | rw | 0 | 32-bit counter alarm level channel 3 |
| 48 | 0 | rw | 0 | 32-bit counter alarm level channel 3 |
| 49 | 0 | rw | 0 | 32-bit counter alarm level channel 3 (LSB) |

### Counter reload value

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 50 | 0 | rw | 0 | 32-bit counter reload value channel 0 (MSB) |
| 51 | 0 | rw | 0 | 32-bit counter reload value channel 0 |
| 52 | 0 | rw | 0 | 32-bit counter reload value channel 0 |
| 53 | 0 | rw | 0 | 32-bit counter reload value channel 0 (LSB) |
| 54 | 0 | rw | 0 | 32-bit counter reload value channel 1 (MSB) |
| 55 | 0 | rw | 0 | 32-bit counter reload value channel 1 |
| 56 | 0 | rw | 0 | 32-bit counter reload value channel 1 |
| 57 | 0 | rw | 0 | 32-bit counter reload value channel 1 (LSB) |
| 58 | 0 | rw | 0 | 32-bit counter reload value channel 2 (MSB) |
| 59 | 0 | rw | 0 | 32-bit counter reload value channel 2 |
| 60 | 0 | rw | 0 | 32-bit counter reload value channel 2 |
| 61 | 0 | rw | 0 | 32-bit counter reload value channel 2 (LSB) |
| 62 | 0 | rw | 0 | 32-bit counter reload value channel 3 (MSB) |
| 63 | 0 | rw | 0 | 32-bit counter reload value channel 3 |
| 64 | 0 | rw | 0 | 32-bit counter reload value channel 3 |
| 65 | 0 | rw | 0 | 32-bit counter reload value channel 3 (LSB) |

### Counter hysteresis

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 66 | 0 | rw | 0 | 16-bit counter hysteresis channel 0 (MSB). Default 200 |
| 67 | 0 | rw | 200 | 16-bit counter hysteresis channel 0 (LSB) |
| 68 | 0 | rw | 0 | 16-bit counter hysteresis channel 1 (MSB). Default 200 |
| 69 | 0 | rw | 200 | 16-bit counter hysteresis channel 1 (LSB) |
| 70 | 0 | rw | 0 | 16-bit counter hysteresis channel 2 (MSB). Default 200 |
| 71 | 0 | rw | 200 | 16-bit counter hysteresis channel 2 (LSB) |
| 72 | 0 | rw | 0 | 16-bit counter hysteresis channel 3 (MSB). Default 200 |
| 73 | 0 | rw | 200 | 16-bit counter hysteresis channel 3 (LSB) |

### Report intervals

In seconds, 0 = no events (default). See [Events](./events.md).

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 74 | 0 | rw | 0 | Counter report interval channel 0 |
| 75 | 0 | rw | 0 | Counter report interval channel 1 |
| 76 | 0 | rw | 0 | Counter report interval channel 2 |
| 77 | 0 | rw | 0 | Counter report interval channel 3 |
| 78 | 0 | rw | 0 | Frequency report interval channel 0 |
| 79 | 0 | rw | 0 | Frequency report interval channel 1 |
| 80 | 0 | rw | 0 | Frequency report interval channel 2 |
| 81 | 0 | rw | 0 | Frequency report interval channel 3 |
| 82 | 0 | rw | 0 | Measurement (linearization) report interval channel 0 |
| 83 | 0 | rw | 0 | Measurement (linearization) report interval channel 1 |
| 84 | 0 | rw | 0 | Measurement (linearization) report interval channel 2 |
| 85 | 0 | rw | 0 | Measurement (linearization) report interval channel 3 |

### Linearization events

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 86 | 0 | rw | 0 | Linearization setting channel 0<br><br>**Bit 0** - Calculate with the counter (0) or the frequency (1).<br>**Bit 1-2** - Reserved.<br>**Bit 3-4** - Unit, put in the data coding byte of the event.<br>**Bit 5** - Reserved.<br>**Bit 6** - Class bit 8 (adds 256 to the class).<br>**Bit 7** - Enable measurement events. |
| 87 | 0 | rw | 10 | VSCP class (low eight bits) for the measurement event of channel 0 |
| 88 | 0 | rw | 0 | VSCP type for the measurement event of channel 0 |
| 89 | 0 | rw | 0 | Linearization setting channel 1<br><br>**Bit 0** - Calculate with the counter (0) or the frequency (1).<br>**Bit 1-2** - Reserved.<br>**Bit 3-4** - Unit, put in the data coding byte of the event.<br>**Bit 5** - Reserved.<br>**Bit 6** - Class bit 8 (adds 256 to the class).<br>**Bit 7** - Enable measurement events. |
| 90 | 0 | rw | 10 | VSCP class (low eight bits) for the measurement event of channel 1 |
| 91 | 0 | rw | 0 | VSCP type for the measurement event of channel 1 |
| 92 | 0 | rw | 0 | Linearization setting channel 2<br><br>**Bit 0** - Calculate with the counter (0) or the frequency (1).<br>**Bit 1-2** - Reserved.<br>**Bit 3-4** - Unit, put in the data coding byte of the event.<br>**Bit 5** - Reserved.<br>**Bit 6** - Class bit 8 (adds 256 to the class).<br>**Bit 7** - Enable measurement events. |
| 93 | 0 | rw | 10 | VSCP class (low eight bits) for the measurement event of channel 2 |
| 94 | 0 | rw | 0 | VSCP type for the measurement event of channel 2 |
| 95 | 0 | rw | 0 | Linearization setting channel 3<br><br>**Bit 0** - Calculate with the counter (0) or the frequency (1).<br>**Bit 1-2** - Reserved.<br>**Bit 3-4** - Unit, put in the data coding byte of the event.<br>**Bit 5** - Reserved.<br>**Bit 6** - Class bit 8 (adds 256 to the class).<br>**Bit 7** - Enable measurement events. |
| 96 | 0 | rw | 10 | VSCP class (low eight bits) for the measurement event of channel 3 |
| 97 | 0 | rw | 0 | VSCP type for the measurement event of channel 3 |

### ESP32 extensions

These registers are not on the CAN4VSCP Accra.

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 98 | 0 | rw | menuconfig | Transport. 0 = CAN (Level I), 1 = Wi-Fi (Level II). Used from the next start. See [Transports](./transports.md). |
| 99 | 0 | rw | 0 | Input debounce time in milliseconds. A pulse that comes sooner than this after the last one is not counted. 0 = off. |
| 100 | 0 | rw | 0 | Counter save interval in minutes. The counters are saved in flash this often and before a restart, and are restored at start. 0 = not saved (the counters start at zero, as on the CAN4VSCP Accra). |

## Page 1

### Frequency

Pulses per second, updated every second. Zero when the frequency measurement is disabled.

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 0 | 1 | r | 0 | 32-bit frequency (Hz) channel 0 (MSB) |
| 1 | 1 | r | 0 | 32-bit frequency (Hz) channel 0 |
| 2 | 1 | r | 0 | 32-bit frequency (Hz) channel 0 |
| 3 | 1 | r | 0 | 32-bit frequency (Hz) channel 0 (LSB) |
| 4 | 1 | r | 0 | 32-bit frequency (Hz) channel 1 (MSB) |
| 5 | 1 | r | 0 | 32-bit frequency (Hz) channel 1 |
| 6 | 1 | r | 0 | 32-bit frequency (Hz) channel 1 |
| 7 | 1 | r | 0 | 32-bit frequency (Hz) channel 1 (LSB) |
| 8 | 1 | r | 0 | 32-bit frequency (Hz) channel 2 (MSB) |
| 9 | 1 | r | 0 | 32-bit frequency (Hz) channel 2 |
| 10 | 1 | r | 0 | 32-bit frequency (Hz) channel 2 |
| 11 | 1 | r | 0 | 32-bit frequency (Hz) channel 2 (LSB) |
| 12 | 1 | r | 0 | 32-bit frequency (Hz) channel 3 (MSB) |
| 13 | 1 | r | 0 | 32-bit frequency (Hz) channel 3 |
| 14 | 1 | r | 0 | 32-bit frequency (Hz) channel 3 |
| 15 | 1 | r | 0 | 32-bit frequency (Hz) channel 3 (LSB) |

### Frequency low alarm level

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 16 | 1 | rw | 0 | 32-bit frequency low alarm level channel 0 (MSB) |
| 17 | 1 | rw | 0 | 32-bit frequency low alarm level channel 0 |
| 18 | 1 | rw | 0 | 32-bit frequency low alarm level channel 0 |
| 19 | 1 | rw | 0 | 32-bit frequency low alarm level channel 0 (LSB) |
| 20 | 1 | rw | 0 | 32-bit frequency low alarm level channel 1 (MSB) |
| 21 | 1 | rw | 0 | 32-bit frequency low alarm level channel 1 |
| 22 | 1 | rw | 0 | 32-bit frequency low alarm level channel 1 |
| 23 | 1 | rw | 0 | 32-bit frequency low alarm level channel 1 (LSB) |
| 24 | 1 | rw | 0 | 32-bit frequency low alarm level channel 2 (MSB) |
| 25 | 1 | rw | 0 | 32-bit frequency low alarm level channel 2 |
| 26 | 1 | rw | 0 | 32-bit frequency low alarm level channel 2 |
| 27 | 1 | rw | 0 | 32-bit frequency low alarm level channel 2 (LSB) |
| 28 | 1 | rw | 0 | 32-bit frequency low alarm level channel 3 (MSB) |
| 29 | 1 | rw | 0 | 32-bit frequency low alarm level channel 3 |
| 30 | 1 | rw | 0 | 32-bit frequency low alarm level channel 3 |
| 31 | 1 | rw | 0 | 32-bit frequency low alarm level channel 3 (LSB) |

### Frequency high alarm level

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 32 | 1 | rw | 0 | 32-bit frequency high alarm level channel 0 (MSB) |
| 33 | 1 | rw | 0 | 32-bit frequency high alarm level channel 0 |
| 34 | 1 | rw | 0 | 32-bit frequency high alarm level channel 0 |
| 35 | 1 | rw | 0 | 32-bit frequency high alarm level channel 0 (LSB) |
| 36 | 1 | rw | 0 | 32-bit frequency high alarm level channel 1 (MSB) |
| 37 | 1 | rw | 0 | 32-bit frequency high alarm level channel 1 |
| 38 | 1 | rw | 0 | 32-bit frequency high alarm level channel 1 |
| 39 | 1 | rw | 0 | 32-bit frequency high alarm level channel 1 (LSB) |
| 40 | 1 | rw | 0 | 32-bit frequency high alarm level channel 2 (MSB) |
| 41 | 1 | rw | 0 | 32-bit frequency high alarm level channel 2 |
| 42 | 1 | rw | 0 | 32-bit frequency high alarm level channel 2 |
| 43 | 1 | rw | 0 | 32-bit frequency high alarm level channel 2 (LSB) |
| 44 | 1 | rw | 0 | 32-bit frequency high alarm level channel 3 (MSB) |
| 45 | 1 | rw | 0 | 32-bit frequency high alarm level channel 3 |
| 46 | 1 | rw | 0 | 32-bit frequency high alarm level channel 3 |
| 47 | 1 | rw | 0 | 32-bit frequency high alarm level channel 3 (LSB) |

### Frequency hysteresis

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 48 | 1 | rw | 0 | 16-bit frequency hysteresis channel 0 (MSB). Default 50 |
| 49 | 1 | rw | 50 | 16-bit frequency hysteresis channel 0 (LSB) |
| 50 | 1 | rw | 0 | 16-bit frequency hysteresis channel 1 (MSB). Default 50 |
| 51 | 1 | rw | 50 | 16-bit frequency hysteresis channel 1 (LSB) |
| 52 | 1 | rw | 0 | 16-bit frequency hysteresis channel 2 (MSB). Default 50 |
| 53 | 1 | rw | 50 | 16-bit frequency hysteresis channel 2 (LSB) |
| 54 | 1 | rw | 0 | 16-bit frequency hysteresis channel 3 (MSB). Default 50 |
| 55 | 1 | rw | 50 | 16-bit frequency hysteresis channel 3 (LSB) |

## Page 2

### Linearization constants

IEEE 754 single precision (32-bit) floating point values, MSB first. The measurement is `y = k * x + m`, where `x` is the counter or the frequency (linearization setting bit 0).

| Register | Page | Access | Default | Description |
| -------- | ---- | ------ | ------- | ----------- |
| 0 | 2 | rw | 0 | 32-bit float k channel 0 (MSB) |
| 1 | 2 | rw | 0 | 32-bit float k channel 0 |
| 2 | 2 | rw | 0 | 32-bit float k channel 0 |
| 3 | 2 | rw | 0 | 32-bit float k channel 0 (LSB) |
| 4 | 2 | rw | 0 | 32-bit float k channel 1 (MSB) |
| 5 | 2 | rw | 0 | 32-bit float k channel 1 |
| 6 | 2 | rw | 0 | 32-bit float k channel 1 |
| 7 | 2 | rw | 0 | 32-bit float k channel 1 (LSB) |
| 8 | 2 | rw | 0 | 32-bit float k channel 2 (MSB) |
| 9 | 2 | rw | 0 | 32-bit float k channel 2 |
| 10 | 2 | rw | 0 | 32-bit float k channel 2 |
| 11 | 2 | rw | 0 | 32-bit float k channel 2 (LSB) |
| 12 | 2 | rw | 0 | 32-bit float k channel 3 (MSB) |
| 13 | 2 | rw | 0 | 32-bit float k channel 3 |
| 14 | 2 | rw | 0 | 32-bit float k channel 3 |
| 15 | 2 | rw | 0 | 32-bit float k channel 3 (LSB) |
| 16 | 2 | rw | 0 | 32-bit float m channel 0 (MSB) |
| 17 | 2 | rw | 0 | 32-bit float m channel 0 |
| 18 | 2 | rw | 0 | 32-bit float m channel 0 |
| 19 | 2 | rw | 0 | 32-bit float m channel 0 (LSB) |
| 20 | 2 | rw | 0 | 32-bit float m channel 1 (MSB) |
| 21 | 2 | rw | 0 | 32-bit float m channel 1 |
| 22 | 2 | rw | 0 | 32-bit float m channel 1 |
| 23 | 2 | rw | 0 | 32-bit float m channel 1 (LSB) |
| 24 | 2 | rw | 0 | 32-bit float m channel 2 (MSB) |
| 25 | 2 | rw | 0 | 32-bit float m channel 2 |
| 26 | 2 | rw | 0 | 32-bit float m channel 2 |
| 27 | 2 | rw | 0 | 32-bit float m channel 2 (LSB) |
| 28 | 2 | rw | 0 | 32-bit float m channel 3 (MSB) |
| 29 | 2 | rw | 0 | 32-bit float m channel 3 |
| 30 | 2 | rw | 0 | 32-bit float m channel 3 |
| 31 | 2 | rw | 0 | 32-bit float m channel 3 (LSB) |

## Page 3

| Register | Page | Access | Description |
| -------- | ---- | ------ | ----------- |
| 0-31 | 3 | rw | Decision matrix, four rows of eight bytes. See [Decision matrix](./decisionmatrix.md) |

## Standard registers

The standard registers 0x80-0xFF are as in the [VSCP specification](https://grodansparadis.github.io/vscp-doc-spec/#/./vscp_register_abstraction_model). Some values for this module:

| Register | Value |
| -------- | ----- |
| 0x80 Alarm status | See [Alarms](./alarms.md). Cleared when read |
| 0x94-0x96 Firmware version | 1.1.0 |
| 0x97 Bootloader algorithm | 0xFF, no VSCP bootloader |
| 0xD0-0xDF GUID | `FF:FF:FF:FF:FF:FF:FF:FE:<Wi-Fi MAC>:00:00` |
| 0xE0-0xFF MDF URL | `eurosource.se/accra_esp32_1.xml` (menuconfig) |

[filename](./bottom-copyright.md ':include')

# Events

## Events sent by the module

| Event | When | Data |
| ----- | ---- | ---- |
| [CLASS1.MEASUREMENT (10), Type=1, Count](https://grodansparadis.github.io/vscp-doc-spec/#/./class1.measurement?id=type1) | Every *n* seconds for a channel with a counter report interval (page 0, 74-77) and the counter enabled | **Byte 0** data coding `0b01100xxx`: 32-bit integer, unit 0, sensor index xxx = channel (0x60-0x63).<br>**Byte 1-4** counter value, MSB first. |
| [CLASS1.MEASUREMENT (10), Type=9, Frequency](https://grodansparadis.github.io/vscp-doc-spec/#/./class1.measurement?id=type9) | Every *n* seconds for a channel with a frequency report interval (page 0, 78-81) and frequency measurement enabled | **Byte 0** data coding `0b01100xxx`: 32-bit integer, unit 0 = Hz, sensor index xxx = channel (0x60-0x63).<br>**Byte 1-4** frequency in Hz, MSB first. |
| Linearized measurement, class and type from page 0, 86-97 | Every *n* seconds for a channel with a measurement report interval (page 0, 82-85) and linearization enabled | **Byte 0** data coding `0b101uuxxx`: 32-bit float, unit uu from the setting register, sensor index xxx = channel.<br>**Byte 1-4** `y = k * x + m` as an IEEE 754 single precision float, MSB first. |
| [CLASS1.ALARM (1), Type=2, Alarm occurred](https://grodansparadis.github.io/vscp-doc-spec/#/./class1.alarm?id=type2) | When an armed alarm happens. See [Alarms](./alarms.md) | **Byte 0** index: 0-3 counter alarm, 4-7 frequency low alarm, 8-11 frequency high alarm (channel = index & 3).<br>**Byte 1** zone.<br>**Byte 2** subzone of the channel. |
| [CLASS1.INFORMATION (20), Type=9, Node heartbeat](https://grodansparadis.github.io/vscp-doc-spec/#/./class1.information?id=type9) | Every minute (CAN) | Index 0, zone, subzone |
| [CLASS2.INFORMATION (1026), Type=2, Heartbeat](https://grodansparadis.github.io/vscp-doc-spec/#/./class2.information?id=type2) and [CLASS2.PROTOCOL (1024), Type=20, Capabilities](https://grodansparadis.github.io/vscp-doc-spec/#/./class2.protocol?id=type20) | Every minute (Wi-Fi) | Device name / capabilities and IP address |
| CLASS1.PROTOCOL (0) responses | Answers to register read/write, *who is there*, decision matrix info, ... | |

The measurement and alarm events are sent only when the module is active (on CAN: when it has a nickname). Alarm events have the highest priority (0), the others normal priority (3).

### Linearized measurements

With linearization the pulses become a real measurement. Set for a channel:

- **k** and **m** (page 2) as 32-bit floats
- **bit 0** of the setting register: use the counter (energy, volume, ...) or the frequency (power, flow, ...)
- **bit 3-4**: the unit in the data coding byte, as defined for the measurement type
- the **class** and **type** of the event. The class is normally 10, CLASS1.MEASUREMENT. Bit 6 of the setting register adds 256 to the class.
- **bit 7** to enable it, and a report interval (page 0, 82-85)

The event always has five data bytes: the data coding byte and the float. See [Recipes](./recipes.md) for an energy meter.

## Events the module acts on

All events go through the [decision matrix](./decisionmatrix.md). CLASS1.PROTOCOL events (register read/write, nickname handling, page read/write, *who is there*, decision matrix info, reset device, ...) are handled as the [VSCP specification](https://grodansparadis.github.io/vscp-doc-spec/#/./class1.protocol) says. On Wi-Fi also CLASS2.PROTOCOL register read/write.

[filename](./bottom-copyright.md ':include')

# Alarms

The alarm status standard register (0x80) has one bit for each alarm. A bit is set when the alarm happens, and the register is cleared when it is read.

| Bit | Description |
| --- | ----------- |
| 0 | Alarm counter 0 |
| 1 | Alarm counter 1 |
| 2 | Alarm counter 2 |
| 3 | Alarm counter 3 |
| 4 | Alarm frequency 0 (low or high) |
| 5 | Alarm frequency 1 (low or high) |
| 6 | Alarm frequency 2 (low or high) |
| 7 | Alarm frequency 3 (low or high) |

Each time an alarm happens the module also sends CLASS1.ALARM, Alarm occurred (1, 2) with the alarm index in byte 0 (see [Events](./events.md)).

## Counter alarm

Enabled with bit 1 of the counter control register (page 0, 6-9). The alarm level is in page 0, 34-49 and the hysteresis in page 0, 66-73.

- Counting **up**: the alarm happens when the counter reaches the alarm level (counter ≥ level).
- Counting **down**: the alarm happens when the counter comes down to the alarm level (counter ≤ level). With level 0 this is an alarm when the counter reaches zero.

After an alarm, the next one can happen when the counter has been more than the hysteresis away from the level (for example after a reset or a reload).

## Frequency alarms

Enabled with bit 0 (low) and bit 1 (high) of the frequency control register (page 0, 10-13). The levels are in page 1 (low 16-31, high 32-47) and the hysteresis in page 1, 48-55.

- **Low**: the alarm happens when the frequency goes below the low level. It can happen again when the frequency has been above *low + hysteresis*.
- **High**: the alarm happens when the frequency goes above the high level. It can happen again when the frequency has been below *high − hysteresis*.

The alarms are checked once a second.

[filename](./bottom-copyright.md ':include')

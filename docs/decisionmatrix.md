# Decision matrix

The decision matrix lets events from other nodes control the counters. It has four rows of eight bytes in page 3, registers 0-31, in the standard [Level I format](https://grodansparadis.github.io/vscp-doc-spec/#/./vscp_decision_matrix):

| Byte | Use |
| ---- | --- |
| 0 | Originating address (nickname on CAN; on Wi-Fi the last byte of the sender GUID) |
| 1 | Flags: bit 7 enabled, bit 6 check originating address, bit 4 check zone, bit 3 check subzone, bit 1 class mask bit 8, bit 0 class filter bit 8 |
| 2 | Class mask (low eight bits) |
| 3 | Class filter (low eight bits) |
| 4 | Type mask |
| 5 | Type filter |
| 6 | Action |
| 7 | Action parameter |

When zone and subzone are checked, byte 1 and byte 2 of the event must be the zone (page 0, 0) and subzone (page 0, 1) of the module, or 255 (all). CLASS1.PROTOCOL events are never used by the decision matrix. The same rows are used on CAN and Wi-Fi.

## Actions

The parameter is the channel, 0-3.

| Action | Code | Description |
| ------ | ---- | ----------- |
| **NOOP** | 0 | No operation. |
| **START** | 1 | Start the counter: set the enable bit (bit 7) of its control register. |
| **STOP** | 2 | Stop the counter: clear the enable bit of its control register. |
| **CLEAR** | 3 | Set the counter to zero. |
| **RELOAD** | 4 | Load the reload value (page 0, 50-65) into the counter. |
| **COUNT** | 5 | Count one step, up or down as set for the counter. Reload on zero works as for a pulse. |

START and STOP change the control register, so they are saved and kept after a restart.

## Example

Clear counter 2 when the module gets CLASS1.CONTROL, Reset (30, 9) for its zone and subzone, from any sender:

| Register | Value | |
| -------- | ----- | - |
| 0 | 0x00 | Originating address (not checked) |
| 1 | 0x98 | Enabled, check zone and subzone |
| 2 | 0xFF | Class mask |
| 3 | 0x1E | Class filter: 30, CLASS1.CONTROL |
| 4 | 0xFF | Type mask |
| 5 | 0x09 | Type filter: 9, Reset |
| 6 | 0x03 | CLEAR |
| 7 | 0x02 | Channel 2 |

[filename](./bottom-copyright.md ':include')

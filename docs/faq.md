# FAQ - Frequently Asked Questions

**The LED keeps blinking fast on CAN.**
The module is looking for a nickname and gets no answer. Check that there is at least one more node on the bus, that the bus is terminated at both ends, and CANH/CANL.

**The LED blinks slowly.**
The transport is Wi-Fi and the module can not connect. Check the SSID and password in the firmware. To go back to CAN, hold the init button for more than ten seconds.

**The counters are zero after a power loss.**
Set page 0 register 100 to the number of minutes between saves.

**Can I use the MDF of the CAN4VSCP Accra?**
Yes, the registers are the same. The ESP32 MDF adds registers 98-100 and has the event definitions corrected.

**Can I use both CAN and Wi-Fi at the same time?**
No, one transport at a time. To bridge a CAN4VSCP bus to Wi-Fi use a gateway such as the [Frankfurt Wi-Fi](https://github.com/grodansparadis/can4vscp-frankfurt-wifi).

**How do I update the firmware?**
Over USB or serial with `idf.py flash`. See [Building and flashing](./firmware.md).

[filename](./bottom-copyright.md ':include')

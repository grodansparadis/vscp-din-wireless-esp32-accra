# Getting started

## You need

- The Accra board, or any ESP32 board with a CAN transceiver (CAN) or without one (Wi-Fi only).
- A +9 to +28 V DC power source. On a CAN4VSCP bus the module is powered over the bus.
- For CAN: at least one more CAN4VSCP node or a CAN interface on the bus, for example a [Frankfurt](https://github.com/grodansparadis/can4vscp-frankfurt-wifi) gateway or a USB CAN adapter. A single node can not talk by itself on a CAN bus.
- For Wi-Fi: a 2.4 GHz Wi-Fi network.
- A computer with [VSCP Works](https://github.com/grodansparadis/vscp-works-qt), the VSCP daemon or just `telnet`/`nc` (Wi-Fi).

## First start

1. [Build and flash the firmware](./firmware.md). Set the Wi-Fi network if you want to use Wi-Fi.
2. Power the module. The status LED shows what it does:

   | LED | CAN | Wi-Fi |
   | --- | --- | ----- |
   | Fast blink (100 ms) | Looking for a nickname | |
   | Slow blink (500 ms) | | Connecting to the Wi-Fi network |
   | On | Running | Connected |
   | Very fast blink (50 ms) | Init button held more than 10 s: release to change transport | same |

3. On **CAN** the module starts with nickname discovery the first time, as all CAN4VSCP modules. It keeps the nickname it gets.
4. On **Wi-Fi** the serial monitor shows the IP address, and the module answers on port 9598 (VSCP link protocol).

All four counters are enabled from the start, and so is the frequency measurement. No events are sent until you set a report interval. Set for example register 74 (page 0) to 10 to get the value of counter 0 every ten seconds.

## Try it over Wi-Fi

```
$ telnet 192.168.1.50 9598
Welcome to the VSCP Accra counter module (ESP32)
...
+OK
user vscp
+OK - User name accepted, password please
pass secret
+OK - Ready to work.
```

Read register 18 (the MSB of counter 0) on node 0x10 (the default nickname on Wi-Fi):

```
send 0,0,9,0,,0,-,0x10,18
+OK - Success.
retr
0,0,10,0,...,FF:FF:FF:FF:FF:FF:FF:FE:...:00:00,18,0
```

Set counter 0 to report every ten seconds (register 74 = 10):

```
send 0,0,11,0,,0,-,0x10,74,10
rcvloop
```

and the module sends CLASS1.MEASUREMENT, Count (10, 1) every ten seconds.

## Try it on CAN

Use VSCP Works with a CAN interface (or a Frankfurt gateway). *Scan* finds the module and loads the [MDF](https://github.com/grodansparadis/vscp-din-wireless-esp32-accra/tree/main/mdf), so registers can be read and set by name. The node is a normal CAN4VSCP Level I node.

## Change the transport

Hold the init button for more than ten seconds (the LED blinks very fast) and release it. The module saves the other transport and restarts. Or write 0 (CAN) or 1 (Wi-Fi) to page 0 register 98 and restart the module. See [Transports](./transports.md).

[filename](./bottom-copyright.md ':include')

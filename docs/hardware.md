# Hardware

## Most current information

You find the most current information about the module in its repository <https://github.com/grodansparadis/vscp-din-wireless-esp32-accra>. Schematics and PCB are made in [KiCad](https://kicad.org) and are in the `kicad/esp32-c3` folder.

## The board

The rev A board has

- an ESP32-C3-WROOM-02 module (4 MB flash, PCB antenna)
- an SN65HVD232 3.3 V CAN transceiver with an NUP2105L bus protector and a 120 Ω terminator on a jumper (JP1)
- an R-78C3.3 switching regulator for +9 to +28 V in
- four counter inputs with 22 Ω series resistors, input protection and 10 kΩ pull-ups on jumpers
- a status LED, a power LED and an init button

## GPIO use

These are the defaults in the firmware (`idf.py menuconfig` → *VSCP Accra counter module* → *Board*). They follow the rev A schematic.

| GPIO (ESP32-C3) | Use | Default on the ESP32 |
| --------------- | --- | -------------------- |
| GPIO6 | Channel 0 input (CNT1) | GPIO25 |
| GPIO5 | Channel 1 input (CNT2) | GPIO26 |
| GPIO4 | Channel 2 input (CNT3) | GPIO27 |
| GPIO3 | Channel 3 input (CNT4) | GPIO32 |
| GPIO7 | Status LED (lit when high) | GPIO2 |
| GPIO8 | Init button (low when pressed) | GPIO0 |
| GPIO9 | CAN TX (transceiver D) | GPIO21 |
| GPIO10 | CAN RX (transceiver R) | GPIO22 |
| GPIO18/19 | USB D-/D+ (USB serial/JTAG, flashing and log) | |
| GPIO20/21 | UART0 RX/TX (J5) | |

> GPIO8 and GPIO9 are strapping pins on the ESP32-C3. GPIO9 selects the boot mode at reset: high (the internal pull-up, the transceiver D input does not drive it) is a normal start, low is download mode. GPIO8 only matters in download mode, so holding the init button during reset does not change how the module starts.

## Connectors

The pin numbers below are from the rev A netlist. Check the silk screen and the current schematic for your board.

### J1 - CAN and power

| Pin | Use |
| --- | --- |
| 1 | GND |
| 2 | CANL |
| 3 | CANH |
| 4 | +9 to +28 V DC |

### J4 - Counter inputs (12 pin terminal block)

| Pin | Use |
| --- | --- |
| 1 | +3.3 V |
| 2 | GND |
| 3 | Channel 3 input |
| 4 | +3.3 V |
| 5 | GND |
| 6 | Channel 2 input |
| 7 | +3.3 V |
| 8 | GND |
| 9 | Channel 1 input |
| 10 | +3.3 V |
| 11 | GND |
| 12 | Channel 0 input |

The inputs are **3.3 V logic**. A switch, a reed contact or an open collector/S0 output is connected between the input and GND, with the pull-up for the channel enabled. A signal from another circuit must not go above 3.3 V.

### J3 - Pull-ups

| Pair | Use |
| ---- | --- |
| 1-2 | 10 kΩ pull-up to 3.3 V for channel 0 |
| 3-4 | 10 kΩ pull-up to 3.3 V for channel 1 |
| 5-6 | 10 kΩ pull-up to 3.3 V for channel 2 |
| 7-8 | 10 kΩ pull-up to 3.3 V for channel 3 |

The ESP32 internal pull-ups (about 45 kΩ) are also enabled by default (menuconfig *Enable the internal pull-up on the inputs*).

### J5 - Serial (UART0)

| Pin | Use |
| --- | --- |
| 1 | +3.3 V |
| 2 | RXD |
| 3 | TXD |
| 4 | GND |

### J2 - USB

| Pin | Use |
| --- | --- |
| 1 | USB D- |
| 2 | USB D+ |
| 3 | +9 to +28 V DC |
| 4 | GND |

The ESP32-C3 has a USB serial/JTAG port on these pins. It is used to flash the firmware and to see the log.

### JP1 - Terminator

Put a jumper on JP1 to connect the 120 Ω terminator between CANH and CANL, when the module is at one end of the bus.

## Counting

There is no pulse counter peripheral on the ESP32-C3, so every edge on an input gives a GPIO interrupt that counts it. The firmware counts on the rising edge, as the CAN4VSCP Accra, or on the falling edge (menuconfig *Count on the falling edge*). Either edge counts each pulse once.

Each pulse costs one interrupt, so very high pulse rates take CPU time from VSCP and Wi-Fi. The highest rate has not been measured yet; utility meters (S0, a few pulses per second) and signals up to a few kHz are well within what an interrupt per pulse handles. For mechanical contacts set a debounce time in page 0 register 99 so bounces are not counted.

[filename](./bottom-copyright.md ':include')

# Accra counter module for the ESP32

**Document version:** ${/var/document-version} - ${/var/creation-time}
[HISTORY](./history.md)

Accra counts pulses on four channels and measures their frequency. Each channel can:

- count up or down, start from a reload value and reload itself when it reaches zero
- raise an alarm when the counter reaches a level, or when the frequency goes above or below a window
- translate the pulses to a real measurement with `y = k * x + m`, where `x` is the counter or the frequency. A channel that counts S0 pulses from an energy meter can, for example, send kWh and W.

Counters, frequencies and measurements are sent as VSCP events at the intervals you set, and the module has a decision matrix so other VSCP events can start, stop, clear, reload or step the counters.

This is the ESP32 version of the [CAN4VSCP Accra module](https://github.com/grodansparadis/can4vscp-accra). It has the same registers, events and decision matrix as the CAN4VSCP Accra, so setups and tools made for it also work here (see [the differences](./differences.md)). The module talks VSCP over one of two transports:

| Transport | VSCP level | How |
| --------- | ---------- | --- |
| **CAN** | Level I | On a CAN4VSCP bus at 125 kbit/s, like all CAN4VSCP modules. The module gets its nickname by nickname discovery. |
| **Wi-Fi** | Level II | VSCP link protocol (TCP/IP), UDP, multicast and MQTT, all at the same time. |

You choose the transport in a register, with the init button, or when you build the firmware. See [Transports](./transports.md).

* [Repository for the module](https://github.com/grodansparadis/vscp-din-wireless-esp32-accra)
  * This manual is available [here](https://grodansparadis.github.io/vscp-din-wireless-esp32-accra/)
  * Schematics and PCB are in the [kicad](https://github.com/grodansparadis/vscp-din-wireless-esp32-accra/tree/main/kicad) folder
  * Firmware source is in the [firmware](https://github.com/grodansparadis/vscp-din-wireless-esp32-accra/tree/main/firmware) folder
  * [MDF for the module](https://github.com/grodansparadis/vscp-din-wireless-esp32-accra/tree/main/mdf)

## The raw facts

| Parameter | Value |
| --------- | ----- |
| Hardware | ESP32-C3-WROOM-02 (rev A board). The firmware also runs on the ESP32 and other ESP32 chips with a TWAI (CAN) controller |
| Firmware version | 1.1.0 |
| Supply voltage | +9 to +28 V DC |
| Inputs | Four, 3.3 V logic, optional 10 kΩ pull-ups |
| Counters | 32 bits, up or down |
| Frequency | Pulses per second, updated every second |
| CAN | CAN4VSCP, 125 kbit/s, 29-bit identifiers, VSCP Level I |
| Wi-Fi | 2.4 GHz, VSCP Level II: link protocol (port 9598), UDP (port 33333), multicast (224.0.23.158:44444), MQTT |
| Decision matrix | Four rows (Level I format) |

## VSCP

![VSCP logo](./images/logo_100.png)

VSCP is a free and open automation protocol for IoT and m2m devices. Visit [the VSCP site](https://www.vscp.org) for more information.

**VSCP is free.** Placed in the **public domain**. Free to use. Free to change. Free to do whatever you want to do with it. VSCP is not owned by anyone. VSCP will stay free and gratis forever.

The specification for the VSCP protocol is [here](https://grodansparadis.github.io/vscp-doc-spec/#/).

VSCP documentation for various parts can be found [here](https://docs.vscp.org/).

If you use VSCP please consider contributing resources or time to the project ([https://github.com/sponsors/grodansparadis](https://github.com/sponsors/grodansparadis)).

## Buy a module

<img src="./images/grodan_logo.png" alt="Grodans Paradis AB" width="200"/>

Ready made modules can be bought from [Grodans Paradis AB](https://www.grodansparadis.com).

## Document license

This document is licensed under [Creative Commons BY 4.0](https://creativecommons.org/licenses/by/4.0/) and can be freely copied, redistributed, remixed, transformed, built upon as long as you give credits to the author.

[filename](./bottom-copyright.md ':include')

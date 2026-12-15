# vscp-din-wireless-esp32-accra

[![Build](https://github.com/grodansparadis/vscp-din-wireless-esp32-accra/actions/workflows/build.yml/badge.svg)](https://github.com/grodansparadis/vscp-din-wireless-esp32-accra/actions/workflows/build.yml)

Version 2 of the Accra counter module: the [CAN4VSCP Accra](https://github.com/grodansparadis/can4vscp-accra) on an ESP32-C3, with CAN **or** Wi-Fi.

Accra counts pulses on four channels and measures their frequency. Each channel has a 32-bit up/down counter with reload, counter and frequency alarms with hysteresis, and a linear calculation (`y = k * x + m`) that turns pulses into real measurements, for example kWh from an energy meter. It has the same registers, events and decision matrix as the CAN4VSCP Accra.

The transport is selectable (register, init button or menuconfig):

- **CAN** - a VSCP Level I node on a CAN4VSCP bus (125 kbit/s, nickname discovery)
- **Wi-Fi** - a VSCP Level II node: VSCP link protocol (TCP/IP), UDP, multicast and MQTT

## Documentation

* [User manual](https://grodansparadis.github.io/vscp-din-wireless-esp32-accra/) (the `docs` folder, made with [docsify](https://docsify.js.org))

## Project files

| Folder | |
| ------ | - |
| `firmware` | ESP-IDF (6.0 or later) firmware. See [Building and flashing](docs/firmware.md) |
| `mdf` | Module Description File, `accra_esp32_1.xml` |
| `kicad/esp32-c3` | Schematics and PCB (KiCad) |
| `docs` | User manual (docsify) |
| `design-docs` | Design notes |

## Quick start

```bash
cd firmware
cp sdkconfig.defaults.local.example sdkconfig.defaults.local   # Wi-Fi: set SSID and password
idf.py set-target esp32c3
idf.py build flash monitor
```

To view the manual locally: `npx docsify-cli serve docs`.

Part of the [VSCP Project](https://www.vscp.org).

Copyright 2022-2026 (C) Åke Hedman, [Grodans Paradis AB](https://www.grodansparadis.com).
Licensed under the MIT License. See the LICENSE file.

## Manual as PDF

The whole manual is available as a PDF:
[vscp-din-wireless-esp32-accra.pdf](https://github.com/grodansparadis/vscp-din-wireless-esp32-accra/releases/download/docs-latest/vscp-din-wireless-esp32-accra.pdf) (latest, made from the docs on main).
Every release includes the PDF manual of its own version, made by the
**PDF manual** workflow; see [docs/tools/README.md](docs/tools/README.md).

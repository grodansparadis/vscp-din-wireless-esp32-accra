# Changes in vscp-din-wireless-esp32-accra

Every change that goes into a release is listed here, newest release first.
Add each change under **Unreleased** when it is made. When a release is
tagged, rename **Unreleased** to the version and date, and start a new
**Unreleased** section above it.

## Unreleased

- Added a GitHub Actions build (firmware and host test) and its badge in the README.
- ESP32 firmware (ESP-IDF 6) for the Accra counter module, with CAN (CAN4VSCP, Level I) or Wi-Fi (Level II: link protocol, UDP, multicast, MQTT) as transport. Same registers, events and decision matrix as the CAN4VSCP Accra, plus transport, debounce and counter save registers (page 0, 98-100)
- MDF accra_esp32_1.xml
- User manual in docs (docsify)
- esp32 project removed, only C3 now (ade1d02)
- Removed backups from repository (afc2470)
- Closed open ground plane (5764e73)
- Added protection diod on input (57506f4)
- Added board to board connectors (d066d9c)
- Changes power caps to SMD (825015e)
- Removed some junk (7560632)

## rev-A - 2022-09-04

- Removing unused files (532be5e)
- Added bom (ea8bc2c)
- Added config standard link (30c93fe)
- Added CAN notes (8904185)
- Added board files (232ae60)
- Initial commit (883e9f1)

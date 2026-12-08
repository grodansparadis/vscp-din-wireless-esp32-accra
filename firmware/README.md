# Accra counter module firmware (ESP32)

ESP-IDF 6.0+ project for the VSCP Accra counter module on the ESP32-C3 (and other ESP32 chips with a TWAI controller).

| File | |
| ---- | - |
| `main/main.c` | Start: settings, transport (CAN or Wi-Fi), GUID |
| `main/accra.c`, `accra.h` | The node: counting (GPIO interrupts), frequency, alarms, linearization, registers, decision matrix. Runs the vscp-firmware Level II code as a Level I node on CAN and a Level II node on Wi-Fi |
| `main/can_transport.c` | CAN4VSCP over the TWAI controller (125 kbit/s, 29-bit ids) |
| `main/link_server.c`, `udp_transport.c`, `mqtt_transport.c` | Wi-Fi transports: VSCP link protocol, UDP/multicast and MQTT |
| `main/Kconfig.projbuild` | Settings (`idf.py menuconfig` → VSCP Accra counter module) |

```bash
cp sdkconfig.defaults.local.example sdkconfig.defaults.local   # Wi-Fi settings, not committed
idf.py set-target esp32c3
idf.py build flash monitor
```

See the [user manual](../docs/firmware.md) for the settings and the [register map](../docs/registers.md).

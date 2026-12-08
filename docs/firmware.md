# Building and flashing the firmware

The firmware is an [ESP-IDF](https://docs.espressif.com/projects/esp-idf/en/latest/esp32c3/get-started/) project in the `firmware` folder. It needs ESP-IDF 6.0 or later. The VSCP code ([vscp-firmware](https://github.com/grodansparadis/vscp-firmware)) is fetched when the project is configured, and the MQTT client and cJSON come from the ESP component registry.

## Build

```bash
git clone https://github.com/grodansparadis/vscp-din-wireless-esp32-accra.git
cd vscp-din-wireless-esp32-accra/firmware
cp sdkconfig.defaults.local.example sdkconfig.defaults.local   # Wi-Fi only: set SSID and password
idf.py set-target esp32c3        # or esp32, esp32s3, esp32c6 ...
idf.py build
```

`sdkconfig.defaults.local` is not committed, so the Wi-Fi password stays on your computer. When you change it, delete `sdkconfig` (or run `idf.py reconfigure`) so the new values are used.

For a local checkout of vscp-firmware use

```bash
idf.py -DFETCHCONTENT_SOURCE_DIR_VSCP_FIRMWARE=/path/to/vscp-firmware build
```

## Flash

Connect the USB port (J2) or a 3.3 V serial adapter on J5 and run

```bash
idf.py -p /dev/ttyACM0 flash monitor
```

The monitor shows what the module does:

```
I (312) main: Accra counter module, transport CAN
I (322) can: CAN4VSCP at 125 kbit/s, TX GPIO9 RX GPIO10
I (332) accra: VSCP Level I (CAN) node, nickname 0xffff
```

or, on Wi-Fi,

```
I (312) main: Accra counter module, transport Wi-Fi
I (1890) main: Got IP address 192.168.1.50
I (1900) link: VSCP link protocol server on port 9598
I (1900) udp: UDP: port 33333, events to 255.255.255.255
I (1900) udp: Multicast: group 224.0.23.158 port 44444
```

The module has no VSCP bootloader (the standard register for the bootloader algorithm reads 0xFF). Update the firmware over USB or serial as above.

## Settings (menuconfig)

`idf.py menuconfig` → **VSCP Accra counter module**:

| Setting | Default | |
| ------- | ------- | - |
| Transport on first start | CAN | Used when the module starts with an empty flash. After that the transport is in page 0 register 98 |
| MDF URL | `eurosource.se/accra_esp32_1.xml` | Max 32 characters, without `http://` |
| Board | Rev A pins | Input, LED, button and CAN pins, counting edge, internal pull-ups. See [Hardware](./hardware.md) |
| Wi-Fi | | SSID, password, and the nickname used for CLASS1.PROTOCOL register access over Wi-Fi (0x10) |
| VSCP link protocol | On, port 9598, user `vscp`, password `secret`, 3 clients | |
| UDP | On, port 33333, to 255.255.255.255 | |
| Multicast | On, 224.0.23.158 port 44444, TTL 1 | |
| MQTT | Off | Broker URI, user, password, publish topic `vscp/{guid}/{class}/{type}`, subscribe topic `vscp/{guid}/in` |
| Time | SNTP from pool.ntp.org | Timestamps in events (Wi-Fi) |

Both transports are always in the firmware; the settings for the one not in use are just not used.

## Erase the settings

All registers are kept in flash (NVS). To start over with the defaults and the transport chosen in menuconfig:

```bash
idf.py -p /dev/ttyACM0 erase-flash flash
```

Restoring the defaults with VSCP (the GUID reset sequence, or *drop nickname* with the restore flag) resets the registers and the counters but keeps the transport. The nickname is kept by the GUID reset sequence; *drop nickname* drops it, as its name says, unless its keep-nickname flag is set.

[filename](./bottom-copyright.md ':include')

<p align="center">
  <img src="https://cdn.jsdelivr.net/gh/MidnightCOM1/Idle-Obelisk-Miner-Bot-public@5e377dff7472e8804de653477c99d9afd1517797/web/static/images/header-web.png" width="650" alt="IOM:Bot — WebUI">
</p>

# Idle Obelisk Miner Bot

Automate **Idle Obelisk Miner** from a Windows dashboard. Collect Freebies, manage Lootbugs and build workflows with visual conditions. Use the in-game stats export to compare progress and plan your next upgrade.

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows&logoColor=white)
![WebUI](https://img.shields.io/badge/WebUI-Flask-000000?logo=flask&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Realtime-Socket.IO-010101?logo=socketdotio&logoColor=white)
![OpenCV](https://img.shields.io/badge/Vision-OpenCV-5C3EE8?logo=opencv&logoColor=white)
![ADB](https://img.shields.io/badge/Input-ADB-3DDC84?logo=android&logoColor=white)
![Emulator](https://img.shields.io/badge/Emulator-900%20%C3%97%201600-2ea44f)
![Phone](https://img.shields.io/badge/Phone-1440%20%C3%97%203120-2ea44f)

The bot uses ADB screenshots and OpenCV template matching. The bot, Stats viewer and Farm planner work without root.

## Contents

[Features](#features) · [Requirements](#requirements) · [Getting started](#getting-started) · [Dashboard tour](#dashboard-tour) · [Further documentation](#further-documentation) · [License](#license)

## Features

| Feature | What it does |
| --- | --- |
| **Freebies** | Collect banked packs and follow the next pack timer on the phone profile. |
| **Lootbugs** | Collect rewards individually or use Loot-All on a phone. Paid Loot-All offers are off by default. |
| **Founders Bundle** | Collect consecutive bundles for accounts that own the pack. |
| **Workflows** | Combine taps, swipes, image checks and level conditions in the visual editor. |
| **Stats viewer** | Keep an in-game export as a reference and see what changed since your last session. |
| **Farm planner** | Forecast rewards, compare farming rates and check upgrade costs without sending game inputs. |
| **Live dashboard** | Pause the bot, review logs and track scans, notices and estimated gem gains. |

## Requirements

- Windows, Python 3.10+ (3.10–3.13 recommended), ADB and a modern browser.
- **English** game language and a matching **portrait** screenshot size.

| Profile | Android capture | Setup |
| --- | --- | --- |
| Emulator · default | 900 × 1600 | [MEmu or MuMu](docs/SETUP.md#requirements) |
| Android phone · USB | 1440 × 3120 | [Authorize ADB and select the phone profile](docs/PHONE.md#connect-a-phone) |

Check the Android capture size. Other layouts need matching screen regions and templates.

## Getting started

> [!IMPORTANT]
> Starting the dashboard also starts automation. Keep the game in the background until you have checked the device and startup settings. The phone profile includes a rotation that spends bombs.

1. Download or clone this repository into a writable folder and run **[INSTALL-ENVIRONMENT.bat](INSTALL-ENVIRONMENT.bat)**.
2. Connect your device. Run `adb devices` to check its address or USB serial.
3. Launch **[StartWebUI.vbs](StartWebUI.vbs)** or **[StartWebUI.bat](StartWebUI.bat)** and open [the dashboard](http://127.0.0.1:6001).
4. Select **Pause bot**. Under **Configuration → Settings**, check **ADB** and **Startup Defaults**. For USB, set the serial, enable `PHONE_PROFILE` and disable `ADB_AUTO_CONNECT`.
5. **Save Settings** and **Restart**. Review the active workflows, open the game and select **Resume bot**.

The dashboard accepts connections from the local network without a login. Use a trusted network and review [LAN access](docs/SETUP.md#lan-access).

## Dashboard tour

![Dashboard with status, controls, workflows, live logs and statistics](https://cdn.jsdelivr.net/gh/MidnightCOM1/Idle-Obelisk-Miner-Bot-public@5e377dff7472e8804de653477c99d9afd1517797/images/assets/readme-dashboard.jpg)

*Example emulator session. Available controls and counters depend on the profile.*

**Pause bot** stops new inputs while keeping your selections. Use **Save Workflows → Reload** for workflow edits and **Save Settings → Restart** for general settings.

On the phone profile, **Export Stats To JSON** replaces the Android clipboard every 30 minutes. Open **Stats viewer → Keep as reference** to start a comparison. After a later export, check **Farm planner → Planning → Progress report**.

## Further documentation

| I want to… | Guide |
| --- | --- |
| Connect a device or fix a failed launch | [Setup](docs/SETUP.md) · [Multiple emulators](docs/SETUP.md#adb-and-multiple-emulator-instances) · [Troubleshooting](docs/SETUP.md#troubleshooting) |
| Configure automation | [Dashboard and settings](docs/DASHBOARD.md) · [Workflow editor](docs/WORKFLOWS.md) |
| Configure phone collection and spending | [Phone profile](docs/PHONE.md) · [Loot-All settings](docs/PHONE.md#loot-all-settings) |
| Compare progress or forecast yields | [Stats viewer](docs/PHONE.md#stats-viewer) · [Farm planner](docs/FARM_PLANNER.md) |
| Understand the counters and captures | [Statistics](docs/STATISTICS.md) · [Screenshots](docs/SCREENSHOTS.md) · [Notices](docs/NOTICES.md) |
| Work on the code | [Project context](docs/PROJECT_CONTEXT.md) · [Reliability](docs/RELIABILITY.md) |

Optional save backups and imports are hidden by default. See [Experimental tools](docs/PHONE.md#experimental-tools) for the separate root and SSHFS setup.

## License

[PolyForm Noncommercial License 1.0.0](LICENSE.md) · [Usage and redistribution](docs/SETUP.md#license)

Required Notice: Copyright (c) 2026 CookieStealer90

This unofficial project is independent of the game developer. Use it at your own risk and follow the game's rules. Automation may result in account restrictions.

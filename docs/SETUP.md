# Installation and troubleshooting

[Home](../README.md) · [Setup](SETUP.md) · [Dashboard](DASHBOARD.md) · [Phone](PHONE.md) · [Workflows](WORKFLOWS.md) · [Farm planner](FARM_PLANNER.md)

[Requirements](#requirements) · [First launch](#getting-started) · [LAN](#lan-access) · [Backups](#configuration-files-and-backups) · [Multiple devices](#adb-and-multiple-emulator-instances) · [Troubleshooting](#troubleshooting)

## Requirements

- **Windows** with Python **3.10+**. Python 3.10–3.13 is the existing setup recommendation. Windows CI includes Python 3.10, 3.13 and 3.14; this does not imply every interpreter/package combination or real-game setup has been tested.
- **ADB** from the emulator or on `PATH`.
- Idle Obelisk Miner on a [supported phone](PHONE.md) or an Android emulator. Primary emulator targets are **MEmu Android 9** and **MuMu Android 12**.
- Packages from [`requirements.txt`](../requirements.txt), including Flask, Flask-SocketIO, OpenCV, Pillow and tray integration.
- A modern browser. The Socket.IO client loads from an external CDN.

**Set the game language to English.** Templates depend on the game's visual appearance.

**Current default ROIs target a 900 × 1600 portrait Android screenshot.** Check actual capture dimensions, not just emulator window size or device-profile labels. Landscape 1600 × 900 and other resolutions require matching ROIs/templates; there is no automatic adaptation.

Other devices or renderers may require calibration. The existing setup recommends DirectX for MEmu and Vulkan for MuMu; verify matching quality on your installation.

## Getting started

> [!WARNING]
> Launching the dashboard also starts the bot. Saved settings can trigger game actions immediately. Review your device and startup choices before connecting a running game.

1. Start the emulator or connect your phone. Leave the game in the background during setup. Confirm Android capture dimensions and the ADB device address.
2. Put the project in a writable directory. Discovery checks emulator paths, `adb.exe` in the project's parent directory and finally `PATH`.
3. Run `INSTALL-ENVIRONMENT.bat`. It creates a project-local `.venv` and installs `requirements.txt` into that interpreter. Installation errors remain visible. The equivalent command is:

   ```powershell
   py -3 tools/python_environment.py --install
   ```

4. Optionally run `TEST-ENVIRONMENT.bat` to check dependencies and ADB. It prefers the project's `.venv`, otherwise searches Python 3.14 down to 3.10 through `py`, then tries Python 3.10+ on `PATH`. It performs imports, can contact ADB and writes temporary files; it is not a read-only regression test.
5. Run `StartWebUI.vbs` or `StartWebUI.bat` for tray operation. For a console session:

   ```powershell
   .\.venv\Scripts\python.exe main.py
   ```

6. Open [the dashboard](http://127.0.0.1:6001). From another trusted LAN device, open **http://HOST-LAN-IP:6001**, replacing `HOST-LAN-IP` with the bot computer's address. A phone's `localhost` refers to the phone itself.
7. Select **Pause bot**. Check ADB, screen regions and Startup Defaults. Save settings, restart and review the workflows. Open the game in English, then select **Resume bot**.

The tray menu provides the WebUI, logs, restart and exit. Both launchers prefer the project's `.venv`, independent of global `python`/`pythonw` PATH entries. Existing global installations can still launch without a `.venv`; running the installer makes interpreter selection deterministic. An incomplete `.venv` reports an error rather than silently selecting another Python. No existing settings or workflows are replaced by installation.

Use `StartWebUI.bat 7000` or `.\.venv\Scripts\python.exe main.py 7000` for another WebUI port. Tray links and restarts retain that port. Quit and Restart intentionally terminate the process immediately; the latest uncheckpointed statistics time can be lost.

### LAN access

The server binds to `0.0.0.0` and restricts clients to local/LAN addresses by default. Allow its port through Windows Firewall on your trusted private network if needed.

There is **no user authentication**: trusted LAN clients can control the bot. HTTP and Socket.IO check origins, including scheme, host and port. Public exposure and reverse proxies need separate access controls. `OBELISKBOT_ALLOW_PUBLIC=1` disables the IP restriction only; it does not add authentication or disable origin checks, and is not required for normal LAN use.

## Saving, reloading and restarting

| Change | Save with | Apply with |
| --- | --- | --- |
| General settings, ROIs, timing or Startup Defaults | **Save Settings** | **Restart** the process. |
| Workflow steps, names, ordering or definitions | **Save Workflows** | **Reload**, after the running workflow and its subworkflows finish. |
| Runtime feature switches or per-workflow Auto | Dashboard controls | Current session; configure startup behavior separately. |
| Browser display/filter controls | Panel controls | No process restart. |

Validation reports invalid values. Reload distinguishes pending, applied and error states; failure retains the active definitions. Reload preserves runtime flags and counters for surviving slugs, so changing **Enabled on Startup** does not replace current Auto state.

## Configuration files and backups

| File or directory | Purpose |
| --- | --- |
| `config/settings.py` | Central defaults, followed by local overrides at import. |
| `config/user_settings.json` | Local settings saved through the WebUI. |
| `config/config_workflows.py` | Built-in workflows used when the local workflow file is missing. |
| `config/user_workflows.json` | Complete local workflow collection, replacing defaults without merging. An empty collection means no workflows. |
| `gem_statistics.json` | Persistent estimated gems, uptime and rolling buckets. |
| `temp/notices/` | Notice images and dismissal bookkeeping; preserve during temporary-file cleanup. |
| `config/web_secret.json` | Automatically generated per-installation Flask signing key. Keep private. |
| `bot.log` | Rotating application log. |

Tray messages, stdout/stderr and bot messages share this one active log and the same rotation lock. The existing `bot.log.1` and later rotation copies remain available.

Settings/workflow saves use validation and atomic JSON writes. Concurrent browser edits are not merged: the last successful whole-document save wins. Back up settings, workflows, statistics and unread notices before moving installations. JSON files, logs and temporary captures are excluded from Git; committing the source does not back up your local setup.

## ADB and multiple emulator instances

The bot tries **DEVICE**, then **ADB_SCAN_PORTS** if automatic connection is enabled and the preferred address is unavailable. Logs show the selected executable and device. With several instances, verify the selected address before enabling automation. Fallback scanning discovers a connection; it does not coordinate multiple devices.

Use your emulator's ADB executable or an ADB on `PATH` to inspect connections:

```powershell
adb devices
adb connect 127.0.0.1:16384
```

The port is an example; use your instance's actual address. Save and restart after changing the preferred device or fallback ports.

### Can I run two emulator instances at the same time?

Yes. Run one bot process per emulator from **separate project directories**, with separate local settings, screenshot caches, statistics and logs. Create each Python environment in its own directory; do not copy an existing `.venv` between locations. Each installation should generate its own `config/web_secret.json`.

For example, assign emulator A to `DEVICE=127.0.0.1:16384` and WebUI port 6001, and emulator B to `DEVICE=127.0.0.1:16416` and WebUI port 6002. These device ports are examples; inspect your actual emulator addresses first.

Set **ADB_AUTO_CONNECT=false** in each copy to disable automatic connection, fallback scanning and device switching. Establish the desired emulator connection externally first, for example with `adb connect ADDRESS`, then start that copy. A fixed DEVICE alone does not disable fallback when automatic connection remains enabled. Start the second dashboard with `StartWebUI.bat 6002` and verify its displayed device before enabling automation.

There is intentionally no global single-instance restriction. Action locks and file locks apply within one process. Starting two copies from the same directory would share files and is not the supported two-emulator setup. During ADB timeouts, dashboard commands may wait for the central watchdog; this dispatch behavior is unchanged.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Dashboard cannot connect | Process, host, port, Socket.IO CDN availability and, for LAN clients, the host firewall. |
| Game not detected | Selected device, foreground screen, English language, resolution, detection ROI/template and capture errors. A capture failure can report the game as absent. |
| Feature ON but waiting | Countdown and logs: action-lock waits, game-detection retries or the long-term interval may explain it. |
| Lootbug dialog stays open | Remembered selection, confirmation setting, Buy ROI/template and bounded retry logs. This applies to the emulator. See [phone Loot-All settings](PHONE.md#loot-all-settings) for the phone profile. |
| Manual workflow rejected | Enable the master switch and wait for the current workflow. Check rejection messages and lock waits. |
| Saved settings unchanged | Save Settings and restart. Reload applies workflows only. |
| Workflow edits have no effect | Save Workflows, Reload and check completion/errors. Enabled on Startup is separate from current Auto state. |
| Level conditions unavailable | Enable/configure level detection, save and restart; check digit ROI/templates. |
| Statistics grey or unavailable | Enable Freebies for tracking; averages/windows need sufficient time. Legacy uptime cannot be reconstructed. |
| Old or unavailable screenshot | Enable the viewer; check configured filenames and capture logs. The viewer does not capture a new frame. |
| Notice saving stops | Archive errors, size limit, captures and supported frame templates. Preserve unread images before cleanup. |

## Limitations and responsible use

A successful ADB command confirms input submission, not an in-game reward. Counters and configured gem estimates are not balance measurements. Lootbug's fresh Buy-box disappearance check is not independent reward verification. Real-game behavior depends on timing, layout, templates and the game version.

This unofficial project is not affiliated with the game developer. Use at your own risk and in accordance with the game's rules. Input variation does not guarantee protection from detection or account restrictions.

## License

This project's original software is licensed under the [PolyForm Noncommercial License 1.0.0](../LICENSE.md).

Required Notice: Copyright (c) 2026 CookieStealer90

- Private and noncommercial use is permitted under the license, including personal hobby use without any anticipated commercial application.
- You may modify and further develop the source code for purposes permitted by the license.
- You may publish and redistribute modified versions free of charge for noncommercial purposes, subject to the license terms. Free distribution alone does not make a commercial purpose noncommercial.
- Commercial use, sale and commercial marketing are not permitted without separate permission from the rights holder, except where the license expressly treats a use as a permitted purpose (including its Noncommercial Organizations provision).
- When redistributing any part of the software, provide the license terms or their official URL and preserve all required copyright notices, including the Required Notice above.

The license does not require you to publish your source code. This section is a summary; the full [license text](../LICENSE.md) governs.

Third-party libraries and services retain their own licenses and terms. Game artwork, screenshots, templates derived from the game and other third-party material remain subject to their respective owners' rights; this project license does not grant rights that the project author does not hold.

# IOM Companion

Use Android 14 or newer with the English 1440 x 3120 portrait layout.
The desktop bot can run over private Wi-Fi without ADB or root.
The standalone USB monitor remains a separate read-only option.

## Pair over local Wi-Fi

1. On the dashboard under **Configuration > Settings > ADB**, enable
   **COMPANION_WIFI**. Optionally enter the phone IPv4 in **COMPANION_HOST**.
   Save and restart. This enables the phone profile and starts paused.
2. Connect both devices to the same trusted private network. On Android,
   enable **IOM Companion game controls** in Accessibility > Installed apps.
   The service checks the foreground game and permits taps and swipes.
   Input can spend game resources. Review startup features before resuming.
3. Check **Phone IP** in the local dashboard. If blank or outdated, tap
   **Enable local Wi-Fi** in Companion to see the address and enter it.
   Click **Show QR code**, then **Scan dashboard QR** on your phone.
   Allow camera access and scan your own PC screen within two minutes.
   Scanning starts Wi-Fi and replaces the previous session. The code is
   single-use and stays in memory. Never share a screenshot of it.
   Alternatively choose **Pair manually** and enter the phone session code.
   Pair again after a restart or network change.
4. Tap **Share game window** and select **only Idle Obelisk Miner**.
   Keep the game visible and unlocked. Check HUD detection and press
   **Resume** on the dashboard. Pausing stops bot actions, while status
   polling and on-device analysis can continue.
5. **Disconnect** forgets the code on the PC. **Stop sharing** on Android
   ends capture and Wi-Fi. Disable the accessibility service to revoke input.

The phone listens on TCP 49871 on its private Wi-Fi address and checks
the directly connected subnet. Cellular and VPN connections are rejected.
Do not forward ports. TLS uses the displayed certificate fingerprint and a
per-session PIN. The dashboard listens on loopback. There is no ADB fallback.
The bot can request 864 x 1872 PNG frames and use its usual local screenshot
cache. Android checks the game window again before sending input. A status
flag alone cannot authorize a tap. Failed gestures are never replayed.

**Stats** require an explicit in-game JSON export. Use **Paste game stats
for paired PC** in Companion, return to the game and request a refresh
within five minutes. The running bot checks for a new export after 30
minutes. The phone never exposes general clipboard or shell access.

## USB monitor

Leave local Wi-Fi disabled. Open Companion, launch **StartMonitor.bat**
and enter the separate six-digit USB code. Share the game as above.
The [monitor](pc/README.md) receives detection results only via ADB
forwarding. It reports HUD, Freebie, Claim, Lootbug and readable shop
values. Check frame age and sequence before interpreting repeated results.
Ctrl+C ends the monitor. Stop sharing separately on Android.

## Build and verify

On the configured Windows PC, run **Build.bat**. It finds the local
toolchain and signing key under `%LOCALAPPDATA%\IOM-Android` and runs
the build and lint checks. No system-wide Java configuration is needed.

For other setups use JDK 17, Android SDK Platform 36 and Build Tools 35.0.0. Set JAVA_HOME
and ANDROID_HOME for your shell. Run from this directory on Windows.

```powershell
.\gradlew.bat :app:assembleDebug :app:lintDebug
adb -s YOUR_DEVICE_SERIAL install -r --user 0 -t app/build/outputs/apk/debug/app-debug.apk
python -B -m unittest discover -s tests
```

The Gradle wrapper verifies the distribution checksum. Keep SDKs, caches
and signing keys outside the repository. Use the same debug key when
installing updates. This is a development build. Game templates are
copied from the repository's phone profile for offline matching.

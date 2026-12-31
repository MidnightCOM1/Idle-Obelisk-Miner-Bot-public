# IOM Companion

Read-only Android monitor for Idle Obelisk Miner. The app samples a shared
game window on the phone and reports small JSON observations over USB.
It runs separately from the desktop bot. It cannot tap, buy, dismiss or
change the bot's settings. No root, save access, network permission,
accessibility service or audio capture is required.

## Try it

1. Open **IOM Companion** on the authorized USB device. Use the English
   1440 × 3120 portrait layout. Keep the desktop bot paused or closed
   while comparing results manually.
2. On Windows, double-click **StartMonitor.bat** and enter the six digits
   shown on the phone. The code changes when the app process restarts.
   For multiple devices, see the [monitor commands](pc/README.md).
3. Tap **Share game window**. Choose **A single app**, continue and select
   **Idle Obelisk Miner**. Android requires consent for each new session.
   Keep the game visible. Use the system sharing control or the app's
   **Stop sharing** button to end capture. Ctrl+C ends the PC monitor only.

### What the monitor reports

- HUD, Freebie icon, verified green Claim button and a matching Lootbug
  in the supported search area. Open the in-game Freebie shop to see
  readable stock, capacity and the next pack timer.
- Age is measured from the start of on-device analysis. Analysis time
  excludes transport and the polling interval. The app samples at most
  once per 180 ms. Repeated sequence numbers represent the same frame.
- The monitor polls about three times per second. It filters stale
  detections in the terminal. JSON clients must check freshness themselves.
  An unrecognized value can be missing. A negative flag does not prove
  absence, especially with effects, overlays or a different layout.

### Privacy and boundaries

The shared window is scaled to 864 × 1872. Frames remain in the phone's
memory and are never saved or sent by the app. A local Android socket
accepts status requests from ADB shell peers using the displayed code.
The monitor opens a temporary loopback forward. There is no remote
control endpoint. Android can end sharing on lock or when starting
a different projection. Close the app or stop sharing after testing.
The desktop bot continues to use its own screenshot pipeline.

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

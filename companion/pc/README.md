# Companion monitor

Use Python 3.10+ and Android Platform Tools. Start the app on the phone and
authorize its screen sharing session. In the repository root, run

```powershell
adb devices
python -B companion/pc/monitor.py --serial YOUR_DEVICE_SERIAL
```

Omit `--serial` for exactly one authorized device. Enter the six-digit
code shown by the app before switching to the game. Keep leading zeros. The private
prompt avoids putting the code in shell history. Use `--adb PATH` if
`adb` is missing from PATH.

- **Interactive** polls about three times a second. Stop with Ctrl+C.
- **Single sample** adds `--once`.
- **Machine-readable** adds `--json` for one complete JSON object per line.
  Diagnostics go to stderr. A transport or pairing error exits with code 1.

The monitor requests only status and sends no gestures. It uses a temporary
ADB forward to the selected device and removes its mapping on normal exit
or Ctrl+C. If the device disconnects, reconnect and run the command again.

The screen state includes HUD, Freebie icon, Claim button and Lootbug flags.
Check `active`, `ageMs` and `sequence` before using a detection. A repeated
sequence means the same sample was read again. The terminal suppresses
signals for inactive sessions, negative ages and frames over 1.5 seconds old.
JSON mode passes the status through for consumers to apply their own freshness
checks. A flag is a visual hint. Only a separate game-state change can
confirm a reward.

Run the loopback tests without starting the bot or connecting a phone.

```powershell
python -B -m unittest discover -s companion/tests -p test_monitor.py -v
```

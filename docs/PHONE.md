# Android phone profile

[Home](../README.md) · [Setup](SETUP.md) · [Dashboard](DASHBOARD.md) · [Phone](PHONE.md) · [Workflows](WORKFLOWS.md) · [Farm planner](FARM_PLANNER.md)

[Connect a phone](#connect-a-phone) · [Stats viewer](#stats-viewer) · [Loot-All settings](#loot-all-settings) · [Experimental tools](#experimental-tools)

For Android 14 and later see [Companion Wi-Fi setup](../companion/README.md).
Enable **COMPANION_WIFI** and restart to pair without ADB. This mode starts
paused and uses manual stats paste. The USB instructions below apply when
Wi-Fi mode is off.

The phone bomb workflow checks the center of the round menu control if
the changing floor obscures its edges. It still requires Fire All mode.
If the mode check fails, the workflow reports a skipped run and leaves
the success count unchanged. It never substitutes a fixed tap position.

## Connect a phone

> [!WARNING]
> The phone profile enables automation by default. Its Fire All rotation consumes bombs. Pause the bot and review startup settings and workflows before bringing the game to the foreground.

For the English 1440 × 3120 portrait layout, authorize USB debugging and enter
the serial shown by `adb devices` in the dashboard ADB settings. Enable
`PHONE_PROFILE`, disable auto-connect, save and restart. Switching profiles
loads the corresponding screen regions and feature defaults. Review existing
custom workflows before use. **Pause bot**
stops new inputs while keeping enabled features selected.

The profile matches the 1440 × 3120 capture at 864 × 1872 internally. It checks the Freebie bank after claiming and dismisses supported notices without archiving images. The [emulator dashboard](DASHBOARD.md) uses different settings.

## Stats viewer

The [Stats viewer](http://127.0.0.1:6001/stats) uses only the in-game
**Export Stats To JSON** action. The phone must be on the main game screen.
Exports replace the phone clipboard every 30 minutes or on manual request.
The importer requires firmware that allows the ADB shell to read the clipboard.
It was tested on Android API 36. No root access is required.
Use **Keep as reference** to compare future exports in the same browser and origin.
Turning on **Changes only** without a reference saves the current export first.
The filter shows new, changed and removed fields after the next import.
Settings and the last validated export stay in ignored local JSON files.

Open [Farm planner](FARM_PLANNER.md) and choose **Planning → Progress report** to compare a later export with the reference. Use **Refresh data** after exporting.

## Loot-All settings

On the phone profile, open **Controls → Loot-All · Settings**. Paid offers
are off by default. With no selection, the bot waits 15 seconds before closing
the result. Pause for more time. The bot never uses Buy Checked or Buy All.
The settings list all nine free rewards and two manual-only gem offers (Cherry Charges and Bomb Recharge).
Only calibrated rows can be enabled for automatic purchases.
For the nine supported offers, set maximum gems per unit and maximum units
per collection (default one). The bot checks the icon, effect, quantity and
both prices. A valid in-game stats export is required for automatic purchases.
The on-screen unit price must equal the base price (15, 25 or 35 gems) minus
`lootbug_gem_cost_reduction`. It skips rows unless quantity times unit price equals the total.
Each additional Buy 1x tap requires a drop of one unit at the same price.
The optional daily budget applies only to bot purchases. Disabling it
allows repeated purchases until gems run out. The budget counts attempted purchases, including
unconfirmed taps, and resets at local midnight. Settings apply without restart.
Use **Clear selection** and **Save settings** to disable automatic purchases.

## Experimental tools

The regular dashboard, Stats viewer and Farm planner work without root. On localhost, **Configuration → Experimental** has three independent switches, all off by default. The training and progress switches reveal manual import buttons in the planner. Enabling a switch alone does not read the phone. Disabling an import restores the previous manual inputs.

### Experimental Root Savegame Viewer

On localhost, enable **Show Root Savegame Viewer** and open the viewer under **Configuration → Experimental → Root Savegame Viewer**.
This optional page reads `Z:\data\user\0\com.checkbox.minershminer\files\save.dat`
through an existing SSHFS mount. It never writes to the phone. You can also
open a local file without mounting the drive. **Back up phone** saves a complete
copy in `save/` at the repository root, independent of the working directory.
Git ignores this folder. Keep a separate copy before removing the repository.
Select a backup and use **Compare with phone** to see net changes.
The standard Stats viewer uses only the in-game export and needs no root access.

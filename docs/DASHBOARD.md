# Dashboard and settings

[Home](../README.md) · [Setup](SETUP.md) · [Dashboard](DASHBOARD.md) · [Phone](PHONE.md) · [Workflows](WORKFLOWS.md) · [Farm planner](FARM_PLANNER.md)

[Controls](#controls) · [Settings](#configuration-settings) · [Statistics](#statistics) · [Notices](#notices-inbox) · [Troubleshooting](SETUP.md#troubleshooting)

This guide describes the standard emulator profile. The [phone profile](PHONE.md) has different Freebie, Lootbug and notice behavior.

## Features

| Feature | What it does |
| --- | --- |
| **Freebies** | Detects available Freebie icons, opens the menu, scrolls to the claim button, claims and closes the menu. Uses fast scans until detection and returns to fast scans after an available-icon miss. |
| **Lootbug** | Detects a Lootbug and taps the Buy box using the bonus selection remembered by the game. Retries obscured or still-visible Buy boxes within a configured limit. |
| **Founders Bundle** | Independently detects and taps Founders lootboxes, checking a fresh screenshot after each tap to handle consecutive bundles. Enable only if you own the bundle. |
| **Notices** | Saves an image of a supported game notice before dismissal, with a persistent inbox for review and acknowledgement. |
| **Level detection** | Recognizes levels 1–999 from digit templates and supplies level-based workflow conditions. |
| **Workflows** | Runs custom sequences automatically or on demand, with intervals, variance, image checks, branches and reusable subworkflows. |
| **Workflow editor** | Creates, duplicates, sorts and edits workflows in the browser, with comments, disabled steps, drag-and-drop and searchable template selection. |
| **Gem statistics** | Tracks estimated Freebie-Gems and active time for the session, rolling 24 hours, rolling seven days and all time. |
| **Live dashboard** | Provides feature switches, scan countdowns, workflow controls, log filtering and a last-screenshot viewer, including access from trusted LAN devices. |
| **Input and connection settings** | Configures ADB discovery, fallback ports, drag scrolling, tap duration variation and position jitter. |

Screenshots below show a running local installation. Workflow names, enabled features, counters and settings are examples from that installation, not factory defaults.

## Dashboard tour

![Dashboard with bot status, controls, workflows, live logs, statistics and Notices](https://cdn.jsdelivr.net/gh/MidnightCOM1/Idle-Obelisk-Miner-Bot-public@5e377dff7472e8804de653477c99d9afd1517797/images/assets/readme-dashboard.jpg)

### Bot Status

Tiles show game detection, the current action-lock state, estimated Freebie-Gems, Lootbug and Founders action counts, the detected level and unread notices.

Freebie, Lootbug, Founders, Level and Notices scans have progress bars and countdowns. **Off** means disabled, **Ready** means due and **Setup** identifies a level-detection setup issue. Hover a countdown for scan ages or error details. Countdowns reflect actual schedules, including applicable variance and retries; they do not predict reward availability.

### Action queue

The collapsible panel below Controls shows the current action and the next
workers in arrival order. **Scheduled** shows when a check is due. It joins
the queue once its worker is ready. A workflow keeps its turn across steps.
**Ignore Action Lock** workflows and independent screen detection run outside this queue.

Estimates use recent durations in this session and known waits such as the
Loot-All shopping window. The next worker starts on release, even if the
estimate was longer. **Past estimate** hides uncertain start times. A prolonged
overrun produces one log warning. Pause cancels queued turns.

## Controls

| Control | Effect |
| --- | --- |
| **Pause bot** | Stops new inputs. An input already sent may finish. Resume keeps feature selections. |
| **Workflows** | Master scheduler switch. OFF blocks manual requests, clears queued manual runs and cooperatively cancels a running workflow at execution boundaries. |
| **Freebies** | Enables or pauses collection and its statistics tracking. |
| **Lootbug** | Enables or pauses detection and the bounded Buy-box flow. |
| **FOUNDERS BUNDLE** | Enables or pauses the independent Founders worker. |
| **Notices** | Enables or pauses automatic saving and dismissal. The saved inbox remains available while OFF. |
| **Reload** | Requests application of saved workflow definitions after the current execution finishes. |
| **Restart** | Restarts the process to apply general settings and startup defaults. |

Feature switches affect the running session. Set their initial states separately in **Configuration → Settings → Startup Defaults**.

### Workflow panel

Each visible workflow shows its name, description, step count, interval and next-run information. **Auto** controls its scheduling; **▶** requests one execution. The master **Workflows** switch must be ON for manual requests too. Requests are rejected while another workflow is running.

An **inactive** workflow is excluded from the dashboard's scheduling list but remains in the editor and can be called by another workflow as a helper.

### Log Stream

Open the filter icon, enter a term and press Enter. Click a filter label to switch between inclusion and exclusion, or remove it with its close button. Matching is case-insensitive: any inclusion term may match, while an exclusion term hides matching messages. Filters synchronize between connected browsers.

Scroll up to inspect earlier messages; return to the bottom to resume automatic scrolling. Log routing is configurable: **FULL** writes to both file and dashboard, **TXT** to the file and **UI** to the dashboard.

See the [workflow editor](WORKFLOWS.md) to create a sequence and [saving and restarting](SETUP.md#saving-reloading-and-restarting) to apply changes.

## Configuration settings

Expand **Configuration** and select **Settings**. Each category starts as a single row. Open it to see its description, fields and units. **Find a setting** also searches collapsed descriptions. Clearing the search restores the previously open categories.

<img src="https://cdn.jsdelivr.net/gh/MidnightCOM1/Idle-Obelisk-Miner-Bot-public@5e377dff7472e8804de653477c99d9afd1517797/images/assets/readme-settings.jpg" width="680" alt="Configuration Settings with Freebies expanded">

| Section | What to configure |
| --- | --- |
| **adb** | Preferred device, automatic connection, fallback ports, timeouts and retries. |
| **detect_level** | Detection enablement, digit ROI, interval, threshold and cache age. |
| **FOUNDERS BUNDLE** | Initial/long-term intervals, template and ROI, jitter, claim-chain limit and logging. |
| **freebies** | Initial/long-term intervals, icon/claim/close ROIs, scrolling, waits, estimated gems per claim and logging. |
| **lootbug** | Interval and variance, detection and Buy ROIs/templates, retry limits and Founders priority window. |
| **Notices** | Scheduling, masked frame templates, detection ROI, dismiss coordinates, retries and archive size limit. |
| **running_detection** | Search ROI, threshold and screenshot reuse for game detection. |
| **screenshot_capture** | Capture attempts, retry delays and diagnostics. |
| **screenshot_viewer** | Candidate PNG filenames in `temp/`; the newest valid matching image is displayed. |
| **scroll** | Default area, speed presets, drag durations, distances and edge padding. |
| **Startup Defaults** | Initial feature states when the process starts. |
| **Humanized Taps** | Default press duration, bounded duration variation and global position jitter. |
| **workflows** | Global variance, tap jitter, screenshot reuse, busy retries and logging. |

**Save Settings** validates and writes `config/user_settings.json`. **Restart** applies the saved values. Browser refresh and **Reload** do not apply general settings.

ROIs use **`x1, y1, x2, y2`**, in Android screen pixels. Thresholds are match scores from 0 to 1; higher means stricter, not a probability. Timings are seconds unless explicitly marked milliseconds.

### Feature-specific setup

- **Freebies:** the default initial interval is 300 seconds. The first available-icon detection switches to 2700 seconds, even if the subsequent claim fails. A later scan without either available icon returns to fast checks (300 seconds by default) until the next detection. Missing screenshots do not change the phase. Restart or reactivation resets the phase. Set `FREEBIES_DIAMONDS_PER_CLAIM` to your expected reward; statistics use this amount.
- **Lootbug:** while automation is OFF, choose your bonuses in the game and confirm with **Buy**. The game remembers that selection. Enable **Remove lootbug gem confirmation** before enabling automation. The bot does not select bonuses. It checks a fresh image for Buy-box disappearance after a tap, retries within a limit and never automatically closes the dialog. Due or pending enabled Founders checks take priority.
- **Founders:** initial scans default to 180 seconds; a detection switches to 3000 seconds. A later regular scan without a bundle returns to fast 180-second checks until the next detection. Fresh rechecks handle up to three taps per cycle by default; remaining bundles use a short retry. Its switch and schedule are independent of Lootbug.
- **Notices:** supported frames are matched without reading their text. The default regular interval is 45 minutes with ±15% variance. Saving must succeed before dismissal. A full archive stops further saves and taps rather than deleting unread images.
- **Humanized Taps:** defaults are 100 ms with ±30% duration variation. Explicit workflow hold durations remain exact. Feature/step jitter can override global position jitter. Variation does not guarantee undetectable automation.

Under Startup Defaults, `gem_statistics_enabled` controls statistics tracking and its card; `screenshot_visible` controls the screenshot card. Both apply after restart. The level startup switch appears only here. Legacy `detect_level.DETECT_LEVEL_ENABLED` migrates to this switch, preserving its previous effective precedence; saving removes the duplicate field.

## Statistics

<img src="https://cdn.jsdelivr.net/gh/MidnightCOM1/Idle-Obelisk-Miner-Bot-public@5e377dff7472e8804de653477c99d9afd1517797/images/assets/readme-statistics.jpg" width="680" alt="Freebie-Gems session, 24-hour, seven-day and cumulative statistics">

Statistics estimate Freebie-Gems from successful claim inputs and the configured amount per claim. They do not read the actual game balance or independently confirm rewards.

The configured estimate excludes Stonks, jackpots and instant refreshes. The [phone statistics](STATISTICS.md#phone-observations) track confirmed pack consumption separately.

| Row or column | Meaning |
| --- | --- |
| **Session** | Gems and active time since process start or statistics reset. |
| **last 24h / last 7 days** | Rolling wall-clock windows with hourly buckets; available after 24 hours / seven days from the period's first activation. |
| **Date / All-Time** | Cumulative totals since the period began, preserved across restarts and pruning of old hourly buckets. |
| **Uptime** | Time while Freebies is enabled, including searching and waiting. Disabled and offline periods are excluded. |
| **Total** | Estimated gems for the row. |
| **⌀/h** | Click to switch between wall-clock and active-uptime averages. Session always uses active session time. |

Averages require at least one hour of their reference time. Hover an hourglass for availability details. Legacy files may preserve gems while showing unavailable historical All-Time uptime.

**Gem** and **Actions** control panel sections; the information icon opens the guide. **+ add freebie-gem** records one configured claim amount without game input or a cooldown change, and requires active Freebies. **Reset all Statistics** clears history and counters.

Freebies OFF pauses uptime and claim recording and shows **Freebies inactive**. Wall-clock windows keep aging. Restart clears session values while preserving saved history.

## Last Screenshot and Notices

### Last Screenshot

Expand the panel and enable **Show newest screenshot** to view an existing cached image. It refreshes every five seconds; clicking it refreshes manually. The viewer does not request a new Android capture.

Configure candidate filenames under **Settings → screenshot_viewer**. An older last successful image may remain available when captures fail, so this viewer alone does not prove the game is still active.

### Notices inbox

<img src="https://cdn.jsdelivr.net/gh/MidnightCOM1/Idle-Obelisk-Miner-Bot-public@5e377dff7472e8804de653477c99d9afd1517797/images/assets/readme-notices.jpg" width="680" alt="Notices inbox with scan status, Test detection and an empty unread list">

The inbox shows saved notices, unread count and scan information. This example is empty. When populated, it lists images oldest first: **Enlarge** opens a preview and **Tap to delete** acknowledges and deletes the selected saved image. **Show more** loads further batches.

**Test detection** uses active templates and a fresh-enough cache, or captures a new screenshot if needed. It does not dismiss, archive or enable automation. Acknowledging an image also sends no game input.

Images survive browser and bot restarts until acknowledged. They live in `temp/notices/`; cleaning that directory deletes unread images too. An unchanged notice is not blindly archived and tapped repeatedly; visually identical consecutive notices may need manual dismissal.

## How it works

The browser sends HTTP/Socket.IO commands to Flask. `bot_app.py` processes the queue; feature workers and the workflow scheduler use `core/` helpers for screenshots, matching and input.

Game actions normally share a lock to avoid overlapping menu operations. Captures use isolated slots, device-bound ADB commands, PNG validation and atomic publication. Features enforce image-age limits; a failed forced capture does not return an old image as fallback. The browser viewer independently displays an available valid capture.

Template matching searches fixed ROIs, level detection assembles digit templates and Rainbow Floor checks use color distribution. These mechanisms do not adapt automatically to arbitrary resolutions or game languages.

## Technical references

- [Project context](PROJECT_CONTEXT.md): architecture, feature behavior, known discrepancies and verification.
- [Reliability and LAN access](RELIABILITY.md): action results, validation, reloads and origin checks.
- [Screenshot pipeline](SCREENSHOTS.md): capture slots, cache rules and diagnostics.
- [Statistics](STATISTICS.md): uptime, averages, persistence and migration.
- [Notices](NOTICES.md): masked detection, scheduling, storage and acknowledgement.
- [Notice template guide](../tools/CREATE_NOTICE_TEMPLATE.md): creating and sanitizing frame/mask pairs.

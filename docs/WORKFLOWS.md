# Workflow editor

[Home](../README.md) · [Setup](SETUP.md) · [Dashboard](DASHBOARD.md) · [Phone](PHONE.md) · [Workflows](WORKFLOWS.md) · [Farm planner](FARM_PLANNER.md)

Select **Workflows** inside Configuration to manage definitions, including inactive helpers.

<img src="https://cdn.jsdelivr.net/gh/MidnightCOM1/Idle-Obelisk-Miner-Bot-public@5e377dff7472e8804de653477c99d9afd1517797/images/assets/readme-workflows.jpg" width="680" alt="Workflow list with duplication, ordering and creation controls">

[Create and edit](#create-and-edit) · [Step types](#available-step-types) · [Conditions](#conditions-and-templates)

## Create and edit

1. Enter a name in **new workflow name** and select **+ New Workflow**, or duplicate an existing workflow with **⧉**.
2. Expand its header. Set name, description, interval, optional variance and **Enabled on Startup**.
3. Add steps, choose templates and enter coordinates, thresholds and waits.
4. Reorder with drag-and-drop or arrows. Add comments and temporarily disable steps with **◎**.
5. Select **Save Workflows**, then **Reload**. Check the reload status before relying on the new definition.

<img src="https://cdn.jsdelivr.net/gh/MidnightCOM1/Idle-Obelisk-Miner-Bot-public@5e377dff7472e8804de653477c99d9afd1517797/images/assets/readme-workflow-editor.jpg" width="680" alt="Expanded workflow with metadata, template-click steps and an If branch">

Blank per-workflow variance uses the global setting. **Inactive** excludes a definition from regular scheduling; **Hide Inactive** only filters the editor list. Header arrows change workflow order. Both workflows and individual steps have duplicate controls; steps can also be moved between branches.

## Available step types

| Step | Purpose |
| --- | --- |
| **Tap (random in ROI)** | Random point in a rectangle, with repeats, interval, jitter and hold duration. |
| **Tap (fixed XY)** | Specified coordinate, with optional jitter, repeats and hold duration. |
| **Swipe / Scroll** | Drag gesture with area, speed/duration/distance options and repeats. |
| **Click Template** | Image match and tap, with offsets, repeated clicks and press duration. |
| **Click Rotating Template** | Rotated image matching with rotation, masking and downscale options. |
| **Wait (Sleep)** | Configured pause. |
| **Rainbow Floor Check** | Checks color distribution within an ROI for a Rainbow Floor. |
| **Call Workflow** | Runs another workflow inline, including inactive helpers; failure propagates to the caller. |
| **Hold & Wiggle** | Chained drag movements within an ROI for a configured duration. |
| **If / ElseIf / Else** | Runs the first matching branch, or Else if none matches. |

**Sleep After** adds a delay after a step. Explicit **Hold (ms)** overrides the global duration, including `0` for a plain tap. Keep sequences manageable: a normal workflow holds the shared game-action lock throughout execution, so other features wait.

**Ignore Action Lock** is an advanced exception for tiny, defensively checked workflows. It permits interleaving with feature actions and can disrupt them. It does not interrupt another running workflow.

## Conditions and templates

Conditions test template visibility/absence, compare the detected level (`==`, `>=`, `<=`), or inspect the previous regular step's result. Level conditions require level detection. The editor supports one If-block level, without another If block inside a branch.

For a template-visible condition, a missing match can mean **condition = false (continue)** or **fail workflow (abort)**. For template clicks, **Optional** permits a missing match, not an ADB input failure. A skipped optional match still counts as unsuccessful for a later **Last step** condition.

<img src="https://cdn.jsdelivr.net/gh/MidnightCOM1/Idle-Obelisk-Miner-Bot-public@5e377dff7472e8804de653477c99d9afd1517797/images/assets/readme-template-picker.jpg" width="680" alt="Searchable template picker organized by folders beneath images/workflows">

The picker browses `images/workflows/` and supports search. Templates, ROIs and Android resolution must agree. **Use Prev Screenshot** reuses a frame according to the step's capture rules; only use it when that frame still represents the expected screen.

Built-in definitions include bomb rotation, Rainbow Floor bombs, prestige, drone switching and upgrades/contracts. Local definitions replace these defaults, so installations can differ. Review sequences against your current game layout before enabling them.

<details>
<summary>Built-in workflow help</summary>

The information icon beside the list opens a guide to steps, conditions and editor controls.

<img src="https://cdn.jsdelivr.net/gh/MidnightCOM1/Idle-Obelisk-Miner-Bot-public@5e377dff7472e8804de653477c99d9afd1517797/images/assets/readme-workflow-guide.jpg" width="680" alt="Built-in Workflows Overview help dialog">

</details>

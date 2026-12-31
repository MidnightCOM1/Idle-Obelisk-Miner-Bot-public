# Farm planner

Open **Farm planner** on the local dashboard. Use **Refresh data** after
a new in-game export. Edits are local scenarios. No calculator sends game
inputs. The game version is shown above the calculators. The implementation
uses local JavaScript, the in-game stats export, and optional manual inputs.

## Optional root data

The two switches under **Configuration > Experimental** default to off and
are stored per browser origin. These are visibility controls. The application
also enforces loopback access on the viewer endpoints.

- **Show Root Savegame Viewer** allows opening the viewer, which reads the
  mounted phone save on entry. Comparing two saves shows net ore and bar
  changes per hour and day based on file modification times, including any
  purchases or sales. Disabling the switch returns viewers to the dashboard.
- **Show training import in Farm planner** adds an import button to Event
  budget. Only clicking that button reads the mounted save. Disabling the
  switch restores the previous manual scenario. The export does not contain
  event coins, wave or training levels.

## Formula checks for Android v2.2.66

The notes below identify the game's own functions and selected ARM64 virtual
addresses from the reviewed build. Recheck after updates. No APK, analysis
tools, game executable or personal save belongs in the repository. The models
compute expected outcomes. They do not predict the next random draw.

### Rewards and supplies

- `objMenu7_Mouse_53` (0xf16010) separates pack claims, loot rolls, Stonks
  and refresh. Base Stonks amounts are 200, 20 and 10 (0xf21dc4, 0xf21e50,
  0xf21edc), followed by partial rounding. Super and Ultra are nested.
  The in-game reward panel identifies guaranteed rewards per claim.
  A five-roll jackpot adds four loot rolls. For refresh probability r and
  Stonks chance p, mean claims from N consumed packs are N/(1−r). The chance
  to miss one Stonks type through one pack is (1−p)(1−r)/(1−r(1−p)).
  Projections assume constant speed, a fresh cooldown and independent attempts.
- `controllerLootbugUi_Step_0` (0x2695788) applies the spawn rate to the
  1,200-second interval. A bank slot holds one spawn event. The triple roll
  in `_spawnlootbug` occurs on release. The overflow estimate assumes all
  on-screen slots are occupied.
- `funLootbugSetupLootArrays` (0x268dba4), `_lootbugLoot` (0x20359a8)
  and `funLootbugGetGemPrice` (0x2038bec) supply reward units, partial
  rounding and per-unit discounts. An expected 19.1664 ticks means 19 or
  20 ticks. Recognition of purchase rows still requires a calibrated match.
- `objMenu5_Mouse_53` (0xeb1f40) uses one plus gem upgrade index 2 for
  ordinary chest rolls. Never double the contents again for acquisition.
  `_coreOpenChestCode` (0xeace48) draws from groups weighted 240, 150,
  75, 35 and 1, then picks a candidate in the group. The estimate assumes
  the full eligible pool. `funSetItemInfo` (0x1fe4354) defines durations.
  The instant Charge Magnet has no coverage forecast. Skill Bits are excluded.

### Combat and production

- `funObeliskSetStats` (0x20751cc) uses growth 2.8^min(L,60) and exponent
  max(0,L−59) up to level 75. HP and armor scale by 30 and 9.5 respectively
  in the second regime. Armor uses the exported multiplier directly. Level 0
  has armor 5. The timer is 30 times the exported timer stat in game seconds.
  `funObeliskAttack` (0x20764cc) subtracts armor before nested critical
  tiers and rounds each outcome. The estimate uses the mean hit at a constant
  attack speed. The damage target searches for the lowest base damage that
  covers the selected HP within whole attacks at that mean. Bomb stock is a separate unarmored scenario based on
  `funBombAttackTest` (0x1b7acf0). Fire All has separate handling.
- `funRollRocks` and `funClickRock` (34300652–34354072) roll Golden
  separately from Rainbow floors. Galactic follows Rainbow and Prismatic
  follows Galactic. Multi-rock success triples size. Rainbow ore payout
  requires Golden. Gleaming veins roll independently of Golden and Rainbow.
  Throughput, zone chance and unit values are user inputs. Portal and vein
  units are shown separately from gross ore sales.
- `funNormalCraft` (0x28ccb8c) and the menu craft handler (0x28c4ff8)
  apply separate 2, 3, 5, 10, 20 and 100 rolls. Enter the selected material's
  card factor. `funCraftAll` (0x28cebcc) uses continuous average factors and
  floors the total. Inventory limits and individual production rounding
  can change actual results. Bomb banks assume no firing and constant boosts.
- `funContractGetReward` (0x1bdea0c) applies four separate point rolls.
  Contract counts use averages. `funSpawnFrogs` (0x1f6bcb8) rolls triple and
  tenfold spawns separately. Frog loot units are an independent-bonus scenario.
- `funDroneGetFuelDuration` (0x1f50aa8) supplies base times per suit.
  Apply the grade bonus and duration multiplier before converting to real
  time. The coal scenario uses complete generator cycles and a representative
  refill cost, continuous use and no storage ceiling.

### Fishing, stars and offline

- `controllerFishing_Create_0` (39739468) defines 44 power requirements
  and 11 tick thresholds. `funFishCalculatePowerOfAllDocks` (31377968)
  rounds rod plus drone contributions before applying the tier 2 bonus.
  `fishing_tick` (38772112) applies skill index 51, enhancement index 10
  and Abyss tribute index 5. The catch count is partially rounded before
  the 9.99 cap. Super Shiny requires Shiny. Species projections assume the
  entered loadout on each dock separately and omit individual cards.
- `funStarsRollForStarToAppear` (35358776) uses spawn rate divided by 50.
  `funStarsCreateStar` (35316548) checks Super before regular double and
  triple rolls. `funStarsCreateSuperStar` (35319384) rolls triple and tenfold.
  Enter only eligible clears. Variant yield assumes multiplicative bonuses.
- `controllerOfflineNew_Other_62` (0x273a064) caps elapsed time at 12 or
  24 hours. `funUpdateBank` applies 0.92 to ore and bar output and 0.85 to
  stars and veins. Use the combined ore and bar factor for transmuted bars.
  `funStarOfflineGainsNew` (0x21bf2d8) handles locked placement or eligible
  slots out of five. `controllerOfflineNew_Alarm_0` (0x272f254) uses
  skill index 15 for item and relic rolls. Enter measured online rates per
  real hour. These are linear projections without temporary buff expiration.

### Progress and planning

- `funPetGetPrice`, `funPetGetTotalLevelReq` and `funPetGetLevelUpChance`
  (0x20a7f2c, 0x20a85e8 and 0x20a51bc) give the 16 pet prices, total level
  gates and action denominators. Enter the skin bonus and cap. The probability
  model assumes repeated eligible actions at the current level.
- `funArchGetXpForLevelX` (0x23b3488) uses ceil(10 × 1.2^level).
  `funArchCheckForLevelUp` requests the next level. Each level is rounded
  separately. The skill comparison uses the five base attributes in
  `funArchSetSkillDescriptions`. Its one-hit score is a heuristic. Stamina,
  higher skills, equipment, mods and abilities are outside that score.
- `training_get_stats` (0x1c23850) and `training_get_cost` (0x1d494bc)
  give 39 Christmas training rows and rounded base × growth^level costs.
  Eight rows require Corrupted mode. Only normal caps are modeled. Select
  already available nodes. The greedy plan maximizes level count among
  eligible selections. Verify prerequisites, forks and seasonal caps in game.
- Collection counts positive entries, including any reserved slots. Sticker
  effects follow the supplied reward table. Goals & rates accepts any two
  manual measurements or comparable numeric entries from a Stats viewer
  reference and a later export. Spending, resets and buffs affect rates.
  Upgrade impact varies one input at a time and compares expected outputs.
  It does not infer purchase costs or the best investment per gem.

Run `node --test tests/*.cjs` and `python -B -m unittest discover -s tests`.
These tests verify models and application behavior locally. They do not run
the original game or verify every combination of upgrades.

# Farm planner

Open **Farm planner** on the local dashboard. Use **Refresh data** after
a new in-game export. Edits are local scenarios. No calculator sends game
inputs. The game version is shown above the calculators. The implementation
uses local JavaScript, the in-game stats export, and optional manual inputs.

## Find a calculator

Use **Jump to calculator** to search the grouped list, or pick a category.
[Compare two exports](PHONE.md#stats-viewer) to measure your own progress.
Example rates are editable and may differ from your play.

| Category | Start here |
| --- | --- |
| Farming | [Rewards and supplies](#rewards-and-supplies), [bomb banks](#combat-and-production), [vein zones](#vein-zones-and-fuel-budgets) |
| Upgrades | [Prestige, artifacts and gem budgets](#prestige-and-upgrade-costs), [skills and Workshop](#skill-tree-workshop-and-collections) |
| Collection | [Stickers and gifts](#sticker-packs-and-gifts), [cards](#card-odds-and-effects), [statues](#statues-and-activity-budgets) |
| Activities | [Worlds](#world-monuments-and-quests), [combat](#combat-and-production), [fishing](#fishing-stars-and-offline), [pet quests](#progress-and-planning) |
| Arcanist | [Spells, mana, wizard resets and runes](#arcanist) |
| Archaeology | [Digging and event training](#progress-and-planning) |
| Planning | [Next check](#next-check), [Progress report](#progress-report), [Founder Lounge](#founder-lounge), [notice hand-ins](#crafting-notices-and-stars) |

The [phone guide](PHONE.md) covers the in-game export and [optional imports](#optional-root-data).
See [formula checks](#formula-checks-for-android-v2266) for the calculation details.

## Next check

Use **Planning → Next check** to compare online bank limits and timer
expirations during a session with no collections, firing or refueling.
Choose whether to check before the first loss alone or include timer expiry.
The planner subtracts the lead time from the last whole second before the
earliest known deadline. A full bank may have time left until its next arrival.

- Enter current pack and event counts in Rewards and Loot-All forecast,
  or select Offline banks as the source for both counts and game timers.
  Both options use online rates, occupied Lootbug slots and constant speed.
- Bomb banks supplies starting charges, capacity, skin and recharge inputs.
  Watch the four rotation bombs, the selected bomb, all bombs or none.
  The first blocked charge uses one more interval than the remaining space,
  accounting for recharge buffs that expire during that interval.
- Item timers and Buffs & supplies provide active effects. Fuel coverage
  supplies the suit selection and loaded game seconds. Empty or unknown
  tanks are listed as excluded. Stored items and spare fuel are not consumed.

All times are relative to the scenario start. Match the linked inputs to
the export before planning. There are no background alerts or game actions.

## Founder Lounge

Under **Planning**, enter the points displayed in the Lounge for an eligible
Founder account. Tier 0 means the first threshold has not been reached.
The Android 2.2.66 tier lookup (0x21e9d14, 0x21ea544) ends at VIP 13.
The comparison shows the Lounge contribution alone. The button copies
the current tier and Founder flag into the local Bomb banks scenario.

Supply drops use real minutes. At VIP 1 the interval is 60 minutes and
each further tier removes two minutes. The controller (0x26c2ea8)
rolls double and triple independently. For each of the four possible
batch sizes, weight the probability of no Golden drop by the batch
probability before combining cycles. The forecast assumes active play,
a fixed tier and prompt collection. The optional Experimental import
reads elapsed frames from founder_counter and divides by 3600 for minutes.
Points always remain manual. The target tier forecast holds elapsed time,
unlocks and session length fixed. Parentheses show changes from the current
tier. Below tier 1, the comparison only previews the target.

The collection handler (objSupplyDrop Alarm 0, 0x104e650) checks rare
rewards before setting the Golden multiplier to five. World scales the
regular rewards except Archaeology. Apply the Cherry minimum and fishing
rounding separately to each drop type. Enter the highest dig stage and
check fishing status and star auto-catch before Lootbug bonuses. Fishing
defaults to an estimate from Obelisk level and rod power. The optional
import reads the actual fishing and Archaeology flags and highest stage.

The extra gem roll uses (50 + 10 × Obelisk) with a further factor of three
from Obelisk 70. Extra relic chests use (10 + 3 × Obelisk). Both use
world factors 1, 2, 4, 25 and 100. The Divine bundle requires successive
1/99, 1/100 and 1/7 checks. Session odds average the probability of
missing every drop over the four batch sizes before combining cycles.
The estimates describe gross rewards before inventory limits.

## Sticker packs and gifts

- The Android build uses get_eligible_stickers (0x1f7b928) and
  open_sticker_pack (0x1f7cba8). Packs draw three times with replacement.
  The six always-eligible types remain in the pool at their bonus caps.
  Cherry needs World 3, Sushi Obelisk 37, Steak 3% Golden Ore before
  items, Candy Obelisk 60 and both frog types Black Hole 1. The export
  records total Golden Ore chance. The automatic estimate removes active
  Lasagna (10 percentage points, 20 from Black Hole 23, 0x1e5cd40).
  Override the estimate for a different scenario. Useful copies count
  only the first 150 per type. Pack thresholds use a binomial distribution
  with fixed eligibility and independent draws.
  For set completion, each draw reduces the number of missing types by
  one with probability missing / pool size. The planner tracks the full
  distribution and checks the 50% and 95% thresholds after whole packs.
  The opening comparison isolates one unlock at a time, keeping all
  other conditions fixed. Both Black Hole types enter together. The
  original set still requires the same missing types in the larger pool.
  The expanded set also requires unowned newcomers.
  Golden Gifts use the same calculation with five initially missing
  outcomes and one draw per opening. Both forecasts include duplicates.
- Ordinary rewards use fun_roll_gift_loot (0x1f7dbc4). Twelve initial
  outcomes are equally likely. Later successful rolls replace earlier
  outcomes, including the final one-in-2,500 Divine Chest roll. The
  projection uses a fixed post-tutorial scenario, averages the inclusive
  integer ranges and includes eligible triple, fiftyfold and sticker
  multipliers. Skin availability, sticker counts and unlocks stay fixed.
  Fishing defaults to a positive rod power at Obelisk 37 or higher.
  Check the fishing flag, ascension and both skin flags for your scenario.
  The optional progress import reads these flags and gift stocks from
  a save. Exported stats still supply the sticker counts.
  Choose a target reward and amount to compare a batch total with a
  single large hit. The latter uses the inclusive integer range for
  each matching outcome, retaining the mass at the 30 Fuel floor.
  The 3×, 50× and applicable 10× branches stack. Skins skip them.
  Best drop at 95% means the largest amount at least one gift reaches
  with probability at least 95%. Batch totals use repeated convolution
  with a single bin for all results at or above the goal. The general
  convolution is limited to 2,000 units for browser responsiveness.
  The single-drop forecast accepts larger goals.
- Golden Gifts use a separate five-way roll (0x1f8b94c). Each row has a
  20% chance. A gift or pack received as loot stays unopened in the model.
  The opening animation delay does not determine replenishment.

## Arcanist

These scenarios use the Android v2.2.66 Arcanist tables and functions.
The stats export supplies unlock checks and combat bonuses. The Android
Arcanist step passes dt_nogamespeed to tickArcanistTime at 0x23485e4
and 0x2348840. Spell timers, mana, wizard resets and altar travel
therefore use real seconds independent of the game speed multiplier. Enter
missing levels, cards, pack ownership and inventory by hand or use the
optional progress import. Pack, node and exchange numbers start at one.
Each page is independent. A selection change resets the selected levels
to zero or their imported values. A preview never casts or buys anything.

- **Spell casting** uses the spell definitions at 0x2344814 and the
  effect update at 0x232d74c. Spell levels affect power. Paid upgrades
  also increase duration and level-up odds. Manual free casts bypass
  mana and rune costs. The cast budget excludes regeneration, automatic
  rotation and purchases. Level forecasts use the integer roll range
  from getSpellLevelChance and assume independent rolls. Prices use
  nearest-integer rounding at each upgrade in late game.
- **Mana recovery** assumes Manaflow unlocked. Its passive raises the
  cap, while its active bonus increases regeneration until expiry.
  The cap calculation at 0x232e238 uses Exchange #19, star #22, Black
  Hole 27, Manaflow and Misc card #48. Regeneration at 0x1e3bb28 uses
  Super Star upgrade #21, skill #67, active Manaflow, Exchange #19 and
  Black Hole 27. The default infernal Misc bonus multiplier is one.
  The target budget assumes simultaneous paid casts with sufficient runes.
- **Wizard exchange** models 6–9 slots and 120–60 minute intervals from
  Exchange upgrades #1 and #2 at 0x22fb208. Resets cap at 15. The timer
  keeps cycling while full. Orb unlocks use lifetime units earned in
  tradeWithWizard, independent of current stock. With optional imported
  progress, eligible saved offers display three combined cost components
  and stock at import. Offers are independent snapshots. No trade is made.
- **Exchange upgrades** reads all 36 rows in menu order. Numbers are
  one-based storage IDs, so the third row is #13. The Android calls
  at 0x22f3328–0x22fa6dc specify each ID, effect, currency and cap.
  upg_lock_x_in_prev uses the preceding display row. The route calculates
  any missing prerequisites, rounds each price before adding it, then
  compares combined costs with stock in purchase order. Slot upgrades
  cost 2,500 Ash, Brine and Chasm runes respectively. The refresh timer
  costs 500 Blue Cows times the new level. The route assumes no other
  purchases or income. Zero target means the selected upgrade's cap.
- **Divine challenges** use progress since activation. #91 counts
  shiny or better. #100 requires a shiny tier above two and block ID 3
  (0x22fee7c and 0x22ff000). Both show the 50% and 95% block budgets.
  Use the Necrotic mine to supply a measured cycle for #100. #96 adds
  orb quantities at trade time (0x23125f8). Its board count assumes
  every slot can be traded at the chosen reward. #99 adds the mana
  debit on the paid branch (0x2330148–0x233021c). Select a spell in
  Mana recovery and enter runes in Spell casting. Timing assumes
  continuous spending across refills and no new Manaflow buff.
- **Essence upgrades** follows the 34 calls at 0x22e4f40 through
  0x22ec998. It accounts for per-level orb prices, previous-row gates
  and swapped storage IDs. The mine selector stops after the three rune
  purchases that unlock Dense, Jagged and Necrotic. The fifth block has
  placeholder data and is excluded.
- **Essence mines** uses the current levels from Essence upgrades.
  Enter a measured full cycle in real seconds to include missed attacks,
  respawns and status effects. Otherwise the hourly estimate uses normal
  health divided by average sustained DPS after continuous regeneration,
  plus the respawn delay. It omits brittle starts, status downtime, excess
  damage on the final hit and discrete ticks. A blocked model can still
  use measured cycles. Attack and crit calculations follow attackEssence
  at 0x22ce728 and chance at 0x1e9645c. Each successive critical or shiny
  tier requires the previous roll. Shiny bonuses add to both loot bounds
  in setBlock (0x22cc7f0 through 0x22cd4ac). Quest, statue and additional
  shiny chance contributions are manual. The card damage field is the sum
  of all Arcana card tiers if Exchange #13 is owned, otherwise zero.
- **Rune production** uses update_stats_altar and tickArcanistTime.
  A full trip includes both travel legs and two one-second pauses.
  Rates assume continuous supply and ignore tick rounding. Stock coverage
  starts with an empty carrier and dedicates the selected essence to this
  altar. Enter Prismism as a percentage. Import computes its initial value
  from spell progress and the loaded export. Flora and Ghost are locked
  previews in this build.
- **Altar upgrades** adds costs by orb color. Capacity and travel prices
  are fixed per level. Craft prices increase linearly. The combined
  shortfall counts shared orbs only once.

## Optional root data

The three switches under **Configuration > Experimental** default to off and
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

- **Show progress import in Farm planner** adds an explicit import button
  to supported calculators, including Pet quests, Notice hand-ins,
  Miner skins, Floor progress and Fuel coverage. One read supplies inventory,
  card levels, shards, fuel, XP, challenge state and balances
  to these pages together. The import is held in the
  open tab only. Use **Restore manual inputs** or disable the switch to
  restore all supported calculators to their state before the first import.
  This discards edits made on those pages since then. Event budget has a
  separate restore button. Both switches stay off by default.
  Calculations still use the latest stats export for modifiers. Re-export
  after changing upgrades so these two observations agree.

## Formula checks for Android v2.2.66

The notes below identify the game's own functions and selected ARM64 virtual
addresses from the reviewed build. Recheck after updates. No APK, analysis
tools, game executable or personal save belongs in the repository. The models
compute expected outcomes. They do not predict the next random draw.

### Rewards and supplies

- **Item timers** reads 21 active-duration entries from `item_uptime_array`.
  `funSetItemInfo` (0x1fe4b84–0x1ff0b80) sets base seconds.
  `funUseItem` rounds the duration after applying the multiplier at
  0x1ff6da0. The forecast assumes individual uses. Inventory Step
  (0x264f210–0x264f558) consumes the item tick rate, with item 13
  (Blue Cow) ticking only on even seconds played. This is modeled as
  half speed. The separate tick rate is absent from the export, so the
  planner defaults to game speed and accepts a manual override.
  Remaining time starts at export. Enter inventory manually or enable
  the experimental progress import and request a read. No game inputs
  are sent. Instant-use items are omitted.

- `objMenu7_Mouse_53` (0xf16010) separates pack claims, loot rolls, Stonks
  and refresh. Base Stonks amounts are 200, 20 and 10 (0xf21dc4, 0xf21e50,
  0xf21edc), followed by partial rounding. Super and Ultra are nested.
  The in-game reward panel identifies guaranteed rewards per claim.
  A five-roll jackpot multiplies the base gems and item chests by five
  (0xf20c84–0xf20d74), including the base credit toward challenge 8
  (0xf21020). It leaves the three Stonks checks unchanged. The forecast
  uses the exported jackpot rate and excludes temporary guaranteed rolls.
  For refresh probability r and
  Stonks chance p, mean claims from N consumed packs are N/(1−r). The chance
  to miss one Stonks type through one pack is (1−p)(1−r)/(1−r(1−p)).
  Projections assume constant speed and independent attempts. Leave **Next pack
  in (s)** blank for average rates and a fresh cooldown. Enter real seconds
  to count whole arrivals, including an arrival exactly at the horizon.
  **Use bot reading** copies a single phone observation from the running bot.
  It requires the counter, capacity and clock from one frame and matching
  exported capacity. The bot subtracts elapsed time and rejects expired
  readings. This snapshot stays fixed until you edit or replace it. The
  selected speed affects subsequent intervals. No save access is needed.
  Open **Rewards → Stonks odds & time to first hit** for one reward type at
  a time. Super includes Ultra. Multiply the nested chances to get p for each
  tier. With D = 1−r+rp, the probability of exactly one hit from a single
  consumed pack is (1−r)p/D². For N packs, multiply by N and the probability
  that the other N−1 packs all miss. The 50% and 90% targets use the first
  whole pack count reaching each threshold. Time excludes packs already
  banked. With collection off, targets above capacity require another visit.
- `controllerLootbugUi_Step_0` (0x2695788) applies the spawn rate to the
  1,200-second interval. A bank slot holds one spawn event. The triple roll
  in `_spawnlootbug` occurs on release. The overflow estimate assumes all
  on-screen slots are occupied.
- **Farming → Loot-All forecast** compares a single bulk opening now and
  after the selected online hours. Count visible golden bugs as part of the
  visible total. Enter elapsed game seconds since the last spawn. The next
  event takes (1,200 / spawn rate − elapsed) / game speed real seconds.
  The timer assumes occupied screen slots and no collection during the wait.
  Use Offline banks for time away from the game.
- In Android 2.2.66 the UI calls `funOpenAllLootbug` at 0x269525c.
  The bank contributes B + 2 × partialRound(B × triple chance) bugs
  (0x203b704–0x203b8f8). For example, 16 events at 35% give five extra
  pairs with 40% probability or six pairs with 60% probability. Visible
  bugs are added once. The bulk action preserves the visible gold count
  and tests additional bugs for gold (0x203ba94–0x203be9c). With no visible
  gold, weight the chance 1 − (1 − gold rate)^N by each possible bank
  outcome N. The target uses the first attainable bank size at or above
  the current count. Each bug contributes a free roll. Golden bugs also
  grant a premium roll at no cost (0x203bf44–0x203c190). The forecast
  counts rolls before grouping and sends no purchase requests.
- **Reward target** estimates how many banked events to wait for before a
  single opening. Choose a free reward, free golden bonus or gem offer and
  enter the number of matching rolls. One roll can grant several items.
  For visible bugs, only the matching group can contribute. Each new bug
  rolls for gold before its reward. The 50% and 95% times use the first
  qualifying bank. A guarantee requires the minimum possible count to
  meet the target. Times assume online play with occupied screen slots.
  Prices use the exported discount. The planner never buys an offer.
- **Challenge 14** counts reward units. In Android 2.2.66 the free and
  paid branches of funLootBugPurchase share the quantity increment at
  0x2037c80. Bulk claims pass the free tally at 0x203c584 and the golden
  bonus tally at 0x203caa8. The forecast counts each bug once plus one
  extra per golden bug. Purchases also count in game but are excluded
  from the forecast. Enter progress since challenge activation.
- **Show reward odds for** switches between free rewards, premium rewards
  granted by a golden bug and paid offers. Expand **Reward assumptions**
  to set Archaeology, Fishing and the auto-catch rate before buffs.
  The example assumes both activities are active. A temporary auto-catch
  buff can make the exported rate unsuitable. Override it when needed.
  `funLootBugRoll` (0x2038e40) builds separate weighted lists. Fishing
  removes paid Cherry charges and reduces the item chest weight by four.
  With the Telescope unlocked, auto-catch of at least 75% moves ten weight
  points to Stars in each pool and removes Auto-catch. Estimates normalize
  the active weights and treat rolls as independent. For a premium reward
  of probability p, a banked bug has chance gp of granting it for free and
  (1−g)p of offering it for gems, where g is the golden probability.
  Visible bugs already have their golden status. The price comparison
  applies the exported discount per offer and assumes every matching
  offer is bought. It does not change automatic purchase settings.
- **Gem budget** compares one opening now with one opening after the wait.
  Enter a whole number of gems and select the offers you would buy.
  The example starts with 500 gems and all eligible offers selected.
  Each non-golden visible bug adds one random price. Excluded offers
  cost zero. Each banked bug also has a chance to be golden and cost zero.
  The calculator combines these price distributions and weights both
  possible batch sizes. The 90% and 95% reserves are the smallest budgets
  covering that share of openings. **Mean gap when short** averages only
  openings over budget. The maximum uses the highest eligible selected
  price for every possible paid roll. The calculation accepts up to 1,000
  bugs in one opening. Changes stay in this tab and never set purchase limits.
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
- **Collection → Item chests** uses the candidate list assembled by
  objMenu5 Create (0xeaf758) from the item eligibility flags (0x1ff11b4).
  Within each of the first four groups the weight is split equally across
  three items. Blue Cow has the last group to itself. For additional copies
  the calculator uses a binomial tail over independent rolls. It searches
  whole chest counts for the first budget that reaches the requested odds.
  The UI supports targets from 1 to 10,000 copies. The expected number
  of distinct types sums the per-item probabilities of one or more hits.
  The timer shortcut copies only the shortage. The optional Experimental
  import reads the stored count from chests.chests. These are projections,
  and the calculator does not open any chests.

### World monuments and quests

- `objMenu17Statues_Create_0` (0x2b0f7d4) supplies the three monument
  prices, gem amounts and Obelisk requirements. The purchase handler
  (0x2b1c304) checks both veins and gems. World 2 requires victory 17,
  but entry to Construction normally requires 19. World 3 requires 42
  and World 4 requires 64. The forecast subtracts future claim rewards
  through each gate once, conditional on claiming every new victory.
  Already earned rewards are excluded. The vein links show spawn rates,
  which do not directly measure inventory income.
- `setWorldQuests` (0x2212fa4) supplies labels. `checkWorld4Quests`
  (0x2216ac0) handles 25 thresholds. The remaining five require prestige
  at 104, 112 or 120 unlocked floors, or a frog catch during the relevant
  quest. Prestige uses `screensUnlocked`, not the current floor.
  The third quest is labeled Golden Frog in the menu. The mouse handler
  checks the active quest on capture. Quest 18 also checks the big flag.
  An additional daily challenge text has no verified completion path.
  Card tiers, highest unlocked floor and bar stock require manual entry or
  opt-in progress import. Matching a threshold does not confirm a claim.
- `funUpdateBank` (0x1e3d1b4) applies the World 4 penalty at floor 103.
  Speed starts at 20% and increases by ten percentage points on completing
  quests 1, 4, 7, 12, 15 and 23. The export already includes this factor
  when active. Only this penalty changes in the projection.

### Floor progress

**Farming → Floor progress** estimates credited clears and real time to a
target floor. A zero starting floor uses current_floor from the export.
When farming below the highest unlock, enter that unlock manually. The
optional Experimental progress import reads screensUnlocked and
screenProgressAm. A zero target means the cap for worlds_unlocked.
The rate is measured in credited clears per real hour, with boosts included.

- funIncreaseScreenProgress (0x20c7fbc) checks that the current floor equals
  the highest unlock and is below funWorldGetFloorCap (0x2212a60).
  Caps for worlds 1 through 4 are 42, 72, 102 and 132.
- funIncreaseScreenCap (0x20c8230) compares credited progress with
  funReturnClearsToProgress (0x21481b0). Multiply the **starting** floor
  of each step by 5 below 43, 15 from 43, 35 from 73 or 105 from 103,
  then by floor_clear_requirement_multi. Round each requirement separately,
  with ties to even through Obelisk 25. Tutorial mode uses 3 throughout.
- Progress applies only to the first step. The estimate assumes immediate
  descent on each unlock, constant throughput and no prestige. A later-world
  goal stops at the current cap. Recalculate after unlocking another world.

### Combat and production

- **Activities → Rock damage** compares individual hits against an
  unarmored rock. The stats export multiplies drone damage by 100
  (0x200c6f4). `funAttackWithDrone` calls `funClickRock` for contacts in
  range (0x1f5e4cc). The drone branch multiplies pickaxe damage by the
  drone factor and rolls triple damage (0x20bd918–0x20bd9b4) before
  nested critical hits. The planner rounds each outcome, sums all
  independent pairs for two-hit odds, and excludes zero-probability
  hits from timing bounds. Raw DPS ignores overkill. Enter measured
  fleet contacts per real second on one rock, including rapid fire
  and travel. Only pickaxe speed needs game speed conversion.
- Obelisk victory numbers run from 1 through 75. After L wins the next fight
  uses L in the damage formula and unlocks reward row L (zero-based).
  `objMenu8_Create_0` (0xf74664) supplies the actual claim bundles of
  currency, subtype and count. The separate combat gem stat differs from
  this table. The roadmap totals victories after the export through the
  chosen target. Earlier unclaimed rewards require a manual claim count or
  an optional progress import. `funObeliskGetRewardText` (0x207371c) supplies
  unlocks, with victory notifications for 19 and 64. Menu gates (0x2048da8)
  include the legacy construction flag. The cooldown is 1200 game seconds
  times the exported multiplier (0xf89404).
- Black Hole uses `black_hole_cost_init` (0x2bed42c) for 30 effects.
  `black_hole_generate_indices` (0x21c49cc) selects vein 0-15 and stars
  0-11 and 12-16. The three starting amounts are 250 billion, 1 billion and
  1 billion. `black_hole_get_cost` (0x21c2188) scales each by 1.9 to the
  current level and a separate roll from 0.85 to 1.15 before rounding.
  The export omits the rolls. Optional manual progress import uses saved
  factors only for matching levels and resources. Save precision limits
  the estimate, especially at high levels.
- `funObeliskSetStats` (0x20751cc) uses growth 2.8^min(L,60) and exponent
  max(0,L−59) up to level 75. HP and armor scale by 30 and 9.5 respectively
  in the second regime. Armor uses the exported multiplier directly. Level 0
  has armor 5. The timer is 30 times the exported timer stat in game seconds.
  `funObeliskAttack` (0x20764cc) subtracts armor before nested critical
  tiers and rounds each outcome. The estimate uses the mean hit at a constant
  attack speed. Coverage bounds use only possible nested critical outcomes
  and assume uninterrupted whole attacks. The damage target searches for the lowest base damage that
  covers the selected HP within whole attacks at that mean.
- **Victory odds** in Combat and Obelisk roadmap checks the best and weakest
  possible hits against the full timer. The two base damage targets use
  the same armor and per-hit rounding as the mean target. A best-roll
  win may require exceptionally unlikely outcomes. For two distinct hit
  values, the chance uses the binomial tail for the required number of
  stronger hits. For more outcomes, 16,384 repeatable simulated fights
  sample counts from conditional binomial distributions. The 95% Wilson
  interval covers sampling noise only. The model assumes independent
  rolls, constant boosts and uninterrupted attacks. At over 100,000
  attacks only deterministic verdicts and damage thresholds are shown.
  The estimates exclude input delays and do not initiate a fight.
- Bomb stock is a separate unarmored scenario based on
  `funBombAttackTest` (0x1b7acf0). Fire All has separate handling.
- `funRollRocks` and `funClickRock` (34300652–34354072) roll Golden
  separately from Rainbow floors. Galactic follows Rainbow and Prismatic
  follows Galactic. Multi-rock success triples size. Rainbow ore payout
  requires Golden. Gleaming veins roll independently of Golden and Rainbow.
  Throughput, zone chance and unit values are user inputs. Include the
  ore card factor in base ore. Mining averages individual rounded payouts
  before rock size (0x20c327c, 0x20c3384), weighting floor, ore and portal
  outcomes independently. The multi-rock chance uses whole percentages.
  Golden and Rainbow ore rolls use tenths of a percent.
  Mining estimates the chance of a selected combination in whole
  clears. The model treats each eligible clear as an independent trial
  at constant exported rates. It does not predict the seeded sequence.
  Nested colors include higher tiers. For goals of 1–10,000 matches,
  the calculator finds the first clear count reaching 50% and 95% via
  the binomial tail. Challenges 74 and 86 use the same hourly rate
  and subtract objective progress. For 86 enter only World 4 throughput.
  The example rate is per real hour, with game speed already included.
- Void portal rolls (0x20b84d8–0x20b8b0c) nest Golden, Rainbow and
  Galactic. The portal base is multiplied by the fueled Void factor
  only while active and fueled, then by the applicable color factors
  (0x20c1244–0x20c1884). No additional all-portal factor is applied
  at payout. Both ore and veins use this multiplier. The vein handler
  receives it as argument two (0x20c2fbc, 0x21cef80) before partial
  rounding. Mining and Vein zones use -1 for the exported fuel state
  or a manual percentage of portal contacts. The comparison holds
  spawn chances and throughput fixed. Upgrade impact compares the
  average factor over all rocks, including non-portals at 1x.
- `funNormalCraft` (0x28ccb8c) and the menu craft handler (0x28c4ff8)
  apply separate 2, 3, 5, 10, 20 and 100 rolls. Enter the selected material's
  card factor. `funCraftAll` (0x28cebcc) uses continuous average factors and
  floors the total. Inventory limits and individual production rounding
  can change actual results. The Production table assumes empty banks, no firing and constant boosts.
- **Bomb banks** integrates natural recharge over the current timers.
  Android v2.2.66 `funSetBombs` sets 13 base times (0x1b66658–0x1b6c4dc).
  `funUpdateBank` (0x1e492a8–0x1e4949c) already applies Chaos Totem
  (item 9, ×2 or ×2.3 with the skin bonus) and Lootbug recharge
  (effect 2, ×10). Remove each factor on expiry, keeping partial progress
  across intervals. Other rates stay fixed. Item tick speed defaults to
  game speed. Set the skin bonus and special capacity manually. The model
  assumes unlocked bombs, no firing, zero starting cooldown progress and
  no bonus charges. Optional progress import uses `bomb_stuff.bombCharges_0`
  through `bombCharges_12`. An over-cap balance stays intact.
- The separate **Fire All** forecast in Bomb banks previews the phone
  sequence Gem → Cherry → Battery → D20. Read rotation interval checks
  the saved workflow definition with a GET and copies only a matching
  fixed interval. It never schedules a run. First run defaults to zero.
  The simulation includes a run exactly at the chosen horizon. Each
  nonempty bank is cleared. Android `fireAllBombs` (0x1b7f19c–0x1b7f3a0)
  averages fractional uses as stock / (1 − free chance). Cherry generates
  one plus twice the triple probability per effective use in expectation
  (0x1b80700, 0x1b80ea0–0x1b80f30, 0x1b81334–0x1b81428).
  The next successful non-Cherry action spends the shared pool
  (0x1b82614–0x1b826f0). Enter it manually or use the optional import
  of `single_vars.bombCherryCount`. Both forecasts ignore action delays.
- **Fire All now** and **Fire All after** compare isolated volleys of the
  selected bomb before and after natural recharge. Both use the same starting
  Cherry pool. No earlier rotation is assumed. The game rounds fractional
  uses before adding Cherry charges. It then splits the remaining group by
  critical, Super, Ultra and Omega chances in order (0x1b82950–0x1b83220).
  The calculator follows both possible counts at each split and reports
  exclusive tier counts. Fractional rolls use 10,000 steps (0x1f5ce5c,
  0x1f5ce9c and 0x1f5cf28). The payout rows show Gem rewards, newly generated
  Cherry charges, Battery increases before the capacity multiplier, or
  D20 charges before allocation and receiving bank limits. These are
  modeled rolls, independent of rock HP and actual damage dealt.
- **With refills** compares the natural baseline with a mean projection.
  `fireAllBombs` gives Battery 0.001 expected increases per effective use
  (0x1b7f6dc) and distributes twice the uses (0x1b820c0). Each increase
  adds one before capacity multiplication and rounding (0x1e56d34,
  0x1e57308). The projection rounds cumulative expected increases and
  holds manual caps fixed. D20 averages one payout per 20 effective uses
  (0x1b80c2c), worth 20 plus Workshop index 11 (0x1e20828–0x1e20890).
  `funBombAddRandomChargesMultiple` (0x1b7bda0) excludes the source.
  Missing MEGABOMB and Transmuter weight goes to Basic, Chain, Plenty,
  Exp and Infinity. Founders has weight 0.3 with Veinmorpher unlocked
  and Blue Cow above 604800 times game speed. Set the three unlock
  flags manually or use the experimental import. Gross shares precede
  limits. Mean shares feed the four rotation banks in order, so small
  or nearly full banks can diverge from actual randomized rounding.
- **Gem Bomb** requires skill index 16 (0x1b6aab4). In Android v2.2.66,
  `funUpdateBank` (0x1e58110–0x1e5861c) starts at 3%. Add 0.1 percentage
  points per Whale quest rank plus one starting increment with skin B,
  one point for at least 19 miner skins and 0.5/0.75 points for
  Founder VIP tier 12/13. Nature contributes 0.04 or 0.05 points per
  owned World 4 statue. Multiply the sum by 1.25 at legendary tribute
  index 6 level 3. Fire All applies fractional rounding to the batch
  (0x1b80f78–0x1b81084) and credits Whale quest XP (0x1b82568).
  The estimate holds quest ranks fixed. Enter VIP manually. Skin count
  also accepts the experimental import using `funGetNumOfSkinsOwned`
  (0x1ecf938), counting positive event suits, new skin levels and one
  bonus for Value Pack index 10. Missing fields leave manual values intact.
- `funContractGetReward` (0x1bdea0c) applies four separate point rolls.
  Expected contract counts include overshoot. For each positive remaining
  balance, add one contract to the probability-weighted mean of the counts
  at the smaller balances. Above 200,000 base rewards use the mean rate.
  `funSpawnFrogs` (0x1f6bcb8) rolls triple and tenfold separately after
  checking capacity. `objFrog_Create_0` (0x2892020) rolls Golden separately
  and checks Massive only on Big frogs, stacking both size multipliers.
  Expected loot assumes continuous collection and ignores rounding noise.
- `funDroneGetFuelDuration` (0x1f50aa8) supplies base times per suit.
  Apply the grade bonus and duration multiplier before converting to real
  time. The coal scenario uses complete generator cycles and a representative
  refill cost, continuous use and no storage ceiling in the balance estimate.
  Storage is shown separately. `funDroneGetCoalCap` (0x1ea9648) floors
  1,000 × generator level × capacity factor plus 50 per active Talos
  (generator level 22). `funDroneGetExpToLevel` (0x1f4f540) uses a suit
  coefficient times grade plus one. `funDroneFuelTick` (0x2014604) awards
  XP per game second while fueled and below cap. Drone grades compares
  loading at the current grade with refilling as each tank expires. The
  latter uses cumulative XP targets, preserves leftover tank time and
  applies the new duration only to subsequent refills. Times approximate
  continuous XP gain and ignore the phase of the one-second tick.
* **Drone challenges.** The app increments #23 once per Midas refuel
  (menu handlers 0xe765a8 and 0xe82158). Enter the count since activation.
  The state update reads Chain and Starburst grades for #40 and #59
  (0x1bc9ce4 and 0x1bcab48) and loaded Elixir seconds for #80
  (0x1bcac38). The latter needs 8,640,000 game seconds at once.
  Edit tanks and inventory in Fuel coverage. For the selected suit in
  Drone grades, #40 and #59 use that scenario's XP and tank instead.
  Other suits start at zero XP unless imported. The budget assumes all
  refills at today's grade, one at a time, with no competing fuel use.
  The alternative refill count allows grade gains between tanks.
  The projected cap from
  `funGetDroneGradeCap` (0x1f5f8cc) includes suit-specific modifiers, active
  idols, tribute and World 4 statue counts. Enter the card tier and extra
  levels for missing coal, generator, Arcana or quest contributions.
  World 4 quest 9 contributes 5 to Elixir based on exported quest progress.
  Progress import fills card, coal, generator and Arcana exchange #33
  values. Each level of the latter adds two grades to Midas. Recheck the
  additional levels after import to avoid counting the same bonus twice.
  The planner suppresses budgets above the projected cap.
- `funClickRock` (0x20c2a0c–0x20c4244) computes Transmuter bars from
  unrounded ore output and only then floors the bar count per rock. The
  separate ore reward rounds before applying rock size. Effective casts
  increase the probability of applying Plenty once to the screen. Gold
  conversion is conditional on a fresh Plenty effect. Start with ordinary
  rocks and enter the combined context multiplier separately.
- `controllerLeftSideBuffs_Step_0` consumes remaining boost seconds.
  Fishing speed, fragments and fivefold fishing ticks ignore speed.
  Coverage starts at export time, assuming unpaused play. Elixir duration
  uses the fueled suit (1.6 + grade × 0.06) and the separate critical roll
  from `objDrone_Step_0` at 42516536–42519576. Rolls are conditional on
  the indicated reward. No equal probability of rewards is assumed.

### Fishing, stars and offline

- `controllerFishing_Create_0` (39739468) defines 44 power requirements
  and 11 tick thresholds. `funFishCalculatePowerOfAllDocks` (31377968)
  rounds rod plus drone contributions before applying the tier 2 bonus.
  `fishing_tick` (38772112) applies skill index 51, enhancement index 10
  and Abyss tribute index 5. The catch count is partially rounded before
  the 9.99 cap. Super Shiny requires Shiny. Species projections assume the
  entered loadout on each dock separately and include species cards.
- **Activities → Dock allocation** distributes the shared drone pool and
  one optional fisher across open docks. The two boat upgrade levels plus
  Lake determine the open count. Use a smaller count to restrict the search
  to earlier docks. For every dock, the planner tests each possible assignment
  and retains the best result for each exact number of drones and fishers
  used so far. The income goal maximizes total fish per real hour, equally
  weighting each unit. A regular upgrade goal subtracts stock from its
  shopping list and minimizes the longest wait across missing species.
  The latter assumes simultaneous fishing with fixed assignments, stable
  bonuses and no purchases until all costs are covered. Actual completion
  times vary. Enter stock manually or use the Experimental progress import.
  Fishing upgrades links directly to the matching plan.
- **Activities → Offline fishing** compares the power entered for each
  open dock with a fixed assignment maximizing the fish expected during
  one absence. It uses the same caps as Overnight. Enter meter progress
  below each threshold, reserve drones and select fisher availability.
  The optional progress import fills meter ticks, current dock power,
  fishing status, Founder status and Angler fuel. With zero power entered
  the page still recommends an assignment. The recommendation respects
  the available fleet even if the entered power assumes a larger fleet.
- The offline handler (0x272be54–0x272c970) uses real seconds × 60
  divided by tick speed for natural ticks. Angler uses twice the elapsed
  game seconds divided by cooldown. Fueled time contributes another
  (grade + 1) / 16 ticks per cooldown. Select the loadout, grade and suit
  level in Angler drone. Its online cooldown progress and random bonus
  are separate. The offline preview floors natural and drone totals
  separately before applying the mean 2×, 3× and 5× multipliers. It
  weights both possible whole tick counts when estimating dock fills.
  This models one aggregate period at fixed stats. The game can round
  at multiple time boundaries, and boosts can expire during an absence.
- Natural fishing ticks advance by dt × 60 / statGameSpeed in
  controllerFishing_Step_0 (0x25f8c3c–0x25f8c94). The scaled delta time
  already includes game speed. Production, Fishing, Dock allocation, Fish
  tributes and Upgrade impact use 60 frames per real second. These rates
  exclude banked ticks, items and other external tick sources.
- `funStarsRollForStarToAppear` (35358776) uses spawn rate divided by 50.
  `funStarsCreateStar` (35316548) checks Super before regular double and
  triple rolls. `funStarsCreateSuperStar` (35319384) rolls triple and tenfold.
  Enter only eligible clears per real hour, including speed. Variant yield
  assumes independent rolls. Set auto-only to 1 to exclude manual catches.
  The regular card factor applies only to regular star value.
  In Challenges, 62 counts automatic Super Star value, 95 counts Vulpecula
  value, 73 and 77 count individual giants and Novagiants of either type.
  88 requires a radiant Novagiant Eridanus, 98 a radiant Novagiant Super Star.
  The ownership check (0x21b645c) requires Obelisk 23 and star level 1.
  First-hit odds use whole clears and a shared initial spawn for both groups.
  Goal times approximate remaining progress divided by mean hourly yield.
  `objStar_Step_0` and `objSuperStar_Step_0` apply the Novagiant bonus
  when Supernova and Supergiant occur together.
- **Farming → Offline banks** estimates one absence. Enter both bank
  counts, the Freebie countdown and elapsed Lootbug time in game seconds.
  The optional progress import fills these from the mounted save.
  Confirm whether a Lootbug is visible. Founder -1 follows Overnight.
  The model holds speed and bonuses constant for the credited time.
  Temporary buffs and the game's simulation steps can shift the result.
- The offline handler accumulates game seconds times the spawn rate
  (0x272cbf8) and the separate Freebie tick multiplier (0x272cdfc).
  The multiplier starts at 1 (0x2151d68). The normal export provides
  the pack cooldown and omits the multiplier. Full pack periods credit
  the bank first (0x2731674–0x2731820). The remainder reduces the
  previous countdown to a minimum of zero. A full bank resets it.
  The reward estimate assumes subsequent collection of all banked packs.
- One whole Lootbug interval can spawn directly on an empty screen
  (0x2731bfc). Remaining intervals and any event from the prior counter
  fill the bank (0x2731d40–0x273217c). If the bank is already full,
  prior elapsed time can cause an earlier overflow before the direct
  spawn becomes available. The safe duration stops before the first
  possible loss or at the offline cap. No timer or collection is started.
- `controllerOfflineNew_Other_62` (0x273a064) caps elapsed time at 12 or
  24 hours. `funUpdateBank` applies 0.92 to ore and bar output and 0.85 to
  stars and veins. Use the combined ore and bar factor for transmuted bars.
  `funStarOfflineGainsNew` (0x21bf2d8) handles locked placement or eligible
  slots out of five. `controllerOfflineNew_Alarm_0` (0x272f254) uses
  skill index 15 for item and relic rolls. Enter measured online rates per
  real hour. These are linear projections without temporary buff expiration.

### Prestige and upgrade costs

- Mining XP thresholds come from `bank_Create_0` (0x2249954). Starting at
  50 XP, add each step and round the next step after multiplying by 1.2.
  At high levels the game's floor(x + 0.5) can differ from Math.round.
  `funReturnPpToGive` (0x1e96620) starts at level 20. It floors
  12 × 1.084^(level − 10) × (1 + 0.05 × max(0, level − 200)) before
  applying the exported multiplier. Use the exported XP cap.
- `objMenu7_Create_0` (0xf028b4–0xf072c4) sets six gem prices and caps.
  The chest meter base cap rises from two to five in World 2. Gem shop
  uses a shared budget for extra levels, one-time unlocks and a reserve.
  Each row compares extra levels against the balance left over from the
  entire plan. Time estimates use the entered net gems per real hour.
  The same menu (0xf011a0–0xf01be4) prices Permanent Drone, MEGABOMB,
  Transmuter and Battery at 250, 500, 750 and 1,000 gems. Their ownership
  defaults to unknown. Set an unlock to Plan to budget its price. The
  optional Experimental progress import reads gemUnlock_0 through _3
  and removes owned unlocks from the plan. No purchase action is sent.
- `objMenu1New_Create_0` and `add_upgrade` (0x2ba030c–0x2bba7bc) map
  92 regular upgrades to export indices 1 through 92. Rows 21 and 44 add
  extra levels to the remaining caps. The next price scales with current
  level L and 1.3^max(0,L−threshold). Threshold is 4 for base cap 5, else 9.
  Apply the bar discount or gold factor 1 − 0.05 × upgrade 10. Totals keep
  discounts fixed. Unowned rows are excluded. Material names use the
  game's 86 entries in index order. World 4 magnitudes come from
  `funSetVariables2` at 0x218b794 and 0x218b814.
- **Collection → Chest meters** tracks item fills this run and relic
  fills over the lifetime of the save. funGetChestReq (0x1ffc2a4) starts
  at 200, then requires 375 × 1.12^N + 400 × N. Both meters receive the
  same eligible damage times chest_meter_multi (funClickRock, 0x20c043c
  and 0x20c04b8). Enter pre-multiplier damage and identical hits per real
  hour or leave damage at zero and enter measured meter gain per hour.
  The latter assumes continuous credit with no waste. The active UI resets
  each completed meter to zero (0x26eb024 and 0x26eb6e0). Fixed hits
  therefore discard excess per meter. Double rewards increase expected
  chests without advancing the threshold twice. Assume no freeze or prestige.
  The optional progress import reads chestsEarnedThisRun, chestDamageDoneTally,
  relicsEarnedTotal and relicChestDamageDone. Missing item values default to zero.
- `funGetRelicChestReq` (0x1ffc6c4) gives 1,000 for the first chest and
  4,000 × 1.12^N + N × (1,000 + 175 × N) thereafter.
- **Upgrades → Artifacts** uses the actual prestige menu price arrays.
  `objMenu3_Create_0` (0x2cad910–0x2cbf1a4) defines 25 individual costs,
  effects and caps. Each level L ≥ 1 costs base × growth^(L−1), rounded
  separately with ties to even through Obelisk 25 and half up afterwards
  (`non_bankers_rounding`, 0x17583b8). The purchase handler compares
  and subtracts that row's price (tier 1 at 0xe01728 and 0xe01ef8).
  The separate `funReturnArtifactLevelUpCost` tally is not the price
  charged here. All tiers use the general cap increase and the fourth
  adds its own bonus. The next-cap scenarios start from fully capped rows.
  Tier 4 damage is shown per statue.
  The four summon routines at 0x1e97210–0x1e9830c start at 10, 2,000,
  150,000 and 7,500,000 PP and double per owned artifact in that tier.
  Full budgets assume access to all tiers and one discovery per summon.
  Use -1 for unknown levels and 0 for missing artifacts. The optional
  Experimental progress import fills PP and the four ownership arrays.
- `funSetIdolPrices` (0x1fd71ac) sets rarity-specific prices
  with a growth floor of 1.05 and a cost cap of 999.
- **Collection → Idol effects** separates summoning from activation.
  The 37 entries use funSetupIdols (0x1fb96ac), funTallyTotalIdolsPerRarity
  (0x1fd4900) and funSetIdolObtainability (0x1fd4e40). Each rarity has its
  own copy thresholds, including capped copies. A higher ascension clears
  the earlier level check. Dino skin B and quest rank increase four caps.
  Exchange upgrade 14 adds 100 to Aphrodite per level.
  funArchIsActivated (0x1fd7f98) checks an independent objective for each
  effect. Use −1 for unknown progress. Card tier 3 means Polychrome.
- Fragment totals use each successive paid summon price without rounding
  between draws. The forecast stops at available capacity including new
  types reachable by further summons, holding other progress fixed.
  funRollRarity (0x1fd30ec) uses the final weights 25, 20, 16, 12, 8, 6
  from setup (0x1fb9c4c), skipping closed pools. funRollIdolIndex
  (0x1fd385c) picks a random eligible member. Lucky Token odds describe
  the next draw. For a selected idol, the fragment planner counts reachable
  copies of other idols before the target becomes unavoidable. It computes
  a conservative chance of at least one copy by including each rival as
  soon as eligible and retaining it until the forced draw. Assumes uniform
  eligible draws, fixed caps and no changes to external requirements.
  The optional Experimental import fills fragment balances,
  paid summons, Archaeology progress, Lucky Tokens, Exchange level and
  activation inputs. Idol ownership still comes from the game export.
- `funSetupIdols` (0x1fb96ac) sets the 37 scaling arrays.
  `funGetIdolEffect` (0x1fdc530) applies the activation check and
  multiplies each slot by the owned quantity. Idol effects shows bonuses
  in display units, with one-time unlocks listed separately. The next-copy
  and cap projections assume activation and include entered cap increases.
  Chance bonuses use percentage points. Item effects require their items.
  These contributions should not be added again to exported totals.
- `funCardCanInfernal` (0x1b9c784) checks category requirements.
  Card odds and Infernal cards share the same unlock checks. Archaeology
  needs Hades and both tributes on either Gibbous or Basker. Misc needs
  Hestia and generator level 30. Enter the generator level in Idol effects
  and the drone unlock in Infernal cards. Unknown levels use -1 and do
  not contribute to card counts. Nyx uses the same generator input at 20.
- `infernalGetScaling` and `calculateInfernalBonus` (33415036–33425464)
  combine local and global level-four counts. Bomb cards are excluded.
  `funCardCanInfernal` and `funCardsRollForCard` supply unlock checks.
  Missing drone coal upgrades and active idol checks require in-game
  confirmation. Zero manual counts mean no contribution from those groups.

### Vein zones and fuel budgets

- `objMenu17Statues_Create_0` (0x2b04340 and 0x2b09ef8) has 21 playable
  rows per research track. The additional generated row is beyond the
  menu limit. The purchase handler checks world access and subtracts
  previous-zone veins and two kinds of bars for normal research
  (0x2b19818), or gems and two kinds of bars for double research
  (0x2b1a850). Double research cannot overtake normal research.
  The route uses the two export counters and includes any selected
  monuments in world order. Stock is deducted once per material across
  all steps. The budget excludes future earnings and claim rewards.
  Opening the route from a monument copies the entered gem and monument
  vein amounts. Optional progress import also supplies bar stock.
- `funVeinGetVein` (0x21ced3c) multiplies the base award, zone card,
  applicable Golden, Rainbow and Gleaming effects and vein income.
  `calc_partial_multiplier` (0x1f5cd00) rolls the fractional part on
  a 10,000-point scale. Weight each outcome separately to estimate units
  per find. Base award and card multiplier default to one. The screen
  rate is manual and includes game speed. Estimates for locked zones
  assume normal research and unchanged bonuses after unlocking.

- `funReturnZoneRockIsIn` (0x20b3b58) maps the first two groups of five
  ores and the remaining groups of four to 21 zones. `getVeinSpawnRate`
  (0x2079c3c) checks Obelisk 19 or the legacy flag and research depth.
  The two exported research fields are counts. A researched zone uses
  the spawn multiplier divided by its zone divisor, doubled when applicable.
  `funVeinRollForVein` (0x21ce338) rolls against 10,000 after dividing by
  ores per screen. Results assume homogeneous screens, independent rolls
  and no forced conversions. Use measured real-hour throughput.
- `objMenu4_Create_0` (0xe5e558) sets generator fuel cost to
  floor(1.5^(G−1) + (G−1)). The budget crafts deficits per step at
  five gems plus 50 coal or 40 with Hephaestus at G ≥ 31. See
  0x1e249bc and 0x1fd97e8. Daily stock flows and newly mined coal
  are excluded from affordability. The 100-step and level-200
  calculation limits are interface bounds. The equipped-suit estimate
  uses current grades with continuous refills and expected fuel saves.
- **Activities → Fuel coverage** uses the actual equipped suits from the
  export. Override individual suits up to the exported drone count. Enter
  loaded time in game seconds or use Experimental progress import for
  droneFuelSecondsLeft, lvlGenerator, coalCounter, fuel, coal and gems.
  Missing stock and loaded times default to zero. A suit marked fueled
  in the export has no remaining duration there. Enter its time manually.
  No fuel is bought or loaded by the planner.
- Single-refill cost is one unit (0xe5e264). The button checks inventory
  before extending the tank (0xe76318–0xe76520), then rolls to save fuel
  (0xe76624). The roll compares an integer from 1 to 1000 against ten
  times the percentage (0x1e9645c). For N positive refills, the minimum
  starting stock is one plus the number of paid uses among the first
  N−1 trials. The selected coverage percentile uses a binomial tail with
  independent rolls. Craftable stock respects both coal and the gem reserve.
  Mean consumption instead uses all N trials. Multi-refill actions can
  behave differently.
- The separate no-save scenario spends stored fuel first and crafts one
  unit at each later tank expiry. The generator starts at Obelisk 18
  (0x26c275c), advances in game seconds, adds its level per completed
  cycle and applies the storage cap (0x26c27d0–0x26c2904, 0x1f579a8).
  At equal timestamps production is credited first. The simulation stops
  at the first missed refill or the end of the forecast. Grades and speed
  stay fixed and the forecast supports up to one million single refills.
- The 16 coal upgrades (0xe5ec24–0xe69f00) use a starting price plus
  the current level times a step. Index 4 switches rules at level 2.
  Active Dionysus raises caps for indices 0 through 5. Generator level,
  balances and upgrade levels need manual input without progress import.

### Fish tributes and gilding

- `setLegoCosts` (31332884–31366140) sets two five-currency offers for
  each legendary fish. Export levels 0 through 3 indicate missing,
  caught, first tribute and second tribute. Remaining totals group costs
  by both currency type and item index. Prices are stored as decimal
  strings for exact summation. Displayed prices and inventory comparisons
  use rounded numeric values. Selecting a different fish resets manual
  balances for the next tribute.
- `fishing_tick` (38773976–38781188) checks four Polychrome species
  and the rounded power percentage against the last species. The numerator
  is whole hundreds of that percentage up to nine. `funFishGetLegoOdds`
  (31370956) applies the fueled Angler bonus to a denominator of 150,000.
  The projection takes eligible trials as input and assumes independence.
  The drone table tests each integer loadout with and without the fisher
  until each odds tier is reached. For catch probability p per eligible
  fill and target q, the minimum count is ceil(log(1−q) / log(1−p)).
  Times divide this count by the mean number of natural fills per hour.
- `zzGetGemCost` (0x2a81e20) and `zzGetPPCost` (0x2a8221c)
  dispatch to category callbacks. `zzCanAffordToGild` (0x2a59b80)
  also checks 25 million gold. The 421 selectable prices cover the main
  categories and four Arcana sets. Group totals use regular cards only.
  Without optional inventory, the fish groups use exported card tiers
  and the other groups provide individual price previews.

### Card odds and effects

- `card_get_roll_chance` (0x1b8de10) gives base denominators for 421
  entries across eleven groups. `funPetGetCardChance` (0x20a6b58) also
  uses the individual pet level and active skin. The roll at 0x1b8d924
  takes a weight, a denominator and a seed. Enter eligible rolls and a
  whole weight. The planner uses an independent-trials model with a
  truncated denominator. It cannot predict the game's random sequence.
  Ratios above the safe integer range are theoretical. Level 1 requires
  gilding. The two shard thresholds are cumulative at 10 and 20.
  The chance of meeting a shard target uses the binomial distribution
  with one shard per hit and a fixed weight throughout the scenario.
  Select an explicit tier to test manual shard counts. Automatic mode uses
  imported shards only if the tier matches. Fish tiers use the game export.
  Other groups need a manual tier or optional progress import. Arcana
  groups have denominator entries for level 3 but no corresponding
  unlock in `funCardCanInfernal`. These rolls are unavailable.
- `funGetCardEffect` (0x1ba72f0) selects group callbacks. The species
  multiplier uses `get_fish_card_multi` (38752148) with Polychrome bonuses
  from `funUpdateBank` (31719800). Set Value Pack 35 and the bar card
  at index 45 manually when no progress import is available. The latter
  activates Andromeda at tier 3. Legendary effects (35044388) use card
  levels separately from tributes. Previews hold Infernal counts fixed.
  Set these counts on Infernal cards for the desired scenario.
- Drone card callbacks (0x2167aec) raise grade caps by 2, 5, 10 and 10
  levels. The extra Infernal effects are displayed separately to avoid
  multiplying already adjusted export values again.

### Skill tree, Workshop and collections

- Android v2.2.66 `objMenu10_Create_0` defines 70 skill nodes with 98 levels.
  Starting at the selected node, follow parent links to the first owned
  prerequisite. Add one level per missing node at round(base × 1.25^level).
  Remaining tree cost sums every unowned level exactly once. Available points
  are manual. The page ignores reserved export slots beyond the last node.
- `objMenu9_Create_0` (0xfa1bc0) sets 37 workshop rows. Each bar costs
  base × growth^level rounded to units through 10,000 and thousands above.
  The pickaxe base cap is min(20, 2 × Obelisk level − 2). Repeatable rows
  add the exported workshop cap increase. Effects are menu values.
- `funChallengeGetText` (0x1bc13f4) and `funChallengeGetReq` (0x1bbebd4)
  provide 100 goals. `update_challenge_progress_from_state` (0x1bc94ec)
  supplies current-value targets. Challenge 58 compares both star levels
  and their individual price schedules. Cumulative goals use manual input
  or the imported challenge counter. `objMenu11_Create_0` sets 52 upgrade prices and caps. Normal,
  Extreme and Divine balances are calculated independently.
- `get_relic_struct` constructors 84–114 map effects by buff index.
  The displayed contribution multiplies copies by the listed unit bonus.
  `funSetupIdols` (0x1fb96ac) supplies 37 idol entries. After 50 completed challenges, Zeus raises the caps at
  relic indices 22–25 (`funUpdateBank` and the four relic update methods).
  The four capped Divine relics use five plus Cthulhu's card effect
  and two more if challenge upgrade 35 is owned (0x1e34150–0x1e342f0).
  For Infernal Cthulhu, check collection counts under Infernal cards.
  These pages show contributions already included in exported totals.
- **Collection → Miner skins** groups the 22 menu milestones from
  `objMenu12_Create_0` (0x299d688) by current count and target. Target 0
  selects the next bonus. Enter the count manually or use the opt-in
  progress import. The ordinary chest forecast uses the actual roll
  below. Menu labels 1/98 and 1/93 differ from the draw probabilities
  at one and seven skins. The comparison assumes independent ordinary
  chests and leaves exported bonuses unchanged.
- **Collection → Relic effects** uses the ordinary draw at 0x1a29174.
  On a 1–100,000 roll the upper thresholds from Divine down to Common
  are 4, 1,004 + 10 × min(skins, 7), 8,004, 22,004, 52,004 and 100,000.
  The skin bonus transfers probability from Legendary to Mythic.
  The game selects a uniform index in the current rarity pool.
  The pool filter (update_relic_droptable, 0x1a1a0f4) checks Obelisk,
  same-rarity ownership and individual caps. Capped relics contribute
  to ownership. The six rarity panels show the next ordinary roll.
- Mythic and Divine chests call roll_for_rarity (0x1a2de2c) in the
  single and batch handlers (0xec0f5c, 0xec11b0, 0xebd878, 0xebdab4).
  Count each as one guaranteed copy of its rarity. The combined forecast
  excludes other preset rewards. The budget gives the minimum ordinary
  chests for a copy gate after accounting for the special chests.
  Obelisk requirements still apply. The Experimental import fills all
  three chest counts, completed challenges and miner skins.
- Dedicated batches assume special chests are opened first. A relic
  enters the pool on the draw after its copy gate is met. For each
  target, track paths with no hit so far, merging identical counts of
  rivals that can cap. For discovery, treat all initially unseen relics
  as one target group. This avoids counting overlapping events twice.
  If a rival can cap and the calculation exceeds 200 draws or 15,000
  visited states per target, use a labeled lower bound. Keeping rivals
  in the pool after their caps can only reduce the target probability.

### Statues and activity budgets

- `funStatueGetName` and `funStatueGetDesc` and their set variants
  (0x21da050–0x21e12d0) supply the 27 statue rows. Set 3 scales with
  the number built and the number at least gilded. Previewing a tier
  recalculates those counts for all nine statues. Miner skins are manual.
  `get_statue_effect_w4` (0x21e1d54) checks levels above zero and one.
  Set 3 ends at gilded. World 4 quest links include the regular builds
  required before any gilding begins.
- `get_statue_struct` (0x201fa90) supplies 72 prices in eight tiers.
  World 1 regular and gilded builds use the zero-based purchase number
  k from 0 through 17. Veins cost floor(500 x 1.3^k), bars cost
  floor(10,000,000 x 1.45^k) and gems cost 300 + 100k. Remaining
  tiers use explicit price tables. `getCurrencyAmount` (0x1dd8a30)
  maps the resource slots to stars, bars, veins and gems.
  Construction normally requires victory 19. The legacy flag bypasses
  this menu requirement. World 1 platinum needs victory 35, later sets
  need their respective monuments and World 4 gilding needs victory 70.
- The active selection routine (0x201c4fc) chooses among the lowest
  tiers in one set. The model approximates the seeded integer roll as
  uniform. For n eligible statues, the target's position is uniform
  from 1 to n. A higher target waits for all earlier tiers to finish.
  Mean gem cost weights each payment by the probability of reaching
  that step. The stock budget instead covers the requested number of
  builds in order. It stops at the set cap and shows the first unmet
  requirement. Inventory and the legacy flag can be entered manually
  or loaded with the optional progress import.
- `funContractsCreateEvent` (0x1f3aa90) defines 34 upgrades. The damage
  rows use price tables through level six and linear pricing afterwards.
  Other rows use exponential growth. The exported cost factor multiplies
  each price before rounding. Routes include one level per missing parent
  and keep the current caps and discount fixed.
- `funFishSetUpgrades` in `controllerFishing_Create_0` defines 18 regular
  upgrades and 15 enhancements. Fish IDs change by level. Round regular
  prices down before applying the rod multiplier at level 50. Enhancements
  use linear gem costs. The purchase handler compares gems at 39845128
  and calls `funSpendGems` at 39847268. Fish Multiplier prices plateau at 99,999.
  Dock requirements are shown for planning. No inventory is deducted.

### Crafting, notices and stars

- `bank_Create_0` initializes the first bar price to 5 ore and stores each
  price before advancing it. `funZS_barcosts` (0x221f340) adds eight step
  increases above indices 8, 12, 16, 20, 36, 44, 56 and 64. The crafting
  menu floors the result after the exported cost factor. The target budget
  uses the Craft All average and floors the batch once. The minimum
  count checks the floored output at the boundary. The card comparison
  holds all other Card effects and Infernal card settings fixed.
  Each material keeps its own inputs in this tab. The optional progress
  import loads ore, bars and the initial card factor. Restoring manual
  inputs discards the imported scenarios for every material.
- Challenges 4, 9, 30, 36 and 48 count new Tin, Copper, Demonite, Cranium
  and Twinklestone bars. Normal crafting (0x28cde18–0x28ce4d0) and Craft
  All (0x28d065c–0x28d0ce0) credit output. Only entered or imported
  challenge progress reduces the target. Existing bars reduce the
  separate inventory goal in Bar crafting.
- Challenges 15 and 57 credit Mithril and Tin from Transmuter
  (0x20c4748 and 0x20c460c). Enter only matching rocks and the real rate
  of matching screens in Transmuter. The extreme screen counts exclude
  branches with zero probability. Dividing by mean yield estimates
  throughput and does not give the expected first completion time.
- **Planning → Notice hand-ins** compares all eight subsets per tier.
  Enter the displayed quantities after discounts and one stock per fish.
  The optional progress import reads both sets of three slots and shared
  inventory. `complete_selected_notice` (0x24ff7fc) uses the displayed
  fish and quantity and rounds the token payout up per slot. The plan
  maximizes tokens, then minimizes fish spent. It ignores item rewards
  and replacement offers. Include only accessible slots. Tiny chance
  comes from the export (0x1df5254 rolls ten times that value in 1,000).
- Fishing notices have 23 permanent upgrades. The mouse handler at 39849280
  checks the previous level even between tiers. Costs are floored per level.
  Legendary tribute 10 at level 2 contributes five levels to non-fixed caps.
  Tier 1 also uses row 22 and a manual Arcana bonus. Hand-ins pay the ceiling
  of 10, 15, 25 or 75 times the token multiplier. Balances stay separate.
- `objMenu20Stars_Create_0` (0x2c24400) defines 16 regular and 22 Super Star
  rows. Prices include telescope overrides, additional Super Stars, changing
  vein types and the Capper Upper bonus. Gate checks cover the listed telescope
  and prior-row thresholds. `get_star_bonus_parts` (0x21b1c8c) and the menu
  define 23 named stars. Price tiers use the current level. The cap breakdown
  includes Super Star upgrades, skills, statues, pet skin and quest levels,
  legendary tributes, Black Hole and eligible idols. Enter missing Arcana
  bonuses manually. Atlas requires Orion card level 3, which is manual or
  available from the optional progress import. The export does not identify
  the active floor rotation.

### Progress report

The Stats viewer reference and the latest in-game export provide the real
elapsed time, including idle periods. Planning → Progress report shows
changes in counters, upgrade levels and named collection entries. Arrays
must have matching lengths and nonnegative integer values. Negative changes
remain visible but suppress the affected rate forecast. Collection rates
are net changes and ignore future caps. Use exports from the same player.
The link to Lootfrogs fills catches per real hour only on request.

### Lootfrogs

Under Farming, choose Lootfrogs and enter actual catches and your measured
catches per real hour. Android v2.2.66 `objFrog_Create_0` builds 14 rows
(0x2893350–0x2893fc8), sums 978 weight units and draws from zero through
the sum minus one (0x2894274–0x2894548). Add weights for alternative
stack sizes. Base ranges exclude the separate gem multiplier and later
modifiers. For independent catches with probability p, the first-hit
threshold for confidence c is ceil(log(1−c)/log(1−p)). Massive requires
the Big roll. Golden catches advance Butterfly with skin B (0x289b9d4).
Catches differ from spawn events in Contracts & chests.

### Challenge progress

- Challenges 11, 18, 27 and 53 compare held gold with the goal. Enter
  current gold or use the optional progress import. Challenge 56 counts
  Midas earnings only (0x20c4a14). Enter its cumulative progress separately.
  Mining uses the same base price for sales and Midas. For zero-based ore
  index i the price starts at 0.05 and grows by 0.03 + i / 100 after each
  ore. From index 26, multiply by 1.3 + (i − 26) / 5 (0x22495c4–0x224985c).
  Use a custom weighted price for mixed ores. The equipped Midas ratio
  is 0.1 + 0.01 × suit level. Fuel adds 1.2 + 0.18 × fuel grade
  (0x1e3006c–0x1e30274). Enter the share of mined value with fuel or
  leave −1 for the export snapshot. Estimates assume unchanged equipment,
  no spending and no existing stock sales.

- Challenges 46, 51, 61 and 67 use the ore payout (0x20c3b60,
  0x20c3ccc, 0x20c4158 and 0x20c3e38). Set the percentage of rocks
  containing that ore. The default 100% is a pure-ore scenario. For 61
  use Adamant on Jungle floors 61–66. Enter eligible screens per real
  hour in Mining. Estimates exclude forced conversions and bomb effects.
- Challenges 71 and 78 count one per Golden rock (0x20c2018 and
  0x20c22f8). For 78 the rock must be Crabrock on a Galactic Rainbow
  floor. Challenge 97 checks the Rainbow ore flag on Prismatic floors
  (0x20c2cc8–0x20c2e10). Golden and Rainbow roll separately at 0x20b7d44
  and 0x20b7e48. Only the Rainbow yield bonus requires both flags.

- Challenges 43 and 50 check current floor 40 or 46 and zero regular
  upgrades on descent (0x2149284, 0x214934c). A fresh route starts on
  floor 1 without credited clears. The exported requirement multiplier
  stays fixed. Set a realistic rate without regular upgrades in Floor progress.
- Challenge 25 checks the first research level (0x1bcb148). Missing bars
  use the stock entered in Vein research. Challenges 41, 49, 64 and 72
  count awarded units in funVeinGetVein (0x21cf9d0, 0x21cfae8, 0x21d0150,
  0x21d026c). Stay on floor 1 after prestige for 41. The helper accepts
  up to two unlocked floors. Use Deepsea rocks for 49, Magma rocks on
  floors 43–48 for 64 and Stone rocks from floor 73 onward for 72.
- Challenges 69, 84 and 92 give one credit per qualifying depletion
  (0x21cfcdc, 0x21cffe4, 0x21d076c). For 84 choose the zone in Vein zones.
  These forecasts assume independent floor, portal and vein rolls. Set
  matching zone rocks to the measured percentage of eligible rocks on
  each screen. The default 100% models a pure zone. Enter the matching
  card factor, base yield and real screen rate in Vein zones.

- Challenges 7, 20 and 32 count new PP in `funGetPrestigePoints`
  (0x1e07fbc, 0x1e080ec, 0x1e08054). Enter the level, XP since prestige,
  target and measured XP rate in Prestige. The first qualifying level
  starts at your current level or 20, whichever is higher. Repeated runs
  use a fixed multiplier and exclude existing PP.
- `funPrestige` (0x1e06890–0x1e06d98) awards one credit at mining levels
  120, 125, 200 and 330 or higher for Challenges 37, 52, 68 and 83.
  Challenges 79 and 87 check the highest unlocked floor against 102 and
  120 respectively. Enter that floor in Floor progress if farming below
  it. The current floor only proves a lower bound. The route stops at
  the world cap. Level and floor times may overlap. These previews
  never initiate a prestige.
- Challenges 16, 44 and 76 use the Contracts & chests batch and count
  completed in this prestige. The optional Experimental import fills
  this count from `contractsCompletedThisPrestige`. `funContractComplete_main`
  (0x1bdf7f8–0x1bdf950) reports the total after each completion, including
  bulk hand-ins. Challenge 44 checks all regular upgrade levels for zero.
  Contract upgrades are allowed. For 76, stay on floors 1–2 as instructed
  by the game. The progress helper (0x1bcc004–0x1bcc0f0) checks
  `screensUnlocked <= 4`. Floors 3–4 are shown as uncertain. A blocked
  scenario models a new prestige at the current reward rate. Already
  recorded challenge progress is displayed separately when available.

- Chain objectives 1, 17 and 26 check the current stack every 300 game
  frames (controllerInventory 0x264ec58–0x264eebc). Enter the live stack
  and keep it paused while accumulating. The Fire All estimate multiplies
  effective uses by 4 plus Workshop #4 and Challenge upgrade #2 levels
  (0x1e35f94–0x1e360bc), with a 4% double chance per equipped Chain suit
  level. The game applies the average multiplier and rolls the fractional
  result once (0x1b80384–0x1b804c4, 0x1b812d8 and 0x1b8167c).
  Challenge 66 inverts capacity rounding to find the minimum Battery
  increases at the exported multiplier. Its recharge estimate holds the
  starting bank limit fixed and can overstate time as capacity grows.
- Fire All challenges use Bomb banks inputs and the game speed and hours
  from that scenario. Android v2.2.66 `fireAllBombs` credits effective uses
  for MEGABOMB, Battery, Basic and D20 (challenges 6, 24, 35 and 42 at
  0x1b80a48, 0x1b7f7ac, 0x1b80690 and 0x1b80bf8). Challenge 47 checks
  Battery increases at 0x1b81fa0. Challenges 60 and 81 check Cherry stock
  spent on Battery and Gem (0x1b7f82c and 0x1b80ad0).
  The isolated forecast assumes immediate firing at cap, retaining any
  starting excess. Only the first volley can spend the initial Cherry
  pool. The last volley uses a binary search for the smallest sufficient
  stock under favorable or worst rolls. These bounds use natural recharge
  with timer expiry, fixed capacity and zero initial partial progress.
  The separate rotation forecast includes the configured interval and
  expected Battery and D20 refills. It does not fire any bombs.
- Challenges 8, 85 and 89 reuse the Rewards scenario, including the
  starting bank, first countdown and manual rates. Challenge 8 includes
  gem Stonks (0xf226a8). Challenge 85 credits only the relic payout
  from Stonks (0xf2352c). Challenge 89 counts one hit per successful
  Ultra channel (0xf22220, 0xf22994, 0xf23094). The three channels
  share their Super and Ultra rolls (0xf21a20, 0xf21c34).
  With per-claim progress probability p and refresh rate r, a consumed
  pack contributes with probability h = p / (1 − r + rp). A positive
  claim has probability rh of another positive claim in the same pack.
  A recurrence over remaining progress gives the chance to finish after
  k contributing packs. Weighting by a binomial count of those packs
  gives the forecast including partial rounding and repeated refreshes.
  Times assume constant speed and no delay between claims.

- The Android state check (0x1bc94ec) reads the current world for 45
  and 70. Challenge 38 counts built statues. Challenge 55 counts Gilded
  or better across sets 1 and 2, and 75 counts built statues in set 2.
  These values come from the normal export. Reaching a target does not
  confirm that the challenge is active or its reward has been claimed.
- Enter artifact ownership for tiers 1 and 2 combined (12). For 54
  enter Gilded or better Ore and Bar counts separately. Surplus cards
  in one category cannot cover a shortfall in the other. The Star
  requirement (63) also includes higher tiers. Polychrome Ore (65)
  includes Infernal. Challenge 94 uses only Infernal Misc cards.
  A manual Experimental import can supply these arrays. Incomplete
  arrays keep the affected field manual.
- Challenges 82 and 90 use the planned catches and hourly rate in
  Lootfrogs. The catch handler increments 82 for Golden (0x289b900)
  and 90 for Big with the Golden flag (0x289bd78). The latter includes
  Massive. Estimates assume independent Golden and Big rolls and
  independent catches. Enter progress during the active challenge.
  Lifetime counters can include catches from before activation.

### Progress and planning

- `funPetGetPrice`, `funPetGetTotalLevelReq` and `funPetGetLevelUpChance`
  (0x20a7f2c, 0x20a85e8 and 0x20a51bc) give the 16 pet prices, total level
  gates and action denominators. Enter the cap. The skin A bonus includes
  15%, active Leto and upgrade index 69 (0x1e50654). The probability
  roster estimates the next level. For a selected pet the level forecast
  changes the denominator after each success. Repeated squaring of the
  transition matrix gives the chance after the entered action count
  and the first action counts reaching 50% and 95%. Enter eligible
  actions per real hour to estimate time. Projections assume constant
  boosts, up to 60 additional levels and any required cap increases.
  Unowned pets start at level 1 after purchase. Challenges 21 and 39
  and World 4 pet milestones link to this scenario.
- Challenge 34 checks for a nonempty nickname on the pet being petted
  (register_pet_petted at 0x276bf98–0x276c118). The planner counts
  remaining actions without reading pet names.
- Pet quests use 16 base XP values, growth factors and reward pairs from
  0x2763f60 and both skin price lists from 0x2b6f070 and 0x2b720d4.
  At 0x20ad65c, skin B enables XP carryover up to rank 10, or 11 with
  legendary tribute 10 at level 3. Each reward scales with rank + 1.
  Floor base XP times growth raised to the current rank, apply the Buns
  multiplier, then round to the nearest five with a minimum of five.
  Buns (Misc index 46, 0x1e1fda4) reduces XP by 0/1/2/4 percent or
  4 percent times the Infernal Misc multiplier, capped at 50 percent.
  Enter XP within rank and Buns tier manually or use the optional save
  import. A rank change clears old progress. Each pet has its own hourly
  rate. A positive manual rate overrides the activity estimate.
- Quest pace uses one XP per event with skin B. Penguin needs a Golden
  Rainbow floor (0x20b73f0). Leprechaun gets a roll per Golden ore on
  a Galactic floor (0x20c21d4). The shared floor gate applies once per
  screen when computing the chance of any XP. Duck needs a Rainbow vein
  in any Void portal (0x20c26e8). Nagini needs Golden ore in a Golden
  portal at floor 91 or above (0x20c297c). Butterfly uses Golden catches
  (0x289b9d4). Duck reads the zone and rate in Vein zones. Butterfly uses
  catches per hour from Lootfrogs. The others use Mining throughput and
  the exported floor. Replace example rates with real measurements.
  The 90% threshold is for the first XP, assuming independent screens
  or catches. Rank times use the mean rate and exclude forced conversions.
- The session preview for Crab and Whale uses the Bomb banks rotation
  with refills. Battery capacity increases (0x1b81f30) and Gem Bomb gems
  (0x1b82568) count toward their respective quests. Starfish counts one
  XP per caught Novagiant Super Star (0x104acc4). The Stars scenario
  follows the auto-only selection. These previews require skin B
  to earn XP and use the selected scenario hours. They do not extrapolate
  starting bomb balances into a repeatable hourly rate.
- Pet quests links to the scenario used for each pet. For Rabbit, set the
  previous contract count and the planned batch in Contracts & chests.
  The first eligible completion takes the counter from 749 to 750
  (0x1bdfa20). Happy-Bot counts levels reached from 225 (0x1e95200).
  Prestige sets the start and goal. Extra cycles assume the current
  level cap remains fixed and each run starts below 225.
- Dino checks the stage before advancing (0x23d18a0). Dig blocks uses
  consecutive clears starting at the selected stage. Dwarf counts
  purchases at upgrade ID 33 or higher (0x2ba3aac). Upgrades estimates
  remaining room under current caps, without checking affordability
  or predicting future cap increases.
- Axolotl receives the quantity of relic chests awarded (0x1ebd63c,
  0x1ebe074). Chest meters supplies the fills and double chance. Rhino
  earns one XP on a shiny brittle spawn (0x22ccb1c). Essence mines
  uses the selected mine and natural spawn count, assuming independent
  rolls. Both estimates hold chances constant even if a rank changes.
  The previews assume skin B at the current stats. Acquiring a skin
  or unlocking a mine may change the inputs. Refresh after doing so.
- Angler drone uses suit 9 (array index 8). Its cooldown is 1140 minus
  40 game seconds per level (funGetDroneCooldown, 0x200fdc8). Enter the
  time already spent in the current cycle. While equipped it banks two
  ticks per activation. With fuel a 1% roll adds six times (grade + 1).
  The target probability uses independent rolls at a fixed fuel status.
  Mr Nibbles receives one XP per banked tick with skin B (0x288ee88).
  Ordinary fishing cycles are separate.
- Totem earns one XP per refill with skin B, including saved fuel.
  Both tap and hold handlers credit the selected batch of 1, 10 or 100
  (0xe768a0 and 0xe83464 for single refills). Fuel coverage models
  individual refills and shows the no-save result up to the first
  shortage alongside the fully supplied session.
- `funArchGetXpForLevelX` (0x23b3488) uses ceil(10 × 1.2^level).
  `funArchCheckForLevelUp` requests the next level. Each level is rounded
  separately. The skill comparison uses the five base attributes in
  `funArchSetSkillDescriptions`. Its one-hit score is a heuristic. Stamina,
  higher skills, equipment, mods and abilities are outside that score.
- Dig attributes compares seven skill contributions separately. The
  descriptions at 0x23b46e0 include upgrade-dependent coefficients.
  `funArchSetStatPointsAvailable` (0x23b4294) gives the archaeology
  level plus upgrade 33. Upgrade 32 raises every individual cap by five.
  Advanced skill access is a manual check.
- Dig upgrades uses `funArchSetRegularUpgrades` (0x23c05d4). The
  first three rows use Gems. Their caps are limited to level plus four.
  Before ascension the Gem cost tops out at 1,000. After ascension it
  uses the base curve times 25 times ascension. Fragment prices use
  max(1, 5 times ascension). Ability prices switch currencies. Imported
  affordability rows share balances and are independent alternatives.
  `isAscensionReqMet` (0x23d80d4) tests level and highest stage together.
  The controller sets 90/115 and 100/150 at 0x23f27d8 and caps
  ascension at two (0x23f3998).
- Dig blocks uses `funArchSetBlockData` (37398008) and
  `funArchSetDigRockVars` (37407184). Each tier multiplies HP and XP
  by three, armor by 1.65 and fragments by two. Starting at stage 100
  and every 50 stages through 500, HP doubles and armor increases by
  50%, except that stage 150 leaves armor unchanged. The 28 block
  cards use the non-contiguous order at 35235216. The local card
  bonus reduces HP and raises both rewards. Enter remaining applicable
  multipliers separately. Hit counts assume constant damage minus armor.
- **Dig time bank** compares two separate scenarios over the shared
  real hours. Start with current banked seconds and a target balance.
  The in-game stats export omits the bank. Enter the balance manually
  or use the optional progress import. Founder set to -1 follows the
  Overnight checkbox. Set 0 or 1 to override the offline cap.
- Once Archaeology starts, the offline handler adds the credited
  offline seconds to the existing bank (0x272930c and 0x2729590).
  The 12 or 24 hour cap applies to each absence. Multiple sessions
  assume no spending between them. The controller takes up to 60
  seconds per eligible update, or one in processing state 1, adding
  60 attack-counter frames per second consumed (0x23fdb1c–0x23fdccc).
  The update rate is an assumption. Processing time excludes delays,
  pauses and attack resolution. These seconds are separate from stamina.
- Online supply drops use the VIP points, timer and highest dig stage
  in Founder Lounge. No offline credit is added to this alternative.
  `funGetArchTicks` rounds the reward into the same bank (0x1ebc548).
  For up to 300 cycles the planner combines the double and triple rolls
  with independent Golden rolls for each drop. It reports the mean,
  upper median, the largest gain reached with at least 90% probability
  and the chance to reach the target before spending banked time.
- **Dig stamina** uses the stage, tier, final damage before armor,
  multipliers and cards from Dig blocks. Enter current stamina, flat
  penetration, conditional critical chances, damage factors and the
  counts of reachable, full-health blocks of that tier. A factor of 2
  doubles damage. Stamina is separate from banked offline attacks.
  The ordinary controller attack subtracts armor after penetration
  (0x23fead4–0x23feb48), rolls critical, super and ultra in sequence,
  rounds after multiplication (0x23ff648) and spends one stamina
  (0x2401084). The preview excludes instant kills, crosshairs, special
  attacks, temporary effects and stamina recovery.
- Choose XP or one fragment rarity. The plan compares combinations
  of up to 40 blocks and budgets for the weakest possible hit. Fragment
  ties favor XP, then lower cost. Combinations assume free target choice
  without movement or path constraints. One- and two-hit odds include
  all three critical tiers. Mean hits use the expected remaining attacks
  after each possible hit, including overkill and zero-damage rolls.
  Above 100,000 distinct HP steps after scaling, the mean is omitted
  for variable damage. The conservative plan remains available.
- `training_get_stats` (0x1c23850) and `training_get_cost` (0x1d494bc)
  give 39 Christmas training rows and rounded base × growth^level costs.
  Eight rows require Corrupted mode. The override in struct 540 raises
  Vitality to 99. The parent arrays and training_is_connected (0x1d49b3c)
  require at least one parent at the indicated level. The greedy plan
  maximizes level count among eligible selections. Fork choices are manual.
  Re-enter bought levels to open the next connected nodes. Costs use ties
  to even through Obelisk 25 and half up afterwards. If the export is
  absent the manual scenario assumes half up.
  Each row lists its effects per level. Training bonuses compares the
  current and planned totals across 55 effects. As in event_get_bonuses
  (0x1c1c770), contributions to the same stat add. Combined gold uses
  event_get_gold_mult (0x1c1af00) with separate factors for gold gain,
  gold bonus and Golden Touch, each equal to 1 + percent / 100.
  Ransom and other non-training sources are excluded. These figures
  are contributions before combat caps. Invalid levels, mutually exclusive
  paths and Corrupted levels in normal mode suspend the preview.
- **Event budget → Refinery bars** uses upgrades_get_types (0x1c1fb54)
  and upgrades_get_cost (0x1d175ec). Each of the six bar types has its
  own balance. Normal mode offers 27 upgrades, Corrupted mode offers 39.
  Select upgrades to maximize level count per material. The shortfall is
  the extra stock needed to finish every selection in that group.
  Gem Offering, Gem Vigor and Gem Fortune add 5, 100 and 100 bars per
  owned level to their base price. Other repeatable costs grow by 1.4
  per level and use the same rounding rule as training. Combined bonuses
  add matching stats before multiplying gold factors. The combined view
  includes Boons, event pets and Snowfall before combat caps. Auto Refine is a one-time
  unlock. Gem bars are separate from regular game gems. The Experimental
  training import also reads refinery.bars and upgrades from the event.
  Missing rows keep the manual refinery scenario with a visible notice.
- **Boons and event pets** uses boons_get_types (0x1c2b528) and
  event_get_bonuses (0x1c1c770). The 20 Boons have 72 picks in total.
  King's Ransom adds a fourth gold factor of 1.2. Corrupted mode adds
  20 percentage points of auto mine chance and each Overflow grants
  2 attack and 5 max HP. Gem Offering purchases leave random picks
  unspecified. Enter owned picks explicitly. For unlocked pets below 20,
  event_pets_get_level_up_chance (0x1cd99e4) gives one roll in
  round(base × 1.3^(level − 1)), with base 400 per monster kill for
  Jingle Bug and 100 per mined node for Coal Sprite. The estimate sums
  expected rolls assuming independent trials through level 20.
- **Snowfall** plans 12 normal or 16 Corrupted upgrades using a separate
  snowflake balance. Select only upgrades currently available to you.
  snowfall_get_upgrade_types (0x1cac534) and snowfall_get_upgrade_cost
  (0x1cbc634) give Auto Catch prices 1, 3, 9, 18 and 34 before
  switching to round(10 × 1.4^level). Flurry grows by 1.25. Only the
  eight stat upgrades feed the combined bonus preview. Experimental event
  import uses boonsPicked, boonsOverflow, pets.levels and snowfall with
  missing entries treated as zero. Disabling import restores manual inputs.
- **Planning → Event budget → Event wave rewards** uses the 15 normal and
  9 Corrupted milestones from `event_get_wave_rewards` (0x1d570d8) and
  `event_get_corrupted_rewards` (0x1d5f32c). Each row has six rewards,
  with the last three opening in Worlds 2, 3 and 4. Select the track and
  enter the highest wave on that track. A target of zero uses that wave.
  Totals distinguish reached, future and world-locked slots. They assume
  no claims until you enter the claimed slot counts or explicitly use the
  Experimental training import. The import reads waveRewardsClaimed and
  corruptedRewardsClaimed from the event record. Missing or incompatible
  counters require manual entry. A skin slot represents the seasonal
  unlock in the reward list and does not guarantee a new skin.
- Collection counts positive entries, including any reserved slots. Sticker
  effects use the Android sticker rates and cap. Goals & rates accepts any two
  manual measurements or comparable numeric entries from a Stats viewer
  reference and a later export. Spending, resets and buffs affect rates.
  Upgrade impact varies one input at a time and compares expected outputs.
  It does not infer purchase costs or the best investment per gem.

Run `node --test tests/*.cjs` and `python -B -m unittest discover -s tests`.
These tests verify models and application behavior locally. They do not run
the original game or verify every combination of upgrades.

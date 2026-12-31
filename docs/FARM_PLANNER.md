# Farm planner

Open **Farm planner** on the local dashboard. Use **Refresh data** after
a new in-game export. Edits are local scenarios. No calculator sends game
inputs. The game version is shown above the calculators. The implementation
uses local JavaScript, the in-game stats export, and optional manual inputs.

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
  to Prestige, Upgrades, Gem shop, Relics & idols, Infernal cards, Workshop,
  Bar crafting, Contract upgrades, Skill tree, Fishing upgrades, Fishing notices,
  Constellations, Star upgrades, Challenges, Relic effects, Drones and Drone
  grades, Card effects, Card odds, Gilding, Fishing, Fish tributes, Vein
  zones, Fuel & generator, Coal upgrades, Archaeology, Dig attributes,
  Dig upgrades and Dig blocks. One read supplies inventory,
  card levels, shards, fuel, XP, challenge state and balances
  to these pages together. The import is held in the
  open tab only. Disabling restores prior inputs and drops inventory data.
  Calculations still use the latest stats export for modifiers. Re-export
  after changing upgrades so these two observations agree.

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

### Combat and production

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
  XP per game second while fueled and below cap. The target calculation
  assumes all fuel is bought at the current grade. The projected cap from
  `funGetDroneGradeCap` (0x1f5f8cc) includes suit-specific modifiers, active
  idols, tribute and World 4 statue counts. Enter the card tier and extra
  levels for missing coal, generator, Arcana or quest contributions.
  Progress import fills card, coal and generator values. Recheck the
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
- `funStarsRollForStarToAppear` (35358776) uses spawn rate divided by 50.
  `funStarsCreateStar` (35316548) checks Super before regular double and
  triple rolls. `funStarsCreateSuperStar` (35319384) rolls triple and tenfold.
  Enter only eligible clears. Variant yield assumes independent rolls.
  `objStar_Step_0` and `objSuperStar_Step_0` apply the Novagiant bonus
  when Supernova and Supergiant occur together.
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
  The chest meter cap depends on unlocked worlds. Each budget row assumes
  the entire spendable balance remains available.
- `objMenu1New_Create_0` and `add_upgrade` (0x2ba030c–0x2bba7bc) map
  92 regular upgrades to export indices 1 through 92. Rows 21 and 44 add
  extra levels to the remaining caps. The next price scales with current
  level L and 1.3^max(0,L−threshold). Threshold is 4 for base cap 5, else 9.
  Apply the bar discount or gold factor 1 − 0.05 × upgrade 10. Totals keep
  discounts fixed. Unowned rows are excluded. Material names use the
  game's 86 entries in index order. World 4 magnitudes come from
  `funSetVariables2` at 0x218b794 and 0x218b814.
- `funGetRelicChestReq` (0x1ffc6c4) gives 1,000 for the first chest and
  4,000 × 1.12^N + N × (1,000 + 175 × N) thereafter.
  `funReturnArtifactLevelUpCost` (0x1e9830c) counts tier 1 levels above
  the first. `funSetIdolPrices` (0x1fd71ac) sets rarity-specific prices
  with a growth floor of 1.05 and a cost cap of 999.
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
  Divine limits are base values. These pages describe the export
  without applying collection bonuses to total stats a second time.

### Statues and activity budgets

- `funStatueGetName` and `funStatueGetDesc` and their set variants
  (0x21da050–0x21e12d0) supply the 27 statue rows. Set 3 scales with
  the number built and the number at least gilded. Previewing a tier
  recalculates those counts for all nine statues. Miner skins are manual.
  `get_statue_effect_w4` (0x21e1d54) checks levels above zero and one.
  Set 3 uses its gilded effects for any higher tier. The preview does not
  predict which statue will be awarded or when a tier unlocks.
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
  uses the Craft All average and a manual card multiplier.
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

### Progress and planning

- `funPetGetPrice`, `funPetGetTotalLevelReq` and `funPetGetLevelUpChance`
  (0x20a7f2c, 0x20a85e8 and 0x20a51bc) give the 16 pet prices, total level
  gates and action denominators. Enter the cap. The skin A bonus includes
  15%, active Leto and upgrade index 69 (0x1e50654). The probability
  model assumes repeated eligible actions at the current level.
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
- `training_get_stats` (0x1c23850) and `training_get_cost` (0x1d494bc)
  give 39 Christmas training rows and rounded base × growth^level costs.
  Eight rows require Corrupted mode. Only normal caps are modeled. Select
  already available nodes. The greedy plan maximizes level count among
  eligible selections. Verify prerequisites, forks and seasonal caps in game.
- Collection counts positive entries, including any reserved slots. Sticker
  effects use the Android sticker rates and cap. Goals & rates accepts any two
  manual measurements or comparable numeric entries from a Stats viewer
  reference and a later export. Spending, resets and buffs affect rates.
  Upgrade impact varies one input at a time and compares expected outputs.
  It does not infer purchase costs or the best investment per gem.

Run `node --test tests/*.cjs` and `python -B -m unittest discover -s tests`.
These tests verify models and application behavior locally. They do not run
the original game or verify every combination of upgrades.

# Farm planner

Open **Farm planner** on the local dashboard. The page reads the latest
in-game JSON export from the Stats viewer. Reload after exporting new stats.
Scenario edits stay in the tab. No planner action taps the game or buys an item.
The in-game export does not include event coins, wave or training levels.
Enter these manually in **Event budget**. To enable the optional root import,
turn on **Configuration > Experimental > Show training import in Farm planner**.
This preference defaults to off and stays in the current browser for this origin.
Only clicking **Read training from Z:** reads the mounted phone save.
Disabling the import restores the previous manual scenario in open planner tabs.

## Interpreting the numbers

- **Rewards** uses real hours. Divide the exported cooldown by game speed.
  With continuous collection off, only bank capacity is available. Expected
  claims equal used packs divided by (1 − refresh probability). For a Stonks
  type with chance p and refresh chance r, the chance of missing it through
  consumption of one pack is (1 − p)(1 − r) / (1 − r(1 − p)). The probability
  display uses whole packs and independent attempts. Five-roll jackpots add
  four rolls. The in-game reward panel lists gems and item chests per claim.
  Stonks rewards use separate chances and nested Super and Ultra multipliers.
  Lootbug estimates assume prompt collection and one base spawn per 20 game
  minutes, adjusted for speed, spawn rate, triples and golden chance.
  See [Store](https://shminer.miraheze.org/wiki/Store#Freebies) and
  [Lootbugs](https://shminer.miraheze.org/wiki/Lootbugs).
- **Production** assumes constant boosts, empty bomb banks and no firing.
  Craft multipliers are modeled as independent and multiplicative. Fishing
  uses 60 frames per game second. Star rates use the entered floor throughput.
  See [Bombs](https://shminer.miraheze.org/wiki/Bombs),
  [Craft](https://shminer.miraheze.org/wiki/Craft),
  [Fishing](https://shminer.miraheze.org/wiki/Fishing) and
  [Stargazing](https://shminer.miraheze.org/wiki/Stargazing).
- **Overnight** uses measured hourly rates and the
  [offline rules](https://shminer.miraheze.org/wiki/Offline). The default 100
  is an example rate. Include game speed when measuring online production.
- **Archaeology** compares one-hit damage with optional XP or fragment
  weighting using [skill effects](https://shminer.miraheze.org/wiki/Archaeology).
  The score omits stamina, overkill, equipment effects and wave progression.
- **Event budget** uses the [Christmas training tree](https://shminer.miraheze.org/wiki/Events).
  Select available nodes only. The planner checks wave gates, normal caps and
  known exclusive pairs. It buys the cheapest eligible next level in the
  simulation to maximize level count. This objective does not optimize damage
  or progression. Corrupted variants may change limits.

## Version and verification

The v2.2.66 Android package inspection covered the base game data, ARM64
runtime and language and density resources. Training constants for 39 nodes
in `web/static/js/training.js` come from `training_get_stats`. The cost model
uses `round(base × growth ^ currentLevel)` from `training_get_cost`. Verify
prices and caps again after updates. No APK, player export or save is required
in the repository. The Loot-All price check separately uses the exported
`lootbug_gem_cost_reduction` and verifies both price columns on the phone.
The forecast models above are estimates, independent of the game's random rolls.

Run `node --test tests/test_farm_math.cjs` for arithmetic checks and
`python -m unittest discover -s tests` for the Python suite.

## More export-based calculations

The dashboard uses local browser preferences per origin. Both root switches
are off initially. **Show Root Savegame Viewer** controls the viewer link and
direct navigation. The viewer reads the phone on opening. Turning this switch
off returns open viewers to the dashboard. The independent training preference
only exposes a button. These are UI preferences, not access controls. Keep the
existing loopback checks. No calculator requires a mounted drive.

- **Combat** estimates single-target damage and clear time from successive
  critical rolls. Armor is subtracted from the mean. Actual mitigation may vary.
- **Mining** uses a user-supplied throughput and vein chance. Golden veins
  gate rainbow veins. Gleaming rolls independently. The other nested rarity
  chains are what-if models. Ore sales are gross and exclude crafting.
- **Fishing** uses the eleven base dock thresholds, power / rating capped
  at 9.99 catches per fill, and independent extra tick bonuses.
- **Drones** estimates coal generated in complete cycles, mean fuel use,
  generator break-even and time to shortage. Input the real fuel cost and
  base duration for a representative suit.
- **Stars** estimates spawn probability before a floor change. Enter only
  clears where the desired star is eligible.
- **Contracts & chests** models average contract points, item rolls,
  Lootfrog variants and discounted Lootbug prices. Multipliers here are
  modeled as independent. Actual unlocks and caps can reduce the result.
- **Collection** shows sticker effects, gift rolls and positive array entries.
  Array lengths include placeholders. A positive entry is not proof of completion.
- **Goals & rates** accepts measured changes or individual numeric fields
  shared by the latest and an earlier Stats viewer reference. Changed entries
  appear first. Rates assume a steady trend. Balances include spending.
  In the optional root viewer, ore and bar rates use file modification times.
- **Buffs & supplies** forecasts bank overflow and item coverage. The historical
  item table is from [Items](https://shminer.miraheze.org/wiki/Items) v2.2.23.
  Enter relic and Skill Bit chances from the in-game reward panel.
- **Upgrade impact** ranks one-at-a-time relative increases by modeled output
  change. It also compares production with a Stats viewer reference. It does
  not infer costs, ownership or the best investment per gem.

See [Veins](https://shminer.miraheze.org/wiki/Veins) and
[Drones](https://shminer.miraheze.org/wiki/Drones) for production details.
Run `node --test tests/test_game_models.cjs` for additional formula checks.

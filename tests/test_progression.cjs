const test=require('node:test');
const assert=require('node:assert/strict');
const p=require('../web/static/js/progression.js');

test('mining XP sums individually rounded increments and prestige has two gates',()=>{
  assert.equal(p.xpThreshold(1),0);
  assert.equal(p.xpThreshold(3),110);
  assert.equal(p.xpThreshold(189),192232461773873920);
  assert.deepEqual([19,20,30,188,200,201,230].map(x=>p.prestige(x,1,40)),
    [0,26,60,20624977,54293128,61796438,1526030941]);
});
test('gem upgrades follow shop order and the chest cap switches in world two',()=>{
  const s={worlds_unlocked:2,gem_upgrade_cap_increase:7,gem_upgrades_array:[17,12,12,9,3,9]};
  const rows=p.gemShop(s);
  assert.deepEqual(rows.map(r=>r.id),[0,4,5,1,2,3]);
  assert.equal(rows.reduce((sum,r)=>sum+r.cost,0),3150);
  assert.equal(p.gemShop({...s,worlds_unlocked:1})[3].cap,9);
});
test('regular upgrade thresholds, discounts, cap exceptions and all materials',()=>{
  const levels=Array(93).fill(1);
  levels[21]=3;levels[44]=3;levels[10]=10;
  const s={regular_upgrades_array:levels,bar_upgrade_cost_reduction:.5};
  const rows=p.upgradeList(s,190,2);
  assert.equal(rows.length,92);
  assert.equal(rows[20].cap,3);
  assert.equal(rows[43].cap,3);
  assert.equal(rows[49].ready,true);
  assert.equal(rows[50].ready,false);
  assert.equal(rows[50].cap,30);
  assert.equal(p.materials.length,86);
  assert.deepEqual(p.upgradeCost(s,2,10),{Tin:13,Copper:13});
  assert.deepEqual(p.upgradeCost(s,1,10),{Gold:65});
  for(const r of rows){
    const costs=p.upgradeCost(s,r.id,1);
    assert.ok(!Object.hasOwn(costs,'undefined'));
    assert.ok(Object.values(costs).some(x=>x>0));
  }
});
test('relic meter override, cumulative artifact levels and idol cap',()=>{
  assert.equal(p.relicRequirement(0),1000);
  assert.equal(p.relicRequirement(1),5655);
  assert.equal(p.artifactCost([0,1,3,5]),16);
  assert.equal(p.idolCost(0,5),10);
  assert.equal(p.idolCost(999,1),999);
});
test('infernal effects combine global and local counts',()=>{
  const rows=p.infernal({infernal_card_multi:2},[1,2,0,0,0,0,0,0,0,1]);
  assert.ok(Math.abs(rows[0].value-2.4)<1e-10);
  assert.equal(rows[9].value,2.04);
});
test('optional import rejects incomplete data and uses exact card categories',()=>{
  const rows=[['single_vars','lvl',22],['single_vars','xp',12000],['single_vars','gold',500],['single_vars','gems',200],
    ['chests','relicsEarnedTotal',5],['chests','relicChestDamageDone',750],
    ['artifacts','artifact_0',5],['currencies','bar_85',900],['currencies','ore_85',500],['stars','starsCollected_0',47],['cards','cardsBomb_0',3]];
  assert.throws(()=>p.readProgress(rows));
  for(let i=0;i<6;i++)rows.push(['arch','idol_crafts_of_this_rarity_'+i,i]);
  for(const name of p.categories)rows.push(name==='Legendary fish'?['fish','lvlCardLegoFish_0',4]:['cards','cards'+name+'_0',3]);
  assert.equal(p.readProgress(rows).inventory.floorProgress,null);
  assert.equal(p.readProgress(rows).inventory.contractCount,null);
  rows.push(['single_vars','contractsCompletedThisPrestige',913]);
  assert.equal(p.readProgress(rows).inventory.contractCount,913);
  rows.push(['single_vars','screensUnlocked',42],['single_vars','screenProgressAm',37]);
  assert.deepEqual(p.readProgress(rows).inventory.away,[null,null,null,null]);
  rows.push(['single_vars','banked_freebies',2],['single_vars','banked_lootbugs',3],
    ['single_vars','countdownTillFreebie',45],['single_vars','lootbug_counter',18.25]);
  const data=p.readProgress(rows);
  assert.deepEqual(data.inventory.away,[2,45,3,18.25]);
  assert.equal(data.inventory.floorProgress,37);
  assert.equal(data.itemMeter,null);
  rows.push(['chests','chestsEarnedThisRun',628],['chests','chestDamageDoneTally',1e32]);
  const chestData=p.readProgress(rows);
  assert.equal(chestData.itemMeter,1e32);
  assert.equal(chestData.itemEarned,628);
  assert.equal(data.inventory.unlockedFloor,42);
  assert.equal(data.counts[7],1);
  assert.equal(data.counts.reduce((x,y)=>x+y),1);
  assert.equal(data.inventory.Neopolium,900);
  assert.equal(data.inventory.ores.Neopolium,500);
  assert.equal(data.inventory.stars[0],47);
  assert.equal(data.inventory.stars[1],null);
  assert.equal(data.inventory.gems,200);
  assert.equal(data.upgrades,4);
});

test('Gem plan combines upgrades, one-time unlocks and reserve without reusing the balance',()=>{
  const s={worlds_unlocked:2,gem_upgrade_cap_increase:7,gem_upgrades_array:[17,12,12,9,3,9]};
  const qty=[0,2,0,0,0,0],status=['unknown','plan','missing','owned'];
  const plan=balance=>p.gemPlan(s,balance,200,qty,status);
  assert.deepEqual(p.gemUnlocks.map(r=>r[1]),[250,500,750,1000]);
  const a=plan(1000);
  assert.equal(a.upgradeCost,450);
  assert.equal(a.unlockCost,500);
  assert.equal(a.total,950);
  assert.equal(a.shortage,150);
  assert.equal(a.balanceAfter,50);
  assert.equal(a.remaining,0);
  assert.equal(a.rows[1].after,5);
  assert.equal(a.rows[1].extra,0);
  assert.equal(plan(1150).shortage,0);
  assert.equal(plan(1375).rows[1].extra,1);
  assert.equal(plan(100000).rows[1].extra,12);
  assert.equal(plan(0).shortage,1150);
  assert.equal(plan(0).all,3150);
});
test('Gem plan validates export, ownership, display order and available levels',()=>{
  const s={worlds_unlocked:1,gem_upgrade_cap_increase:0,gem_upgrades_array:Array(6).fill(0)};
  const qty=[1,2,1,2,1,1],status=Array(4).fill('plan');
  const plan=(stats,q=qty,u=status)=>p.gemPlan(stats,10000,0,q,u);
  assert.equal(plan(s).total,2500+200+450+250+600+650+850);
  assert.deepEqual(plan(s).rows.map(r=>r.after),qty);
  assert.match(plan(s,[0,0,0,3,0,0]).error,/Chest meter/);
  assert.ok(plan({},qty).error);
  assert.ok(plan({...s,gem_upgrades_array:[0,1]}).error);
  assert.ok(plan(s,[.5,0,0,0,0,0]).error);
  assert.ok(plan(s,qty,['plan']).error);
  assert.ok(plan(s,qty,['plan','unknown','missing','bad']).error);
});

const artifactStats={obelisk_level:26,artifact_cap_increase:0,artifact_tier4_cap_increase:0};
test('Artifact summon prices double by owned type, independent of upgrades',()=>{
  const levels=Array(25).fill(0);
  const initial=p.artifactPlan(artifactStats,levels,0,0);
  assert.deepEqual(initial.tiers.map(t=>t.rows.length),[10,5,5,5]);
  assert.deepEqual(initial.tiers.map(t=>t.next),[10,2000,150000,7500000]);
  assert.deepEqual(initial.tiers.map(t=>t.summons),[10230,62000,4650000,232500000]);
  levels[0]=2;levels[5]=1;levels[10]=3;
  const plan=p.artifactPlan(artifactStats,levels,42,10);
  assert.deepEqual(plan.tiers.map(t=>t.next),[40,4000,150000,7500000]);
  assert.equal(plan.steps[0].cost,33);
  assert.equal(plan.tiers[0].rows[0].affordable,0);
  assert.equal(plan.total,initial.total-30-25-2000-300-390);
  assert.equal(plan.shortage,plan.total-32);
  assert.equal(p.artifactPlan({...artifactStats,obelisk_level:25},levels,42,10).steps[0].cost,32);
});
test('Artifact level limits, tier four bonus and next cap projections agree',()=>{
  const levels=[28,8,23,13,13,8,13,13,28,13,...Array(3).fill([28,28,13,13,13]).flat()];
  const stats={...artifactStats,artifact_cap_increase:3};
  const max=p.artifactPlan(stats,levels,0,0);
  assert.equal(max.total,0);
  assert.equal(max.steps.length,0);
  assert.equal(p.artifactPlan({...stats,artifact_cap_increase:4},levels,0,0).total,max.raise);
  const fourth=p.artifactPlan({...stats,artifact_tier4_cap_increase:1},levels,0,0);
  assert.equal(fourth.total,max.tiers[3].raise);
  assert.equal(fourth.steps.length,5);
  assert.equal(fourth.tiers[3].rows[2].next,Math.round(7500000*1.35**12));
  assert.ok(p.artifactPlan(artifactStats,levels,0,0).error);
});
test('Incomplete artifact levels never imply an empty tier',()=>{
  const levels=Array(25).fill(-1);
  levels[0]=1;
  const partial=p.artifactPlan(artifactStats,levels,58,0);
  assert.equal(partial.tiers[0].rows[0].affordable,2);
  assert.equal(partial.tiers[0].next,null);
  assert.equal(partial.total,null);
  assert.equal(partial.shortage,null);
  assert.ok(p.artifactPlan({},levels,0,0).error);
  assert.ok(p.artifactPlan(artifactStats,levels.slice(1),0,0).error);
  assert.ok(p.artifactPlan(artifactStats,levels,0,-1).error);
});

const {descent}=require('../web/static/js/game-models');
const floorStats={current_floor:36,worlds_unlocked:4,obelisk_level:40,floor_clear_requirement_multi:1};
test('Floor progression changes tier at the source floor and stops at each world cap',()=>{
  const plan=descent(floorStats,0,0,0,1000,1,0);
  assert.equal(plan.start,36);
  assert.equal(plan.steps.length,96);
  for(const [floor,base] of [[42,5],[43,15],[72,15],[73,35],[102,35],[103,105]]){
    assert.equal(plan.steps.find(s=>s.floor===floor).required,floor*base);
  }
  for(const world of [1,2,3,4]){
    const cap=[0,42,72,102,132][world];
    const p=descent({...floorStats,worlds_unlocked:world},cap,132,0,0,0,0);
    assert.equal(p.goal,cap);
    assert.equal(p.total,0);
    assert.equal(p.seconds,0);
    assert.equal(p.blocked,world<4);
  }
});
test('Floor clears round per unlock, support tutorial and credit only the first step',()=>{
  const s={...floorStats,floor_clear_requirement_multi:.5,obelisk_level:25};
  assert.equal(descent(s,41,42,0,1,1,0).total,102);
  assert.equal(descent({...s,obelisk_level:26},41,42,0,1,1,0).total,103);
  assert.equal(descent(floorStats,43,44,0,1,1,1).total,129);
  const a=descent(floorStats,42,44,10,200,1,0);
  assert.deepEqual(a.steps.map(r=>r.left),[200,645]);
  assert.equal(a.reached,43);
  assert.equal(a.steps[0].seconds,3600);
  assert.equal(a.needed,845);
  assert.equal(descent(floorStats,42,44,215,200,1,0).total,645);
});
test('Floor progress rejects incompatible inputs and reports stalled goals',()=>{
  assert.equal(descent(floorStats,36,37,0,0,1,0).seconds,Infinity);
  assert.equal(descent(floorStats,36,37,0,1,0,0).needed,Infinity);
  for(const args of [[37,36,0],[0,133,0],[0,37,-1],[0,37,.1],[.5,37,0]]){
    assert.equal(descent(floorStats,...args,1,1,0),null);
  }
  assert.equal(descent({...floorStats,worlds_unlocked:1},43,44,0,1,1,0),null);
  assert.equal(descent({...floorStats,floor_clear_requirement_multi:null},0,0,0,1,1,0),null);
});

const chestStats={chest_meter_multi:10,chest_double_chance:50};
test('Measured gain reaches both chest meters without applying the multiplier twice',()=>{
  assert.equal(p.itemRequirement(0),200);
  assert.equal(p.itemRequirement(1),820);
  assert.equal(p.relicRequirement(0),1000);
  const a=p.chestMeters(chestStats,0,20,0,0,1000,1,0,0,2);
  assert.equal(a.item.fills,2);
  assert.equal(a.item.expected,3);
  assert.equal(a.item.atGoal,3600);
  assert.equal(a.relic.fills,1);
  assert.equal(a.relic.firstSeconds,3600);
  assert.equal(a.item.balance,0);
  assert.equal(a.relic.balance,0);
});
test('Large hits reset each meter independently, discard excess and advance once per fill',()=>{
  const a=p.chestMeters(chestStats,0,0,0,0,999,1,60,2,2);
  assert.equal(a.perHit,600);
  assert.equal(a.item.fills,1);
  assert.equal(a.item.waste,400);
  assert.equal(a.item.balance,600);
  assert.equal(a.item.atGoal,5400);
  assert.equal(a.relic.fills,1);
  assert.equal(a.relic.waste,200);
  assert.equal(a.relic.balance,0);
  const b=p.chestMeters({...chestStats,chest_double_chance:100},0,0,0,0,0,1,1e10,1,1);
  assert.equal(b.item.fills,1);
  assert.equal(b.relic.expected,2);
});
test('Meter forecast handles idle, ready, high-level and invalid scenarios',()=>{
  const ready=p.chestMeters(chestStats,0,200,0,0,0,1,0,0,1);
  assert.equal(ready.item.atGoal,0);
  assert.equal(ready.relic.atGoal,Infinity);
  assert.equal(p.chestMeters(chestStats,6000,0,6000,0,1,1,0,0,6000).item.atGoal,null);
  assert.equal(p.chestMeters(chestStats,0,0,0,0,1,1,0,0,0),null);
  assert.equal(p.chestMeters(chestStats,.5,0,0,0,1,1,0,0,5),null);
  assert.equal(p.chestMeters({},0,0,0,0,1,1,0,0,5),null);
});

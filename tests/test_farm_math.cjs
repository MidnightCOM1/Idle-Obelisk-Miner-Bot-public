const test = require('node:test');
const assert = require('node:assert/strict');
const Farm = require('../web/static/js/farm-math.js');
const stats = {game_speed_multi:2,freebie_cooldown_seconds:360,freebie_bank_cap:35,
  freebie_gems_bonus:11,stonks_chance:1,stonks_multi:1.2,lootbug_spawn_rate:1};

test('jackpot adds rolls without duplicating Stonks attempts',()=>{
  const r=Farm.reward({...stats,freebie_5x_chance:100},1);
  assert.equal(r.rolls,100);
  assert.equal(r.claims,20);
  assert.equal(r.bonus,48);
  assert.equal(r.gems,1148);
  assert.equal(r.items,104.8);
  assert.equal(r.hitProbability,1-.99**20);
  assert.equal(r.looted,6);
});
test('refresh repeats claims and the unattended bank caps incoming packs',()=>{
  const r=Farm.reward({...stats,freebie_refresh_chance:50},2,5,false);
  assert.equal(r.claims,70);
  assert.equal(r.fill,5400);
  assert.equal(r.used,35);
  assert.equal(r.hitProbability,1-(.495/.505)**35);
});
test('nested Super and Ultra require a first hit',()=>{
  const s={...stats,super_stonks_chance:100,super_stonks_multi:2,ultra_stonks_chance:100,ultra_stonks_multi:25};
  assert.equal(Farm.reward(s,1).bonus,2400);
  assert.equal(Farm.reward({...s,stonks_chance:0},1).bonus,0);
});
test('offline caps and crafting factors',()=>{
  assert.equal(Farm.offline(40,false).h,12);
  assert.equal(Farm.offline(40,true).h,24);
  assert.equal(Farm.craft({bar_output_multi:2,double_craft_chance:50,craft_5x_chance:100}),15);
});
test('training respects disabled forks, caps, budget and rounding',()=>{
  const node={enabled:true,level:0,max:2,base:3,growth:1.5};
  const r=Farm.train([node,{...node,enabled:false,base:1}],20);
  assert.equal(r.count,2);
  assert.equal(r.left,12);
  assert.equal(node.level,0);
});
test('archaeology spends only available points',()=>{
  for(const n of [0,42,175]){
    const a=Farm.dig(n,25,10,5,'xp');
    assert.equal(a.str+a.agi+a.per+a.int+a.luck,n);
    assert.ok(a.chance>=0 && a.chance<=1);
  }
});

test('offline star placement and item skill',()=>{
  assert.equal(Farm.offline(10,false,false,false,0).stars,0);
  assert.equal(Farm.offline(10,false,false,false,3).stars,5.1);
  assert.equal(Farm.offline(10,false,true,true).stars,8.5);
  assert.equal(Farm.offline(10,false,true,true).items,6);
});

const awayStats={...stats,game_speed_multi:1,freebie_bank_cap:3,lootbug_bank_cap:2};
test('offline packs grant whole periods before applying a partial countdown',()=>{
  const plan=seconds=>Farm.away(awayStats,seconds/3600,1,100,0,0,1,false);
  assert.equal(plan(100).pack.added,0);
  assert.equal(plan(100).pack.left,0);
  assert.equal(plan(360).pack.left,100);
  assert.equal(plan(400).pack.left,60);
  assert.equal(plan(720).pack.total,3);
  assert.equal(plan(720).pack.left,360);
  assert.equal(plan(720).pack.full,720);
  assert.equal(plan(1079).pack.lost,0);
  assert.equal(plan(1080).pack.lost,1);
  assert.equal(plan(1080).pack.firstLoss,1080);
});
test('offline Lootbugs preserve the old counter but release only a full interval directly',()=>{
  const plan=(seconds,visible=0,bugs=0)=>Farm.away(awayStats,seconds/3600,0,-1,bugs,300,visible,false).bug;
  assert.equal(plan(899).added,0);
  assert.equal(plan(900).added,1);
  assert.equal(plan(900).direct,0);
  assert.equal(plan(1200).direct,1);
  assert.equal(plan(1200).added,0);
  assert.equal(plan(1200).counter,300);
  assert.equal(plan(1200,1).added,1);
  assert.equal(plan(2100,1).total,2);
  assert.equal(plan(3300,1).lost,1);
  assert.equal(plan(3300).lost,0);
  assert.equal(plan(3300).full,3300);
  assert.equal(plan(4500).firstLoss,4500);
  assert.equal(plan(4500).lost,1);
  assert.equal(plan(900,0,2).earlyLoss,900);
  assert.equal(plan(900,0,2).lost,1);
  assert.equal(plan(1200,0,2).lost,0);
});
test('offline banks cap real time before applying speed and separate timer factors',()=>{
  const s={...awayStats,game_speed_multi:2,lootbug_spawn_rate:1.5};
  const r=Farm.away(s,30,0,-1,0,0,1,false,2);
  assert.equal(r.credited,43200);
  assert.equal(r.pack.earned,480);
  assert.equal(r.bug.events,108);
  assert.equal(Farm.away(s,30,0,-1,0,0,1,true).bug.events,216);
  for(const args of [[4,-1,0,0,1],[0,361,0,0,1],[0,-1,3,0,1],[0,-1,0,800,1],[0,-1,0,0,2]]){
    assert.equal(Farm.away(s,1,...args,false),null);
  }
});

test('Stonks dry streaks and first-hit thresholds use consumed packs',()=>{
  const [base,superTier,ultra]=Farm.stonksOdds({...stats,freebie_refresh_chance:0,super_stonks_chance:10,ultra_stonks_chance:5},35);
  assert.ok(Math.abs(base.none-.99**35)<1e-14);
  assert.ok(Math.abs(base.one-35*.01*.99**34)<1e-14);
  assert.equal(base.median,69);
  assert.equal(base.high,230);
  assert.equal(superTier.chance,.001);
  assert.equal(ultra.chance,.00005);
  for(const row of [base,superTier,ultra]){
    assert.ok(Math.abs(row.none+row.one+row.multiple-1)<1e-14);
    for(const [goal,n] of [[.5,row.median],[.9,row.high]]){
      assert.ok(1-(1-row.chance)**n>=goal);
      assert.ok(1-(1-row.chance)**(n-1)<goal);
    }
  }
});
test('refresh allows multiple Stonks on one consumed pack',()=>{
  const s={...stats,stonks_chance:100,freebie_refresh_chance:50};
  const [hit,locked]=Farm.stonksOdds(s,1);
  assert.deepEqual([hit.none,hit.one,hit.multiple,hit.median,hit.high],[0,.5,.5,1,1]);
  assert.equal(locked.high,null);
  assert.equal(Farm.stonksOdds(s,0)[0].none,1);
  assert.equal(Farm.stonksOdds(s,0)[0].any,0);
  assert.equal(Farm.stonksOdds(s,1.5),null);
  assert.equal(Farm.stonksOdds({...s,freebie_refresh_chance:100},1),null);
  const mixed={...stats,freebie_refresh_chance:5};
  assert.ok(Math.abs(Farm.stonksOdds(mixed,20)[0].any-Farm.reward(mixed,1).hitProbability)<1e-13);
});

test('a measured first countdown shifts whole arrivals, bank overflow and hit deadlines',()=>{
  const plan=(seconds,bank=0,collect=true)=>Farm.reward(stats,seconds/3600,bank,collect,30);
  assert.equal(plan(29).incoming,0);
  assert.equal(plan(30).incoming,1);
  assert.equal(plan(209).incoming,1);
  assert.equal(plan(210).incoming,2);
  assert.equal(plan(210,34,false).used,35);
  assert.equal(plan(210,34,true).used,36);
  assert.equal(plan(0,35).fill,0);
  assert.equal(plan(0,34).fill,30);
  assert.equal(plan(0,33).fill,210);
  assert.equal(plan(0).timeFor(3),390);
  assert.equal(plan(0).timeFor(-1),0);
  assert.equal(Farm.reward(stats,.125).incoming,2.5);
  assert.equal(Farm.reward(stats,0,0,true,0).incoming,1);
});

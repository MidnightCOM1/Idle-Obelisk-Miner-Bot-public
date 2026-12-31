const test=require('node:test');
const assert=require('node:assert/strict');
const {founderPlan,founderLoot}=require('../web/static/js/game-models.js');
const stats={worlds_unlocked:2,obelisk_level:40,black_hole_level:0,vein_researched_array:8,
  workshop_array:Array(7).fill(1),stars_regular_upgrades_array:[1],fishing_tick_speed:3540};
const one=founderPlan(960,0,0,1);
const match=(rows,label)=>rows.find(x=>x.name===label);
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-10);
test('One regular drop, world two, with bonus checks',()=>{
  const {base,rare,gems,relics}=founderLoot(stats,one,26,1,100);
  near(gems,20+900/100+5000/69300);
  near(relics,2+260/500+500/69300);
  near(rare[0].chance,1/69300);
  assert.equal(match(base,'Cherry charges').total,400);
  assert.equal(match(base,'Archaeology ticks').total,128);
  assert.equal(match(base,'Fishing ticks').gold,25);
  assert.equal(match(base,'3× XP (min)').total,10);
  assert.equal(match(base,'Auto-catch (min)'),undefined);
  assert.equal(match(rare,'Frogspawn'),undefined);
  assert.equal(match(rare,'Sushi').amount,100);
});
test('Golden multiplier precedes minimum and rounding, skips bonus rolls',()=>{
  const plan=founderPlan(40000,0,0,.6);
  const {base,rare}=founderLoot({...stats,worlds_unlocked:1,obelisk_level:4},plan,0,0,99);
  const cherry=match(base,'Cherry charges');
  assert.equal(cherry.normal,50);
  assert.equal(cherry.gold,100);
  near(cherry.total,57*plan.mean);
  near(match(rare,'Gems').total,90*plan.mean/100);
  near(match(rare,'Gems').chance,1-plan.rolls.reduce((sum,[k,p])=>sum+p*.99**k,0));
  assert.equal(match(base,'Auto-catch (min)').normal,8);
  assert.equal(match(base,'Fishing ticks'),undefined);
  assert.equal(match(rare,'Sushi'),undefined);
  assert.equal(match(base,'Fuel'),undefined);
  assert.equal(match(base,'Archaeology ticks'),undefined);
});
test('Late world and Obelisk gates',()=>{
  const s={...stats,worlds_unlocked:4,obelisk_level:70,black_hole_level:1};
  const {rare}=founderLoot(s,one,0,0,0);
  assert.equal(match(rare,'Gems').amount,750*25*3);
  assert.equal(match(rare,'Relic chests').amount,220*25);
  assert.equal(match(rare,'Frogspawn').amount,5);
  assert.equal(match(rare,'Frogurt').amount,10);
  assert.equal(founderLoot({},one,0,0,0),null);
  assert.equal(founderLoot(s,one,1.5,0,0),null);
  assert.equal(founderLoot(s,one,0,2,0),null);
  assert.equal(founderLoot(s,founderPlan(960,0,0,.5),0,1,0).gems,0);
});

'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../web/static/js/training');
const normal=Array(15).fill(0);
const corrupted=Array(9).fill(0);
test('Wave rewards cover all normal and corrupted milestones with six named slots',()=>{
  for(const [t,waves] of [[0,[5,10,15,20,25,30,35,40,45,50,60,70,80,90,100]],
    [1,[50,75,100,150,200,250,300,400,500]]]){
    const plan=E.project(t,4,0,500,t?corrupted:normal);
    assert.deepEqual(plan.rows.map(r=>r.wave),waves);
    for(const row of plan.rows){
      assert.deepEqual(row.slots.map(r=>r.world),[1,1,1,2,3,4]);
      for(const slot of row.slots)assert.ok(slot.name&&slot.amount>0&&slot.state==='future');
    }
    assert.equal(plan.totals.locked.size,0);
    assert.equal(plan.totals.future.get('Gems'),t?3700:1350);
  }
});
test('World, wave and individual claim progress partition the reward slots',()=>{
  const counts=normal.slice();
  counts[0]=2;
  const p=E.project(0,2,5,10,counts);
  assert.equal(p.available,4);
  assert.equal(p.next,10);
  assert.deepEqual([...p.totals.ready],[['Relic Chests',25],['Charge Magnet',30]]);
  assert.equal(p.totals.future.get('Fuel'),10);
  assert.equal(p.totals.locked.get('Sushi'),10);
  assert.equal(p.rows[2].slots[0].state,'later');
  assert.equal(E.project(0,2,100,100,normal.map(()=>4)).totals.ready.size,0);
  assert.equal(E.project(1,3,500,500,corrupted).next,null);
  assert.equal(E.project(1,3,500,500,corrupted).totals.locked.get('Cosmic Candy'),13);
});
test('Event counters require a matching wave and invalid scenarios are rejected',()=>{
  const c=E.counters({'waveRewardsClaimed[0]':3,'corruptedRewardsClaimed[0]':4,
    'corruptedRewardsWaves[0]':50,'corruptedRewardsClaimed[1]':5,'corruptedRewardsWaves[1]':90});
  assert.equal(c[0][0],3);
  assert.equal(c[0][1],null);
  assert.equal(c[1][0],4);
  assert.equal(c[1][1],null);
  assert.equal(E.project(0,1,30,10,normal),null);
  assert.equal(E.project(0,0,0,10,normal),null);
  assert.equal(E.project(0,1,0,10,corrupted),null);
  assert.equal(E.project(0,1,0,10,normal.map(()=>7)),null);
});

const {gate,price,training}=E.EventTraining;
const farm=require('../web/static/js/farm-math');
test('Training requires the wave and any one qualifying parent, keeping forks exclusive',()=>{
  const levels=Array(39).fill(0);
  const check=(i,wave=30,corrupt=false,selected=[])=>gate(i,levels,wave,corrupt,selected).unmet;
  assert.equal(training.length,39);
  assert.deepEqual(check(0),[]);
  assert.deepEqual(check(1),['Vitality 1']);
  levels[0]=1;
  assert.deepEqual(check(1),[]);
  levels[1]=3;
  assert.deepEqual(check(4),[]);
  assert.deepEqual(check(3),['Strength 5']);
  levels[11]=9;
  assert.deepEqual(check(15),["Footwork 10 or Miner's Grit 10"]);
  levels[12]=10;
  assert.deepEqual(check(15,12),['Wave 13']);
  assert.deepEqual(check(15),[]);
  assert.deepEqual(check(15,30,false,{16:true}),['Exclusive with Golden Touch']);
  levels[16]=1;
  assert.deepEqual(check(15),['Exclusive with Golden Touch']);
  assert.deepEqual(check(19),[]);
  levels[31]=5;
  assert.deepEqual(check(35),['Corrupted mode']);
  assert.deepEqual(check(35,30,true),[]);
});
test('Corrupted Vitality, rounding at the Obelisk boundary and shared coin budget',()=>{
  const levels=Array(39).fill(90);
  assert.equal(gate(0,levels,735,true,[]).max,99);
  assert.equal(gate(0,levels,735,false,[]).max,30);
  const row={base:25,growth:1.3,enabled:true,level:1,max:2};
  assert.equal(price(row,1,25),32);
  assert.equal(price(row,1,26),33);
  assert.equal(farm.train([row],32,(r,l)=>price(r,l,25)).count,1);
  assert.equal(farm.train([row],32,(r,l)=>price(r,l,26)).count,0);
});

test('Training stacks all 55 contributions, including penalties and separate gold factors',()=>{
  const {effects,bonuses}=E.EventTraining;
  assert.equal(effects.length,39);
  assert.equal(effects.reduce((n,row)=>n+Object.keys(row).length,0),55);
  const levels=Array(39).fill(0),buys=levels.slice();
  levels[0]=2;levels[2]=5;levels[4]=10;levels[16]=1;levels[29]=2;
  buys[19]=3;buys[20]=2;buys[25]=5;buys[32]=10;buys[33]=4;
  const {before,after}=bonuses(levels,buys,true);
  assert.equal(before.hpMax,8);
  assert.equal(after.hpMax,17);
  assert.equal(after.enemyAttack,-10);
  assert.equal(after.enemyCritMult,-.04);
  assert.equal(after.attackDelay,-.25);
  assert.equal(after.spawnDelay,-.4);
  assert.equal(before.goldFactor,1.3*1.2);
  assert.equal(after.goldFactor,1.4*1.3*1.2);
});
test('Invalid levels and exclusive training paths suppress misleading totals',()=>{
  const {bonuses}=E.EventTraining;
  const levels=Array(39).fill(0),buys=levels.slice();
  assert.equal(bonuses(levels,buys,false).before.goldFactor,1);
  for(const n of [NaN,-1,.1,31]){
    levels[0]=n;
    assert.equal(bonuses(levels,buys,false),null);
  }
  levels[0]=1;buys[35]=1;
  assert.equal(bonuses(levels,buys,false),null);
  levels[15]=1;buys[16]=1;
  assert.equal(bonuses(levels,buys,true),null);
});

const B=E.EventBars;
function barPlan(corrupt,stocks,levels,selected){
  const owned=Object.fromEntries(B.catalog(corrupt).map(r=>[r.key,0]));
  return B.project(corrupt,stocks,{...owned,...levels},new Set(selected),40,farm.train);
}
test('Event refinery separates six budgets and switches caps, costs and effects by mode',()=>{
  assert.equal(B.catalog(false).length,27);
  assert.equal(new Set(B.catalog(true).map(r=>r.key)).size,39);
  const keys=['tap_damage','player_attack','boon_offering','holly_pick'];
  const normal=barPlan(false,[5,1,0,0,25],{},keys);
  assert.deepEqual(normal.groups.map(g=>g.count),[2,0,0,0,2]);
  assert.equal(normal.groups[1].left,1);
  assert.equal(normal.groups[4].toMax,100);
  assert.equal(normal.groups[4].shortfall,75);
  assert.equal(normal.after.tapDamage,2);
  const corrupt=barPlan(true,[5,1,0,0,25,4],{},keys);
  assert.deepEqual(corrupt.groups.map(g=>g.count),[2,0,0,0,1,1]);
  assert.equal(corrupt.after.tapDamage,8);
  assert.equal(corrupt.groups[4].toMax,475);
  assert.equal(barPlan(false,[0,0,0,0,0],{stone_edge:20},[]),null);
  assert.equal(barPlan(true,[0,0,0,0,0,0],{stone_edge:20},[]).before.attack,20);
});
test('Linear steps, selected costs and shared training stats use the right channels',()=>{
  const result=barPlan(true,[0,0,0,0,350,0],{gem_vigor:1,gem_fortune:1,gilded_purse:2,
    candy_cane_divining:2,stale_gingerbread:3},['gem_vigor','gem_fortune']);
  const gem=result.groups[4];
  assert.equal(gem.left,0);
  assert.equal(gem.count,2);
  assert.deepEqual(gem.picks.slice(-2).map(p=>p.next),[150,200]);
  assert.equal(result.after.hpMaxMult,20);
  assert.equal(result.after.enemyAttack,-3);
  assert.equal(result.after.spawnDelay,-.8);
  const current=Array(39).fill(0),planned=current.slice();
  current[4]=5;current[16]=1;planned[32]=2;
  const stats=E.EventTraining.bonuses(current,planned,true,result);
  assert.equal(stats.before.goldFactor,1.55*1.05*1.2);
  assert.equal(stats.after.goldFactor,1.55*1.16*1.2);
});
test('Refinery input errors suppress the estimate and maxed levels cost nothing',()=>{
  for(const n of [NaN,-1,.3,Infinity]){
    assert.equal(barPlan(false,[n,0,0,0,0],{},[]),null);
    assert.equal(barPlan(false,[0,0,0,0,0],{tap_damage:n},[]),null);
  }
  const {groups}=barPlan(false,[10,0,0,0,0],{tap_damage:10},['tap_damage']);
  assert.equal(groups[0].toMax,0);
  assert.equal(groups[0].picks[0].next,null);
  assert.equal(groups[0].left,10);
});

const X=E.EventExtras,S=E.EventSnow;
const freshExtras=()=>Object.fromEntries(X.entries.map(([k])=>[k,0]));
test('All 20 Boons, Overflow, Corrupted auto chance and event pets stack independently',()=>{
  const counts=Object.fromEntries(X.entries.map(([k,,max])=>[k,k==='boonsOverflow'?3:max]));
  const full=X.project(counts,40,true),normal=X.project(counts,40,false);
  assert.equal(full.picks,72);
  assert.equal(full.remaining,0);
  assert.equal(full.changes.attack-normal.changes.attack,6);
  assert.equal(full.changes.hpMax-normal.changes.hpMax,15);
  assert.equal(full.changes.autoChance-normal.changes.autoChance,20);
  assert.equal(full.changes.enemyArmor,-6);
  assert.equal(full.changes.enemyAttack,-3);
  assert.equal(full.changes.goldGain,175);
  assert.equal(full.changes.goldenChance,10);
  assert.equal(full.pets[0].odds,null);
  counts['boonsPicked.kings_ransom']=2;
  assert.equal(X.project(counts,40,true),null);
});
test('Pet rolls start at level one and stop at 20',()=>{
  const values=freshExtras();
  assert.equal(X.project(values,40,false).pets[0].odds,null);
  values['pets.levels.jingle_bug']=1;
  values['pets.levels.coal_sprite']=2;
  const {pets}=X.project(values,40,false);
  assert.equal(pets[0].odds,400);
  assert.equal(pets[1].odds,130);
  values['pets.levels.coal_sprite']=19;
  const last=X.project(values,40,true).pets[1];
  assert.equal(last.expected,last.odds);
  assert.equal(last.odds,Math.round(100*1.3**18));
});
function snowPlan(corrupt,budget,levels,selected){
  const owned=Object.fromEntries(S.catalog(corrupt).map(r=>[r.key,0]));
  return S.project(corrupt,budget,{...owned,...levels},new Set(selected),40,farm.train);
}
test('Snowfall prices include all five special Auto Catch levels before geometric pricing',()=>{
  const snow=snowPlan(false,65,{},['auto_catch']);
  assert.equal(snow.count,5);
  assert.equal(snow.left,0);
  assert.equal(snow.picks.length,12);
  const next=snowPlan(true,53,{auto_catch:5},['auto_catch']);
  assert.equal(next.picks.length,16);
  assert.equal(next.picks[2].next,54);
  assert.equal(next.count,0);
  assert.equal(snowPlan(false,1,{icy_pick:11},[]),null);
  assert.equal(snowPlan(true,-1,{},[]),null);
});
test('Snowfall, refinery, Boons and training combine matching stats before gold factors',()=>{
  const snow=snowPlan(true,6000,{icy_pick:20,snow_coat:23},['frost_fortune']);
  const extras=X.project({...freshExtras(),'boonsPicked.kings_ransom':1},40,true);
  const bars=barPlan(true,[0,0,0,0,0,0],{gem_fortune:1},[]);
  const levels=Array(39).fill(0),buy=levels.slice();
  levels[4]=5;levels[16]=1;buy[32]=2;
  const data=E.EventTraining.bonuses(levels,buy,true,bars,extras,snow);
  assert.equal(data.before.hpMax,138);
  assert.equal(data.after.tapDamage,20);
  assert.equal(data.before.goldFactor,1.15*1.05*1.2*1.2);
  assert.ok(Math.abs(data.after.goldFactor-1.15*1.14*1.2*1.2)<1e-12);
});

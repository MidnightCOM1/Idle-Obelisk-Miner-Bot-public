'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const c=require('../web/static/js/catalog');
const {materials}=require('../web/static/js/progression');

test('skill paths pay only for missing ancestors and round each level from base',()=>{
  const levels=Array(70).fill(0);
  assert.equal(c.skills.length,70);
  assert.equal(c.skills.reduce((a,r)=>a+r[4],0),98);
  assert.equal(c.skills.reduce((a,r,i)=>a+c.skillPlan(levels,i).remaining,0),233625);
  assert.equal(c.skillPlan(levels,1).total,2);
  levels[0]=1;
  assert.equal(c.skillPlan(levels,1).total,1);
  const i=c.skills.findIndex(r=>r[1]===50&&r[4]===3);
  levels[i]=1;
  assert.equal(c.skillPlan(levels,i).remaining,63+78);
  levels[i]=3;
  assert.equal(c.skillPlan(levels,i).total,0);
});
test('workshop distinguishes unlocks from repeatable upgrades and checks gates',()=>{
  const s={workshop_array:Array(37).fill(0),obelisk_level:6,worlds_unlocked:1,bomb_workshop_cap_increase:5};
  assert.equal(c.workshop.length,37);
  for(const row of c.workshop)for(const [bar] of row.bars)assert.ok(materials[bar]);
  assert.equal(c.workshopPlan(s,c.workshop[0]).cap,1);
  assert.equal(c.workshopPlan(s,c.workshop[7]).cap,15);
  assert.deepEqual(c.workshopPlan(s,c.workshop[2]).missing,[c.workshop[0].name]);
  s.workshop_array[0]=1;
  assert.equal(c.workshopPlan(s,c.workshop[2]).missing.length,0);
  assert.equal(c.workshopPlan(s,c.workshop[0]).costs[0][1],0);
  s.obelisk_level=40;
  assert.equal(c.workshopPlan(s,c.workshop[7]).cap,25);
});
test('workshop sums rounded prices at each step',()=>{
  const s={workshop_array:[0],obelisk_level:10,worlds_unlocked:1,bomb_workshop_cap_increase:0};
  const r={...c.workshop[0],cap:2,bars:[[1,9999.5]],growth:1.26};
  assert.deepEqual(c.workshopPlan(s,r).costs,[[1,10000,23000]]);
});
test('challenge currencies stay separate',()=>{
  assert.equal(c.goals.length,100);
  assert.equal(c.challenges.length,52);
  for(const [code,total] of [['c',490],['ec',260],['dc',250]]){
    assert.equal(c.challengePlan(Array(52).fill(0),code).remaining,total);
    const done=c.challengePlan(c.challenges.map(r=>r[3]),code);
    assert.equal(done.invested,total);
    assert.equal(done.remaining,0);
  }
});
test('relic buff indices are a permutation independent of rarity order',()=>{
  assert.deepEqual(c.relics.map(r=>r[0]).sort((a,b)=>a-b),Array.from({length:31},(_,i)=>i));
  assert.equal(c.relics.find(r=>r[0]===2)[1],'Ore sell price');
  assert.equal(c.idols.length,37);
  assert.equal(c.idols[16][0],'Zeus');
});
test('Zeus raises only the four affected relic limits',()=>{
  const s={idols_array:Array(17).fill(0)};
  s.idols_array[16]=13;
  assert.equal(c.relicCap(s,24,50,49),50);
  assert.equal(c.relicCap(s,24,50,50),63);
  assert.equal(c.relicCap(s,21,500),500);
  assert.equal(c.relicCap({},24,50),50);
});

test('miner skin milestones separate current, planned and remaining effects',()=>{
  const plan=c.skinPlan(6,19,100);
  assert.equal(plan.rows.length,22);
  assert.equal(plan.gained.length,13);
  assert.equal(plan.next.count,7);
  assert.equal(plan.next.left,1);
  assert.match(plan.gained.at(-1).effect,/Gem Bomb/);
  assert.equal(plan.now.p,.0106);
  assert.equal(plan.then.p,.0107);
  assert.equal(plan.extra,.01);
  assert.ok(Math.abs(plan.then.any-(1-.9893**100))<1e-12);
  assert.equal(c.skinPlan(0,0,1).goal,1);
  assert.equal(c.skinPlan(1,7,10000).extra,6);
  assert.equal(c.skinPlan(7,22,10000).extra,0);
});
test('completed skin track and invalid requests',()=>{
  for(const owned of [22,23,26]){
    const plan=c.skinPlan(owned,0,0);
    assert.equal(plan.next,undefined);
    assert.equal(plan.goal,owned);
    assert.deepEqual(plan.gained,[]);
    assert.equal(plan.then.any,0);
  }
  for(const args of [[6,5,1],[0,.5,1],[-1,0,0],[1,1,NaN],[1,2,-1]])
    assert.equal(c.skinPlan(...args),null);
});

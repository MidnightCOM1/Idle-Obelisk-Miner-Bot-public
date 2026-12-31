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

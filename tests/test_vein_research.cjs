'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const research=require('../web/static/js/vein-research.js');
const {monuments}=require('../web/static/js/worlds.js');
const stats={vein_researched_array:8,vein_2x_spawn_array:8,worlds_unlocked:2,obelisk_level:41};
const plan=(s,target,doubled,world,stock={},reserve=0,legacy=0)=>
  research.plan(s,target,doubled,world,stock,reserve,legacy,monuments);
test('all research and double rows have two distinct bar costs and the right currency',()=>{
  assert.equal(research.rows.length,21);
  for(let i=0;i<21;i++){
    const unlock=research.costs(i,false),double=research.costs(i,true);
    assert.equal(unlock.world,i<6?1:i<11?2:i<16?3:4);
    if(i>0)assert.equal(unlock.amounts[0][0],'vein'+(i-1));
    assert.equal(double.amounts[0][0],'gems');
    for(const step of [unlock,double]){
      const ids=step.amounts.slice(-2).map(([k])=>Number(k.slice(3)));
      assert.ok(ids[0]>=0&&ids[1]===ids[0]+1&&ids[1]<86);
      assert.ok(step.amounts.every(([,value])=>value>0));
    }
  }
  assert.deepEqual(research.costs(0,false).amounts,[['bar3',75000],['bar4',75000]]);
  assert.deepEqual(research.costs(0,true).amounts,[['gems',100],['bar1',7500001],['bar2',7500001]]);
  assert.deepEqual(research.costs(20,false).amounts,[['vein19',3.55e18],['bar82',5.05e40],['bar83',3.05e40]]);
});
test('use stock once for the route from Beach to World 3',()=>{
  const result=plan(stats,0,0,3,{vein8:750000,vein9:100000,gems:8000},1000);
  assert.equal(result.goal,11);
  assert.equal(result.wins,1);
  assert.equal(result.steps.length,4);
  const items=Object.fromEntries(result.budget.map(r=>[r.key,r.missing]));
  assert.equal(items.vein7,16960);
  assert.equal(items.vein8,385000);
  assert.equal(items.vein9,1235000);
  assert.equal(items.vein10,750000);
  assert.equal(items.bar42,8550000000);
  assert.equal(items.gems,500);
});
test('double research includes prerequisite unlocks and respects world order',()=>{
  const locked=plan(stats,0,12,0);
  assert.equal(locked.locked,3);
  const route=plan(stats,0,12,3);
  assert.equal(route.locked,undefined);
  assert.equal(route.goal,12);
  assert.ok(route.steps.at(-3).build);
  assert.equal(route.steps.at(-2).i,11);
  assert.equal(route.steps.at(-1).double,true);
  assert.equal(route.budget.find(row=>row.key==='gems').cost,11400);
});
test('do not repeat completed levels, extrapolate beyond 21 or accept malformed counters',()=>{
  assert.equal(plan(stats,7,5,2).steps.length,0);
  assert.equal(plan(stats,22,0,0),null);
  assert.equal(plan({...stats,vein_2x_spawn_array:9},10,0,0),null);
  const start={...stats,worlds_unlocked:1,obelisk_level:17,vein_researched_array:0,vein_2x_spawn_array:0};
  assert.equal(plan(start,1,0,0).wins,2);
  assert.equal(plan(start,1,0,0,{},0,1).wins,0);
  const all=plan(start,21,21,4);
  assert.equal(all.steps.length,45);
  assert.deepEqual(all.steps.filter(step=>step.build).map(step=>step.world),[2,3,4]);
});

test('vein yield combines nested colors, independent gleaming and partial rounding',()=>{
  const {veinYield}=require('../web/static/js/resource-plans.js');
  const s={golden_vein_chance:50,rainbow_vein_chance:20,gleaming_vein_chance:50,
    golden_vein_multi:2,rainbow_vein_multi:3,gleaming_vein_multi:5,vein_income_multi:2};
  const r=veinYield(s,1,2);
  assert.equal(r.rainbow,.1);
  assert.ok(Math.abs(r.mean-(.5+.4*2+.1*6)*3*4)<1e-10);
  s.golden_vein_chance=0;
  s.gleaming_vein_chance=0;
  assert.equal(veinYield(s,1.123456,1).mean,2.2469);
});

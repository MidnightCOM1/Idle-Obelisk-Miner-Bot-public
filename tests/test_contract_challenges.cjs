const test=require('node:test');
const assert=require('node:assert/strict');
const {challenge}=require('../web/static/js/contracts.js');
const {goals}=require('../web/static/js/catalog.js');
const stats={regular_upgrades_array:Array(93).fill(0),contracts_array:[5],current_floor:1,
  contract_points_rewarded:10,contract_double_points_chance:50,contract_triple_points_chance:0,
  contract_5x_points_chance:0,contract_10x_points_chance:0};
const plan=(id,s=stats,highest=0,done=75,count=30)=>challenge(s,id,goals[id-1][1],done,count,highest);
test('contracts use the prestige counter once, ignoring overshoot',()=>{
  const p=plan(16);
  assert.equal(p.left,25);
  assert.equal(p.after,0);
  assert.equal(p.points,375);
  assert.equal(plan(16,stats,0,110).left,0);
  assert.equal(plan(16,stats,0,1.5),null);
  assert.equal(plan(16,stats,0,1,-1),null);
});
test('regular upgrades block 44 while contract upgrades are allowed',()=>{
  assert.equal(plan(44).after,95);
  assert.equal(plan(44,{...stats,regular_upgrades_array:[]}).gate,'unknown');
  const upgraded=plan(44,{...stats,regular_upgrades_array:[1,...Array(92).fill(0)]});
  assert.equal(upgraded.gate,'upgrades');
  assert.equal(upgraded.left,200);
});
test('highest floor gates Divine contracts independently of current floor',()=>{
  assert.equal(plan(76).gate,'unknown');
  assert.equal(plan(76,stats,2).gate,'open');
  for(const floor of [3,4])assert.equal(plan(76,stats,floor).gate,'ambiguous');
  assert.equal(plan(76,stats,5).left,888);
  assert.equal(plan(76,{...stats,current_floor:6}).gate,'floor');
});

'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const C=require('../web/static/js/contracts');
const S=require('../web/static/js/statues');
const M=require('../web/static/js/game-models');

test('contract prices account for callback branches, discount and prerequisite costs',()=>{
  assert.equal(C.upgrades.length,34);
  assert.equal(C.price(C.upgrades[0],3,.8118),2435);
  assert.equal(C.price(C.upgrades[0],7,1),14000);
  assert.equal(C.price(C.upgrades[10],8,1),17000);
  const s={contract_upgrade_cost_reduction:1,contracts_array:Array(34).fill(0),
    worlds_unlocked:1,obelisk_level:1,contract_cap_increase:0};
  assert.equal(C.plan(s,1).route,24);
  assert.deepEqual(C.plan(s,1).path,[1,2]);
  assert.ok(C.plan(s,33).gates.includes('World 4'));
  s.contracts_array[0]=1;
  assert.equal(C.plan(s,1).route,14);
  assert.equal(C.plan(s,0).total,0);
});
test('contract expectation counts the last roll, including any overshoot',()=>{
  const s={contract_points_rewarded:10,contract_double_points_chance:50,contract_triple_points_chance:0,
    contract_5x_points_chance:0,contract_10x_points_chance:0};
  assert.equal(C.rates(s).mean,15);
  assert.equal(C.expected(s,11),1.5);
  assert.equal(C.expected(s,9),1);
  assert.equal(C.expected(s,0),0);
  assert.equal(C.expected(s,1e15),null);
});
test('statue counts include each slot once and tier previews preserve export levels',()=>{
  const levels=[2,2,2,3,2,2,2,3,2];
  assert.deepEqual(S.count(levels),[9,9,2]);
  const r=S.compare(levels,0,4,0);
  assert.equal(r.rows[0].from,2);
  assert.equal(r.rows[0].to,4);
  assert.equal(levels[4],2);
  assert.equal(S.read({},0),null);
  for(let j=0;j<3;j++)for(let i=0;i<9;i++){
    for(let k=0;k<(j===2?2:3);k++)assert.ok(S.compare(Array(9).fill(k),j,i,1).rows.length);
  }
});
test('World 4 statue scaling changes other statues when building or gilding',()=>{
  const levels=[2,0,0,0,0,0,0,0,0];
  const r=S.compare(levels,2,1,20);
  assert.equal(r.rows.find(row=>row.label==='Damage').to,130);
  levels[1]=1;
  const gild=S.compare(levels,2,1,20);
  assert.equal(gild.rows.find(row=>row.label==='Prismatic floor').to,2);
  assert.equal(S.compare(levels,2,0,20).rows.find(row=>row.label==='Floor multiplier').from,23);
});
test('Massive requires Big, spawn rolls and Golden stack',()=>{
  const s={lootfrog_triple_spawn_chance:100,lootfrog_10x_spawn_chance:100,lootfrog_big_chance:0,
    lootfrog_massive_chance:100,lootfrog_massive_multi:3,lootfrog_big_multi:2,lootfrog_golden_chance:100,
    lootfrog_golden_multi:2,lootfrog_loot_multi:1};
  assert.deepEqual(M.lootfrogs(s,1),{total:30,golden:30,big:0,massive:0,loot:60});
  s.lootfrog_big_chance=50;
  assert.deepEqual(M.lootfrogs(s,1),{total:30,golden:30,big:15,massive:15,loot:210});
});
const T=require('../web/static/js/tackle');
test('fishing table prices every level in the correct species',()=>{
  assert.equal(T.regular.length,18);
  assert.equal(T.enhance.length,15);
  for(const row of T.regular){
    assert.ok(T.docks[row.dock]);
    for(let i=0;i<row.cap;i++)assert.ok(T.species[row.fishIds[i]]);
  }
  assert.deepEqual([...T.plan(T.regular[0],7,4).costs],[['Golden Trout',42],['Sandscale Carp',116],['Armored Roller',79]]);
  assert.equal(T.price(T.regular[0],50),Math.floor(10*1.23**50)*5);
  assert.equal(T.plan(T.regular[2],4,10).end,5);
  assert.equal(T.plan(T.regular[2],5,1).next,null);
  assert.equal(T.plan(T.enhance[0],255,2).costs.get('Gems'),199998);
});

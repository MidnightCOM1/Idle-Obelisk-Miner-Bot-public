'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const o=require('../web/static/js/obelisk.js');
const models=require('../web/static/js/game-models.js');

test('victories use all 75 claim bundles and combine like currencies',()=>{
  assert.equal(o.rewards.length,75);
  assert.deepEqual(o.claims(0,2),[['Gems',205],['Item Chests',15],['Relic Chests',15]]);
  assert.deepEqual(o.claims(74,75),[['Gems',8500000],['Gifts',75]]);
  assert.deepEqual(o.claims(75,75),[]);
  assert.equal(o.claims(0,75).length,33);
  for(const [name,count] of o.claims(0,75)){
    assert.doesNotMatch(name,/^Reward/);
    assert.ok(count>0);
  }
});
test('menu gates use victory count and only construction honors the legacy flag',()=>{
  assert.equal(o.menus(0,true).filter(g=>g.open).length,1);
  assert.equal(o.menus(18,false)[6].open,false);
  assert.equal(o.menus(19,false)[6].open,true);
  assert.equal(o.menus(70,false).filter(g=>g.open).length,11);
  assert.equal(o.unlocks[42],'World 3 Monument');
});
test('final victory uses damage for 74 defeats and stops at 75',()=>{
  const s={obelisk_level:74,obelisk_timer_add:1,obelisk_armor_reduction:.5,
    pickaxe_damage:1,pickaxe_attack_speed_per_second:1};
  for(const tier of ['','super_','ultra_','omega_']){
    s['pickaxe_'+tier+'crit_chance']=0;
    s['pickaxe_'+tier+'crit_damage']=1;
  }
  assert.deepEqual(o.roadmap(models,s,75),[{level:75,needed:models.requiredDamage(s,models.obelisk(s,74)),covered:false}]);
  assert.deepEqual(o.roadmap(models,{...s,obelisk_level:75},75),[]);
});
test('Black Hole boundaries and variance are per resource',()=>{
  assert.equal(o.effects.length,30);
  assert.deepEqual(o.cost(0,0,null),{low:212500000000,high:287500000000,rolled:null});
  assert.equal(o.cost(1,1,1).rolled,1900000000);
  assert.equal(o.cost(0,2,.92018).rolled,920180000);
  assert.equal(o.cost(0,1,1.16).rolled,null);
  assert.ok(o.cost(29,0,1).low>0);
  assert.equal(o.cost(30,0,1),null);
});

test('coverage excludes impossible crit outcomes and counts only whole hits',()=>{
  const s={obelisk_level:30,pickaxe_damage:12,pickaxe_attack_speed_per_second:1.9};
  for(const tier of ['','super_','ultra_','omega_']){
    s['pickaxe_'+tier+'crit_chance']=100;
    s['pickaxe_'+tier+'crit_damage']=2;
  }
  const boss={armor:2,hp:100,timer:1};
  s.pickaxe_super_crit_chance=50;
  s.pickaxe_ultra_crit_chance=0;
  assert.deepEqual(o.bounds(models,s,boss),{hits:1,min:.2,max:.4,mean:.3});
  s.pickaxe_ultra_crit_chance=100;
  assert.equal(o.bounds(models,s,boss).max,1.6);
  assert.equal(o.bounds(models,s,{...boss,armor:12}).max,0);
});

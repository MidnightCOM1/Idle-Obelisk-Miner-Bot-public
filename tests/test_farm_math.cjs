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
  assert.equal(r.gems,268);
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

const test=require('node:test');
const assert=require('node:assert/strict');
const m=require('../web/static/js/game-models.js');
test('higher critical tiers require earlier hits',()=>{
  const s={bomb_damage:100};
  for(const tier of ['','super_','ultra_','omega_']){
    s['bomb_'+tier+'crit_chance']=50;
    s['bomb_'+tier+'crit_damage']=2;
  }
  assert.equal(m.attack(s,'bomb').omega,1/16);
  assert.equal(m.attack(s,'bomb').hit,300);
  s.bomb_crit_chance=0;
  assert.equal(m.attack(s,'bomb').hit,100);
});
test('rainbow veins include the golden multiplier',()=>{
  const r=m.variants({golden_vein_chance:50,golden_vein_multi:5,rainbow_vein_chance:10,rainbow_vein_multi:20},'vein',100,['golden','rainbow']);
  assert.equal(r[1].count,5);
  assert.equal(r[1].average,7.75);
});
test('dock tick multiplication, multiple catches and cap',()=>{
  const s={fishing_tick_speed:3600,fishing_double_tick_chance:100,fishing_triple_tick_chance:0,fishing_5x_tick_chance:0};
  assert.equal(m.fish(s,300,5,342,100).catches,6.84);
  assert.equal(m.fish(s,300,5,1000,100).catchRate,9.99);
});
test('fuel consumption includes the save chance and duration',()=>{
  const s={coal_generation_seconds:60,coal_fuel_duration_multi:2,coal_fuel_save_chance:50};
  assert.deepEqual(m.fuel(s,3600,3,2,4,60),{cycles:60,produced:180,used:120,breakEven:2});
});
test('sticker caps and flat rewards',()=>{
  assert.equal(m.sticker(0,151).value,75);
  assert.equal(m.sticker(1,151).value,150);
  assert.equal(m.sticker(11,150).value,3);
});
test('net goals allow spending and completed goals',()=>{
  assert.equal(m.trend(150,100,2,200).eta,Infinity);
  assert.equal(m.trend(0,200,2,100).eta,0);
  assert.equal(m.trend(50,150,2,300).eta,3);
  assert.equal(m.chanceOf(2,50),.75);
  assert.equal(m.attempts(100,50),200);
});

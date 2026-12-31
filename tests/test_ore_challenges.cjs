const test=require('node:test');
const assert=require('node:assert/strict');
const m=require('../web/static/js/game-models.js');
const s={ore_income_multi:1,ores_per_screen:10,game_speed_multi:2,obelisk_level:30,
  multi_rock_chance:100,golden_floor_chance:0,rainbow_floor_chance:50,rainbow_floor_multi:2,
  galactic_floor_chance:50,galactic_floor_multi:2,prismatic_floor_chance:50,prismatic_floor_multi:2,
  golden_ore_chance:50,golden_ore_multi:2,rainbow_ore_chance:25,rainbow_ore_multi:3};
const portal={branches:[{p:1,m:1}]};
const plan=(id,changes={},share=50)=>m.oreObjective({...s,...changes},id,100,2,[10,1,1],share,portal);
test('ore unit goals scale with mix and real throughput once',()=>{
  for(const id of [46,51,61,67]){
    const p=plan(id);
    assert.equal(p.rocks,50);
    assert.equal(p.credit,3*(.5+.25*2+.125*4+.125*8)*(.5+.375*2+.125*6));
    assert.equal(p.expected,p.credit*100);
  }
  assert.equal(plan(46,{},0).seconds,Infinity);
  assert.equal(plan(51,{},101),null);
});
test('Gold and Rainbow credit one rock and ignore size',()=>{
  assert.equal(plan(71).hourly,50);
  assert.equal(plan(78).hourly,50*.25*.5);
  assert.equal(plan(97,{golden_ore_chance:0}).hourly,100*.125*.25);
  assert.equal(plan(97,{prismatic_floor_chance:0}).hourly,0);
  assert.equal(plan(71,{golden_ore_chance:.19}).hourly,.1);
});
test('round before rock size and before averaging portal branches',()=>{
  const plain={...s,golden_ore_chance:0,rainbow_floor_chance:0};
  assert.equal(m.oreYield(plain,2.5,portal),9);
  assert.equal(m.oreYield({...plain,obelisk_level:25},2.5,portal),6);
  assert.equal(m.oreYield(plain,1.3,{branches:[{p:.5,m:1},{p:.5,m:2}]}),6);
  assert.equal(m.oreYield(plain,1.4,{branches:[{p:.5,m:1},{p:.5,m:3}]}),7.5);
  assert.equal(m.oreYield(plain,1,null),null);
});

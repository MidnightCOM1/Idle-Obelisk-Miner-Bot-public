const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../web/static/js/game-models.js');
function stats(item,bug,recharge=30){
  const s={item_uptime_array:Array(30).fill(0),lootbug_and_elixir_uptime_array:[0,0,bug],
    game_speed_multi:1,bomb_recharge_speed:recharge,bomb_capacity:100};
  s.item_uptime_array[9]=item;
  return s;
}
test('base cooldowns and bank limits for all bomb types',()=>{
  assert.equal(M.bombNames.length,13);
  M.bombNames.forEach((name,id)=>{
    const row=M.bombBank(stats(0,0,1),id,1,99);
    assert.equal(row.full,M.bombSeconds[name]);
    assert.equal(row.stored,100);
    assert.equal(row.whole,Math.floor(3600/M.bombSeconds[name]));
  });
});
test('both boosts contribute once and preserve partial progress across expiry',()=>{
  const r=M.bombBank(stats(10,20),0,100/3600,83);
  assert.equal(r.whole,19);
  assert.equal(r.constant,100);
  assert.equal(r.overflow,2);
  assert.equal(r.full,60);
  assert.equal(M.bombBank(stats(20,10),0,100/3600).whole,15);
  assert.equal(M.bombBank(stats(10,10),0,100/3600).whole,14);
  assert.equal(M.bombBank(stats(1,2),0,12/3600).whole,2);
});
test('skin, manual item drain, over-cap stock and missing timers',()=>{
  const r=M.bombBank(stats(20,0,69),0,1,120,true,2,110);
  assert.equal(r.item,10);
  assert.equal(r.steady,1);
  assert.equal(r.stored,120);
  assert.equal(r.full,0);
  assert.equal(M.bombBank({...stats(0,0),item_uptime_array:[]},0,1),null);
  assert.equal(M.bombBank(stats(0,0),0,1,1.1),null);
});
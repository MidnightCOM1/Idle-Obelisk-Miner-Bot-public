const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../web/static/js/game-models.js');
function plan(id,need,stock,pool=0,overrides={},other={}){
  const stats={game_speed_multi:1,bomb_recharge_speed:30,bomb_capacity:1000,
    bomb_free_chance:20,bomb_cherry3x_chance:0,bomb_crit_chance:100,bomb_super_crit_chance:0,
    bomb_ultra_crit_chance:0,bomb_omega_crit_chance:0,workshop_array:Array(12).fill(0),
    item_uptime_array:Array(30).fill(0),lootbug_and_elixir_uptime_array:Array(13).fill(0),...overrides};
  const charges=Array(13).fill(0);
  charges[M.bombGoals[id][0]]=stock;
  Object.assign(charges,other);
  return M.bombObjective(stats,id,need,1,[0,0,0,...charges,pool,4000,0,1,1,1,0,0]);
}
test('Fire All goals credit effective uses for the correct bomb',()=>{
  for(const [id,name] of [[6,'MEGABOMB'],[24,'Battery'],[35,'Basic'],[42,'D20']]){
    const r=plan(id,7,1,5);
    assert.equal(M.bombNames[r.index],name);
    assert.deepEqual(r.now,{low:6,high:7,hit:.25});
    assert.equal(r.possible.stock,1);
    assert.equal(r.certain.stock,2);
  }
});
test('Repeated volleys spend Cherry once, retain excess and integrate boost expiry once',()=>{
  const r=plan(35,34,12,3,{bomb_capacity:10,bomb_free_chance:0,item_uptime_array:{9:5}});
  assert.equal(r.now.low,15);
  assert.deepEqual(r.certain,{volleys:3,stock:9,seconds:33});
  assert.deepEqual(r.possible,r.certain);
  assert.deepEqual(plan(35,0,0).certain,{volleys:0,stock:0,seconds:0});
  assert.equal(plan(35,1,2.5),null);
});
test('Capacity increases use rounded payouts, not fired charges or multiplied capacity',()=>{
  const r=plan(47,1,400);
  assert.equal(r.now.hit,.5);
  assert.equal(r.certain.stock,800);
  assert.equal(r.possible.stock,1);
  assert.equal(plan(47,1,0,0,{bomb_capacity:799}).certain,null);
  assert.equal(plan(47,2,800,0,{bomb_capacity:800}).certain.volleys,2);
});
test('Cherry spend requires nonempty stock and follows the selected rotation order',()=>{
  const r=plan(81,8,0,8);
  assert.equal(r.now.hit,0);
  assert.equal(r.later.hit,1);
  assert.equal(r.certain.stock,1);
  assert.equal(r.projection.credit,0);
  assert.equal(plan(81,9,1,8).possible,null);
  const battery=plan(60,12,5,20,{}, {7:1,8:8});
  assert.equal(battery.now.low,20);
  assert.equal(battery.projection.credit,10);
  assert.equal(plan(81,12,1,20,{}, {8:8,9:5}).projection.credit,20);
});

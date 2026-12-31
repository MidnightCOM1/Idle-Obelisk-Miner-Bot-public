const test=require('node:test');
const assert=require('node:assert/strict');
const {veinObjective:goal}=require('../web/static/js/resource-plans.js');
const s={vein_researched_array:21,vein_2x_spawn_array:0,ores_per_screen:10,
  obelisk_level:30,vein_spawn_rate_multi:15,vein_income_multi:2,game_speed_multi:5,
  golden_vein_chance:50,golden_vein_multi:2,rainbow_vein_chance:50,rainbow_vein_multi:3,
  gleaming_vein_chance:0,rainbow_floor_chance:50,is_drone_void_equipped_and_fueled:false,
  void_portal_chance:50,void_portal_base_multi:1,void_portal_multi:4,
  golden_void_portal_chance:100,golden_void_portal_multi:1,rainbow_void_portal_chance:50,
  rainbow_void_portal_multi:1,galactic_void_portal_chance:50,galactic_void_portal_multi:1};
const inputs=[100,0,0,2,3,-1];
const plan=(id,share=100,stats=s)=>goal(stats,id,5000,2,inputs,1,share);
test('unit goals use rolled yield, the correct zone and measured throughput once',()=>{
  for(const [id,index] of [[41,0],[49,6],[64,1],[72,0]]){
    const p=plan(id);
    assert.equal(p.i,index);
    assert.equal(p.credit,2*3*2*(.5+.25*2+.25*6));
    assert.equal(plan(id,50).expected,p.hourly);
  }
  assert.equal(plan(41).hourly,3000);
  assert.equal(plan(64).finds,75);
});
test('depletion goals count individual events without multiplying reward size',()=>{
  assert.equal(plan(69).credit,.25);
  assert.equal(plan(84).credit,.25*.25*.5);
  assert.equal(plan(84).i,1);
  assert.equal(plan(92).credit,.125);
  assert.equal(plan(92).i,19);
  assert.equal(plan(92,100,{...s,vein_income_multi:1e6}).credit,.125);
});
test('missing research, impossible rolls, invalid percentages and completed goals',()=>{
  assert.equal(plan(49,100,{...s,vein_researched_array:6}).locked,true);
  assert.equal(plan(84,100,{...s,rainbow_floor_chance:0}).seconds,Infinity);
  assert.equal(plan(41,101),null);
  assert.equal(plan(84,0).seconds,Infinity);
  assert.equal(goal(s,92,0,1,inputs,0,0).seconds,0);
});

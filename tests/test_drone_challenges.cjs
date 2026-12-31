const test=require('node:test');
const assert=require('node:assert/strict');
const {droneGoal}=require('../web/static/js/game-models.js');
const {atLeast}=require('../web/static/js/card-rolls.js');
const s={game_speed_multi:2,coal_drone_exp_multi:2,coal_fuel_duration_multi:1,
  coal_fuel_save_chance:0,midas_fuel_grade:0,chain_fuel_grade:4,starburst_fuel_grade:0,elixir_fuel_grade:0};
function goal(id,done=0,tank=0,xp=0,stats=s){
  return droneGoal(stats,id,done,xp,[1,500,1,100,95,0,95,...Array(11).fill(tank)],50,atLeast);
}
test('Midas tracks refills regardless of tank size and protects gem reserve',()=>{
  const r=goal(23,7,99999);
  assert.equal(r.count,3);
  assert.equal(r.craft,2);
  assert.equal(r.missing,1);
  assert.equal(goal(23,10).count,0);
  assert.equal(goal(23,1.5),null);
  assert.equal(goal(23,0,0,0,{...s,coal_fuel_save_chance:100}).odds.target,1);
});
test('Elixir measures game time held concurrently, independent of speed',()=>{
  assert.equal(goal(80,0,8640000).count,0);
  assert.equal(goal(80,0,8640000-210).count,1);
  assert.equal(goal(80,0,8640000-211,0,{...s,game_speed_multi:3}).count,2);
  assert.equal(goal(80,0,NaN),null);
});
test('Chain and Starburst keep earned XP and tank coverage distinct',()=>{
  const r=goal(40,0,100,12100);
  assert.equal(r.plan.seconds,100);
  assert.equal(r.count,1);
  assert.equal(goal(40,0,200,12100).count,0);
  assert.equal(goal(40,0,0,0,{...s,chain_fuel_grade:6}).count,0);
  const star=goal(59);
  assert.equal(star.plan.needed,247500);
  assert.ok(star.plan.later<star.count);
});
const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../web/static/js/game-models');
const stats={
  obelisk_level:30,pickaxe_damage:10,drone_damage_percent:200,drone_triple_damage_chance:25,
  pickaxe_attack_speed_per_second:4,game_speed_multi:2,
  pickaxe_crit_chance:0,pickaxe_crit_damage:2,
  pickaxe_super_crit_chance:100,pickaxe_super_crit_damage:3,
  pickaxe_ultra_crit_chance:100,pickaxe_ultra_crit_damage:4,
  pickaxe_omega_crit_chance:100,pickaxe_omega_crit_damage:5
};
test('drone triple roll and independent pairs use the fleet rate once',()=>{
  const {drone,pick,mixed,match}=M.rockHits(stats,60,0,3);
  assert.equal(drone.mean,30);
  assert.equal(drone.one,.25);
  assert.equal(drone.two,1-.75**2);
  assert.equal(drone.fastest,1);
  assert.equal(drone.slowest,3);
  assert.equal(pick.two,0);
  assert.equal(pick.dps,80);
  assert.equal(mixed,170);
  assert.equal(match,80/30);
  assert.equal(M.rockHits(stats,40,0,0).drone.waste,5);
});
test('guaranteed crit tiers exclude impossible low hits and round after triple',()=>{
  const s={...stats,pickaxe_crit_chance:150,pickaxe_super_crit_chance:50,drone_triple_damage_chance:100};
  const {pick,drone}=M.rockHits(s,100,50,0);
  assert.equal(pick.low,30);
  assert.equal(pick.high,1800);
  assert.equal(pick.mean,M.attack({...s,pickaxe_damage:15},'pickaxe').hit);
  assert.equal(drone.low,180);
  assert.equal(drone.one,1);
  const tiny={...stats,pickaxe_damage:1.5,drone_damage_percent:100,obelisk_level:25};
  assert.equal(M.rockHits(tiny,5,0,0).drone.high,4);
  assert.equal(M.rockHits({...tiny,obelisk_level:26},5,0,0).drone.high,5);
});
test('zero damage, invalid inputs and incomplete stats',()=>{
  const zero=M.rockHits({...stats,drone_damage_percent:0},10,0,0);
  assert.equal(zero.match,Infinity);
  assert.equal(zero.drone.fastest,Infinity);
  assert.equal(zero.drone.two,0);
  for(const args of [[{},10,0,0],[stats,0,0,0],[stats,1,-1,0],[stats,1,0,NaN],[stats,1,0,1e308]])
    assert.equal(M.rockHits(...args),null);
});

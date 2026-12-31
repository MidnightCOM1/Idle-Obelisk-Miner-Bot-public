'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../web/static/js/game-models');
const S=require('../web/static/js/milestones');

test('drone thresholds accumulate across grades and subtract stored seconds',()=>{
  const s={bear_fuel_grade:1,game_speed_multi:2,coal_drone_exp_multi:2,coal_fuel_duration_multi:1,coal_fuel_save_chance:25};
  const r=M.gradePlan(s,0,2,1000,4000,4);
  assert.equal(r.next,4000);
  assert.equal(r.needed,9000);
  assert.equal(r.seconds,2250);
  assert.equal(r.refills,2);
  assert.equal(r.expectedCoal,6);
  assert.equal(M.gradeXP(10,1),1530000);
  assert.equal(M.gradePlan(s,0,1,1000,1500,4).refills,0);
});
test('Talos adds storage after the multiplier at generator level 22',()=>{
  const s={coal_capacity_multi:1.5,idols_array:Array(22).fill(2)};
  assert.equal(M.coalCapacity(s,21),31500);
  assert.equal(M.coalCapacity(s,22),33100);
});
test('transmutation uses unrounded yield and stacks Plenty only once',()=>{
  const s={ore_income_multi:1.4,bomb_of_plenty_multi:3,bomb_transmuter_multi:5,bar_output_multi:2,
    bomb_trans_apply_bop_chance:50,bomb_of_plenty_make_gold_chance:0,golden_ore_multi:2,obelisk_level:30};
  const r=M.transmute(s,2,1,1,1,1,0);
  assert.equal(r.chance,.75);
  assert.deepEqual(r.normal,{ore:1,bars:14});
  assert.equal(r.boosted.ore,4);
  assert.equal(r.ore,3.25);
  assert.equal(M.transmute(s,1,1,1,1,1,1).chance,1);
  assert.equal(M.transmute(s,0,1,1,1,1,1).bars,0);
});
test('only a combined roll gets the Novagiant multiplier',()=>{
  const s={star_supernova_chance:50,star_supergiant_chance:50,star_supernova_multi:2,star_supergiant_multi:3,
    star_radiant_chance:0,star_radiant_multi:2,novagiant_combo_multi:4};
  assert.deepEqual(M.starYield(s,'star'),{both:.25,mean:7.5});
});
test('speed-exempt effects and critical elixir duration',()=>{
  const s={lootbug_and_elixir_uptime_array:Array(13).fill(100),game_speed_multi:2,
    elixir_crit_multi:2,elixir_crit_chance:50,is_drone_elixir_equipped_and_fueled:true,elixir_fuel_grade:10};
  assert.equal(M.boostRuntime(s,0),50);
  for(const id of [9,11,12])assert.equal(M.boostRuntime(s,id),100);
  assert.deepEqual(M.elixir(s,1),{normal:132,crit:264,mean:198});
});
test('constellation cap bonuses stay scoped to their gates',()=>{
  const s={stars_super_star_upgrades_array:[0,0,0,0,0,2,1,1],idols_array:Array(31).fill(2),
    worlds_unlocked:2,black_hole_level:7,statue_0_set3:2,statue_1_set3:2,statue_2_set3:1,
    fishing_legendary_tribute_levels_array:[0,2,0,2]};
  assert.equal(S.starBonus(s,3).total,14);
  assert.equal(S.starBonus({...s,worlds_unlocked:3},3).total,18);
  assert.equal(S.starBonus(s,14,2).total,35);
  assert.equal(S.starBonus(s,14,3).total,37);
  assert.equal(S.starBonus(s,18).total,6);
  assert.equal(S.starBonus(s,15).total,10);
});
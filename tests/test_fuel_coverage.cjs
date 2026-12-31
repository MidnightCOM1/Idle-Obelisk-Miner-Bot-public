'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../web/static/js/game-models');
const R=require('../web/static/js/card-rolls');
const stats={game_speed_multi:1,coal_generation_seconds:60,coal_capacity_multi:1,
  coal_fuel_duration_multi:1,coal_fuel_save_chance:21.85,obelisk_level:18,
  drone_count:3,bear_fuel_grade:0,chain_fuel_grade:0,midas_fuel_grade:0};
const settings={generator:10,coal:0,fuel:0,gems:100,reserve:0,elapsed:0,unit:50,
  confidence:.95,bank:M.suits.map(()=>0),active:M.suits.map((_,i)=>i===0)};
const run=(seconds,options={},overrides={})=>M.refuels({...stats,...overrides},seconds/3600,
  {...settings,...options},R.atLeast);
test('The final refill requires stock even when every save roll succeeds',()=>{
  assert.equal(M.fuelSave(stats),.218);
  assert.deepEqual(M.refillStock(0,1,.95,0,R.atLeast),{target:0,expected:0,coverage:1});
  assert.deepEqual(M.refillStock(10,1,.95,0,R.atLeast),{target:1,expected:0,coverage:0});
  assert.equal(M.refillStock(10,1,.95,1,R.atLeast).coverage,1);
  assert.equal(M.refillStock(10,0,.95,9,R.atLeast).coverage,0);
  assert.equal(M.refillStock(10,0,.95,9,R.atLeast).target,10);
});
test('Stock quantile matches enumerated sequences of paid and saved single refills',()=>{
  for(let n=1;n<=9;n++){
    const paid=[];
    for(let i=0;i<2**(n-1);i++)paid.push(1+[...i.toString(2)].filter(bit=>bit==='1').length);
    for(let k=0;k<=n;k++){
      const expected=paid.filter(v=>v<=k).length/paid.length;
      const r=M.refillStock(n,.5,.95,k,R.atLeast);
      assert.ok(Math.abs(r.coverage-expected)<1e-12);
      assert.ok(paid.filter(v=>v<=r.target).length>=.95*paid.length);
      assert.ok(paid.filter(v=>v<r.target).length<.95*paid.length);
    }
  }
});
test('A tank ending exactly at the horizon needs no additional refill',()=>{
  assert.equal(run(240).count,1);
  assert.equal(run(241).count,2);
  assert.equal(run(120,{}, {game_speed_multi:2}).count,1);
  const bank=[480,...settings.bank.slice(1)];
  assert.equal(run(240,{bank},{game_speed_multi:2}).count,0);
  assert.equal(run(241,{bank,gems:0},{game_speed_multi:2}).stop.at,240);
});
test('Shared stock, early shortage and simultaneous generation at the cap',()=>{
  const active=M.suits.map((_,i)=>i<3);
  const first=run(180,{active,fuel:1,coal:50,gems:10,reserve:6});
  assert.equal(first.count,3);
  assert.equal(first.craftable,0);
  assert.deepEqual(first.stop,{at:0,name:'chain',coal:0,gems:1});
  const bank=[10,10,10,...settings.bank.slice(3)];
  const full=run(20,{active,bank,elapsed:50,fuel:2,coal:45});
  assert.equal(full.stop,null);
  assert.equal(full.crafted,1);
  assert.equal(full.balance,5);
  assert.equal(full.cycles,1);
  const capped=run(120,{fuel:1,coal:9999});
  assert.equal(capped.balance,10000);
  assert.equal(capped.overflow,19);
  assert.equal(capped.produced,20);
});
test('Crafting is scheduled at actual tank expiry and stored fuel is spent first',()=>{
  const active=M.suits.map((_,i)=>i<2);
  const r=run(300,{fuel:2,active,coal:20});
  assert.equal(r.count,4);
  assert.equal(r.crafted,1);
  assert.deepEqual(r.stop,{at:240,name:'bear',coal:40,gems:0});
  assert.equal(r.balance,10);
  assert.equal(r.cycles,4);
});
test('Reject incompatible levels, cycle progress, stock and speed',()=>{
  assert.equal(run(1,{}, {obelisk_level:17}),null);
  assert.equal(run(1,{elapsed:60}),null);
  assert.equal(run(1,{coal:.5}),null);
  assert.equal(run(1,{}, {game_speed_multi:0}),null);
  assert.equal(run(1,{active:M.suits.map(()=>true)}),null);
});

test('An upgrade changes only refills loaded at the new grade',()=>{
  const s={...stats,coal_drone_exp_multi:1};
  const r=M.gradePlan(s,0,2,0,0,50);
  assert.equal(r.refills,25);
  assert.equal(r.later,9+Math.ceil((6000-9*240)/252));
  assert.deepEqual(r.milestones.map(row=>row.refills),[9,25]);
  const banked=M.gradePlan(s,0,2,0,2000,50);
  assert.equal(banked.later,16);
  assert.equal(banked.refills,17);
  assert.deepEqual(banked.milestones.map(row=>row.fills),[0,16]);
  const carried=M.gradePlan(s,0,3,0,6100,50);
  assert.deepEqual(carried.milestones.map(row=>row.fills),[0,0,Math.ceil(5900/264)]);
});
test('Elixir and Midas grade bonuses use quest completion and optional exchange levels',()=>{
  const C=require('../web/static/js/cards');
  const cap=(i,progress,inventory)=>C.gradeCap({world_4_quest_progress:progress},i,0,0,null,inventory).cap;
  assert.equal(cap(6,8),10);
  assert.equal(cap(6,9),15);
  assert.equal(cap(2,9),10);
  assert.equal(cap(2,9,{arcana:{exchange:{32:4}}}),18);
});

test('Totem counts completed refills up to the first shortage',()=>{
  assert.equal(run(241,{fuel:5}).funded,2);
  assert.equal(run(241,{fuel:1,gems:0}).funded,1);
  assert.equal(run(481,{coal:100,gems:5}).funded,1);
  assert.equal(run(241).funded,0);
});
test('Angler carries elapsed time, banks whole ticks and checks bonus thresholds',()=>{
  const s={game_speed_multi:2,drone_suit_cap:10,angler_fuel_grade:2,
    drones_suit_level_array:Array(9).fill(10),drones_suit_owned_array:Array(9).fill(1),
    is_drone_angler_equipped:true,is_drone_angler_equipped_and_fueled:true};
  const calc=(goal,mode='auto',elapsed=20)=>M.angler(s,730/3600,mode,-1,-1,elapsed,goal,R.atLeast);
  assert.equal(calc(4).runs,2);
  assert.equal(calc(4).next,360);
  assert.equal(calc(4).mean,4.36);
  assert.ok(Math.abs(calc(22).chance-.0199)<1e-10);
  assert.ok(Math.abs(calc(23).chance-.0001)<1e-10);
  assert.equal(calc(4,'dry').chance,1);
  assert.equal(calc(5,'dry').chance,0);
  assert.equal(calc(4,'auto',740),null);
  assert.equal(calc(4,'auto',19).runs,1);
  s.drones_suit_owned_array[8]=0;
  assert.equal(calc(4).runs,0);
  assert.equal(calc(4,'fuel').runs,2);
});

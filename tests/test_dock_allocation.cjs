'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../web/static/js/game-models');
const stats={
  obelisk_level:41,fishing_tick_speed:3540,fishing_double_tick_chance:0,
  fishing_triple_tick_chance:0,fishing_5x_tick_chance:25,fishing_rod_power:30.576,
  fishing_drone_power:3,fishing_drone_multiplier:1.06,fishing_drone_capacity:15,
  fishing_tier2_dock_multi:1,fishing_income_multi:1.199,fishing_shiny_chance:0,
  fishing_shiny_multi:5,fishing_super_shiny_chance:0,fishing_super_shiny_multi:3
};
const cards=Array(44).fill(1);
test('Natural ticks count real time once regardless of speed',()=>{
  const base=M.fishingTicks(stats,3600);
  assert.equal(base.base,3600/59);
  assert.equal(base.ticks,7200/59);
  assert.deepEqual(M.fishingTicks({...stats,game_speed_multi:4},3600),base);
  assert.equal(M.fish(stats,3600,5,100,100).ticks,base.ticks);
});
test('Both fleet objectives agree with exhaustive three-dock search including unused resources',()=>{
  const needs=Array(44).fill(0);
  needs[2]=135;needs[3]=65;needs[4]=42;needs[9]=10;
  const multipliers=cards.map((_,i)=>1+i%4);
  for(const fisher of [0,1])for(let cap=0;cap<=6;cap++){
    let best=0,shortest=Infinity;
    for(let f=-1;f<(fisher?3:0);f++){
      for(let a=0;a<=cap;a++)for(let b=0;b<=cap-a;b++)for(let c=0;c<=cap-a-b;c++){
        let total=0,time=0;
        for(const [i,drones] of [a,b,c].entries()){
          const power=M.dockPower(stats,i,i===f,drones);
          for(let j=0;j<4;j++){
            const k=i*4+j;
            const fish=M.fish(stats,3600,M.dockTicks(stats,i),power,M.rating(i,j,41));
            const rate=fish.catches*stats.fishing_income_multi*multipliers[k];
            total+=rate;
            if(needs[k])time=Math.max(time,needs[k]/rate);
          }
        }
        best=Math.max(best,total);shortest=Math.min(shortest,time);
      }
    }
    const income=M.fleet(stats,3,cap,fisher,multipliers);
    const plan=M.fleet(stats,3,cap,fisher,multipliers,needs);
    assert.ok(Math.abs(income.total-best)<1e-9);
    assert.ok(plan.hours===shortest||Math.abs(plan.hours-shortest)<1e-9);
    for(const result of [plan,income]){
      assert.ok(result.rows.reduce((n,r)=>n+r.drones,0)<=cap);
      assert.ok(result.rows.reduce((n,r)=>n+r.rod,0)<=fisher);
    }
  }
});
test('Fish tiers, shiny yield, locked docks and empty stock goals',()=>{
  const needs=Array(44).fill(0);
  assert.equal(M.fleet(stats,3,5,1,cards,needs).used,0);
  needs[24]=1;
  const blocked=M.fleet(stats,6,5,1,cards,needs);
  assert.deepEqual(blocked.locked,[24]);
  assert.equal(blocked.hours,Infinity);
  const s={...stats,fishing_tier2_dock_multi:2,fishing_shiny_chance:100,fishing_super_shiny_chance:100};
  const r=M.fleet(s,7,0,1,cards,needs);
  assert.equal(r.rows[6].power,62);
  assert.ok(Math.abs(r.hours*15-M.fleet({...s,fishing_shiny_chance:0},7,0,1,cards,needs).hours)<1e-6);
  assert.equal(M.fleet(stats,3,16,1,cards),null);
  assert.equal(M.fleet(stats,3,5,2,cards),null);
  assert.equal(M.fleet(stats,3,5,1,[]),null);
  assert.equal(M.fleet(stats,3,5,1,cards,[1]),null);
});

const R=require('../web/static/js/resource-plans');
test('Legendary tiers report the first feasible drone assignment for each rod state',()=>{
  const s={...stats,fishing_rod_power:99.5,fishing_drone_power:25,
    fishing_drone_multiplier:1,fishing_regular_card_array:Array(44).fill(3)};
  const steps=R.legendSteps(s,0,100,M);
  assert.deepEqual(steps[0],{tier:1,with:0,without:4});
  assert.deepEqual(steps[1],{tier:2,with:4,without:8});
  assert.equal(steps[3].without,null);
  assert.equal(steps[8].with,null);
  assert.equal(R.legendSteps({...s,fishing_tier2_dock_multi:2},6,100,M)[1].with,0);
});
test('Legendary catch percentile is the minimum sufficient trial count',()=>{
  for(const p of [1/150000,9/125000])for(const q of [.5,.9,.95,.99]){
    const count=R.legendTrials(p,q);
    assert.ok(-Math.expm1(count*Math.log1p(-p))>=q);
    assert.ok(-Math.expm1((count-1)*Math.log1p(-p))<q);
  }
  assert.equal(R.legendTrials(0,.5),null);
  assert.equal(R.legendTrials(1,.9),1);
});

const offlineStats={...stats,fishing_upgrades_array:Array(13).fill(0),game_speed_multi:2,
  fishing_tick_speed:3600,fishing_5x_tick_chance:0};
const angler={equipped:true,fueled:true,period:1140,grade:7};
test('Offline fishing floors natural and Angler ticks independently before tick bonuses',()=>{
  const short=M.offlineFishing(offlineStats,250,angler,0,[0]);
  assert.equal(short.natural,4);
  assert.ok(short.regular>.85&&short.regular<1);
  assert.equal(short.drone,0);
  assert.equal(short.ticks,4);
  const s={...offlineStats,fishing_5x_tick_chance:25};
  const full=M.offlineFishing(s,1140,angler,-1,[0]);
  assert.equal(full.natural,19);
  assert.equal(full.regular,4);
  assert.equal(full.bonus,1);
  assert.equal(full.drone,5);
  assert.equal(full.ticks,48);
  const partial=M.offlineFishing(s,1140,angler,1140,[0]);
  assert.equal(partial.bonus,.5);
  assert.equal(partial.ticks,46);
  const dry=M.offlineFishing(s,1140,{...angler,fueled:false},-1,[0]);
  assert.equal(dry.bonus,0);
  const slower=M.offlineFishing({...s,game_speed_multi:1},1140,angler,-1,[0]);
  assert.equal(slower.natural,19);
  assert.equal(slower.drone,2);
});
test('Partially filled meters affect expected catches and the optimal assignment',()=>{
  const s={...offlineStats,fishing_upgrades_array:[0,0,1,...Array(10).fill(0)],fishing_double_tick_chance:50};
  const inactive={...angler,equipped:false,fueled:false};
  const session=M.offlineFishing(s,60,inactive,0,[0,6]);
  assert.equal(session.ticks,1.5);
  assert.equal(session.docks[0].fills,0);
  assert.equal(session.docks[1].fills,.5);
  const plan=M.offlineFleet(s,session,1,1,cards,[50,0]);
  assert.equal(plan.total,0);
  assert.equal(plan.best.used,1);
  assert.equal(plan.best.rows[1].rod,1);
  assert.ok(plan.best.total>0);
  const same=M.offlineFleet(s,session,1,1,cards,plan.best.rows.map(r=>r.power));
  assert.equal(same.total,plan.best.total);
  assert.equal(M.offlineFleet(s,session,1,1,cards,[0]),null);
  assert.equal(M.offlineFleet(s,session,1,1,cards,[0,-1]),null);
  assert.equal(M.offlineFishing(s,60,inactive,0,[5,0]),null);
  assert.equal(M.offlineFishing(s,60,inactive,0,[0]),null);
  assert.equal(M.offlineFishing(s,60,inactive,-2,[0,0]),null);
  assert.equal(M.offlineFishing(s,86401,inactive,0,[0,0]),null);
});

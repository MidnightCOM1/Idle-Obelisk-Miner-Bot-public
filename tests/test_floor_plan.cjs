const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../web/static/js/card-rolls.js');
const stats={golden_floor_chance:50,rainbow_floor_chance:50,galactic_floor_chance:50,prismatic_floor_chance:50};

test('Floor rolls count nested colors and independent Golden matches',()=>{
  const plan=R.floorPlan(stats,6,1,16.9,1);
  assert.equal(plan.screens,16);
  assert.deepEqual(plan.rows.map(r=>r.expected),[8,8,4,4,2,2,1]);
  assert.ok(Math.abs(plan.hit-(1-(15/16)**16))<1e-12);
  assert.equal(plan.hit,plan.rows[6].any);
  assert.equal(R.floorPlan({...stats,golden_floor_chance:0},5,1,1,1).p,.125);
  assert.equal(R.floorPlan({...stats,rainbow_floor_chance:0},6,1,1,1).p,0);
});
test('Clear budgets are minimal and use the real hourly rate once',()=>{
  const r=R.floorPlan({...stats,rainbow_floor_chance:7.5},1,75,1000,1);
  assert.deepEqual(r.median,{clears:996,seconds:3586});
  assert.deepEqual(r.high,{clears:1190,seconds:4284});
  for(const [index,need] of [[3,5000],[6,1000]]){
    const plan=R.floorPlan(stats,index,need,1000,1);
    for(const [budget,q] of [[plan.median,.5],[plan.high,.95]]){
      assert.ok(R.atLeast(need,plan.p,budget.clears)>=q);
      assert.ok(R.atLeast(need,plan.p,budget.clears-1)<q);
    }
  }
});
test('Completed goals, blocked tiers, idle rates and invalid inputs stay distinct',()=>{
  const off={...stats,galactic_floor_chance:0};
  assert.equal(R.floorPlan(off,3,0,0,0).hit,1);
  assert.deepEqual(R.floorPlan(off,3,0,0,0).high,{clears:0,seconds:0});
  assert.equal(R.floorPlan(off,3,1,1000,1).median.clears,null);
  assert.equal(R.floorPlan(stats,3,1,0,1).median.seconds,Infinity);
  assert.equal(R.floorPlan({...stats,golden_floor_chance:135},0,123,123,1).high.clears,123);
  for(const value of [-1,1.2,10001,NaN])assert.equal(R.floorPlan(stats,3,value,100,1),null);
  assert.equal(R.floorPlan({},3,1,100,1),null);
  assert.equal(R.floorPlan(stats,7,1,100,1),null);
});

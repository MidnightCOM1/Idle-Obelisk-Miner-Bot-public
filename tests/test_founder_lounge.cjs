const test=require('node:test');
const assert=require('node:assert/strict');
const {founderPlan:plan,founderPoints}=require('../web/static/js/game-models.js');
test('Lounge tiers include the threshold and stop at 13',()=>{
  for(const [tier,points] of founderPoints.entries()){
    if(!tier)continue;
    assert.equal(plan(points-1,0,0,1).tier,tier-1);
    assert.equal(plan(points-1,0,0,1).gap,1);
    assert.equal(plan(points,0,0,1).tier,tier);
  }
  assert.equal(plan(9999999,0,0,1).goal,13);
  assert.equal(plan(0,0,0,1).drops,undefined);
  assert.equal(plan(0,14,0,1),null);
  assert.equal(plan(960,0,-1,1),null);
});
test('Elapsed time and real hours cross exactly one cycle',()=>{
  const r=plan(960,0,30,.5);
  assert.equal(r.drops,1);
  assert.equal(r.next,30);
  assert.equal(r.after,60);
  assert.equal(r.goldChance,0);
  assert.equal(r.future.double,.12);
  assert.equal(plan(960,0,29,.5).cycles,0);
});
test('Double and triple compound, Golden rolls per drop',()=>{
  const r=plan(40000,11,0,1.2);
  assert.equal(r.cycles,2);
  assert.equal(r.current.gemChance,.75);
  assert.equal(r.future.golden,.1);
  assert.ok(Math.abs(r.drops-2*1.78*2.28)<1e-12);
  assert.equal(r.sixChance,1-(1-.78*.64)**2);
  const none=.22*.36*.86+.78*.36*.86**2+.22*.64*.86**3+.78*.64*.86**6;
  assert.ok(Math.abs(r.goldChance-(1-none**2))<1e-12);
});

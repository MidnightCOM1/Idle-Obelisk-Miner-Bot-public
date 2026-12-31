'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../web/static/js/card-rolls');
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-9,x+' vs '+y);
test('Tier 1 weights conserve rolls and exclude Skill Bits',()=>{
  const plan=R.chestPlan(13,100,13,1,.9);
  assert.equal(new Set(plan.rows.map(r=>r.id)).size,13);
  assert.equal(plan.rows.some(r=>r.id===12),false);
  near(plan.rows.reduce((a,b)=>a+b.mean,0),1300);
  near(plan.hit,1-(500/501)**1300);
  assert.equal(plan.required,89);
  assert.equal(plan.missing,0);
  assert.equal(R.chestPlan(1,1,0,1,.9).p,80/501);
  near(R.chestPlan(1,1,0,1,.9).distinct,1);
});
test('Three Blue Cows use the smallest qualifying whole chest budget',()=>{
  const plan=R.chestPlan(13,100,13,3,.9);
  const cdf=n=>1-(500/501)**n*(1+n/500+n*(n-1)/(2*500**2));
  near(plan.hit,cdf(1300));
  assert.equal(plan.required,205);
  assert.equal(plan.missing,105);
  near(plan.previous,cdf(204*13));
  near(plan.achieved,cdf(205*13));
  assert.ok(plan.previous<.9&&plan.achieved>=.9);
});
test('Large targets remain stable after the zero-hit term underflows',()=>{
  near(R.atLeast(10000,.5,19999),.5);
  const plan=R.chestPlan(13,0,13,10000,.99);
  assert.equal(plan.hit,0);
  assert.equal(plan.distinct,0);
  assert.ok(plan.previous<.99&&plan.achieved>=.99);
});
test('Invalid budgets do not start a search',()=>{
  for(const args of [[0,1,0,1,.9],[1,1,12,1,.9],[1,-1,0,1,.9],[1,1,0,0,.9],
    [1,1,0,10001,.9],[1,1,0,1,1],[1,.5,0,1,.9],[1,1,0,1,0]]){
    assert.equal(R.chestPlan(...args),null);
  }
});

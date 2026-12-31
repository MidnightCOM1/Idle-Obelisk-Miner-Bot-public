const test=require('node:test');
const assert=require('node:assert/strict');
const {petRoute,petBases}=require('../web/static/js/game-models.js');
test('the first roll can advance only one level',()=>{
  const plan=petRoute(1,3,2,1,0,2);
  assert.deepEqual(plan.costs,[2,4]);
  assert.equal(plan.mean,6);
  assert.equal(plan.hit,.125);
  assert.equal(petRoute(1,3,2,1,0,1).hit,0);
  assert.equal(petRoute(1,3,2,1,0,3).hit,.28125);
});
test('action quantiles are the first crossing of each probability',()=>{
  for(const base of petBases){
    const run=n=>petRoute(2,10,base,1.42,15,n);
    const r=run(0);
    assert.equal(r.hit,0);
    for(const [key,p] of [['median',.5],['high',.95]]){
      assert.ok(run(r[key]).hit>=p);
      assert.ok(run(r[key]-1).hit<p);
    }
  }
});
test('met, certain, invalid and large goals',()=>{
  assert.equal(petRoute(7,4,50,1,0,0).hit,1);
  assert.equal(petRoute(1,5,50,500,0,4).high,4);
  assert.equal(petRoute(1,5,50,500,0,4).hit,1);
  assert.equal(petRoute(1,3,50,1,0,.2),null);
  assert.equal(petRoute(1,62,50,1,0,0),null);
  assert.ok(petRoute(1,30,25000000,1,0,1e10).high>1e10);
});
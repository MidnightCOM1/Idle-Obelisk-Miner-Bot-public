const test=require('node:test');
const assert=require('node:assert/strict');
const a=require('../web/static/js/arcana.js');
const pool=[100,0,2,10,0,0,1,0,0,0,0,0,0];
const stock=[100,50,0,0,0];
test('mana can be spent across many refills with no game speed multiplier',()=>{
  const r=a.spend({game_speed_multi:10},0,50000,pool,stock);
  assert.equal(r.wait,49900*60);
  assert.equal(r.possible,220);
  assert.equal(r.runes[0].missing,249900);
  assert.equal(r.runes[1].missing,49950);
});
test('whole paid casts and Manaflow expiry determine the earliest finish',()=>{
  const x=[...pool];x[0]=0;x[1]=60;
  const r=a.spend({},1,7,x,stock);
  assert.equal(r.casts,3);
  assert.equal(r.total,9);
  const bonus=a.spell(2,{},0,0,0,0,0,0).active/100;
  assert.ok(Math.abs(r.wait-(9-bonus)*60)<1e-6);
  assert.equal(a.spend({},1,0,x,stock).wait,0);
  assert.equal(a.spend({},1,7,x,[-1,0,0,0,0]),null);
});
test('all spells budget the same runes as casting paid casts individually',()=>{
  a.spells.forEach((s,i)=>{
    const r=a.spend({},i,49999,pool,stock);
    assert.deepEqual(r.runes,a.budget(i,100,0,stock,r.casts).costs.slice(1));
    assert.ok(r.total>=49999&&r.total<49999+s.mana);
  });
});
test('wizard board counts round up after rounding to whole trades',()=>{
  assert.deepEqual(a.orbGoal(28,3,3),{trades:10,boards:2,total:30});
  assert.equal(a.orbGoal(27,3,3).boards,1);
  assert.equal(a.orbGoal(0,3,0).boards,0);
  assert.equal(a.orbGoal(1,0,0),null);
});
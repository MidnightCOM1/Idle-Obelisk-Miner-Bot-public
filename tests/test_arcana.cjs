const test=require('node:test');
const assert=require('node:assert/strict');
const A=require('../web/static/js/arcana.js');

test('Spell tables cover all spells and each upgrade budget ends at ten',()=>{
  assert.equal(A.spells.length,13);
  A.spells.forEach((row,i)=>{
    const start=A.spell(i,{},0,0,0,0,0,0);
    assert.equal(start.active,row.active);
    assert.equal(start.prices.length,10);
    assert.equal(start.mean,50);
    assert.equal(start.toCap,63750);
    assert.equal(A.spell(i,{},50,10,3,1,1,72).toCap,0);
    assert.equal(A.spell(i,{},50,10,3,1,1,72).prices.length,0);
    assert.ok(A.gate(i,{}));
  });
});
test('Spell level, purchased upgrade and card contribute independently',()=>{
  const r=A.spell(0,{},10,2,2,0,0,0);
  assert.ok(Math.abs(r.active-15*1.5*1.1*1.2)<1e-8);
  assert.equal(r.duration,330);
  assert.equal(r.prices[0],3125);
  assert.equal(r.mean,Math.floor(550/1.1));
  assert.ok(Math.abs(A.spell(2,{black_hole_level:30},0,0,0,0,0,0).active-27.5)<1e-8);
});
test('Free casts bypass resource constraints and the smaller rune stack limits paid casts',()=>{
  const b=A.budget(0,20,2,[100,3],7);
  assert.equal(b.available,5);
  assert.deepEqual(b.costs.at(-1),{name:'Brine',cost:1,total:5,missing:2});
  assert.equal(A.budget(12,0,4,[0,0,0,0,0],3).costs[0].total,0);
});
test('Altar rewards round once, with both travel legs and pauses',()=>{
  const a=A.altar(0,{game_speed_multi:2},[1,10,1],3,0,0,5,0);
  assert.equal(a.cycle,62);
  assert.equal(a.reward,4);
  assert.equal(a.consumption,7200/62*2);
  assert.equal(A.altars.filter(r=>r.unlockRunes).length,5);
});
test('Orb requirements accumulate across upgrades sharing a currency',()=>{
  assert.deepEqual(A.shop(0,[0,0,0]).totals,[350,0,0,0,0,0]);
  assert.deepEqual(A.shop(3,[24,9,9]).totals,[0,7,8,47,0,0]);
  for(let i=0;i<7;i++)assert.ok(A.shop(i,A.caps).totals.every(v=>v===0));
});

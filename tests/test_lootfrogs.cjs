const test=require('node:test');
const assert=require('node:assert/strict');
const {frogDrops}=require('../web/static/js/game-models.js');
const s={lootfrog_big_chance:20,lootfrog_massive_chance:25,lootfrog_golden_chance:0};
test('14 exclusive rewards combine into 10 item targets',()=>{
  const rows=frogDrops(s,100,.9).filter(r=>r.variants);
  assert.equal(rows.length,10);
  assert.equal(rows.flatMap(r=>r.variants).length,14);
  assert.equal(rows.reduce((sum,r)=>sum+r.weight,0),978);
  assert.equal(rows[0].p,380/978);
  assert.equal(rows.find(r=>r.name==='Relic chests').weight,260);
  assert.equal(rows.find(r=>r.name==='Sushi').weight,50);
});
test('Frogurt first-hit threshold meets confidence for the first time',()=>{
  const get=n=>frogDrops(s,n,.9).find(r=>r.name==='Frogurt');
  assert.equal(get(0).atLeastOne,0);
  assert.equal(get(978).hits,1);
  assert.equal(get(100).threshold,2251);
  assert.ok(get(2250).atLeastOne<.9 && get(2251).atLeastOne>=.9);
});
test('Massive is conditional and Golden handles both extremes',()=>{
  const rows=frogDrops(s,20,.9);
  assert.equal(rows.at(-1).p,.05);
  assert.equal(rows.at(-3).threshold,Infinity);
  const guaranteed=n=>frogDrops({...s,lootfrog_golden_chance:100},n,.9).at(-3);
  assert.equal(guaranteed(0).atLeastOne,0);
  assert.equal(guaranteed(1).threshold,1);
  assert.equal(guaranteed(1).atLeastOne,1);
});
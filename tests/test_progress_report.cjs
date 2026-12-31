const test=require('node:test');
const assert=require('node:assert/strict');
const {progressReport}=require('../web/static/js/game-models.js');
const ref={exported:1000,stats:{lootfrogs_caught:100,golden_lootfrogs_caught:10,stickers_array:[1,2],idols_array:[3,1]}};
const next=stats=>({exported:8200,stats});
test('reports measured rates over elapsed hours and net collection changes',()=>{
  const r=progressReport(ref,next({lootfrogs_caught:130,golden_lootfrogs_caught:16,stickers_array:[4,3]}));
  assert.equal(r.hours,2);
  assert.equal(r.frogs.rate,15);
  assert.equal(r.goldenShare,.2);
  assert.equal(r.sets.stickers.rate,2);
  assert.equal(r.sets.stickers.entries[0].delta,3);
  assert.equal(r.counter('pizzas_eaten'),null);
});
test('resets remain visible but produce no speed or impossible golden fraction',()=>{
  const r=progressReport(ref,next({lootfrogs_caught:0,golden_lootfrogs_caught:11,idols_array:[1,10]}));
  assert.equal(r.frogs.rate,null);
  assert.equal(r.goldenShare,null);
  assert.equal(r.sets.idols.total,7);
  assert.equal(r.sets.idols.rate,null);
});
test('missing and nonchronological exports cannot generate projections',()=>{
  for(const [a,b] of [[null,ref],[ref,null],[ref,ref],[next({}),ref]])assert.ok(progressReport(a,b).error);
  assert.deepEqual(progressReport(ref,next({stickers_array:[1],idols_array:[1,null]})).sets,{});
});
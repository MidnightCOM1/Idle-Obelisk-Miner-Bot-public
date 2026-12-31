const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../web/static/js/game-models.js');
const s={item_uptime_array:Array(30).fill(0),item_duration_multi:1,game_speed_multi:2,obelisk_level:40};
test('timed inventory excludes immediate actions and includes all 21 lasting items',()=>{
  assert.equal(M.timedItems.length,21);
  for(const id of [8,12,17,21,23,24,27,28,29])assert.equal(M.itemCoverage(s,id,1),null);
  for(const id of M.timedItems)assert.ok(M.itemCoverage(s,id,1).needed>0);
});
test('timer coverage credits active time and only subtracts usable stock once',()=>{
  const r=M.itemCoverage({...s,item_uptime_array:[3600]},0,1,39);
  assert.deepEqual([r.left,r.perUse,r.needed,r.short,r.gap],[1800,45,40,1,45]);
  const full=M.itemCoverage({...s,item_uptime_array:[7200]},0,1);
  assert.equal(full.needed,0);
  assert.equal(full.coverage,1);
});
test('Blue Cow drains every other second and manual rate overrides speed',()=>{
  assert.equal(M.itemCoverage(s,13,1).needed,6);
  assert.equal(M.itemCoverage(s,14,1).needed,12);
  assert.equal(M.itemCoverage(s,13,1,0,1).needed,3);
  assert.equal(M.itemCoverage(s,14,1,0,1).needed,6);
});
test('single uses round at the obelisk gate and reject invalid inputs',()=>{
  const stats={...s,item_duration_multi:1.25,game_speed_multi:1};
  assert.equal(M.itemCoverage(stats,0,1).perUse,113);
  assert.equal(M.itemCoverage({...stats,obelisk_level:25},0,1).perUse,112);
  assert.equal(M.itemCoverage(s,1,1,-1),null);
  assert.equal(M.itemCoverage(s,1,1,0,0),null);
  assert.equal(M.itemCoverage({...s,item_uptime_array:[]},1,1),null);
});
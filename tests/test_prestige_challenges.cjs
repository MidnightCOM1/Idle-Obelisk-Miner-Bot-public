const test=require('node:test');
const assert=require('node:assert/strict');
const p=require('../web/static/js/progression.js');
const {goals}=require('../web/static/js/catalog.js');
const s={xp_level_cap:350,obelisk_level:40,current_floor:102,prestige_point_multi:1};
test('level gates give one credit at the exact level and above',()=>{
  for(const [id,level,total] of [[37,120,10],[52,125,5],[68,200,10],[83,330,33]]){
    assert.equal(goals[id-1][1],total);
    for(const offset of [-1,0,1]){
      const l=level+offset,xp=p.xpThreshold(l,40);
      const run=p.prestigeRun(s,id,total,[l,xp,l,3600]);
      assert.equal(run.after,total-(offset>=0?1:0));
      assert.equal(run.seconds,Math.max(0,p.xpThreshold(level,40)-xp));
    }
  }
});
test('floor goals use highest unlocked floor and require an available prestige',()=>{
  for(const [id,floor,total] of [[79,102,12],[87,120,8]]){
    assert.equal(goals[id-1][1],total);
    const run=(f,l)=>p.prestigeRun({...s,current_floor:f},id,1,[l,0,20,0]);
    assert.equal(run(floor-1,200).ready,null);
    assert.equal(p.prestigeRun({...s,current_floor:1},id,1,[200,0,200,0],floor).ready,true);
    assert.equal(p.prestigeRun(s,id,1,[200,0,200,0],floor-1).ready,false);
    assert.equal(run(floor,19).ready,false);
    assert.equal(run(floor,20).after,0);
    assert.equal(run(floor+1,20).after,0);
  }
});
test('impossible levels and inconsistent XP avoid fabricated times',()=>{
  assert.equal(p.prestigeRun({...s,xp_level_cap:230},83,2,[1,0,20,50]).blocked,true);
  assert.equal(p.prestigeRun(s,37,2,[20,0,20,50]).seconds,null);
  assert.equal(p.prestigeRun(s,37,1.5,[1,0,20,50]),null);
});
test('new PP use the earliest sufficient level and whole alternative runs',()=>{
  const plan=need=>p.prestigePointsPlan({...s,xp_level_cap:30},need,[1,0,20,3600]);
  assert.equal(plan(26).first,20);
  assert.equal(plan(26).seconds,7735);
  assert.equal(plan(27).first,21);
  assert.equal(plan(60).first,30);
  assert.equal(plan(61).first,null);
  assert.equal(plan(61).runs,3);
  const ready=p.prestigePointsPlan(s,10,[30,0,20,0]);
  assert.equal(ready.first,30);
  assert.equal(ready.after,0);
  assert.equal(ready.runs,null);
});

const test=require('node:test');
const assert=require('node:assert/strict');
const m=require('../web/static/js/game-models.js');
const q=require('../web/static/js/pet-quests.js');
const s={obelisk_level:23,stars_star_level_array:Array(23).fill(1),
  star_spawn_rate:25,super_star_spawn_multi:50,star_double_spawn_chance:100,
  star_triple_spawn_chance:0,super_star_triple_chance:0,super_star_10x_chance:0,
  star_auto_catch_chance:50,all_star_multi:2,novagiant_combo_multi:1,game_speed_multi:3};
for(const kind of ['star','super_star'])for(const flag of ['supergiant','supernova','radiant']){
  s[kind+'_'+flag+'_chance']=flag==='supergiant'?50:100;
  s[kind+'_'+flag+'_multi']=1;
}
const plan=(id,changes={},mode=0)=>m.starObjective({...s,...changes},id,10,1,[1,100,60,3,mode]);
test('groups share a spawn, each catch gives one credit',()=>{
  for(const id of [73,77]){
    const p=plan(id);
    assert.equal(p.regular,.5);
    assert.equal(p.special,.125);
    assert.equal(p.perClear,.40625);
  }
  assert.equal(plan(88).perClear,.375);
  assert.equal(plan(98).perClear,.125);
});
test('automatic Super value excludes regular cards, Vulpecula uses them',()=>{
  assert.equal(plan(62).perHour,.25);
  assert.equal(plan(62).perClear,.125);
  assert.equal(plan(95).perHour,6);
  assert.equal(plan(95,{},1).perHour,3);
  assert.equal(plan(62,{star_auto_catch_chance:0}).seconds,Infinity);
});
test('ownership and missing levels do not produce spurious estimates',()=>{
  assert.match(plan(95,{stars_star_level_array:Array(23).fill(0)}).locked,/Vulpecula/);
  assert.match(plan(88,{stars_star_level_array:[]}).locked,/missing/);
  assert.match(plan(73,{obelisk_level:22}).locked,/23/);
});
test('fractional clears and quantized chances',()=>{
  assert.equal(m.starRoll(.15),.001);
  assert.equal(m.starObjective({...s,star_spawn_rate:50},95,10,1,[.5,100,60,1,0]).any,0);
  assert.equal(plan(73,{},2),null);
});
test('Starfish auto mode only counts the caught fraction',()=>{
  const count=mode=>q.session(m,s,10,1,[1,100,60,3,mode]).events;
  assert.equal(count(0),.125);
  assert.equal(count(1),.0625);
});

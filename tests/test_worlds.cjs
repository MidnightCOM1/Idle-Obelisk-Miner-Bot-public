'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const w=require('../web/static/js/worlds.js');
test('monuments reserve gems once and skip already built worlds',()=>{
  const stock=Array(16).fill(0);
  stock[8]=800000;
  stock[9]=749999;
  const [two,three,four]=w.route({worlds_unlocked:2,obelisk_level:41},8000,1000,stock,false);
  assert.equal(two.spent,0);
  assert.equal(three.victories,1);
  assert.equal(three.missingGems,500);
  assert.deepEqual(three.missing,[0,1,750000]);
  assert.equal(four.missingGems,1000500);
  assert.deepEqual(four.missing,[1e15,1e15,1e15]);
});
test('construction access and World 2 monument level are separate gates',()=>{
  const s={worlds_unlocked:1,obelisk_level:17};
  assert.equal(w.route(s,0,0,Array(16).fill(0),false)[0].victories,2);
  assert.equal(w.route(s,0,0,Array(16).fill(0),true)[0].victories,0);
});
test('speed penalty applies once and advances only on six verified completions',()=>{
  for(let i=0;i<=30;i++){
    const expected=i<1?.2:i<4?.3:i<7?.4:i<12?.5:i<15?.6:i<23?.7:.8;
    assert.equal(w.factor(i),expected);
    const s={current_floor:102,game_speed_multi:2,world_4_quest_progress:i};
    const normal=w.speed(s,23);
    assert.equal(normal.projected,1.6);
    assert.deepEqual(w.speed({...s,current_floor:103,game_speed_multi:2*expected},23),normal);
  }
});
test('quest completion, eligibility and unknown values remain distinct',()=>{
  const s={worlds_unlocked:4,world_4_quest_progress:1,vein_researched_array:17,current_floor:104};
  assert.equal(w.quests.length,30);
  assert.equal(w.status(s,{},0).remaining,null);
  assert.equal(w.status(s,{floor:103},0).remaining,1);
  assert.equal(w.status(s,{},0).complete,true);
  const next=w.status(s,{},1);
  assert.ok(next.active&&!next.complete&&next.remaining===0);
  assert.equal(w.status(s,{},2).remaining,null);
  assert.equal(w.status(s,{wonderland:1},8).remaining,1);
  assert.equal(w.status(s,{turbanite:4},21).remaining,0);
  assert.equal(w.status(s,{},5).remaining,null);
});
test('quest thresholds use the correct statue set, star, pet and quest arrays',()=>{
  const s={stars_star_level_array:Array(23).fill(0),pet_array:Array(16).fill(0),pet_quest_array:Array(16).fill(0)};
  s.stars_star_level_array[19]=1;
  s.pet_array[14]=8;
  s.pet_quest_array[14]=5;
  for(let i=0;i<9;i++)s['statue_'+i+'_set3']=i===1?2:1;
  for(const [id,left] of [[4,1],[10,0],[14,2],[20,0],[22,0],[23,1],[25,3],[26,1],[29,8]]){
    assert.equal(w.status(s,{},id).remaining,left);
  }
});

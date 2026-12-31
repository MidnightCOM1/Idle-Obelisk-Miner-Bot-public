const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../web/static/js/game-models.js');
const P=require('../web/static/js/progression.js');
function stats(){
  return {skill_tree_nodes_array:Array(17).fill(1),pet_quest_array:Array(7).fill(0),
    pet_skin_set_b_array:Array(7).fill(0),fishing_legendary_tribute_levels_array:Array(7).fill(0),
    ...Object.fromEntries(Array.from({length:9},(_,i)=>['statue_'+i+'_set3',0]))};
}
test('Gem Bomb skill, Whale skin B and zero-rank bonus',()=>{
  const s=stats();
  assert.equal(M.gemBomb(s,18,0,13,1000).gems,30);
  assert.equal(M.gemBomb(s,18,0,13,1000).whaleXP,0);
  s.pet_skin_set_b_array[6]=1;
  assert.equal(M.gemBomb(s,18,0,13,1000).whaleXP,31);
  s.skill_tree_nodes_array[16]=0;
  assert.equal(M.gemBomb(s,19,1,13,1000).gems,0);
});
test('Founder VIP is exclusive per tier and 19 skins is independent',()=>{
  const s=stats();
  assert.deepEqual([11,12,13].map(v=>M.gemBomb(s,19,1,v,100).gems),[4,4.5,4.75]);
  assert.equal(M.gemBomb(s,19,0,13,100).gems,4);
  assert.equal(M.gemBomb(s,18,1,13,100).gems,3.75);
  assert.equal(M.gemBomb(s,19,1,14,100),null);
});
test('Nature counts owned statues in its set, tribute scales the sum last',()=>{
  const s=stats();
  s.statue_3_set3=1;s.statue_6_set3=2;
  s.pet_skin_set_b_array[6]=1;s.pet_quest_array[6]=4;
  assert.equal(M.gemBomb(s,0,0,0,100).nature,.08);
  s.statue_3_set3=2;s.fishing_legendary_tribute_levels_array[6]=3;
  assert.equal(M.gemBomb(s,0,0,0,100).gems,4.5);
  delete s.statue_6_set3;
  assert.equal(M.gemBomb(s,0,0,0,100),null);
});
test('optional import counts event suits once, gilded skin levels and pack',()=>{
  const a=Array(12).fill(0),b=Array(13).fill(0);
  a[1]=2;b[2]=2;b[5]=1;
  assert.equal(P.skinTotal(a,b,1),5);
  assert.equal(P.skinTotal(a,b,0),4);
  assert.equal(P.skinTotal(a,b,null),null);
  assert.equal(P.skinTotal([],b,1),null);
});
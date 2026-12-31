const test=require('node:test');
const assert=require('node:assert/strict');
const q=require('../web/static/js/pet-quests.js');
const model=require('../web/static/js/game-models.js');
const stats=()=>({obelisk_level:40,pet_quest_array:[1],pet_skin_set_b_array:[1],
  fishing_legendary_tribute_levels_array:Array(10).fill(0)});

test('each pet has a quest, two rewards and a price for each skin',()=>{
  assert.equal(q.pets.length,16);
  q.pets.forEach((p,i)=>{
    assert.ok(p.quest && p.rewards.length===2);
    assert.ok(q.skins.every(row=>row[i]>0));
  });
});
test('Buns discounts, floor before rounding and obelisk tie handling',()=>{
  assert.deepEqual([0,1,2,3,4].map(t=>q.multiplier(t,2)),[1,.99,.98,.96,.92]);
  assert.equal(q.multiplier(4,20),.5);
  assert.equal(q.requirement(model,stats(),14,1,1),20);
  assert.equal(q.requirement(model,stats(),0,0,.5),15);
  assert.equal(q.requirement(model,{obelisk_level:25},0,0,.5),10);
});
test('Crab carries XP across ranks and clears it at the tribute-dependent cap',()=>{
  const s=stats();
  const r=q.simulate(model,s,0,40,125,1,0);
  assert.deepEqual([r.needed,r.projected,r.bank],[10,3,15]);
  assert.equal(r.rewards[0].projected,2);
  assert.equal(q.simulate(model,s,0,40,100000,1,11).projected,10);
  s.fishing_legendary_tribute_levels_array[9]=3;
  const max=q.simulate(model,s,0,40,100000,1,11);
  assert.deepEqual([max.projected,max.bank],[11,0]);
});
test('skin B enables base bonuses and XP, skin A has a separate level gate',()=>{
  const s={...stats(),pet_array:[5,10],pet_skin_set_a_array:[0,1],pet_skin_set_b_array:[0,0],pet_quest_array:[0]};
  assert.deepEqual(q.budget(s).available,[1000,2000]);
  const r=q.simulate(model,s,0,24,0,1,0);
  assert.deepEqual([r.needed,r.rewards[0].current,r.rewards[0].projected],[25,0,.5]);
  s.pet_skin_set_b_array[0]=1;
  assert.equal(q.simulate(model,s,0,24,0,1,0).needed,1);
});

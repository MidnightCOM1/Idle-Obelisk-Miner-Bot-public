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

const resources=require('../web/static/js/resource-plans');
const mine={ores_per_screen:10,vein_researched_array:1,vein_2x_spawn_array:0,vein_spawn_rate_multi:15,
  obelisk_level:22,void_portal_chance:50,golden_vein_chance:20,rainbow_vein_chance:50,
  golden_floor_chance:100,rainbow_floor_chance:25,galactic_floor_chance:20,golden_ore_chance:50,
  golden_void_portal_chance:20,current_floor:91,lootfrog_golden_chance:10};
test('Duck uses portal presence and vein color, independent of yield and fuel',()=>{
  const r=q.activity(resources,mine,2,1000);
  assert.ok(Math.abs(r.xp-50)<1e-10);
  assert.ok(Math.abs(r.hit-(1-.995**10))<1e-12);
  assert.ok(1-(1-r.hit)**r.first90>=.9);
  assert.ok(1-(1-r.hit)**(r.first90-1)<.9);
  assert.equal(q.activity(resources,mine,2,1000,1).xp,0);
  assert.equal(q.activity(resources,mine,2,1000,21),null);
  assert.equal(q.activity(resources,{...mine,void_portal_chance:0},2,1000).xp,0);
});
test('Penguin counts one screen, Leprechaun shares its Galactic gate across rocks',()=>{
  assert.equal(q.activity(resources,mine,4,100).xp,25);
  const r=q.activity(resources,mine,9,100);
  assert.equal(r.xp,25);
  assert.ok(Math.abs(r.hit-.05*(1-.5**10))<1e-12);
  assert.equal(q.activity(resources,{...mine,golden_floor_chance:0},4,100).xp,0);
});
test('Nagini needs floor 91 and both Golden rolls, Butterfly uses actual catches',()=>{
  assert.equal(q.activity(resources,mine,13,100).xp,50);
  assert.equal(q.activity(resources,{...mine,current_floor:90},13,100).xp,0);
  assert.equal(q.activity(resources,{...mine,golden_void_portal_chance:0},13,100).xp,0);
  assert.equal(q.activity(resources,mine,14,100).xp,10);
  assert.equal(q.activity(resources,mine,14,0).first90,22);
  assert.equal(q.activity(resources,{lootfrog_golden_chance:100},14,10).first90,1);
  assert.equal(q.activity(resources,mine,14,-1),null);
  assert.equal(q.activity(resources,{},4,100),null);
  assert.equal(q.activity(resources,mine,7,100),null);
});

test('Starfish counts Novagiant Super Star catches, independent of star value',()=>{
  const s={star_spawn_rate:50,super_star_spawn_multi:100,super_star_triple_chance:100,
    super_star_10x_chance:0,super_star_supernova_chance:50,super_star_supergiant_chance:20,
    pet_skin_set_b_array:Array(16).fill(0)};
  assert.deepEqual(q.session(model,s,10,2,[100]),{events:60,earned:0});
  s.pet_skin_set_b_array[10]=1;
  assert.equal(q.session(model,s,10,2,[100]).earned,60);
  assert.equal(q.session(model,s,10,0,[100]),null);
});
test('Crab and Whale use the refill scenario once and honor the Gem Bomb unlock',()=>{
  const s={...stats(),bomb_capacity:100,bomb_cherry3x_chance:0,bomb_free_chance:0,
    bomb_recharge_speed:1,game_speed_multi:1,item_uptime_array:Array(30).fill(0),
    lootbug_and_elixir_uptime_array:Array(13).fill(0),workshop_array:Array(12).fill(0),
    skill_tree_nodes_array:Array(34).fill(1),pet_quest_array:Array(16).fill(0),
    pet_skin_set_b_array:Array(16).fill(1),
    ...Object.fromEntries(Array.from({length:9},(_,i)=>['statue_'+i+'_set3',0]))};
  const inputs=[0,0,0,...model.bombNames.map(()=>100),0,600,0,1,1,1,0,0];
  const plan=model.rotationForecast(s,1,inputs);
  assert.ok(plan.plus.increases>0&&plan.refillGem.gems>0);
  assert.equal(q.session(model,s,0,1,inputs).earned,plan.plus.increases);
  assert.equal(q.session(model,s,6,1,inputs).earned,plan.refillGem.gems);
  s.skill_tree_nodes_array[16]=0;
  assert.equal(q.session(model,s,6,1,inputs),null);
  assert.equal(q.session(model,s,0,1,[]),null);
});

test('Rabbit and Happy-Bot check the incremented counter, Dino checks the cleared stage',()=>{
  for(const [id,first] of [[3,749],[8,224],[11,110]]){
    assert.equal(q.sequence(id,first-1,1,1).earned,0);
    assert.equal(q.sequence(id,first,1,1).earned,1);
    assert.equal(q.sequence(id,first-1,2,1).required,2);
    assert.equal(q.sequence(id,first-1,2,0).required,0);
    for(let start=first-5;start<=first+5;start++){
      for(let count=0;count<=12;count++){
        const earned=Array.from({length:count},(_,j)=>start+j).filter(v=>v>=first).length;
        assert.equal(q.sequence(id,start,count,4).earned,earned);
      }
    }
  }
  assert.equal(q.sequence(3,0,.5,1),null);
  assert.equal(q.sequence(8,0,1,1),null);
  assert.equal(q.sequence(11,110,-1,1),null);
});
test('Dwarf excludes World 1, locked and capped upgrades',()=>{
  const rows=[32,33,34,35].map(id=>({id,ready:id!==34,remaining:id===35?0:5}));
  assert.deepEqual(q.upgradeRoom(rows),{types:1,levels:5});
  assert.equal(q.upgradeRoom([{remaining:NaN}]),null);
});
test('Axolotl counts double chests and Rhino counts one XP per joint spawn',()=>{
  const tail=require('../web/static/js/card-rolls').atLeast;
  assert.deepEqual(q.randomXP(5,5,1,10,tail),{mean:10,chance:1});
  assert.equal(q.randomXP(5,5,0,6,tail).chance,0);
  assert.equal(q.randomXP(2,2,.5,4,tail).chance,.25);
  assert.ok(Math.abs(q.randomXP(0,2,.1*.5,1,tail).chance-.0975)<1e-12);
  assert.equal(q.randomXP(0,0,0,0,tail).chance,1);
  assert.equal(q.randomXP(0,1000001,.1,1,tail),null);
});

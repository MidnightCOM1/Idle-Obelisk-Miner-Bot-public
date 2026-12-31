'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const C=require('../web/static/js/catalog');
const P=require('../web/static/js/progression');
function stats(obelisk_level=66){
  return {obelisk_level,idols_array:Array(37).fill(0),pet_skin_set_b_array:Array(16).fill(0),pet_quest_array:Array(16).fill(0)};
}
test('Six rarity pools cover every idol and normalize only open rarity weights',()=>{
  const s=stats(30);
  const a=C.idolPools(s,0,1,0);
  assert.deepEqual(a.tiers.map(t=>t.pool.map(r=>r.id)),[[0],[5],[10],[13],[16],[]]);
  assert.deepEqual(a.tiers.map(t=>t.chance),[25/81,20/81,16/81,12/81,8/81,0]);
  assert.equal(new Set(a.tiers.flatMap(t=>t.members.map(r=>r.id))).size,37);
  assert.equal(C.idolPools(stats(29),0,1,0).tiers.reduce((acc,t)=>acc+t.chance,0),0);
});
test('Capped copies count toward later gates and cannot be rolled again',()=>{
  const s=stats(34);
  s.idols_array[0]=500;
  let plan=C.idolPools(s,0,1,0);
  assert.equal(plan.rows[0].available,false);
  assert.equal(plan.rows[4].available,false);
  assert.equal(plan.rows[4].missing,0);
  assert.equal(plan.tiers[0].room,300);
  s.obelisk_level=35;
  plan=C.idolPools(s,0,1,0);
  assert.equal(plan.rows[4].available,true);
  assert.equal(plan.tiers[0].room,303);
});
test('Ascension gates use level only at the listed ascension',()=>{
  const s=stats();
  assert.equal(C.idolPools(s,1,84,0).tiers[5].room,0);
  assert.equal(C.idolPools(s,1,85,0).tiers[5].room,6666);
  assert.equal(C.idolPools(s,2,1,0).rows[34].available,true);
  assert.equal(C.idolPools(s,2,90,0).tiers[5].room,6666+1000+7777);
  s.idols_array[34]=777;
  assert.equal(C.idolPools(s,2,90,0).rows[36].available,true);
  assert.equal(C.idolPools(s,2,89,0).rows[36].available,false);
});
test('Dino B and Aphrodite exchange level stack only on their own caps',()=>{
  const s=stats();
  s.pet_quest_array[11]=2;
  assert.equal(C.idolPools(s,0,1,0).rows[19].cap,500);
  s.pet_skin_set_b_array[11]=1;
  assert.deepEqual(C.idolPools(s,0,1,2).rows.slice(19,24).map(r=>r.cap),[650,450,750,790,590]);
});
test('Fragment costs retain fractions, use the Divine base and stop at room',()=>{
  const r=P.idolBudget(90,0,1543.799481,5,701);
  assert.equal(r.affordable,2);
  assert.ok(Math.abs(r.cost-2923.907736)<1e-6);
  assert.equal(P.idolBudget(0,5,10,5,1).cost,10);
  assert.equal(P.idolBudget(0,5,10,5,1).possible,false);
  assert.equal(P.idolBudget(0,5,10,5,0).next,null);
  assert.equal(P.idolBudget(165,2,1998,3,200).affordable,2);
  assert.equal(P.idolBudget(165,2,1998,3,200).shortage,999);
  assert.equal(P.idolBudget(1.5,2,1,1,1),null);
  assert.equal(C.idolPools({},0,1,0),null);
});

test('Summon availability and effect activation are independent',()=>{
  const s=stats();
  s.idols_array.fill(1);
  s.idols_array[4]=3;
  s.idols_array[0]=0;
  s.bomb_capacity=1000;
  s.vein_researched_array=10;
  s.fishing_legendary_tribute_levels_array=Array(11).fill(0);
  s.fishing_legendary_tribute_levels_array[10]=3;
  const a=C.idolActivation(s,[55,-1,22,3,2,3,3,4,3]);
  assert.equal(a.length,37);
  assert.equal(a[0].met,true);
  assert.equal(a[0].active,false);
  assert.equal(a[1].active,true);
  assert.equal(a[2].active,false);
  assert.equal(a[4].active,true);
  assert.equal(a[11].active,null);
  assert.equal(a[13].active,true);
  assert.equal(a[17].active,false);
  assert.equal(a[21].active,true);
  assert.equal(a[27].active,false);
  assert.equal(a[32].active,false);
  assert.equal(a[34].active,true);
  assert.equal(a[36].active,null);
  s.vein_researched_array=11;
  for(let i=0;i<9;i++)s['statue_'+i+'_set3']=1;
  const b=C.idolActivation(s,[]);
  assert.equal(b[2].active,true);
  assert.equal(b[36].active,true);
  assert.equal(b[4].active,null);
});

test('Every idol has a linear contribution and stops at the adjusted cap',()=>{
  const s=stats();
  s.pet_skin_set_b_array[11]=1;
  s.pet_quest_array[11]=2;
  for(const row of C.idolPools(s,2,100,2).rows){
    const first=C.idolEffects(row,{met:true});
    assert.equal(first.unlocked,false);
    assert.equal(!!first.unlock,row.id>=24);
    assert.equal(first.bonuses.length,row.id===36?3:[0,19,21].includes(row.id)?2:1);
    const full=C.idolEffects({...row,owned:row.cap},{met:true});
    assert.equal(full.remaining,0);
    for(const [i,b] of first.bonuses.entries()){
      assert.equal(b.current,0);
      assert.equal(b.next,b.unit);
      assert.ok(b.max>0);
      assert.equal(full.bonuses[i].next,null);
      assert.equal(full.bonuses[i].current,b.max);
    }
    if(row.id===22)assert.equal(full.bonuses[0].current,1.58);
  }
});
test('Active, inactive and missing requirements preserve projected amounts and fixed unlocks',()=>{
  const row={id:27,owned:3,cap:3000};
  for(const [met,want] of [[true,.03],[false,0],[null,null]]){
    const r=C.idolEffects(row,{met});
    assert.equal(r.unlock,'Lootbug bank +15');
    assert.equal(r.bonuses[0].current,want);
    assert.equal(r.bonuses[0].potential,.03);
    assert.equal(r.bonuses[0].next,.04);
  }
  const active=(id,owned,cap)=>C.idolEffects({id,owned,cap},{met:true}).bonuses.map(b=>b.current);
  assert.deepEqual(active(0,33,500),[33,1.65]);
  assert.deepEqual(active(19,5,500),[.25,.15]);
  assert.deepEqual(active(21,750,750),[37.5,37500]);
  assert.deepEqual(active(34,6666,6666),[29.997]);
  assert.deepEqual(active(36,7777,7777),[155.54,23.331,1.5554]);
});

test('A later rival cannot delay a forced copy unless its threshold is reachable without that copy',()=>{
  const tier={members:[0,1,2].map((id)=>({id,missing:id,cap:1,owned:0,gates:[]}))};
  const first=C.idolTarget(tier,0);
  assert.equal(first.last,1);
  assert.equal(first.chance(1),1);
  const third=C.idolTarget(tier,2);
  assert.equal(third.first,3);
  assert.equal(third.last,3);
  assert.equal(third.chance(2),0);
  tier.members[1].gates=['Obelisk 35'];
  assert.equal(C.idolTarget(tier,1),null);
  assert.equal(C.idolTarget(tier,2),null);
  tier.members[0].owned=1;
  assert.equal(C.idolTarget(tier,0),null);
});
test('Batch lower bound and guarantee agree with exhaustive small rarity trees',()=>{
  for(const thresholds of [[0,0,1],[0,2,3],[0,1,4],[0,0,0]]){
    const members=thresholds.map((missing,id)=>({id,missing,cap:id+1,owned:0,gates:[]}));
    for(const id of [0,1,2]){
      const target=C.idolTarget({members},id);
      const hits=Array(7).fill(0);
      function walk(counts,draw,weight){
        const choices=members.filter(r=>counts[r.id]<r.cap&&r.missing<draw);
        for(const r of choices){
          if(r.id===id)hits[draw]+=weight/choices.length;
          else{const next=counts.slice();next[r.id]++;walk(next,draw+1,weight/choices.length);}
        }
      }
      walk([0,0,0],1,1);
      if(!hits.some(Boolean)){assert.equal(target,null);continue;}
      assert.equal(target.first,hits.findIndex(Boolean));
      assert.equal(target.last,hits.findLastIndex(Boolean));
      let sum=0;
      for(const [i,p] of hits.entries()){
        sum+=p;
        assert.ok(target.chance(i)<=sum+1e-10);
      }
    }
  }
});

'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const C=require('../web/static/js/catalog');
const R=require('../web/static/js/card-rolls');
function stats(){
  return {obelisk_level:0,relics_array:Array(31).fill(0),challenge_upgrades_array:Array(52).fill(0),idols_array:Array(37).fill(0)};
}
const row=(r,id)=>r.tiers.flatMap(t=>t.rows).find(t=>t.id===id);
test('Ordinary roll boundaries move only between Legendary and Mythic',()=>{
  const s=stats();
  for(const skins of [0,1,6,7,8,19]){
    const r=C.relicDrops(s,0,skins,100,0);
    const shift=Math.min(skins,7)*10;
    assert.deepEqual(r.tiers.map(t=>Math.round(t.p*100000)),[47996,30000,14000,7000-shift,1000+shift,4]);
    assert.ok(Math.abs(r.newChance-1)<1e-12);
    assert.deepEqual(r.tiers.map(t=>t.pool),[3,3,3,3,3,1]);
  }
});
test('Capped copies still count towards same-rarity gates',()=>{
  const s=stats();
  s.relics_array[1]=100;
  s.relics_array[4]=100;
  s.relics_array[7]=400;
  const r=C.relicDrops(s,0,0,0,0);
  assert.equal(row(r,1).capped,true);
  assert.equal(row(r,16).eligible,true);
  assert.equal(row(r,17).missing,400);
  assert.equal(row(r,18).missing,0);
  assert.equal(row(r,18).eligible,false);
  s.obelisk_level=10;
  assert.equal(row(C.relicDrops(s,0,0,0,0),18).eligible,true);
});
test('Divine gates require both thresholds and cap bonuses stack',()=>{
  const s=stats();
  s.relics_array[15]=3;
  s.obelisk_level=22;
  assert.equal(row(C.relicDrops(s,0,0,1,0),26).eligible,false);
  s.obelisk_level=23;
  s.relics_array[26]=5;
  assert.equal(row(C.relicDrops(s,0,0,1,0),26).capped,true);
  s.challenge_upgrades_array[35]=1;
  s.idols_array[16]=13;
  const r=C.relicDrops(s,50,0,1,4);
  assert.equal(row(r,26).eligible,true);
  assert.equal(row(r,26).cap,11);
  assert.equal(row(r,15).cap,0);
  assert.equal(row(r,24).cap,63);
  assert.equal(row(r,30).missing,22);
  assert.equal(r.tiers[5].perItem,.00002);
});
test('Budget crosses the target at the first qualifying chest',()=>{
  for(const k of [1,3,30,1500]){
    const p=k===1500?.3:.00004;
    const goal=R.requiredChests(k,p,.9);
    assert.ok(R.atLeast(k,p,goal-1)<.9);
    assert.ok(R.atLeast(k,p,goal)>=.9);
  }
  assert.equal(R.requiredChests(1,0,.9),null);
  assert.equal(R.requiredChests(1,.01,1),null);
  assert.equal(C.relicDrops(stats(),0,1.2,0,0),null);
  assert.equal(C.relicDrops({},0,0,1,0),null);
});

test('Dedicated hits count only toward their own rarity, including the last unlocking draw',()=>{
  const s=stats();
  s.obelisk_level=37;
  const r=C.relicDrops(s,0,0,0,0,75,3);
  assert.deepEqual(r.tiers.map(t=>t.combined),[0,0,0,0,75,3]);
  assert.deepEqual(r.tiers.map(t=>t.atLeastOne),[0,0,0,0,1,1]);
  assert.equal(row(r,24).remaining,0);
  assert.equal(row(r,24).specialHit.chance,0);
  assert.equal(row(r,26).remaining,0);
  assert.equal(row(r,26).specialHit.chance,0);
  assert.equal(row(r,27).remaining,3);
  assert.equal(row(C.relicDrops(s,0,0,0,0,0,4),26).specialHit.chance,.5);
  assert.equal(row(C.relicDrops(s,0,0,0,0,0,4),15).specialHit.chance,1);
});
test('A capped rival leaves the pool after its last copy',()=>{
  const s=stats();
  s.obelisk_level=23;
  s.relics_array[26]=4;
  const r=C.relicDrops(s,0,0,0,0,0,2);
  assert.deepEqual(row(r,15).specialHit,{chance:1,lower:false});
  assert.equal(row(r,26).specialHit.chance,.75);
  assert.equal(row(r,27).specialHit.chance,0);
  assert.equal(row(r,27).remaining,0);
});
test('Compare changing Divine pool with explicit enumeration of all draw paths',()=>{
  const s=stats();
  s.obelisk_level=64;
  s.relics_array[26]=4;
  const counts=[0,4,0,0,0],limits=[Infinity,5,5,5,5],gates=[0,3,6,10,30];
  const hits=[0,0,0,0,0];
  function visit(step,weight){
    if(step===7){
      counts.forEach((v,i)=>{if(v>(i===1?4:0))hits[i]+=weight;});
      return;
    }
    const choices=gates.map((v,i)=>i).filter(i=>4+step>=gates[i]&&counts[i]<limits[i]);
    for(const i of choices){counts[i]++;visit(step+1,weight/choices.length);counts[i]--;}
  }
  visit(0,1);
  const r=C.relicDrops(s,0,0,0,0,0,7);
  [15,26,27,28,30].forEach((id,i)=>{
    const hit=row(r,id).specialHit;
    assert.equal(hit.lower,false);
    assert.ok(Math.abs(hit.chance-hits[i])<1e-12);
  });
});
test('Large batches have bounded work and invalid counts fail closed',()=>{
  const s=stats();
  s.obelisk_level=64;
  s.relics_array[15]=30;
  const r=C.relicDrops(s,0,100,100,0,1000000,1000000);
  assert.equal(row(r,15).specialHit.lower,true);
  assert.equal(r.tiers[4].combined,1000001.07);
  assert.equal(C.relicDrops(s,0,0,0,0,1.1,0),null);
  assert.equal(C.relicDrops(s,0,0,0,0,0,-1),null);
});

test('Discovery counts overlapping first-hit events once',()=>{
  const s=stats();
  s.obelisk_level=64;
  s.relics_array[15]=30;
  const r=C.relicDrops(s,0,0,0,0,0,2);
  assert.equal(r.tiers[5].discovery.chance,.96);
  assert.equal(r.tiers[5].discovery.lower,false);
  s.relics_array[15]=5;
  s.relics_array[26]=0;
  const next=C.relicDrops(s,0,0,0,0,0,2);
  assert.ok(Math.abs(next.tiers[5].discovery.chance-5/6)<1e-12);
});

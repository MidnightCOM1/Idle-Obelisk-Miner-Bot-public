'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const D=require('../web/static/js/dig');
const R=require('../web/static/js/card-rolls');
const P=require('../web/static/js/progression');

test('archaeology attributes scale individual bonuses and cap increases',()=>{
  const a=D.attributes(60,[31,9,8,12,0,0,0],{16:5,17:5,22:5,23:5});
  const t=Object.fromEntries(a.totals);
  assert.equal(t['Flat damage'],62);
  assert.equal(t['Damage (%)'],46.5);
  assert.equal(t['Armor penetration'],56);
  assert.equal(t['Armor penetration (%)'],36);
  assert.equal(t['XP gain (%)'],120);
  assert.equal(t['Max stamina'],90);
  assert.equal(a.spent,a.available);
  const b=D.attributes(20,[0,0,0,0,0,5,5],{32:1,33:4,47:5,49:10});
  assert.equal(b.available,24);
  assert.deepEqual(b.cap,[55,55,30,30,30,15,15]);
  assert.equal(Object.fromEntries(b.totals)['Max stamina (%)'],-15);
  assert.equal(Object.fromEntries(b.totals)['Flat damage'],15);
});
test('all 51 upgrade costs are positive, have legal currencies and respect requirements',()=>{
  assert.equal(D.upgrades.length,51);
  const stock=Array(7).fill(1e40);
  D.upgrades.forEach((row,i)=>{
    assert.equal(row.id,i);
    const p=D.plan(row,0,100,row.ascension,row.stage,stock);
    assert.equal(p.affordable,row.cap);
    assert.ok(p.totals.some(v=>v>0));
    if(row.stage>0)assert.equal(D.plan(row,0,100,row.ascension,row.stage-1,stock).affordable,0);
    if(row.ascension>0)assert.equal(D.plan(row,0,100,row.ascension-1,row.stage,stock).affordable,0);
    for(let j=0;j<row.cap;j++){
      const [currency,amount]=D.price(row,j,row.ascension);
      assert.ok(D.currencies[currency]);
      assert.ok(Number.isFinite(amount)&&amount>0);
    }
  });
});
test('gem caps, ascension multipliers and currency switches',()=>{
  assert.equal(D.limit(D.upgrades[0],10),14);
  assert.deepEqual(D.price(D.upgrades[0],5,0),[6,383]);
  assert.deepEqual(D.price(D.upgrades[0],49,0),[6,1000]);
  assert.deepEqual(D.price(D.upgrades[0],0,2),[6,15000]);
  assert.deepEqual(D.plan(D.upgrades[3],0,10,1,1,[1,5,0,0,0,0,0]).totals,[.5,3.75,7.5,0,0,0,0]);
  assert.equal(D.plan(D.upgrades[3],0,10,1,1,[1,5,0,0,0,0,0]).affordable,2);
  assert.equal(D.plan(D.upgrades[24],6,60,0,26,[0,0,0,0,19,0,0]).affordable,1);
});
test('all 28 block cards map to their correct tiers and stage 150 has no armor step',()=>{
  const ids=[];
  for(const row of D.blocks)for(let tier=1;tier<=4;tier++){
    const r=D.block(row,tier,1);
    ids.push(r.card);
    assert.equal(D.cardNames[r.card],'Tier '+tier+' '+row.name);
  }
  assert.equal(new Set(ids).size,28);
  assert.equal(D.block(D.blocks[6],4,1).card,27);
  const a=D.block(D.blocks[2],1,100),b=D.block(D.blocks[2],1,150);
  assert.equal(b.hp,a.hp*2);
  assert.equal(a.armor,18);
  assert.equal(b.armor,a.armor);
  assert.equal(D.block(D.blocks[2],1,200).armor,27);
  assert.equal(D.block(D.blocks[2],1,500).hp,550*512);
});
test('block card bonus reduces HP and increases both rewards',()=>{
  const r=D.block(D.blocks[1],1,1,4,true);
  assert.equal(r.hp,125);
  assert.equal(r.armor,5);
  assert.equal(r.fragments,.015);
  assert.equal(r.xp,.15*1.5);
  assert.equal(D.block(D.blocks[0],1,1,3).hp,65);
  assert.equal(D.block(D.blocks[0],1,1,4).hp,65);
});
test('Arcana tables are distinct from currently permitted Infernal rolls',()=>{
  for(const [key,base,shards] of [['Essence',1500,5000],['Spell',250,500],['Rune',10000,15000],['Orb',100,50]]){
    assert.equal(R.denominator(key,0,0),base);
    assert.equal(R.denominator(key,R.sizes[key]-1,2),shards);
    assert.equal(P.gate({},key)[0],false);
  }
});

test('ascension compares both gates and stops at two',()=>{
  assert.equal(D.ascension(0,90,114).ready,false);
  assert.equal(D.ascension(0,89,115).ready,false);
  assert.equal(D.ascension(0,90,115).ready,true);
  assert.equal(D.ascension(1,100,150).ready,true);
  assert.equal(D.ascension(1,100,149).stages,1);
  assert.equal(D.ascension(2,999,999),null);
});

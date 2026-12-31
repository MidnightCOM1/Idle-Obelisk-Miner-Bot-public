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

test('Dig attacks subtract effective armor before nested crits and round once',()=>{
  const crit=[50,2,50,2,50,2];
  const r=D.strike(80,10,15,5,crit,Math.round);
  assert.equal(r.normal,10);
  assert.equal(r.low,10);
  assert.equal(r.best,80);
  assert.equal(r.one,.125);
  assert.equal(r.two,1-.875**2+.125**2);
  assert.equal(r.hits,8);
  assert.equal(r.fastest,1);
  assert.equal(D.strike(80,10,8,15,crit,Math.round).normal,8);
  assert.equal(D.strike(80,10,9,0,crit,Math.round).mean,Infinity);
  assert.equal(D.strike(80,10,15,5,[100,2,100,2,100,2],Math.round).hits,1);
  assert.equal(D.strike(80,0,1.3,0,[100,2,100,2,0,2],Math.round).low,5);
});
test('Expected stamina accounts for overkill and zero-hit loops',()=>{
  const crit=[50,2,0,2,0,2];
  assert.equal(D.strike(20,0,10,0,crit,Math.round).mean,1.5);
  const r=D.strike(1,0,.4,0,crit,Math.round);
  assert.equal(r.hits,Infinity);
  assert.equal(r.mean,2);
  assert.equal(r.two,.75);
  assert.equal(D.strike(100001,0,1,0,crit,Math.round).mean,null);
  assert.equal(D.strike(100001,0,1,0,[0,2,0,2,0,2],Math.round).mean,100001);
});
test('Stamina selection matches exhaustive XP and fragment plans under every small budget',()=>{
  const rows=[{hits:2,xp:.05,fragments:0},{hits:5,xp:.15,fragments:.01},{hits:9,xp:.35,fragments:.02}];
  for(let budget=0;budget<=45;budget++)for(const target of [0,2,3]){
    const result=D.route(rows,[3,2,3],budget,target);
    const all=[];
    for(let a=0;a<=3;a++)for(let b=0;b<=2;b++)for(let c=0;c<=3;c++){
      const cost=a*2+b*5+c*9;
      if(cost<=budget)all.push([target===2?b:target===3?c:0,5*a+15*b+35*c,cost]);
    }
    const best=all.sort((a,b)=>b[0]-a[0]||b[1]-a[1]||a[2]-b[2])[0];
    assert.deepEqual([result.picks[target-1]??0,Math.round(result.xp*100),result.spent],best);
    assert.equal(result.all,43);
  }
  assert.equal(D.route(rows,[40,0,1],3,0),null);
  assert.equal(D.route(rows,[1,0,.5],3,0),null);
  rows[1].hits=Infinity;
  assert.deepEqual(D.route(rows,[1,2,0],100,2).picks,[1,0,0]);
});

test('Offline credit is capped per absence, separately from prior credit and processing batches',()=>{
  const base=D.bank(61,90000,18,12,1,60,60);
  assert.equal(base.credit,43200);
  assert.equal(base.total,43261);
  assert.equal(base.steps,722);
  assert.equal(base.short,46739);
  assert.equal(base.sessions,3);
  assert.equal(D.bank(0,0,48,24,1,1,60).steps,86400);
  assert.equal(D.bank(0,1,18,24,1,60,60).credit,64800);
  assert.equal(D.bank(5,6,8,12,0,1,60).credit,0);
  assert.equal(D.bank(5,5,8,12,0,1,60).sessions,0);
  assert.equal(D.bank(5,6,8,12,0,1,60).sessions,Infinity);
  assert.equal(D.bank(5,6,8,12,1,30,60),null);
  assert.equal(D.bank(5,6,8,12,1,1,0),null);
});
test('Founder time credits retain the shared cycle roll and independent Golden rolls',()=>{
  const M=require('../web/static/js/game-models');
  const unit=M.digDrop(26);
  assert.equal(unit,128);
  assert.equal(M.digDrop(0),0);
  const a=M.founderPlan(40000,0,0,.6),g=a.current.golden;
  const max=D.supplyBank(a,unit,30*unit);
  assert.equal(max.max,30*unit);
  assert.ok(Math.abs(max.chance-a.sixChance*g**6)<1e-15);
  assert.equal(D.supplyBank(a,unit,max.max+1).chance,0);
  assert.equal(D.supplyBank(a,unit,unit).chance,1);
  assert.equal(D.supplyBank(a,0,1).chance,0);
  assert.equal(D.supplyBank(M.founderPlan(0,0,0,1),unit,0).chance,1);
  assert.equal(D.supplyBank({...a,cycles:301},unit,1),null);
  const two=M.founderPlan(1440,0,0,2);
  const r=D.supplyBank(two,unit,3*unit);
  assert.equal(r.median,2*unit);
  assert.equal(r.reliable,2*unit);
  assert.ok(Math.abs(r.chance-(1-.88**2))<1e-12);
  assert.equal(r.mean,two.drops*unit);
});
test('The 90% lower bound holds across Founder tiers',()=>{
  const M=require('../web/static/js/game-models');
  for(const points of M.founderPoints.slice(1)){
    const plan=M.founderPlan(points,0,0,8),r=D.supplyBank(plan,100,1);
    assert.ok(D.supplyBank(plan,100,r.reliable).chance>=.9-1e-12);
    assert.ok(D.supplyBank(plan,100,r.reliable+1).chance<.9);
    assert.ok(r.min<=r.reliable&&r.reliable<=r.median&&r.median<=r.max);
  }
});

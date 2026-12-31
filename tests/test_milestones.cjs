'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../web/static/js/milestones');
const T=require('../web/static/js/telescope');
const P=require('../web/static/js/progression');
const S=require('../web/static/js/statues');

test('ore costs start at five and apply each increment after the threshold row',()=>{
  let price=5,step=1;
  for(let i=0;i<86;i++){
    assert.equal(P.oreCost(i,1),price);
    assert.equal(P.oreCost(i,.636417),Math.floor(price*.636417));
    step+=({9:1,13:1,17:1,21:6,37:18,45:40,57:140,65:1000})[i]??0;
    price+=step;
  }
});
test('World 4 uses the gilded effect for tiers above one',()=>{
  const tier=Array(9).fill(2);
  const known=S.compare(tier,2,2,0);
  tier[2]=3;
  const higher=S.compare(tier,2,2,0);
  assert.deepEqual(higher.rows,known.rows);
  assert.equal(higher.rows[0].from,.108);
});
test('notice cap exceptions, missing steps across tiers and reward rounding',()=>{
  const s={fishing_notices_array:Array(23).fill(0),fishing_legendary_tribute_levels_array:Array(11).fill(0)};
  assert.equal(M.noticePlan(s,0,0).next,20);
  assert.equal(M.noticePlan(s,15,0).path.length,16);
  assert.ok(M.noticePlan(s,15,0).spend.every(x=>x>0));
  s.fishing_legendary_tribute_levels_array[9]=2;s.fishing_notices_array[21]=2;
  assert.equal(M.noticeCap(s,0,1),33);
  for(const id of [4,9,14,19])assert.equal(M.noticeCap(s,id,1),1);
  assert.equal(M.noticeCap(s,15,1),30);
  assert.deepEqual(M.rewards(1.05),[11,16,27,79]);
});
test('star levels respect discovery, cap, price tiers and affordability',()=>{
  assert.equal(M.stars.length,23);
  assert.equal(M.starPrice(M.stars[0],0),null);
  assert.equal(M.starPlan(M.stars[0],0,1,1e9,0).target,0);
  assert.equal(M.starPlan(M.stars[0],1,3,150,0).affordable,1);
  assert.equal(M.starPrice(M.stars[2],34),3e13);
  assert.equal(M.starPlan(M.stars[2],34,2,1e20,15).target,35);
});
test('telescope costs use named veins, extra currency, overrides and expanded caps',()=>{
  assert.equal(T.upgrades.length,38);
  const s={stars_regular_upgrades_array:Array(16).fill(0),stars_super_star_upgrades_array:Array(22).fill(0)};
  const row=T.upgrades[0];
  assert.deepEqual(T.price(row,0),{'Stone veins':1});
  assert.equal(T.price(row,4)['Super Stars'],10);
  assert.equal(T.price(row,18)['Wonderland veins'],25000000000000);
  assert.equal(T.price(row,7)['Beach veins'],16689);
  s.stars_regular_upgrades_array[8]=5;
  assert.equal(T.plan(s,T.upgrades[4],25).target,25);
  for(const r of T.upgrades){
    const costs=T.plan(s,r,50).costs;
    assert.ok(Object.keys(costs).every(k=>!k.includes('undefined')));
    assert.ok(Object.values(costs).every(v=>v>0&&Number.isFinite(v)));
  }
});
test('hand-ins share stock, maximize tokens and round each slot separately',()=>{
  const offers=[{id:2,amount:54,difficulty:0},{id:3,amount:70,difficulty:1},{id:3,amount:70,difficulty:1}];
  const result=M.handIns(1.05,1,offers,[0,0,649,418]);
  assert.equal(result.tokens,43);
  assert.deepEqual(result.fish.map(r=>r.left),[595,278]);
  const limited=M.handIns(1.05,1,offers,[0,0,649,100]);
  assert.equal(limited.tokens,27);
  assert.deepEqual(limited.slots,[1,2]);
  assert.equal(limited.fish[1].missing,40);
});
test('a pair can beat the highest individual payout and ties conserve fish',()=>{
  const offers=[{id:24,amount:20,difficulty:2},{id:24,amount:8,difficulty:1},{id:24,amount:10,difficulty:1}];
  assert.deepEqual(M.handIns(1,2,offers,{24:20}).slots,[2,3]);
  assert.deepEqual(M.handIns(1,2,offers,{24:10}).slots,[2]);
  assert.deepEqual(M.handIns(1,2,offers,{24:0}).slots,[]);
  assert.equal(M.handIns(1,1,offers,{24:20}),null);
  assert.equal(M.handIns(1,2,offers,{}),null);
  offers[0].difficulty=4;
  assert.equal(M.handIns(1,2,offers,{24:20}),null);
  offers[0].amount=0;
  assert.equal(M.handIns(1,2,offers,{24:20}).total,30);
});

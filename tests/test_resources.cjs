'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const R=require('../web/static/js/resource-plans');
const T=require('../web/static/js/telescope');
const C=require('../web/static/js/card-rolls');
const P=require('../web/static/js/progression');

test('rock IDs cover exactly 21 zones with two five-ore groups',()=>{
  const counts=T.veins.map(()=>0);
  P.materials.forEach((_,i)=>counts[R.zone(i)]++);
  assert.deepEqual(counts,[5,5,...Array(19).fill(4)]);
  assert.equal(R.zone(45),10);
  assert.equal(R.zone(85),20);
});
test('vein rolls gate research and quantize each chance before combining rocks',()=>{
  const s={ores_per_screen:12,vein_spawn_rate_multi:13.12311,vein_researched_array:8,
    vein_2x_spawn_array:7,obelisk_level:18};
  assert.equal(R.vein(s,0).chance,0);
  assert.equal(R.vein(s,0,true).chance,.1458);
  s.obelisk_level=19;
  assert.equal(R.vein(s,6).chance,.0437);
  assert.equal(R.vein(s,7).chance,.0218);
  assert.equal(R.vein(s,8).chance,0);
  assert.ok(Math.abs(R.vein(s,0).perScreen-(1-(1-.1458)**12))<1e-12);
});
test('generator budget uses stored fuel first and changes craft cost after level 31',()=>{
  const s={idols_array:{28:1}};
  const actual=R.generator(s,19,1,1654,0,0,100);
  assert.equal(actual.fuel,1495);
  assert.equal(actual.stock,159);
  assert.equal(actual.rows[0].covered,true);
  const r=R.generator(s,30,2,0,1e12,1e12,0);
  assert.equal(r.coalCost,50*r.rows[0].cost+40*r.rows[1].cost);
  assert.equal(r.gemCost,5*r.fuel);
  assert.equal(R.price({},31),50);
  assert.equal(R.generator(s,1,1,0,50,5,1).rows[0].covered,false);
});
test('coal upgrade pricing changes at level two and bonuses stop after index five',()=>{
  const s={idols_array:{12:3},void_fuel_grade:15};
  assert.equal(R.upgrades.length,16);
  assert.equal(R.upgrade(s,R.upgrades[4],2,37499).next,37500);
  assert.equal(R.upgrade(s,R.upgrades[4],2,37500).steps,1);
  assert.equal(R.upgrade(s,R.upgrades[4],2,0).cap,5);
  assert.equal(R.upgrade(s,R.upgrades[6],0,0).cap,10);
  assert.equal(R.upgrade({...s,void_fuel_grade:14},R.upgrades[4],2,0).next,0);
});
test('gilding uses all three costs across fifteen groups',()=>{
  let count=0;
  for(const [key,size] of Object.entries(C.sizes)){
    for(let i=0;i<size;i++){
      const row=R.gild(key,i);
      assert.equal(row.gold,25e6);
      assert.ok(row.pp>0&&row.gems>0);count++;
    }
  }
  assert.equal(count,421);
  assert.equal(R.gild('Ore',45).gems,500);
  assert.equal(R.gild('Bar',46).pp,2.5e12);
  assert.equal(R.gild('Pet',15).gems,125000);
  assert.equal(R.gild('Legendary fish',10).pp,1.1e18);
  assert.equal(R.gild('Vein',20).gems,2500000);
});
test('all tribute costs point to existing resources, combine without loss and skip completed stages',()=>{
  assert.equal(R.tributes.length,11);
  for(const prices of R.tributes){
    assert.deepEqual(prices.map(r=>r.level),[2,3]);
    for(const row of prices){
      assert.equal(row.costs.length,5);
      assert.ok(row.effects.length);
      for(const {currency,id,amount} of row.costs){
        if(currency!=='gems')assert.ok(id>=0&&id<{star:23,fish:44,bar:86,vein:21}[currency]);
        assert.ok(BigInt(amount)>0n);
      }
    }
    assert.equal(R.tributeCosts(3,prices).length,0);
    assert.equal(R.tributeCosts(2,prices).length,5);
  }
  const combined=R.tributeCosts(1,R.tributes[0]);
  assert.equal(combined.find(r=>r.currency==='gems').amount,150000n);
  assert.equal(combined.find(r=>r.currency==='fish').amount,90000000n);
});
test('legendary fish rolls check four cards, power rounding and Angler status',()=>{
  const s={fishing_regular_card_array:[3,3,4,2],angler_fuel_grade:9};
  assert.equal(R.legend(s,0,100,100).p,0);
  s.fishing_regular_card_array[3]=3;
  assert.equal(R.legend(s,0,99.4,100).p,0);
  assert.equal(R.legend(s,0,99.5,100).p,1/150000);
  s.is_drone_angler_equipped_and_fueled=true;
  assert.equal(R.legend(s,0,1000,100).p,9/125000);
});

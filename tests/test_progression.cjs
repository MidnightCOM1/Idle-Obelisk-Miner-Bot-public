const test=require('node:test');
const assert=require('node:assert/strict');
const p=require('../web/static/js/progression.js');

test('mining XP sums individually rounded increments and prestige has two gates',()=>{
  assert.equal(p.xpThreshold(1),0);
  assert.equal(p.xpThreshold(3),110);
  assert.equal(p.xpThreshold(189),192232461773873920);
  assert.deepEqual([19,20,30,188,200,201,230].map(x=>p.prestige(x,1,40)),
    [0,26,60,20624977,54293128,61796438,1526030941]);
});
test('gem upgrades follow shop order and the chest cap switches in world two',()=>{
  const s={worlds_unlocked:2,gem_upgrade_cap_increase:7,gem_upgrades_array:[17,12,12,9,3,9]};
  const rows=p.gemShop(s);
  assert.deepEqual(rows.map(r=>r.id),[0,4,5,1,2,3]);
  assert.equal(rows.reduce((sum,r)=>sum+r.cost,0),3150);
  assert.equal(p.gemShop({...s,worlds_unlocked:1})[3].cap,9);
});
test('regular upgrade thresholds, discounts, cap exceptions and all materials',()=>{
  const levels=Array(93).fill(1);
  levels[21]=3;levels[44]=3;levels[10]=10;
  const s={regular_upgrades_array:levels,bar_upgrade_cost_reduction:.5};
  const rows=p.upgradeList(s,190,2);
  assert.equal(rows.length,92);
  assert.equal(rows[20].cap,3);
  assert.equal(rows[43].cap,3);
  assert.equal(rows[49].ready,true);
  assert.equal(rows[50].ready,false);
  assert.equal(rows[50].cap,30);
  assert.equal(p.materials.length,86);
  assert.deepEqual(p.upgradeCost(s,2,10),{Tin:13,Copper:13});
  assert.deepEqual(p.upgradeCost(s,1,10),{Gold:65});
  for(const r of rows){
    const costs=p.upgradeCost(s,r.id,1);
    assert.ok(!Object.hasOwn(costs,'undefined'));
    assert.ok(Object.values(costs).some(x=>x>0));
  }
});
test('relic meter override, cumulative artifact levels and idol cap',()=>{
  assert.equal(p.relicRequirement(0),1000);
  assert.equal(p.relicRequirement(1),5655);
  assert.equal(p.artifactCost([0,1,3,5]),16);
  assert.equal(p.idolCost(0,5),10);
  assert.equal(p.idolCost(999,1),999);
});
test('infernal effects combine global and local counts',()=>{
  const rows=p.infernal({infernal_card_multi:2},[1,2,0,0,0,0,0,0,0,1]);
  assert.ok(Math.abs(rows[0].value-2.4)<1e-10);
  assert.equal(rows[9].value,2.04);
});
test('optional import rejects incomplete data and uses exact card categories',()=>{
  const rows=[['single_vars','lvl',22],['single_vars','xp',12000],['single_vars','gold',500],['single_vars','gems',200],
    ['chests','relicsEarnedTotal',5],['chests','relicChestDamageDone',750],
    ['artifacts','artifact_0',5],['currencies','bar_85',900],['currencies','ore_85',500],['stars','starsCollected_0',47],['cards','cardsBomb_0',3]];
  assert.throws(()=>p.readProgress(rows));
  for(let i=0;i<6;i++)rows.push(['arch','idol_crafts_of_this_rarity_'+i,i]);
  for(const name of p.categories)rows.push(name==='Legendary fish'?['fish','lvlCardLegoFish_0',4]:['cards','cards'+name+'_0',3]);
  const data=p.readProgress(rows);
  assert.equal(data.counts[7],1);
  assert.equal(data.counts.reduce((x,y)=>x+y),1);
  assert.equal(data.inventory.Neopolium,900);
  assert.equal(data.inventory.ores.Neopolium,500);
  assert.equal(data.inventory.stars[0],47);
  assert.equal(data.inventory.stars[1],null);
  assert.equal(data.inventory.gems,200);
  assert.equal(data.upgrades,4);
});

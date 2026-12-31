const test=require('node:test');
const assert=require('node:assert/strict');
const m=require('../web/static/js/game-models.js');
const s={drones_suit_level_array:[0,0,10],midas_fuel_grade:12,is_drone_midas_equipped:true,
  is_drone_midas_equipped_and_fueled:true,ores_per_screen:10,ore_sell_price_multi:5,
  obelisk_level:30,multi_rock_chance:0,ore_income_multi:1,golden_floor_chance:0,
  rainbow_floor_chance:0,golden_ore_chance:0};
const portal={branches:[{p:1,m:1}]};
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8);
test('ore base prices accumulate by index before the tier factor',()=>{
  let price=.05;
  for(let i=0;i<86;i++){
    near(m.orePrice(i),price*(i<26?1:1.3+(i-26)/5));
    price+=.03+i/100;
  }
  assert.equal(m.orePrice(86),null);
  assert.equal(m.orePrice(-1),null);
});
test('Midas requires equipment and stacks additive suit and fuel ratios',()=>{
  near(m.midas(s).ratio,3.56);
  near(m.midas(s,50).ratio,1.88);
  near(m.midas({...s,is_drone_midas_equipped_and_fueled:false}).ratio,.2);
  assert.equal(m.midas({...s,is_drone_midas_equipped:false},100).ratio,0);
  assert.equal(m.midas(s,101),null);
  assert.equal(m.midas({...s,midas_fuel_grade:null}),null);
});
test('new ore sales and automatic earnings are independent income streams',()=>{
  const plan=m.goldPlan(s,[10,0,1,2,-1,1,0],portal,1200);
  assert.equal(plan.unit,10);
  assert.equal(plan.sales,1000);
  assert.equal(plan.automatic,200);
  assert.equal(plan.combinedSeconds,3600);
  assert.equal(plan.autoSeconds,21600);
  assert.equal(m.goldPlan(s,[0,0,1,2],portal,1).autoSeconds,Infinity);
  assert.equal(m.goldPlan(s,[0,0,1,2],portal,0).autoSeconds,0);
});

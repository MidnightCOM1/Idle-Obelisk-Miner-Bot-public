const test=require('node:test');
const assert=require('node:assert/strict');
const {salvo}=require('../web/static/js/game-models.js');
const s={bomb_free_chance:20,bomb_cherry3x_chance:25,bomb_crit_chance:105,
  bomb_super_crit_chance:80,bomb_ultra_crit_chance:60,bomb_omega_crit_chance:10,
  workshop_array:Array(12).fill(5)};
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-9,x+' vs '+y);
const mean=rows=>rows.reduce((v,r)=>v+r.count*r.p,0);
test('shared Cherry is applied after free charges and never starts an empty volley',()=>{
  const v=salvo(s,7,1,5,{unlocked:true,chance:4});
  assert.deepEqual(v.uses,[{count:6,p:.75},{count:7,p:.25}]);
  near(mean(v.rewards),6.25*.04);
  assert.equal(salvo(s,7,0,5).bonus,0);
  assert.equal(salvo({...s,bomb_free_chance:25},7,1,0).uses[1].p,.3333);
  assert.equal(salvo(s,8,1,5).bonus,0);
  near(mean(salvo(s,8,1,5).rewards),1.25*1.5);
});
test('critical tiers conserve uses and split only the previous tier',()=>{
  const v=salvo(s,0,8,0);
  assert.equal(v.tiers[0].high,0);
  assert.equal(v.tiers[1].low,2);
  assert.equal(v.tiers[1].high,2);
  near(v.tiers[4].any,.48);
  near(v.tiers[4].mean,.48);
  near(v.tiers.reduce((sum,row)=>sum+row.mean,0),10);
  const forced=salvo({...s,bomb_super_crit_chance:0},0,8,0);
  assert.equal(forced.tiers[1].high,10);
  assert.equal(forced.tiers[4].any,0);
});
test('Fire All handles whole and fractional Battery and D20 payouts',()=>{
  assert.deepEqual(salvo(s,9,800,0).rewards,[{count:1,p:1}]);
  near(mean(salvo(s,9,400,0).rewards),.5);
  assert.deepEqual(salvo(s,10,8,0).rewards,[{count:0,p:.5},{count:25,p:.5}]);
  near(mean(salvo(s,10,16,5).rewards),31.25);
  assert.equal(salvo(s,1,1.5,0),null);
  assert.equal(salvo({...s,bomb_free_chance:100},1,1,0),null);
});
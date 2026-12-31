const test=require('node:test');
const assert=require('node:assert/strict');
const {craftBudget}=require('../web/static/js/farm-math.js');
const {transmuteGoal}=require('../web/static/js/game-models.js');
const s={bar_output_multi:1.75,free_craft_chance:0,ore_income_multi:1,
  bomb_of_plenty_multi:3,bomb_transmuter_multi:2,bomb_trans_apply_bop_chance:50,
  bomb_of_plenty_make_gold_chance:20,golden_ore_multi:2,obelisk_level:30};

test('Bulk crafting floors the batch once and budgets whole paid attempts',()=>{
  const plan=craftBudget(s,5,11,6,1,8);
  assert.equal(plan.output,3);
  assert.equal(plan.crafts,4);
  assert.equal(plan.over,1);
  assert.equal(plan.needed,20);
  assert.equal(plan.short,9);
  assert.equal(plan.seconds,4050);
  assert.equal(craftBudget(s,5,0,0,1,0).seconds,0);
  assert.equal(craftBudget(s,5,0,6,1,0).seconds,Infinity);
  assert.equal(craftBudget({...s,free_craft_chance:100},5,0,6,1,0),null);
});
test('Minimum order respects card factors, discounts and free craft effects',()=>{
  const data={...s,free_craft_chance:26,double_craft_chance:66,triple_craft_chance:54,craft_5x_chance:100};
  for(const mult of [1,1.5,2,4,5.25])for(const goal of [1,10000,666000,10000000]){
    const r=craftBudget(data,8,0,goal,mult,1);
    assert.ok(Math.floor(r.crafts*r.bulk)>=goal);
    assert.ok(Math.floor((r.crafts-1)*r.bulk)<goal);
    assert.equal(r.needed,r.crafts*8);
  }
});
test('Transmuter screens share one conversion and include only reachable outcomes',()=>{
  const plan=transmuteGoal(s,20,[1,2,1,1,1,0,10]);
  assert.equal(plan.chance,.5);
  assert.equal(plan.best,1);
  assert.equal(plan.worst,4);
  assert.equal(plan.average,2);
  assert.equal(plan.seconds,720);
  const forced=transmuteGoal(s,21,[1,2,1,1,1,1,0]);
  assert.equal(forced.best,2);
  assert.equal(forced.worst,2);
  assert.equal(forced.chance,0);
  assert.equal(forced.seconds,Infinity);
  assert.equal(transmuteGoal(s,10,[0,2,1,1,1,0,10]).best,Infinity);
  assert.equal(transmuteGoal(s,0,[0,2,1,1,1,0,0]).seconds,0);
  assert.equal(transmuteGoal(s,10,[1,2.1,1,1,1,0,10]),null);
});

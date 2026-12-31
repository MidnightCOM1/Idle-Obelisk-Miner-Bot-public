const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../web/static/js/game-models.js');
const s={bomb_free_chance:20,bomb_cherry3x_chance:10};
function banks(stock,rate=0,cap=1000){
  return M.bombNames.map((name,i)=>({stock:stock[i-7]??0,earned:t=>t*rate,cap}));
}
test('Fire All empties banks, adds free uses, and spends the shared pool once',()=>{
  const plan=M.rotation(s,banks([80,40,8,4]),1,4000,0,9);
  assert.deepEqual(plan.rows.map(r=>r.hits),[109,50,70,5]);
  assert.deepEqual(plan.rows.map(r=>r.bonus),[9,0,60,0]);
  assert.equal(plan.cherry,0);
  assert.equal(plan.runs,1);
});
test('empty banks defer Cherry consumption and keep unused stock',()=>{
  const plan=M.rotation(s,banks([0,8,0,1]),1,4000,0,7);
  assert.equal(plan.rows[3].bonus,19);
  assert.equal(plan.rows[2].empty,1);
  assert.equal(M.rotation(s,banks([0,8,0,0]),1,4000,0,7).cherry,19);
});
test('a late first run, interval boundaries and full-bank waste count correctly',()=>{
  const b=banks([0,0,0,0],.25,10);
  const plan=M.rotation(s,b,130/3600,60,60,0);
  assert.equal(plan.runs,2);
  assert.equal(plan.rows[0].spent,20);
  assert.equal(plan.rows[0].stock,2);
  assert.equal(plan.rows[0].blocked,10);
  assert.equal(M.rotation(s,b,1,1,0,0),null);
  assert.equal(M.rotation(s,b,1,60,4000,0).runs,0);
});
test('rotation uses a fixed interval only for matching phone workflows',()=>{
  const click=(template,clicks=1)=>({type:'click_template',template,clicks});
  const steps=['bomb_interface/gem_bomb_tpl','phone_cherry','bomb_interface/Battery_bomb_tpl','bomb_interface/D20_bomb_tpl']
    .flatMap(name=>[click(name),click('phone_fire_all',2)]);
  const wf={interval_s:600,steps:[click('phone_bomb_closed'),{type:'if',branches:[{condition:{
    kind:'template_visible',template:'bomb_interface/mode/fireall_mode_tpl'},steps}]},click('phone_bomb_open')]};
  assert.equal(M.phoneInterval(wf),600);
  assert.equal(M.phoneInterval({...wf,interval_variance_pct:20}),null);
  assert.equal(M.phoneInterval(null),null);
  steps[1]._disabled=true;
  assert.equal(M.phoneInterval(wf),null);
  steps.reverse();
  assert.equal(M.phoneInterval(wf),null);
});
const full={bomb_free_chance:0,bomb_cherry3x_chance:0,bomb_capacity:1000,bomb_cap_multiplier:2,
  obelisk_level:40,game_speed_multi:1,item_uptime_array:Array(30).fill(0),
  workshop_array:Array(12).fill(25),skill_tree_nodes_array:Array(34).fill(1)};
const options={mega:1,transmuter:1,founders:1};
test('refill shares exclude their own source and redistribute missing gem unlocks',()=>{
  const weights=M.refillWeights(full,10,0,1,1,0,1);
  assert.equal(weights[4],0);
  assert.equal(weights[10],0);
  assert.ok(Math.abs(weights.reduce((a,b)=>a+b)-1)<1e-12);
  assert.ok(Math.abs(weights[3]/weights[7]-1.2)<1e-12);
  const cow={...full,item_uptime_array:Array(30).fill(604801)};
  const early=M.refillWeights(cow,9,1,1,1,0,1);
  const late=M.refillWeights(cow,9,1,1,1,2,1);
  assert.ok(Math.abs(early[11]/early[1]-.3)<1e-12);
  assert.equal(late[11],late[1]);
});
test('Battery charges feed D20 during the same rotation, D20 feeds the next Battery',()=>{
  const r=M.rotation(full,banks([0,0,120,0]),1,4000,0,0,options);
  assert.equal(r.increases,.12);
  assert.equal(r.batteryPool,240);
  assert.equal(r.rows[3].spent,20);
  assert.equal(r.d20Pool,45);
  assert.equal(r.rows[2].stock,45/12);
  assert.equal(r.rows[3].stock,0);
  assert.equal(r.allocated.reduce((a,b)=>a+b),285);
});
test('Battery cap growth respects the multiplier, frozen capacity and forecast bounds',()=>{
  const initial=banks([0,0,1000,0]);
  const run=o=>M.rotation(full,initial,1,4000,0,0,o);
  assert.equal(run(options).capGain,2);
  assert.equal(run({...options,fixedCap:true}).capGain,0);
  assert.equal(run({...options,mega:3}),null);
  assert.equal(M.batteryCapacity({...full,bomb_capacity:3492,bomb_cap_multiplier:2.6037375},1),3494);
});

const test=require('node:test');
const assert=require('node:assert/strict');
const Farm=require('../web/static/js/farm-math.js');
const Models=require('../web/static/js/game-models.js');
function plan(options={},stats={},seconds=600){
  return Farm.checkIn(Models,{game_speed_multi:2,freebie_bank_cap:35,freebie_cooldown_seconds:420,
    lootbug_bank_cap:16,lootbug_spawn_rate:1,item_duration_multi:2,item_uptime_array:Array(30).fill(0),
    lootbug_and_elixir_uptime_array:Array(13).fill(0),bomb_capacity:100,bomb_recharge_speed:15,...stats},
    seconds/3600,{packs:34,next:30,bugs:15,elapsed:600,bombs:[0,0,0,99],watch:[],tick:0,fuel:[],lead:1,...options});
}
test('first loss follows the last available slot and respects countdown and lead time',()=>{
  const r=plan();
  assert.equal(r.banks[0].full,30);
  assert.equal(r.banks[0].loss,240);
  assert.equal(r.banks[0].lost,2);
  assert.equal(r.banks[1].full,300);
  assert.equal(r.banks[1].loss,900);
  assert.equal(r.banks[1].lost,0);
  assert.equal(r.check,179);
  assert.equal(plan({packs:35,next:0}).check,0);
  assert.equal(plan({packs:35,next:20.5,lead:0}).safe,20);
  assert.equal(plan({packs:35,next:30},{},30).banks[0].lost,1);
});
test('loaded fuel and timers follow the correct clocks and can be filtered out',()=>{
  const active=Array(30).fill(0),boosts=Array(13).fill(0);
  active[13]=80;boosts[9]=60;boosts[0]=100;
  const stats={item_uptime_array:active,lootbug_and_elixir_uptime_array:boosts};
  const options={fuel:[{active:true,seconds:50},{active:true,seconds:0},{active:false,seconds:10}]};
  const r=plan(options,stats);
  assert.equal(r.unknownTanks,1);
  assert.deepEqual(r.timers.map(t=>t.end),[25,50,60,80]);
  assert.equal(r.deadline,25);
  assert.equal(plan({...options,banksOnly:true},stats).deadline,240);
});
test('first blocked charge respects mid-cycle expiry and over-cap stock',()=>{
  const active=Array(30).fill(0);active[9]=3;
  const r=plan({watch:[0],banksOnly:true},{item_uptime_array:active});
  assert.equal(r.banks[0].full,1);
  assert.equal(r.banks[0].loss,2.5);
  assert.equal(r.safe,2);
  const full=plan({watch:[0],bombs:[0,0,0,102]});
  assert.equal(full.banks[0].full,0);
  assert.equal(full.banks[0].loss,1);
});
test('bad linked inputs stay visible as omissions instead of a zero deadline',()=>{
  const r=plan({packs:36,elapsed:1200,watch:[0],bombs:[0,0,0,NaN]});
  assert.deepEqual(r.missing,['rewards','lootall','recharge']);
  assert.equal(r.check,null);
  assert.equal(plan({lead:-1}),null);
});

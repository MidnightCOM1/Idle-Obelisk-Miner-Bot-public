const test=require('node:test');
const assert=require('node:assert/strict');
const {freebieChallenge:plan,reward}=require('../web/static/js/farm-math.js');
const s={freebie_gems_bonus:11,freebie_5x_chance:10,stonks_chance:1,stonks_multi:1.2,
  super_stonks_chance:10,super_stonks_multi:2,ultra_stonks_chance:5,ultra_stonks_multi:25,
  freebie_refresh_chance:0,game_speed_multi:1,freebie_cooldown_seconds:3600,lootbug_spawn_rate:1};
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-10,x+' vs '+y);
test('Gem credit counts base jackpots and a separate Stonks channel',()=>{
  near(plan(s,8,55,1).hit,.1+.9*.01);
  near(plan(s,8,56,1).hit,.01);
  near(plan(s,8,100,2).hit,1-.99**2*(1-.1**2));
  near(plan(s,8,100,1).mean,reward(s,1).gems);
  const guaranteed=plan({...s,freebie_5x_chance:100,stonks_chance:0},8,100,20);
  assert.equal(guaranteed.high,2);
  assert.equal(guaranteed.median,2);
});
test('Relic challenge ignores other channels and uses partial rounding',()=>{
  near(plan(s,85,12,1).hit,.01);
  near(plan(s,85,13,1).hit,.001);
  near(plan(s,85,25,1).hit,.00005);
  near(plan(s,85,5000,1).mean,reward(s,1).extraRelics);
  const mixed={...s,stonks_chance:100,super_stonks_chance:0,stonks_multi:1.25};
  near(plan(mixed,85,13,1).hit,.5);
  near(plan(mixed,85,26,2).hit,.25);
  near(plan(mixed,85,25,2).hit,.75);
});
test('Ultra rolls share the tier and apply three separate channel checks',()=>{
  const mixed={...s,stonks_chance:50};
  near(plan(mixed,89,1,1).hit,.005*7/8);
  near(plan(mixed,89,2,1).hit,.005*.5);
  near(plan(mixed,89,3,1).hit,.005/8);
  near(plan(mixed,89,4,1).hit,0);
  near(plan(mixed,89,5,2).hit,.005**2*7/64);
  assert.equal(plan({...s,super_stonks_chance:0},89,5,999).median,null);
});
test('Instant refresh can finish a multi-hit target within one consumed pack',()=>{
  const forced={...s,stonks_chance:100,super_stonks_chance:100,ultra_stonks_chance:100,freebie_refresh_chance:50};
  near(plan(forced,89,5,1).hit,.5);
  assert.equal(plan(forced,89,5,1).median,1);
  assert.equal(plan(forced,89,5,1).high,2);
  const relic={...forced,stonks_chance:50,super_stonks_chance:0};
  near(plan(relic,85,24,1).hit,2/9);
  near(plan(relic,85,24,2).hit,1-1/9-2*4/27);
});
test('Minimum whole pack thresholds and edge cases',()=>{
  for(const [id,goal] of [[8,100],[85,5000],[89,5]]){
    const r=plan(s,id,goal,0);
    assert.equal(r.hit,0);
    assert.equal(plan(s,id,0,0).hit,1);
    for(const [n,p] of [[r.median,.5],[r.high,.95]]){
      assert.ok(plan(s,id,goal,n).hit>=p);
      assert.ok(plan(s,id,goal,n-1).hit<p);
    }
  }
  assert.equal(plan(s,8,1.2,1),null);
  assert.equal(plan({...s,freebie_refresh_chance:100},89,1,1),null);
});

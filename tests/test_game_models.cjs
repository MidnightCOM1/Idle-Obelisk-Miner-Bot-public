const test=require('node:test');
const assert=require('node:assert/strict');
const m=require('../web/static/js/game-models.js');
test('higher critical tiers require earlier hits',()=>{
  const s={bomb_damage:100};
  for(const tier of ['','super_','ultra_','omega_']){
    s['bomb_'+tier+'crit_chance']=50;
    s['bomb_'+tier+'crit_damage']=2;
  }
  assert.equal(m.attack(s,'bomb').omega,1/16);
  assert.equal(m.attack(s,'bomb').hit,300);
  s.bomb_crit_chance=0;
  assert.equal(m.attack(s,'bomb').hit,100);
});
test('rainbow veins include the golden multiplier',()=>{
  const r=m.variants({golden_vein_chance:50,golden_vein_multi:5,rainbow_vein_chance:10,rainbow_vein_multi:20},'vein',100,['golden','rainbow']);
  assert.equal(r[1].count,5);
  assert.equal(r[1].average,7.75);
});
test('dock tick multiplication, multiple catches and cap',()=>{
  const s={fishing_tick_speed:3600,fishing_double_tick_chance:100,fishing_triple_tick_chance:0,fishing_5x_tick_chance:0};
  assert.equal(m.fish(s,300,5,342,100).catches,6.84);
  assert.equal(m.fish(s,300,5,1000,100).catchRate,9.99);
});
test('fuel consumption includes the save chance and duration',()=>{
  const s={coal_generation_seconds:60,coal_fuel_duration_multi:2,coal_fuel_save_chance:50};
  assert.deepEqual(m.fuel(s,3600,3,2,4,60),{cycles:60,produced:180,used:120,breakEven:2});
});
test('sticker caps and flat rewards',()=>{
  assert.equal(m.sticker(0,151).value,75);
  assert.equal(m.sticker(1,151).value,150);
  assert.equal(m.sticker(11,150).value,3);
});
test('net goals allow spending and completed goals',()=>{
  assert.equal(m.trend(150,100,2,200).eta,Infinity);
  assert.equal(m.trend(0,200,2,100).eta,0);
  assert.equal(m.trend(50,150,2,300).eta,3);
  assert.equal(m.chanceOf(2,50),.75);
  assert.equal(m.attempts(100,50),200);
});

test('v2.2.66 Obelisk caps and the level 60 transition',()=>{
  const s={obelisk_timer_add:13,obelisk_armor_reduction:.2};
  assert.deepEqual(m.obelisk(s,0),{hp:100000,armor:5,timer:390,gems:50});
  assert.equal(m.obelisk(s,59).gems,640);
  assert.equal(m.obelisk(s,60).gems,25000);
  assert.equal(m.obelisk(s,60).hp,Math.floor(100000*2.8**60*30));
  assert.deepEqual(m.obelisk(s,76),m.obelisk(s,75));
  assert.equal(m.gameRound(4.5,25),4);
  assert.equal(m.gameRound(4.5,26),5);
});
test('armor is applied before nested crits, with a zero floor',()=>{
  const s={pickaxe_damage:10};
  for(const t of ['','super_','ultra_','omega_']){
    s['pickaxe_'+t+'crit_chance']=t?0:100;
    s['pickaxe_'+t+'crit_damage']=3;
  }
  assert.equal(m.attack(s,'pickaxe',4).hit,18);
  assert.equal(m.attack(s,'pickaxe',15).hit,0);
});
test('Golden floor is independent of Rainbow and only Galactic permits Prismatic',()=>{
  const s={golden_floor_chance:0,golden_floor_multi:5,rainbow_floor_chance:50,rainbow_floor_multi:2,
    galactic_floor_chance:50,galactic_floor_multi:3,prismatic_floor_chance:50,prismatic_floor_multi:4};
  const r=m.floors(s,100);
  assert.deepEqual(r.rows.map(row=>row.count),[50,25,12.5]);
  assert.equal(r.average,4.75);
});
test('all fishing dock tiers use sequential rating growth and threshold reductions',()=>{
  const s={skill_tree_nodes_array:{51:1},fishing_enhance_array:{10:2},fishing_legendary_tribute_levels_array:{5:2},
    fishing_rod_power:29.4,fishing_drone_power:3,fishing_drone_multiplier:1,fishing_tier2_dock_multi:2};
  assert.deepEqual([0,1,2,3].map(i=>m.rating(0,i)),[100,170,290,490]);
  assert.deepEqual([0,1,2,3].map(i=>m.rating(6,i)),[27705,47085,80055,136080]);
  assert.deepEqual([0,1,2,3].map(i=>m.rating(10,i)),[898185,1526925,2595765,4412805]);
  assert.equal(m.dockTicks(s,5),25);
  assert.equal(m.dockTicks(s,6),33);
  assert.equal(m.dockPower(s,6,true,2),70);
  assert.ok(Math.abs(m.fish({...s,fishing_tick_speed:3600},60,1,950,100).catchRate-9.495)<1e-10);
});
test('opening stored chests, suit refills and pet level denominator',()=>{
  assert.equal(m.chestRolls({gem_upgrades_array:[0,0,12],chest_double_chance:100}),13);
  assert.equal(m.suitSeconds({chain_fuel_grade:10,game_speed_multi:2,coal_fuel_duration_multi:2},'chain'),330);
  assert.equal(m.petOdds(7,50,1.4,0).denominator,250);
});

test('archaeology sums rounded XP costs separately',()=>{
  assert.deepEqual(m.digXP(0,3,2),{next:12,left:43});
  assert.deepEqual(m.digXP(1,2,14),{next:15,left:1});
});

test('pickaxe threshold uses full hits and subtracts armor before doubling',()=>{
  const s={pickaxe_attack_speed_per_second:1.2};
  for(const t of ['','super_','ultra_','omega_']){
    s['pickaxe_'+t+'crit_chance']=t?0:100;
    s['pickaxe_'+t+'crit_damage']=2;
  }
  assert.equal(m.requiredDamage(s,{timer:2,hp:100,armor:8}),33);
});

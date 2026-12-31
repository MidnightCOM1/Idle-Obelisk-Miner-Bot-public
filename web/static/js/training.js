// Christmas training: save key, display name, base, growth, normal cap, wave.
// Game v2.2.66 training_get_stats. No fork or prerequisite is auto-selected.
const training = [
  ["vitality", "Vitality", 40, 1.15, 30, 1],
  ["strength", "Strength", 80, 1.15, 20, 1],
  ["swiftness", "Swiftness", 110, 1.2, 20, 1],
  ["toughness", "Toughness", 300, 1.2, 15, 3],
  ["prospector", "Prospector", 220, 1.2, 25, 3],
  ["keen_eye", "Keen Eye", 240, 1.2, 15, 3],
  ["precision", "Precision", 200, 1.2, 25, 3],
  ["elf_employees", "Elf Employees", 700, 1.2, 15, 6],
  ["bigger_barrels", "Shiny Decorations", 500, 1.25, 10, 6],
  ["armor_shred", "Armor Shred", 650, 1.25, 10, 6],
  ["ferocity", "Ferocity", 800, 1.2, 25, 6],
  ["footwork", "Footwork", 1100, 1.2, 20, 9],
  ["grit", "Miner's Grit", 1000, 1.25, 15, 9],
  ["bloodlust", "Bloodlust", 900, 1.25, 15, 9],
  ["weary_enemies", "Weary Enemies", 1100, 1.25, 15, 9],
  ["juggernaut", "Juggernaut", 8000, 1.0, 1, 13],
  ["golden_touch", "Golden Touch", 10000, 1.0, 1, 13],
  ["berserker", "Berserker", 5000, 1.0, 1, 13],
  ["executioner", "Executioner", 7000, 1.0, 1, 13],
  ["gingerbread_armor", "Gingerbread Armor", 4000, 1.2, 15, 15],
  ["dowsing_bells", "Dowsing Bells", 6000, 1.25, 10, 15],
  ["recovery", "Recovery", 1800, 1.2, 20, 15],
  ["ice_plating", "Ice Plating", 3000, 1.25, 10, 15],
  ["quick_step", "Quick Step", 11000, 1.2, 20, 18],
  ["family_business", "Family Business", 9000, 1.2, 20, 18],
  ["lighter_blade", "Lighter Blade", 17000, 1.2, 15, 18],
  ["enemy_of_christmas", "Enemy of Christmas", 15000, 1.2, 20, 18],
  ["bigger_body", "Bigger Body", 35000, 1.2, 20, 22],
  ["bauble_knuckles", "Bauble Knuckles", 40000, 1.2, 20, 22],
  ["power_sap", "Power Sap", 44000, 1.2, 20, 22],
  ["gingerbread_leech", "Gingerbread Leech", 48000, 1.2, 20, 22],
  ["krampus_armor", "Krampus Armor", 150000, 1.2, 15, 26],
  ["twisted_tools", "Twisted Tools", 120000, 1.2, 15, 26],
  ["songbirds_melody", "Songbird's Melody", 160000, 1.2, 20, 26],
  ["yule_power", "Yule Power", 140000, 1.2, 20, 26],
  ["magic_hat", "Magic Hat", 600000, 1.2, 10, 30],
  ["snowy_warehouse", "Snowy Warehouse", 500000, 1.2, 15, 30],
  ["enchanted_coal", "Enchanted Coal", 575000, 1.2, 15, 30],
  ["healing_cookies", "Healing Cookies", 525000, 1.2, 20, 30],
];

// event_get_wave_rewards and event_get_corrupted_rewards, Android v2.2.66.
// Wave followed by currency / subtype / amount triples. The first three
// slots require World 1. The others require Worlds 2, 3 and 4 respectively.
const EventRewards=(()=>{
  const tracks=[
    [
      [5,5,0,100,9,12,15,12,0,25,9,8,30,9,25,1,9,26,1],
      [10,16,0,5,9,13,10,15,0,50,23,0,10,9,17,10,9,23,1],
      [15,5,0,150,17,2,1,12,0,50,9,9,30,9,20,5,9,22,1],
      [20,9,13,20,9,12,25,15,0,75,9,8,60,9,16,20,9,25,2],
      [25,16,0,10,17,1,1,13,0,1,23,0,20,9,22,1,9,26,2],
      [30,5,0,200,9,12,40,15,0,125,9,8,100,9,17,30,9,22,2],
      [35,9,13,40,17,0,2,12,0,75,23,0,40,9,20,10,9,23,2],
      [40,16,0,15,9,12,60,15,0,150,9,14,2,9,27,1,9,26,3],
      [45,5,0,250,17,2,1,12,0,100,9,8,125,9,16,40,9,25,3],
      [50,16,0,25,-1,0,1,-2,0,1,13,0,2,9,17,100,9,23,3],
      [60,9,13,60,9,12,80,15,0,175,23,0,60,9,25,3,9,22,3],
      [70,5,0,300,17,2,1,12,0,125,9,15,3,9,27,2,17,10,2],
      [80,16,0,30,9,12,100,15,0,200,9,8,150,9,23,2,9,26,4],
      [90,5,0,350,17,1,2,12,0,150,23,0,80,9,20,15,9,25,5],
      [100,16,0,50,14,0,1,-3,0,1,9,12,125,9,24,1,17,9,3]
    ],
    [
      [50,16,0,5,17,1,1,12,0,200,9,19,5,9,17,150,9,28,2],
      [75,16,0,7,5,0,400,13,0,1,9,20,1,9,25,3,9,23,2],
      [100,16,0,10,9,12,200,9,27,2,9,18,10,17,0,2,13,0,5],
      [150,16,0,15,5,0,800,15,0,500,9,8,300,17,7,3,9,26,3],
      [200,16,0,20,17,1,2,9,14,10,23,0,400,9,17,400,17,2,5],
      [250,16,0,25,9,13,100,12,0,400,9,16,5,9,27,3,9,22,10],
      [300,16,0,30,9,12,400,15,0,750,17,1,3,9,22,3,9,28,10],
      [400,16,0,40,5,0,2500,12,0,1000,17,0,3,9,24,1,9,23,5],
      [500,16,0,50,14,0,1,9,25,2,23,0,1000,9,23,5,9,26,10]
    ]
  ];
  const special={'-1.0':'Event miner skin','-2.0':'Event Lootbug skin','-3.0':'Event bag skin'};
  function project(track,world,highest,target,claims){
    const data=tracks[track];
    if(![0,1].includes(track)||![world,highest,target].every(Number.isSafeInteger)||
       world<1||highest<0||target<highest||!Array.isArray(claims)||claims.length!==data.length||
       !claims.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=6))return null;
    const available=Math.min(6,world+2);
    const labels=typeof module==='undefined'?Obelisks.names:require('./obelisk').names;
    const totals={ready:new Map(),future:new Map(),locked:new Map()};
    const rows=data.map(([wave,...values],i)=>{
      const slots=[];
      for(let j=0;j<6;j++){
        const [type,id,amount]=values.slice(3*j,3*j+3);
        const key=type+'.'+id,name=labels[key]??special[key];
        const state=j<claims[i]?'claimed':wave>target?'later':j>=available?'locked':wave<=highest?'ready':'future';
        const sum=totals[state];
        if(sum)sum.set(name,(sum.get(name)??0)+amount);
        slots.push({name,amount,state,world:Math.max(1,j-1)});
      }
      return {wave,slots};
    });
    return {rows,totals,available,next:rows.find(r=>r.wave>highest)?.wave??null};
  }
  function counters(event){
    return tracks.map((track,t)=>track.map(([wave],i)=>{
      const n=event[(t?'corruptedRewardsClaimed':'waveRewardsClaimed')+'['+i+']'];
      if(t&&event['corruptedRewardsWaves['+i+']']!==wave)return null;
      return Number.isInteger(n)&&n>=0&&n<=6?n:null;
    }));
  }
  return {tracks,project,counters};
})();
const EventTraining=(()=>{
  // training_get_stats and training_is_connected. A single qualifying
  // parent opens the node. Requirements apply to levels already owned.
  const parents=[[],[0],[0],[1],[1],[2],[2],[3],[4],[5],[6],[7],[8],[9],[10],
    [11,12],[11,12],[13,14],[13,14],[15,16],[15,16],[17,18],[17,18],
    [19,20],[19,20],[21,22],[21,22],[23],[24],[25],[26],[27],[28],[29],[30],[31],[32],[33],[34]];
  const rivals={15:16,16:15,17:18,18:17};
  function gate(i,levels,wave,corrupt,selected){
    const [,title,,,normal,minWave]=training[i];
    const max=corrupt&&i===0?99:normal;
    const needed=i<=2||i>=19&&i<=22?1:i===4||i===5?3:i>=15&&i<=18?10:5;
    const rival=rivals[i];
    const unmet=[];
    if(minWave>=26&&!corrupt)unmet.push('Corrupted mode');
    if(!Number.isInteger(wave)||wave<minWave)unmet.push('Wave '+minWave);
    if(parents[i].length&&!parents[i].some(j=>levels[j]>=needed)){
      unmet.push(parents[i].map(j=>training[j][1]+' '+needed).join(' or '));
    }
    if(rival!==undefined&&(levels[rival]>0||selected[rival]))unmet.push('Exclusive with '+training[rival][1]);
    return {title,max,unmet};
  }
  function price(node,level,obelisk){
    const value=node.base*node.growth**level,floor=Math.floor(value);
    return obelisk<=25&&value-floor===.5?floor+floor%2:Math.round(value);
  }
  // Per-level changes from training_get_stats, in the same order as training.
  const effects=[
    {hpMax:4},{attack:1},{attackDelay:-.02},{armor:1},{goldGain:3},{accuracy:1},
    {critChance:1},{autoChance:.5},{goldenChance:.5},{enemyArmor:-1},{critMult:.05},
    {dodge:1},{tapDamage:1},{lifesteal:.3},{enemyAttack:-1},{hpMax:80},
    {goldMultSeparate:20},{attackDelay:-.25},{critMult:.5},{hpMax:3,armor:1},
    {goldGain:5,spawnDelay:-.2},{hpRegen:.2},{enemyCritMult:-.05},
    {dodge:.5,accuracy:.5},{autoChance:.5,refineSpeed:2},{attackDelay:-.03,attack:1},
    {attack:2,critChance:1},{hpMax:8},{tapDamage:1,spawnDelay:-.1},
    {enemyAttack:-1,enemyCritMult:-.02},{lifestealAmount:.5,enemyAttackDelay:.02},
    {hpMaxMult:5,armor:2},{tapDamageMult:5,goldMult:3},{attack:4,enemyAttack:-2},
    {attackMult:3,hpRegen:.5},{hpMaxMult:10,dodge:.5},{goldenMultPercent:5},
    {attack:5,critMult:.1},{hpRegen:1,lifesteal:.1}
  ];
  function bonuses(levels,buys,corrupt,bars,extras,snow){
    const before={},after={};
    for(const [i,changes] of effects.entries()){
      const n=levels[i],m=buys[i],limit=corrupt&&i===0?99:training[i][4];
      if(!Number.isInteger(n)||!Number.isInteger(m)||n<0||m<0||n+m>limit||
         (n+m>0&&((!corrupt&&training[i][5]>=26)||
          (i in rivals&&levels[rivals[i]]+buys[rivals[i]]>0))))return null;
      for(const [key,value] of Object.entries(changes)){
        before[key]=(before[key]||0)+n*value;
        after[key]=(after[key]||0)+(n+m)*value;
      }
    }
    for(const source of [bars,snow]){
      if(!source)continue;
      for(const [total,extra] of [[before,source.before],[after,source.after]]){
        for(const [key,value] of Object.entries(extra))total[key]=(total[key]||0)+value;
      }
    }
    // event_get_gold_mult. King's Ransom has its own factor.
    if(extras)for(const total of [before,after]){
      for(const [key,value] of Object.entries(extras.changes))total[key]=(total[key]||0)+value;
    }
    for(const b of [before,after]){
      b.goldFactor=(1+b.goldGain/100)*(1+b.goldMult/100)*(1+b.goldMultSeparate/100)*(1+(b.goldMultRansom||0)/100);
    }
    return {before,after};
  }
  return {gate,price,training,effects,bonuses};
})();
const EventBars=(()=>{
  const names=['Bauble','Cookie','Gingerbread','Sleigh Bell','Gem','Holly'];
  // upgrades_get_types: key, name, bar, base, normal cap (0 = Corrupted only),
  // effect, amount, Corrupted cap, linear step, Corrupted base, Corrupted amount.
  const rows=[
    ['tap_damage','Sharper Pickaxe',0,2,10,'tapDamage',1,10,0,2,2],
    ['auto_chance','Spirit Pick',0,4,12,'autoChance',1,18],
    ['stone_edge','Glass Edge',0,3,15,'attack',1,20],
    ['tinsel_wrap','Tinsel Wrap',0,2,15,'hpMax',4,20],
    ['auto_refine_bauble','Auto Refine',0,10,1,'',1],
    ['bauble_shell','Bauble Shell',0,10,0,'armor',1,15],
    ['player_attack','Honed Blade',1,2,10,'attack',2,15],
    ['refine_speed','Hot Coals',1,3,10,'refineSpeed',10],
    ['sugar_rush','Sugar Rush',1,3,15,'critChance',1],
    ['cookie_jar','Cookie Jar',1,5,5,'goldGain',7,15],
    ['auto_refine_cookie','Auto Refine',1,10,1,'',1],
    ['cookie_feast','Cookie Feast',1,12,0,'hpMax',6,8],
    ['max_resources','Deep Veins',2,3,6,'maxResources',1],
    ['refinery_capacity','Gilded Ore',2,3,10,'goldenChance',.5],
    ['ginger_snap','Ginger Snap',2,4,15,'critMult',.05,20],
    ['candy_cane_divining','Candy Cane Rod',2,7,5,'spawnDelay',-.4],
    ['auto_refine_gingerbread','Auto Refine',2,10,1,'',1],
    ['stale_gingerbread','Stale Gingerbread',2,15,0,'enemyAttack',-1,10],
    ['gold_gain','Lucky Ledger',3,3,10,'goldGain',10],
    ['jade_skin','Brass Plating',3,4,10,'armor',1,15],
    ['reindeer_fang','Reindeer Fang',3,8,5,'hpRegen',.4,15],
    ['jingle_step','Jingle Step',3,6,8,'attackDelay',-.02],
    ['auto_refine_sleigh_bell','Auto Refine',3,10,1,'',1],
    ['jingle_dodge','Jingle Dodge',3,8,0,'dodge',.5,15],
    ['boon_offering','Gem Offering',4,10,5,'',1,10,5,25],
    ['gemmed_blade','Gemmed Blade',4,2,10,'attack',5,15],
    ['gem_heart','Gem Heart',4,3,10,'hpMax',15,15],
    ['gilded_purse','Gilded Purse',4,3,5,'goldGain',20,10],
    ['gem_pick','Gem Fang',4,5,10,'lifesteal',.3],
    ['gem_shatter','Gem Seeds',4,7,10,'spawnRate',3],
    ['auto_refine_gem','Auto Refine',4,10,1,'',1],
    ['gem_vigor','Gem Vigor',4,50,0,'hpMaxMult',10,5,100],
    ['gem_fortune','Gem Fortune',4,100,0,'goldMult',5,10,100],
    ['holly_blade','Holly Blade',5,5,0,'attack',3,15],
    ['holly_wreath','Holly Wreath',5,6,0,'hpMax',8,12],
    ['holly_pick','Holly Pick',5,4,0,'tapDamage',4,10],
    ['holly_fortune','Holly Fortune',5,10,0,'goldMult',5,10],
    ['holly_heart','Holly Heart',5,15,0,'hpMaxMult',5,5],
    ['auto_refine_holly','Auto Refine',5,10,0,'',1,1]
  ];
  function catalog(corrupted){
    return rows.map(([key,title,bar,base,max,stat,amount,cap=max,step=0,cost=base,value=amount])=>({
      key,title,bar,stat,step,growth:1.4,max:corrupted?cap:max,
      base:corrupted?cost:base,amount:corrupted?value:amount
    })).filter(r=>r.max);
  }
  function project(corrupted,balances,levels,selected,obelisk,train){
    const price=(r,l)=>r.step?r.base+l*r.step:EventTraining.price(r,l,obelisk);
    const groups=[],before={},after={};
    const types=catalog(corrupted);
    for(let i=0;i<(corrupted?6:5);i++){
      const budget=balances[i];
      const nodes=types.filter(r=>r.bar===i).map(r=>({...r,level:levels[r.key],enabled:selected.has(r.key)}));
      if(!Number.isSafeInteger(budget)||budget<0||
          nodes.some(n=>!Number.isInteger(n.level)||n.level<0||n.level>n.max))return null;
      const result=train(nodes,budget,price);
      let toMax=0;
      for(const row of result.picks){
        const {stat,amount,level,buy,max}=row;
        row.next=level===max?null:price(row,level);
        if(row.enabled)for(let l=level;l<max;l++)toMax+=price(row,l);
        if(!stat)continue;
        before[stat]=(before[stat]||0)+level*amount;
        after[stat]=(after[stat]||0)+(level+buy)*amount;
      }
      groups.push({...result,toMax,shortfall:Math.max(0,toMax-budget)});
    }
    return {groups,before,after};
  }
  return {names,catalog,project};
})();
const EventExtras=(()=>{
  // boons_get_types, boons_get_overflow_effects and event_pets_get_types
  const boons=[
    ['ember_heart','Ember Heart',8,{hpMax:15}],
    ['whetstone','Whetstone Blessing',5,{attack:4}],
    ['iron_hide','Iron Hide',5,{armor:2}],
    ['miners_grit',"Miner's Grit",8,{tapDamage:3}],
    ['lucky_coin','Lucky Coin',5,{goldGain:15}],
    ['bellows_charm','Bellows Charm',5,{refineSpeed:15}],
    ['quickstep','Quickstep Wraps',3,{attackDelay:-.1}],
    ['hawk_eye','Hawk Eye',5,{critChance:3}],
    ['frost_ward','Frost Ward',3,{dodge:4}],
    ['spirit_pick','Helpful Wildlife',3,{autoChance:3}],
    ['deep_veins','Deep Veins',3,{maxResources:2}],
    ['frostbite_rune','Frostbite Rune',3,{enemyArmor:-2,enemyAttack:-1}],
    ['giants_might',"Giant's Might",3,{attack:5,hpMax:25}],
    ['executioner',"Executioner's Edge",3,{critMult:.5}],
    ['evergreen_sap','Evergreen Dew',3,{hpRegen:1}],
    ['titans_grip',"Titan's Grip",2,{tapDamage:8,autoChance:2}],
    ['dragon_heart','Dragon Heart',2,{hpMax:60,hpRegen:1}],
    ['storm_blade','Storm Blade',1,{attackDelay:-.3}],
    ['kings_ransom',"King's Ransom",1,{goldMultRansom:20,refineSpeed:25}],
    ['snow_crown',"Snow King's Crown",1,{attack:15,armor:4,critChance:5}]
  ];
  const entries=[
    ...boons.map(([key,...rest])=>['boonsPicked.'+key,...rest]),
    ['boonsOverflow','Overflow',1e12,{attack:2,hpMax:5}],
    ['pets.levels.jingle_bug','Jingle Bug',20,{goldGain:5},400,'monster kills'],
    ['pets.levels.coal_sprite','Coal Sprite',20,{goldenChance:.5},100,'ore nodes']
  ];
  function project(values,obelisk,corrupt){
    const changes=corrupt?{autoChance:20}:{},pets=[];
    let picks=0,remaining=0;
    for(const [key,name,max,effects,base,trigger] of entries){
      if(!corrupt&&key==='boonsOverflow')continue;
      const n=values[key];
      if(!Number.isInteger(n)||n<0||n>max)return null;
      if(key.startsWith('boonsPicked.')){
        picks+=n;
        remaining+=max-n;
      }
      for(const [stat,amount] of Object.entries(effects))changes[stat]=(changes[stat]||0)+amount*n;
      if(base){
        const roll=l=>EventTraining.price({base,growth:1.3},l-1,obelisk);
        let expected=0;
        for(let l=n;l>0&&l<max;l++)expected+=roll(l);
        pets.push({name,level:n,trigger,expected,odds:n&&n<max?roll(n):null});
      }
    }
    return {changes,pets,picks,remaining};
  }
  return {entries,project};
})();
const EventSnow=(()=>{
  // snowfall_get_upgrade_types: key, name, base, normal and Corrupted caps, effect, amount.
  const rows=[
    ['snowball','Snowball',100,1,1,'',0,'Unlock Snowball'],
    ['blizzard','Blizzard',2500,1,1,'',0,'Unlock Blizzard'],
    ['auto_catch','Snowflake Auto Catch',10,25,25,'',4,'Auto catch +4%'],
    ['flurry','Flurry',10,20,20,'',5,'Snowflake spawn rate +5%'],
    ['golden_flakes','Golden Snowflakes',100,15,25,'',2,'Golden chance +2%'],
    ['golden_multiplier','Golden Multiplier',250,10,20,'',1,'Golden multiplier +1×'],
    ['rainbow_flakes','Rainbow Snowflakes',500,10,20,'',1,'Rainbow chance +1%'],
    ['rainbow_multiplier','Rainbow Multiplier',1000,15,20,'',1,'Rainbow multiplier +1×'],
    ['frost_edge','Frost Edge',600,20,30,'attack',2],
    ['icy_pick','Icy Pick',100,10,30,'tapDamage',1],
    ['snow_coat','Snow Coat',150,25,35,'hpMax',6],
    ['icicle_strike','Icicle Strike',800,20,20,'critMult',.02],
    ['frost_vigor','Frost Vigor',5000,0,15,'hpMaxMult',2],
    ['frost_fury','Frost Fury',8000,0,15,'attackMult',2],
    ['frost_pick','Frost Pick',7000,0,10,'goldenMultPercent',4],
    ['frost_fortune','Frost Fortune',6000,0,10,'goldMult',3]
  ];
  function catalog(corrupt){
    return rows.map(([key,title,base,max,cap,stat,amount,description])=>({
      key,title,base,max:corrupt?cap:max,stat,amount,description,growth:key==='flurry'?1.25:1.4
    }));
  }
  function project(corrupt,budget,levels,selected,obelisk,train){
    const early=[1,3,9,18,34];
    const price=(r,l)=>r.key==='auto_catch'&&l<early.length?early[l]:EventTraining.price(r,l,obelisk);
    const nodes=catalog(corrupt).filter(r=>r.max).map(r=>({...r,level:levels[r.key],enabled:selected.has(r.key)}));
    if(!Number.isSafeInteger(budget)||budget<0||
       nodes.some(n=>!Number.isInteger(n.level)||n.level<0||n.level>n.max))return null;
    const result=train(nodes,budget,price);
    const before={},after={};
    let toMax=0;
    for(const row of result.picks){
      const {level,max,stat,amount,buy}=row;
      row.next=level===max?null:price(row,level);
      if(row.enabled)for(let l=level;l<max;l++)toMax+=price(row,l);
      if(stat){
        before[stat]=level*amount;
        after[stat]=(level+buy)*amount;
      }
    }
    return {...result,before,after,toMax,shortfall:Math.max(0,toMax-budget)};
  }
  return {catalog,project};
})();
if(typeof module!=='undefined')module.exports={...EventRewards,EventTraining,EventBars,EventExtras,EventSnow};

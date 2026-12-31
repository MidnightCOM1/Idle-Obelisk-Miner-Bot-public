'use strict';
// Android v2.2.66. Relics use buff_index, independently of menu order.
const Catalog=(()=>{
  const skills=[
    ["Lucky Strikes",1,0,null,1,"Pickaxe crit chance +5%, crit damage +15%"],
    ["Bigger Blasts",1,0,0,1,"Bomb damage +25%"],
    ["Ore Efficiency",1,0,0,1,"Double craft chance +5%"],
    ["Swing Harder",1,0,1,1,"Pickaxe damage +20%"],
    ["Ingot Intuition",1,0,2,1,"Pickaxe cost −10 bars"],
    ["All-Round Bomber",2,0,3,1,"Bombs: damage +40%, recharge +10%, crit chance +5%"],
    ["Arsenal Advancement",3,0,3,1,"Bombs: capacity +10, damage +10%, free chance +1%"],
    ["Easy Progressor",3,0,4,1,"Clear requirement −10%, prestige and ore sale ×1.2"],
    ["Wait My Crits Can Crit?",2,0,4,1,"Pickaxe super crit chance +10%"],
    ["PP Go Up",2,0,5,1,"Prestige points and XP +25%"],
    ["Gems & Chests",2,0,8,1,"Freebies: +1 gem, relic chest chance +1%"],
    ["Super Damage",4,0,9,1,"Pickaxe: damage +40%, crit damage +20%, radius +15%"],
    ["Just Wait Faster",4,0,10,1,"Freebie cooldown −60s"],
    ["Hefty Hammers",3,0,9,1,"Triple craft +5%, 10× craft +1%"],
    ["Relic Rampage",3,0,10,1,"Pickaxe damage +0.1% per relic chest opened"],
    ["Chronokeeper",5,0,13,1,"Double offline items and relics, freebie bank +1, bomb capacity +10"],
    ["Gem Bomb",5,0,14,1,"Gem bomb unlock, 3% chance of a gem"],
    ["Mechanical Evolution",7,0,13,1,"Drone suit upgrade cap +3"],
    ["Treasure Hunter",7,0,14,1,"Freebie relic chance +1%, plus +1% per 250 relic chests opened"],
    ["Demolition Expert",5,0,15,1,"Bombs: crit damage scales with crit chance, super crit +20%, free chance +3%"],
    ["Wait My Super Crits Can Crit?",5,0,16,1,"Pickaxe ultra crit chance +20%"],
    ["Auto-Bomber",10,0,19,1,"Auto-bomber unlock, including offline use"],
    ["Perfect Gold",10,0,20,1,"Golden floor ore multiplier +2"],
    ["Flamboyant Bombs",12,0,21,1,"Bombs: damage +150%, ultra crit +10%, capacity +5"],
    ["More Ore More Problems",12,0,22,1,"Two extra ores per screen, bar crafting cost −10%"],
    ["Free? That's A Great Price!",12,0,23,1,"Freebies: cooldown −60s, relic chance +2%, refresh +5%"],
    ["Wait My Ultra Crits Can Crit?",12,0,24,1,"Pickaxe damage +200%, omega crit chance +10%"],
    ["Do These Upgrades Ever End",18,0,25,1,"Artifact and workshop upgrade caps +1"],
    ["Optical Phenomenon",18,0,26,1,"Rainbow floor chance +1%"],
    ["Have You Tried Getting Luckier?",22,17,27,1,"Pet level-up chance +15%, chest meter ×15"],
    ["Stonks",22,17,28,1,"Stonks: +1% each for 200 gems, 20 items or 10 relics"],
    ["Gasoline Guzzler",25,18,29,1,"Fuel duration +20%, coal cycle −10s, coal capacity +25%"],
    ["I Have Wares, If You Have Coin",25,18,30,1,"Ore sale ×2, golden floor ×1.2"],
    ["Y'all Got Any More Of Them Veins?",28,19,31,1,"Veinmorpher bomb unlock"],
    ["Saving For A Rainy Day",28,19,32,1,"Freebie and Lootbug banks +2, Lootbug price −1 gem"],
    ["Who's Asking For All These Bars?",32,20,33,1,"Contracts: points +2, triple chance +8%, one extra refund per prestige"],
    ["I'm Running Out Of Creative Names",32,20,34,1,"Rainbow floor +1%, 10× craft +2%, bar craft cost −10%"],
    ["Tons Of Damage",36,23,35,1,"Pickaxe damage ×2, ultra crit +15%, XP +100%"],
    ["Ctrl+F 'Stars'",36,23,36,1,"Follow stars, regular and Super Star supernova multipliers +20%"],
    ["This Is Gonna Take A While..",40,26,37,1,"Polychrome cards unlock"],
    ["Three's A Crowd",40,26,38,1,"One additional mining drone"],
    ["Polychrome Power",50,26,39,1,"Per Polychrome card: +0.03× pickaxe damage, ore sale and XP"],
    ["Fishing With Friends",40,37,31,3,"Fishing drones +5, drone power +10%, fish income +3%"],
    ["Friendship Ended With Tier 1 Items",50,37,42,3,"Expert notice tier 2 items +2, item duration +15%, notice fish cost −10%"],
    ["Let's Pick Up The Pace",40,37,32,3,"Fishing ticks −2s, double +2%, triple +1%"],
    ["With This Fish I Summon Two More Fish",50,37,44,3,"Per fish card level: fish multiplier +1%, shiny chance +0.1%"],
    ["Block Bonker (Archaeology)",50,30,37,1,"Archaeology: damage and stamina +1% per best stage up to 100, speed mod +15"],
    ["Avada Keda- (Archaeology)",50,30,38,1,"Archaeology: ability duration +5, cooldown −10s, instant charge +3%"],
    ["Please Sir Don't Make Me Prestige Again",65,43,41,3,"More prestige contract refunds and +0.25% chance of 10× points"],
    ["Insane In The Vein Gain",70,44,48,3,"Polychrome vein multiplier +1, rainbow vein multiplier +6%"],
    ["Ctrl+C Ctrl+V Stars",75,45,49,3,"Orion cap +2, supernova multiplier +6%, 10× Super Star chance +1%"],
    ["Motley School",100,50,43,3,"Rod +10%, Abyss −2 ticks, tier 2 docks −1 tick, fishing drones +5"],
    ["Completionist Gatekeeper",100,50,45,3,"Per legendary fish: tier 2 power +3%, drone power +2%, Super Shiny +1%"],
    ["Flaming Veins",500,60,49,1,"Infernal vein cards unlock"],
    ["Astral Forge",500,60,50,1,"Infernal star cards unlock"],
    ["Leprechaun's Legacy",45,26,41,1,"Star, vein, golden floor and bomb recharge ×1.1"],
    ["Anyone Up Lootin' They Bugs",225,60,48,3,"Lootbug bank +3, loot multiplier +4%"],
    ["Call Of The Void",250,60,56,3,"Void portal base +5%, Void Drone grade cap +4"],
    ["Pond Yield",750,60,57,1,"Golden frog multiplier +0.001× per golden frog caught"],
    ["Frog Frenzy",750,62,57,3,"Frogger cap +2, triple frogs +1%, frog capacity +1"],
    ["Idle Obelisk Mincer",2000,64,59,1,"Pickaxe damage ×2.5, Scorpio cap +5, contract cap +2, workshop cap +1"],
    ["Why Are There Stars In My Mining Game",950,64,59,3,"Novagiant +5%, Supergiant chance +1%, Capricorn cap +3, Gemini cap +2"],
    ["I Buried It Here (55.251920, -6.483423)",950,64,59,3,"Golden portal +2%, galactic floor +2%, golden ore +1%, Chain cap +5"],
    ["Take it back now y'all",65,30,39,1,"Online auto-prestige unlock"],
    ["Portal Schmortal",12345,70,61,1,"Galactic portal +1%, void portal +5%, Void Drone cap +20"],
    ["Mess With The Bull",23456,70,62,1,"Minotaur cap +3, galactic portal multiplier +10%, prismatic floor +3%"],
    ["Straight Outta Yanille",34567,71,60,1,"Mana regen +10%, shiny and brittle essences +1% each"],
    ["Fronks",99999,72,66,1,"Massive frog chance +2% after a Big Frog roll"],
    ["Ctrl+S Stars",100,55,48,1,"Wish for a Star unlock to lock a star floor"],
    ["Look Mom, No Hands!",44444,72,66,1,"Online automatic spell casting unlock"]
  ];
  const challenges=[
    ["Bar Upgrade Costs -5%","c",10,3],
    ["Chain Bomb Amount +1","c",10,3],
    ["Pickaxe Super Crit Damage +10%","c",10,3],
    ["Exp Gain & PP Gain +10%","c",10,3],
    ["Bomb Capacity +3","c",20,1],
    ["Bomb Crit Damage +20%","c",10,3],
    ["Pickaxe Damage Per Challenge Complete +1%","c",10,3],
    ["Skill Bit Chance +1%","c",20,1],
    ["Ore Sell Price +15%","c",10,3],
    ["Double Craft Chance +3%","c",10,3],
    ["Bomb Super Crit Chance +25% Bomb Ultra Crit Chance +5%","c",30,1],
    ["Pickaxe Dmg Per Skill-Tree Node Unlocked +1%","c",10,3],
    ["Pickaxe Super Crit Chance +2%","c",10,3],
    ["Obelisk Armor -12%","c",30,1],
    ["Golden Vein Multi +5%","c",10,3],
    ["Pickaxe and Bomb Super Crit Chance +2%","c",10,3],
    ["Bar Craft Costs -5%","c",10,2],
    ["Gems From Freebie Pack +1","c",10,1],
    ["Pickaxe Damage Per Obelisk Level +2%","ec",10,3],
    ["Golden Floor Multiplier +1x","ec",10,2],
    ["Lootbug Spawn Rate +10%","ec",30,1],
    ["Banked Freebie Cap +1","ec",30,1],
    ["Super Star Spawn Rate +10%","ec",30,1],
    ["Pet Level Cap +1","ec",30,1],
    ["Rainbow Floor Multiplier +5%","ec",10,3],
    ["Bomb Ultra Crit Chance +4%","ec",10,3],
    ["Galactic Rainbow Chance +2%","ec",30,1],
    ["Super Star Supergiant Chance +1.50%","dc",10,1],
    ["Shiny Fish Multiplier +10%","dc",10,1],
    ["Golden Ore Chance +1%","dc",10,1],
    ["Star Supergiant Chance +2%","dc",10,1],
    ["Star Spawn Rate +10%","dc",10,1],
    ["Golden Frog Chance +1%","dc",10,1],
    ["Super Stonks Chance +1%","dc",10,1],
    ["Novagiant Combo Multi +20%","dc",10,1],
    ["Divine Relic Caps +2","dc",10,1],
    ["Unlock Item: Golden Starfruit","dc",10,1],
    ["Big Lootfrog Chance +0.50%","dc",10,1],
    ["All Stonks Multipliers 1.15x","dc",10,1],
    ["Dwarf Pet Cap +5 Prism Drone Grade Cap +5","dc",10,1],
    ["Archaeology Fragment Gain +10%","dc",10,1],
    ["Galactic Portal Multi +15%","dc",10,1],
    ["Star Radiant Multi +12%","dc",10,1],
    ["Infernal Card Multi +5%","dc",10,1],
    ["Minotaur Drone Grade Cap +3","dc",10,1],
    ["Blind Wizard Chance +1%","dc",10,1],
    ["Golden Void Portal Chance +10%","dc",10,1],
    ["Unlock Spell: Draconic Hoard","dc",10,1],
    ["Rainbow Ore Multi +12.5%","dc",10,1],
    ["Super Star Supergiant Multi +7.5%","dc",10,1],
    ["Arcanist Spell Power +4%","dc",10,1],
    ["All Shiny Essence Loot +2","dc",10,1]
  ];
  const workshop=[
    {"id":0,"name":"Unlock Bomb Of Plenty","cap":1,"obelisk":1,"world":1,"requires":null,"bars":[[1,50],[2,50],[3,50]],"growth":1.3,"base":0,"step":null,"unit":"unlock"},
    {"id":1,"name":"Basic & Chain Damage","cap":8,"obelisk":1,"world":1,"requires":null,"bars":[[2,50],[3,40],[4,30]],"growth":1.3,"base":1,"step":0.5,"unit":"x"},
    {"id":2,"name":"Unlock Experience Bomb","cap":1,"obelisk":2,"world":1,"requires":0,"bars":[[3,175],[4,150],[5,125]],"growth":1.3,"base":0,"step":null,"unit":"unlock"},
    {"id":3,"name":"Chain Bomb Amount","cap":4,"obelisk":2,"world":1,"requires":null,"bars":[[3,125],[4,100],[5,75]],"growth":1.3,"base":4,"step":1,"unit":""},
    {"id":4,"name":"Unlock Infinity Bomb","cap":1,"obelisk":3,"world":1,"requires":2,"bars":[[4,350],[5,300],[6,250]],"growth":1.3,"base":0,"step":null,"unit":"unlock"},
    {"id":5,"name":"Plenty Bomb Ore Multi","cap":3,"obelisk":3,"world":1,"requires":null,"bars":[[5,300],[6,250],[7,200]],"growth":1.3,"base":2,"step":1,"unit":"x"},
    {"id":6,"name":"Unlock Cherry Bomb","cap":1,"obelisk":5,"world":1,"requires":4,"bars":[[6,600],[7,500],[8,400]],"growth":1.3,"base":0,"step":null,"unit":"unlock"},
    {"id":7,"name":"Pickaxe Damage","cap":20,"obelisk":6,"world":1,"requires":null,"bars":[[7,60],[8,50],[9,40]],"growth":1.3,"base":0,"step":3,"unit":"%"},
    {"id":8,"name":"Unlock D20 Bomb","cap":1,"obelisk":7,"world":1,"requires":6,"bars":[[10,850],[11,750],[12,650]],"growth":1.3,"base":0,"step":null,"unit":"unlock"},
    {"id":9,"name":"Exp Bomb Bonus","cap":6,"obelisk":8,"world":1,"requires":null,"bars":[[0,1000],[12,400],[13,300]],"growth":1.3,"base":3,"step":0.5,"unit":"x"},
    {"id":10,"name":"Megabomb Damage","cap":10,"obelisk":9,"world":1,"requires":null,"bars":[[4,1000],[7,900],[9,800]],"growth":1.3,"base":0,"step":5,"unit":"x"},
    {"id":11,"name":"D20 Max Charges","cap":20,"obelisk":10,"world":1,"requires":null,"bars":[[2,800],[3,500],[15,150]],"growth":1.3,"base":20,"step":1,"unit":"x"},
    {"id":12,"name":"Chance for 3x Charges","cap":10,"obelisk":12,"world":1,"requires":null,"bars":[[1,9750],[16,5750],[17,4750]],"growth":1.3,"base":0,"step":0.5,"unit":"%"},
    {"id":13,"name":"Infinity Scaling","cap":10,"obelisk":14,"world":1,"requires":null,"bars":[[6,12500],[10,9750],[14,7500]],"growth":1.3,"base":0.01,"step":0.001,"unit":""},
    {"id":14,"name":"Transmuter Bomb Multi","cap":5,"obelisk":18,"world":1,"requires":null,"bars":[[23,450000],[24,350000],[25,250000]],"growth":1.35,"base":1,"step":1,"unit":"x"},
    {"id":15,"name":"Bomb Damage","cap":20,"obelisk":19,"world":2,"requires":null,"bars":[[26,100000],[27,80000],[28,60000]],"growth":1.3,"base":0,"step":35,"unit":"%"},
    {"id":16,"name":"Megabomb Damage Mark","cap":3,"obelisk":20,"world":2,"requires":null,"bars":[[29,2000000],[30,1900000],[31,1800000]],"growth":1.3,"base":1,"step":1,"unit":"x"},
    {"id":17,"name":"Chance for Transmuter to apply a Bomb of Plenty effect +25%","cap":1,"obelisk":21,"world":2,"requires":null,"bars":[[32,44444444],[33,22222222],[34,11111111]],"growth":1.3,"base":0,"step":25,"unit":"%"},
    {"id":18,"name":"Morph Chance","cap":25,"obelisk":42,"world":3,"requires":null,"bars":[[47,2100000000000],[48,3100000000000],[49,4100000000000]],"growth":1.2,"base":0,"step":0.1,"unit":"%"},
    {"id":19,"name":"Pickaxe Damage","cap":25,"obelisk":42,"world":3,"requires":null,"bars":[[51,5100000000000],[52,4100000000000],[53,3100000000000]],"growth":1.2,"base":1,"step":0.08,"unit":"x"},
    {"id":20,"name":"Turns Ores Gold","cap":25,"obelisk":44,"world":3,"requires":null,"bars":[[55,8100000000000],[56,7100000000000],[57,6100000000000]],"growth":1.2,"base":0,"step":0.15,"unit":"%"},
    {"id":21,"name":"Bomb Damage","cap":20,"obelisk":42,"world":3,"requires":null,"bars":[[46,75000000000],[47,75000000000],[48,75000000000]],"growth":1.3,"base":1,"step":0.15,"unit":"x"},
    {"id":22,"name":"Hamburger Bonus","cap":25,"obelisk":45,"world":3,"requires":null,"bars":[[58,40100000000000],[60,30100000000000],[62,20100000000000]],"growth":1.2,"base":0,"step":0.12,"unit":"x"},
    {"id":23,"name":"Plenty Bomb Multi","cap":25,"obelisk":48,"world":3,"requires":null,"bars":[[59,280100000000000],[63,270100000000000],[65,260100000000000]],"growth":1.2,"base":0,"step":0.5,"unit":"x"},
    {"id":24,"name":"Sushi Fishing Ticks","cap":20,"obelisk":55,"world":3,"requires":null,"bars":[[63,38200000000000000],[64,35200000000000000],[65,32200000000000000]],"growth":1.5,"base":0,"step":1,"unit":""},
    {"id":25,"name":"Fishing Drone Power","cap":30,"obelisk":60,"world":3,"requires":null,"bars":[[57,40200000000000000000],[61,30200000000000000000],[65,20200000000000000000]],"growth":1.4,"base":1,"step":0.02,"unit":"x"},
    {"id":26,"name":"Pickaxe & Bomb Damage","cap":30,"obelisk":64,"world":4,"requires":null,"bars":[[66,1e+27],[67,9e+26],[68,8e+26]],"growth":1.45,"base":1,"step":0.1,"unit":"x"},
    {"id":27,"name":"Starfruit: All Star Multi","cap":30,"obelisk":64,"world":4,"requires":null,"bars":[[66,1.4e+27],[68,1.3e+27],[70,1.2e+27]],"growth":1.45,"base":0,"step":0.5,"unit":"%"},
    {"id":28,"name":"Bomb of Plenty Multi","cap":30,"obelisk":64,"world":4,"requires":null,"bars":[[67,2e+27],[69,1.9e+27],[72,1.8e+27]],"growth":1.45,"base":0,"step":1,"unit":"x"},
    {"id":29,"name":"Bomb Recharge Rate","cap":30,"obelisk":65,"world":4,"requires":null,"bars":[[73,3.2e+27],[74,2.9e+27],[75,2.5e+27]],"growth":1.45,"base":0,"step":0.25,"unit":"%"},
    {"id":30,"name":"Lootfrog Loot Multi","cap":30,"obelisk":66,"world":4,"requires":null,"bars":[[75,5e+27],[76,4.5e+27],[77,4e+27]],"growth":1.45,"base":0,"step":0.5,"unit":"%"},
    {"id":31,"name":"Veinseeker Drone Grade Cap","cap":10,"obelisk":70,"world":4,"requires":null,"bars":[[76,1.0005e+41],[78,1.85e+39],[80,1.6499999999999998e+39]],"growth":1.45,"base":0,"step":1,"unit":""},
    {"id":32,"name":"Transmuter Bomb Multi","cap":10,"obelisk":71,"world":4,"requires":null,"bars":[[81,4.25e+39],[82,3.55e+39],[83,2.75e+39]],"growth":1.45,"base":0,"step":1,"unit":"x"},
    {"id":33,"name":"Golden Void Portal Chance","cap":20,"obelisk":72,"world":4,"requires":null,"bars":[[79,1.015e+40],[84,8.75e+39],[85,6.55e+39]],"growth":1.45,"base":0,"step":0.15,"unit":"%"},
    {"id":34,"name":"Wizard Loot Multi","cap":10,"obelisk":70,"world":4,"requires":null,"bars":[[69,1.0025e+41],[73,9.515e+40],[77,9.015e+40]],"growth":1.45,"base":0,"step":0.5,"unit":"%"},
    {"id":35,"name":"Spell Level Up Chance","cap":20,"obelisk":73,"world":4,"requires":null,"bars":[[78,2.0499999999999997e+45],[83,1.85e+45],[85,1.5999999999999998e+45]],"growth":1.3,"base":0,"step":0.75,"unit":"%"},
    {"id":36,"name":"Unlock Spell: Rainbow Road","cap":1,"obelisk":73,"world":4,"requires":null,"bars":[[79,1.2500000000000001e+44],[82,1.15e+44],[84,1.0500000000000001e+44]],"growth":1.3,"base":0,"step":null,"unit":"unlock"}
  ];
  const relics=[
    [0,"Pickaxe damage",3,0,0],
    [2,"Ore sell price",3,0,0],
    [1,"Bomb crit chance",1,100,0],
    [16,"Experience gain",1,10000,0],
    [17,"Bomb crit damage",1,10000,0],
    [7,"Bomb damage",20,0,1],
    [5,"Experience gain",3,0,1],
    [4,"Triple rock chance",1,100,1],
    [18,"Contract bar reduction",2,25000,1],
    [19,"Fuel duration",0.01,2500,1],
    [6,"Pickaxe damage",10,0,2],
    [10,"Bomb recharge rate",2,250,2],
    [3,"Multi chest chance",2,50,2],
    [20,"Bomb capacity",1,2500,2],
    [21,"Golden floor multiplier",0.1,500,2],
    [8,"5x craft chance",1,100,3],
    [9,"Prestige points",15,0,3],
    [11,"Obelisk fight length",12,100,3],
    [22,"Vein income",0.1,500,3],
    [23,"Star spawn rate",0.1,300,3],
    [12,"20x craft chance",1,100,4],
    [13,"All bomb multipliers",5,0,4],
    [14,"Golden floor chance",5,20,4],
    [24,"Pet level up chance",0.5,50,4],
    [25,"Star supernova chance",0.1,100,4],
    [29,"Vein polychrome card multiplier",0.05,500,4],
    [15,"Rainbow floor chance",1,0,5],
    [26,"Supernova multipliers",2,5,5],
    [27,"Rainbow floor multiplier",20,5,5],
    [28,"Fishing 5x tick chance",2,5,5],
    [30,"Rainbow portal chance",0.5,5,5]
  ];
  const idols=[
    ["Athena","Apple XP and Primal Meat super stars",500],
    ["Cassandra","Rock Cake bomb super and ultra crit",150],
    ["Demeter","Strawberry golden veins",100],
    ["Eros","Bread Lootbug spawn rate",50],
    ["Hera","Contract upgrade cap",3],
    ["Apollo","Transmuter multiplier",500],
    ["Iris","Eye of Newt golden floors",100],
    ["Minos","Gem upgrade cap",5],
    ["Leto","Pet skin level chance",10],
    ["Poseidon","Pike fishing drone power",20],
    ["Pandora","Star supernova multiplier",500],
    ["Cephalus","Banana Coffee game speed",100],
    ["Dionysus","Coal upgrades and drone grades",5],
    ["Andromeda","Polychrome bar cards",300],
    ["Nyx","Void Drone grade cap",20],
    ["Castor","Cancer and Aquarius caps",5],
    ["Zeus","Four Legendary and Mythic relic caps",150],
    ["Atlas","Orion and Hercules caps",10],
    ["Xanthe","Starfish and Dino caps",5],
    ["Astraeus","Supernova and double fishing ticks",500],
    ["Chione","Ice Cream vein income",300],
    ["Talos","Drone experience and coal capacity",750],
    ["Aphrodite","Rainbow Lollipop effect",500],
    ["Tethys","Tier 2 docks, drone power and super shiny",500],
    ["Hestia","Infernal Misc and fragments",3000],
    ["Hermes","Contracts and 10x chance",1000],
    ["Ares","Fishing drone count and power",5000],
    ["Theseus","Lootbug bank and loot",3000],
    ["Hephaestus","Fuel cost and coal production",3000],
    ["Mnemosyne","Prism Drone and prismatic floors",5000],
    ["Hyperion","Draco and supergiants",2500],
    ["Themis","Void portals and golden portals",5000],
    ["Cronus","Rainbow portals",2000],
    ["Charon","Ultra and Super Stonks",3000],
    ["Hades","Infernal Arch and cards",6666],
    ["Prometheus","Radiant stars",1000],
    ["Sisyphus","Big Lootfrogs, galactic floors and Ultra Stonks",7777]
  ];
  function skillPlan(levels,id){
    const [,base,ob,parent,cap]=skills[id],level=levels[id];
    let needed=ob,total=0;
    const path=[];
    if(level<cap){
      for(let j=id;j!==null;j=skills[j][3]){
        if(j!==id&&levels[j]>0)break;
        needed=Math.max(needed,skills[j][2]);
        total+=Math.round(skills[j][1]*1.25**levels[j]);
        path.unshift(skills[j][0]);
      }
    }
    let remaining=0;
    for(let i=level;i<cap;i++)remaining+=Math.round(base*1.25**i);
    return {path,total,needed,remaining,level,cap};
  }
  function workshopPlan(s,row){
    const {id,bars,growth,requires,world,obelisk}=row;
    const base=id===7?Math.max(0,Math.min(20,2*s.obelisk_level-2)):row.cap;
    const cap=base+(row.cap>1?s.bomb_workshop_cap_increase:0);
    const level=s.workshop_array[id],missing=[];
    if(s.worlds_unlocked<world)missing.push('World '+world);
    if(s.obelisk_level<obelisk)missing.push('OB '+obelisk);
    if(requires!==null&&!s.workshop_array[requires])missing.push(workshop[requires].name);
    const costs=bars.map(([bar,amount])=>{
      function price(i){
        const raw=amount*growth**i;
        return raw>10000?Math.round(raw/1000)*1000:Math.round(raw);
      }
      let total=0;
      for(let i=level;i<cap;i++)total+=price(i);
      return [bar,level<cap?price(level):0,total];
    });
    return {level,cap,missing,costs};
  }
  function challengePlan(levels,currency){
    const rows=[];
    let invested=0,remaining=0;
    challenges.forEach(([effect,key,price,cap],i)=>{
      if(key!==currency)return;
      const level=levels[i],cost=Math.max(0,cap-level)*price;
      rows.push({effect,price,level,cap,cost});
      invested+=price*level;remaining+=cost;
    });
    return {rows,invested,remaining};
  }
  const goals=[
    ["Chain Bomb stack",250],
    ["Basic Bombs fired by Bomb Bear",100],
    ["Enter OSRS in Options",null],
    ["Tin bars crafted",10000],
    ["Options toggled",5],
    ["Megabomb uses",666],
    ["Prestige points earned",30000],
    ["Freebie gems collected",100],
    ["Copper bars crafted",20000],
    ["Pickaxe Damage 1.20x gem upgrade to level 5",null],
    ["Gold held",1000000],
    ["Summon all artifacts in tiers 1 and 2",null],
    ["Pickaxe damage",2500000],
    ["Lootbug rewards claimed",10],
    ["Mithril bars from Transmuter",5000],
    ["100 contracts in a single prestige",100],
    ["Chain Bomb stack",1000],
    ["Gold held",10000000],
    ["Two prestiges within 15 seconds",null],
    ["Prestige points earned",3000000],
    ["Crab pet to level 3",null],
    ["Tap Alex in the credits repeatedly",null],
    ["Give Midas Drone 10 fuel",10],
    ["Battery Bombs fired",2500],
    ["Unlock Stone Veins in Construct",null],
    ["Chain Bomb stack",10000],
    ["Gold held",250000000],
    ["Bombs fired with Frogger",1000],
    ["Transmuter multiplier",6],
    ["Demonite bars crafted",666000],
    ["Cards acquired and gilded",3],
    ["Prestige points earned",10000000],
    ["Miner name rerolls",50],
    ["Petting actions after giving a pet a miner name",100],
    ["Basic Bombs fired",35000],
    ["Cranium bars crafted",1000000],
    ["10 prestiges at level 120+",10],
    ["Build a statue",null],
    ["Dwarf pet to level 4",null],
    ["Chain Drone grade 5",null],
    ["Stone Veins on floor 1 of a fresh prestige",1000],
    ["D20 Bombs fired",20000],
    ["Floor 40 without regular upgrades",null],
    ["200 contracts in one prestige without regular upgrades",200],
    ["Build World 2 monument",null],
    ["Sandcasium mined",5000000],
    ["Capacity boosts from Battery Bomb",25],
    ["Twinklestone bars crafted",10000000],
    ["Deepsea Veins mined",10000],
    ["Floor 46 without regular upgrades",null],
    ["Demonite mined",666000000],
    ["5 prestiges at level 125+",5],
    ["Gold held",5000000000000],
    ["Gild 15 ore and 15 bar cards",null],
    ["Own 9 gilded statues",null],
    ["Gold from Midas Drone",100000000000000],
    ["Tin bars from Transmuter",1000000000000],
    ["Taurus and Gemini at level 15",null],
    ["Starburst Drone grade 10",null],
    ["Cherry charges spent on Battery Bomb",350000],
    ["Adamant mined in Jungle",25000000001],
    ["Super Star value from auto-catches",1000],
    ["Own 8 gilded star cards",null],
    ["Magma Veins mined in Deepsea",6660001],
    ["Polychrome 46 ore cards",null],
    ["Bomb capacity",5000],
    ["VR-Demonite mined",6660000000000.01],
    ["10 prestiges at level 200+",10],
    ["Rainbow Volcano Veins depleted",75000],
    ["Build World 3 monument",null],
    ["Golden ores mined",222222],
    ["Stone Veins mined in World 3",150000000],
    ["Supergiant stars caught",2000],
    ["Galactic rainbow floors mined",5000],
    ["Build 9 statues in World 3",null],
    ["888 contracts in one prestige on floors 1–2 only",888],
    ["Supernova supergiants caught",14144],
    ["Golden Crabrock mined on galactic rainbow floors",3773],
    ["12 prestiges on floor 102+",12],
    ["Hold 100 days of Elixir Drone fuel",null],
    ["Cherry charges spent on Gem Bomb",16660000],
    ["Golden frogs caught",15],
    ["Prestiges at level 330+",33],
    ["Rainbow Veins depleted in rainbow void portals on rainbow floors",2500],
    ["Relic chests from Stonks",5000],
    ["World 4 golden prismatic galactic rainbow floors cleared",1000],
    ["8 prestiges on floor 120+",8],
    ["Radiant supernova supergiant Eridanus stars caught",12500],
    ["Ultra Stonks hits",5],
    ["Catch a golden big frog",null],
    ["Shiny essence blocks destroyed",50],
    ["Enchanted zone veins depleted in galactic portals",1000],
    ["Fishing Enhance Fish Multiplier level",255],
    ["Infernal Misc cards owned",38],
    ["Vulpecula stars collected",20000000000000000],
    ["Wizard orbs received",2000],
    ["Rainbow ores mined on prismatic floors",2000000],
    ["Radiant supernova supergiant Super Stars caught",2000],
    ["Mana spent",50000],
    ["Ultra shiny necrotic essence blocks broken",67]
  ];
  function relicCap(s,index,base,completed=0){
    if(completed<50)return base;
    const zeus=s.idols_array?.[16];
    if([22,23,24,25].includes(index)&&Number.isSafeInteger(zeus)&&zeus>=0)return base+zeus;
    return base;
  }
  // get_relic_struct constructors 84–114. Minimum Obelisk and total
  // copies owned in this rarity, indexed by export buff index.
  const relicGates={
    16:[0,100],17:[0,500],18:[10,500],19:[18,1500],20:[0,100],21:[0,500],
    22:[19,150],23:[23,300],24:[16,75],25:[23,125],29:[50,250],
    26:[23,3],27:[25,6],28:[37,10],30:[64,30]
  };
  const rarityNames=['Common','Rare','Epic','Legendary','Mythic','Divine'];
  // Propagate paths on which the target has not appeared yet. Only rivals
  // capable of reaching their cap before the final draw need a counter.
  function exactSpecialHit(candidates,targets,count,rivals){
    if(count>200)return null;
    let stride=1;
    const counters=rivals.map(r=>{
      const room=r.cap-r.owned;
      const counter={start:r.missing,room,stride};
      stride*=room+1;
      return counter;
    });
    let paths=new Map([[0,1]]),hit=0,work=0;
    for(let draw=0;draw<count;draw++){
      work+=paths.size;
      if(work>15000)return null;
      const active=counters.filter(r=>r.start<=draw);
      const pool=candidates.filter(r=>r.missing<=draw).length;
      const hits=targets.filter(r=>r.missing<=draw).length;
      const stable=pool-active.length-hits;
      const next=new Map();
      for(const [key,probability] of paths){
        const open=active.filter(r=>Math.floor(key/r.stride)%(r.room+1)<r.room);
        const each=probability/(stable+open.length+hits);
        hit+=each*hits;
        if(stable)next.set(key,(next.get(key)??0)+stable*each);
        for(const r of open){
          const state=key+r.stride;
          next.set(state,(next.get(state)??0)+each);
        }
      }
      paths=next;
    }
    return Math.min(1,hit);
  }
  // The draw which completes a gate cannot award its newly unlocked relic.
  // Keep rivals eligible after hypothetical caps for a conservative estimate.
  // Group identical pools so runtime does not depend on the batch size.
  function dedicatedHit(rows,target,count,obelisk){
    const candidates=rows.filter(r=>!r.capped&&r.ob<=obelisk&&r.missing<count);
    // A null target asks for any previously unseen relic in this rarity.
    const targets=candidates.filter(r=>target===null?!r.owned:r===target);
    if(!targets.length)return {chance:0,lower:false};
    const first=Math.min(...targets.map(r=>r.missing));
    const starts=[...new Set([first,...candidates.map(r=>r.missing).filter(k=>k>first),count])].sort((a,b)=>a-b);
    let logMiss=0;
    for(let i=0;i<starts.length-1;i++){
      const size=candidates.filter(r=>r.missing<=starts[i]).length;
      const hits=targets.filter(r=>r.missing<=starts[i]).length;
      logMiss+=(starts[i+1]-starts[i])*Math.log1p(-hits/size);
    }
    const rivals=candidates.filter(r=>!targets.includes(r)&&r.cap>0&&r.missing+r.cap-r.owned<count);
    if(!rivals.length||logMiss===-Infinity)return {chance:-Math.expm1(logMiss),lower:false};
    const exact=exactSpecialHit(candidates,targets,count,rivals);
    return {chance:exact??-Math.expm1(logMiss),lower:exact===null};
  }
  // objMenu12_Create_0, 0x299d688. The menu rounds Mythic odds.
  const skinBonuses=[
    'Mythic odds milestone (menu 1/98)','Prestige points +20%','Experience +25%',
    'Floor clear requirement -8%','Ore sell price +30%','Lootbug price -1 gem',
    'Mythic odds milestone (menu 1/93)','Bomb of Plenty multiplier +4x',
    'Triple contract chance +3%','Game speed +3%','Triple Lootbug chance +5%',
    'Pet level up chance +4%','Bomb capacity +10%','Freebie bank +2',
    'Bomb of Plenty multiplier +6x','Drone grade XP x1.35','All floor multipliers x1.15',
    'Game speed +5%','Gem Bomb gem chance +1%','Stonks multiplier +12%',
    'Freebie and Lootbug banks +10%','Golden Chaos Totem unlocked'
  ];
  const skinWeight=count=>10*Math.min(7,count);
  function skinPlan(owned,target,chests){
    if(![owned,target,chests].every(x=>Number.isSafeInteger(x)&&x>=0))return null;
    const goal=target||Math.min(owned+1,skinBonuses.length);
    if(target&&target<owned)return null;
    function roll(count){
      const p=(1000+skinWeight(count))/100000;
      return {p,expected:p*chests,any:-Math.expm1(chests*Math.log1p(-p))};
    }
    const rows=skinBonuses.map((effect,i)=>({effect,count:i+1,left:Math.max(0,i+1-owned)}));
    return {rows,goal:Math.max(goal,owned),next:rows[owned],now:roll(owned),then:roll(goal),
      gained:rows.filter(r=>r.left&&r.count<=goal),extra:(skinWeight(goal)-skinWeight(owned))*chests/100000};
  }
  function relicDrops(s,completed,skins,chests,cthulhu,mythic=0,divine=0){
    const challenge=s.challenge_upgrades_array?.[35],levels=s.relics_array;
    if(![completed,skins,chests,cthulhu,mythic,divine,chests+mythic+divine,s.obelisk_level,challenge].every(x=>Number.isSafeInteger(x)&&x>=0)||
       !relics.every(([id])=>Number.isSafeInteger(levels?.[id])&&levels[id]>=0)||
       (completed>=50&&!(Number.isSafeInteger(s.idols_array?.[16])&&s.idols_array[16]>=0)))return null;
    const divineExtra=cthulhu+(challenge>=1?2:0);
    // Normal roll in 1..100000. Only the Mythic / Legendary boundary moves.
    const extra=skinWeight(skins);
    const weights=[47996,30000,14000,7000-extra,1000+extra,4];
    const tiers=rarityNames.map((name,tier)=>{
      const entries=relics.filter(row=>row[4]===tier);
      const total=entries.reduce((sum,[id])=>sum+levels[id],0);
      const p=weights[tier]/100000;
      const rows=entries.map(([id,label,unit,base])=>{
        const cap=tier===5&&base?base+divineExtra:relicCap(s,id,base,completed);
        const [ob,required]=relicGates[id]??[0,0];
        const missing=Math.max(0,required-total),owned=levels[id];
        const capped=cap>0&&owned>=cap;
        const eligible=!capped&&s.obelisk_level>=ob&&!missing;
        return {id,label,unit,owned,cap,ob,required,missing,capped,eligible};
      });
      const pool=rows.filter(row=>row.eligible).length;
      const unseen=rows.filter(row=>row.eligible&&!row.owned).length;
      const dedicated=tier===4?mythic:tier===5?divine:0;
      for(const row of rows){
        row.remaining=Math.max(0,row.missing-dedicated);
        row.specialHit=dedicatedHit(rows,row,dedicated,s.obelisk_level);
      }
      return {name,total,p,pool,rows,perItem:pool?p/pool:0,newChance:pool?p*unseen/pool:0,
        discovery:dedicatedHit(rows,null,dedicated,s.obelisk_level),
        dedicated,expected:p*chests,combined:p*chests+dedicated,
        atLeastOne:dedicated?1:-Math.expm1(chests*Math.log1p(-p))};
    });
    return {tiers,divineExtra,newChance:tiers.reduce((sum,row)=>sum+row.newChance,0)};
  }
  // funSetupIdols, export order. Rarity, Obelisk, copies of that rarity,
  // Archaeology ascension and level within the required ascension.
  const idolGates=[
    [0,30,0],[0,30,10],[0,30,25],[0,30,50],[0,35,90],
    [1,30,0],[1,0,10],[1,30,25],[1,30,50],[1,37,85],
    [2,30,0],[2,30,15],[2,37,60],[3,30,0],[3,35,25],[3,35,70],
    [4,30,0],[4,42,20],[4,42,40],[0,46,400],[1,48,250],
    [2,50,250],[3,52,200],[4,54,100],
    [0,66,20,1,10],[0,66,20,2,20],[1,66,20,1,30],[1,66,20,2,40],
    [2,66,20,1,50],[2,66,20,2,60],[3,66,20,1,65],[3,66,20,2,65],
    [4,66,20,1,75],[4,66,20,2,75],[5,66,0,1,85],[5,66,20,2,80],[5,66,777,2,90]
  ];
  // funSetupIdols (0x1fb96ac) sets arrayIdolBonusScaling. funGetIdolEffect
  // (0x1fdc530) multiplies the selected slot by copies when activated.
  // Percentages here are in display units, including chance percentage points.
  const idolBonuses=[
    [['Apple XP',1,'%'],['Primal Meat · Super Star spawn',.05,'%']],
    [['Rock Cake · Bomb Super & Ultra Crit chance',.1,'%']],
    [['Strawberry · Golden Vein multiplier',2,'%']],
    [['Bread · Lootbug spawn rate',.4,'%']],
    [['Contract upgrade cap',1]],
    [['Transmuter Bomb multiplier',.2,'×']],
    [['Eye of Newt · Golden Floor multiplier',.25,'%']],
    [['Gem upgrade cap',1]],
    [['Pet skin level-up chance',1,'%']],
    [['Pike · Base fishing drone power',.25]],
    [['Star Supernova multiplier',.5,'%']],
    [['Banana Coffee · Game speed',.1,'%']],
    [['Eligible coal upgrade & drone grade caps',1]],
    [['Polychrome bar card bonus',.05,'×']],
    [['Void Drone grade cap',1]],
    [['Cancer & Aquarius caps',2]],
    [['Legendary Vein & Star, Mythic Pet & Supernova relic caps',1]],
    [['Orion & Hercules caps',1]],
    [['Starfish & Dino caps',1]],
    [['Star Supernova multiplier',.05,'%'],['Double fishing tick chance',.03,'%']],
    [['Ice Cream · Vein income',.1,'%']],
    [['Drone XP',.05,'%'],['Coal storage',50]],
    [['Rainbow Lollipop effect bonus',.002,'×']],
    [['Tier 2 dock power, drone power & Super Shiny multiplier',.05,'%']],
    [['Fragment gain',.01,'%']],
    [['10× contract chance',.005,'%']],
    [['Fishing drone power',.01,'%']],
    [['Lootbug loot multiplier',.01,'%']],
    [['Drone Juice · Coal production',.015,'%']],
    [['Prismatic Floor multiplier',.01,'%']],
    [['Star Supergiant multiplier',.015,'%']],
    [['Golden Void Portal multiplier',.01,'%']],
    [['Rainbow Void Portal chance',.005,'%']],
    [['Super Stonks multiplier',.01,'%']],
    [['Infernal card multiplier',.0045,'%']],
    [['All radiant star multipliers',.125,'%']],
    [['Big Lootfrog multiplier',.02,'%'],['Galactic Floor chance',.003,'%'],['Ultra Stonks chance',.0002,'%']]
  ];
  const idolUnlocks=[
    'Infernal Misc cards','Contract upgrade cap +1','Fishing drones +50','Lootbug bank +15',
    'Fuel cost −10 coal','Prism Drone cap +5','Draco cap +10','Void Portal chance +10%',
    'Rainbow Void Portal multiplier +20%','Ultra Stonks chance +1%','Infernal Archaeology cards',
    'All radiant star chances +3%','Big Lootfrog chance +1%'
  ];
  function idolEffects(row,gate){
    const {id,owned,cap}=row;
    const remaining=Math.max(0,cap-owned);
    const unlocked=owned===0?false:gate.met;
    const unlock=idolUnlocks[id-24]??null;
    const bonuses=idolBonuses[id].map(([label,unit,suffix=''])=>{
      const scale=count=>Math.round(count*unit*10000)/10000;
      return {label,unit,suffix,current:unlocked===null?null:unlocked?scale(owned):0,
        potential:scale(owned),next:remaining?scale(owned+1):null,max:scale(cap)};
    });
    return {unlocked,unlock,remaining,bonuses};
  }
  // Reachable draws in one rarity. A later threshold can open only if
  // earlier members can supply enough copies to reach it.
  function idolRoom(members,exclude){
    let room=0;
    for(const row of [...members].sort((a,b)=>a.missing-b.missing)){
      if(row!==exclude&&!row.gates.length&&row.missing<=room)room+=Math.max(0,row.cap-row.owned);
    }
    return room;
  }
  function idolTarget(tier,id){
    const row=tier.members.find(r=>r.id===id);
    if(!row||row.gates.length||row.owned>=row.cap)return null;
    const others=idolRoom(tier.members,row);
    if(row.missing>others)return null;
    const first=row.missing+1,last=others+1;
    const candidates=tier.members.filter(r=>!r.gates.length&&r.owned<r.cap);
    // Keep every possible rival in the pool until the forced draw. If one
    // caps earlier, the actual chance of hitting the target can only rise.
    function chance(draws){
      if(draws<first)return 0;
      if(draws>=last)return 1;
      const starts=[...new Set([row.missing,...candidates.map(r=>r.missing)
        .filter(x=>x>row.missing&&x<draws)])].sort((a,b)=>a-b);
      let miss=1;
      for(const [i,start] of starts.entries()){
        const size=candidates.filter(r=>r.missing<=start).length;
        miss*=(1-1/size)**((starts[i+1]??draws)-start);
      }
      return Math.min(1-Number.EPSILON,1-miss);
    }
    return {first,last,chance};
  }
  function idolPools(s,ascension,level,exchange){
    const rank=s.pet_quest_array?.[11],skin=s.pet_skin_set_b_array?.[11],ob=s.obelisk_level;
    if(![ascension,level,exchange,ob,rank,skin].every(x=>Number.isSafeInteger(x)&&x>=0)||
       !idols.every((_,i)=>Number.isSafeInteger(s.idols_array?.[i])&&s.idols_array[i]>=0))return null;
    const dino=skin?rank+1:0;
    const totals=rarityNames.map(()=>0);
    idolGates.forEach(([tier],id)=>totals[tier]+=s.idols_array[id]);
    const rows=idols.map(([name,effect,base],id)=>{
      const [tier,required,quantity,asc=0,lvl=0]=idolGates[id];
      const cap=base+([19,20].includes(id)?50:[22,23].includes(id)?30:0)*dino+(id===22?100*exchange:0);
      const owned=s.idols_array[id],missing=Math.max(0,quantity-totals[tier]);
      const gates=[];
      if(ob<required)gates.push('Obelisk '+required);
      if(ascension<asc||ascension===asc&&level<lvl)gates.push('Ascension '+asc+' · level '+lvl);
      return {id,name,effect,cap,tier,owned,missing,gates,available:!gates.length&&!missing&&owned<cap};
    });
    const tiers=rarityNames.map((name,i)=>{
      const members=rows.filter(row=>row.tier===i);
      const pool=members.filter(r=>r.available);
      const room=idolRoom(members);
      return {name,members,pool,room,total:totals[i],weight:pool.length?[25,20,16,12,8,6][i]:0};
    });
    const sum=tiers.reduce((v,t)=>v+t.weight,0);
    for(const tier of tiers)tier.chance=sum?tier.weight/sum:0;
    return {tiers,rows};
  }
  // funArchIsActivated switch, 0x1fd8300. Tribute levels include the catch.
  function idolActivation(s,manual){
    const [challenges,items,generator,bar,orion,cetus,neon,frozen,voidCard]=manual;
    const trib=s.fishing_legendary_tribute_levels_array;
    const statues=Array.from({length:9},(_,i)=>s['statue_'+i+'_set3']);
    const statueCount=statues.every(Number.isFinite)?statues.filter(v=>v>0).length:null;
    const gates=[
      ['Challenges',challenges,40],['Bomb capacity',s.bomb_capacity,1000],
      ['Veins researched (Volcano)',s.vein_researched_array,11],['Aquarius level',s.stars_star_level_array?.[10],10],
      ['Challenges',challenges,55],['Obelisk',s.obelisk_level,31],
      ['Penguin level',s.pet_array?.[4],10],['Whale level',s.pet_array?.[6],8],
      ['Leprechaun skin A',s.pet_skin_set_a_array?.[9],1],['Guppy card tier',s.fishing_regular_card_array?.[0],3],
      ['Telescope level',s.stars_regular_upgrades_array?.[0],12],['Items used',items,100000],
      ['Void Drone grade',s.void_fuel_grade,15],['Pinnaclite bar card tier',bar,3],
      ['Generator level',generator,20],['World reached',s.worlds_unlocked,3],['Challenges',challenges,50],
      ['Orion card tier',orion,3],['Challenges',challenges,75],['Cetus card tier',cetus,3],
      ['Neon vein card tier',neon,3],['Generator level',generator,22],['Yummy Pizzas eaten',s.pizzas_eaten,50],
      ['Rainbow Trout card tier',s.fishing_legendary_card_levels_array?.[0],2],['Generator level',generator,30],
      ['FrozenAra card tier',frozen,4],['Blackened Basker caught',trib?.[10],1],
      ['Melting Gibbous, both tributes',trib?.[9],3],['Generator level',generator,31],
      ['Prism Drone grade',s.prism_fuel_grade,35],['Black Hole level',s.black_hole_level,18],
      ['Void Drone grade',s.void_fuel_grade,100],['Void Drone card tier',voidCard,4],
      ['Challenges',challenges,90],['Gibbous or Basker, both tributes',trib?.[9]>=3||trib?.[10]>=3?3:Math.max(trib?.[9],trib?.[10]),3],
      ['Butterfly quest rank',s.pet_quest_array?.[14],7],['World 4 statues',statueCount,9]
    ];
    return gates.map(([label,value,goal],id)=>{
      const known=Number.isFinite(value)&&value>=0;
      const met=known?value>=goal:null;
      return {label,value:known?value:null,goal,met,active:s.idols_array[id]>0?met:false};
    });
  }
  // One-based menu numbers. A partial array must not turn missing data into zero.
  function collectionGoal(id,s,inventory){
    function count(list,size,tier){
      if(!list||list.length<size)return null;
      let total=0;
      for(let i=0;i<size;i++){
        if(!Number.isSafeInteger(list[i])||list[i]<0)return null;
        if(list[i]>=tier)total++;
      }
      return total;
    }
    const cards=inventory?.cardLevels;
    const card=(key,size,tier,goal)=>[key+' cards',count(cards?.[key],size,tier),goal];
    const statues=(set,tier)=>count(Array.from({length:9},(_,i)=>s['statue_'+i+'_set'+set]),9,tier);
    switch(id){
      case 12:return [['Tier 1 and 2 artifacts',count(inventory?.artifacts,15,1),15]];
      case 38:case 55:case 75:{
        const sets=id===38?[1,2,3]:id===55?[1,2]:[2];
        const parts=sets.map(set=>statues(set,id===55?2:1));
        const total=parts.includes(null)?null:parts.reduce((a,b)=>a+b,0);
        return [['Statues · '+(id===75?'set 2':'sets '+sets.join(' + ')),total,id===38?1:9]];
      }
      case 45:case 70:return [['World reached',s.worlds_unlocked,id===45?2:3]];
      case 54:return [card('Ore',86,2,15),card('Bar',86,2,15)];
      case 63:return [card('Star',23,2,8)];
      case 65:return [card('Ore',86,3,46)];
      case 94:return [card('Misc',51,4,38)];
      default:return null;
    }
  }
  return {collectionGoal,idolTarget,idolEffects,idolActivation,idolPools,rarityNames,skinPlan,relicDrops,relicCap,goals,skills,challenges,workshop,relics,idols,skillPlan,workshopPlan,challengePlan};
})();
if(typeof module!=='undefined')module.exports=Catalog;

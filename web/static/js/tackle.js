'use strict';
// controllerFishing_Create_0, funFishSetUpgrades, Android v2.2.66.
const Tackle=(()=>{
  const regular=[
    {"name":"Fishing Rod","dock":0,"cap":60,"base":10,"growth":1.23,"times5From":50,"fishIds":[0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,14,14,15,15,16,16,17,17,18,18,19,19,20,15,16,17,14,10,4,15,18,19,25,26,29,30,33,34,37,38,41,42,23,22,23,4,4,4,4,4]},
    {"name":"Fishing Drone","dock":0,"cap":50,"base":12,"growth":1.22,"fishIds":[1,0,1,0,2,0,2,3,4,5,1,4,3,6,3,5,7,4,5,6,7,8,8,8,0,9,9,9,10,10,12,12,12,13,13,13,3,3,3,6,6,6,16,3,16,7,16,17,17,17,17,17,20,20,20,20,20,21,21,21,21,21,22,22,22,22,22,3,3,3,3,3]},
    {"name":"Upgrade Boat","dock":0,"cap":5,"base":15,"growth":3,"fishIds":[3,7,11,15,19,23]},
    {"name":"Tick Speed","dock":1,"cap":40,"base":40,"growth":1.24,"fishIds":[1,2,3,4,5,4,3,2,1,5,6,7,8,9,10,9,8,7,9,11,12,13,14,15,14,13,12,11,10,9,8,7,6,5,4,3,2,1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,0,15,16,17,18,19,20,21,22,23]},
    {"name":"Fish Multiplier","dock":1,"cap":30,"base":55,"growth":1.25,"fishIds":[0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7,0,1,2,3,4,5,6,7]},
    {"name":"Rod Multiplier","dock":2,"cap":20,"base":75,"growth":1.3,"fishIds":[4,4,5,5,3,3,4,4,5,5,6,6,8,8,8,8,9,9,9,9,10,10,10,10,7,0,7,7,8,8,8,8,0,9,9,9,11,11,11,11]},
    {"name":"Drone Multiplier","dock":2,"cap":20,"base":95,"growth":1.3,"fishIds":[5,5,6,6,8,8,9,9,3,3,7,7,10,10,8,8,6,0,3,3,4,5,6,7,8,9,10,11]},
    {"name":"Double Tick Chance","dock":3,"cap":30,"base":125,"growth":1.22,"fishIds":[8,8,8,9,9,9,8,8,8,9,9,9,10,10,10,6,6,6,12,12,12,13,13,13,12,12,12,13,0,0,12,12,12,13,13,13,12,12,12,13,13,13]},
    {"name":"Fishing Drone","dock":3,"cap":30,"base":145,"growth":1.22,"fishIds":[0,1,2,3,4,5,6,7,8,9,10,11,0,1,2,3,4,5,6,7,8,9,10,11,0,1,2,3,4,5,6,7,8,9,10,11,0,0,12,12,12,12,12,12,13,13,13,13,13,13,13,14,14,14,14,14,14,14,14,14]},
    {"name":"Shiny Fish Chance","dock":4,"cap":25,"base":175,"growth":1.23,"fishIds":[2,6,10,2,6,10,12,13,10,2,6,10,6,10,14,12,0,0,12,10,14,12,10,14,12,10,14,12,0,0,0]},
    {"name":"Drone Base Power","dock":4,"cap":30,"base":205,"growth":1.2,"fishIds":[0,4,8,12,0,4,8,12,0,4,8,12,0,4,8,12,8,8,9,9,10,10,11,11,12,0,1,2,3,14,15,15,11,11,11,11,11,11,11,11,11]},
    {"name":"Triple Tick Chance","dock":4,"cap":25,"base":245,"growth":1.23,"fishIds":[3,3,3,7,7,7,11,11,11,12,12,12,13,13,13,14,14,14,16,16,17,17,18,18,18,18,18,18,18,18,18]},
    {"name":"Upgrade Tier 2 Boat","dock":5,"cap":5,"base":2000000,"growth":1.5,"fishIds":[23,27,31,35,39,43]},
    {"name":"Shiny Multiplier","dock":6,"cap":20,"base":215000,"growth":1.2,"fishIds":[24,25,26,27,24,25,26,27,28,29,30,31,28,29,30,31,33,34,35,31,28,29,30,31]},
    {"name":"Tier 2 Dock Power","dock":7,"cap":20,"base":325000,"growth":1.2,"fishIds":[28,29,30,31,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,43,43,43,43,43]},
    {"name":"Super Shiny Chance","dock":8,"cap":20,"base":475000,"growth":1.2,"fishIds":[32,33,34,35,32,33,34,35,36,37,38,39,40,41,42,43,35,36,37,38,39,40,41,42,43,39,40,41,42,43]},
    {"name":"Poly Card Multi","dock":9,"cap":25,"base":625000,"growth":1.2,"fishIds":[36,36,37,37,38,38,39,39,28,28,29,29,30,30,31,31,39,39,40,40,41,41,42,42,43,43,43,43,43]},
    {"name":"Drone Cloner","dock":10,"cap":30,"base":850000,"growth":1.2,"fishIds":[36,37,38,39,32,33,34,35,40,41,42,43,40,41,42,43,40,41,42,35,28,34,25,29,35,43,40,37,34,36,27,35,38,39,40,41,42,35,36,37]}
  ];
  const enhance=[
    {"name":"Fish Multiplier","dock":0,"cap":255,"base":500,"step":500,"maxPrice":99999,"uncapped":true},
    {"name":"Fishing Drone","dock":0,"cap":25,"base":750,"step":500},
    {"name":"Rod Multiplier","dock":0,"cap":20,"base":850,"step":750},
    {"name":"Tick Speed","dock":1,"cap":20,"base":1000,"step":750},
    {"name":"Drone Multiplier","dock":1,"cap":25,"base":1150,"step":850},
    {"name":"Token Multiplier","dock":1,"cap":20,"base":1250,"step":950},
    {"name":"Double Tick Chance","dock":2,"cap":20,"base":1450,"step":1050},
    {"name":"Tiny Notice Chance","dock":3,"cap":20,"base":1750,"step":1125},
    {"name":"Shiny Multiplier","dock":4,"cap":20,"base":1950,"step":1325},
    {"name":"Fishing Drone","dock":5,"cap":20,"base":2450,"step":1775},
    {"name":"Tier 2 Dock Ticks","dock":6,"cap":10,"base":15000,"step":5000},
    {"name":"Triple Tick Chance","dock":7,"cap":20,"base":4450,"step":3475},
    {"name":"Super Shiny Multi","dock":8,"cap":20,"base":5550,"step":4250},
    {"name":"Tier 2 Dock Power","dock":9,"cap":20,"base":7550,"step":4950},
    {"name":"Poly Card Multi","dock":10,"cap":20,"base":9550,"step":6250}
  ];
  const docks=['Lake','Desert','Tundra','Ocean','Nuclear','Abyss','Cave','Volcano','Sky','Solaris','Galaxy'];
  const species=[
      'Guppy','Bass','Catfish','Golden Trout','Sandscale Carp','Armored Roller','Spiny Puffer','Scarabshoe Crab',
      'Snow-bellied Swarmer','Frostshell Crab','Frostdrip Spearfish','Auroreel','Coralstar','Anchorfin Stingray','Pearlescent Tetra','Gem Whale',
      'Ionizing Eel','Gammangler Fish',"Elephant's Blob",'Wastefish','Hadal Crusher','Live Sea Mine','Ventilator Remora','Wreckshell Pilferer',
      'Stonescale Carp','Sturgem','Conductive Eel','Arapaim-al','Molten Archerfish','Lava Snail','Obsidian-Tooth Barracuda','Basalturtle',
      'Sunglazed Flying Fish','Cloudcutter Manta','Shocksailfish','Lunar Sunfish','Lanternfish Comet','UFO','Sub-Solar Squid','Planetary Jellyfish',
      'Heliocentric Clam','Gamma Rayburst Shrimp','Galaxia Whale','Dark Matter Blackdragon'
    ];
  function price(row,level){
    if(row.fishIds){
      const amount=Math.floor(row.base*row.growth**level);
      return amount*(level>=row.times5From?5:1);
    }
    return Math.min(row.maxPrice??Infinity,row.base+row.step*level);
  }
  function plan(row,level,steps){
    const end=Math.min(level+steps,row.uncapped?Infinity:row.cap);
    const costs=new Map();
    for(let i=level;i<end;i++){
      const resource=row.fishIds?species[row.fishIds[i]]:'Gems';
      costs.set(resource,(costs.get(resource)??0)+price(row,i));
    }
    const next=level<end?[row.fishIds?species[row.fishIds[level]]:'Gems',price(row,level)]:null;
    return {next,costs,end:Math.max(level,end)};
  }
  return {regular,enhance,docks,species,price,plan};
})();
if(typeof module!=='undefined')module.exports=Tackle;

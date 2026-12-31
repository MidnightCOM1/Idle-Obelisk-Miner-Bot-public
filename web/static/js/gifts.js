'use strict';
// v2.2.66 get_eligible_stickers, open_sticker_pack and get_golden_gift_loot.
const Gifts=(()=>{
  const names=['Gem','Freebie','Lootbug','Relic','Skill Bit','Fuel','Cherry','Sushi','Steak','Candy','Frogspawn','Golden Frog'];
  const requirements=['World 3','Obelisk 37','3% Golden Ore before items','Obelisk 60','Black Hole 1','Black Hole 1'];
  const goldenLoot=[['Divine chest',1],['Buttery Lobster',5],['Freebie sticker',5],['Gifts',100],['Sticker packs',3]];
  function beforeItems(s){
    const bonus=s.item_uptime_array?.[18]>0?(s.black_hole_level>=23?20:10):0;
    return Math.max(0,(s.golden_ore_chance??0)-bonus);
  }
  function pool(s,ore=beforeItems(s)){
    const eligible=[true,true,true,true,true,true,s.worlds_unlocked>=3,s.obelisk_level>=37,
      ore>=3,s.obelisk_level>=60,s.black_hole_level>=1,s.black_hole_level>=1];
    return {eligible,size:eligible.filter(Boolean).length};
  }
  // Compute a capped distribution directly. Mass at the last entry includes
  // all larger counts. The cap bounds work even for very large pack counts.
  function distribution(trials,p,cap){
    const result=[];
    let mass=Math.exp(trials*Math.log1p(-p)),sum=0;
    for(let i=0;i<cap;i++){
      result.push(mass);
      sum+=mass;
      mass=i<trials?mass*((trials-i)/(i+1))*p/(1-p):0;
    }
    result.push(cap>trials?0:Math.max(0,1-sum));
    return result;
  }
  function packsFor(k,p,confidence){
    if(k===0)return 0;
    if(p===0)return Infinity;
    let low=0,high=1;
    const chance=n=>distribution(3*n,p,k)[k];
    while(chance(high)<confidence)high*=2;
    while(high-low>1){
      const mid=Math.floor((high+low)/2);
      if(chance(mid)>=confidence)high=mid;else low=mid;
    }
    return high;
  }
  function packs(s,packs,index,target,ore){
    const {eligible,size}=pool(s,ore);
    const draws=packs*3,rate=1/size;
    const mass=distribution(draws,rate,150);
    const hit=-Math.expm1(draws*Math.log1p(-rate));
    const entries=names.map((name,i)=>{
      const count=s.stickers_array?.[i]??0,left=Math.max(0,150-count);
      const useful=eligible[i]?mass.reduce((sum,p,k)=>sum+p*Math.min(left,k),0):0;
      return {name,count,left,useful,eligible:eligible[i]};
    });
    const row=entries[index],p=row.eligible?rate:0;
    const need=Math.min(row.left,target);
    const total=entries.every(e=>!e.eligible||e.left>=draws)?draws:Math.min(draws,entries.reduce((sum,e)=>sum+e.useful,0));
    const unseen=entries.filter(e=>e.eligible&&!e.count).length;
    return {size,draws,entries,total,hit,unseen,newTypes:unseen*hit,need,p,
      chance:need===0?1:p?distribution(draws,p,need)[need]:0,
      median:packsFor(need,p,.5),high:packsFor(need,p,.95)};
  }
  function golden(count){
    const any=-Math.expm1(count*Math.log1p(-.2));
    return {any,unique:any*5,rows:goldenLoot.map(([name,quantity])=>({name,quantity,expected:count*quantity/5}))};
  }
  // fun_roll_gift_loot starts with a uniform ID and then applies successful
  // overrides in sequence. Walk backward so later successes take priority.
  const overrides=[
    [19,35,30,59],
    [12,40],
    [13,45],
    [16,37,37],
    [17,30,0],
    [20,33,30],
    [18,45,37],
    [14,100],
    [26,25,60],
    [31,125,60],
    [25,25,0,null,1],
    [28,30,60],
    [29,85,3],
    [30,250],
    [24,175,37],
    [32,250,70],
    [27,1000,60],
    [21,200],
    [22,2000],
    [15,2500]
  ];
  const ranges=[
    ["Relic Chest",3,5,"R"],
    ["Gems",20,40,"G"],
    ["Tier 2 Items",3,5,"T","fish_is_started",["Blue Cow",2,4]],
    ["Sushi",4,6,1,"O>=37",["Primal Meat",6,12]],
    ["5x Fragment Gain (min)",10,15,1,"O>=30",["Chaos Totem",10,15]],
    ["Gems",90,150,"G","O>=60",["2x Ore Income (min)",60,120]],
    ["Gold Flake Steak",1,2,1,"goldenOreChanceBeforeItems>=3",["Item Chest",25,40]],
    ["Cherry Charges",1500,2750,"C","world>2",["2x Game Speed (min)",20,45]],
    ["Gems",35,60,"G"],
    ["Relic Chest",5,10,"R"],
    ["5x Tick Chance +25% (min)",10,15,1,"O>=37",["Charge Magnet",12,20]],
    ["Skill Bit",2,5,"S"],
    ["Gifts",3,3],
    ["Gems",80,130,"G"],
    ["Mythic Chest",1,1],
    ["DIVINE Chest",1,1],
    ["Tier 2 Items",6,12,"T"],
    ["Fuel",-10,10,"F"],
    ["Sushi",15,24],
    ["2x Star Spawn Rate (min)",120,180],
    ["Idol Token",1,3,"I"],
    ["Miner Skin",1,1],
    ["Gilded Miner Skin",1,1],
    ["Gifts",25,25],
    ["Sushi",50,60],
    ["Frogspawn",1,3],
    ["Gems",15000,25000,"O>=70?2:1"],
    ["Forbidden Sushi",1,1],
    ["Cosmic Candy",1,2],
    ["Sticker",1,2],
    ["Buttery Lobster",1,2],
    ["Relic Chest",1000,2000],
    ["Gems",200000,300000]
  ];
  const stickers={"0":[1,8,13,26,32,5],"3":[0,9,31],"4":[11],"5":[17],"6":[7],"7":[3,18,24],"8":[6],"9":[28],"10":[25]};
  function odds(s,regular,gilded){
    const p=Array(33).fill(0);
    let remaining=1;
    for(let i=overrides.length-1;i>=0;i--){
      const [id,d,min=0,max,bh=0]=overrides[i];
      if(s.obelisk_level<min||s.obelisk_level>(max??Infinity)||(s.black_hole_level??0)<bh)continue;
      const winner=remaining/d;
      p[id===21&&!regular?13:id===22&&!gilded?23:id]+=winner;
      remaining-=winner;
    }
    for(let i=0;i<12;i++)p[i]=remaining/12;
    return p;
  }
  function ordinary(s,{count,ascension,fishing,regular,gilded,ore=beforeItems(s)}){
    const level=s.obelisk_level,d=1+.08*level,t=level>=64?3:1;
    const scales={G:d*(level>=64?5:1),R:d*t,T:t,I:1+ascension,
      S:d*(level>=60?2:1)*(level>=64?2:1)*(level>=70?3:1),
      C:(level-36)/6,'O>=70?2:1':level>=70?2:1};
    const gates={'fish_is_started':fishing,'O>=37':level>=37,'O>=30':level>=30,
      'O>=60':level>=60,'goldenOreChanceBeforeItems>=3':ore>=3,'world>2':s.worlds_unlocked>2};
    const totals=new Map(),cases=[];
    const probabilities=odds(s,regular,gilded);
    for(const [id,p] of probabilities.entries()){
      if(!p)continue;
      const r=ranges[id],primary=!r[4]||gates[r[4]];
      const [name,low,high,scale]=primary?r:r[5];
      const sticker=primary?Object.keys(stickers).find(key=>stickers[key].includes(id)):null;
      const boost=sticker==null?0:Math.min(150,s.stickers_array?.[sticker]??0)*.005;
      const multi=id===21||id===22?1:(1+2/20)*(1+49/2500)*(1+9*boost);
      let min=Math.trunc(low*(scales[scale]??1)),max=Math.trunc(high*(scales[scale]??1));
      if(scale==='C'){
        const extra=Math.round(s.bomb_capacity/100);
        min+=extra;max+=extra;
      }
      let mean=(min+max)/2;
      if(scale==='F'){
        const base=Math.round((level-18)*2)+41;
        mean=0;
        for(let roll=low;roll<=high;roll++)mean+=Math.max(30,base+roll)/(high-low+1);
        min=Math.max(30,base+low);max=Math.max(30,base+high);
      }
      const row=totals.get(name)??{name,p:0,expected:0};
      row.p+=p;
      row.expected+=p*mean*multi*count;
      totals.set(name,row);
      cases.push({id,name,min,max,p,boost,multi});
    }
    const rewards=Array.from(totals.values()).sort((a,b)=>b.p-a.p);
    for(const r of rewards)r.hit=-Math.expm1(count*Math.log1p(-r.p));
    return {rewards,cases};
  }
  return {ordinary,odds,names,requirements,beforeItems,pool,packs,golden};
})();
if(typeof module!=='undefined')module.exports=Gifts;

function initStickerPacks(controls){
  const pick=add(add(controls,'label','Target sticker '),'select');
  pick.id='stickers-pick';
  Gifts.names.forEach((name,i)=>pick.add(new Option(name,i)));
  controls.prepend(pick.parentElement);
  add(controls.parentElement,'p','Each pack rolls three times with replacement. Enter −1 for the Golden Ore estimate from the export, or the percentage before item bonuses.');
}
function drawStickers(s,values,{card,n,pct}){
  const [packs,target,manual]=values,index=Number($('stickers-pick').value);
  if(!Number.isSafeInteger(packs*3)||!Number.isInteger(target)||target>150||manual>100||(manual<0&&manual!==-1))
    return add($('stickers-results'),'p','Enter whole packs, 1–150 copies and −1 or a percentage from 0 to 100.');
  if(!Array.isArray(s.stickers_array)||s.stickers_array.length<12)
    return add($('stickers-results'),'p','This export does not include all sticker counts.');
  const ore=manual<0?Gifts.beforeItems(s):manual;
  const r=Gifts.packs(s,packs,index,target,ore),row=r.entries[index];
  const format=k=>Number.isFinite(k)?n(k):'Locked';
  const bonus=v=>{
    const b=Models.sticker(index,v);
    return '+'+n(b.value)+(b.percent?'%':' slots');
  };
  const effect=index===11?'Golden Frog chance':[1,2].includes(index)?'Bank capacity':'10× gift chance';
  card(row.name+' · '+effect,row.eligible?'The goal stops at 150 effective copies. Forecasts assume the current sticker pool stays fixed.':
    'Requires '+Gifts.requirements[index-6]+'.',[
      ['Owned',row.count],['Target count',row.count+r.need],['Per draw',pct(r.p)],
      ['Goal after '+n(packs)+' packs',pct(r.chance)],['Packs for 50% / 95%',format(r.median)+' / '+format(r.high)],
      ['Current bonus',bonus(row.count)],['Mean bonus after packs',bonus(row.count+row.useful)]]);
  card('Pack forecast','Capped stickers stay in the draw pool.'+(manual<0?' The estimate removes any active Lasagna bonus.':''),[
    ['Golden Ore before items',n(ore)+'%'+(manual<0?' · estimated':' · manual')],
    ['Eligible types',r.size+' / 12'],['Draws',r.draws],['Mean useful copies',r.total],
    ['Mean copies above cap',Math.max(0,r.draws-r.total)],['Mean new types',n(r.newTypes)+' / '+r.unseen]]);
  card('Sticker pool','Owned / expected useful additions, or the condition to unlock a type.',
    r.entries.map((e,i)=>[e.name,e.eligible?n(e.count)+' / +'+n(e.useful):Gifts.requirements[i-6]]));
}
function drawGolden(values,{card,n,pct}){
  const [count]=values;
  if(!Number.isSafeInteger(count))return add($('golden-results'),'p','Enter a whole number of Golden Gifts.');
  const g=Gifts.golden(count);
  card('Golden Gifts','One reward per opening. The opening delay is not a refill timer.',[
    ['Openings',count],['Each outcome',pct(.2)],['At least one specific outcome',pct(g.any)],
    ['Mean distinct reward types',n(g.unique)+' / 5']]);
  card('Golden rewards','Per hit / expected total. Ordinary gifts and packs are shown unopened.',
    g.rows.map(r=>[r.name,n(r.quantity)+' / '+n(r.expected)]));
}

function drawGifts(s,values,{card,n,pct}){
  const [count,ascension,fish,regular,gilded,manual]=values;
  if(![count,ascension].every(Number.isSafeInteger)||ascension>2||
     ![fish,regular,gilded].every(v=>[0,1].includes(v))||manual>100||(manual<0&&manual!==-1))
    return add($('gifts-results'),'p','Check whole counts, ascension (0–2), 0/1 flags and Golden Ore chance (−1 or 0–100).');
  if(!Number.isFinite(s.obelisk_level)||!Array.isArray(s.stickers_array)||!Number.isFinite(s.bomb_capacity))
    return add($('gifts-results'),'p','Load a full in-game stats export.');
  const ore=manual<0?Gifts.beforeItems(s):manual;
  const fishing=fish===1,summary=Gifts.ordinary(s,{count,ascension,fishing,regular,gilded,ore});
  const get=key=>summary.rewards.find(r=>r.name===key)?.expected??0;
  card('Ordinary gifts','Expected totals assume normal play after the tutorial. New gifts remain unopened. Skin availability and sticker bonuses stay fixed for the scenario.',[
    ['Openings',count],['Golden Ore before items',n(ore)+'%'],['Mean gems',get('Gems')],
    ['Mean relic chests',get('Relic Chest')],['Mean extra gifts',get('Gifts')],
    ['Mean stickers',get('Sticker')]]);
  card('Reward chances','Per opening / at least once across all openings. Multiple ways to earn the same reward are combined.',
    summary.rewards.map(r=>[r.name,pct(r.p)+' / '+pct(r.hit)]));
  card('Expected quantities','Includes the average effect of 3×, 50× and eligible sticker rolls. Rare jackpots can make averages much larger than typical results.',
    summary.rewards.map(r=>[r.name,r.expected]));
  card('Individual rolls','Base range / chance of this outcome / chance of a 10× sticker bonus on this outcome.',
    summary.cases.map(r=>[r.name,(r.min===r.max?n(r.min):n(r.min)+'–'+n(r.max))+' / '+pct(r.p)+' / '+pct(r.boost)]));
}

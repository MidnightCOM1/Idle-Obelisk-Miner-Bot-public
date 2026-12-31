'use strict';
const progressPages={prestige:'Prestige',regular:'Upgrades',gemshop:'Gem shop',relicplan:'Relics & idols',infernal:'Infernal cards'};
const progressInputs={
  regular:[['Mining level',1,1],['World reached',1,1]],
  prestige:[['Mining level',1,1],['XP since prestige',0],['Target level',20,1],['Measured XP / hour',0]],
  gemshop:[['Gems available',0],['Keep in reserve',0]],
  relicplan:[['Relic chests earned',0],['Meter progress',0],['Meter gain / hour',0],['Tier 1 levels above first',0],
    ...['Common','Rare','Epic','Legendary','Mythic','Divine'].map(name=>[name+' crafts',0])],
  infernal:Progression.categories.map(name=>[name,0])
};
const progressFields=id=>Array.from(document.querySelectorAll('#'+id+' input'));
let loadedFish=false;
function loadProgressDefaults(stats){
  if(loadedFish)return;
  loadedFish=true;
  progressFields('regular')[1].value=stats.worlds_unlocked??1;
  const inputs=progressFields('infernal');
  for(const [i,array] of [[5,stats.fishing_regular_card_array],[7,stats.fishing_legendary_card_levels_array]]){
    if(Array.isArray(array))inputs[i].value=array.filter(level=>level>=4).length;
  }
}
function connectProgress(){
  const button=$('progress-import'),status=$('progress-status');
  let saved=null,controller=null;
  const all=()=>Object.keys(progressPages).flatMap(progressFields);
  function restore(){
    controller?.abort();
    if(saved)all().forEach((input,i)=>input.value=saved[i]);
    saved=null;
    status.textContent='';
    if(Object.hasOwn(progressPages,active))render();
  }
  new MutationObserver(()=>{if(button.hidden)restore();}).observe(button,{attributeFilter:['hidden']});
  button.onclick=async()=>{
    if(button.hidden||button.disabled)return;
    button.disabled=true;
    controller=new AbortController();
    try{
      const response=await fetch('/api/save?source=phone',{signal:controller.signal,cache:'no-store'});
      if(!response.ok)throw Error();
      const data=await response.json();
      const v=Progression.readProgress(data.rows);
      if(button.hidden||controller.signal.aborted)return;
      saved??=all().map(input=>input.value);
      function fill(id,items){
        const inputs=progressFields(id);
        items.forEach((value,i)=>{if(value!=null)inputs[i].value=value;});
      }
      fill('prestige',[v.level,v.xp,Math.min(stats.xp_level_cap??v.level+1,v.level+1)]);
      fill('gemshop',[v.gems]);
      fill('regular',[v.level]);
      fill('relicplan',[v.earned,v.meter,null,v.upgrades,...v.crafts]);
      fill('infernal',v.counts);
      status.textContent='Imported '+new Date(data.modified*1000).toLocaleString()+' · Rates and reserves remain manual.';
      render();
    }catch{
      if(!button.hidden)status.textContent='Could not read compatible progress. Existing values kept.';
    }finally{button.disabled=false;}
  };
}
function drawProgress(id,values,s,{card,n,pct,eta}){
  const P=Progression;
  if(id==='prestige'){
    const [level,xp,goal,rate]=values,cap=s.xp_level_cap;
    if(!Number.isInteger(level)||!Number.isInteger(goal)||level>cap||goal<level||goal>cap||goal>1000){
      card('Level range','Choose a whole current and target level up to the exported cap of '+cap+'.',[]);return;
    }
    const pp=l=>P.prestige(l,s.prestige_point_multi,s.obelisk_level);
    const delta=Math.max(0,P.xpThreshold(goal)-xp);
    const mismatch=xp<P.xpThreshold(level)||(level<cap&&xp>=P.xpThreshold(level+1));
    card('Mining XP',mismatch?'XP does not match the entered level. Use total XP for this prestige.':'XP thresholds accumulate rounded level costs.',
      [['Level cap',cap],['XP at current level',P.xpThreshold(level)],['Next threshold',level===cap?'Cap reached':P.xpThreshold(level+1)],['Target threshold',P.xpThreshold(goal)],['XP remaining',delta],['Time to target',rate>0?eta(delta/rate*3600):'Enter XP / hour']]);
    card('Prestige now or later','Requires level 20. Each level above 200 adds another 5% to the base multiplier.',
      [['Now',pp(level)],['At target',pp(goal)],['Additional points',pp(goal)-pp(level)],['Extra points / h of waiting',rate>0&&delta>0?(pp(goal)-pp(level))*rate/delta:'—']]);
    const milestones=[level+1,level+5,level+10,20,100,200,201,goal,cap];
    card('Milestones','Total XP required · prestige points at current multiplier',
      [...new Set(milestones)].filter(x=>x>=level&&x<=cap).sort((a,b)=>a-b).map(x=>['Level '+x,n(P.xpThreshold(x))+' · '+n(pp(x))+' PP']));
  }
  if(id==='regular'){
    const [level,world]=values;
    if(!Number.isInteger(level)||!Number.isInteger(world)||world>4||level>400){
      card('Upgrade gates','Use whole levels from 1 to 400 and worlds from 1 to 4.',[]);return;
    }
    const rows=P.upgradeList(s,level,world);
    if(rows.some(r=>!Number.isFinite(r.owned))){
      card('Incomplete upgrade export','This version expects all 92 regular upgrade levels.',[]);return;
    }
    const open=rows.filter(r=>r.ready&&r.remaining);
    const upcoming=rows.filter(r=>r.zone<=world&&r.gate>level);
    const title=r=>'#'+r.id+' '+r.name;
    card('Regular upgrades','XP and world gates only. Grade and stock requirements can limit purchases. Enter your current level to check availability.',
      [['Pickaxe level',s.regular_upgrades_array[0]],['At modeled cap',rows.filter(r=>!r.remaining).length],['Eligible with levels left',open.length],
       ['Next XP gate',upcoming.length?'Lv '+upcoming[0].gate+' · '+upcoming[0].name:'None in selected worlds']]);
    card('Available by level','Current level / modeled cap · listed step size per upgrade.',
      open.length?open.map(r=>[title(r),r.owned+' / '+r.cap+' · '+r.step+r.unit]):[['Remaining upgrades','None']]);
    for(const zone of [1,2,3,4]){
      const group=rows.filter(r=>r.zone===zone);
      card('World '+zone+' · '+group.length+' upgrades','Caps include the exported levels of upgrades 21 and 44, except on the cap upgrades themselves.',
        group.map(r=>[title(r)+' · Lv '+r.gate,r.owned+' / '+r.cap+(r.remaining?r.ready?' · Open':' · Locked':' · Max')]));
    }
  }
  if(id==='gemshop'){
    const [balance,reserve]=values,spend=Math.max(0,balance-reserve);
    const shop=P.gemShop(s);
    const total=shop.reduce((v,row)=>v+row.cost,0);
    card('Gem budget','Each row below uses the same budget independently. No purchases are made.',
      [['Spendable',spend],['All remaining levels',total],['Missing after reserve',Math.max(0,total-spend)],['Balance after maxing',balance>=total?balance-total:'Insufficient gems']]);
    for(const {id,name,level,price,left,cap,cost} of shop){
      const qty=Math.min(left,Math.floor(spend/price)),after=level+qty;
      const effect=l=>[n(1+l*.2)+'×',n(5**l)+'×',n(l+1)+' rolls',n(1+l)+'×',n(1+l*.2)+'× / +'+n(l*10)+' capacity','+'+l+' slots'][id];
      card(name+' · '+level+' / '+cap,left?'Isolated upgrade effect, before other bonuses.':'At cap.',
        [['Gems / level',price],['To max',cost],['Affordable levels',qty],['Current effect',effect(level)],['After purchase',effect(after)]]);
    }
  }
  if(id==='relicplan'){
    const [earned,meter,rate,upgrades,...crafts]=values;
    if(![earned,upgrades,...crafts].every(Number.isSafeInteger)||earned>6000){
      card('Check inputs','Use whole counts and at most 6,000 earned chests.',[]);return;
    }
    const req=P.relicRequirement(earned),left=Math.max(0,req-meter);
    card('Relic chest meter','Use your measured meter gain per real hour, including current multipliers.',
      [['Required',req],['Filled',pct(meter/req)],['Remaining',left],['Time to next',rate>0?eta(left/rate*3600):'Enter meter rate'],['Following threshold',P.relicRequirement(earned+1)]]);
    card('Tier 1 artifacts','Sum each owned artifact’s levels beyond its first level. This cost grows by one with each further upgrade.',
      [['Next level',10+upgrades],['Next 5 levels',5*(10+upgrades)+10],['Next 10 levels',10*(10+upgrades)+45]]);
    card('Idol summons','Enter prior crafts per rarity. These are raw price factors before any UI rounding. Each is capped at 999.',
      crafts.map((count,i)=>[progressInputs.relicplan[i+4][0].replace(' crafts',''),n(P.idolCost(count,i))]));
  }
  if(id==='infernal'){
    const caps=[86,86,16,23,11,44,28,11,21,51];
    if(values.some((v,i)=>v>caps[i])){
      card('Check counts','Entered counts exceed the available cards.',caps.map((cap,i)=>[P.categories[i],cap]));return;
    }
    if(!values.every(Number.isSafeInteger)){card('Card counts','Use non-negative whole numbers.',[]);return;}
    const factors=P.infernal(s,values);
    const tribute=s.fishing_legendary_tribute_levels_array?.[7]??0;
    const available=[tribute>=2,tribute>=2,s.pet_skin_set_a_array?.[14]>=1,s.skill_tree_nodes_array?.[54]>=1,null,
      tribute>=3,s.idols_array?.[24]>=1?null:false,tribute>=3,s.skill_tree_nodes_array?.[53]>=1,s.idols_array?.[34]>=1?null:false];
    card('Infernal scaling · '+values.reduce((a,b)=>a+b,0)+' cards','Enter card counts at level 4 or higher. Fish and legendary fish start from the export. Remaining counts default to zero.',
      factors.map(({name,value},i)=>[name,n(value)+'×'+(available[i]?'':available[i]===null?' · Check unlock':' · Locked')]));
    card('One more card','Relative scaling gain in the same category, assuming it is unlocked. Check coal upgrade 11 for drones and active idols for archaeology and misc.',
      factors.map(({name,gain})=>[name,values[i]>=caps[i]?'Max':pct(gain)]));
  }
}

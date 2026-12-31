'use strict';
function drawMilestone(id,pick,values,s,card,n){
  const M=Milestones;
  const valid=(levels,length)=>Array.isArray(levels)&&levels.length>=length&&
    levels.slice(0,length).every(v=>Number.isSafeInteger(v)&&v>=0&&v<10000);
  if(!values.every(Number.isInteger)||values[2]>1000){
    card('Check inputs','Use whole amounts and an extra cap of at most 1,000.',[]);return;
  }
  if(id==='telescope'){
    if(!valid(s.stars_regular_upgrades_array,16)||!valid(s.stars_super_star_upgrades_array,22)||
       s.stars_regular_upgrades_array[8]>5){
      card('Incomplete export','Check regular and Super Star upgrade levels.',[]);return;
    }
    const rows=Telescope.upgrades.map(row=>Telescope.plan(s,row,values[0]));
    const row=Telescope.upgrades[pick],r=rows[pick];
    const label=row=>row.name.endsWith(row.perLevel)||row.perLevel==='Unlock'?row.name:row.name+' · '+row.perLevel;
    const cost=obj=>obj?Object.entries(obj).map(([k,v])=>n(v)+' '+k).join(' + '):'Maxed';
    card(label(row),'The preview stops at the current cap.',[
      ['Level / cap',r.level+' / '+r.cap],['Requires',r.gates.join(', ')||'Listed gates met'],
      ['Next purchase',cost(r.next)],['Target level',r.target]]);
    card('Materials for this plan','Includes the first purchase.',
      r.next?Object.entries(r.costs).map(([key,v])=>{
        const stock=key==='Super Stars'?progressInventory?.superStars:
          progressInventory?.veins[Telescope.veins.indexOf(key.replace(/ veins$/,''))];
        return [key,inventoryCost(v,stock,n)];
      }):[['Remaining levels',0]]);
    for(const [title,start,end] of [['Regular',0,8],['Regular',8,16],['Super',16,27],['Super',27,38]]){
      card(title+' · '+(Telescope.upgrades[start].index+1)+'–'+(Telescope.upgrades[end-1].index+1),'Level / cap and next price.',
        rows.slice(start,end).map((v,i)=>[label(Telescope.upgrades[start+i]),
          v.level+' / '+v.cap+' · '+cost(v.next)+(v.gates.length?' · Locked':'')]));
    }
    return;
  }
  if(id==='starlevels'){
    const levels=s.stars_star_level_array;
    if(!valid(levels,M.stars.length)){
      card('Incomplete export','Missing star levels.',[]);return;
    }
    const [steps,balance,manual,orion]=values,row=M.stars[pick],level=levels[pick];
    const {bonus,total}=M.starBonus(s,pick,orion);
    const extra=total+manual;
    const plan=M.starPlan(row,level,steps,balance,extra);
    const info=level===0?'Discover this star first.':level>=plan.limit?'Check bonus levels in game before raising the cap.':'The preview stops at the entered limit.';
    card(row.name,info,[
      ['Level / modeled limit',level+' / '+plan.limit],
      ['Next price if unlocked',plan.next===null?'Undiscovered':n(plan.next)],
      ['Planned level',plan.target],['Cost in '+row.name+' stars',plan.cost],
      ['Affordable levels in plan',plan.affordable],['Still needed',Math.max(0,plan.cost-balance)]]);
    const note=pick===2?'Add two levels per Gemini Arcana exchange level.':pick===5?'Add one level per Virgo Arcana exchange level.':
      [13,14].includes(pick)&&orion<3?'Atlas inactive in this scenario. Check your Orion card level.':'The limit cannot fall below the level already reached.';
    card('Cap breakdown',note,[['Base cap',row.cap],...Object.entries(bonus),['Other bonuses',manual]]);
    card('Effects per level','The export already includes active bonuses.',
      row.effects.map((effect,i)=>['Effect '+(i+1),effect]));
    for(let i=0;i<M.stars.length;i+=8){
      card('Constellations '+(i+1)+'–'+Math.min(i+8,M.stars.length),'Level / calculated cap and next price before cap checks. Other bonuses apply to the selected star only.',
        M.stars.slice(i,i+8).map((r,j)=>{
          const l=levels[i+j];
          const cap=Math.max(l,r.cap+M.starBonus(s,r.id,orion).total+(r.id===pick?manual:0));
          return [r.name,l+' / '+cap+(l?' · '+n(M.starPrice(r,l)):' · Undiscovered')];
        }));
    }
    return;
  }
  const [one,two,arcana]=values;
  if(!valid(s.fishing_notices_array,M.notices.length)||!valid(s.fishing_legendary_tribute_levels_array,10)||
     !(s.fishing_token_multi>0)){
    card('Incomplete export','Check notice levels, legendary tributes and token multiplier.',[]);return;
  }
  const rows=M.notices.map((_,i)=>M.noticePlan(s,i,arcana)),r=rows[pick];
  const short=r.spend.map((cost,i)=>Math.max(0,cost-[one,two][i]));
  card(M.notices[pick].name,'The route includes missing levels on earlier rows. Costs use separate token balances.',[
    ['Current level / cap',r.level+' / '+r.cap],['Next price',r.next+' · Tier '+M.notices[pick].tier],
    ['Route to next level',r.path.map(([i,l])=>'#'+i+' Lv '+l).join(' → ')||'Maxed'],
    ['Tier 1 total / missing',n(r.spend[0])+' / '+n(short[0])],
    ['Tier 2 total / missing',n(r.spend[1])+' / '+n(short[1])],['Selected row to cap',r.remaining]]);
  card('Notice rewards','Tokens per completion and hand-ins needed for each tier if you repeat one difficulty.',
    M.rewards(s.fishing_token_multi).map((reward,i)=>[
      ['Easy','Medium','Hard','Expert'][i]+' · '+reward+' tokens',
      'T1 × '+n(Math.ceil(short[0]/reward))+' · T2 × '+n(Math.ceil(short[1]/reward))]));
  for(const tier of [1,2]){
    card('Tier '+tier+' upgrades','Current level / cap and next price. Locked rows require earlier upgrades.',
      rows.flatMap((item,i)=>M.notices[i].tier===tier?[
        ['#'+(i+1)+' · '+M.notices[i].name,item.level+' / '+item.cap+' · '+(item.next?n(item.next)+(item.path.length>1?' locked':''):'Maxed')]
      ]:[]));
  }
}
"use strict";
const $=id=>document.getElementById(id);
let base, newer, items=[], page=0, seq=0;
const labels={lvl:"Level",gems:"Gems",gold:"Gold",timesPrestigedEver:"Prestiges",banked_freebies:"Banked freebies",banked_lootbugs:"Banked lootbugs",freebies_claimed_ever:"Freebies claimed",isFounder:"Founder"};
function decimalDelta(a,b){
  const n=Math.max(...[a,b].map(x=>(x.split('.')[1]||'').length));
  const scaled=x=>BigInt(x.replace('.','')+'0'.repeat(n-(x.split('.')[1]||'').length));
  const d=scaled(b)-scaled(a);
  const str=(d<0n?-d:d).toString().padStart(n+1,'0');
  return (d<0n?'-':d>0n?'+':'')+(n?str.slice(0,-n)+'.'+str.slice(-n):str);
}
function format(x){
  if(x==null)return '—';
  const [whole,fraction]=x.split('.');
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g,',')+(fraction?'.'+fraction:'');
}
function element(parent,tag,text,cls=''){
  const node=document.createElement(tag);node.textContent=text;node.className=cls;parent.append(node);return node;
}
const materials="Tin Copper Mithril Adamant Runite Citrine Amethyst Topaz Obsidian Demonite VR-Tin VR-Amethyst VR-Demonite VR-ERROR Lunarium Earth-C-137 Meteorite Singularity Halium Blasphemite Angelite Elysium Enemite Beepboopium Radion-73 Cranium Lapis Quartz Glacialite Twinklestone Sandcasium Clamite Thunderstone Crabrock Hailstone Frostbite Icebloom Pinguinus Macawrock Cocore Rafflenium Carnivorian Infernite Blood-Onyx Cyrogem Pinnaclite".split(" ");
let tab="summary", snapshots=[], lookup=new Map(), latest;
const stamp=t=>new Date(t*1000).toLocaleString('de-DE');
const key=(s,k)=>s+'\u0000'+k;
// The sticker grid lists effects in export order.
const stickerLabels = {
  stickers_0: "10x Gems from Gifts",
  stickers_1: "Banked Freebies",
  stickers_2: "Banked Lootbugs",
  stickers_3: "10x Relics from Gifts",
  stickers_4: "10x Bits from Gifts",
  stickers_5: "10x Fuel from Gifts",
  stickers_6: "10x Cherry Charges from Gifts",
  stickers_7: "10x Sushi from Gifts",
  stickers_8: "10x Steak from Gifts",
  stickers_9: "10x Candy from Gifts",
  stickers_10: "10x Frogspawn from Gifts",
  stickers_11: "Golden Frog chance"
};
function title(s,k){
  if(s==='stickers' && Object.hasOwn(stickerLabels,k))return stickerLabels[k];
  const m=s==='currencies'&&k.match(/^(ore|bar|ore_sell_locked)_(\d+)$/);
  if(m&&materials[m[2]])return materials[m[2]]+' '+({ore:'ore',bar:'bar',ore_sell_locked:'sell lock'})[m[1]];
  if(s==='single_vars'&&Object.hasOwn(labels,k))return labels[k];
  return k.replaceAll('_',' ').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,x=>x.toUpperCase());
}
function message(text,error=false){$('message').textContent=text;$('message').className=error?'error':'';}
function delta(a,b){return a==null && b==null?'—':a==null?'New':b==null?'Removed':decimalDelta(a,b);}
function sign(v){return v.startsWith('+')?'gain':v.startsWith('-')?'loss':'';}
function record(id,name,value,cls=''){
 const e=element($(id),'div','','record');element(e,'span',name);element(e,'span',value,cls);
}
function cards(id,section,fields){
 $(id).replaceChildren();
 for(const [k,name] of Object.entries(fields)){
  const [,,a,b]=lookup.get(key(section,k))||[];
  const v=newer?b:a;
  const c=element($(id),'article','');
  element(c,'small',name);
  const display=k==='isFounder'&&v!=null?(v==='1'?'Yes':'No'):format(v);
  element(c,'strong',display,display.length>13?'long':'');
  if(newer){
   const d=delta(a,b);
   element(c,'small',d==='0'?'Unchanged':format(d),sign(d));
  }
 }
}
function summary(){
 cards('cards','single_vars',labels);
 cards('eventCards','event_new.data',{wave:'Wave',highestWave:'Highest wave',hp:'HP',gold:'Event gold'});
 const ores=items.filter(([s,k,a,b])=>s==='currencies'&&/^ore_\d+$/.test(k)&&a!=null&&(!newer||b!=null))
 .map(([,k,a,b])=>[materials[Number(k.slice(4))]||k,newer?delta(a,b):a])
 .sort((x,y)=>Number(y[1])-Number(x[1]));
 $('rankTitle').textContent=newer?'Largest ore gains':'Ore inventory';
 $('rank').replaceChildren();
 for(const [name,v] of ores.filter(x=>Number(x[1])>0).slice(0,5))record('rank',name,format(v),sign(v));
 if(!$('rank').children.length)element($('rank'),'p','No positive balances in this selection.');
 for(const id of ['recent','history']){
  $(id).replaceChildren();
  for(const [time,label] of latest.activity.slice(0,id==='recent'?5:undefined))record(id,label,stamp(time),'muted');
  if(!latest.activity.length)element($(id),'p','No matching actions in the saved game log.');
 }
}
function show(a,b=null){
 base=a;newer=b;latest=b||a;
 lookup=new Map(a.rows.map(([s,k,v])=>[key(s,k),[s,k,v]]));
 for(const [s,k,v] of b?.rows||[]){
  const id=key(s,k),r=lookup.get(id)||[s,k];r[3]=v;lookup.set(id,r);
 }
 items=[...lookup.values()];
 $('source').textContent=a.name+(b?'   →   '+b.name:'')+'   ·   '+latest.sections+' sections   ·   '+format(String(latest.entries))+' entries';
 const previous=$('section').value;
 $('section').replaceChildren(new Option('All categories',''));
 const catalog={...a.catalog,...latest.catalog};
 for(const [s,n] of Object.entries(catalog).sort()){
  const label=s.replaceAll('_',' ').replace(/^./,x=>x.toUpperCase());
  $('section').add(new Option(label+'  ('+n+')',s));
 }
 if(Object.hasOwn(catalog,previous))$('section').value=previous;
 $('changed').checked=!!b;
 $('diff').hidden=!b;
 summary();switchTab(tab);
 message([...(a.warnings||[]),...(b?.warnings||[])].join(' · '),true);
}
function switchTab(t){
 tab=t;
 for(const el of document.querySelectorAll('[data-tab]'))el.classList.toggle('active',el.dataset.tab===t);
 for(const id of ['summary','event','log','live'])$(id).hidden=id!==t;
 $('browser').hidden=['summary','log','live'].includes(t);
 if(t==='live')refreshStats();
 $('section').hidden=t!=='fields';$('type').hidden=t!=='ores';
 $('q').value='';page=0;render();
}
function render(){
 if(!latest||$('browser').hidden)return;
 const q=$('q').value.toLowerCase().trim();
 const section=tab==='event'?'event_new.data':tab==='ores'?'currencies':$('section').value;
 const buffers=section==='rng_buffers';
 $('diff').hidden=!newer||buffers;
 const compared=!!newer&&!buffers;
 const hours=compared?(newer.modified-base.modified)/3600:0;
 const rates=hours>0 && tab==='ores';
 const all=tab==='fields'&&!section;
 let rows=buffers?latest.blocks.map(([k,n])=>['rng_buffers',k,n==null?'—':String(n)]):items;
 rows=rows.filter(([s,k,a,b])=>{
  if(section && s!==section && !(section==='event_new'&&s==='event_new.data'))return false;
  if(tab==='ores'&&(!/^(ore|bar)_\d+$/.test(k)||!k.startsWith($('type').value+'_')))return false;
  if(compared&&$('changed').checked&&a===b)return false;
  return (s+' '+k+' '+title(s,k)).toLowerCase().includes(q);
 });
 $('note').textContent=buffers?'Decoded sizes only.': ['gift_codes','networking'].includes(section)?'Private entries are hidden.':tab==='fields'?'Numeric fields only. Event values are expanded. Original keys appear below names.':'';
 $('head').replaceChildren();const h=element($('head'),'tr','');
 if(all)element(h,'th','Section');
 element(h,'th',buffers?'Buffer':tab==='ores'?'Material':'Field');
 for(const name of compared?['Baseline','Newer','Change']:[buffers?'Bytes':'Saved amount'])element(h,'th',name,'num');
 if(rates){
  element(h,'th','Net / hour','num');
  element(h,'th','Net / day','num');
  $('note').textContent='Projected from '+hours.toFixed(2)+' h between file timestamps. Includes spending and sales.';
 }else if(compared&&tab==='ores'){
  $('note').textContent='Rates require a newer comparison file with a later timestamp.';
 }
 $('rows').replaceChildren();page=Math.min(page,Math.max(0,Math.ceil(rows.length/80)-1));
 for(const [s,k,a,b] of rows.slice(page*80,page*80+80)){
  const tr=element($('rows'),'tr','');
  if(all)element(tr,'td',s);
  const name=element(tr,'td',title(s,k));name.title=k;
  if(tab==='fields'&&!buffers)element(name,'small',k);
  element(tr,'td',format(a),'num');
  if(compared){element(tr,'td',format(b),'num');const d=delta(a,b);element(tr,'td',format(d),'num '+sign(d));
   if(rates)for(const duration of [1,24]){
    const rate=Number(d)*duration/hours;
    element(tr,'td',Number.isFinite(rate)?rate.toLocaleString('en-US',{maximumFractionDigits:2}):'—','num '+sign(d));
   }
  }
 }
 if(!rows.length)element($('rows'),'tr','').append(Object.assign(document.createElement('td'),{colSpan:rates?6:5,textContent:'No matching values'}));
 $('count').textContent=rows.length+' fields · '+(page+1)+' / '+Math.max(1,Math.ceil(rows.length/80));
 $('prev').disabled=!page;$('next').disabled=(page+1)*80>=rows.length;document.querySelector('.scroll').scrollTop=0;
}
async function api(url,options){
 const r=await fetch(url,{cache:'no-store',...options});
 const data=await r.json().catch(()=>({error:'Cannot load this save.'}));
 if(!r.ok)throw Error(data.error||'Read failed.');return data;
}
async function refreshList(selected){
 snapshots=await api('/api/backups');
 $('backups').replaceChildren(...snapshots.map((f,i)=>new Option((i===0?'Latest · ':'')+stamp(f.modified),f.name)));
 const empty=!snapshots.length;
 if(empty)$('backups').add(new Option('No local backups yet',''));
 $('backups').disabled=$('delta').disabled=$('inspect').disabled=empty;
 if(selected&&[...$('backups').options].some(o=>o.value===selected))$('backups').value=selected;
}
async function read(src,file=null){
 if(file&&file.size>8388608)throw Error('File exceeds 8 MiB.');
 const query=src==='phone'?src:'backup&name='+encodeURIComponent(src);
 const data=await api(file?'/api/save':'/api/save?source='+query,file?{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:file}:{});
 if(file)data.modified=file.lastModified/1000;
 data.name=(file?file.name:src==='phone'?'Phone (Z:)':'Backup')+' · '+stamp(file?file.lastModified/1000:data.modified);
 return data;
}
async function run(fn){
 const id=++seq;$('files').open=false;
 message('Reading…');
 try{const [a,b,msg]=await fn();if(id!==seq)return;show(a,b);if(msg)message(msg);}
 catch(e){if(id===seq)message(e.message,true);}
}
$('backup').onclick=()=>run(async()=>{
 $('backup').disabled=true;
 try{
  const result=await api('/api/backups',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
  await refreshList(result.name);
  return [await read(result.name),null,'Backup verified and selected · '+result.name];
 }finally{$('backup').disabled=false;}
});
$('delta').onclick=()=>run(()=>Promise.all([read($('backups').value),read('phone')]));
$('inspect').onclick=()=>run(async()=>[await read($('backups').value)]);
$('phone').onclick=()=>run(async()=>[await read('phone')]);
for(const id of ['compare','open'])$(id).onchange=e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 run(async()=>id==='compare'&&base?[base,await read(null,file)]:[await read(null,file)]);
};
for(const el of document.querySelectorAll('[data-tab],[data-link]'))el.onclick=()=>switchTab(el.dataset.tab||el.dataset.link);
for(const id of ['q','changed','section','type'])$(id).oninput=()=>{page=0;render();};
$('prev').onclick=()=>{page--;render();};$('next').onclick=()=>{page++;render();};
let statsData = {}, statsBusy = false;
function showStats(){
 const q=$('statsQuery').value.toLowerCase().trim();
 const list=Object.entries(statsData).filter(([k])=>k.includes(q)||k.replaceAll('_',' ').includes(q));
 list.sort(([a],[b])=>a.localeCompare(b));
 $('statsCount').textContent=list.length+' / '+Object.keys(statsData).length+' stats';
 $('statsRows').replaceChildren();
 const display=v=>typeof v==='boolean'?(v?'Yes':'No'):v.toLocaleString('en-US',{maximumSignificantDigits:12});
 for(const [k,v] of list){
  const row=element($('statsRows'),'tr','');
  const field=element(row,'td',title('stats',k));
  element(field,'small',k);
  element(row,'td',Array.isArray(v)?v.map(display).join(', '):display(v));
 }
}
async function refreshStats(manual=false){
 if(statsBusy)return;
 statsBusy=true;
 const btn=$('exportStats');
 if(manual)btn.disabled=true;
 try{
  const resp=await fetch('/api/live-stats',manual?{method:'POST',headers:{'X-Stats-Request':'export'}}:{});
  if(!resp.ok)throw Error();
  const {data,status,due,enabled}=await resp.json();
  const info=data.exported?data.version+' · Last export '+stamp(data.exported):'No export yet';
  $('statsStatus').textContent=info+' · '+status+(due>Date.now()/1000&&status!=='Paused'?' · Next check '+stamp(due):'');
  btn.disabled=!enabled||status==='Exporting'||manual;
  if(data.stats&&$('statsRows').dataset.stamp!==String(data.exported)){
   statsData=data.stats;
   $('statsRows').dataset.stamp=String(data.exported);
   showStats();
  }
 }catch(e){$('statsStatus').textContent='Stats unavailable. Reconnecting…';btn.disabled=false;}
 finally{statsBusy=false;}
}
$('statsQuery').oninput=showStats;
$('exportStats').onclick=()=>refreshStats(true);
setInterval(()=>{if(tab==='live'&&!document.hidden)refreshStats();},4000);

if(!document.body.hidden){
switchTab('summary');
run(async()=>{
 await refreshList();
 try{return [await read('phone')];}
 catch(err){
  if(!snapshots.length){
   $('source').textContent='No save loaded. Connect Z: or open a local save.dat.';
   throw err;
  }
  return [await read($('backups').value),null,'Phone unavailable. Showing the latest local backup.'];
 }
});
}

(() => {
  const $ = id => document.getElementById(id);
  const search = $('cfg-search'), container = $('cfg-container');
  const sections = {
    adb:['Device & ADB','Phone layout, connection and timeouts'],
    startup_defaults:['Start-up features','Choose what runs when the bot opens'],
    freebies:['Freebie packs','Claim timing and estimated gems'],
    lootbug:['Lootbugs','Detection, timing and tap behaviour'],
    founders:['Founders bundle','Supply drops and retries'],
    notices:['Notices','Detection and automatic dismissal'],
    detect_level:['Level detection','Digit recognition for workflows'],
    screenshot_capture:['Screen capture','Retries and diagnostics'],
    screenshot_viewer:['Screenshot viewer','Select cached images'],
    running_detection:['Game detection','Check whether the game is open'],
    scroll:['Scrolling','Swipe distance and duration'],
    tapping:['Tap variation','Hold time and tap position'],
    workflows:['Workflows','Scheduling and logs']
  };
  const tidy = key => key.replaceAll('_',' ').toLowerCase().replace(/^./, c=>c.toUpperCase())
    .replace(/\badb\b/g,'ADB').replace(/\broi\b/g,'ROI');
  function filter(){
    const q=search.value.toLowerCase().trim();
    let matches=0;
    for(const group of container.querySelectorAll('.cfg-section')){
      const head=group.firstElementChild, body=head.nextElementSibling;
      const whole=head.textContent.toLowerCase().includes(q);
      let count=0;
      for(const row of body.querySelectorAll('.cfg-row')){
        const input=row.querySelector('input');
        row.hidden=!(whole || [input.dataset.key,input.title,row.textContent].join(' ').toLowerCase().includes(q));
        if(!row.hidden) count++;
      }
      group.hidden=!count;
      matches+=count;
      if(q && head.dataset.prior===undefined) head.dataset.prior=String(head.classList.contains('open'));
      const expanded=q ? !!count : head.dataset.prior==='true';
      if(!q) delete head.dataset.prior;
      for(const el of [head,body]) el.classList.toggle('open',expanded);
      head.setAttribute('aria-expanded',expanded);
    }
    $('cfg-empty').hidden=!!matches;
  }
  function decorate(){
    for(const group of container.querySelectorAll('.cfg-section')){
      const head=group.firstElementChild;
      const section=group.querySelector('.cfg-val')?.dataset.section;
      if(!section || head.dataset.ready) continue;
      head.dataset.ready='1';
      const [name,desc]=sections[section]||[tidy(section),''];
      head.textContent=name;
      const note=document.createElement('small');note.textContent=desc;head.append(note);
      head.role='button';head.tabIndex=0;head.setAttribute('aria-expanded','false');
      head.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();head.click();}};
      head.addEventListener('click',()=>head.setAttribute('aria-expanded',head.classList.contains('open')));
      for(const row of group.querySelectorAll('.cfg-row')){
        const label=row.querySelector('.cfg-key'), input=row.querySelector('.cfg-val');
        const key=input.dataset.key;
        const short=key.replace(new RegExp('^'+section+'_','i'),'');
        const text=tidy(row.querySelector('.cfg-unit')?.textContent ? short.replace(/_(MS|S|PX|PCT)$/,'') : short);
        label.textContent=text;
        label.title=key;
        label.onclick=()=>{
          input.focus();
          if(input.classList.contains('bool')) input.click();
        };
        input.setAttribute('aria-label',name+' · '+text);
        if(input.title && input.title!==key){
          const tip=document.createElement('small');tip.textContent=input.title;label.append(tip);
        }
        if(input.classList.contains('bool')){
          input.role='switch';
          const sync=()=>input.setAttribute('aria-checked',input.value==='true');
          sync();input.addEventListener('click',sync);
          input.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();input.click();}};
        }
      }
    }
    if(search.value) filter();
  }
  new MutationObserver(decorate).observe(container,{childList:true});
  decorate();
  search.oninput=filter;
  const quick=$('cfg-loot'), open=$('loot-options');
  quick.onclick=()=>open.click();
  const sync=()=>quick.hidden=open.hidden;
  new MutationObserver(sync).observe(open,{attributes:true,attributeFilter:['hidden']});
  sync();
  async function refresh(){
    if(document.hidden)return;
    try{
      const response=await fetch('/api/rewards');
      if(!response.ok)return;
      const data=await response.json();
      $('reward-summary').hidden=false;
      for(const k of ['packs','looted','windows']) $(k==='looted'?'reward-loot':'reward-'+k).textContent=data[k];
      const m=data.measurement;
      $('reward-observed').hidden=!m;
      if(m) $('reward-observed').querySelector('p').textContent=
        new Date(m.ts*1000).toLocaleString()+' · '+m.packs+' packs · '+m.start+' → '+m.end+
        ' gems (+'+(m.end-m.start)+'). Total balance change during the test, including other sources. Stonks observed by player: '+m.reported_stonks+'.';
    }catch{}
  }
  refresh();setInterval(refresh,10000);
})();
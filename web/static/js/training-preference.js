// This preference controls visibility only. Reading the save requires a separate click.
(() => {
  const viewer = document.getElementById('viewer-toggle');
  const link = document.getElementById('viewer-link');
  const viewing = document.body.id === 'save-viewer';
  function allowed() {
    try { return localStorage.getItem('iom.root.viewer') === 'on'; }
    catch { return false; }
  }
  viewer?.addEventListener('change', () => {
    try {
      if(viewer.checked) localStorage.setItem('iom.root.viewer','on');
      else localStorage.removeItem('iom.root.viewer');
    } catch {
      viewer.disabled = true;
      viewer.parentElement.append(' · Browser storage unavailable');
    } finally { sync(); }
  });
  const progressKey='iom.planner.progressImport';
  const progressToggle=document.getElementById('progress-toggle');
  const progressButton=document.getElementById('progress-import');
  progressToggle?.addEventListener('change',()=>{
    try{
      if(progressToggle.checked)localStorage.setItem(progressKey,'on');
      else localStorage.removeItem(progressKey);
    }catch{progressToggle.disabled=true;}
    sync();
  });
  const key = 'iom.planner.trainingImport';
  const toggle = document.getElementById('training-import-toggle');
  const button = document.getElementById('from-save');
  function sync() {
    if(viewer) viewer.checked = allowed();
    if(link) link.hidden = !allowed();
    if(viewing){
      document.body.hidden = !allowed();
      if(!allowed()) location.replace('/');
    }
    let progress=false;
    try{progress=localStorage.getItem(progressKey)==='on';}catch{}
    if(progressButton)progressButton.hidden=!progress;
    if(progressToggle)progressToggle.checked=progress;
    let enabled = false;
    try {
      enabled = localStorage.getItem(key) === 'on';
    } catch {
      // Storage can be disabled by browser privacy settings.
    }
    if (toggle) toggle.checked = enabled;
    if (button) button.hidden = !enabled;
  }
  if (toggle) toggle.addEventListener('change', () => {
    try {
      if (toggle.checked) localStorage.setItem(key, 'on');
      else localStorage.removeItem(key);
    } catch {
      document.getElementById('training-import-info').textContent =
        'Browser storage is unavailable. This preference could not be saved.';
    }
    sync();
  });
  window.addEventListener('storage', event => {
    if (event.key === progressKey || event.key === 'iom.root.viewer' || event.key === key || event.key === null) sync();
  });
  window.addEventListener('pageshow', sync);
  sync();
})();

const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const script=fs.readFileSync(require.resolve('../web/static/js/training-preference.js'),'utf8');

function page(viewing=false,blocked=false){
  const events={},storage=new Map(),elements={};
  let redirect;
  for(const name of ['viewer-toggle','viewer-link','training-import-toggle','from-save','progress-toggle','progress-import']){
    elements[name]={addEventListener(key,fn){this[key]=fn;}};
  }
  const body={id:viewing?'save-viewer':''};
  vm.runInNewContext(script,{
    window:{addEventListener(key,fn){events[key]=fn;}},
    document:{body,getElementById:key=>elements[key]},
    location:{replace(path){redirect=path;}},
    localStorage:{
      getItem(key){if(blocked)throw Error();return storage.get(key);},
      setItem(key,v){storage.set(key,v);},removeItem(key){storage.delete(key);}
    }
  });
  return {events,storage,elements,body,redirect};
}
test('both root controls default off and toggle independently across tabs',()=>{
  const {events,storage,elements:e}=page();
  assert.ok(e['viewer-link'].hidden&&e['from-save'].hidden);
  e['viewer-toggle'].checked=true;
  e['viewer-toggle'].change();
  assert.ok(!e['viewer-link'].hidden&&e['from-save'].hidden);
  storage.set('iom.planner.trainingImport','on');
  events.storage({key:'iom.planner.trainingImport'});
  assert.equal(e['from-save'].hidden,false);
  e['viewer-toggle'].checked=false;
  e['viewer-toggle'].change();
  assert.ok(e['viewer-link'].hidden&&!e['from-save'].hidden);
  storage.clear();events.storage({key:null});
  assert.ok(e['viewer-link'].hidden&&e['from-save'].hidden);
});
test('direct viewer links redirect by default, including blocked browser storage',()=>{
  for(const blocked of [false,true]){
    const p=page(true,blocked);
    assert.equal(p.body.hidden,true);
    assert.equal(p.redirect,'/');
  }
});

test('progress import is opt-in and separate from event and viewer settings',()=>{
  const {elements:e,events,storage}=page();
  assert.equal(e['progress-import'].hidden,true);
  e['progress-toggle'].checked=true;
  e['progress-toggle'].change();
  assert.equal(e['progress-import'].hidden,false);
  assert.ok(e['from-save'].hidden&&e['viewer-link'].hidden);
  storage.delete('iom.planner.progressImport');
  events.storage({key:'iom.planner.progressImport'});
  assert.equal(e['progress-import'].hidden,true);
});

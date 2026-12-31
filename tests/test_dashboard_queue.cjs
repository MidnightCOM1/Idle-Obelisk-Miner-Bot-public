const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const source=readFileSync(join(__dirname,'../web/static/js/dashboard-status.js'),'utf8');

function dashboard(){
  function element(){
    return {
      children:[],dataset:{},textContent:'',
      append(child){this.children.push(child);child.remove=()=>this.children.splice(this.children.indexOf(child),1);},
      get lastElementChild(){return this.children.at(-1);},
      set innerHTML(_){assert.fail('Queue labels must render as text');}
    };
  }
  const card=element(),summary=element(),list=element();
  const nodes={'card-queue':card,'queue-summary':summary,'queue-rows':list};
  const context=vm.createContext({document:{getElementById:id=>nodes[id],createElement:element},fmtSec:s=>s+'s'});
  vm.runInContext(source,context);
  return {card,list,summary,render:context.updateActionQueue,
    rows:()=>list.children.map(item=>item.children.map(child=>child.textContent))};
}

test('ordered queue keeps wait time separate from start estimate and sorts only scheduled checks',()=>{
  const d=dashboard();
  const state={active:{label:'Lootbug',elapsed_s:5.8,remaining_s:7.1},
    waiting:[{label:'Freebies',wait_s:2.4,eta_s:8},{label:'<img onerror=alert()>',wait_s:0,eta_s:null}],
    scheduled:[{label:'Later',eta_s:null},{label:'B',eta_s:17},{label:'A',eta_s:5}]};
  d.render(state);
  assert.equal(d.summary.textContent,'2 waiting');
  assert.deepEqual(d.rows(),[
    ['Running','Lootbug','5s elapsed · Est. 8s left'],
    ['Next','Freebies','2s waited · Est. start in 8s'],
    ['Queued 2','<img onerror=alert()>','Waiting'],
    ['Scheduled','A','Due in 5s'],['Scheduled','B','Due in 17s'],['Scheduled','Later','No ETA']
  ]);
  assert.equal(state.scheduled[0].label,'Later');
  const first=d.list.children[0];
  d.render({active:{...state.active,overdue:true}});
  assert.equal(d.list.children[0],first);
  assert.equal(first.dataset.kind,'late');
  assert.deepEqual(d.rows(),[['Running','Lootbug','5s elapsed · Past estimate']]);
});

test('no stale queue on empty, paused or legacy snapshots',()=>{
  const d=dashboard();
  d.render({paused:true,waiting:[{label:'Freebies',wait_s:0,eta_s:5}]});
  assert.equal(d.summary.textContent,'Paused');
  assert.deepEqual(d.rows(),[['Next','Freebies','Paused']]);
  d.render({active:null,scheduled:[],waiting:[]});
  assert.deepEqual(d.rows(),[['Idle','No upcoming actions','']]);
  d.render(undefined);
  assert.equal(d.card.hidden,true);
  d.render({active:{label:'Stats',elapsed_s:1,remaining_s:null}});
  assert.equal(d.card.hidden,false);
  assert.deepEqual(d.rows(),[['Running','Stats','1s elapsed']]);
});

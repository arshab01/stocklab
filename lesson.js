'use strict';
const $ = id => document.getElementById(id);
const pages = [...document.querySelectorAll('section')];
const minutes = [4,22,24,14,14,9,3];
const checks = [
 ['Starting prediction · Tea has 3 units, Rice 12 and Coffee 2. Which have fewer than 5?',1,'Tea only','Tea and Coffee','All three','Both 3 and 2 are below 5. Rice has 12.'],
 ['Which field should identify a product after it is renamed?',2,'name','stock','_id','Names and stock can change. A stable ID keeps references valid.'],
 ['After adding 10 to Tea, what does stock < 5 return?',0,'Coffee only','Tea and Coffee','Rice only','Tea reaches 13. Rice stays at 12 and Coffee stays at 2.'],
 ['Can isolated A3 guarantee the latest value and always answer?',1,'Yes, because it has a copy','No, it may miss a committed write','Yes, with a stock index','A copy or index cannot reveal an update that never arrived.'],
 ['One participant votes no in 2PC. What happens?',2,'Commit the other half','Ignore the vote','Abort the transfer','Every participant must prepare successfully before commit.'],
 ['Final case · A stale replica shows one unit after the last sale. What prevents a second sale?',0,'Atomic stock check and decrement on the authoritative path','Read twice from the stale copy','Add another tag','A conditional write serializes competing purchases. Repeated stale reads give no protection.'],
 ['Transfer check · Which query must visit both shards under our ID rule?',1,'Find p2','Find all products below 5','Find p3','The stock condition contains no routing key. Both shards can have matches.']
];
const initial = [{_id:'p1',name:'Tea',stock:3,tags:['drink']},{_id:'p2',name:'Rice',stock:12,tags:['food']},{_id:'p3',name:'Coffee',stock:2,tags:['drink']}];
const insert = 'db.products.insertMany('+JSON.stringify(initial,null,2)+');';
const find = n => 'db.products.find({stock:{$lt:'+n+'}});';
const update = 'db.products.updateOne({_id:"p1"},{$inc:{stock:10}});';
$('insert').textContent=insert;
$('update').textContent=update;
$('mongo').textContent=[insert,find(5),update,find(5),'db.products.find({});'].join('\n');
const storage='stocklab-v1';
let s={page:0,answers:{},attempts:{},docs:[],fields:{},limit:5};
try{Object.assign(s,JSON.parse(localStorage.getItem(storage)))}catch{}
const names=['why','map','policy','cost','review','reflect','feedback'];
function save(){
 try{localStorage.setItem(storage,JSON.stringify(s))}
 catch{$('save').textContent='Storage unavailable. Download before closing.'}
}
function evidence(){
 return [s.before && 'Before (<5) '+JSON.stringify(s.before),s.after && 'After (<5) '+JSON.stringify(s.after),
 s.local && 'Isolated local read = 3',s.latest && 'Isolated latest read unavailable',s.synced && 'Caught up to 13'].filter(Boolean).join('\n');
}
function refresh(){
 const done=checks.map((q,i)=>s.answers[i]===q[1]);
 const missing=[];
 if(!s.before||!s.after)missing.push('Run Find at 5 before and after restocking. Reset the lab if needed.');
 if(!s.local||!s.latest||!s.synced)missing.push('Test both isolated reads and reconnect.');
 if(!s.commit||!s.rollback)missing.push('Compare Commit and Roll back.');
 done[2]&&=!!(s.before&&s.after);
 done[3]&&=!!(s.local&&s.latest&&s.synced);
 done[4]&&=!!(s.commit&&s.rollback);
 names.slice(0,6).forEach((name,i)=>{
 if(!s.fields[name]?.trim()){done[i===5?6:5]=false;missing.push('Complete '+$(name).labels[0].textContent)}
 });
 const todo=checks.flatMap((q,i)=>s.answers[i]===q[1]?[]:[pages[i].dataset.title]);
 if(todo.length)missing.push('Revisit checks in '+todo.join(', '));
 $('status').textContent=missing.length?'Draft • '+missing.join(' '):'Activities complete • Written answers require human review.';
 $('count').textContent=done.filter(Boolean).length+' / 7 complete';
 document.querySelector('progress').value=done.filter(Boolean).length;
 pages.forEach((p,i)=>document.querySelector('nav').children[i].textContent=(done[i]?'✓ ':i+1+'. ')+p.dataset.title+' · '+minutes[i]+'m');
 $('evidence').textContent=evidence()||'No evidence yet. Start in Inventory lab.';
 save();
}
function show(i){
 s.page=i;
 pages.forEach((p,j)=>{
 p.classList.toggle('active',i===j);
 const b=document.querySelector('nav').children[j];
 if(i===j)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 });
 $('back').hidden=!i;$('next').hidden=i===6;
 refresh();
 const heading=pages[i].querySelector('h1,h2');
 heading.tabIndex=-1;heading.focus({preventScroll:true});window.scrollTo(0,0);
}
pages.forEach((p,i)=>{
 const b=document.createElement('button');b.onclick=()=>show(i);document.querySelector('nav').append(b);
 const box=p.querySelector('.quiz'),q=checks[i];
 box.innerHTML='<h3>'+q[0]+'</h3><output aria-live="polite"></output>';
 const out=box.lastChild;
 function paint(){
 if(s.answers[i]===undefined)return;
 out.textContent=(s.answers[i]===q[1]?'Correct. ':'Try again. ')+q[5];
 box.querySelectorAll('button').forEach((el,k)=>el.setAttribute('aria-pressed',k===s.answers[i]));
 }
 q.slice(2,5).forEach((a,k)=>{
 const btn=document.createElement('button');btn.textContent=a;
 btn.onclick=()=>{s.answers[i]=k;s.attempts[i]=(s.attempts[i]||0)+1;paint();refresh()};
 box.insertBefore(btn,out);
 });paint();
});
$('next').onclick=()=>show(s.page+1);
$('back').onclick=()=>show(s.page-1);
$('model').onchange=()=>$('advice').textContent=['Key–value • p1 directly retrieves Tea.','Document • filter stock while keeping tags in the result.','Wide-column • group by store and order by event time.'][$('model').selectedIndex];
$('model').onchange();
function render(){
 $('limit').value=s.limit;
 $('find').textContent=find(s.limit);
 document.querySelector('tbody').innerHTML=s.docs.map(d=>'<tr><td>'+d._id+'</td><td>'+d.name+'</td><td>'+d.stock+'</td><td>'+d.tags.join(', ')+'</td></tr>').join('');
 $('seed').disabled=!!s.docs.length;
 $('query').disabled=!s.docs.length;
 $('add').disabled=!s.before||!!s.updated;
 $('result').textContent=s.message||'Insert the three documents to begin.';
 refresh();
}
$('limit').onchange=()=>{s.limit=Number($('limit').value);s.message='Run Find to see the new result.';render()};
$('seed').onclick=()=>{s.docs=JSON.parse(JSON.stringify(initial));s.message='Inserted 3 products. Run Find with threshold 5 to unlock the refill.';render()};
$('query').onclick=()=>{
 const rows=s.docs.filter(d=>d.stock<s.limit).map(d=>({...d}));
 if(s.limit===5)s[s.updated?'after':'before']=rows;
 s.message='Below '+s.limit+' • '+rows.map(d=>d.name+' ('+d.stock+')').join(', ');render();
};
$('add').onclick=()=>{s.docs[0].stock+=10;s.updated=true;s.message='Tea now has 13 units. Run Find at 5 again.';render()};
$('reset').onclick=()=>{Object.assign(s,{docs:[],limit:5,before:null,after:null,updated:false,message:''});render()};
$('key').onchange=()=>$('route').textContent=$('key').value+' → Shard '+($('key').value==='p2'?'B (even)':'A (odd)');
$('key').onchange();
function draw(){
 $('diagram').textContent='Shard A • Tea\nA1 = 13    A2 = 13    A3 = '+(s.connected?'13 (current)':'3 (isolated)');
 $('heal').textContent=s.connected?'Replay partition':'Reconnect & catch up';
 $('read').textContent=s.read||'';refresh();
}
$('stale').onclick=()=>{if(!s.connected)s.local=true;s.read=s.connected?'Local read returns 13.':'Local read returns 3. Available, but stale.';draw()};
$('strong').onclick=()=>{if(!s.connected)s.latest=true;s.read=s.connected?'Authority reachable. Confirmed 13.':'Unavailable. A3 cannot verify the latest commit.';draw()};
$('heal').onclick=()=>{s.connected=!s.connected;if(s.connected)s.synced=true;s.read=s.connected?'Replication applied the missing increment.':'Replaying the original split.';draw()};
function transaction(action){
 $('sql').textContent="BEGIN;\nUPDATE bins SET qty=qty-1 WHERE site='warehouse';\nUPDATE bins SET qty=qty+1 WHERE site='shop';\n"+(action||'commit').toUpperCase()+";\nSELECT * FROM bins ORDER BY site;";
 $('transfer').textContent=!action?'Predict both quantities before choosing.':action==='commit'?'Committed • warehouse 12, shop 3. Total 15.':'Rolled back • warehouse 13, shop 2. Total 15.';
}
for(const op of ['commit','rollback'])$(op).onclick=()=>{s[op]=true;s.operation=op;transaction(op);refresh()};
for(const name of names){
 $(name).value=s.fields[name]||'';
 $(name).oninput=()=>{s.fields[name]=$(name).value;refresh()};
}
$('download').onclick=()=>{
 const report=['Stock Lab • Topic 04',$('status').textContent,'Inventory • '+(s.docs.length?insert:'Not run'),s.before?find(5):'',s.updated?update:'',s.after?find(5):'',evidence(),'Final collection '+JSON.stringify(s.docs),
 'SQL previews • '+['commit','rollback'].filter(op=>s[op]).join(', '),
 ...checks.map((q,i)=>q[0]+'\n'+(q[2+s.answers[i]]||'Unanswered')+' • attempts '+(s.attempts[i]||0)),
 ...names.map(n=>$(n).labels[0].textContent+'\n'+(s.fields[n]||''))].join('\n\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));a.download='stocklab-report.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
};
$('clear').onclick=()=>{if(confirm('Erase all answers and lab progress?')){try{localStorage.removeItem(storage)}catch{}location.reload()}};
render();draw();transaction(s.operation);show(s.page);

// Exercise the real event handlers with a minimal DOM adapter. Run from project root.
const fs = require('node:fs'), assert = require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
function element(){
 const children=[];
 return {children,labels:[{textContent:'Prompt'}],classList:{toggle(){}},focus(){},setAttribute(){},removeAttribute(){},append(b){children.push(b)},insertBefore(b){children.push(b)},querySelectorAll(){return children},lastChild:{},selectedIndex:0,value:'p1'};
}
const ids=Object.fromEntries([...html.matchAll(/ id="(.*?)"/g)].map(m=>[m[1],element()]));
const sections=[...html.matchAll(/<section data-title="(.*?)"/g)].map(m=>{
 const quiz=element();return {dataset:{title:m[1]},classList:element().classList,querySelector:()=>quiz};
});
const nav=element(),progress={};
global.document={getElementById:id=>ids[id],querySelectorAll:()=>sections,querySelector:q=>q==='nav'?nav:progress,createElement:element};
global.window={scrollTo(){}};
let state;
global.localStorage={getItem:()=>null,setItem:(k,v)=>state=JSON.parse(v)};
require('../lesson.js');
const click=id=>ids[id].onclick();
click('seed');click('query');
assert.deepEqual(state.before.map(r=>r.name),['Tea','Coffee']);
click('add');click('query');
assert.equal(state.before[0].stock,3);
assert.equal(state.docs[0].stock,13);
assert.deepEqual(state.after.map(r=>r.name),['Coffee']);
click('stale');assert.match(state.read,/3/);
click('strong');assert.match(state.read,/Unavailable/);
click('heal');click('stale');assert.match(state.read,/13/);
click('commit');assert.match(ids.transfer.textContent,/12/);
click('rollback');assert.match(ids.transfer.textContent,/13/);
[1,2,0,1,2,0,1].forEach((k,i)=>sections[i].querySelector().children[k].onclick());
for(const id of ['why','map','policy','cost','review','reflect']){
 ids[id].value='Sample';ids[id].oninput();
}
assert.equal(progress.value,7);
click('reset');assert.equal(progress.value,6);
console.log('Inventory, replicas, SQL previews, assessment and reset passed.');

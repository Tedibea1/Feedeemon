const test=require('node:test');
const assert=require('node:assert/strict');
const c=require('../src/characters.js');
test('progression identique à la base Belimon archivée',()=>{
 for(const [n,k] of [[1,.6],[2,.8],[3,1],[100,20.4],[1000,200.4]])assert.equal(c.coefficientForLevel(n),k);
 assert.deepEqual(c.statsForLevel('lena',1),{force:12,rapidite:6,constitution:18,maxHp:96});
 assert.deepEqual(c.statsForLevel('lena',3),{force:20,rapidite:10,constitution:30,maxHp:160});
});
test('starter individuel et compétence non cumulable',()=>{
 const a=c.createStarter('lena'),b=c.createStarter('lena');a.hp=1;assert.equal(b.hp,96);assert.equal(b.level,1);assert.equal(c.validStarter(b),true);assert.equal(c.validStarter({characterId:'other',level:1}),false);
 const s=c.get('lena').skill;assert.equal(s.power,.5);assert.equal(s.energyDrainPerSecond,3);assert.equal(s.durationTurns,4);assert.equal(s.refreshable,true);assert.equal(s.stackable,false);
});

const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
// DOM minimal pour exercer le vrai menu et le vrai dialogue, sans dépendance de navigateur.
function harness(lang='fr',initial={}){
 class Element{
  constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.events={};this.attributes={};this.hidden=false;this.textContent='';}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=nodes;}
  setAttribute(k,v){this.attributes[k]=v;}
  focus(){doc.activeElement=this;}
  addEventListener(k,fn){this.events[k]=fn;}
  querySelector(sel){return this.all().find(n=>sel==='button'?n.tagName==='button':sel.startsWith('.save-play')?n.className?.includes('save-play'):false)||null;}
  querySelectorAll(){return [];}
  all(){return [this,...this.children.filter(x=>x instanceof Element).flatMap(x=>x.all())];}
  click(){this.events.click?.({target:this});}
 }
 const body=new Element('body'),game=new Element('main'),panel=new Element('div');
 const doc={body,hidden:false,documentElement:{},activeElement:null,createElement:tag=>new Element(tag),createTextNode:v=>v,querySelector:s=>s==='#game'?game:null,querySelectorAll:()=>[],addEventListener(){}};
 const store=new Map([['feedeemon.language.v1',lang],['feedeemon.exploration.v2',JSON.stringify(initial)]]);
 const ctx=vm.createContext({document:doc,performance:{now:()=>1},setInterval(){},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},console});
 ctx.window=ctx;ctx.addEventListener=()=>{};
 for(const file of ['src/i18n.js','src/characters.js','src/title-menu.js'])vm.runInContext(read(file),ctx);
 const pos={map:'lab',x:8.5,z:6.4,dir:0};
 const menu=ctx.createFeedeemonTitle({preview(){},enter(){},position:()=>pos,clearInput(){},leave:()=>true});
 const find=(text,tag)=>game.all().find(n=>n.textContent===text&&(!tag||n.tagName===tag));
 const data=()=>JSON.parse(store.get('feedeemon.exploration.v2'));
 const resume=()=>{find(lang==='fr'?'Jouer':'Play','button').click();find(lang==='fr'?'Continuer':'Continue','button').click();};
 const code=read('index.html').split('function renderStory(s){')[1].split('function storyAction()')[0];
 Object.assign(ctx,{W:{id:'lab'},panel,titleMenu:menu,i18n:ctx.FeedeemonI18n,tText:ctx.FeedeemonI18n.t});
 vm.runInContext('function renderStory(s){'+code,ctx);
 const render=()=>{ctx.renderStory({speaker:'Scientifique'});return panel.all();};
 return {menu,resume,find,data,render,store};
}
test('choix au laboratoire, sauvegarde isolée, reprise et crédits en FR/EN',()=>{
 const initial={a:{label:'Test',pseudo:'Benjy',position:{map:'lab',x:8.5,z:6.4,dir:0},updatedAt:'2026-12-24'},b:{label:'Other',pseudo:'Tester',position:{map:'bedroom',x:4.1,z:4.4,dir:0},updatedAt:'2026-12-23'}};
 for(const lang of ['fr','en']){
  const h=harness(lang,initial);h.resume();
  assert.equal(h.menu.getStarter(),null);
  const card=h.render();assert.equal(card.find(e=>e.tagName==='img').src,'assets/characters/lena-square.jpeg');
  assert.equal(card.find(e=>e.tagName==='a').href,c.get('lena').artistUrl);
  assert.deepEqual(card.filter(e=>e.tagName==='dd').map(e=>e.textContent),[96,12,6,18]);
  assert.equal(card.find(e=>e.className==='starter-type').textContent,lang==='fr'?'Stuffing · Tank · Niveau 1':'Stuffing · Tank · Level 1');
  assert.equal(h.menu.chooseStarter('lena'),true);assert.equal(h.menu.chooseStarter('lena'),false);h.menu.save();
  assert.deepEqual(h.data().a.starter,{characterId:'lena',level:1,xp:0,hp:96,energy:100});assert.equal(h.data().b.starter,undefined);
  assert.equal(h.render().some(e=>e.dataset.act==='starter'),false);
  h.menu.home();const re=harness(lang,h.data());re.resume();assert.equal(re.menu.getStarter().characterId,'lena');
 }
});

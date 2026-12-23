/* Run with Node: node --test tests/i18n-dom.test.cjs
   Lightweight DOM/canvas stubs exercise the real index script order in local-renderer mode.
   Does not validate CSS visuals or WebGL. */
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
class Events{
 constructor(){this.listeners={};}
 addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}
 dispatch(type,event={}){event.target??=this;event.preventDefault??=()=>{};event.stopImmediatePropagation??=()=>{};for(const fn of this.listeners[type]||[])fn(event);this['on'+type]?.(event);}
}
class El extends Events{
 constructor(tag,doc){super();this.tagName=tag.toUpperCase();this.doc=doc;this.children=[];this.attributes={};this.dataset={};this.style={};this.className='';this.id='';this.type='';this.disabled=false;this.hidden=false;this.open=false;this.value='';this.clientWidth=1000;this.clientHeight=800;this.width=160;this.height=120;this._text='';this.classList={contains:c=>this.className.split(/\s+/).includes(c),add:c=>{if(!this.classList.contains(c))this.className=(this.className+' '+c).trim();},remove:c=>{this.className=this.className.split(/\s+/).filter(x=>x!==c).join(' ');}};}
 setAttribute(k,v){const value=String(v);this.attributes[k]=value;if(k==='class')this.className=value;else if(k==='id')this.id=value;else if(k==='type')this.type=value;else if(k==='hidden')this.hidden=true;else if(k==='disabled')this.disabled=true;else if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=value;else if(k==='width'||k==='height')this[k]=Number(value);else if(k==='lang')this.lang=value;}
 getAttribute(k){if(k==='class')return this.className;if(k==='id')return this.id;if(k==='type')return this.type;if(k.startsWith('data-'))return this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]??null;return this.attributes[k]??null;}
 append(...nodes){for(let n of nodes){if(typeof n==='string')n=this.doc.createTextNode(n);n.parent=this;this.children.push(n);}}
 replaceChildren(...nodes){this.children=[];this._text='';this.append(...nodes);}
 get textContent(){return this._text+this.children.map(n=>n.textContent).join('');}
 set textContent(s){this._text=String(s);this.children=[];}
 set innerHTML(markup){this.replaceChildren();parse(this,markup,this.doc);}
 get innerHTML(){return this.textContent;}
 querySelectorAll(sel){const result=[];const walk=e=>{for(const n of e.children){if(!n.tagName)continue;if(n.matches(sel))result.push(n);walk(n);}};walk(this);return result;}
 querySelector(sel){return this.querySelectorAll(sel)[0]||null;}
 matches(sel){return sel.split(',').some(s=>{const segments=s.trim().split(/\s+(?![^\[]*\])/);let current=this;if(!matchOne(current,segments.pop()))return false;for(let i=segments.length-1;i>=0;i--){current=current.parent;while(current&&!matchOne(current,segments[i]))current=current.parent;if(!current)return false;}return true;});}
 closest(sel){for(let n=this;n;n=n.parent)if(n.matches(sel))return n;return null;}
 focus(){this.doc.activeElement=this;}
 click(){if(!this.disabled)this.dispatch('click');}
 showModal(){this.open=true;}
 close(){this.open=false;this.dispatch('close');}
 getContext(){return new Proxy({}, {get:(target,k)=>target[k]??(()=>{}),set:(target,k,v)=>{target[k]=v;return true;}});}
 getBoundingClientRect(){return {width:this.clientWidth,height:this.clientHeight,left:0,top:0};}
}
function matchOne(e,sel){if(!e||!e.tagName)return false;if(sel.includes(':not(:disabled)')){if(e.disabled)return false;sel=sel.replace(':not(:disabled)','');}
 const tag=sel.match(/^[a-zA-Z][\w-]*/);if(tag&&e.tagName!==tag[0].toUpperCase())return false;
 for(const [,id] of sel.matchAll(/#([\w-]+)/g))if(e.id!==id)return false;
 for(const [,cl] of sel.matchAll(/\.([\w-]+)/g))if(!e.classList.contains(cl))return false;
 for(const [,a,v] of sel.matchAll(/\[([\w-]+)(?:=(?:"([^"]*)"|([^\]]*)))?\]/g)){const m=sel.match(new RegExp('\\['+a+'(?:=(?:"([^"]*)"|([^\\]]*)))?\\]'));const expected=m?.[1]??m?.[2];if(e.getAttribute(a)==null||(expected!==undefined&&e.getAttribute(a)!==expected))return false;}
 return true;
}
function decode(s){return s.replace(/&quot;/g,'"').replace(/&amp;/g,'&');}
function parse(parent,source,doc){const stack=[parent];for(let m of source.matchAll(/<\/(\w+)>|<(\w+)([^>]*)>|([^<]+)/g)){if(m[1]){if(stack.length>1)stack.pop();}else if(m[2]){const e=doc.createElement(m[2]);for(const [,k,v,w] of m[3].matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|[^\s]+))?/g))e.setAttribute(k,decode(v??w??''));stack.at(-1).append(e);if(!['br','input','meta','link','img','hr'].includes(m[2]))stack.push(e);}else if(m[4])stack.at(-1).append(doc.createTextNode(decode(m[4])));}}
function boot(storage=new Map(),storageBlocked=false,touch=false){
 const doc=new Events();doc.createElement=t=>new El(t,doc);doc.createTextNode=s=>({textContent:String(s)});
 doc.documentElement=doc.createElement('html');doc.body=doc.createElement('body');doc.documentElement.append(doc.body);doc.body.dataset.title='home';doc.hidden=false;
 doc.querySelectorAll=s=>doc.documentElement.querySelectorAll(s);doc.querySelector=s=>doc.documentElement.querySelector(s);
 const body=html.match(/<body[^>]*>([\s\S]*?)<script\b/)[1];parse(doc.body,body,doc);
 const ev=new Events();let frame=null,now=0,confirmed='';
 const ls={getItem:k=>{if(storageBlocked)throw Error('blocked');return storage.get(k)??null;},setItem:(k,v)=>{if(storageBlocked)throw Error('blocked');storage.set(k,String(v));}};
 const c={document:doc,console,localStorage:ls,performance:{now:()=>now},navigator:{getGamepads:()=>[]},devicePixelRatio:1,matchMedia:()=>({matches:touch}),requestAnimationFrame:fn=>{frame=fn;},setInterval:()=>0,setTimeout:fn=>{fn();},location:{search:'?local'},URLSearchParams,crypto:{randomUUID:()=>String(Math.random())},confirm:s=>{confirmed=s;return true;},getSelection:()=>null,addEventListener:ev.addEventListener.bind(ev)};
 c.window=c;vm.createContext(c);
 for(const [,attrs,text] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){let source=attrs.match(/src="([^"]+)"/);if(source)vm.runInContext(fs.readFileSync(path.join(root,source[1]),'utf8'),c);else if(text.length<600000)vm.runInContext(text,c);else new vm.Script(text);}
 const tick=()=>{now+=16;frame?.(now);};
 return {c,doc,storage,tick,get confirmed(){return confirmed;},$:(sel)=>doc.querySelector(sel),button:(label,container=doc.querySelector('#titleScreen')||doc.documentElement)=>{const b=container.querySelectorAll('button').find(n=>n.textContent===label);assert.ok(b,'missing button '+label);return b;}};
}
const snapshot=x=>JSON.stringify(x);
test('real script order, chooser, settings, preference and exact geometry roundtrip',()=>{
 const x=boot();assert.equal(x.$('#titleScreen').dataset.page,'language');const initial=snapshot(x.c.World.faces),collision=snapshot(x.c.World.obstacles);
 x.button('English').click();assert.equal(x.$('#titleScreen').dataset.page,'home');assert.equal(x.doc.documentElement.lang,'en');assert.notEqual(snapshot(x.c.World.faces),initial);assert.equal(snapshot(x.c.World.obstacles),collision);assert.equal(x.storage.get('feedeemon.language.v1'),'en');
 x.button('Settings').click();x.button('Français',x.$('#titleScreen')).click();assert.equal(x.doc.documentElement.lang,'fr');assert.equal(snapshot(x.c.World.faces),initial);
 x.button('English',x.$('#titleScreen')).click();assert.equal(boot(x.storage).doc.documentElement.lang,'en');assert.equal(boot(x.storage).$('#titleScreen').dataset.page,'home');
});
test('existing profile names untouched, map/position retained, dialog translation and save creation',()=>{
 const old={old:{label:'Jouer',pseudo:'Réglages',position:{map:'lab',x:8.5,z:6.5,dir:0},seconds:120,createdAt:'2026-01-01T00:00:00.000Z'}};
 const storage=new Map([['feedeemon.exploration.v2',JSON.stringify(old)],['feedeemon.language.v1','en']]);
 const x=boot(storage);x.button('Play').click();assert.equal(x.$('.save-card h2').textContent,'Jouer');assert.match(x.$('.save-card').textContent,/Réglages/);assert.match(x.$('.save-card').textContent,/Laboratory/);
 x.button('Continue').click();assert.equal(x.c.__rpg.world.id,'lab');assert.equal(x.$('#goal').textContent,'Talk to the scientist');assert.equal(x.c.__rpg.player.z,6.5);x.tick();
 x.$('#interact').click();assert.equal(x.$('#storypanel h2').textContent,'Welcome to the laboratory');x.c.document.querySelector('#storypanel').dispatch('click',{target:x.$('#storypanel button')});assert.equal(x.c.__rpg.storyOpen,false);
 x.$('#help').click();x.$('#gameLanguage [data-language=fr]').click();assert.equal(x.$('#goal').textContent,'Parle au scientifique');assert.equal(x.c.__rpg.player.z,6.5);assert.equal(x.$('#status').textContent,'Clavier · ZQSD / flèches');x.$('#close').click();
 let current=JSON.parse(storage.get('feedeemon.exploration.v2')).old;assert.equal(snapshot(current.position),snapshot(old.old.position));assert.equal(current.label,old.old.label);assert.equal(current.pseudo,old.old.pseudo);
 x.$('#homeReturn').click();x.button('Réglages').click();x.button('English',x.$('#titleScreen')).click();x.button('Back').click();x.button('Play').click();x.$('.save-card.empty .save-play').click();let form=x.$('form');
 form.dispatch('submit');assert.match(x.$('.title-error').textContent,/save name must contain/);
 const fields=form.querySelectorAll('input');fields[0].value='Épopée';fields[1].value='Benjy';form.dispatch('submit');assert.equal(x.c.__rpg.world.id,'bedroom');
 assert.equal(Object.values(JSON.parse(storage.get('feedeemon.exploration.v2'))).find(o=>o.pseudo==='Benjy').label,'Épopée');
});
test('storage unavailable: chooser remains usable and touch controls translated',()=>{
 const x=boot(new Map(),true,true);x.button('English',x.$('#titleScreen')).click();assert.equal(x.doc.documentElement.lang,'en');assert.equal(x.$('#status').textContent,'Touch · joystick');
 x.button('Settings').click();x.button('Français',x.$('#titleScreen')).click();assert.equal(x.doc.documentElement.lang,'fr');assert.equal(x.$('#status').textContent,'Tactile · joystick');
});

/* Les données de combat restent dans le stockage BELIMON. */
window.createFeedeemonTitle=function({api,preview,enter,position,clearInput,leave}){
 const KEY='feedeemon.exploration.v1',root=document.createElement('section');
 root.id='titleScreen';root.setAttribute('aria-label','Menu principal Feedeemon');document.querySelector('#game').append(root);
 let page='home',activeId=null,elapsed=0,stamp=performance.now(),lastPad=[],lastDirection=0,nextPad=0,working=false,error='',pendingProfile=null;
 let meta=Object.create(null);try{const p=JSON.parse(localStorage.getItem(KEY)||'{}');if(p&&typeof p==='object'&&!Array.isArray(p))Object.assign(meta,p);}catch(_){}
 const startPos={map:'bedroom',x:4.1,z:4.4,dir:0},labels={bedroom:'Ta chambre',living:'Ta maison',village:'Val des Échos',lab:'Laboratoire'};
 const byId=id=>Object.hasOwn(meta,id)?meta[id]:null;
 function persist(){try{localStorage.setItem(KEY,JSON.stringify(meta));return true;}catch(_){return false;}}
 function clock(){const n=performance.now();if(activeId&&!page&&!document.hidden)elapsed+=Math.min(10,Math.max(0,(n-stamp)/1000));stamp=n;}
 function save(){clock();if(!activeId||page)return;meta[activeId]={...byId(activeId),position:position(),seconds:Math.floor(elapsed),updatedAt:new Date().toISOString()};persist();}
 function adopt(s){if(page||!activeId||!s?.id||!s.starter)return;if(s.id===activeId){if(byId(activeId)?.draft){const {draft,...rest}=byId(activeId);meta[activeId]=rest;save();}return;}const m=byId(activeId);if(m?.draft&&!byId(s.id)){meta[s.id]={position:position(),seconds:Math.floor(elapsed),updatedAt:new Date().toISOString()};delete meta[activeId];}else if(byId(s.id))elapsed=Number(byId(s.id).seconds)||0;activeId=s.id;save();}
 function el(t,c,v){const e=document.createElement(t);if(c)e.className=c;if(v!==undefined)e.textContent=v;return e;}
 function btn(v,fn,c=''){const e=el('button',c,v);e.type='button';e.addEventListener('click',fn);return e;}
 function focusFirst(){(root.querySelector('input[type=text]')||root.querySelector('.save-play:not(:disabled)')||root.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});}
 function show(p){page=p;error='';root.hidden=false;root.dataset.page=p;document.body.dataset.title=p;clearInput();render();focusFirst();}
 function time(s){const m=Math.floor(Math.max(0,Number(s)||0)/60);return m<1?'Moins d’une minute':m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min';}
 function start(id,slot){const b=api();if(!b?.status().ready){error='Chargement des sauvegardes…';render();return;}const m=byId(id);if(slot&&!b.restore(id)){error='Impossible de charger cette partie.';render();return;}if(!slot)b.reset();activeId=id;elapsed=Math.max(0,Number(m?.seconds)||0);stamp=performance.now();page=null;root.hidden=true;delete document.body.dataset.title;enter(m?.position||startPos,slot?.starterId||null);save();if(slot&&['fighting','awaiting_switch'].includes(slot.event))enter.resumeBattle?.();}
 function clean(v){return String(v??'').replace(/\s+/g,' ').trim();}
 function validProfile(m){return !!m&&clean(m.label).length>=1&&clean(m.label).length<=36&&clean(m.pseudo).length>=2&&clean(m.pseudo).length<=22;}
 function create(index){if(working||!api()?.status().ready)return;pendingProfile={id:null,label:'Voyage '+index,pseudo:''};show('create');}
 function resumeDraft(id){const m=byId(id);if(validProfile(m))return start(id,null);pendingProfile={id,label:m?.label||'Nouvelle aventure',pseudo:m?.pseudo||''};show('create');}
 function confirmProfile(label,pseudo){label=clean(label);pseudo=clean(pseudo);if(!validProfile({label,pseudo}))return 'Le nom doit contenir 1 à 36 caractères et le pseudo 2 à 22 caractères.';
  if(!api()?.status().ready)return 'Le moteur est en cours de chargement.';
  const id=pendingProfile.id||'draft-'+(window.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)),old=byId(id),now=new Date().toISOString();
  meta[id]={draft:true,position:{...startPos},seconds:0,...old,label,pseudo,createdAt:old?.createdAt||old?.updatedAt||now,updatedAt:now};
  if(!persist()){if(old)meta[id]=old;else delete meta[id];return 'Stockage du navigateur indisponible.';}
  pendingProfile=null;start(id,null);return '';
 }
 async function remove(e){if(working||!window.confirm('Supprimer définitivement « '+e.label+' » ?'))return;working=true;render();try{if(!e.draft)await api().deleteSave(e.id);delete meta[e.id];persist();error='';}catch(err){error='Suppression impossible : '+(err?.message||'erreur de stockage');}finally{working=false;render();focusFirst();}}
 function render(){if(!page)return;root.replaceChildren();const layout=el('div','title-layout');root.append(layout);const b=api(),ready=!!b?.status().ready;
  if(page==='home'){const brand=el('div','title-brand');brand.append(document.createTextNode('FEEDEE'),el('span','','MON'),el('small','','UNE NOUVELLE AVENTURE'));const actions=el('div','title-actions');actions.append(btn('Jouer',()=>show('saves'),'primary'),btn('Réglages',()=>show('settings')),btn('Crédits',()=>show('credits')));layout.append(actions,brand);return;}
  if(page==='saves'){layout.append(el('h1','','Choisis ton aventure'),el('p','','Chaque sauvegarde possède sa propre progression.'));if(!ready){layout.append(el('p','','Chargement des sauvegardes…'),btn('Retour',()=>show('home')));return;}
   const actual=b.saves().map(s=>({...s,draft:false})),drafts=Object.entries(meta).filter(([id,m])=>m?.draft&&!actual.some(s=>s.id===id)).map(([id,m])=>({id,label:m.label||'Nouvelle aventure',pseudo:m.pseudo||'',draft:true,updatedAt:m.updatedAt||''}));
   const entries=actual.concat(drafts).sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||''))),grid=el('div','save-grid');layout.append(grid);
   for(let i=0;i<Math.max(3,entries.length+1);i++){const e=entries[i],card=el('article','save-card'+(e?'':' empty'));grid.append(card);card.append(el('h2','',e?e.label:'Voyage '+(i+1)));
    if(e){const m=byId(e.id),details=el('div','save-details'),img=el('img'),info=el('div');img.src='belimon/assets/placeholder.svg';img.alt='Portrait provisoire';info.append(el('strong','',e.pseudo||'Nouvelle aventure'),el('small','',e.draft?'Pas de partenaire':e.heroName+' · Rang '+e.rank),el('small','',e.draft?'Début de l’aventure':e.count+' Feedee'+(e.count>1?'s':'')+' · Étage '+e.floor));details.append(img,info);card.append(details,el('small','',(labels[m?.position?.map]||'Lieu non enregistré')+' · '+(m?time(m.seconds):'Temps non enregistré')));const del=btn('×',()=>remove(e),'danger save-delete');del.setAttribute('aria-label','Supprimer '+e.label);del.disabled=working;card.append(del);const go=btn('Continuer',()=>e.draft?resumeDraft(e.id):start(e.id,e),'primary save-play');go.disabled=working;card.append(go);
    }else{card.append(el('p','','Nouvelle aventure · Slot vide'));const go=btn('Jouer',()=>create(i+1),'save-play');go.disabled=working;card.append(go);}}
   if(error)layout.append(el('div','title-error',error));layout.append(btn('Retour',()=>show('home')));return;}
  const panel=el('div','title-panel');layout.append(panel);
  if(page==='create'){
   panel.append(el('h1','','Nouvelle aventure'),el('p','','Renseigne ton nom de partie et ton pseudo avant de commencer.'));
   const form=el('form','new-adventure-form');form.noValidate=true;
   const field=(caption,value,max,placeholder)=>{const label=el('label','profile-field',caption),input=el('input');input.type='text';input.value=value;input.maxLength=max;input.required=true;input.autocomplete='off';input.placeholder=placeholder;label.append(input);form.append(label);return input;};
   const name=field('Nom de la partie',pendingProfile.label,36,'Voyage 1'),pseudo=field('Pseudo du joueur',pendingProfile.pseudo,22,'Aventurier');
   const message=el('p','title-error','');message.setAttribute('role','alert');form.append(message);
   const submit=el('button','primary','Commencer l’aventure');submit.type='submit';form.append(submit);
   form.addEventListener('submit',e=>{e.preventDefault();message.textContent=confirmProfile(name.value,pseudo.value);});
   panel.append(form,btn('Retour',()=>{pendingProfile=null;show('saves');}));return;
  }
  if(page==='settings'){panel.append(el('h1','','Réglages'));if(ready){const config=b.audio();for(const [key,label] of [['music','Musique'],['sfx','Effets sonores']]){const row=el('label','',label),input=el('input');input.type='checkbox';input.checked=!!config[key];input.addEventListener('change',()=>b.audio({[key]:input.checked}));row.append(input);panel.append(row);}for(const [key,label] of [['musicVolume','Ambiance'],['combatVolume','Combat'],['sfxVolume','Effets sonores']]){const row=el('label','',label),input=el('input');input.type='range';input.min=0;input.max=100;input.value=config[key];input.setAttribute('aria-label',label);const val=el('small','',input.value+' %');input.addEventListener('input',()=>{b.audio({[key]:Number(input.value)});val.textContent=input.value+' %';});row.append(input,val);panel.append(row);}}else panel.append(el('p','','Chargement des réglages…'));
  }else panel.append(el('h1','','Crédits'),el('p','','Feedeemon — un projet de Tedibea1, développé avec Edith.'),el('p','','Exploration 3D : Three.js (MIT). Mécaniques et musique : BELIMON.'));
  panel.append(btn('Retour',()=>show('home')));
 }
 function move(d){const a=[...root.querySelectorAll('button:not(:disabled),input:not(:disabled)')];if(!a.length)return;const i=a.indexOf(document.activeElement);a[(i<0?(d>0?0:a.length-1):(i+d+a.length)%a.length)].focus({preventScroll:true});}
 function tick(t){if(!page)return false;const p=Array.from(navigator.getGamepads?.()||[]).find(Boolean);if(!p){lastPad=[];lastDirection=0;return true;}const bs=p.buttons.map(b=>b.pressed),edge=i=>bs[i]&&!lastPad[i];const d=bs[12]||bs[14]||p.axes[0]<-.5||p.axes[1]<-.5?-1:bs[13]||bs[15]||p.axes[0]>.5||p.axes[1]>.5?1:0;if(d&&(d!==lastDirection||t>nextPad)){move(d);nextPad=t+260;}lastDirection=d;if(edge(0)&&document.activeElement?.closest('#titleScreen'))document.activeElement.click();if(edge(1)&&page!=='home'){if(page==='create'){pendingProfile=null;show('saves');}else show('home');}lastPad=bs;return true;}
 window.addEventListener('keydown',e=>{if(!page)return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyZ','KeyQ','KeyS','KeyD','KeyE','Space','Escape','KeyX'].includes(e.code)){if(e.target?.matches('input[type=text]')&&e.code!=='Escape'){e.stopImmediatePropagation();return;}if(e.target?.matches('input')&&e.code.startsWith('Arrow')){e.stopImmediatePropagation();return;}e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(['Escape','KeyX'].includes(e.code)){if(page==='create'){pendingProfile=null;show('saves');}else if(page!=='home')show('home');}else if(['KeyE','Space'].includes(e.code)){if(document.activeElement?.closest('#titleScreen'))document.activeElement.click();}else move(['ArrowLeft','ArrowUp','KeyQ','KeyZ'].includes(e.code)?-1:1);}},true);
 window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{save();stamp=performance.now();});setInterval(()=>{if(!page)save();},5000);
 let wasReady=false;setInterval(()=>{const r=!!api()?.status().ready;if(page&&r&&!wasReady&&page!=='home'){render();focusFirst();}wasReady=r;},300);
 preview();show('home');return {get active(){return !!page;},profile(){const m=byId(activeId);return m?.draft&&validProfile(m)?{id:activeId,label:m.label,pseudo:m.pseudo,createdAt:m.createdAt}:null;},adopt,tick,save,home(){if(page||!leave())return;save();activeId=null;elapsed=0;preview();show('home');}};
};

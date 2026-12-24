/* Sauvegardes autonomes de l'exploration, sans moteur de combat. */
window.createFeedeemonTitle=function({preview,enter,position,clearInput,leave}){
 const i18n=window.FeedeemonI18n,t=i18n.t;
 const KEY='feedeemon.exploration.v2',root=document.createElement('section');
 root.id='titleScreen';root.setAttribute('data-i18n-aria','Menu principal Feedeemon');root.setAttribute('aria-label',t('Menu principal Feedeemon'));document.querySelector('#game').append(root);
 let page='home',activeId=null,elapsed=0,stamp=performance.now(),lastPad=[],lastDirection=0,nextPad=0,working=false,error='',pendingProfile=null;
 let meta=Object.create(null);
 try{const raw=localStorage.getItem(KEY);const p=JSON.parse(raw||localStorage.getItem('feedeemon.exploration.v1')||'{}');
 if(p&&typeof p==='object'&&!Array.isArray(p)){let n=0;for(const [id,m] of Object.entries(p)){if(!m||typeof m!=='object')continue;n++;const {draft,...rest}=m;meta[id]={...rest,label:typeof m.label==='string'&&m.label.trim()?m.label:'Voyage '+n,pseudo:typeof m.pseudo==='string'?m.pseudo:''};}}
 if(raw===null)localStorage.setItem(KEY,JSON.stringify(meta));}catch(_){}
 const startPos={map:'bedroom',x:4.1,z:4.4,dir:0},labels={bedroom:'Ta chambre',living:'Ta maison',village:'Val des Échos',lab:'Laboratoire',hospital:'Hôpital',shop:'Boutique'};
 const byId=id=>Object.hasOwn(meta,id)?meta[id]:null;
 const characters=window.FeedeemonCharacters;
 function getStarter(){const s=activeId&&byId(activeId)?.starter;return characters.validStarter(s)?{...s}:null;}
 function chooseStarter(id){if(page||!activeId||!characters.get(id)||getStarter())return false;const old=byId(activeId);if(!old)return false;meta[activeId]={...old,starter:characters.createStarter(id),position:position(),seconds:Math.floor(elapsed),updatedAt:new Date().toISOString()};if(persist())return true;meta[activeId]=old;return false;}
 function persist(){try{localStorage.setItem(KEY,JSON.stringify(meta));return true;}catch(_){return false;}}
 function clock(){const n=performance.now();if(activeId&&!page&&!document.hidden)elapsed+=Math.min(10,Math.max(0,(n-stamp)/1000));stamp=n;}
 function save(){clock();if(!activeId||page)return;meta[activeId]={...byId(activeId),position:position(),seconds:Math.floor(elapsed),updatedAt:new Date().toISOString()};persist();}
 function el(t,c,v){const e=document.createElement(t);if(c)e.className=c;if(v!==undefined)e.textContent=v;return e;}
 function btn(v,fn,c=''){const e=el('button',c,t(v));e.type='button';e.addEventListener('click',fn);return e;}
 function focusFirst(){(root.querySelector('input[type=text]')||root.querySelector('.save-play:not(:disabled)')||root.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});}
 function show(p){page=p;error='';root.hidden=false;root.dataset.page=p;document.body.dataset.title=p;clearInput();render();focusFirst();}
 function time(s){const m=Math.floor(Math.max(0,Number(s)||0)/60);return m<1?t('Moins d’une minute'):m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min';}
 function start(id){const m=byId(id);if(!m)return;activeId=id;elapsed=Math.max(0,Number(m.seconds)||0);stamp=performance.now();page=null;root.hidden=true;delete document.body.dataset.title;enter(m.position||startPos);save();}
 function clean(v){return String(v??'').replace(/\s+/g,' ').trim();}
 function validProfile(m){return !!m&&clean(m.label).length>=1&&clean(m.label).length<=36&&clean(m.pseudo).length>=2&&clean(m.pseudo).length<=22;}
 function create(index){if(working)return;pendingProfile={id:null,label:t('Voyage')+' '+index,pseudo:''};show('create');}
 function resume(id){const m=byId(id);if(validProfile(m))return start(id);pendingProfile={id,label:m?.label||t('Nouvelle aventure'),pseudo:m?.pseudo||''};show('create');}
 function confirmProfile(label,pseudo){label=clean(label);pseudo=clean(pseudo);if(!validProfile({label,pseudo}))return 'Le nom doit contenir 1 à 36 caractères et le pseudo 2 à 22 caractères.';
  const id=pendingProfile.id||'explore-'+(window.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)),old=byId(id),now=new Date().toISOString();
  meta[id]={position:{...startPos},seconds:0,...old,label,pseudo,createdAt:old?.createdAt||old?.updatedAt||now,updatedAt:now};
  if(!persist()){if(old)meta[id]=old;else delete meta[id];return 'Stockage du navigateur indisponible.';}
  pendingProfile=null;start(id);return '';
 }
 function remove(e){if(working||!window.confirm(t('Supprimer définitivement « {label} » ?',{label:e.label})))return;const old=byId(e.id);delete meta[e.id];if(!persist()){meta[e.id]=old;error='Suppression impossible : stockage indisponible.';}else error='';render();focusFirst();}
 function render(){if(!page)return;root.replaceChildren();const layout=el('div','title-layout');root.append(layout);
  if(page==='language'){const panel=el('div','title-panel language-panel');panel.append(el('h1','','Choisis ta langue / Choose your language'),languageButtons(value=>{i18n.set(value);show('home');}));layout.append(panel);return;}
  if(page==='home'){const brand=el('div','title-brand');brand.append(document.createTextNode('FEEDEE'),el('span','','MON'),el('small','',t('UNE NOUVELLE AVENTURE')));const actions=el('div','title-actions');actions.append(btn('Jouer',()=>show('saves'),'primary'),btn('Réglages',()=>show('settings')),btn('Crédits',()=>show('credits')));layout.append(actions,brand);return;}
  if(page==='saves'){layout.append(el('h1','',t('Choisis ton aventure')),el('p','',t('Chaque sauvegarde possède sa propre progression.')));const saved=Object.entries(meta).map(([id,m])=>({id,label:m.label||t('Nouvelle aventure'),pseudo:m.pseudo||'',updatedAt:m.updatedAt||''}));
   const entries=saved.sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||''))),grid=el('div','save-grid');layout.append(grid);
   for(let i=0;i<Math.max(3,entries.length+1);i++){const e=entries[i],card=el('article','save-card'+(e?'':' empty'));grid.append(card);card.append(el('h2','',e?e.label:t('Voyage')+' '+(i+1)));
    if(e){const m=byId(e.id),details=el('div','save-details'),info=el('div');info.append(el('strong','',e.pseudo||t('Profil à compléter')),el('small','',characters.validStarter(m.starter)?characters.get(m.starter.characterId).name+' · '+t('Niveau {level}',{level:m.starter.level}):t('Exploration')));details.append(info);card.append(details,el('small','',t(labels[m?.position?.map]||'Lieu non enregistré')+' · '+time(m?.seconds)));const del=btn('×',()=>remove(e),'danger save-delete');del.setAttribute('aria-label',t('Supprimer {label}',{label:e.label}));card.append(del);card.append(btn('Continuer',()=>resume(e.id),'primary save-play'));
    }else{card.append(el('p','',t('Nouvelle aventure · Slot vide')));const go=btn('Jouer',()=>create(i+1),'save-play');go.disabled=working;card.append(go);}}
   if(error)layout.append(el('div','title-error',t(error)));layout.append(btn('Retour',()=>show('home')));return;}
  const panel=el('div','title-panel');layout.append(panel);
  if(page==='create'){
   panel.append(el('h1','',t('Nouvelle aventure')),el('p','',t('Renseigne ton nom de partie et ton pseudo avant de commencer.')));
   const form=el('form','new-adventure-form');form.noValidate=true;
   const field=(caption,value,max,placeholder)=>{const label=el('label','profile-field',t(caption)),input=el('input');input.type='text';input.value=value;input.maxLength=max;input.required=true;input.autocomplete='off';input.placeholder=placeholder;label.append(input);form.append(label);return input;};
   const name=field('Nom de la partie',pendingProfile.label,36,t('Voyage')+' 1'),pseudo=field('Pseudo du joueur',pendingProfile.pseudo,22,t('Aventurier'));
   const message=el('p','title-error','');message.setAttribute('role','alert');form.append(message);
   const submit=el('button','primary',t('Commencer l’aventure'));submit.type='submit';form.append(submit);
   form.addEventListener('submit',e=>{e.preventDefault();message.textContent=t(confirmProfile(name.value,pseudo.value));});
   panel.append(form,btn('Retour',()=>{pendingProfile=null;show('saves');}));return;
  }
  if(page==='settings'){panel.append(el('h1','',t('Réglages')),el('p','',t('Commandes disponibles : clavier ZQSD / WASD ou flèches, joystick tactile et manette.')),el('p','',t('Les réglages audio seront disponibles lorsque le son sera intégré à l’exploration.')),el('h2','',t('Langue')),languageButtons(value=>{i18n.set(value);focusFirst();}));
  }else{panel.append(el('h1','',t('Crédits')),el('p','',t('Feedeemon — un projet de Tedibea1, développé avec Edith.')),el('p','',t('Exploration 3D : Three.js (MIT).')));const c=characters.get('lena'),credit=el('p','',c.name+' — '+t('Créé par')+' '),link=el('a','artist-credit',c.artist);link.href=c.artistUrl;link.target='_blank';link.rel='noopener noreferrer';credit.append(link);panel.append(credit);}
  panel.append(btn('Retour',()=>show('home')));
 }
 function languageButtons(onChoose){const group=el('div','language-options');for(const [value,name] of [['fr','Français'],['en','English']]){const e=btn(name,()=>onChoose(value));e.dataset.language=value;e.setAttribute('lang',value);e.setAttribute('aria-pressed',String(i18n.language===value));group.append(e);}return group;}
 function move(d){const a=[...root.querySelectorAll('button:not(:disabled),input:not(:disabled)')];if(!a.length)return;const i=a.indexOf(document.activeElement);a[(i<0?(d>0?0:a.length-1):(i+d+a.length)%a.length)].focus({preventScroll:true});}
 function tick(t){if(!page)return false;const p=Array.from(navigator.getGamepads?.()||[]).find(Boolean);if(!p){lastPad=[];lastDirection=0;return true;}const bs=p.buttons.map(b=>b.pressed),edge=i=>bs[i]&&!lastPad[i];const d=bs[12]||bs[14]||p.axes[0]<-.5||p.axes[1]<-.5?-1:bs[13]||bs[15]||p.axes[0]>.5||p.axes[1]>.5?1:0;if(d&&(d!==lastDirection||t>nextPad)){move(d);nextPad=t+260;}lastDirection=d;if(edge(0)&&document.activeElement?.closest('#titleScreen'))document.activeElement.click();if(edge(1)&&page!=='home'&&page!=='language'){if(page==='create'){pendingProfile=null;show('saves');}else show('home');}lastPad=bs;return true;}
 window.addEventListener('keydown',e=>{if(!page)return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyZ','KeyQ','KeyS','KeyD','KeyE','Space','Escape','KeyX'].includes(e.code)){if(e.target?.matches('input[type=text]')&&e.code!=='Escape'){e.stopImmediatePropagation();return;}if(e.target?.matches('input')&&e.code.startsWith('Arrow')){e.stopImmediatePropagation();return;}e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(['Escape','KeyX'].includes(e.code)){if(page==='create'){pendingProfile=null;show('saves');}else if(page!=='home'&&page!=='language')show('home');}else if(['KeyE','Space'].includes(e.code)){if(document.activeElement?.closest('#titleScreen'))document.activeElement.click();}else move(['ArrowLeft','ArrowUp','KeyQ','KeyZ'].includes(e.code)?-1:1);}},true);
 window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{save();stamp=performance.now();});setInterval(()=>{if(!page)save();},5000);
 i18n.onChange(()=>{root.setAttribute('aria-label',t('Menu principal Feedeemon'));if(page==='settings')render();});
 preview();show(i18n.chosen?'home':'language');return {get active(){return !!page;},tick,save,getStarter,chooseStarter,home(){if(page||!leave())return;save();activeId=null;elapsed=0;preview();show('home');}};
};

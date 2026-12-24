/* Catalogue communautaire : données et progression indépendantes du futur moteur de combat. */
(function(){
 'use strict';
 const lena=Object.freeze({
  id:'lena',name:'Léna',type:'Stuffing',role:'Tank',image:'assets/characters/lena-square.jpeg',
  artist:'EL_Tritri',artistUrl:'https://www.deviantart.com/bigtree-art/art/Lena-57-to-112-1188574830',
  base:Object.freeze({force:20,rapidite:10,constitution:30,maxHp:160}),
  skill:Object.freeze({id:'overfill',name:'Remplissage',power:0.5,energyDrainPerSecond:3,durationTurns:4,refreshable:true,stackable:false,
   description:'Léna remplit l’estomac de son adversaire, dont l’énergie diminue progressivement sous l’effet de la digestion.'})
 });
 const catalog=Object.freeze({lena});
 function get(id){return Object.hasOwn(catalog,id)?catalog[id]:null;}
 function coefficientForLevel(level){if(!Number.isSafeInteger(level)||level<1)throw new RangeError('Invalid level');return (level+2)/5;}
 function statsForLevel(id,level){const c=get(id);if(!c)throw new RangeError('Unknown character');const k=coefficientForLevel(level);return Object.fromEntries(Object.entries(c.base).map(([key,v])=>[key,Math.max(1,Math.round(v*k))]));}
 function createStarter(id){const stats=statsForLevel(id,1);return {characterId:id,level:1,xp:0,hp:stats.maxHp,energy:100};}
 function validStarter(value){return !!value&&!!get(value.characterId)&&Number.isSafeInteger(value.level)&&value.level>0;}
 const api=Object.freeze({get,coefficientForLevel,statsForLevel,createStarter,validStarter});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.FeedeemonCharacters=api;
})();

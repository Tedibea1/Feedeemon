/* Bilingual interface; no gameplay or save-data translations. */
(function(){
  'use strict';
  const KEY='feedeemon.language.v1';
  const en={
  "Monde exploratoire": "Exploration area",
  "Val des Échos": "Echo Valley",
  "Ta chambre": "Your room",
  "Commandes": "Controls",
  "Retour à l’accueil": "Return to the main menu",
  "Accueil": "Home",
  "OBJECTIF": "OBJECTIVE",
  "Sors de chez toi": "Leave your house",
  "Minicarte": "Minimap",
  "Vous": "You",
  "Clavier · ZQSD / flèches": "Keyboard · WASD / arrow keys",
  "Rendu local": "Local renderer",
  "Joystick tactile": "Touch joystick",
  "Parler": "Talk",
  "Dialogue": "Dialogue",
  "Exploration": "Exploration",
  "Explore ta maison, le village, le laboratoire, l’hôpital et la boutique. Marche sur les seuils pour changer de carte. E ou A (manette) pour parler. Les chemins et les herbes hautes sont librement accessibles.": "Explore your house, the village, the laboratory, the hospital and the shop. Step through doorways to move between areas. Press E on your keyboard or A on your controller to talk. You're free to explore the paths and tall grass.",
  "Clavier :": "Keyboard:",
  "ZQSD, WASD ou flèches.": "WASD, ZQSD or arrow keys.",
  "Tactile :": "Touch:",
  "joystick virtuel.": "virtual joystick.",
  "Manette :": "Controller:",
  "stick gauche ou croix directionnelle.": "left stick or D-pad.",
  "Le personnage reste au centre jusqu'aux limites de la carte.": "Your character stays centered on the screen until you reach the edge of the map.",
  "Reprendre": "Resume",
  "Menu principal Feedeemon": "Feedeemon main menu",
  "Moins d’une minute": "Less than a minute",
  "Voyage": "Journey",
  "Nouvelle aventure": "New adventure",
  "Le nom doit contenir 1 à 36 caractères et le pseudo 2 à 22 caractères.": "The save name must contain 1–36 characters, and your nickname must contain 2–22.",
  "Stockage du navigateur indisponible.": "Browser storage is unavailable.",
  "Supprimer définitivement « {label} » ?": "Permanently delete “{label}”?",
  "Suppression impossible : stockage indisponible.": "Unable to delete this save: browser storage is unavailable.",
  "UNE NOUVELLE AVENTURE": "A NEW ADVENTURE",
  "Jouer": "Play",
  "Réglages": "Settings",
  "Crédits": "Credits",
  "Choisis ton aventure": "Choose your adventure",
  "Chaque sauvegarde possède sa propre progression.": "Each save file tracks your progress separately.",
  "Profil à compléter": "Profile setup required",
  "Lieu non enregistré": "Unknown location",
  "Supprimer {label}": "Delete {label}",
  "Continuer": "Continue",
  "Nouvelle aventure · Slot vide": "New adventure · Empty slot",
  "Retour": "Back",
  "Renseigne ton nom de partie et ton pseudo avant de commencer.": "Choose a name for your save file and enter your player nickname.",
  "Nom de la partie": "Save name",
  "Pseudo du joueur": "Player nickname",
  "Aventurier": "Adventurer",
  "Commencer l’aventure": "Start adventure",
  "Commandes disponibles : clavier ZQSD / WASD ou flèches, joystick tactile et manette.": "Controls: WASD, ZQSD or arrow keys; on-screen joystick; controller.",
  "Les réglages audio seront disponibles lorsque le son sera intégré à l’exploration.": "Audio settings will be available once sound is added to exploration mode.",
  "Feedeemon — un projet de Tedibea1, développé avec Edith.": "Feedeemon — a project by Tedibea1, developed with Edith.",
  "Exploration 3D : Three.js (MIT).": "3D exploration: Three.js (MIT).",
  "Langue": "Language",
  "Ta maison": "Your house",
  "Laboratoire": "Laboratory",
  "Hôpital": "Hospital",
  "Boutique": "Shop",
  "Herbes hautes": "Tall grass",
  "Étang des Saules": "Willow Pond",
  "Prairie des Échos": "Echo Meadow",
  "Lisière du bois": "Forest edge",
  "Village": "Village",
  "LABO": "LAB",
  "SOINS": "CARE",
  "BOUTIQUE": "SHOP",
  "Tactile · joystick": "Touch · joystick",
  "Manette · stick / croix": "Controller · left stick / D-pad",
  "Descends au salon": "Head downstairs to the living room",
  "Parle au scientifique": "Talk to the scientist",
  "Parle à l’accueil": "Talk to the receptionist",
  "Parle au marchand": "Talk to the shopkeeper",
  "Explore le Val des Échos": "Explore Echo Valley",
  "Scientifique": "Scientist",
  "Bienvenue au laboratoire": "Welcome to the laboratory",
  "Bienvenue, jeune aventurier ! Tu peux explorer librement le Val des Échos.": "Welcome, young adventurer! Feel free to explore Echo Valley.",
  "Personnel soignant": "Medical staff",
  "Bienvenue au centre de soins": "Welcome to the health center",
  "Nous sommes là pour accueillir les aventuriers. Les soins seront disponibles prochainement.": "We're here to welcome adventurers. Medical care will be available soon.",
  "Marchand": "Shopkeeper",
  "Bienvenue à la boutique": "Welcome to the shop",
  "Fais le tour de nos rayons ! Les achats seront disponibles prochainement.": "Feel free to browse our shelves! You'll be able to shop here soon.",
  "Fermer": "Close",
  "Choisis ton premier Feedeemon": "Choose your first Feedeemon",
  "Léna est dans ton équipe !": "Léna has joined your team!",
  "Créé par": "Created by",
  "Niveau {level}": "Level {level}",
  "PV": "HP",
  "Force": "Strength",
  "Rapidité": "Speed",
  "Constitution": "Constitution",
  "Remplissage": "Overfill",
  "Léna remplit l’estomac de son adversaire, dont l’énergie diminue progressivement sous l’effet de la digestion.": "Léna fills her opponent’s stomach, gradually draining their energy as they digest.",
  "Force ×0,5 · −3 énergie/s pendant 4 tours": "Strength ×0.5 · −3 energy/s for 4 turns",
  "Starter de test · Les combats seront disponibles prochainement.": "Test starter · Battles will be available soon.",
  "Choisir Léna": "Choose Léna",
  "La sélection n’a pas pu être sauvegardée.": "Your choice could not be saved."
};
  let lang='fr', chosen=false;
  try { const saved=localStorage.getItem(KEY); if(saved==='fr'||saved==='en'){lang=saved;chosen=true;} } catch (_) {}
  function t(s,values={}) {
    const translated=lang==='en' && Object.hasOwn(en,s)?en[s]:s;
    return String(translated).replace(/\{(\w+)\}/g,(token,k)=>Object.hasOwn(values,k)?String(values[k]):token);
  }
  const listeners=new Set();
  function applyStatic(){
    document.documentElement.lang=lang;
    for(const node of document.querySelectorAll('[data-i18n]')) node.textContent=t(node.getAttribute('data-i18n'));
    for(const node of document.querySelectorAll('[data-i18n-title]')) node.title=t(node.getAttribute('data-i18n-title'));
    for(const node of document.querySelectorAll('[data-i18n-aria]')) node.setAttribute('aria-label',t(node.getAttribute('data-i18n-aria')));
    for(const node of document.querySelectorAll('[data-language]')) node.setAttribute('aria-pressed',String(node.dataset.language===lang));
  }
  function set(value){
    if(value!=='fr'&&value!=='en') return false;
    lang=value; chosen=true;
    try{localStorage.setItem(KEY,value);}catch(_){}
    applyStatic();
    for(const fn of listeners)fn();
    return true;
  }
  window.FeedeemonI18n={t,set,get language(){return lang;},get chosen(){return chosen;},applyStatic,onChange(fn){listeners.add(fn);return ()=>listeners.delete(fn);}};
  applyStatic();
})();

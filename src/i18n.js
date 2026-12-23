/* Bilingual interface; no gameplay or save-data translations. */
(function(){
  'use strict';
  const KEY='feedeemon.language.v1';
  const en={
  "Monde exploratoire": "Exploration world",
  "Val des Échos": "Echo Valley",
  "Ta chambre": "Your room",
  "Commandes": "Controls",
  "Retour à l’accueil": "Back to the home menu",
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
  "Explore ta maison, le village, le laboratoire, l’hôpital et la boutique. Marche sur les seuils pour changer de carte. E ou A (manette) pour parler. Les chemins et les herbes hautes sont librement accessibles.": "Explore your house, the village, the laboratory, the hospital and the shop. Walk across doorways to change maps. Press E or A (controller) to talk. The paths and tall grass are freely accessible.",
  "Clavier :": "Keyboard:",
  "ZQSD, WASD ou flèches.": "WASD, ZQSD or arrow keys.",
  "Tactile :": "Touch:",
  "joystick virtuel.": "virtual joystick.",
  "Manette :": "Controller:",
  "stick gauche ou croix directionnelle.": "left stick or directional pad.",
  "Le personnage reste au centre jusqu'aux limites de la carte.": "The character stays in the centre until reaching the map boundaries.",
  "Reprendre": "Resume",
  "Menu principal Feedeemon": "Feedeemon main menu",
  "Moins d’une minute": "Less than a minute",
  "Voyage": "Journey",
  "Nouvelle aventure": "New adventure",
  "Le nom doit contenir 1 à 36 caractères et le pseudo 2 à 22 caractères.": "The save name must contain 1–36 characters and the nickname 2–22 characters.",
  "Stockage du navigateur indisponible.": "Browser storage is unavailable.",
  "Supprimer définitivement « {label} » ?": "Permanently delete “{label}”?",
  "Suppression impossible : stockage indisponible.": "Could not delete: storage unavailable.",
  "UNE NOUVELLE AVENTURE": "A NEW ADVENTURE",
  "Jouer": "Play",
  "Réglages": "Settings",
  "Crédits": "Credits",
  "Choisis ton aventure": "Choose your adventure",
  "Chaque sauvegarde possède sa propre progression.": "Each save has its own progress.",
  "Profil à compléter": "Profile incomplete",
  "Lieu non enregistré": "Location not recorded",
  "Supprimer {label}": "Delete {label}",
  "Continuer": "Continue",
  "Nouvelle aventure · Slot vide": "New adventure · Empty slot",
  "Retour": "Back",
  "Renseigne ton nom de partie et ton pseudo avant de commencer.": "Enter your save name and nickname before starting.",
  "Nom de la partie": "Save name",
  "Pseudo du joueur": "Player nickname",
  "Aventurier": "Adventurer",
  "Commencer l’aventure": "Start adventure",
  "Commandes disponibles : clavier ZQSD / WASD ou flèches, joystick tactile et manette.": "Available controls: WASD / ZQSD or arrow keys, touch joystick and controller.",
  "Les réglages audio seront disponibles lorsque le son sera intégré à l’exploration.": "Audio settings will be available when sound is added to exploration.",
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
  "Manette · stick / croix": "Controller · stick / D-pad",
  "Descends au salon": "Go downstairs to the living room",
  "Parle au scientifique": "Talk to the scientist",
  "Parle à l’accueil": "Talk to reception",
  "Parle au marchand": "Talk to the shopkeeper",
  "Explore le Val des Échos": "Explore Echo Valley",
  "Scientifique": "Scientist",
  "Bienvenue au laboratoire": "Welcome to the laboratory",
  "Bienvenue, jeune aventurier ! Tu peux explorer librement le Val des Échos.": "Welcome, young adventurer! You can explore Echo Valley freely.",
  "Personnel soignant": "Healthcare staff",
  "Bienvenue au centre de soins": "Welcome to the health centre",
  "Nous sommes là pour accueillir les aventuriers. Les soins seront disponibles prochainement.": "We are here to welcome adventurers. Treatment will be available soon.",
  "Marchand": "Shopkeeper",
  "Bienvenue à la boutique": "Welcome to the shop",
  "Fais le tour de nos rayons ! Les achats seront disponibles prochainement.": "Have a look around our shelves! Shopping will be available soon.",
  "Fermer": "Close"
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

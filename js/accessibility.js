'use strict';
P.MODES = {
  standard:{nom:'Standard', d:'Présentation habituelle.', r:{taille:100,contraste:false,police:'atkinson',espLettres:false,espLignes:false,auto:false,voix:true,animations:true,sansChrono:false}},
  aveugle:{nom:'Aveugle', d:'Lecture automatique, descriptions des images affichées, raccourcis clavier.', r:{voix:true,auto:true,raccourcis:true,animations:false}},
  malvoyant:{nom:'Malvoyant', d:'Texte à 150 %, contraste élevé, boutons très visibles.', r:{taille:150,contraste:true,animations:false}},
  dyslexie:{nom:'Dyslexie', d:'Police OpenDyslexic, lettres et lignes espacées, vocabulaire expliqué.', r:{police:'dyslexic',espLettres:true,espLignes:true,voix:true}},
  simplifie:{nom:'Simplifié', d:'Moins d\'informations, gros boutons, une chose à la fois.', r:{taille:115,animations:false}}
};
P.a11y = {
  mode(m){ Object.assign(P.prefs, P.MODES.standard.r, P.MODES[m].r, {mode:m}); P.savePrefs(); this.appliquer(); },
  appliquer(){
    const p=P.prefs, h=document.documentElement;
    h.style.fontSize = p.taille+'%';
    h.dataset.theme = p.theme==='auto' ? (matchMedia('(prefers-color-scheme: dark)').matches?'sombre':'clair') : p.theme;
    h.dataset.couleur = p.couleur; h.dataset.police = p.police; h.dataset.mode = p.mode;
    h.classList.toggle('contraste', p.contraste);
    h.classList.toggle('esp-lettres', p.espLettres);
    h.classList.toggle('esp-lignes', p.espLignes);
    h.classList.toggle('sans-anim', !p.animations);
  },
  annoncer(t){ const z=document.getElementById('annonce'); z.textContent=''; setTimeout(()=>{ z.textContent=t; },60); }
};
P.VOCABULAIRE = [
 ['Agglomération','Zone bâtie qui commence et finit à des panneaux spéciaux (F1 et F3).'],
 ['Chaussée','La partie de la route où roulent les véhicules.'],
 ['Accotement','Le bord de la route, à côté de la chaussée.'],
 ['Berme','Séparation entre deux chaussées.'],
 ['Arrêt','S\'immobiliser juste le temps de faire monter, descendre ou charger.'],
 ['Stationnement','Rester immobilisé plus longtemps qu\'un arrêt.'],
 ['Manœuvre','Action comme reculer, changer de bande ou sortir d\'un parking.'],
 ['Céder le passage','Laisser passer l\'autre sans le gêner.'],
 ['Tirette','Deux files fusionnent en alternant un véhicule de chaque file.'],
 ['MMA','Masse maximale autorisée : le poids maximum permis du véhicule chargé.']
];

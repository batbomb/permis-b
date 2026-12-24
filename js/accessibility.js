'use strict';
P.modes = () => ({
  standard:{nom:L('Standard','Standaard'), d:L('Présentation habituelle.','Gewone weergave.'), r:{taille:100,contraste:false,police:'atkinson',espLettres:false,espLignes:false,auto:false,voix:true,animations:true,sansChrono:false}},
  aveugle:{nom:L('Aveugle','Blind'), d:L('Lecture automatique, descriptions des images affichées, raccourcis clavier.','Automatisch voorlezen, beschrijvingen van beelden, sneltoetsen.'), r:{voix:true,auto:true,raccourcis:true,animations:false}},
  malvoyant:{nom:L('Malvoyant','Slechtziend'), d:L('Texte à 150 %, contraste élevé, boutons très visibles.','Tekst op 150 %, hoog contrast, goed zichtbare knoppen.'), r:{taille:150,contraste:true,animations:false}},
  dyslexie:{nom:L('Dyslexie','Dyslexie'), d:L('Police OpenDyslexic, lettres et lignes espacées, vocabulaire expliqué.','Lettertype OpenDyslexic, meer ruimte, woorden uitgelegd.'), r:{police:'dyslexic',espLettres:true,espLignes:true,voix:true}},
  simplifie:{nom:L('Simplifié','Eenvoudig'), d:L('Moins d\'informations, gros boutons, une chose à la fois.','Minder informatie, grote knoppen, één ding tegelijk.'), r:{taille:115,animations:false}}
});
P.a11y = {
  mode(m){ Object.assign(P.prefs, P.modes().standard.r, P.modes()[m].r, {mode:m}); P.savePrefs(); this.appliquer(); },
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
P.vocabulaire = () => L([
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
], [["Bebouwde kom", "Bebouwd gebied dat begint en eindigt met speciale borden (F1 en F3)."], ["Rijbaan", "Het deel van de weg waar voertuigen rijden."], ["Berm", "De strook naast de rijbaan."], ["Middenberm", "Scheiding tussen twee rijbanen."], ["Stilstaan", "Alleen stoppen om te laten in- of uitstappen of te laden."], ["Parkeren", "Langer stilstaan dan nodig om in te stappen of te laden."], ["Manoeuvre", "Bijvoorbeeld achteruitrijden, van rijstrook wisselen of een parking verlaten."], ["Voorrang verlenen", "De ander laten voorgaan zonder te hinderen."], ["Ritsen", "Twee files voegen om de beurt samen."], ["MTM", "Maximaal toegelaten massa: het hoogste gewicht van het geladen voertuig."]]);

'use strict';
// Jeu des panneaux, défi 3 vies, badges et sauvegarde.
(function(){
const page=(t,h)=>P.ui.page(t,h), E=s=>P.ui.E(s), $=id=>document.getElementById(id);
const record=(k,v)=>{ const r=P.store.lire('records',{}); if(v!=null && v>(r[k]||0)){ r[k]=v; P.store.ecrire('records',r); } return r[k]||0; };

// Une partie : on enchaîne les tirages jusqu'à la 3e erreur.
function partie(titre, cle, intro, tirer){
  let score=0, vies=3;
  const tour=()=>{
    const t=tirer();
    page(titre,`<p class="etat" role="status"><span aria-hidden="true">${'❤️'.repeat(vies)}</span><span class="sr">${L('Vies','Levens')} : ${vies}</span> · ${L('Score','Score')} : <b>${score}</b> · ${L('Record','Record')} : ${record(cle)}</p>
    <article class="carte">${t.media}<h2 tabindex="-1">${E(t.enonce)}</h2><div class="reponses" role="group" aria-label="${L('Réponses','Antwoorden')}">${t.choix.map((c,i)=>`<button class="rep" data-j="${i}"><b>${i+1}</b> ${E(c)}</button>`).join('')}</div><div id="resultat" role="status"></div><button class="principal grand" id="apres" hidden>${L('Continuer','Verder')}</button></article>`);
    const boutons=[...P.ui.main.querySelectorAll('[data-j]')];
    boutons.forEach(b=>b.onclick=()=>{
      if(b.getAttribute('aria-disabled')) return;
      const juste=+b.dataset.j===t.bon; juste?score++:vies--; t.noter(juste); record(cle,score);
      boutons.forEach((x,i)=>{ x.setAttribute('aria-disabled','true'); if(i===t.bon){ x.classList.add('juste'); x.append(L(' ✓ bonne réponse',' ✓ juist antwoord')); } });
      if(!juste){ b.classList.add('faux'); b.append(L(' ✗ votre réponse',' ✗ jouw antwoord')); }
      $('resultat').innerHTML=`<p><b>${juste?L('✅ Bonne réponse','✅ Juist antwoord'):L('❌ Mauvaise réponse','❌ Fout antwoord')}</b></p><p>${E(t.explication)}</p>`;
      const a=$('apres'); a.hidden=false; a.textContent=vies?L('Continuer','Verder'):L('Voir le score','Score bekijken');
      a.onclick=()=>{ if(vies) { tour(); P.ui.main.querySelector('h2').focus(); } else fin(); };
    });
  };
  const depart=record(cle);
  const fin=()=>{ if(score>depart) P.fete(); page(titre,`<p class="score">${score}</p><p>${L('Partie terminée. Record','Spel afgelopen. Record')} : ${record(cle)}</p><div class="actions"><button class="principal" id="encore">${L('Rejouer','Opnieuw spelen')}</button><a class="bouton" href="#/accueil">${L('Accueil','Start')}</a></div>`); $('encore').onclick=()=>partie(titre,cle,intro,tirer); };
  page(titre,`<p>${intro}</p><p>${L('Record','Record')} : ${record(cle)}</p><button class="principal grand" id="jouer">${L('Jouer','Spelen')}</button>`);
  $('jouer').onclick=tour;
}

// Sac mélangé : pas deux fois le même tirage avant d'avoir tout vu.
const sac=liste=>{ let s=[]; return ()=>{ if(!s.length) s=P.melanger(liste()); return s.pop(); }; };

function panneaux(){
  const tous=P.data.panneaux.filter(p=>p.groupe!=='additional'), suivant=sac(()=>tous);
  partie(L('Jeu des panneaux','Bordenspel'),'panneaux',L('Reconnaissez le panneau. Trois erreurs et la partie s\'arrête.','Herken het bord. Na drie fouten stopt het spel.'),()=>{
    const p=suivant();
    const autres=[...new Set(P.melanger(tous.filter(x=>x.groupe===p.groupe && x.nom!==p.nom)).map(x=>x.nom))].slice(0,3);
    const choix=P.melanger([p.nom,...autres]);
    const desc=P.prefs.mode==='aveugle';
    return {media:`<figure><img class="grand-panneau" src="${p.image}" alt="${desc?E(p.visuel):L('Panneau à identifier','Te herkennen bord')}"></figure>`, enonce:L('Quel est ce panneau ?','Welk bord is dit?'), choix, bon:choix.indexOf(p.nom), explication:p.signification,
      noter:j=>{ if(p.question) P.stats.repondre(p.question,j); }};
  });
}

function defi(){
  const suivant=sac(()=>P.data.questions);
  partie(L('Défi 3 vies','3-levens-uitdaging'),'defi',L('Des questions de toutes les matières, sans fin. Trois erreurs et c\'est terminé.','Vragen over alle onderwerpen, zonder einde. Na drie fouten is het gedaan.'),()=>{
    const q=suivant(), ordre=P.ordre(q);
    return {media:P.media(q), enonce:q.enonce, choix:ordre.map(i=>q.reponses[i]), bon:ordre.indexOf(q.correcte), explication:q.explication, noter:j=>P.stats.repondre(q.id,j)};
  });
}

P.badges = () => {
  const s=P.stats.get(), g=P.stats.global(), r=P.store.lire('records',{});
  const maitrisees=P.data.categories.filter(c=>P.stats.categorie(c.id).maitrisee).length;
  const reussis=s.examens.filter(e=>e.reussi && !e.adapte).length, serie=P.seance.serie();
  return [
    ['🚗',L('Premier tour','Eerste rit'),L('Répondre à une question','Eén vraag beantwoorden'),g.reponses,1],
    ['💯',L('Centurion','Honderdtal'),L('100 réponses','100 antwoorden'),g.reponses,100],
    ['🔥',L('Régulier','Volhouder'),L('7 jours d\'affilée','7 dagen op rij'),serie,7],
    ['📚',L('Spécialiste','Specialist'),L('5 catégories maîtrisées','5 categorieën beheerst'),maitrisees,5],
    ['🏆',L('Examen réussi','Examen geslaagd'),L('Réussir un examen blanc','Eén proefexamen halen'),reussis,1],
    ['🛑',L('Œil de lynx','Adelaarsoog'),L('20 au jeu des panneaux','20 in het bordenspel'),r.panneaux||0,20],
    ['❤️',L('Increvable','Onverslaanbaar'),L('25 au défi 3 vies','25 in de 3-levens-uitdaging'),r.defi||0,25]
  ].map(([icone,nom,but,n,max])=>({icone,nom,but,n:Math.min(n,max),max,ok:n>=max}));
};

function badges(){
  const b=P.badges();
  page(L('Mes badges','Mijn badges'),`<p>${b.filter(x=>x.ok).length} / ${b.length}</p><ul class="badges">${b.map(x=>`<li class="carte${x.ok?' obtenu':''}"><span class="embleme" aria-hidden="true">${x.icone}</span><b>${x.nom}</b><span>${x.but}</span><progress max="${x.max}" value="${x.n}" aria-hidden="true"></progress><span>${x.ok?L('✅ Obtenu','✅ Behaald'):x.n+' / '+x.max}</span></li>`).join('')}</ul>`);
}

// Sauvegarde : on ne reprend que des valeurs du bon type.
const nombre=v=>Number.isFinite(v)?v:0;
P.exporter = () => JSON.stringify({application:'permisgo', version:1, stats:P.stats.get(), records:P.store.lire('records',{}), dateExamen:P.store.lire('dateExamen','')});
P.importer = texte => {
  const d=JSON.parse(texte);
  if(!d || d.application!=='permisgo' || !d.stats || typeof d.stats.q!=='object') throw new Error('format');
  const s={q:{}, examens:[], favoris:[], jours:[]};
  for(const [id,e] of Object.entries(d.stats.q)) if(/^[QS]\d{4}$/.test(id) && e) s.q[id]={n:nombre(e.n), ok:nombre(e.ok), dernier:!!e.dernier, t:nombre(e.t), b:nombre(e.b), du:nombre(e.du)};
  s.examens=(Array.isArray(d.stats.examens)?d.stats.examens:[]).filter(e=>e && !isNaN(Date.parse(e.date))).slice(0,50).map(e=>({date:new Date(e.date).toISOString(), score:nombre(e.score), reussi:!!e.reussi, fautes:nombre(e.fautes), graves:nombre(e.graves), adapte:!!e.adapte}));
  s.favoris=(Array.isArray(d.stats.favoris)?d.stats.favoris:[]).filter(x=>/^[QS]\d{4}$/.test(x));
  s.jours=(Array.isArray(d.stats.jours)?d.stats.jours:[]).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)).slice(-400);
  P.stats.set(s);
  P.store.ecrire('records',{panneaux:nombre(d.records?.panneaux), defi:nombre(d.records?.defi)});
  P.store.ecrire('dateExamen',/^\d{4}-\d\d-\d\d$/.test(d.dateExamen)?d.dateExamen:'');
};

function sauvegarde(){
  page(L('Sauvegarde','Back-up'),`<p>${L('Votre progression reste sur cet appareil. Enregistrez-la dans un fichier pour la garder ou changer de téléphone.','Je vooruitgang blijft op dit toestel. Bewaar ze in een bestand om ze te houden of van telefoon te wisselen.')}</p>
  <button class="principal grand" id="exporter">${L('Enregistrer ma progression','Mijn vooruitgang bewaren')}</button>
  <h2>${L('Restaurer','Terugzetten')}</h2><p>${L('La progression actuelle sera remplacée.','De huidige vooruitgang wordt vervangen.')}</p><label>${L('Fichier de sauvegarde','Back-upbestand')} <input type="file" id="fichier" accept=".json,application/json"></label><p id="etat" role="status"></p>`);
  $('exporter').onclick=()=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([P.exporter()],{type:'application/json'})); a.download='permis-go-sauvegarde.json'; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),10000); };
  $('fichier').onchange=async ev=>{ const f=ev.target.files[0]; if(!f) return;
    if(!confirm(L('Remplacer la progression de cet appareil ?','De vooruitgang op dit toestel vervangen?'))){ ev.target.value=''; return; }
    try{ P.importer(await f.text()); $('etat').textContent=L('Progression restaurée.','Vooruitgang teruggezet.'); }
    catch(e){ $('etat').textContent=L('Ce fichier n\'est pas une sauvegarde Permis Go.','Dit bestand is geen back-up van Permis Go.'); } };
}

Object.assign(P.vues,{jeu:panneaux, defi, badges, sauvegarde});

// Nouvelle version installée pendant que la page est ouverte : proposer de recharger.
if('serviceWorker' in navigator && navigator.serviceWorker.controller){
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if($('maj')) return;
    const d=document.createElement('div'); d.id='maj'; d.setAttribute('role','status');
    d.innerHTML=`<span>${L('Nouvelle version disponible.','Nieuwe versie beschikbaar.')}</span><button type="button" class="principal">${L('Actualiser','Vernieuwen')}</button>`;
    d.querySelector('button').onclick=()=>location.reload(); document.body.append(d);
  });
}
})();

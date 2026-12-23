'use strict';
(function(){
const main=document.getElementById('contenu');
const E=P.esc;
const page=(titre,html)=>{ main.innerHTML=`<h1 tabindex="-1">${titre}</h1>${html}`; P.texteCourant=titre+'. '+[...main.querySelectorAll('p,li')].slice(0,12).map(x=>x.textContent).join('. '); };

function accueil(){
  const g=P.stats.global(), nb=P.data.questions.filter(q=>q.type==='situation').length, np=P.data.panneaux.length;
  page('Permis Go',`<section class="hero"><p class="accroche">Votre théorie,<br><em>en toute confiance.</em></p><p class="sous">Gratuit, sans compte, même hors connexion.</p>
  <svg class="route" viewBox="0 0 320 90" aria-hidden="true"><path d="M0 90L130 8h60l130 82z" fill="#26344f"/><path d="M160 12v10M160 32v16M160 60v30" stroke="#fff" stroke-width="4"/><circle cx="62" cy="30" r="16" fill="#fff" stroke="#e11d2e" stroke-width="6"/><path d="M62 46v30M260 40v36" stroke="#8fa3c4" stroke-width="4"/><path d="M260 8l22 36h-44z" fill="#fff" stroke="#e11d2e" stroke-width="5" stroke-linejoin="round"/></svg>
  <a class="bouton principal grand" href="#/apprendre">Commencer à apprendre</a></section>
  <div class="tuiles">${[['examens','examen','Examen blanc','50 questions, 41 pour réussir'],['panneaux','panneau',np+' panneaux','Catalogue illustré'],['questions','liste',P.data.questions.length+' questions',nb+' situations et '+np+' sur les panneaux'],['accessibilite','acces','Accessibilité','Voix, grand texte, dyslexie']].map(([h,i,t,d])=>`<a href="#/${h}">${P.icone(i)}<b>${t}</b><span>${d}</span></a>`).join('')}</div>
  ${g.reponses?`<p>Vous avez répondu ${g.reponses} fois, avec ${g.pct} % de bonnes réponses. <a href="#/resultats">Voir ma progression</a></p>`:''}
  <p class="note">Questions d'entraînement originales : ce ne sont pas des questions officielles d'examen. Ce site n'est lié à aucune autorité ni à aucun centre d'examen.</p>`);
}

function apprendre(){
  page('Apprendre',`<div class="actions"><a class="bouton principal" href="#/serie/tout">Toutes les matières mélangées</a><a class="bouton" href="#/serie/progressif">Difficulté progressive</a><a class="bouton" href="#/serie/erreurs">Revoir mes erreurs</a></div>
  <ul class="categories">${P.data.categories.map(c=>{ const s=P.stats.categorie(c.id); return `<li><a href="#/serie/cat/${c.id}"><b>${E(c.nom)}</b><span>${s.vues}/${s.total} vues${s.vues?' · '+s.pct+' % justes':''}${s.maitrisee?' · ✅ maîtrisée':''}</span><progress max="${s.total}" value="${s.justes}" aria-hidden="true"></progress></a></li>`; }).join('')}</ul>`);
}

let serie=null;
function demarrerSerie(type,arg){
  let qs=P.data.questions, titre='Toutes les matières', trier=false;
  if(type==='cat'){ qs=qs.filter(q=>q.cat===+arg); titre=P.categorie(+arg); trier=true; }
  else if(type==='erreurs'){ qs=P.stats.erreurs(); titre='Mes erreurs'; }
  else if(type==='favoris'){ const f=P.stats.get().favoris; qs=qs.filter(q=>f.includes(q.id)); titre='Mes favoris'; }
  else if(type==='une'){ qs=[P.data.parId[arg]].filter(Boolean); titre='Question'; }
  else if(type==='progressif'){ titre='Difficulté progressive'; trier=true; }
  qs=P.melanger(qs);
  if(trier) qs.sort((a,b)=>a.difficulte-b.difficulte);
  if(type==='tout'||type==='progressif') qs=type==='tout'?qs.slice(0,20):[1,2,3].flatMap(d=>qs.filter(q=>q.difficulte===d).slice(0,7));
  serie={qs,titre,i:0,ok:0,type,arg};
  question();
}
function question(){
  const s=serie;
  if(!s.qs.length){ page(s.titre,'<p>Aucune question ici pour le moment.</p><a class="bouton" href="#/apprendre">Retour</a>'); return focus(); }
  if(s.i>=s.qs.length){ const t=`Série terminée : ${s.ok} bonne(s) réponse(s) sur ${s.qs.length}.`; page(s.titre,`<p class="score">${s.ok} / ${s.qs.length}</p><p>${t}</p><div class="actions"><button class="principal" id="re">Recommencer la série</button><a class="bouton" href="#/apprendre">Autre catégorie</a></div>`); document.getElementById('re').onclick=()=>demarrerSerie(s.type,s.arg); P.a11y.annoncer(t); return focus(); }
  const q=s.qs[s.i], ordre=P.ordre(q), fav=P.stats.estFavori(q.id);
  main.innerHTML=`<div class="entete"><h1 tabindex="-1">${E(s.titre)}</h1><p class="pastille">${s.i+1} / ${s.qs.length}<span class="sr"> questions</span></p></div><progress max="${s.qs.length}" value="${s.i}" aria-label="Progression de la série"></progress>
  <article class="carte">${P.media(q)}<h2>${E(q.enonce)}</h2><div class="reponses" role="group" aria-label="Réponses">${ordre.map((r,i)=>`<button class="rep" data-r="${r}"><b>${i+1}</b> ${E(q.reponses[r])}</button>`).join('')}</div>
  <div id="retour"></div>
  <button id="suivant" class="principal grand" hidden>Question suivante</button>
  <div class="outils"><button id="fav" aria-pressed="${fav}">${P.icone('etoile')}<span>${fav?'En favori':'Favori'}</span></button><button id="melanger">${P.icone('melanger')}<span>Mélanger</span></button></div>${P.barreVoix()}</article>`;
  P.texteCourant=P.texteQuestion(q,ordre);
  main.querySelectorAll('.rep').forEach(b=>b.onclick=()=>{
    if(b.getAttribute('aria-disabled')) return;
    const juste=+b.dataset.r===q.correcte; if(juste) s.ok++; P.stats.repondre(q.id,juste);
    main.querySelectorAll('.rep').forEach(x=>{ x.setAttribute('aria-disabled','true'); if(+x.dataset.r===q.correcte){ x.classList.add('juste'); x.append(' ✓ bonne réponse'); } });
    if(!juste){ b.classList.add('faux'); b.append(' ✗ votre réponse'); }
    const t=(juste?'Bonne réponse. ':'Mauvaise réponse. La bonne réponse est : '+q.reponses[q.correcte]+'. ')+q.explication;
    document.getElementById('retour').innerHTML=`<p class="verdict ${juste?'ok':'ko'}">${juste?'✅ Bonne réponse':'❌ Mauvaise réponse'}</p>${P.correction(q)}`;
    P.texteCourant=t; P.a11y.annoncer(t); if(P.prefs.auto) P.voix.lire(t);
    const n=document.getElementById('suivant'); n.hidden=false; n.focus({preventScroll:true}); n.scrollIntoView({block:'nearest'});
  });
  document.getElementById('suivant').onclick=()=>{ P.voix.stop(); s.i++; question(); };
  document.getElementById('fav').onclick=ev=>{ const on=P.stats.favori(q.id); const b=ev.currentTarget; b.setAttribute('aria-pressed',on); b.querySelector('span').textContent=on?'En favori':'Favori'; };
  document.getElementById('melanger').onclick=()=>{ s.qs=s.qs.slice(0,s.i).concat(P.melanger(s.qs.slice(s.i))); question(); };
  focus(); if(P.prefs.auto) P.voix.lire(P.texteCourant);
}
function focus(){ const h=main.querySelector('h1'); if(h) h.focus({preventScroll:true}); window.scrollTo(0,0); }

function banque(){
  page('Toutes les questions',`<div class="filtres"><label>Rechercher <input type="search" id="rech"></label><label>Catégorie <select id="cat"><option value="">Toutes</option>${P.data.categories.map(c=>`<option value="${c.id}">${E(c.nom)}</option>`).join('')}</select></label></div><p id="compte" role="status"></p><ul class="liste" id="liste"></ul><button id="plus">Afficher plus</button>`);
  let max=25;
  const maj=()=>{ const t=document.getElementById('rech').value.toLowerCase(), c=+document.getElementById('cat').value;
    const r=P.data.questions.filter(q=>(!c||q.cat===c)&&(!t||(q.enonce+' '+q.reponses[0]).toLowerCase().includes(t)));
    document.getElementById('compte').textContent=r.length+' question(s)';
    document.getElementById('liste').innerHTML=r.slice(0,max).map(q=>`<li><a href="#/serie/une/${q.id}">${q.panneau?`<img src="${P.data.panneau[q.panneau].image}" alt="${E(P.data.panneau[q.panneau].visuel)}" loading="lazy">`:''}<span><b>${E(q.enonce)}</b><small>${E(P.categorie(q.cat))} · niveau ${q.difficulte}</small></span></a></li>`).join('');
    document.getElementById('plus').hidden=r.length<=max; };
  document.getElementById('rech').oninput=()=>{max=25;maj();}; document.getElementById('cat').onchange=()=>{max=25;maj();};
  document.getElementById('plus').onclick=()=>{max+=50;maj();}; maj();
}

function panneaux(){
  page('Panneaux de signalisation',`<div class="filtres"><label>Rechercher un nom ou un code <input type="search" id="rech"></label></div><nav class="puces" aria-label="Familles">${P.data.groupes.map(g=>`<button data-g="${g.id}">${g.nom}</button>`).join('')}</nav>
  <p class="note">${P.data.panneaux.length} signaux et additionnels du code actuel. Ce catalogue n'est pas exhaustif : certaines variantes (distances, zones, vitesses), les marquages, les signaux lumineux et le matériel de chantier n'y figurent pas.</p><div id="grille"></div>`);
  const maj=g=>{ const t=document.getElementById('rech').value.toLowerCase();
    document.getElementById('grille').innerHTML=P.data.groupes.filter(x=>!g||x.id===g).map(gr=>{ const l=P.data.panneaux.filter(p=>p.groupe===gr.id&&(!t||(p.code+' '+p.nom+' '+p.signification).toLowerCase().includes(t))); return l.length?`<h2>${gr.nom} (${l.length})</h2><ul class="panneaux">${l.map(p=>`<li><a href="#/panneau/${p.id}"><img src="${p.image}" alt="" loading="lazy"><b>${E(p.code)}</b><span>${E(p.nom)}</span></a></li>`).join('')}</ul>`:''; }).join('')||'<p>Aucun panneau trouvé.</p>'; };
  let g='';
  main.querySelectorAll('.puces button').forEach(b=>b.onclick=()=>{ g=g===b.dataset.g?'':b.dataset.g; main.querySelectorAll('.puces button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.g===g)); maj(g); });
  document.getElementById('rech').oninput=()=>maj(g); maj(g);
}
function fiche(id){
  const p=P.data.panneau[id]; if(!p) return panneaux();
  page(E(p.code+' · '+p.nom),`<article class="carte"><figure class="media panneau"><button class="zoom" data-zoom="${p.image}" data-desc="${E(p.visuel)}" aria-label="Agrandir : ${E(p.visuel)}"><img src="${p.image}" alt=""><span aria-hidden="true">Agrandir</span></button></figure>
  <dl><dt>Aspect</dt><dd>${E(p.visuel)}</dd><dt>Signification</dt><dd>${E(p.signification)}</dd><dt>Sur la route</dt><dd>${E(p.exemple)}</dd><dt>Règle à respecter</dt><dd>${E(p.regle)}</dd><dt>Erreur fréquente</dt><dd>${E(p.erreur)}</dd><dt>Référence</dt><dd>Signal ${E(p.code)} ; ${E(p.reference)}</dd></dl>
  <a class="bouton principal" href="#/serie/une/${p.question}">S'entraîner sur ce panneau</a>${P.barreVoix()}</article><p><a href="#/panneaux">← Tous les panneaux</a></p>`);
  P.texteCourant=`${p.nom}. Aspect : ${p.visuel}. ${p.signification} Exemple : ${p.exemple} ${p.regle} Erreur fréquente : ${p.erreur}`;
}

function examens(){
  const h=P.stats.get().examens;
  page('Examens blancs',`<div class="carte"><ul><li>50 questions, tirées au hasard à chaque essai.</li><li>15 secondes pour répondre, une fois la question lue.</li><li>On part de 50 points : faute grave −5, autre erreur ou absence de réponse −1.</li><li>Réussite à partir de 41 sur 50.</li><li>Pas de retour en arrière, corrections à la fin.</li></ul>
  <p class="note">Modalités pour la Flandre (et le barème commun belge). La composition exacte d'un examen réel (nombre de questions graves et de panneaux) n'est pas reproduite : ici, 8 questions graves et 10 panneaux.</p>
  ${P.prefs.sansChrono?'<p><strong>Entraînement adapté activé : sans chronomètre. Ce n\'est pas la condition officielle.</strong></p>':''}
  <button class="principal grand" id="go">Commencer un examen</button></div>
  <h2>Historique</h2>${historique(h)}`);
  document.getElementById('go').onclick=()=>P.examen.demarrer();
}
const historique=h=>h.length?`<ul class="liste">${h.map(e=>`<li><span>${new Date(e.date).toLocaleString('fr-BE')} : <strong>${e.score}/50</strong> ${e.reussi?'✅ réussi':'❌ échec'} (${e.graves} grave(s))${e.adapte?' · sans chrono':''}</span></li>`).join('')}</ul>`:'<p>Aucun examen pour le moment.</p>';

function resultats(){
  const g=P.stats.global(), cats=P.data.categories.map(c=>({c,s:P.stats.categorie(c.id)})), err=P.stats.erreurs().slice(0,8);
  const liste=l=>l.length?`<ul>${l.map(x=>`<li><a href="#/serie/cat/${x.c.id}">${E(x.c.nom)}</a> (${x.s.pct} %)</li>`).join('')}</ul>`:'<p>Rien pour le moment.</p>';
  page('Mes résultats',`<dl class="chiffres"><div><dt>Réponses données</dt><dd>${g.reponses}</dd></div><div><dt>Réussite</dt><dd>${g.pct} %</dd></div><div><dt>Examens</dt><dd>${g.examens}</dd></div><div><dt>Meilleur</dt><dd>${g.meilleur==null?'–':g.meilleur+'/50'}</dd></div></dl>
  <p>Progression : ${g.distinctes} questions différentes sur ${P.data.questions.length}.</p><progress max="${P.data.questions.length}" value="${g.distinctes}" aria-label="Progression totale"></progress>
  <h2>Catégories maîtrisées</h2>${liste(cats.filter(x=>x.s.maitrisee))}<h2>Catégories à améliorer</h2>${liste(cats.filter(x=>x.s.vues&&x.s.pct<80))}
  <h2>Dernières erreurs</h2>${err.length?`<ul>${err.map(q=>`<li><a href="#/serie/une/${q.id}">${E(q.panneau?'Panneau '+P.data.panneau[q.panneau].code:q.enonce)}</a></li>`).join('')}</ul><a class="bouton" href="#/serie/erreurs">Revoir toutes mes erreurs</a>`:'<p>Aucune.</p>'}
  <h2>Favoris</h2><p>${P.stats.get().favoris.length} question(s). <a href="#/favoris">Voir</a></p>
  <h2>Historique des examens</h2>${historique(P.stats.get().examens)}<p><button id="raz">Effacer toutes mes données</button></p>`);
  document.getElementById('raz').onclick=()=>{ if(confirm('Effacer statistiques, favoris et réglages sur cet appareil ?')){ P.store.effacer(); Object.assign(P.prefs,P.DEFAUTS); P.a11y.appliquer(); resultats(); } };
}
function favoris(){
  const f=P.stats.get().favoris.map(i=>P.data.parId[i]).filter(Boolean);
  page('Mes favoris',f.length?`<a class="bouton principal" href="#/serie/favoris">S'entraîner sur mes favoris</a><ul class="liste">${f.map(q=>`<li><a href="#/serie/une/${q.id}"><span><b>${E(q.panneau?'Panneau '+P.data.panneau[q.panneau].code:q.enonce)}</b></span></a></li>`).join('')}</ul>`:'<p>Aucun favori. Touchez « Ajouter aux favoris » sous une question.</p>');
}

function choixModes(){ return `<div class="modes">${Object.entries(P.MODES).map(([k,m])=>`<button data-mode="${k}" aria-pressed="${P.prefs.mode===k}"><b>Mode ${m.nom.toLowerCase()}</b><span>${m.d}</span></button>`).join('')}</div>`; }
function brancherModes(refaire){ main.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{ P.a11y.mode(b.dataset.mode); refaire(); P.a11y.annoncer('Mode '+P.MODES[b.dataset.mode].nom+' activé'); main.querySelector(`[data-mode="${b.dataset.mode}"]`).focus(); }); }
function accessibilite(){
  page('Accessibilité',`${choixModes()}<p><a class="bouton" href="#/parametres">Réglages détaillés</a></p>
  <h2>Raccourcis clavier</h2><table><tbody>${[['Tab / Maj+Tab','Élément suivant / précédent'],['Entrée ou Espace','Activer'],['1, 2, 3','Choisir une réponse'],['V','Valider (examen)'],['N','Question suivante'],['F','Favori'],['L','Lire'],['P','Pause ou reprise'],['R','Répéter'],['S ou Échap','Arrêter la voix']].map(r=>`<tr><th scope="row"><kbd>${r[0]}</kbd></th><td>${r[1]}</td></tr>`).join('')}</tbody></table>
  <p>Les raccourcis à une lettre peuvent être désactivés dans les paramètres. Avec NVDA, ils fonctionnent en mode formulaire (NVDA+Espace).</p>
  <h2>Lecteurs d'écran</h2><p>Le site utilise des titres, des boutons natifs et des annonces pour NVDA et VoiceOver. Si votre lecteur d'écran parle déjà, désactivez la lecture automatique pour éviter deux voix.</p>
  <h2>Vocabulaire expliqué</h2><dl>${P.VOCABULAIRE.map(v=>`<dt>${v[0]}</dt><dd>${v[1]}</dd>`).join('')}</dl>`);
  brancherModes(accessibilite);
}
function parametres(){
  const p=P.prefs;
  const sel=(k,l,o)=>`<label>${l}<select data-p="${k}">${o.map(([v,n])=>`<option value="${E(String(v))}" ${String(p[k])===String(v)?'selected':''}>${E(n)}</option>`).join('')}</select></label>`;
  const chk=(k,l)=>`<label class="case"><input type="checkbox" data-p="${k}" ${p[k]?'checked':''}> ${l}</label>`;
  page('Paramètres',`${choixModes()}<form class="reglages" onsubmit="return false">
  <label>Taille du texte : <output id="t">${p.taille} %</output><input type="range" data-p="taille" min="90" max="220" step="5" value="${p.taille}"></label>
  ${sel('police','Police',[['atkinson','Très lisible (Atkinson Hyperlegible)'],['dyslexic','Adaptée à la dyslexie (OpenDyslexic)'],['systeme','Police de l\'appareil']])}
  ${sel('theme','Apparence',[['auto','Selon l\'appareil'],['clair','Claire'],['sombre','Mode sombre']])}
  ${sel('couleur','Couleur principale',[['vert','Vert'],['bleu','Bleu'],['violet','Violet']])}
  ${chk('contraste','Contraste élevé')}${chk('espLettres','Espacer les caractères')}${chk('espLignes','Espacer les lignes')}${chk('animations','Animations')}
  ${chk('voix','Lecture vocale')}${chk('auto','Lecture automatique')}
  <label>Vitesse de lecture : <output id="v">${p.vitesse}×</output><input type="range" data-p="vitesse" min="0.6" max="1.6" step="0.1" value="${p.vitesse}"></label>
  ${sel('voixNom','Voix française',[['','Automatique'],...P.voix.liste().map(v=>[v.name,v.name+' ('+v.lang+')'])])}
  <button type="button" id="essai">Tester la voix</button>
  <p class="note" id="diagnostic" role="status">${E(P.voix.dispo?P.voix.etat():'Lecture vocale indisponible dans ce navigateur.')}</p>
  ${chk('raccourcis','Raccourcis clavier à une touche')}${chk('sansChrono','Examen sans chronomètre (entraînement adapté, non officiel)')}</form>`);
  brancherModes(parametres);
  main.querySelectorAll('[data-p]').forEach(el=>el.oninput=()=>{ const k=el.dataset.p; p[k]=el.type==='checkbox'?el.checked:el.type==='range'?+el.value:el.value; P.savePrefs(); P.a11y.appliquer(); if(k==='taille') document.getElementById('t').textContent=p.taille+' %'; if(k==='vitesse') document.getElementById('v').textContent=p.vitesse+'×'; if(k==='voix'&&!p.voix) P.voix.stop(); });
  document.getElementById('essai').onclick=()=>P.voix.lire('Bonjour. Ceci est la voix de Permis Go.');
}

P.router=function(){
  const [r='accueil',a,b]=location.hash.replace(/^#\/?/,'').split('/');
  P.examen.arreter(); P.voix.stop(); document.getElementById('loupe').close();
  const vues={accueil,apprendre,questions:banque,panneaux,examens,resultats,favoris,accessibilite,parametres};
  if(r==='serie') demarrerSerie(a,b); else { if(r==='panneau') fiche(a); else (vues[r]||accueil)(); focus(); }
  document.querySelectorAll('nav.menu a').forEach(x=>{ const on=x.getAttribute('href')==='#/'+(r==='panneau'?'panneaux':r==='serie'?'apprendre':r||'accueil'); on?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'); });
  document.getElementById('menu').classList.remove('ouvert'); document.getElementById('burger').setAttribute('aria-expanded','false');
  document.title=(main.querySelector('h1')?.textContent||'Accueil')+' · Permis Go';
};

document.addEventListener('click',ev=>{
  const z=ev.target.closest('[data-zoom]'); if(z){ const d=document.getElementById('loupe'); d.querySelector('img').src=z.dataset.zoom; d.querySelector('img').alt=z.dataset.desc; d.querySelector('p').textContent=z.dataset.desc; d.showModal(); }
  const v=ev.target.closest('[data-v]'); if(v){ const a=v.dataset.v; if(a==='lire') P.voix.lire(P.texteCourant); else P.voix[a](); }
  const l=ev.target.closest('a[href^="#/"]');
  if(l && P.examen.e && !confirm('Abandonner l\'examen en cours ?')){ ev.preventDefault(); return; }
  if(l && l.getAttribute('href')===location.hash) P.router();
});
document.addEventListener('keydown',ev=>{
  if(!P.prefs.raccourcis||ev.ctrlKey||ev.metaKey||ev.altKey||ev.target.matches('input,select,textarea')||document.getElementById('loupe').open) return;
  const k=ev.key.toLowerCase(), clic=id=>{ const b=document.getElementById(id); if(b&&!b.hidden) b.click(); };
  if('123'.includes(k)){ const b=main.querySelectorAll('.carte .rep')[+k-1]; if(b){ b.focus(); b.click(); } }
  else if(k==='v') clic('valider'); else if(k==='n') clic('suivant'); else if(k==='f') clic('fav');
  else if(k==='l') P.voix.lire(P.texteCourant); else if(k==='p') P.voix.enPause?P.voix.reprendre():P.voix.pause();
  else if(k==='r') P.voix.repeter(); else if(k==='s'||k==='escape') P.voix.stop();
});
document.getElementById('burger').onclick=ev=>{ const o=document.getElementById('menu').classList.toggle('ouvert'); ev.currentTarget.setAttribute('aria-expanded',o); };
document.getElementById('fermer-son').onclick=()=>{ document.getElementById('aide-son').hidden=true; };
if(P.voix.dispo) speechSynthesis.onvoiceschanged=()=>{ if(location.hash==='#/parametres'){ const s=main.querySelector('[data-p=voixNom]'); if(s && s.options.length===1) P.voix.liste().forEach(v=>s.add(new Option(v.name+' ('+v.lang+')',v.name))); } };
document.getElementById('passer').onclick=ev=>{ ev.preventDefault(); main.focus(); };
window.addEventListener('beforeunload',ev=>{ if(P.examen.e){ ev.preventDefault(); ev.returnValue=''; } });
if(new Date()>=new Date('2027-06-01')) document.getElementById('alerte').innerHTML='<strong>Attention :</strong> le nouveau Code de la voie publique est entré en vigueur le 1er juin 2027. Ce contenu suit l\'ancien code et doit être mis à jour.';
P.a11y.appliquer();
P.charger().then(()=>{ window.addEventListener('hashchange',P.router); P.router(); })
 .catch(()=>{ main.innerHTML='<h1>Chargement impossible</h1><p>Ouvrez le site depuis son adresse web (GitHub Pages) ou un serveur local, pas en double-cliquant sur le fichier.</p>'; });
if('serviceWorker' in navigator && location.protocol!=='file:') navigator.serviceWorker.register('service-worker.js').catch(()=>{});
})();

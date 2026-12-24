'use strict';
(function(){
const main=document.getElementById('contenu');
const E=P.esc;
const page=(titre,html)=>{ main.innerHTML=`<h1 tabindex="-1">${titre}</h1>${html}`; P.texteCourant=titre+'. '+[...main.querySelectorAll('p,li')].slice(0,12).map(x=>x.textContent).join('. '); };
P.ui={page, E, main};
// Le bouton « retour » du navigateur ne doit pas laisser l'image agrandie ouverte.
addEventListener('hashchange',()=>{ const d=document.getElementById('loupe'); if(d?.open) d.close(); });
// Onde au point touché.
document.addEventListener('pointerdown',ev=>{
  const b=ev.target.closest('button,.bouton,.lignes a,.categories a,.panneaux a,.theme-cat summary,.onglets a');
  if(!b || b.disabled || !P.prefs.animations) return;
  const r=b.getBoundingClientRect(), d=Math.max(r.width,r.height)*2.2, o=document.createElement('i');
  o.className='onde'; o.setAttribute('aria-hidden','true');
  o.style.cssText=`width:${d}px;height:${d}px;left:${ev.clientX-r.left-d/2}px;top:${ev.clientY-r.top-d/2}px`;
  b.append(o); setTimeout(()=>o.remove(),600);
});
// Confettis de réussite, coupés si les animations sont désactivées.
P.fete=()=>{ if(!P.prefs.animations || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const c=['#4ade80','#fbbf24','#60a5fa','#f472b6','#a78bfa'];
  for(let i=0;i<70;i++){ const d=document.createElement('i'); d.className='confetti'; d.setAttribute('aria-hidden','true'); d.style.cssText=`left:${Math.random()*100}%;background:${c[i%c.length]};--dx:${Math.random()*16-8}vw;animation-duration:${1.6+Math.random()*1.6}s;animation-delay:${Math.random()*.4}s`; document.body.append(d); setTimeout(()=>d.remove(),4000); } };
const ICONES={pret:'cible',examens:'examen','serie/tout':'melanger',panneaux:'panneau',jeu:'etoile',defi:'coeur',resultats:'graphe','serie/erreurs':'melanger',favoris:'etoile',badges:'coupe',parametres:'son',accessibilite:'acces',sauvegarde:'disque',questions:'liste',partager:'lien',merci:'coeur'};
// Liste de liens, la seule forme de navigation à l'intérieur des pages.
const lignes=l=>`<ul class="lignes">${l.map(([h,t,d])=>`<li><a href="#/${h}"><span class="puce" aria-hidden="true">${P.icone(ICONES[h]||'liste')}</span><b>${t}</b>${d?`<span>${d}</span>`:''}</a></li>`).join('')}</ul>`;
P.ui.lignes=lignes;

function accueil(){
  const s=P.seance.serie(), r=P.texteRebours(), p=P.preparation();
  page('Permis Go',`<section class="hero jour"><p class="accroche">${L('Votre théorie,','Jouw theorie,')}<br><em>${L('en toute confiance.','met vertrouwen.')}</em></p>
  <svg class="scene" viewBox="0 0 360 150" aria-hidden="true"><defs><linearGradient id="caisse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86f7ae"/><stop offset=".5" stop-color="#34d874"/><stop offset="1" stop-color="#13924a"/></linearGradient><linearGradient id="vitre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe6ff"/><stop offset=".45" stop-color="#5b86bd"/><stop offset="1" stop-color="#1b3358"/></linearGradient><linearGradient id="jante" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#8d9ab3"/></linearGradient><linearGradient id="phare" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fde68a" stop-opacity=".75"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></linearGradient></defs><circle cx="312" cy="30" r="22" fill="#fbbf24" opacity=".18"/><circle cx="312" cy="30" r="13" fill="#fcd34d"/><g class="nuages"><path transform="translate(30 20) scale(1)" d="M0 12a9 9 0 019-9 13 13 0 0124-2 10 10 0 0115 9 7 7 0 01-2 14H8A8 8 0 010 12z" fill="#fff" opacity=".13"/><path transform="translate(200 8) scale(0.7)" d="M0 12a9 9 0 019-9 13 13 0 0124-2 10 10 0 0115 9 7 7 0 01-2 14H8A8 8 0 010 12z" fill="#fff" opacity=".13"/><path transform="translate(390 20) scale(1)" d="M0 12a9 9 0 019-9 13 13 0 0124-2 10 10 0 0115 9 7 7 0 01-2 14H8A8 8 0 010 12z" fill="#fff" opacity=".13"/><path transform="translate(560 8) scale(0.7)" d="M0 12a9 9 0 019-9 13 13 0 0124-2 10 10 0 0115 9 7 7 0 01-2 14H8A8 8 0 010 12z" fill="#fff" opacity=".13"/></g><path d="M0 112V92Q45 62 100 88Q150 108 205 80Q265 55 360 92v20z" fill="#1c3358" opacity=".75"/><g class="arbres"><g transform="translate(-20 112) scale(1)"><path d="M-2 0v-10h4V0z" fill="#20314f"/><path d="M0-42L11-24H5l10 14h-30l10-14h-6z" fill="#2b4a70"/></g><g transform="translate(18 112) scale(0.65)"><path d="M-2 0v-10h4V0z" fill="#20314f"/><path d="M0-42L11-24H5l10 14h-30l10-14h-6z" fill="#2b4a70"/></g><g transform="translate(92 112) scale(0.8)"><path d="M-2 0v-10h4V0z" fill="#20314f"/><path d="M0-42L11-24H5l10 14h-30l10-14h-6z" fill="#2b4a70"/></g><g transform="translate(160 112) scale(1)"><path d="M-2 0v-10h4V0z" fill="#20314f"/><path d="M0-42L11-24H5l10 14h-30l10-14h-6z" fill="#2b4a70"/></g><g transform="translate(198 112) scale(0.65)"><path d="M-2 0v-10h4V0z" fill="#20314f"/><path d="M0-42L11-24H5l10 14h-30l10-14h-6z" fill="#2b4a70"/></g><g transform="translate(272 112) scale(0.8)"><path d="M-2 0v-10h4V0z" fill="#20314f"/><path d="M0-42L11-24H5l10 14h-30l10-14h-6z" fill="#2b4a70"/></g><g transform="translate(340 112) scale(1)"><path d="M-2 0v-10h4V0z" fill="#20314f"/><path d="M0-42L11-24H5l10 14h-30l10-14h-6z" fill="#2b4a70"/></g><g transform="translate(378 112) scale(0.65)"><path d="M-2 0v-10h4V0z" fill="#20314f"/><path d="M0-42L11-24H5l10 14h-30l10-14h-6z" fill="#2b4a70"/></g><g transform="translate(452 112) scale(0.8)"><path d="M-2 0v-10h4V0z" fill="#20314f"/><path d="M0-42L11-24H5l10 14h-30l10-14h-6z" fill="#2b4a70"/></g><g transform="translate(520 112) scale(1)"><path d="M-2 0v-10h4V0z" fill="#20314f"/><path d="M0-42L11-24H5l10 14h-30l10-14h-6z" fill="#2b4a70"/></g><g transform="translate(558 112) scale(0.65)"><path d="M-2 0v-10h4V0z" fill="#20314f"/><path d="M0-42L11-24H5l10 14h-30l10-14h-6z" fill="#2b4a70"/></g><g transform="translate(632 112) scale(0.8)"><path d="M-2 0v-10h4V0z" fill="#20314f"/><path d="M0-42L11-24H5l10 14h-30l10-14h-6z" fill="#2b4a70"/></g></g><rect y="112" width="360" height="30" fill="#2a3450"/><path d="M0 113h360" stroke="#566483" stroke-width="2"/><path class="bandes" d="M0 134h400" stroke="#fff" stroke-width="3" opacity=".85"/><g class="vitesse" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".5"><path d="M42 78h34"/><path d="M28 92h44"/><path d="M50 105h22"/></g><ellipse cx="180" cy="130" rx="100" ry="5" fill="#000" opacity=".35"/><path d="M270 98L352 84v36l-82-13z" fill="url(#phare)"/><g class="auto"><path d="M86 108Q84 92 94 87L112 82Q132 57 158 55H192Q214 56 236 79L260 84Q274 88 274 100V108Q274 114 266 114H251A23 23 0 00205 114H155A23 23 0 00109 114H95Q87 114 86 108Z" fill="url(#caisse)"/><path d="M123 81Q139 62 159 61H170V81Z" fill="url(#vitre)"/><path d="M176 61H191Q208 62 224 81H176Z" fill="url(#vitre)"/><path d="M133 76l12-12M188 76l10-11" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".55"/><path d="M173 60V108Q173 111 169 111M124 85H232" fill="none" stroke="#0d7a3c" stroke-width="1.5" opacity=".7"/><path d="M100 89Q170 82 258 90" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/><rect x="155" y="90" width="12" height="3.5" rx="1.7" fill="#0b5c2d"/><path d="M222 80l9-5q4 0 3 6z" fill="#13924a"/><path d="M261 90q11 2 11 9h-13z" fill="#fef3c7"/><path d="M87 92h8v9h-9z" fill="#fb4b4b"/><g transform="translate(132 112)"><circle r="18" fill="#0b1020"/><circle r="17" fill="none" stroke="#3a4560" stroke-width="1.5"/><g class="roue"><circle r="11" fill="url(#jante)"/><g stroke="#5b6781" stroke-width="2.6" stroke-linecap="round"><path d="M0 0L0 -9" transform="rotate(0)"/><path d="M0 0L0 -9" transform="rotate(72)"/><path d="M0 0L0 -9" transform="rotate(144)"/><path d="M0 0L0 -9" transform="rotate(216)"/><path d="M0 0L0 -9" transform="rotate(288)"/></g><circle r="3.2" fill="#e8edf6"/></g></g><g transform="translate(228 112)"><circle r="18" fill="#0b1020"/><circle r="17" fill="none" stroke="#3a4560" stroke-width="1.5"/><g class="roue"><circle r="11" fill="url(#jante)"/><g stroke="#5b6781" stroke-width="2.6" stroke-linecap="round"><path d="M0 0L0 -9" transform="rotate(0)"/><path d="M0 0L0 -9" transform="rotate(72)"/><path d="M0 0L0 -9" transform="rotate(144)"/><path d="M0 0L0 -9" transform="rotate(216)"/><path d="M0 0L0 -9" transform="rotate(288)"/></g><circle r="3.2" fill="#e8edf6"/></g></g></g></svg>
  ${r?`<p class="rebours">${r}</p>`:''}<a class="bouton principal grand" href="#/serie/jour">${L('Séance du jour : 10 questions','Sessie van de dag: 10 vragen')}</a>
  ${s?`<p class="sous">🔥 ${L(`${s} jour${s>1?'s':''} d'affilée`,`${s} dag${s>1?'en':''} op rij`)}</p>`:''}</section>
  ${lignes([['pret',L('Suis-je prêt ?','Ben ik klaar?'),p.ok+' / 3'],['examens',L('Examen blanc','Proefexamen'),L('50 questions','50 vragen')]])}
  <p class="note">${L('Gratuit, sans compte, même hors connexion. Questions originales, non officielles.','Gratis, zonder account, ook offline. Eigen vragen, niet officieel.')}</p>`);
}

function apprendre(){
  page(L('Apprendre','Leren'),`${lignes([['serie/tout',L('20 questions mélangées','20 gemengde vragen')],['panneaux',L('Les panneaux','De verkeersborden')],['jeu',L('Jeu des panneaux','Bordenspel')],['defi',L('Défi 3 vies','3-levens-uitdaging')]])}
  <h2>${L('Par thème','Per thema')}</h2>${themes().map(([nom,ids],i)=>{
    const st=ids.map(n=>P.stats.categorie(n)), vues=st.reduce((x,y)=>x+y.vues,0), total=st.reduce((x,y)=>x+y.total,0);
    return `<details class="theme-cat" data-t="${i}"${ouvert===i?' open':''}><summary><span>${nom}</span><small>${vues}/${total}</small></summary><ul class="categories">${ids.map(n=>{ const s=P.stats.categorie(n); return `<li><a href="#/cours/${n}"><b>${E(P.categorie(n))}</b><span>${s.vues}/${s.total} ${L('vues','gezien')}${s.vues?' · '+s.pct+L(' % justes',' % juist'):''}${s.maitrisee?' · ✅':''}</span><progress max="${s.total}" value="${s.justes}" aria-hidden="true"></progress></a></li>`; }).join('')}</ul></details>`; }).join('')}`);
  main.querySelectorAll('.theme-cat').forEach(d=>d.addEventListener('toggle',()=>{ if(d.open) ouvert=+d.dataset.t; else if(ouvert===+d.dataset.t) ouvert=null; }));
}
// Les 38 catégories, rangées en six thèmes.
let ouvert=null;
const themes=()=>[[L('Panneaux et signaux','Borden en signalen'),[1,2,3,4,5,6,7,8]],[L('Priorité et manœuvres','Voorrang en manoeuvres'),[9,10,11,13,14]],[L('Route et vitesse','Weg en snelheid'),[12,15,16,17,18,33,34]],[L('Les autres usagers','Andere weggebruikers'),[19,20,21,22,23,24,35]],[L('Vous et votre véhicule','Jij en je voertuig'),[25,26,27,28,29,36]],[L('Loi, accidents et Belgique','Wet, ongevallen en België'),[30,31,32,37,38]]];

function profil(){
  const s=P.stats.get(), b=P.badges();
  page(L('Profil','Profiel'),`<h2>${L('Ma progression','Mijn vooruitgang')}</h2>${lignes([['resultats',L('Mes résultats','Mijn resultaten')],['serie/erreurs',L('Revoir mes erreurs','Mijn fouten herhalen'),P.stats.erreurs().length],['favoris',L('Mes favoris','Mijn favorieten'),s.favoris.length],['badges',L('Mes badges','Mijn badges'),b.filter(x=>x.ok).length+' / '+b.length]])}
  <h2>${L('Réglages','Instellingen')}</h2>${lignes([['parametres',L('Affichage et voix','Weergave en stem')],['accessibilite',L('Accessibilité','Toegankelijkheid')],['sauvegarde',L('Sauvegarde','Back-up')]])}
  <h2>${L('Aussi','Ook')}</h2>${lignes([['questions',L('Toutes les questions','Alle vragen')],['partager',L('Partager l\'application','De app delen')],['merci',L('⭐ Remercier Adil','⭐ Adil bedanken')]])}`);
}

let serie=null;
function demarrerSerie(type,arg){
  let qs=P.data.questions, titre=L('Toutes les matières','Alle onderwerpen'), trier=false;
  if(type==='cat'){ qs=qs.filter(q=>q.cat===+arg); titre=P.categorie(+arg); trier=true; }
  else if(type==='erreurs'){ qs=P.stats.erreurs(); titre=L('Mes erreurs','Mijn fouten'); }
  else if(type==='favoris'){ const f=P.stats.get().favoris; qs=qs.filter(q=>f.includes(q.id)); titre=L('Mes favoris','Mijn favorieten'); }
  else if(type==='une'){ qs=[P.data.parId[arg]].filter(Boolean); titre=L('Question','Vraag'); }
  else if(type==='jour'){ qs=P.seance.composer(); titre=L('Séance du jour','Sessie van de dag'); }
  else if(type==='progressif'){ titre=L('Difficulté progressive','Oplopende moeilijkheid'); trier=true; }
  qs=P.melanger(qs);
  if(trier) qs.sort((a,b)=>a.difficulte-b.difficulte);
  if(type==='tout'||type==='progressif') qs=type==='tout'?qs.slice(0,20):[1,2,3].flatMap(d=>qs.filter(q=>q.difficulte===d).slice(0,7));
  serie={qs,titre,i:0,ok:0,type,arg};
  question();
}
function question(){
  const s=serie;
  if(!s.qs.length){ page(s.titre,L('<p>Aucune question ici pour le moment.</p><a class="bouton" href="#/apprendre">Retour</a>','<p>Hier staan nog geen vragen.</p><a class="bouton" href="#/apprendre">Terug</a>')); return focus(); }
  if(s.i>=s.qs.length){ const t=L(`Série terminée : ${s.ok} bonne(s) réponse(s) sur ${s.qs.length}.`,`Reeks klaar: ${s.ok} van de ${s.qs.length} juist.`); page(s.titre,`<p class="score">${s.ok} / ${s.qs.length}</p><p>${t}</p><div class="actions"><button class="principal" id="re">${L('Recommencer la série','Reeks opnieuw')}</button><a class="bouton" href="#/apprendre">${L('Autre catégorie','Andere categorie')}</a></div>`); document.getElementById('re').onclick=()=>demarrerSerie(s.type,s.arg); P.a11y.annoncer(t); if(s.ok>=s.qs.length*0.8) P.fete(); return focus(); }
  const q=s.qs[s.i], ordre=P.ordre(q), fav=P.stats.estFavori(q.id);
  main.innerHTML=`<div class="entete"><h1 tabindex="-1">${E(s.titre)}</h1><p class="pastille">${s.i+1} / ${s.qs.length}<span class="sr"> ${L('questions','vragen')}</span></p></div><progress max="${s.qs.length}" value="${s.i}" aria-label="${L('Progression de la série','Voortgang van de reeks')}"></progress>
  <article class="carte">${P.media(q)}<h2>${E(q.enonce)}</h2><div class="reponses" role="group" aria-label="${L('Réponses','Antwoorden')}">${ordre.map((r,i)=>`<button class="rep" data-r="${r}"><b>${i+1}</b> ${E(q.reponses[r])}</button>`).join('')}</div>
  <div id="retour"></div>
  <button id="suivant" class="principal grand" hidden>${L('Question suivante','Volgende vraag')}</button>
  <div class="outils"><button id="fav" aria-pressed="${fav}">${P.icone('etoile')}<span>${fav?L('En favori','Favoriet'):L('Favori','Bewaren')}</span></button></div>${P.barreVoix()}</article>`;
  P.texteCourant=P.texteQuestion(q,ordre);
  main.querySelectorAll('.rep').forEach(b=>b.onclick=()=>{
    if(b.getAttribute('aria-disabled')) return;
    const juste=+b.dataset.r===q.correcte; if(juste) s.ok++; P.stats.repondre(q.id,juste);
    main.querySelectorAll('.rep').forEach(x=>{ x.setAttribute('aria-disabled','true'); if(+x.dataset.r===q.correcte){ x.classList.add('juste'); x.append(L(' ✓ bonne réponse',' ✓ juist antwoord')); } });
    if(!juste){ b.classList.add('faux'); b.append(L(' ✗ votre réponse',' ✗ jouw antwoord')); }
    const t=(juste?L('Bonne réponse. ','Juist. '):L('Mauvaise réponse. La bonne réponse est : ','Fout. Het juiste antwoord is: ')+q.reponses[q.correcte]+'. ')+q.explication;
    document.getElementById('retour').innerHTML=`<p class="verdict ${juste?'ok':'ko'}">${juste?L('✅ Bonne réponse','✅ Juist antwoord'):L('❌ Mauvaise réponse','❌ Fout antwoord')}</p>${P.correction(q)}`;
    P.texteCourant=t; P.a11y.annoncer(t); if(P.prefs.auto) P.voix.lire(t);
    const n=document.getElementById('suivant'); n.hidden=false; n.focus({preventScroll:true}); n.scrollIntoView({block:'nearest'});
  });
  document.getElementById('suivant').onclick=()=>{ P.voix.stop(); s.i++; question(); };
  document.getElementById('fav').onclick=ev=>{ const on=P.stats.favori(q.id); const b=ev.currentTarget; b.setAttribute('aria-pressed',on); b.querySelector('span').textContent=on?L('En favori','Favoriet'):L('Favori','Bewaren'); };
  focus(); if(P.prefs.auto) P.voix.lire(P.texteCourant);
}
function focus(){ const h=main.querySelector('h1'); if(h) h.focus({preventScroll:true}); window.scrollTo(0,0); }

function banque(){
  page(L('Toutes les questions','Alle vragen'),`<div class="filtres"><label>${L('Rechercher <input type="search" id="rech"></label><label>','Zoeken <input type="search" id="rech"></label><label>')}${L('Catégorie','Categorie')} <select id="cat"><option value="">${L('Toutes','Alle')}</option>${P.data.categories.map(c=>`<option value="${c.id}">${E(c.nom)}</option>`).join('')}</select></label></div><p id="compte" role="status"></p><ul class="liste" id="liste"></ul><button id="plus">${L('Afficher plus','Meer tonen')}</button>`);
  let max=25;
  const maj=()=>{ const t=document.getElementById('rech').value.toLowerCase(), c=+document.getElementById('cat').value;
    const r=P.data.questions.filter(q=>(!c||q.cat===c)&&(!t||(q.enonce+' '+q.reponses[0]).toLowerCase().includes(t)));
    document.getElementById('compte').textContent=r.length+L(' question(s)',' vraag/vragen');
    document.getElementById('liste').innerHTML=r.slice(0,max).map(q=>`<li><a href="#/serie/une/${q.id}">${q.panneau?`<img src="${P.data.panneau[q.panneau].image}" alt="${E(P.data.panneau[q.panneau].visuel)}" loading="lazy">`:''}<span><b>${E(q.enonce)}</b><small>${E(P.categorie(q.cat))} · ${L('niveau','niveau')} ${q.difficulte}</small></span></a></li>`).join('');
    document.getElementById('plus').hidden=r.length<=max; };
  document.getElementById('rech').oninput=()=>{max=25;maj();}; document.getElementById('cat').onchange=()=>{max=25;maj();};
  document.getElementById('plus').onclick=()=>{max+=50;maj();}; maj();
}

function panneaux(){
  page(L('Panneaux de signalisation','Verkeersborden'),`<div class="filtres"><label>${L('Rechercher un nom ou un code','Zoek op naam of code')} <input type="search" id="rech"></label></div><nav class="puces" aria-label="${L('Familles','Families')}">${P.data.groupes.map(g=>`<button data-g="${g.id}">${g.nom}</button>`).join('')}</nav>
  <p class="note">${P.data.panneaux.length} ${L('signaux et additionnels du code actuel. Ce catalogue n\'est pas exhaustif : certaines variantes (distances, zones, vitesses), les marquages, les signaux lumineux et le matériel de chantier n\'y figurent pas.','borden en onderborden van de huidige wegcode. Deze catalogus is niet volledig: sommige varianten (afstanden, zones, snelheden), wegmarkeringen, verkeerslichten en materiaal voor werken ontbreken.')}</p><div id="grille"></div>`);
  const maj=g=>{ const t=document.getElementById('rech').value.toLowerCase();
    document.getElementById('grille').innerHTML=P.data.groupes.filter(x=>!g||x.id===g).map(gr=>{ const l=P.data.panneaux.filter(p=>p.groupe===gr.id&&(!t||(p.code+' '+p.nom+' '+p.signification).toLowerCase().includes(t))); return l.length?`<h2>${gr.nom} (${l.length})</h2><ul class="panneaux">${l.map(p=>`<li><a href="#/panneau/${p.id}"><img src="${p.image}" alt="" loading="lazy"><b>${E(p.code)}</b><span>${E(p.nom)}</span></a></li>`).join('')}</ul>`:''; }).join('')||L('<p>Aucun panneau trouvé.</p>','<p>Geen bord gevonden.</p>'); };
  let g='';
  main.querySelectorAll('.puces button').forEach(b=>b.onclick=()=>{ g=g===b.dataset.g?'':b.dataset.g; main.querySelectorAll('.puces button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.g===g)); maj(g); });
  document.getElementById('rech').oninput=()=>maj(g); maj(g);
}
function fiche(id){
  const p=P.data.panneau[id]; if(!p) return panneaux();
  page(E(p.code+' · '+p.nom),`<article class="carte"><figure class="media panneau"><button class="zoom" data-zoom="${p.image}" data-desc="${E(p.visuel)}" aria-label="${L('Agrandir','Vergroten')} : ${E(p.visuel)}"><img src="${p.image}" alt=""><span aria-hidden="true">${L('Agrandir','Vergroten')}</span></button></figure>
  <dl><dt>${L('Aspect','Uitzicht')}</dt><dd>${E(p.visuel)}</dd><dt>${L('Signification','Betekenis')}</dt><dd>${E(p.signification)}</dd><dt>${L('Sur la route','Op de weg')}</dt><dd>${E(p.exemple)}</dd><dt>${L('Règle à respecter','Na te leven regel')}</dt><dd>${E(p.regle)}</dd><dt>${L('Erreur fréquente','Veelgemaakte fout')}</dt><dd>${E(p.erreur)}</dd><dt>${L('Référence','Verwijzing')}</dt><dd>${L('Signal','Bord')} ${E(p.code)} ; ${E(p.reference)}</dd></dl>
  <a class="bouton principal" href="#/serie/une/${p.question}">${L('S\'entraîner sur ce panneau','Oefen met dit bord')}</a>${P.barreVoix()}</article><p><a href="#/panneaux">${L('← Tous les panneaux','← Alle borden')}</a></p>`);
  P.texteCourant=`${p.nom}. ${L('Aspect','Uitzicht')} : ${p.visuel}. ${p.signification} ${L('Exemple','Voorbeeld')} : ${p.exemple} ${p.regle} ${L('Erreur fréquente','Veelgemaakte fout')} : ${p.erreur}`;
}

function examens(){
  const h=P.stats.get().examens;
  page(L('Examens blancs','Proefexamens'),`  ${P.prefs.sansChrono?L('<p><strong>Entraînement adapté activé : sans chronomètre. Ce n\'est pas la condition officielle.</strong></p>','<p><strong>Aangepaste oefening: zonder timer. Dit is niet de officiële voorwaarde.</strong></p>'):''}
  <button class="principal grand" id="go">${L('Commencer un examen','Start een examen')}</button>
  <details><summary>${L('Règles de l\'examen','Examenregels')}</summary>
  <div class="carte">${L(`<ul><li>50 questions, tirées au hasard à chaque essai.</li><li>15 secondes pour répondre, une fois la question lue.</li><li>On part de 50 points : faute grave −5, autre erreur ou absence de réponse −1.</li><li>Réussite à partir de 41 sur 50.</li><li>Pas de retour en arrière, corrections à la fin.</li></ul>
  <p class="note">Modalités pour la Flandre (et le barème commun belge). La composition exacte d'un examen réel (nombre de questions graves et de panneaux) n'est pas reproduite : ici, 8 questions graves et 10 panneaux.</p>`,`<ul><li>50 vragen, bij elke poging willekeurig gekozen.</li><li>15 seconden om te antwoorden nadat de vraag gelezen is.</li><li>Je start met 50 punten: zware fout −5, andere fout of geen antwoord −1.</li><li>Geslaagd vanaf 41 op 50.</li><li>Niet terugkeren, verbetering op het einde.</li></ul>
  <p class="note">Regels voor Vlaanderen (en de gemeenschappelijke Belgische puntentelling). De exacte samenstelling van een echt examen (aantal zware vragen en borden) wordt niet nagebootst: hier 8 zware vragen en 10 borden.</p>`)}</details></div>
  ${lignes([['pret',L('Suis-je prêt ?','Ben ik klaar?')],['resultats',L('Mes résultats','Mijn resultaten')]])}<h2>${L('Historique','Geschiedenis')}</h2>${historique(h)}`);
  document.getElementById('go').onclick=()=>P.examen.demarrer();
}
const historique=h=>h.length?`<ul class="liste">${h.map(e=>`<li><span>${new Date(e.date).toLocaleString(L('fr-BE','nl-BE'))} : <strong>${e.score}/50</strong> ${e.reussi?L('✅ réussi','✅ geslaagd'):L('❌ échec','❌ niet geslaagd')} (${e.graves} ${L('grave(s)','zware')})${e.adapte?L(' · sans chrono',' · zonder timer'):''}</span></li>`).join('')}</ul>`:L('<p>Aucun examen pour le moment.</p>','<p>Nog geen examen.</p>');

function resultats(){
  const g=P.stats.global(), cats=P.data.categories.map(c=>({c,s:P.stats.categorie(c.id)})), err=P.stats.erreurs().slice(0,8);
  const liste=l=>l.length?`<ul>${l.map(x=>`<li><a href="#/serie/cat/${x.c.id}">${E(x.c.nom)}</a> (${x.s.pct} %)</li>`).join('')}</ul>`:L('<p>Rien pour le moment.</p>','<p>Nog niets.</p>');
  page(L('Mes résultats','Mijn resultaten'),`<dl class="chiffres"><div><dt>${L('Réponses données','Antwoorden')}</dt><dd>${g.reponses}</dd></div><div><dt>${L('Réussite','Juist')}</dt><dd>${g.pct} %</dd></div><div><dt>${L('Examens','Examens')}</dt><dd>${g.examens}</dd></div><div><dt>${L('Meilleur','Beste')}</dt><dd>${g.meilleur==null?'–':g.meilleur+'/50'}</dd></div></dl>
  <p>${L('Progression','Voortgang')} : ${g.distinctes} / ${P.data.questions.length}</p><progress max="${P.data.questions.length}" value="${g.distinctes}" aria-label="${L('Progression totale','Totale voortgang')}"></progress>
  <h2>${L('Catégories maîtrisées','Beheerste categorieën')}</h2>${liste(cats.filter(x=>x.s.maitrisee))}<h2>${L('Catégories à améliorer','Te verbeteren categorieën')}</h2>${liste(cats.filter(x=>x.s.vues&&x.s.pct<80))}
  <h2>${L('Dernières erreurs','Laatste fouten')}</h2>${err.length?`<ul>${err.map(q=>`<li><a href="#/serie/une/${q.id}">${E(q.panneau?L('Panneau ','Bord ')+P.data.panneau[q.panneau].code:q.enonce)}</a></li>`).join('')}</ul><a class="bouton" href="#/serie/erreurs">${L('Revoir toutes mes erreurs','Al mijn fouten herhalen')}</a>`:L('<p>Aucune.</p>','<p>Geen.</p>')}
  <h2>${L('Favoris','Favorieten')}</h2><p>${P.stats.get().favoris.length} ${L('question(s).','vraag/vragen.')} <a href="#/favoris">${L('Voir','Bekijken')}</a></p>
  <h2>${L('Historique des examens','Examengeschiedenis')}</h2>${historique(P.stats.get().examens)}<p><button id="raz">${L('Effacer toutes mes données','Al mijn gegevens wissen')}</button></p>`);
  document.getElementById('raz').onclick=()=>{ if(confirm(L('Effacer statistiques, favoris et réglages sur cet appareil ?','Statistieken, favorieten en instellingen op dit toestel wissen?'))){ P.store.effacer(); Object.assign(P.prefs,P.DEFAUTS); P.a11y.appliquer(); resultats(); } };
}
function favoris(){
  const f=P.stats.get().favoris.map(i=>P.data.parId[i]).filter(Boolean);
  page(L('Mes favoris','Mijn favorieten'),f.length?`<a class="bouton principal" href="#/serie/favoris">${L('S\'entraîner sur mes favoris','Oefen mijn favorieten')}</a><ul class="liste">${f.map(q=>`<li><a href="#/serie/une/${q.id}"><span><b>${E(q.panneau?L('Panneau ','Bord ')+P.data.panneau[q.panneau].code:q.enonce)}</b></span></a></li>`).join('')}</ul>`:L('<p>Aucun favori. Touchez « Ajouter aux favoris » sous une question.</p>','<p>Geen favorieten. Tik op « Bewaren » onder een vraag.</p>'));
}

function choixModes(){ return `<div class="modes">${Object.entries(P.modes()).map(([k,m])=>`<button data-mode="${k}" aria-pressed="${P.prefs.mode===k}"><b>${L('Mode','Modus')} ${m.nom.toLowerCase()}</b><span>${m.d}</span></button>`).join('')}</div>`; }
function brancherModes(refaire){ main.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{ P.a11y.mode(b.dataset.mode); refaire(); P.a11y.annoncer(P.modes()[b.dataset.mode].nom+L(' : activé',': actief')); main.querySelector(`[data-mode="${b.dataset.mode}"]`).focus(); }); }
function accessibilite(){
  const rac=L([['Tab / Maj+Tab','Élément suivant / précédent'],['Entrée ou Espace','Activer'],['1, 2, 3','Choisir une réponse'],['V','Valider (examen)'],['N','Question suivante'],['F','Favori'],['L','Lire'],['P','Pause ou reprise'],['R','Répéter'],['S ou Échap','Arrêter la voix']],[['Tab / Shift+Tab','Volgend / vorig element'],['Enter of spatie','Activeren'],['1, 2, 3','Antwoord kiezen'],['V','Bevestigen (examen)'],['N','Volgende vraag'],['F','Favoriet'],['L','Voorlezen'],['P','Pauze of hervatten'],['R','Herhalen'],['S of Esc','Stem stoppen']]);
  page(L('Accessibilité','Toegankelijkheid'),`${choixModes()}<p><a class="bouton" href="#/parametres">${L('Réglages détaillés','Alle instellingen')}</a></p>
  <h2>${L('Raccourcis clavier','Sneltoetsen')}</h2><table><tbody>${rac.map(r=>`<tr><th scope="row"><kbd>${r[0]}</kbd></th><td>${r[1]}</td></tr>`).join('')}</tbody></table>
  <p>${L('Les raccourcis à une lettre peuvent être désactivés dans les paramètres. Avec NVDA, ils fonctionnent en mode formulaire (NVDA+Espace).','Sneltoetsen met één letter kun je uitschakelen in de instellingen. Met NVDA werken ze in de formuliermodus (NVDA+spatie).')}</p>
  <h2>${L('Lecteurs d\'écran','Schermlezers')}</h2><p>${L('Le site utilise des titres, des boutons natifs et des annonces pour NVDA et VoiceOver. Si votre lecteur d\'écran parle déjà, désactivez la lecture automatique pour éviter deux voix.','De site gebruikt titels, echte knoppen en meldingen voor NVDA en VoiceOver. Spreekt je schermlezer al, zet dan automatisch voorlezen uit om twee stemmen te vermijden.')}</p>
  <h2>${L('Vocabulaire expliqué','Uitleg van woorden')}</h2><dl>${P.vocabulaire().map(v=>`<dt>${v[0]}</dt><dd>${v[1]}</dd>`).join('')}</dl>`);
  brancherModes(accessibilite);
}
function parametres(){
  const p=P.prefs;
  const sel=(k,l,o)=>`<label>${l}<select data-p="${k}">${o.map(([v,n])=>`<option value="${E(String(v))}" ${String(p[k])===String(v)?'selected':''}>${E(n)}</option>`).join('')}</select></label>`;
  const chk=(k,l)=>`<label class="case"><input type="checkbox" data-p="${k}" ${p[k]?'checked':''}> ${l}</label>`;
  page(L('Paramètres','Instellingen'),`${choixModes()}<form class="reglages" onsubmit="return false">
  <label>${L('Taille du texte :','Tekstgrootte:')} <output id="t">${p.taille} %</output><input type="range" data-p="taille" min="90" max="220" step="5" value="${p.taille}"></label>
  ${sel('police',L('Police','Lettertype'),[['atkinson',L('Très lisible (Atkinson Hyperlegible)','Zeer leesbaar (Atkinson Hyperlegible)')],['dyslexic',L('Adaptée à la dyslexie (OpenDyslexic)','Dyslexievriendelijk (OpenDyslexic)')],['systeme',L('Police de l\'appareil','Lettertype van het toestel')]])}
  ${sel('theme',L('Apparence','Weergave'),[['auto',L('Selon l\'appareil','Volgens het toestel')],['clair',L('Claire','Licht')],['sombre',L('Mode sombre','Donker')]])}
  ${sel('couleur',L('Couleur principale','Hoofdkleur'),[['vert',L('Vert','Groen')],['bleu',L('Bleu','Blauw')],['violet',L('Violet','Paars')]])}
  ${chk('contraste',L('Contraste élevé','Hoog contrast'))}${chk('espLettres',L('Espacer les caractères','Ruimte tussen letters'))}${chk('espLignes',L('Espacer les lignes','Ruimte tussen regels'))}${chk('animations',L('Animations','Animaties'))}
  ${chk('voix',L('Lecture vocale','Voorlezen'))}${chk('auto',L('Lecture automatique','Automatisch voorlezen'))}
  <label>${L('Vitesse de lecture :','Leessnelheid:')} <output id="v">${p.vitesse}×</output><input type="range" data-p="vitesse" min="0.6" max="1.6" step="0.1" value="${p.vitesse}"></label>
  ${sel('voixNom',L('Voix française','Nederlandse stem'),[['',L('Automatique','Automatisch')],...P.voix.liste().map(v=>[v.name,v.name+' ('+v.lang+')'])])}
  <button type="button" id="essai">${L('Tester la voix','Stem testen')}</button>
  <p class="note" id="diagnostic" role="status">${E(P.voix.dispo?P.voix.etat():L('Lecture vocale indisponible dans ce navigateur.','Voorlezen is niet beschikbaar in deze browser.'))}</p>
  ${chk('raccourcis',L('Raccourcis clavier à une touche','Sneltoetsen met één toets'))}${chk('sansChrono',L('Examen sans chronomètre (entraînement adapté, non officiel)','Examen zonder timer (aangepaste oefening, niet officieel)'))}</form>`);
  brancherModes(parametres);
  main.querySelectorAll('[data-p]').forEach(el=>el.oninput=()=>{ const k=el.dataset.p; p[k]=el.type==='checkbox'?el.checked:el.type==='range'?+el.value:el.value; P.savePrefs(); P.a11y.appliquer(); if(k==='theme') statique(); if(k==='taille') document.getElementById('t').textContent=p.taille+' %'; if(k==='vitesse') document.getElementById('v').textContent=p.vitesse+'×'; if(k==='voix'&&!p.voix) P.voix.stop(); });
  document.getElementById('essai').onclick=()=>P.voix.lire(L('Bonjour. Ceci est la voix de Permis Go.','Hallo. Dit is de stem van Permis Go.'));
}

function merci(){
  page(L('Remercier Adil','Adil bedanken'),`<section class="carte merci"><p class="etoiles" aria-hidden="true">★★★★★</p>
  <p>${L('Permis Go est gratuit. S\'il vous a aidé, laissez une note et un petit mot à Adil.','Permis Go is gratis. Heeft het je geholpen? Geef Adil een score en een kort berichtje.')}</p>
  <a class="bouton principal grand" href="https://forms.gle/t68R6fGukWY1ep9J6" target="_blank" rel="noopener">${L('Donner une note','Geef een score')}</a>
  <p class="note">${L('Le formulaire Google s\'ouvre dans un nouvel onglet. Une connexion internet est nécessaire. N\'y mettez pas de données sensibles.','Het Google-formulier opent in een nieuw tabblad. Je hebt internet nodig. Vul geen gevoelige gegevens in.')}</p></section>`);
}

// Langue et thème
function statique(){
  document.getElementById('loupe')?.setAttribute('aria-label',L('Image agrandie','Vergrote afbeelding'));
  document.querySelectorAll('.onglets a').forEach(a=>{ if(!a.dataset.fr) a.dataset.fr=a.textContent; a.innerHTML=P.icone(a.dataset.ic)+`<span>${L(a.dataset.fr,a.dataset.nl)}</span>`; });
  document.documentElement.lang=L('fr-BE','nl-BE');
  document.querySelectorAll('[data-nl]:not([data-ic])').forEach(el=>{ if(!el.dataset.fr) el.dataset.fr=el.innerHTML; el.innerHTML=L(el.dataset.fr,el.dataset.nl); });
  const b=document.getElementById('langue'); b.textContent=L('NL','FR'); b.setAttribute('aria-label',L('Nederlands','Français')); b.lang=L('nl','fr');
  const s=document.documentElement.dataset.theme==='sombre';
  const t=document.getElementById('theme'); t.innerHTML=P.icone(s?'soleil':'lune'); t.setAttribute('aria-label',s?L('Passer au thème clair','Licht thema'):L('Passer au thème sombre','Donker thema'));
}
async function changerLangue(){
  if(P.examen.e && !confirm(L('Abandonner l\'examen en cours ?','Het lopende examen stoppen?'))) return;
  const ancienne=P.prefs.langue; P.voix.stop(); P.prefs.langue=ancienne==='nl'?'fr':'nl'; P.prefs.voixNom='';
  try{ await P.charger(); }catch(e){ P.prefs.langue=ancienne; return; }
  P.savePrefs(); statique(); P.router();
}

P.router=function(){
  const [r='accueil',a,b]=location.hash.replace(/^#\/?/,'').split('/');
  P.examen.arreter(); P.voix.stop(); document.getElementById('loupe').close();
  const vues={profil,merci,accueil,apprendre,questions:banque,panneaux,examens,resultats,favoris,accessibilite,parametres};
  if(r==='serie') demarrerSerie(a,b); else { if(r==='panneau') fiche(a); else if(P.vues[r]) P.vues[r](a); else (vues[r]||accueil)(); focus(); }
  const vue=r||'accueil';
  const onglet=(vue==='accueil'||(vue==='serie'&&a==='jour'))?'accueil':['apprendre','serie','panneaux','panneau','jeu','defi','cours'].includes(vue)&&a!=='erreurs'&&a!=='favoris'?'apprendre':['examens','pret'].includes(vue)?'examens':'profil';
  document.querySelectorAll('.onglets a').forEach(x=>{ x.getAttribute('href')==='#/'+onglet?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'); });
  document.body.dataset.vue=vue;
  const retour=document.getElementById('arriere');
  retour.hidden=['accueil','apprendre','examens','profil'].includes(vue);
  retour.href='#/'+(vue==='cours'?'apprendre':vue==='panneau'?'panneaux':vue==='serie'&&a==='cat'?'cours/'+b:onglet);
  retour.textContent='← '+L('Retour','Terug');
  document.title=(main.querySelector('h1')?.textContent||L('Accueil','Start'))+' · Permis Go';
};

document.addEventListener('click',ev=>{
  const z=ev.target.closest('[data-zoom]'); if(z){ const d=document.getElementById('loupe'); d.querySelector('img').src=z.dataset.zoom; d.querySelector('img').alt=z.dataset.desc; d.querySelector('p').textContent=z.dataset.desc; d.showModal(); }
  const v=ev.target.closest('[data-v]'); if(v){ const a=v.dataset.v; if(a==='lire'){ v.closest('.voix')?.classList.add('active'); P.voix.lire(P.texteCourant); } else P.voix[a](); }
  const l=ev.target.closest('a[href^="#/"]');
  if(l && P.examen.e && !confirm(L('Abandonner l\'examen en cours ?','Het lopende examen stoppen?'))){ ev.preventDefault(); return; }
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
document.getElementById('fermer-son').onclick=()=>{ document.getElementById('aide-son').hidden=true; };
document.addEventListener('click',ev=>{ if(ev.target.closest('[data-mode],#raz')) setTimeout(statique,0); });
if(P.voix.dispo) speechSynthesis.onvoiceschanged=()=>{ if(location.hash==='#/parametres'){ const s=main.querySelector('[data-p=voixNom]'); if(s && s.options.length===1) P.voix.liste().forEach(v=>s.add(new Option(v.name+' ('+v.lang+')',v.name))); } };
document.getElementById('passer').onclick=ev=>{ ev.preventDefault(); main.focus(); };
window.addEventListener('beforeunload',ev=>{ if(P.examen.e){ ev.preventDefault(); ev.returnValue=''; } });
if(new Date()>=new Date('2027-06-01')) document.getElementById('alerte').innerHTML=L('<strong>Attention :</strong> le nouveau Code de la voie publique est entré en vigueur le 1er juin 2027. Ce contenu suit l\'ancien code et doit être mis à jour.','<strong>Let op:</strong> de nieuwe Code van de openbare weg geldt sinds 1 juni 2027. Deze inhoud volgt de oude wegcode en moet bijgewerkt worden.');
document.getElementById('langue').onclick=changerLangue;
document.getElementById('theme').onclick=()=>{ P.prefs.theme=document.documentElement.dataset.theme==='sombre'?'clair':'sombre'; P.savePrefs(); P.a11y.appliquer(); statique(); if(location.hash==='#/parametres') P.router(); };
P.a11y.appliquer(); statique();
P.charger().then(()=>{ window.addEventListener('hashchange',P.router); P.router(); })
 .catch(()=>{ main.innerHTML=L('<h1>Chargement impossible</h1><p>Ouvrez le site depuis son adresse web (GitHub Pages) ou un serveur local, pas en double-cliquant sur le fichier.</p>','<h1>Laden mislukt</h1><p>Open de site via het webadres (GitHub Pages) of een lokale server, niet door op het bestand te dubbelklikken.</p>'); });
if('serviceWorker' in navigator && location.protocol!=='file:') navigator.serviceWorker.register('service-worker.js').catch(()=>{});
})();

'use strict';
// Séance du jour, préparation, fiches de révision, signalement, partage.
(function(){
const page=(t,h)=>P.ui.page(t,h), E=s=>P.ui.E(s);
P.jour = (d=new Date()) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
P.SITE = 'https://batbomb.github.io/permis-b/';
P.FORM = 'https://forms.gle/t68R6fGukWY1ep9J6';

P.seance = {
  dues(){ const s=P.stats.get(), m=Date.now(); return Object.entries(s.q).filter(([id,e])=>P.data.parId[id] && (e.du!=null ? e.du<=m : !e.dernier)).sort((a,b)=>(a[1].du||0)-(b[1].du||0)).map(([id])=>P.data.parId[id]); },
  composer(){ const s=P.stats.get(), r=this.dues().slice(0,7);
    const neuves=P.melanger(P.data.questions.filter(q=>!s.q[q.id]));
    const reste=P.melanger(P.data.questions.filter(q=>s.q[q.id] && !r.includes(q)));
    return r.concat(neuves,reste).slice(0,10); },
  serie(){ const j=new Set(P.stats.get().jours||[]), d=new Date(); let n=0;
    if(!j.has(P.jour(d))) d.setDate(d.getDate()-1);
    while(j.has(P.jour(d))){ n++; d.setDate(d.getDate()-1); }
    return n; }
};

P.preparation = () => {
  const s=P.stats.get(), ex=s.examens.filter(e=>!e.adapte).slice(0,3);
  const vues=Object.keys(s.q).filter(id=>P.data.parId[id]).length, total=P.data.questions.length;
  const attente=P.stats.erreurs().length;
  const criteres=[
    [ex.length===3 && ex.every(e=>e.reussi), L(`3 derniers examens blancs réussis (${ex.filter(e=>e.reussi).length}/3)`,`Laatste 3 proefexamens geslaagd (${ex.filter(e=>e.reussi).length}/3)`)],
    [vues>=total*0.6, L(`Au moins 60 % des questions vues (${Math.floor(vues*100/total)} %)`,`Minstens 60 % van de vragen gezien (${Math.floor(vues*100/total)} %)`)],
    [vues>0 && attente<=10, L(`10 erreurs à revoir au maximum (${attente})`,`Hoogstens 10 fouten te herhalen (${attente})`)]
  ];
  return {criteres, ok:criteres.filter(c=>c[0]).length};
};

P.joursAvantExamen = () => { const v=P.store.lire('dateExamen',''); if(!v) return null; return Math.round((new Date(v+'T00:00')-new Date(P.jour()+'T00:00'))/864e5); };
P.texteRebours = () => { const n=P.joursAvantExamen(); if(n==null||n<0) return ''; return n===0 ? L('Votre examen est aujourd\'hui. Bonne chance !','Je examen is vandaag. Veel succes!') : L(`Examen dans ${n} jour${n>1?'s':''}`,`Examen over ${n} dag${n>1?'en':''}`); };

// Calendrier maison : mêmes couleurs que le site, grandes cases.
function calendrier(boite){
  const auj=P.jour(), choisi=()=>P.store.lire('dateExamen',''), loc=()=>L('fr-BE','nl-BE');
  const depart=new Date((choisi()>=auj?choisi():auj)+'T00:00'); let a=depart.getFullYear(), m=depart.getMonth();
  const dessiner=focus=>{
    const vide=(new Date(a,m,1).getDay()+6)%7, n=new Date(a,m+1,0).getDate();
    const jours=Array.from({length:7},(_,i)=>new Date(2024,0,1+i).toLocaleDateString(loc(),{weekday:'short'}).slice(0,2));
    const debut=a===+auj.slice(0,4) && m===+auj.slice(5,7)-1;
    boite.innerHTML=`<div class="cal-tete"><button type="button" data-m="-1" aria-label="${L('Mois précédent','Vorige maand')}"${debut?' disabled':''}>‹</button><b aria-live="polite">${new Date(a,m,1).toLocaleDateString(loc(),{month:'long',year:'numeric'})}</b><button type="button" data-m="1" aria-label="${L('Mois suivant','Volgende maand')}">›</button></div>
    <div class="cal-grille">${jours.map(j=>`<span class="cal-jour" aria-hidden="true">${j}</span>`).join('')}${'<span></span>'.repeat(vide)}${Array.from({length:n},(_,i)=>{ const v=P.jour(new Date(a,m,i+1)); return `<button type="button" data-d="${v}" aria-label="${new Date(a,m,i+1).toLocaleDateString(loc(),{day:'numeric',month:'long',year:'numeric'})}" aria-pressed="${v===choisi()}"${v===auj?' class="auj"':''}${v<auj?' disabled':''}>${i+1}</button>`; }).join('')}</div>
    ${choisi()?`<button type="button" class="cal-effacer">${L('Effacer la date','Datum wissen')}</button>`:''}`;
    if(focus) boite.querySelector(focus)?.focus({preventScroll:true});
  };
  boite.onclick=ev=>{
    const b=ev.target.closest('button'); if(!b||b.disabled) return;
    let focus;
    if(b.dataset.m){ const d=new Date(a,m+ +b.dataset.m,1); a=d.getFullYear(); m=d.getMonth(); focus=`[data-m="${b.dataset.m}"]:not([disabled])`; }
    else { const v=b.dataset.d||''; P.store.ecrire('dateExamen',v); document.getElementById('rebours').textContent=P.texteRebours(); focus=v?`[data-d="${v}"]`:'[data-m="1"]'; }
    dessiner(focus);
  };
  dessiner();
}

P.vues = {
  pret(){
    const p=P.preparation();
    const faibles=P.data.categories.map(c=>({c,s:P.stats.categorie(c.id)})).filter(x=>x.s.vues && x.s.pct<80).sort((a,b)=>a.s.pct-b.s.pct).slice(0,3);
    page(L('Suis-je prêt ?','Ben ik klaar?'),`<p class="score">${p.ok} / 3</p><p>${p.ok===3?L('Vous êtes bien parti. Ce n\'est pas une garantie de réussite.','Je bent goed op weg. Dit is geen garantie op slagen.'):L('Pas encore. Voici ce qui reste à faire.','Nog niet. Dit moet je nog doen.')}</p>
    <ul class="criteres">${p.criteres.map(([ok,t])=>`<li><span aria-hidden="true">${ok?'✅':'⬜'}</span> <span class="sr">${ok?L('Atteint : ','Gehaald: '):L('À faire : ','Te doen: ')}</span>${t}</li>`).join('')}</ul>
    ${faibles.length?`<h2>${L('À travailler en priorité','Eerst oefenen')}</h2><ul>${faibles.map(x=>`<li><a href="#/cours/${x.c.id}">${E(x.c.nom)}</a> (${x.s.pct} %)</li>`).join('')}</ul>`:''}
    <h2>${L('Mon examen','Mijn examen')}</h2><p id="rebours" role="status">${P.texteRebours()}</p><div id="cal" class="carte"></div>`);
    calendrier(document.getElementById('cal'));
  },
  cours(a){
    const c=P.data.categories.find(x=>x.id===+a);
    if(!c){ location.replace('#/apprendre'); return; }
    const qs=P.data.questions.filter(q=>q.cat===c.id), sit=qs.filter(q=>q.type!=='panneau');
    const ids=new Set(qs.filter(q=>q.type==='panneau').map(q=>q.panneau)), pans=P.data.panneaux.filter(p=>ids.has(p.id));
    page(c.nom,`<div class="actions"><a class="bouton principal grand" href="#/serie/cat/${c.id}">${L('S\'entraîner','Oefenen')}</a></div>
    ${sit.length?`<details><summary>${L('À retenir','Onthouden')} (${sit.length})</summary><ul class="retenir">${sit.map(q=>`<li class="carte"><p><b>${E(q.enonce)}</b></p><p class="bonne">✓ ${E(q.reponses[q.correcte])}</p><p>${E(q.explication)}</p></li>`).join('')}</ul>${P.barreVoix()}</details>`:''}
    ${pans.length?`<h2>${L('Les panneaux','De borden')}</h2><ul class="mini">${pans.map(p=>`<li><a href="#/panneau/${encodeURIComponent(p.id)}"><img src="assets/signs/${p.id}.svg" alt="" loading="lazy"><span>${E(p.nom)}</span></a></li>`).join('')}</ul>`:''}`);
    P.texteCourant=sit.map(q=>`${q.enonce} ${q.reponses[q.correcte]}. ${q.explication}`).join(' ');
  },
  partager(){
    page(L('Partager','Delen'),`<section class="carte merci"><p>${L('Scannez ce code avec un autre téléphone, ou envoyez le lien.','Scan deze code met een andere telefoon, of stuur de link.')}</p>
    <img class="qr" src="assets/icons/qr.svg" alt="${L('Code QR vers Permis Go','QR-code naar Permis Go')}">
    <p><a href="${P.SITE}">${P.SITE}</a></p><button class="principal grand" id="envoyer">${L('Envoyer le lien','Link sturen')}</button><p id="envoye" role="status"></p></section>
    <h2>${L('Ajouter à l\'écran d\'accueil','Op het beginscherm zetten')}</h2>
    <h3>iPhone (Safari)</h3><ol><li>${L('Touchez le bouton Partager.','Tik op de knop Delen.')}</li><li>${L('Choisissez « Sur l\'écran d\'accueil ».','Kies « Zet op beginscherm ».')}</li></ol>
    <h3>Android (Chrome)</h3><ol><li>${L('Ouvrez le menu ⋮.','Open het menu ⋮.')}</li><li>${L('Choisissez « Ajouter à l\'écran d\'accueil ».','Kies « Toevoegen aan startscherm ».')}</li></ol>`);
    document.getElementById('envoyer').onclick=async()=>{ const m=document.getElementById('envoye');
      try{ if(navigator.share) await navigator.share({title:'Permis Go',url:P.SITE}); else { await navigator.clipboard.writeText(P.SITE); m.textContent=L('Lien copié.','Link gekopieerd.'); } }
      catch(e){ if(e.name!=='AbortError') m.textContent=L('Copiez le lien ci-dessus.','Kopieer de link hierboven.'); } };
  }
};

// Signaler une erreur : on copie le repère de la question, à coller dans le formulaire.
document.addEventListener('click', async ev=>{
  const b=ev.target.closest('[data-signal]'); if(!b) return;
  const q=P.data.parId[b.dataset.signal], texte=`${L('Erreur','Fout')} Permis Go ${q.id} : ${q.enonce}`;
  let copie=false; try{ await navigator.clipboard.writeText(texte); copie=true; }catch(e){}
  const z=document.createElement('div'); z.className='signalement'; z.setAttribute('role','status');
  z.innerHTML=`<p>${copie?L('Texte copié. Collez-le dans le formulaire et décrivez l\'erreur.','Tekst gekopieerd. Plak hem in het formulier en beschrijf de fout.'):L('Recopiez ce texte dans le formulaire et décrivez l\'erreur.','Neem deze tekst over in het formulier en beschrijf de fout.')}</p><p><code>${P.esc(texte)}</code></p><a class="bouton" href="${P.FORM}" target="_blank" rel="noopener">${L('Ouvrir le formulaire','Formulier openen')}</a>`;
  b.replaceWith(z);
});
})();

'use strict';
P.examen = {
  e:null, TOTAL:50, SEUIL:41, DUREE:15,
  composer(){
    const sit=P.data.questions.filter(q=>q.type==='situation');
    const graves=P.melanger(sit.filter(q=>q.grave)).slice(0,8);
    const autres=P.melanger(sit.filter(q=>!q.grave)).slice(0,32);
    const signes=P.melanger(P.data.questions.filter(q=>q.type==='panneau')).slice(0,10);
    return P.melanger([...graves,...autres,...signes]);
  },
  noter(questions, reponses){
    let score=this.TOTAL, fautes=0, graves=0;
    questions.forEach((q,i)=>{ if(reponses[i]!==q.correcte){ fautes++; if(q.grave){ graves++; score-=5; } else score-=1; } });
    score=Math.max(0,score);
    return {score, fautes, graves, reussi:score>=this.SEUIL};
  },
  demarrer(){ this.arreter(); this.e={qs:this.composer(), rep:[], i:0}; this.afficher(); },
  arreter(){ if(this.e){ clearInterval(this.e.tic); clearTimeout(this.e.attente); } P.voix.stop(); this.e=null; },
  afficher(){
    const e=this.e, q=e.qs[e.i], ordre=P.ordre(q), main=document.getElementById('contenu');
    e.choix=null; e.lance=false;
    main.innerHTML=`<h1 tabindex="-1">Question ${e.i+1} sur ${this.TOTAL}</h1>
      <progress max="${this.TOTAL}" value="${e.i}" aria-label="Progression de l'examen"></progress>
      <p class="chrono" id="chrono" role="timer">Lecture de la question</p>
      <article class="carte">${P.media(q)}<h2>${P.esc(q.enonce)}</h2>
      <div class="reponses" role="group" aria-label="Réponses">${ordre.map((r,i)=>`<button class="rep" data-r="${r}" aria-pressed="false"><b>${i+1}</b> ${P.esc(q.reponses[r])}</button>`).join('')}</div>
      <div class="actions"><button id="pret" class="secondaire">J'ai lu : lancer le chrono</button><button id="valider" class="principal">Valider</button></div>
      ${P.barreVoix()}</article><p><button id="quitter" class="lien">Abandonner l'examen</button></p>`;
    main.querySelector('h1').focus();
    P.a11y.annoncer(`Question ${e.i+1} sur ${this.TOTAL}`);
    main.querySelectorAll('.rep').forEach(b=>b.onclick=()=>{ e.choix=+b.dataset.r; main.querySelectorAll('.rep').forEach(x=>x.setAttribute('aria-pressed', x===b)); });
    document.getElementById('valider').onclick=()=>this.valider(false);
    document.getElementById('quitter').onclick=()=>{ if(confirm('Abandonner cet examen ?')){ this.arreter(); location.hash='#/examens'; P.router(); } };
    document.getElementById('pret').onclick=()=>{ P.voix.stop(); this.chrono(); };
    P.texteCourant=P.texteQuestion(q,ordre);
    const i=e.i, lancer=()=>{ if(this.e===e && e.i===i) this.chrono(); };
    if(P.prefs.voix && P.prefs.auto && P.voix.dispo){
      P.voix.lire(P.texteCourant, lancer);
      e.attente=setTimeout(lancer, (P.texteCourant.length/10/P.prefs.vitesse+8)*1000);
    } else {
      e.attente=setTimeout(lancer, Math.min(30, 3+P.texteCourant.split(/\s+/).length*0.4)*1000);
    }
  },
  chrono(){
    const e=this.e; if(!e || e.lance) return; e.lance=true; clearTimeout(e.attente);
    const z=document.getElementById('chrono'); document.getElementById('pret').hidden=true;
    if(P.prefs.sansChrono){ z.textContent='Entraînement adapté : sans limite de temps'; return; }
    const fin=Date.now()+this.DUREE*1000;
    const maj=()=>{ const r=Math.max(0,Math.ceil((fin-Date.now())/1000)); z.textContent=`Temps restant : ${r} s`; z.classList.toggle('urgent',r<=5); if(r===5) P.a11y.annoncer('5 secondes'); if(r===0) this.valider(true); };
    maj(); e.tic=setInterval(maj,250);
  },
  valider(tempsEcoule){
    const e=this.e; if(!e) return;
    if(!tempsEcoule && e.choix===null){ P.a11y.annoncer('Choisissez une réponse avant de valider.'); document.getElementById('chrono').textContent='Choisissez une réponse avant de valider.'; return; }
    clearInterval(e.tic); clearTimeout(e.attente); P.voix.stop();
    e.rep[e.i]=e.choix; e.i++;
    if(e.i<this.TOTAL) this.afficher(); else this.terminer();
  },
  terminer(){
    const e=this.e, n=this.noter(e.qs,e.rep);
    const erreurs=e.qs.map((q,i)=>({q,r:e.rep[i]})).filter(x=>x.r!==x.q.correcte);
    e.qs.forEach((q,i)=>P.stats.repondre(q.id, e.rep[i]===q.correcte));
    const cats={}; erreurs.forEach(x=>cats[x.q.cat]=(cats[x.q.cat]||0)+1);
    P.stats.examen({date:new Date().toISOString(), score:n.score, reussi:n.reussi, fautes:n.fautes, graves:n.graves, adapte:P.prefs.sansChrono});
    this.e=null;
    const main=document.getElementById('contenu');
    const resume=`${n.reussi?'Réussi':'Échec'}. ${n.score} sur 50. ${n.fautes} erreurs, dont ${n.graves} graves.`;
    main.innerHTML=`<h1 tabindex="-1">${n.reussi?'✅ Examen réussi':'❌ Examen non réussi'}</h1>
      <p class="score">${n.score} / 50</p><p>${n.fautes} erreur(s), dont ${n.graves} grave(s). Il faut 41 sur 50.</p>
      ${P.barreVoix()}
      <p><button class="principal" id="refaire">Nouvel examen</button> <a class="bouton" href="#/resultats">Mes résultats</a></p>
      ${erreurs.length?`<h2>Catégories à améliorer</h2><ul>${Object.entries(cats).sort((a,b)=>b[1]-a[1]).map(([c,k])=>`<li><a href="#/serie/cat/${c}">${P.categorie(+c)}</a> : ${k} erreur(s)</li>`).join('')}</ul>
      <h2>Vos erreurs expliquées</h2>${erreurs.map(({q,r})=>`<article class="carte">${P.media(q)}<h3>${P.esc(q.enonce)}</h3><p>Votre réponse : ${r==null?'<em>aucune</em>':P.esc(q.reponses[r])}</p><p><strong>Bonne réponse : ${P.esc(q.reponses[q.correcte])}</strong></p>${P.correction(q)}</article>`).join('')}`:'<p>Sans faute, bravo.</p>'}`;
    P.texteCourant=resume+' '+erreurs.map(({q})=>`${q.enonce} Bonne réponse : ${q.reponses[q.correcte]}. ${q.explication}`).join(' ');
    document.getElementById('refaire').onclick=()=>this.demarrer();
    main.querySelector('h1').focus(); window.scrollTo(0,0);
    P.a11y.annoncer(resume); if(P.prefs.auto) P.voix.lire(resume);
  }
};

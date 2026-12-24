'use strict';
P.voix = {
  dispo: 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
  dernier:'', jeton:0, file:[], i:0, enPause:false, fin:null, courant:null, garde:null,
  liste(){ return this.dispo ? speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith(L('fr','nl'))) : []; },
  journal:[],
  noter(m){ this.journal.push(m); this.journal=this.journal.slice(-6); const z=document.getElementById('diagnostic'); if(z) z.textContent=this.etat(); },
  etat(){ return `${L('Voix françaises détectées','Nederlandse stemmen gevonden')} : ${this.liste().length}. ${L('Événements','Gebeurtenissen')} : ${this.journal.join(', ')||L('aucun','geen')}.`; },
  decouper(t){ const r=[]; (t.match(/[^.!?;:]+[.!?;:]*/g)||[t]).forEach(p=>{ p=p.trim(); while(p.length>160){ let c=p.lastIndexOf(' ',160); if(c<1) c=160; r.push(p.slice(0,c)); p=p.slice(c).trim(); } if(p) r.push(p); }); return r; },
  lire(texte, fin){
    if(!this.dispo || !P.prefs.voix){ if(fin) fin(false); return; }
    const occupe = speechSynthesis.speaking || speechSynthesis.pending;
    this.stop(); this.dernier=texte; this.file=this.decouper(texte||''); this.i=0; this.fin=fin||null;
    const jeton=this.jeton;
    // Android ignore parfois speak() juste après cancel() : court délai seulement dans ce cas.
    if(occupe) setTimeout(()=>{ if(jeton===this.jeton) this.suivant(); },120); else this.suivant();
  },
  suivant(){
    clearTimeout(this.garde);
    if(this.enPause) return;
    if(this.i>=this.file.length){ this.terminer(true); return; }
    const jeton=this.jeton, v=this.liste().find(x=>x.name===P.prefs.voixNom), u=new SpeechSynthesisUtterance(this.file[this.i]);
    if(v){ u.voice=v; u.lang=v.lang.replace('_','-'); } else u.lang=L('fr-FR','nl-BE');   // voix par défaut de l'appareil : la plus fiable, surtout sur iPhone
    u.rate=P.prefs.vitesse; u.volume=1;
    try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){}
    let parti=false;
    u.onstart=()=>{ this.noter('démarrage'); parti=true; clearTimeout(this.garde); };
    u.onend=()=>{ this.noter('fin'); if(jeton===this.jeton && this.courant===u && !this.enPause){ this.i++; this.suivant(); } };
    u.onerror=e=>{ this.noter('erreur '+e.error); if(jeton!==this.jeton || ['interrupted','canceled'].includes(e.error)) return; this.echec(); };
    this.courant=u; // référence conservée : sinon Chrome peut perdre l'événement de fin
    speechSynthesis.resume(); speechSynthesis.speak(u);
    this.garde=setTimeout(()=>{ if(!parti && jeton===this.jeton && !speechSynthesis.speaking) this.echec(); },4000);
  },
  echec(){
    this.noter('pas de démarrage'); P.a11y.annoncer(L('La voix ne démarre pas.','De stem start niet.'));
    const z=document.getElementById('aide-son'); z.hidden=false;
    this.terminer(false);
  },
  terminer(ok){ clearTimeout(this.garde); const f=this.fin; this.fin=null; if(f) f(ok); },
  // La pause native ne fonctionne pas sur Android : on s'arrête et on reprend à la phrase en cours.
  pause(){ if(!this.dispo || !this.file.length) return; this.enPause=true; clearTimeout(this.garde); this.courant=null; speechSynthesis.cancel(); },
  reprendre(){ if(!this.enPause) return; this.enPause=false; this.suivant(); },
  stop(){ this.jeton++; clearTimeout(this.garde); this.file=[]; this.fin=null; this.enPause=false; this.courant=null; if(this.dispo && (speechSynthesis.speaking||speechSynthesis.pending||speechSynthesis.paused)) speechSynthesis.cancel(); },
  repeter(){ if(this.dernier) this.lire(this.dernier); }
};
if(P.voix.dispo) speechSynthesis.getVoices();

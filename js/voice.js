'use strict';
P.voix = {
  dispo: 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
  dernier:'', jeton:0, file:[], i:0, enPause:false, fin:null, courant:null, garde:null,
  liste(){ return this.dispo ? speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('fr')) : []; },
  choisie(){ const l=this.liste(), lang=v=>v.lang.replace('_','-');
    return l.find(v=>v.name===P.prefs.voixNom) || l.find(v=>lang(v)==='fr-BE'&&v.localService) || l.find(v=>lang(v)==='fr-FR'&&v.localService) || l.find(v=>v.localService) || l[0]; },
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
    const jeton=this.jeton, v=this.choisie(), u=new SpeechSynthesisUtterance(this.file[this.i]);
    if(v){ u.voice=v; u.lang=v.lang.replace('_','-'); } else u.lang='fr-FR';
    u.rate=P.prefs.vitesse;
    let parti=false;
    u.onstart=()=>{ parti=true; clearTimeout(this.garde); };
    u.onend=()=>{ if(jeton===this.jeton && this.courant===u && !this.enPause){ this.i++; this.suivant(); } };
    u.onerror=e=>{ if(jeton!==this.jeton || ['interrupted','canceled'].includes(e.error)) return; this.echec(); };
    this.courant=u; // référence conservée : sinon Chrome peut perdre l'événement de fin
    speechSynthesis.resume(); speechSynthesis.speak(u);
    this.garde=setTimeout(()=>{ if(!parti && jeton===this.jeton && !speechSynthesis.speaking) this.echec(); },4000);
  },
  echec(){
    P.a11y.annoncer('La voix ne démarre pas.');
    const z=document.getElementById('aide-son'); z.hidden=false;
    this.terminer(false);
  },
  terminer(ok){ clearTimeout(this.garde); const f=this.fin; this.fin=null; if(f) f(ok); },
  // La pause native ne fonctionne pas sur Android : on s'arrête et on reprend à la phrase en cours.
  pause(){ if(!this.dispo || !this.file.length) return; this.enPause=true; clearTimeout(this.garde); this.courant=null; speechSynthesis.cancel(); },
  reprendre(){ if(!this.enPause) return; this.enPause=false; this.suivant(); },
  stop(){ this.jeton++; clearTimeout(this.garde); this.file=[]; this.fin=null; this.enPause=false; this.courant=null; if(this.dispo) speechSynthesis.cancel(); },
  repeter(){ if(this.dernier) this.lire(this.dernier); }
};
if(P.voix.dispo) speechSynthesis.getVoices();

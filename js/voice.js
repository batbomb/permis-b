'use strict';
P.voix = {
  dispo: 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
  dernier:'', jeton:0,
  liste(){ return this.dispo ? speechSynthesis.getVoices().filter(v=>v.lang.toLowerCase().startsWith('fr')) : []; },
  lire(texte, fin){
    if(!this.dispo || !P.prefs.voix){ if(fin) fin(false); return; }
    this.stop(); this.dernier=texte; const jeton=this.jeton;
    // Découpage en phrases : certains navigateurs coupent les longs textes.
    const morceaux = texte.match(/[^.!?]+[.!?]*/g) || [texte];
    const v = this.liste().find(x=>x.name===P.prefs.voixNom) || this.liste().find(x=>x.lang==='fr-BE') || this.liste()[0];
    let fini=false; const terminer=ok=>{ if(!fini && jeton===this.jeton){ fini=true; if(fin) fin(ok); } };
    morceaux.forEach((m,i)=>{ const u=new SpeechSynthesisUtterance(m.trim()); u.lang='fr-BE'; if(v) u.voice=v; u.rate=P.prefs.vitesse;
      if(i===morceaux.length-1){ u.onend=()=>terminer(true); } u.onerror=()=>terminer(false); speechSynthesis.speak(u); });
  },
  pause(){ if(this.dispo) speechSynthesis.pause(); },
  reprendre(){ if(this.dispo) speechSynthesis.resume(); },
  stop(){ this.jeton++; if(this.dispo){ speechSynthesis.cancel(); speechSynthesis.resume(); } },
  repeter(){ if(this.dernier) this.lire(this.dernier); }
};

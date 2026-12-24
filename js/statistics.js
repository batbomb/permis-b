'use strict';
P.stats = {
  get(){ return P.store.lire('stats', {q:{}, examens:[], favoris:[]}); },
  set(s){ P.store.ecrire('stats', s); },
  repondre(id, juste){ const s=this.get(); const e=s.q[id]||{n:0,ok:0}; e.n++; if(juste)e.ok++; e.dernier=juste; e.t=Date.now();
    // Répétition espacée : la question revient après 1, 2, 4, 8, 16 puis 30 jours.
    e.b=juste?Math.min((e.b||0)+1,5):0; const du=new Date(); du.setHours(0,0,0,0); du.setDate(du.getDate()+[1,2,4,8,16,30][e.b]); e.du=du.getTime();
    s.jours=s.jours||[]; if(!s.jours.includes(P.jour())) s.jours=[...s.jours,P.jour()].slice(-400);
    s.q[id]=e; this.set(s); },
  favori(id){ const s=this.get(); const i=s.favoris.indexOf(id); i<0?s.favoris.push(id):s.favoris.splice(i,1); this.set(s); return i<0; },
  estFavori(id){ return this.get().favoris.includes(id); },
  examen(r){ const s=this.get(); s.examens.unshift(r); s.examens=s.examens.slice(0,50); this.set(s); },
  categorie(cat){ const s=this.get(); const qs=P.data.questions.filter(q=>q.cat===cat); let vues=0, justes=0;
    qs.forEach(q=>{ const e=s.q[q.id]; if(e){ vues++; if(e.dernier) justes++; } });
    return {total:qs.length, vues, justes, pct: vues?Math.round(justes*100/vues):0, maitrisee: vues>=Math.ceil(qs.length*0.8) && justes>=vues*0.85}; },
  global(){ const s=this.get(); const v=Object.values(s.q); const n=v.reduce((a,e)=>a+e.n,0), ok=v.reduce((a,e)=>a+e.ok,0);
    return {reponses:n, distinctes:v.length, pct:n?Math.round(ok*100/n):0, examens:s.examens.length, meilleur:s.examens.length?Math.max(...s.examens.map(e=>e.score)):null}; },
  erreurs(){ const s=this.get(); return Object.entries(s.q).filter(([,e])=>!e.dernier).sort((a,b)=>b[1].t-a[1].t).map(([id])=>P.data.parId[id]).filter(Boolean); }
};

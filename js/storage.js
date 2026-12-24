'use strict';
const P = {};
const L = (fr, nl) => P.prefs.langue==='nl' ? nl : fr;
P.DEFAUTS = { mode:'standard', taille:100, police:'atkinson', contraste:false, theme:'auto', couleur:'vert', voix:true, auto:false, vitesse:1, voixNom:'', animations:true, espLettres:false, espLignes:false, raccourcis:true, sansChrono:false, langue:(navigator.language||'').startsWith('nl')?'nl':'fr' };
P.store = {
  memoire:{},
  lire(k, d){ try{ const v = localStorage.getItem('permisb.'+k); return v ? JSON.parse(v) : (this.memoire[k] ?? d); }catch(e){ return this.memoire[k] ?? d; } },
  ecrire(k, v){ this.memoire[k]=v; try{ localStorage.setItem('permisb.'+k, JSON.stringify(v)); }catch(e){} },
  effacer(){ this.memoire={}; try{ Object.keys(localStorage).filter(k=>k.startsWith('permisb.')).forEach(k=>localStorage.removeItem(k)); }catch(e){} }
};
P.prefs = Object.assign({}, P.DEFAUTS, P.store.lire('prefs', {}));
P.savePrefs = () => P.store.ecrire('prefs', P.prefs);

'use strict';
P.data = {};
P.charger = async function(){
  const lire = async n => { const r = await fetch('data/'+n+'.json'); if(!r.ok) throw new Error(n); return r.json(); };
  const [q,s,c,i] = await Promise.all(['questions','signs','categories','illustrations'].map(lire));
  Object.assign(P.data, {questions:q, groupes:s.groupes, panneaux:s.panneaux, categories:c, illustrations:i});
  P.data.parId = Object.fromEntries(q.map(x=>[x.id,x]));
  P.data.panneau = Object.fromEntries(s.panneaux.map(x=>[x.id,x]));
};
P.melanger = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
P.esc = t => String(t).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
P.categorie = id => P.data.categories[id-1].nom;
P.ordre = q => P.melanger(q.reponses.map((_,i)=>i));
P.media = function(q){
  let src, desc, titre;
  if(q.panneau){ const s=P.data.panneau[q.panneau]; src=s.image; titre='Panneau à identifier'; desc=s.visuel; }
  else if(q.illustration){ const il=P.data.illustrations[q.illustration]; src=il.src; titre=il.titre; desc=il.desc; }
  else return '';
  return `<figure class="media ${q.panneau?'panneau':''}"><button type="button" class="zoom" data-zoom="${src}" data-desc="${P.esc(desc)}" aria-label="Agrandir l'image. ${P.esc(titre)} : ${P.esc(desc)}"><img src="${src}" alt=""><span aria-hidden="true">Agrandir</span></button><details ${P.prefs.mode==='aveugle'?'open':''}><summary>Description de l'image</summary><p>${P.esc(desc)}</p></details></figure>`;
};
P.texteQuestion = function(q, ordre){
  let d=''; if(q.panneau && P.prefs.mode==='aveugle') d='Image : '+P.data.panneau[q.panneau].visuel+'. '; else if(q.illustration && P.prefs.mode==='aveugle') d='Illustration : '+P.data.illustrations[q.illustration].desc+' ';
  return q.enonce+' '+d+ordre.map((r,i)=>`Réponse ${i+1} : ${q.reponses[r]}.`).join(' ');
};
P.barreVoix = () => !P.prefs.voix ? '' : P.voix.dispo ? `<div class="voix" role="group" aria-label="Lecture vocale"><button data-v="lire">🔊 Lire</button><button data-v="pause">Pause</button><button data-v="reprendre">Reprendre</button><button data-v="repeter">Répéter</button><button data-v="stop">Arrêter</button></div>` : '<p class="note">La lecture vocale n\'est pas disponible dans ce navigateur.</p>';
P.correction = q => `<div class="explication"><p>${P.esc(q.explication)}</p><p class="ref">Référence : ${P.esc(q.reference)} · <a href="${q.source}" target="_blank" rel="noopener">source à consulter</a> · rédigé le ${q.verifie}${q.grave?' · <strong>faute grave à l\'examen</strong>':''}</p></div>`;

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
P.icone = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${({
 son:'<path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>', pause:'<path d="M9 6v12M15 6v12"/>', reprendre:'<path d="M8 5l11 7-11 7z"/>',
 repeter:'<path d="M5 12a7 7 0 107-7H8M11 2L8 5l3 3"/>', stop:'<rect x="7" y="7" width="10" height="10" rx="1.5"/>',
 etoile:'<path d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7z"/>', melanger:'<path d="M3 7h4l10 10h4M3 17h4L17 7h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
 examen:'<path d="M7 4h10v17H7zM9.5 4V3h5v1M9.5 11l2 2 3.5-4M10 17h4"/>', panneau:'<path d="M12 3l10 17H2zM12 9v5M12 17v.5"/>',
 liste:'<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.5M3.5 12h.5M3.5 18h.5"/>', acces:'<circle cx="12" cy="4.5" r="1.8"/><path d="M4 9l8 1.5L20 9M12 10.5V15l-4 6M12 15l4 6"/>'
 })[n]}</svg>`;
P.barreVoix = () => !P.prefs.voix ? '' : P.voix.dispo ? `<div class="voix" role="group" aria-label="Lecture vocale"><button data-v="lire">${P.icone('son')} Écouter</button>${[['pause','Pause'],['reprendre','Reprendre'],['repeter','Répéter'],['stop','Arrêter']].map(([v,n])=>`<button data-v="${v}">${P.icone(v)}<span>${n}</span></button>`).join('')}</div>` : '<p class="note">La lecture vocale n\'est pas disponible dans ce navigateur.</p>';
P.correction = q => `<div class="explication"><p>${P.esc(q.explication)}</p><p class="ref">Référence : ${P.esc(q.reference)} · <a href="${q.source}" target="_blank" rel="noopener">source à consulter</a> · rédigé le ${q.verifie}${q.grave?' · <strong>faute grave à l\'examen</strong>':''}</p></div>`;

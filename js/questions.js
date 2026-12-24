'use strict';
P.data = {};
const VERSION = document.currentScript ? new URL(document.currentScript.src).search : '';
P.charger = async function(){
  const lire = async n => { const r = await fetch('data/'+L('','nl/')+n+'.json'+VERSION); if(!r.ok) throw new Error(n); return r.json(); };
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
  if(q.panneau){ const s=P.data.panneau[q.panneau]; src=s.image; titre=L('Panneau à identifier','Te herkennen bord'); desc=s.visuel; }
  else if(q.illustration){ const il=P.data.illustrations[q.illustration]; src=il.src; titre=il.titre; desc=il.desc; }
  else return '';
  return `<figure class="media ${q.panneau?'panneau':''}"><button type="button" class="zoom" data-zoom="${src}" data-desc="${P.esc(desc)}" aria-label="${L('Agrandir l\'image','Afbeelding vergroten')}. ${P.esc(titre)} : ${P.esc(desc)}"><img src="${src}" alt=""><span aria-hidden="true">${L('Agrandir','Vergroten')}</span></button><details ${P.prefs.mode==='aveugle'?'open':''}><summary>${L('Description de l\'image','Beschrijving van de afbeelding')}</summary><p>${P.esc(desc)}</p></details></figure>`;
};
P.texteQuestion = function(q, ordre){
  let d=''; if(q.panneau && P.prefs.mode==='aveugle') d=L('Image : ','Afbeelding: ')+P.data.panneau[q.panneau].visuel+'. '; else if(q.illustration && P.prefs.mode==='aveugle') d=L('Illustration : ','Illustratie: ')+P.data.illustrations[q.illustration].desc+' ';
  return q.enonce+' '+d+ordre.map((r,i)=>`${L('Réponse','Antwoord')} ${i+1} : ${q.reponses[r]}.`).join(' ');
};
P.icone = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${({
 son:'<path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>', pause:'<path d="M9 6v12M15 6v12"/>', reprendre:'<path d="M8 5l11 7-11 7z"/>',
 repeter:'<path d="M5 12a7 7 0 107-7H8M11 2L8 5l3 3"/>', stop:'<rect x="7" y="7" width="10" height="10" rx="1.5"/>',
 etoile:'<path d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7z"/>', melanger:'<path d="M3 7h4l10 10h4M3 17h4L17 7h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
 examen:'<path d="M7 4h10v17H7zM9.5 4V3h5v1M9.5 11l2 2 3.5-4M10 17h4"/>', panneau:'<path d="M12 3l10 17H2zM12 9v5M12 17v.5"/>',
 soleil:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', lune:'<path d="M20 14.5A8.5 8.5 0 019.500 4a8.500 8.500 0 1010.500 10.500z"/>',
 maison:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', livre:'<path d="M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v13"/>', profil:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 5-6 8-6s7 1 8 6"/>',
 coeur:'<path d="M12 20s-8-5-8-11a4.500 4.500 0 018-2.800A4.500 4.500 0 0120 9c0 6-8 11-8 11z"/>', graphe:'<path d="M5 20V11M12 20V4M19 20v-6"/>', coupe:'<path d="M8 4h8v6a4 4 0 01-8 0zM8 6H4c0 3 2 4 4 4M16 6h4c0 3-2 4-4 4M12 14v4M8 20h8"/>', disque:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', lien:'<path d="M12 15V4M8 8l4-4 4 4M6 12H5v8h14v-8h-1"/>', cible:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
 liste:'<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.5M3.5 12h.5M3.5 18h.5"/>', acces:'<circle cx="12" cy="4.5" r="1.8"/><path d="M4 9l8 1.5L20 9M12 10.5V15l-4 6M12 15l4 6"/>'
 })[n]}</svg>`;
P.barreVoix = () => !P.prefs.voix ? '' : P.voix.dispo ? `<div class="voix" role="group" aria-label="${L('Lecture vocale','Voorlezen')}"><button data-v="lire">${P.icone('son')} ${L('Écouter','Luisteren')}</button>${[['pause',L('Pause','Pauze')],['reprendre',L('Reprendre','Verder')],['repeter',L('Répéter','Herhaal')],['stop',L('Arrêter','Stop')]].map(([v,n])=>`<button data-v="${v}">${P.icone(v)}<span>${n}</span></button>`).join('')}</div>` : L('<p class="note">La lecture vocale n\'est pas disponible dans ce navigateur.</p>','<p class="note">Voorlezen is niet beschikbaar in deze browser.</p>');
P.correction = q => `<div class="explication"><p>${P.esc(q.explication)}</p><p class="ref">${L('Référence','Verwijzing')} : ${P.esc(q.reference)} · <a href="${q.source}" target="_blank" rel="noopener">${L('source à consulter','bron raadplegen')}</a> · ${L('rédigé le','opgesteld op')} ${q.verifie}${q.grave?L(' · <strong>faute grave à l\'examen</strong>',' · <strong>zware fout op het examen</strong>'):''}</p><button type="button" class="signaler" data-signal="${q.id}">${L('Signaler une erreur','Fout melden')}</button></div>`;

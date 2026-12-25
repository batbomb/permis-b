"""Test de bout en bout : sert le site sous un sous-dossier (comme GitHub Pages) et le parcourt."""
import pathlib,subprocess,time,shutil,tempfile,json
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent
d=pathlib.Path(tempfile.mkdtemp()); shutil.copytree(R,d/'permis-b',ignore=shutil.ignore_patterns('.git'))
srv=subprocess.Popen(['python3','-m','http.server','8765','-d',str(d)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
U='http://localhost:8765/permis-b/'; ok=[];ko=[]
def t(nom,c): (ok if c else ko).append(nom)
try:
 with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':390,'height':844})
    c.add_init_script("""window.__dit=[];const s={speaking:false,paused:false,getVoices:()=>[{name:'Test',lang:'fr-BE'}],speak(u){__dit.push(u.text);setTimeout(()=>u.onend&&u.onend(),20)},cancel(){},pause(){this.paused=true},resume(){this.paused=false}};Object.defineProperty(window,'speechSynthesis',{value:s});window.SpeechSynthesisUtterance=function(t){this.text=t};""")
    g=c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:errs.append(m.text) if m.type=='error' else None); g.on('dialog',lambda x:x.accept())
    def go(h):
        same=g.url==U+'#/'+h; g.goto(U+'#/'+h); g.wait_for_selector('main h1')
        if same: g.evaluate('P.router()')
        g.wait_for_timeout(100)
    def large(nom): t('pas de débordement horizontal '+nom, g.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
    for h in ['accueil','apprendre','questions','panneaux','panneau/B5','examens','resultats','favoris','accessibilite','parametres','serie/cat/13','serie/tout','serie/progressif','serie/erreurs']:
        go(h); large(h)
    # toutes les images et les données
    bad=g.evaluate("""async()=>{const f=[...P.data.panneaux.map(x=>x.image),...Object.values(P.data.illustrations).map(x=>x.src)];const r=[];for(const s of f){const i=new Image();i.src=s;try{await i.decode()}catch(e){r.push(s)}}return r}""")
    t('toutes les images se chargent',not bad)
    # apprentissage, favori, sauvegarde
    go('serie/cat/1'); t('suivant caché avant réponse',not g.is_visible('#suivant')); g.click('#fav'); g.click('.rep >> nth=0'); t('correction affichée',g.is_visible('.explication')); g.click('#suivant'); t('question suivante','2 / ' in g.inner_text('.pastille'))
    g.reload(); g.wait_for_selector('main h1'); s=g.evaluate('P.stats.get()'); t('statistiques sauvegardées',len(s['q'])==1 and len(s['favoris'])==1)
    go('serie/cat/2'); g.keyboard.press('1'); t('raccourci 1',g.is_visible('.explication')); g.keyboard.press('n'); t('raccourci n','2 / ' in g.inner_text('.pastille'))
    g.click('[data-v=lire]'); g.wait_for_timeout(600); t('lecture vocale appelée',g.evaluate('__dit.length>0')); t('toutes les phrases lues',g.evaluate('__dit.length>=4')); g.click('[data-v=lire]'); g.click('[data-v=pause]'); n0=g.evaluate('__dit.length'); g.wait_for_timeout(300); t('pause',g.evaluate('__dit.length')==n0); g.click('[data-v=reprendre]'); g.wait_for_timeout(600); t('reprise',g.evaluate('__dit.length')>n0)
    go('questions'); g.fill('#rech','autoroute'); t('recherche','question(s)' in g.inner_text('#compte'))
    go('panneaux'); g.fill('#rech','stop'); t('recherche panneau',g.locator('.panneaux a').count()>=1)
    go('panneau/C43'); g.click('.zoom'); t('image agrandie',g.is_visible('#loupe')); g.keyboard.press('Escape')
    # barème
    n=g.evaluate("""()=>{const q=Array.from({length:50},(_,i)=>({correcte:0,grave:i<5}));const f=i=>P.examen.noter(q,q.map((_,k)=>i.includes(k)?1:0));return [f([]).score,f([0]).score,f([0,10,11,12,13]).reussi,f([0,10,11,12,13,14]).reussi,f([0,1]).reussi,P.examen.noter(q,[]).score,f([10,11,12,13,14,15,16,17,18]).score]}""")
    t('barème',n==[50,45,True,False,False,0,41])
    comp=g.evaluate("""()=>{const a=P.examen.composer(),b=P.examen.composer();return [a.length,new Set(a.map(q=>q.id)).size,a.filter(q=>q.type==='panneau').length,a.map(q=>q.id).join()!==b.map(q=>q.id).join()]}""")
    t('composition et tirage différent',comp==[50,50,10,True])
    # examen complet : réponses correctes
    go('examens'); g.click('#go')
    for i in range(50):
        r=g.evaluate('P.examen.e.qs[P.examen.e.i].correcte'); g.click(f'.rep[data-r="{r}"]')
        if i==0: t('pas de correction pendant l\'examen',g.locator('.explication').count()==0)
        g.click('#valider')
    t('examen sans faute = 50','50 / 50' in g.inner_text('main'))
    # chronomètre
    go('examens'); g.click('#go'); g.click('#pret'); g.wait_for_timeout(1200); t('chrono décompte',any(x in g.inner_text('#chrono') for x in ['14 s','13 s']))
    g.wait_for_timeout(14500); t('passage automatique après 15 s','Question 2 / 50' in g.inner_text('main'))
    go('accueil'); t('examen arrêté en quittant',g.evaluate('P.examen.e===null'))
    # modes, taille, thème
    for m in ['aveugle','malvoyant','dyslexie','simplifie','standard']:
        go('accessibilite'); g.click(f'[data-mode={m}]'); t('mode '+m,g.evaluate('document.documentElement.dataset.mode')==m); go('serie/cat/11'); large(m)
    go('parametres'); g.fill('input[data-p=taille]','200'); g.select_option('select[data-p=theme]','sombre')
    for h in ['accueil','serie/cat/13','panneaux','parametres','accessibilite','resultats']: go(h); large('200% '+h)
    g.reload(); g.wait_for_selector('main h1'); t('préférences sauvegardées',g.evaluate('P.prefs.taille==200&&P.prefs.theme=="sombre"'))
    # liens internes
    go('accueil'); g.keyboard.press('Tab'); t('navigation clavier',g.evaluate('document.activeElement!==document.body'))
    go('merci'); t('page remerciement',g.locator('a[href="https://forms.gle/t68R6fGukWY1ep9J6"][target=_blank]').count()==1); large('merci')
    th=g.evaluate('document.documentElement.dataset.theme'); g.click('#theme'); t('bouton thème',g.evaluate('document.documentElement.dataset.theme')!=th)
    g.click('#langue'); g.wait_for_function("document.documentElement.lang=='nl-BE'"); g.wait_for_timeout(300); t('néerlandais',"Adil bedanken" in g.inner_text('main'))
    for h in ['accueil','serie/cat/13','panneaux','examens','parametres','accessibilite','resultats']: go(h); large('NL '+h)
    t('données néerlandaises',g.evaluate("P.data.questions.length===473&&P.data.categories[0].nom==='Gevaarsborden'"))
    g.reload(); g.wait_for_selector('main h1'); t('langue sauvegardée',g.evaluate("P.prefs.langue==='nl'"))
    g.click('#langue'); g.wait_for_function("document.documentElement.lang=='fr-BE'")
    g.evaluate('P.store.effacer()'); go('accueil'); t('bloc du jour',g.locator('.jour a[href="#/serie/jour"]').count()==1)
    go('serie/jour'); t('séance de 10','1 / 10' in g.inner_text('.pastille'))
    g.click('.rep >> nth=0'); g.click('[data-signal]'); t('signalement','Permis Go Q' in g.inner_text('.signalement') or 'Permis Go S' in g.inner_text('.signalement'))
    t('répétition espacée',g.evaluate("Object.values(P.stats.get().q).every(e=>e.du>Date.now()) && P.seance.serie()===1 && P.seance.dues().length===0"))
    t('erreur qui revient',g.evaluate("(()=>{const s=P.stats.get(); Object.values(s.q)[0].du=0; P.stats.set(s); return P.seance.composer()[0].id===Object.keys(s.q)[0]})()"))
    go('pret'); g.click('[data-m="1"]'); g.click('[data-d] >> nth=14'); t('compte à rebours','Examen dans' in g.inner_text('#rebours')); t('date choisie',g.locator('[data-d][aria-pressed=true]').count()==1); g.click('.cal-effacer'); t('date effacée',g.inner_text('#rebours')=='' and g.locator('.cal-effacer').count()==0); g.click('[data-d]:not([disabled]) >> nth=20'); t('critères',g.locator('.criteres li').count()==3); large('pret')
    go('cours'); t('38 fiches',g.locator('.categories a').count()==38)
    go('cours/1'); t('fiche panneaux',g.locator('.mini img').count()>0); large('cours/1')
    go('cours/9'); t('fiche à retenir',g.locator('.retenir li').count()>5); large('cours/9')
    go('partager'); t('qr',g.evaluate("document.querySelector('.qr').decode().then(()=>true)")); large('partager')
    g.evaluate('P.store.effacer()')
    for h,k in [('jeu','panneaux'),('defi','defi')]:
        go(h); g.click('#jouer'); t(h+' 4 ou 3 choix',g.locator('.rep').count()>=2); large(h)
        for i in range(12):
            if g.locator('#jouer,#encore').count(): break
            g.click('.rep >> nth=0'); g.click('#apres')
        for i in range(60):
            if g.locator('#encore').count(): break
            g.click('.rep >> nth=0'); g.click('#apres')
        t(h+' se termine',g.locator('#encore').count()==1)
    go('badges'); t('badges',g.locator('.badges li').count()==7 and g.locator('.badges .obtenu').count()>=1); large('badges')
    go('sauvegarde'); large('sauvegarde')
    t('sauvegarde restaurée',g.evaluate("(()=>{const x=P.exporter(), n=Object.keys(P.stats.get().q).length; P.store.effacer(); P.importer(x); return n>0 && Object.keys(P.stats.get().q).length===n})()"))
    t('fichier étranger refusé',g.evaluate("(()=>{try{P.importer('{}');return false}catch(e){return true}})()"))
    for h,o in [('accueil','accueil'),('apprendre','apprendre'),('examens','examens'),('profil','profil'),('badges','profil'),('panneaux','apprendre')]:
        go(h); t('onglet '+h,g.get_attribute('.onglets a[aria-current]','href')=='#/'+o)
    go('profil'); t('profil complet',g.locator('.lignes a').count()==10); large('profil')
    t('4 onglets sans menu',g.locator('.onglets a').count()==4 and g.locator('#burger').count()==0)
    go('apprendre'); t('6 thèmes',g.locator('.theme-cat').count()==6)
    ids=g.evaluate("[...document.querySelectorAll('.theme-cat a')].map(a=>+a.getAttribute('href').split('/').pop()).sort((a,b)=>a-b)"); t('38 catégories rangées une fois',ids==list(range(1,39)))
    g.click('.theme-cat >> nth=1 >> summary'); g.click('.theme-cat >> nth=1 >> a >> nth=0'); g.wait_for_selector('#arriere:not([hidden])'); g.click('#arriere'); g.wait_for_timeout(300); t('retour garde le thème ouvert',g.locator('.theme-cat >> nth=1').get_attribute('open') is not None)
    go('accueil'); t('pas de retour à la racine',g.is_hidden('#arriere'))
    g.evaluate('P.store.effacer()')
    for w,h in [(820,1100),(1366,768)]:
        g.set_viewport_size({'width':w,'height':h})
        for x in ['accueil','apprendre','serie/cat/9','panneaux','profil','examens','parametres','badges']: go(x); large(f'{w} {x}')
        bx=g.locator('.onglets').bounding_box(); t(f'{w} menu sur le côté',bx['x']==0 and bx['height']>=h-1 and bx['width']<=240)
        go('serie/cat/9'); g.click('.rep >> nth=0'); g.click('#suivant'); t(f'{w} question suivante','2 / ' in g.inner_text('.pastille'))
    g.set_viewport_size({'width':390,'height':780}); go('accueil'); bx=g.locator('.onglets').bounding_box(); t('téléphone : menu en bas',bx['y']>600)
    g.evaluate("P.prefs.animations=true; P.fete()"); t('confettis',g.locator('.confetti').count()==70)
    g.evaluate("document.querySelectorAll('.confetti').forEach(x=>x.remove()); P.prefs.animations=false; P.fete()"); t('animations coupées',g.locator('.confetti').count()==0)
    go('accueil'); t('scène animée et icônes',g.locator('.scene').count()==1 and g.locator('.lignes .puce').count()==2)
    g.evaluate("P.prefs.animations=true"); go('accueil'); g.locator('.hero .grand').dispatch_event('pointerdown'); t('onde au clic',g.locator('.onde').count()==1)
    go('serie/une/'+g.evaluate("P.data.questions.find(q=>q.illustration).id")); g.click('.zoom'); g.evaluate("location.hash='#/accueil'"); g.wait_for_timeout(300); t('loupe fermée au retour',not g.evaluate("document.getElementById('loupe').open"))
    # hors connexion
    g.evaluate('navigator.serviceWorker.ready.then(()=>1)'); g.wait_for_timeout(2500)
    c.set_offline(True); srv.terminate(); g.reload(); g.wait_for_selector('main h1'); go('panneaux'); g.wait_for_timeout(1500)
    t('hors connexion',g.locator('.panneaux a').count()>200)
    t('image hors connexion',g.evaluate("async()=>{const i=new Image();i.src='assets/signs/F99c.svg';try{await i.decode();return true}catch(e){return false}}"))
    t('aucune erreur JavaScript',not errs); 
    if errs: print(errs[:5])
    # captures
    b.close()
finally: srv.terminate(); shutil.rmtree(d)
print(len(ok),'réussis'); print('ÉCHECS :',ko)
raise SystemExit(bool(ko))

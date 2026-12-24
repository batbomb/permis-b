"""Contrôle des zones cliquables : taille, recouvrement, débordement, erreurs, sur 4 écrans."""
import subprocess,time,shutil,tempfile,os,collections
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); d=tempfile.mkdtemp(); shutil.copytree(R,d+'/permis-b',ignore=shutil.ignore_patterns('.git'))
srv=subprocess.Popen(['python3','-m','http.server','8796','-d',d],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
U='http://localhost:8796/permis-b/'
PAGES=['accueil','apprendre','examens','profil','panneaux','panneau/C43','questions','serie/cat/9','serie/jour','cours/9','cours/1','pret','jeu','defi','badges','sauvegarde','partager','merci','resultats','favoris','parametres','accessibilite']
JS='''()=>{const pb=[];
 document.querySelectorAll('details').forEach(x=>x.open=true);
 const nom=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.split(' ')[0]:'')+' « '+(e.textContent||e.getAttribute('aria-label')||e.type||'').trim().slice(0,30)+' »';
 for(const e of document.querySelectorAll('button,a[href],summary,select,input')){
  if(!e.offsetParent && getComputedStyle(e).position!=='fixed') continue;
  if(e.closest('dialog,.evitement,.sr') || e.classList.contains('evitement')) continue;
  if(e.tagName==='A' && getComputedStyle(e).display==='inline') continue;   // lien dans une phrase
  e.scrollIntoView({block:'center',inline:'center'});
  const r=(e.type==='checkbox'&&e.labels[0]?e.labels[0]:e).getBoundingClientRect(); if(!r.width) continue;
  if(r.width<43.5||r.height<43.5) pb.push('petit '+Math.round(r.width)+'x'+Math.round(r.height)+' '+nom(e));
  for(const [x,y] of [[.5,.5],[.12,.2],[.88,.2],[.12,.8],[.88,.8]]){
   const h=document.elementFromPoint(r.left+r.width*x, r.top+r.height*y);
   if(h && h!==e && !e.contains(h) && !(e.labels&&[...e.labels].some(l=>l.contains(h)))){ pb.push('recouvert par '+nom(h)+' : '+nom(e)); break; }
  }
 }
 if(document.documentElement.scrollWidth>innerWidth+1) pb.push('débordement horizontal');
 return pb;}'''
total=collections.OrderedDict(); erreurs=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in [(360,700),(390,780),(820,1100),(1366,768),(1920,1080)]:
        for langue in ['fr','nl']:
            c=b.new_context(viewport={'width':w,'height':h},service_workers='block',reduced_motion='reduce'); g=c.new_page()
            g.on('pageerror',lambda e:erreurs.append(str(e))); g.on('console',lambda m: m.type=='error' and erreurs.append(m.text))
            g.goto(U); g.wait_for_selector('.lignes'); g.evaluate(f"P.prefs.langue='{langue}'; P.savePrefs()"); g.reload(); g.wait_for_selector('.lignes')
            for x in PAGES:
                g.goto(U+'#/'+x); g.wait_for_timeout(120)
                for pb in g.evaluate(JS): total.setdefault(pb,f'{w} {langue} {x}')
                if g.locator('#jouer').count(): g.click('#jouer'); [total.setdefault(pb,f'{w} {langue} {x} en jeu') for pb in g.evaluate(JS)]
                if g.locator('.rep').count():
                    g.locator('.rep').first.click(); [total.setdefault(pb,f'{w} {langue} {x} répondu') for pb in g.evaluate(JS)]
            g.goto(U+'#/examens'); g.click('#go'); [total.setdefault(pb,f'{w} {langue} examen') for pb in g.evaluate(JS)]
            c.close()
    b.close()
srv.kill(); shutil.rmtree(d)
for k,v in total.items(): print(v,'|',k)
print(len(total),'problèmes ;',len(erreurs),'erreurs',erreurs[:5])

"""Génère data/, assets/ et la liste hors connexion. Usage : python3 tools/build.py [dossier_svg_source]"""
import json,re,os,sys,shutil,glob,random,hashlib,difflib
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
sys.path.insert(0,'tools'); import illustrations as ILL
DATE="2026-12-22"
CATS=["Panneaux de danger","Panneaux d'interdiction","Panneaux d'obligation","Panneaux d'indication","Panneaux de priorité","Panneaux de stationnement et d'arrêt","Marquages au sol","Feux de circulation","Règles de priorité","Carrefours","Ronds-points","Limitations de vitesse","Dépassements","Changements de direction","Autoroutes","Routes ordinaires","Distances de sécurité","Arrêt et stationnement","Passages pour piétons","Cyclistes","Motocyclistes","Transports en commun","Piétons et usagers vulnérables","Véhicules prioritaires","Alcool au volant","Drogues et médicaments","Fatigue et distractions","Conditions météorologiques","Équipements de sécurité","Documents obligatoires","Infractions et sanctions","Accidents et premiers secours","Tunnels","Passages à niveau","Enfants","Conduite défensive","Particularités belges","Règles spécifiques en Flandre"]
SRC={"loi":"https://www.wegcode.be/","code":"https://www.wegcode.be/","secu":"https://mobilit.belgium.be/fr/route","vl":"https://www.vlaanderen.be/"}
os.makedirs('assets/signs',exist_ok=True); os.makedirs('assets/illustrations',exist_ok=True)
if len(sys.argv)>1:
    for f in glob.glob(sys.argv[1]+'/*.svg'):
        s=open(f).read(); s=re.sub(r'<title[^>]*>.*?</title>','',s,flags=re.S); s=re.sub(r'\s(aria-labelledby|role)="[^"]*"','',s)
        open('assets/signs/'+os.path.basename(f)[3:],'w').write(s)
for k in ILL.I: open(f'assets/illustrations/{k}.svg','w').write(ILL.svg(k))
ill={k:{"titre":v[0],"desc":v[1],"src":f"assets/illustrations/{k}.svg"} for k,v in ILL.I.items()}
qs=[]
def source(ref):
    if ref.startswith(('art','AR','loi')): return SRC['code']
    if ref.startswith(('Vlaam','décret','LEZ')): return SRC['vl']
    return SRC['secu']
n=0
for f in sorted(glob.glob('tools/content/q*.txt')):
    for line in open(f):
        p=line.rstrip('\n').split('|')
        if len(p) not in (9,10): raise SystemExit('ligne invalide: '+line)
        cat,diff,grave,ref,il,q,good,*rest=p; n+=1
        assert il=='-' or il in ILL.I,il
        qs.append({"id":f"Q{n:04d}","cat":int(cat),"enonce":q,"reponses":[good,*rest[:-1]],"correcte":0,"explication":rest[-1],"illustration":None if il=='-' else il,"difficulte":int(diff),"grave":grave=="1","reference":ref,"source":source(ref),"verifie":DATE,"type":"situation"})
vis={}
for part in re.split(r'[;\n]',open('tools/content/visuals.txt').read()):
    if '=' in part: k,v=part.split('=',1); vis[k.strip()]=v.strip()
GCAT={"danger":1,"priority":5,"prohibition":2,"mandatory":3,"parking":6,"info":4,"additional":4}
signs=[];groups=[];g=None
for line in open('tools/content/signs.txt'):
    line=line.rstrip('\n')
    if not line: continue
    if line.startswith('## '):
        k,label,letter,rule,err,ref=line[3:].split('|'); g=k; groups.append({"id":k,"nom":label}); gd=(rule,err,ref); continue
    p=line.split('|'); code,name,mean,ex=p[:4]; err=p[4] if len(p)>4 else gd[1]
    assert os.path.exists(f'assets/signs/{code}.svg'),code
    assert code in vis,'visuel manquant '+code
    shown={"C5___C7":"C5 + C7","C5___C7___C9":"C5 + C7 + C9","C11___C9":"C11 + C9","_":"Fin F99","ZF111_":"ZF111 (fin)"}.get(code,code)
    signs.append({"id":code,"code":shown,"groupe":g,"nom":name,"signification":mean,"exemple":ex,"regle":gd[0],"erreur":err,"visuel":vis[code],"image":f"assets/signs/{code}.svg","reference":gd[2],"verifie":DATE})
missing=sorted({os.path.basename(f)[:-4] for f in glob.glob('assets/signs/*.svg')}-{s['id'] for s in signs})
print('SVG sans fiche (variantes retirées):',missing)
for m in missing: os.remove(f'assets/signs/{m}.svg')
base=lambda t:re.sub(r'\s*\(.*?\)','',t).lower()
for i,s in enumerate(signs):
    r=random.Random(s['id']); pool=[o for o in signs if o['groupe']==s['groupe'] and difflib.SequenceMatcher(None,base(o['nom']),base(s['nom'])).ratio()<0.62]
    r.shuffle(pool); d=[]
    for o in pool:
        if o['nom'] not in d: d.append(o['nom'])
        if len(d)==2: break
    q={"id":f"S{i+1:04d}","cat":GCAT[s['groupe']],"enonce":"Que signifie ce panneau ?","reponses":[s['nom'],*d],"correcte":0,"explication":s['signification']+' '+s['regle'],"illustration":None,"panneau":s['id'],"difficulte":1 if s['groupe'] in('danger','mandatory') else 2,"grave":False,"reference":s['code']+' ; '+s['reference'],"source":SRC['code'],"verifie":DATE,"type":"panneau"}
    qs.append(q); s['question']=q['id']; s['_d']=d
assert len({q['id'] for q in qs})==len(qs)
exec(open('tools/build_nl.py').read())
for s in signs: s.pop('_d')
def dump(n,o): json.dump(o,open(n,'w'),ensure_ascii=False,indent=1)
dump('data/questions.json',qs); dump('data/signs.json',{"groupes":groups,"panneaux":signs}); dump('data/categories.json',[{"id":i+1,"nom":c} for i,c in enumerate(CATS)]); dump('data/illustrations.json',ill)
for i in range(1,39): assert any(q['cat']==i for q in qs),i
files=['./','index.html','manifest.json','css/style.css']+sorted(glob.glob('js/*.js'))+sorted(glob.glob('data/*.json')+glob.glob('data/nl/*.json'))+sorted(f for f in glob.glob('assets/**/*',recursive=True) if os.path.isfile(f))
files=[f for f in files if f!='data/sources-state.json']
# Chaque version a ses propres adresses (?v=…) : un navigateur ne peut pas mélanger anciens et nouveaux fichiers.
page=re.sub(r'\?v=[0-9a-f]{10}','',open('index.html').read())
open('index.html','w').write(page)
h=hashlib.sha1()
for f in files[1:]+['tools/sw.template.js']:
    if os.path.exists(f): h.update(open(f,'rb').read())
v=h.hexdigest()[:10]
open('index.html','w').write(re.sub(r'((?:src|href)="(?:js|css)/[^"?]+)"',lambda m:m[1]+'?v='+v+'"',page))
files=[f+'?v='+v if f.startswith(('js/','css/','data/')) else f for f in files]
if os.path.exists('tools/sw.template.js'):
    open('service-worker.js','w').write(open('tools/sw.template.js').read().replace('__V__',v).replace('__FILES__',json.dumps(files)))
print(len(qs),'questions dont',sum(q['type']=='situation' for q in qs),'de situation;',len(signs),'panneaux;',len(ill),'illustrations;',sum(q['grave'] for q in qs),'graves')

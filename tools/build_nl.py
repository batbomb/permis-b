# Données néerlandaises : mêmes identifiants, mêmes réglages, seuls les textes changent.
import copy
os.makedirs('data/nl',exist_ok=True); os.makedirs('assets/illustrations/nl',exist_ok=True)
N='tools/content/nl/'
nq=copy.deepcopy(qs); i=0
for f in ('q1.txt','q2.txt'):
    fr=open('tools/content/'+f).read().splitlines(); nl=open(N+f).read().splitlines(); assert len(fr)==len(nl),f
    for a,b in zip(fr,nl):
        a,b=a.split('|'),b.split('|'); assert len(a)==len(b) and a[:5]==b[:5],b
        nq[i].update(enonce=b[5],reponses=b[6:-1],explication=b[-1]); i+=1
nsigns=copy.deepcopy(signs); byid={s['id']:s for s in nsigns}; ng=[]; nvis={}
for part in re.split(r'[;\n]',open(N+'visuals.txt').read()):
    if '=' in part: k,v=part.split('=',1); nvis[k.strip()]=v.strip()
for line in open(N+'signs.txt').read().splitlines():
    if not line: continue
    if line.startswith('## '):
        k,label,letter,rule,err,ref=line[3:].split('|'); ng.append({"id":k,"nom":label}); gd=(rule,err,ref); continue
    p=line.split('|'); byid[p[0]].update(nom=p[1],signification=p[2],exemple=p[3],erreur=p[4] if len(p)>4 else gd[1],regle=gd[0],reference=gd[2],visuel=nvis[p[0]])
orig={}
for s in signs: orig.setdefault((s['groupe'],s['nom']),s['id'])
for q in nq:
    if q['type']=='panneau':
        s=byid[q['panneau']]; fs=next(x for x in signs if x['id']==s['id'])
        q.update(enonce='Wat betekent dit verkeersbord?',reponses=[s['nom']]+[byid[orig[(s['groupe'],n)]]['nom'] for n in fs['_d']],explication=s['signification']+' '+s['regle'],reference=fs['code']+' ; '+s['reference'])
    q['source']=q['source'].replace('/fr/','/nl/')
    assert len(set(q['reponses']))==len(q['reponses']),('réponses identiques en néerlandais',q['id'],q['reponses'])
nill={}
for line in open(N+'illustrations.txt').read().splitlines():
    if not line: continue
    k,t,d=line.split('|'); nill[k]={"titre":t,"desc":d,"src":f"assets/illustrations/nl/{k}.svg"}
assert set(nill)==set(ILL.I)
for k in ILL.I:
    s=ILL.svg(k); s=re.sub(r'<title>.*?</title><desc>.*?</desc>',lambda m:f"<title>{nill[k]['titre']}</title><desc>{nill[k]['desc']}</desc>",s,flags=re.S)
    for a,b in [('Vous','U'),('obstacle','hindernis'),('distance ?','afstand ?'),('RUE CYCLABLE','FIETSSTRAAT'),("bande d'arrêt d'urgence",'pechstrook'),('angle mort','dode hoek'),('sirène','sirene'),('au moins 2 secondes','afstand ?')]:
        s=s.replace('>'+a+'<','>'+b+'<')
    open(f'assets/illustrations/nl/{k}.svg','w').write(s)
CATS_NL=["Gevaarsborden","Verbodsborden","Gebodsborden","Aanwijzingsborden","Voorrangsborden","Stilstaan- en parkeerborden","Wegmarkeringen","Verkeerslichten","Voorrangsregels","Kruispunten","Rotondes","Snelheidsbeperkingen","Inhalen","Van richting veranderen","Autosnelwegen","Gewone wegen","Veiligheidsafstanden","Stilstaan en parkeren","Oversteekplaatsen voor voetgangers","Fietsers","Motorrijders","Openbaar vervoer","Voetgangers en kwetsbare weggebruikers","Prioritaire voertuigen","Alcohol achter het stuur","Drugs en geneesmiddelen","Vermoeidheid en afleiding","Weersomstandigheden","Veiligheidsuitrusting","Verplichte documenten","Overtredingen en straffen","Ongevallen en eerste hulp","Tunnels","Overwegen","Kinderen","Defensief rijden","Belgische bijzonderheden","Specifieke regels in Vlaanderen"]
for s in nsigns: s.pop('_d',None)
for n_,o in (('questions',nq),('signs',{"groupes":ng,"panneaux":nsigns}),('categories',[{"id":i+1,"nom":c} for i,c in enumerate(CATS_NL)]),('illustrations',nill)):
    json.dump(o,open(f'data/nl/{n_}.json','w'),ensure_ascii=False,indent=1)

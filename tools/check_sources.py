"""Surveille les pages officielles. Ne modifie JAMAIS le contenu : il signale seulement."""
import json,re,hashlib,urllib.request,pathlib,html
PAGES={"mobilit":"https://mobilit.belgium.be/fr/route/conduire/code-de-la-voie-publique","wegcode":"https://www.wegcode.be/","codex":"https://codex.vlaanderen.be/","vlaanderen":"https://www.vlaanderen.be/rijbewijs"}
etat_f=pathlib.Path('data/sources-state.json')
etat=json.loads(etat_f.read_text()) if etat_f.exists() else {}
changes=[];erreurs=[]
for nom,url in PAGES.items():
    try:
        s=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'permisb-veille'}),timeout=40).read().decode('utf-8','ignore')
    except Exception as e:
        erreurs.append(f"{url} : {e}"); continue
    s=re.sub(r'(?s)<(script|style|nav|footer)[^>]*>.*?</\1>',' ',s)
    s=' '.join(html.unescape(re.sub(r'<[^>]+>',' ',s)).split())
    h=hashlib.sha256(s.encode()).hexdigest()
    if nom in etat and etat[nom]!=h: changes.append((nom,url))
    etat[nom]=h
etat_f.write_text(json.dumps(etat,indent=1))
if changes or erreurs:
    qs=json.load(open('data/questions.json'))
    t="# Contrôle des sources\n\nAucun contenu n'a été modifié. Une personne doit vérifier avant de publier un changement.\n\n"
    for nom,url in changes: t+=f"- Page modifiée : {url} (le changement peut être purement visuel)\n"
    for e in erreurs: t+=f"- Page inaccessible au robot : {e}\n"
    if changes: t+=f"\nQuestions à revoir si la règle a changé : les {sum(q['source'] in ('https://www.wegcode.be/','https://www.vlaanderen.be/') for q in qs)} questions liées à un texte légal ; commencez par les {sum(q['grave'] for q in qs)} marquées « faute grave » (vitesses, feux, priorités, dépassements).\n"
    if changes: pathlib.Path('rapport.md').write_text(t)
    print(t)

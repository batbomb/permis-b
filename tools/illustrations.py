W,H=600,360
BORD="#c3cbd6"; BITUME="#475163"
def tirets(d): return f'<path d="{d}" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="20 18"/>'
def bord_h(y=130,h=100): return f'<rect y="{y-7}" width="600" height="{h+14}" fill="{BORD}"/>'
def asph_h(y=130,h=100): return f'<rect y="{y}" width="600" height="{h}" fill="{BITUME}"/>'+tirets(f"M0 {y+h/2}H600")
def bord_v(x=250,w=100,y=0,h=360): return f'<rect x="{x-7}" y="{y}" width="{w+14}" height="{h}" fill="{BORD}"/>'
def asph_v(x=250,w=100,y=0,h=360): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{BITUME}"/>'+tirets(f"M{x+w/2} {y}v{h}")
def road_h(y=130,h=100): return bord_h(y,h)+asph_h(y,h)
def road_v(x=250,w=100,y=0,h=360): return bord_v(x,w,y,h)+asph_v(x,w,y,h)
def cross(): return bord_h()+bord_v()+asph_h()+asph_v()+f'<rect x="250" y="130" width="100" height="100" fill="{BITUME}"/>'
def car(x,y,c="#1d6fd1",a=0,label=""):
    s=(f'<g transform="translate({x} {y}) rotate({a})">'
       '<rect x="-17" y="-30" width="40" height="68" rx="13" fill="#000" opacity=".22"/>'
       '<g fill="#161b26"><rect x="-23" y="-23" width="7" height="14" rx="3"/><rect x="16" y="-23" width="7" height="14" rx="3"/><rect x="-23" y="11" width="7" height="14" rx="3"/><rect x="16" y="11" width="7" height="14" rx="3"/></g>'
       f'<path d="M-19-20Q-19-35 0-35T19-20V24Q19 33 10 33H-10Q-19 33-19 24Z" fill="{c}"/>'
       '<path d="M-19-20Q-19-35 0-35T19-20V24Q19 33 10 33H-10Q-19 33-19 24Z" fill="url(#vol)" stroke="#fff" stroke-width="2"/>'
       f'<path d="M-19-9l-6 1v5h6ZM19-9l6 1v5h-6Z" fill="{c}" stroke="#fff" stroke-width="1"/>'
       '<path d="M-14-13Q0-21 14-13L11-3H-11Z" fill="#d5ecff"/><path d="M-11 15H11L13 22Q0 26-13 22Z" fill="#b9d9f5"/>'
       '<rect x="-11" y="-2" width="22" height="16" rx="5" fill="#fff" opacity=".14"/>'
       '<g fill="#fff3b0"><rect x="-14" y="-33" width="8" height="4" rx="2"/><rect x="6" y="-33" width="8" height="4" rx="2"/></g>'
       '<g fill="#ff5a4f"><rect x="-15" y="28" width="8" height="4" rx="2"/><rect x="7" y="28" width="8" height="4" rx="2"/></g></g>')
    return s+(txt(x,y+12,label,15,"#fff") if label else "")
def txt(x,y,t,s=18,c="#0b1f3a"):
    halo=' stroke="#fff" stroke-width="4" paint-order="stroke"' if c=="#0b1f3a" else ''
    return f'<text x="{x}" y="{y}" font-family="sans-serif" font-size="{s}" font-weight="700" text-anchor="middle" fill="{c}"{halo}>{t}</text>'
def bike(x,y,a=0): return (f'<g transform="translate({x} {y}) rotate({a})"><ellipse cx="4" cy="4" rx="12" ry="28" fill="#000" opacity=".18"/>'
    '<g fill="#161b26"><rect x="-3.5" y="-28" width="7" height="20" rx="3.5"/><rect x="-3.5" y="8" width="7" height="20" rx="3.5"/></g>'
    '<path d="M0-14V14M-11-13H11" stroke="#cbd5e1" stroke-width="3.5" stroke-linecap="round"/><path d="M-9-11L-7 1M9-11L7 1" stroke="#c76b2b" stroke-width="5" stroke-linecap="round"/>'
    '<ellipse cy="3" rx="11" ry="9" fill="#f6ad55" stroke="#fff" stroke-width="1.500"/><circle cy="-3" r="6.500" fill="#fde68a" stroke="#161b26" stroke-width="1.500"/></g>')
def person(x,y,c="#c53030",s=1): return (f'<g transform="translate({x} {y}) scale({s})"><ellipse cy="26" rx="13" ry="3.500" fill="#000" opacity=".2"/>'
    '<path d="M-4 9L-8 24M4 9L8 24" stroke="#243047" stroke-width="6" stroke-linecap="round"/>'
    f'<path d="M-9-2L-13 9M9-2L13 9" stroke="{c}" stroke-width="5" stroke-linecap="round"/><path d="M-8-4Q0-11 8-4L7 11H-7Z" fill="{c}" stroke="#fff" stroke-width="1.200"/>'
    '<circle cy="-17" r="7.500" fill="#e3ab83"/><path d="M-7.500-18a7.500 7.500 0 0115 0q-7-4-15 0Z" fill="#4a2f21"/></g>')
def arbre(x,y,k=1): return (f'<g transform="translate({x} {y}) scale({k})"><ellipse cx="7" cy="9" rx="24" ry="20" fill="#000" opacity=".13"/><circle r="23" fill="#4f9e63"/><circle cx="-7" cy="-6" r="14" fill="#69b97b"/><circle cx="-10" cy="-10" r="6" fill="#86cd94"/></g>')
def decor(): return arbre(42,46)+arbre(92,30,.6)+arbre(556,42,.85)+arbre(46,322,.8)+arbre(560,318)+arbre(512,338,.55)
def arrow(d): return f'<path d="{d}" fill="none" stroke="#ffd84d" stroke-width="6" marker-end="url(#a)" stroke-dasharray="10 6"/>'
def zebra(x,y=130,h=100): return ''.join(f'<rect x="{x}" y="{y+6+i*19}" width="44" height="11" fill="#fff"/>' for i in range(5))
def light(x,y,on="r"):
    cs={"r":"#ff3b30","o":"#ffb000","g":"#22c55e"}
    return f'<rect x="{x-16}" y="{y-44}" width="32" height="88" rx="8" fill="#111"/>'+''.join(f'<circle cx="{x}" cy="{y-27+i*27}" r="11" fill="{cs[k] if k==on else "#444"}"/>' for i,k in enumerate("rog"))
def yield_sign(x,y): return f'<path d="M{x-18} {y-15}h36L{x} {y+17}Z" fill="#fff" stroke="#d71920" stroke-width="6"/>'
def circ(x,y,t,fill="#fff"): return f'<circle cx="{x}" cy="{y}" r="24" fill="{fill}" stroke="#d71920" stroke-width="7"/>'+txt(x,y+6,t,17)
def rails(): return '<rect x="270" y="0" width="60" height="360" fill="#8b6b4a"/>'+''.join(f'<rect x="270" y="{y}" width="60" height="8" fill="#5b4030"/>' for y in range(4,360,22))+'<path d="M285 0V360M315 0V360" stroke="#d0d5dd" stroke-width="5"/>'
def motorway(): return '<rect y="70" width="600" height="220" fill="#475163"/><path d="M0 140H600M0 210H600" stroke="#fff" stroke-width="3" stroke-dasharray="30 20"/><path d="M0 74H600M0 250H600" stroke="#fff" stroke-width="5"/>'
def rain(): return ''.join(f'<path d="M{x} {y}l-8 20" stroke="#bfe3ff" stroke-width="3"/>' for x in range(20,600,38) for y in range(20,340,62))
def roundabout(): return bord_h()+bord_v()+f'<circle cx="300" cy="180" r="137" fill="{BORD}"/>'+asph_h()+asph_v()+f'<circle cx="300" cy="180" r="130" fill="{BITUME}"/><circle cx="300" cy="180" r="58" fill="{BORD}"/><circle cx="300" cy="180" r="52" fill="#7cc98a"/>'+arbre(300,180,.9)
def phone(x,y): return f'<rect x="{x-30}" y="{y-55}" width="60" height="110" rx="10" fill="#111"/><rect x="{x-24}" y="{y-42}" width="48" height="80" fill="#8ecbff"/>'
def glass(x,y): return f'<path d="M{x-30} {y-50}h60l-8 55q-22 22-44 0Z" fill="#fff" stroke="#111" stroke-width="4"/><path d="M{x-25} {y-20}h50l-4 25q-21 18-42 0Z" fill="#d97706"/><path d="M{x} {y+20}v40M{x-25} {y+60}h50" stroke="#111" stroke-width="5"/>'

I={
"priorite_droite":("Priorité de droite","Vue de dessus d'un carrefour sans signalisation. Votre voiture bleue arrive par le bas. Une voiture rouge arrive par la droite.",cross()+car(325,300,"#1d6fd1",0,"Vous")+car(480,155,"#c53030",-90)+arrow("M325 262V215")+arrow("M440 155H375")),
"rond_point":("Rond-point","Rond-point vu de dessus, à quatre branches. Des signaux cédez-le-passage sont placés aux entrées. Une voiture rouge circule dans l'anneau, votre voiture bleue attend à l'entrée du bas.",roundabout()+car(325,335,"#1d6fd1",0)+car(210,180,"#c53030",180)+yield_sign(380,330)+arrow("M205 215Q225 265 275 275")),
"tourne_gauche":("Tourner à gauche","Carrefour vu de dessus. Votre voiture bleue, en bas, tourne à gauche. Une voiture rouge arrive en face et va tout droit.",cross()+car(322,290,"#1d6fd1",0,"Vous")+car(275,60,"#c53030",180)+arrow("M322 250Q322 155 200 155")+arrow("M275 100V210")),
"cycliste_droite":("Virage à droite et cycliste","Votre voiture bleue se prépare à tourner à droite. Un cycliste roule à votre droite sur une piste cyclable rouge et continue tout droit.",cross()+'<rect x="352" y="230" width="28" height="130" fill="#b4534b"/>'+car(322,300,"#1d6fd1",0,"Vous")+bike(366,315)+arrow("M322 262Q325 205 420 205")+arrow("M366 285V150")),
"passage_pieton":("Passage pour piétons","Route à deux bandes avec un passage pour piétons. Un piéton est au bord du passage. Votre voiture bleue approche par la gauche.",road_h()+zebra(340)+person(362,105)+car(150,205,"#1d6fd1",90)+arrow("M195 205H300")),
"depassement":("Dépassement","Route à double sens. Votre voiture bleue dépasse une voiture orange par la gauche. Une voiture rouge arrive au loin en face.",road_h()+car(200,205,"#dd6b20",90)+car(150,155,"#1d6fd1",90)+car(530,155,"#c53030",-90)+arrow("M190 155H310")),
"depassement_velo":("Dépasser un cycliste","Un cycliste roule à droite de la route. Votre voiture bleue le dépasse en s'écartant ; une double flèche indique la distance latérale.",road_h(110,140)+bike(360,225,90)+car(250,145,"#1d6fd1",90)+'<path d="M360 172V208M350 180l10-10 10 10M350 200l10 10 10-10" stroke="#ffd84d" stroke-width="4" fill="none"/>'+txt(440,196,"distance ?",18,"#fff")),
"croisement":("Croisement avec obstacle","Un véhicule en panne encombre votre bande. Une voiture rouge arrive en face.",road_h()+car(330,205,"#718096",90)+car(100,205,"#1d6fd1",90)+car(520,155,"#c53030",-90)+txt(330,265,"obstacle")),
"ligne_continue":("Ligne blanche continue","Route à double sens séparée par une ligne blanche continue. Votre voiture bleue suit un camion lent.",'<rect y="130" width="600" height="100" fill="#475163"/><path d="M0 180H600" stroke="#fff" stroke-width="5"/>'+car(150,205,"#1d6fd1",90)+'<rect x="300" y="184" width="130" height="42" rx="6" fill="#dd6b20"/>'),
"feu":("Feu tricolore","Un feu tricolore au bord d'un carrefour. La couleur exacte est précisée dans la question.",cross()+light(400,85,"o")+car(325,300,"#1d6fd1")),
"feu_rouge":("Feu rouge","Un feu tricolore allumé au rouge au bord d'un carrefour. Votre voiture approche.",cross()+light(400,85,"r")+car(325,300,"#1d6fd1")),
"autoroute":("Autoroute","Autoroute à trois bandes dans le même sens avec, à droite de la ligne pleine, une bande d'arrêt d'urgence.",motorway()+car(180,105,"#c53030",90)+car(330,175,"#718096",90)+car(120,230,"#1d6fd1",90)+txt(470,275,"bande d'arrêt d'urgence",15,"#0b1f3a")),
"tirette":("Tirette","Deux files lentes. La file de droite se termine à cause d'un chantier ; les véhicules s'intercalent un par un au rétrécissement.",road_h()+'<path d="M420 230L600 182V230Z" fill="#dd6b20"/>'+car(120,205,"#718096",90)+car(230,205,"#1d6fd1",90)+car(175,155,"#c53030",90)+car(320,155,"#718096",90)+arrow("M270 205Q330 190 380 162")),
"stationnement_passage":("Stationnement près d'un passage","Une voiture est à l'arrêt juste avant un passage pour piétons ; une flèche indique la distance entre les deux.",road_h()+zebra(400)+car(300,205,"#1d6fd1",90)+'<path d="M336 260H398" stroke="#0b1f3a" stroke-width="4"/>'+txt(368,285,"? m")),
"arret_bus":("Arrêt de bus","Un panneau d'arrêt de bus au bord de la route, un bus jaune, et une voiture qui cherche à se garer à proximité.",road_h()+'<rect x="250" y="184" width="140" height="42" rx="8" fill="#ecc94b"/><path d="M420 240v60" stroke="#111" stroke-width="5"/><rect x="395" y="265" width="55" height="30" fill="#1d4ed8"/>'+txt(422,286,"BUS",16,"#fff")+car(100,205,"#1d6fd1",90)),
"disque":("Disque de stationnement","Un disque de stationnement bleu avec une flèche sur l'heure d'arrivée.",'<rect x="200" y="50" width="200" height="260" rx="16" fill="#1d4ed8"/>'+txt(300,95,"P",40,"#fff")+'<circle cx="300" cy="210" r="75" fill="#fff"/>'+txt(300,160,"12")+txt(358,216,"3")+txt(300,275,"6")+txt(242,216,"9")+'<path d="M300 210l35-45" stroke="#c53030" stroke-width="7"/>'),
"distance":("Distance de sécurité","Deux voitures se suivent. Une flèche montre l'espace entre elles.",road_h()+car(110,205,"#1d6fd1",90)+car(450,205,"#c53030",90)+'<path d="M155 260H405" stroke="#0b1f3a" stroke-width="4"/>'+txt(280,290,"distance ?")),
"meteo":("Mauvais temps","Route sous la pluie et le brouillard. Deux voitures se suivent.",road_h()+car(130,205,"#1d6fd1",90)+car(440,205,"#c53030",90)+rain()+'<rect x="300" width="300" height="360" fill="#fff" opacity=".45"/>'),
"prioritaire":("Véhicule prioritaire","Une ambulance avec gyrophare bleu arrive derrière votre voiture.",road_h()+car(380,205,"#1d6fd1",90)+'<rect x="80" y="180" width="110" height="50" rx="10" fill="#fff" stroke="#c53030" stroke-width="5"/><circle cx="135" cy="172" r="12" fill="#2563eb"/><path d="M135 195v22M124 206h22" stroke="#c53030" stroke-width="7"/>'+txt(135,150,"sirène")),
"rue_cyclable":("Rue cyclable","Rue au revêtement rouge avec deux cyclistes au milieu et votre voiture derrière eux.",'<rect y="120" width="600" height="120" fill="#a94f46"/>'+bike(360,180,90)+bike(450,180,90)+car(180,180,"#1d6fd1",90)+txt(300,90,"RUE CYCLABLE")),
"passage_niveau":("Passage à niveau","Une voie ferrée traverse la route, avec des barrières rayées et des feux rouges. Votre voiture s'approche.",road_h()+rails()+'<path d="M245 115v55" stroke="#c53030" stroke-width="10" stroke-dasharray="12 8"/><circle cx="240" cy="100" r="13" fill="#ff3b30"/>'+car(120,205,"#1d6fd1",90)),
"alcool":("Alcool et conduite","Un verre et une clé de voiture, symbole du choix entre boire et conduire.",glass(220,160)+'<circle cx="380" cy="160" r="35" fill="none" stroke="#111" stroke-width="12"/><path d="M380 195v100h30M380 265h22" stroke="#111" stroke-width="12" fill="none"/>'),
"telephone":("Téléphone au volant","Un volant et un téléphone tenu à côté.",'<circle cx="230" cy="190" r="110" fill="none" stroke="#111" stroke-width="22"/><path d="M125 190H335M230 190v105" stroke="#111" stroke-width="14"/>'+phone(440,180)),
"fatigue":("Fatigue","Un croissant de lune et des lettres Z évoquent la somnolence.",'<rect width="600" height="360" fill="#14213d"/><circle cx="200" cy="170" r="80" fill="#fde68a"/><circle cx="240" cy="140" r="72" fill="#14213d"/>'+txt(360,200,"Z",50,"#fff")+txt(410,150,"Z",70,"#fff")+txt(475,90,"Z",90,"#fff")),
"ceinture":("Ceinture de sécurité","Une personne assise, ceinture passant de l'épaule à la hanche.",'<rect x="230" y="120" width="140" height="200" rx="40" fill="#1d6fd1"/><circle cx="300" cy="80" r="48" fill="#e0a882"/><path d="M250 135L365 285M235 285H365" stroke="#111" stroke-width="20"/>'),
"triangle":("Panne et triangle","Une voiture en panne sur le bord de la route et un triangle rouge placé à distance derrière elle.",road_h()+car(450,215,"#1d6fd1",90)+'<path d="M80 195l30 50H50Z" fill="#fff" stroke="#d71920" stroke-width="8"/>'+txt(265,285,"distance ?")),
"accident":("Accident","Deux voitures accidentées sur la route et une personne en gilet fluorescent.",road_h()+car(330,200,"#1d6fd1",60)+car(385,170,"#c53030",-30)+person(200,100,"#65a30d",1.6)+txt(480,90,"112",44,"#c53030")),
"tunnel":("Tunnel","L'entrée d'un tunnel avec une voiture qui s'y engage.",'<path d="M90 320V180a210 150 0 01420 0V320Z" fill="#718096"/><path d="M150 320V200a150 115 0 01300 0V320Z" fill="#1a202c"/>'+car(325,270)),
"enfant":("Enfant en voiture","Un enfant assis dans un siège adapté avec harnais.",'<rect x="215" y="70" width="170" height="250" rx="45" fill="#2d3748"/><circle cx="300" cy="140" r="42" fill="#e0a882"/><rect x="255" y="185" width="90" height="100" rx="25" fill="#38a169"/><path d="M270 185l30 60 30-60M300 245v40" stroke="#111" stroke-width="10" fill="none"/>'),
"angle_mort":("Angle mort","Un camion tourne à droite. Une zone colorée à côté de lui montre ce que le chauffeur ne voit pas ; un cycliste s'y trouve.",'<rect y="0" width="600" height="360" fill="#475163"/><path d="M330 120L520 90V330L330 250Z" fill="#f56565" opacity=".55"/><rect x="250" y="80" width="80" height="220" rx="10" fill="#ecc94b"/><rect x="255" y="85" width="70" height="45" fill="#cfe8ff"/>'+bike(420,200)+txt(450,70,"angle mort",20,"#fff")),
}
def svg(k):
    t,d,body=I[k]
    defs=('<marker id="a" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#ffd84d"/></marker>'
          '<linearGradient id="herbe" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3f5e4"/><stop offset="1" stop-color="#c3e6cb"/></linearGradient>'
          '<linearGradient id="vol" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>')
    route=BITUME in body and k not in ('angle_mort','autoroute')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img"><title>{t}</title><desc>{d}</desc><defs>{defs}</defs><rect width="{W}" height="{H}" fill="url(#herbe)"/>{decor() if route else ""}{body}</svg>'

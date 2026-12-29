# Arma data/curso.json con los textos de esta carpeta. Las nekudot vienen de nik.json (servicio gratuito de Dicta) y se pisan con nekudot-corregidas.txt
import json,re,sys
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from nak import parse,charlas
D='/home/claude/jab-mail/tools/curso/'
N=json.load(open('/home/claude/jab-mail/tools/curso/nekudot.json'));C=dict(l.rstrip('\n').split('=',1) for l in open(D+'nekudot-corregidas.txt') if l.strip())
TE={a[0]:a[1:] for a in (l.rstrip('\n').split('|') for l in open(D+'tips-en.txt') if l.strip())}
st=lambda s:re.sub('[\u0591-\u05BD\u05BF-\u05C7]','',s)
mal=[]
def nk(t):
    v=C.get(t) or N[t]; v=v.strip().replace('\u05BD','')
    a,b=st(v).replace('"','״'),t
    if a!=b: mal.append((b,a))
    return v.replace('"','״') if a==b else v.replace('"','״')
O=[]
def par(t,x):
    n=nk(t); return [n,x[1],x[2]]+([t] if st(n)!=t else [])
for f in ('principiante.txt','normal.txt','avanzado.txt','sagrado.txt','nuevas.txt'):
    for u in parse(f):
        o=dict(id=u['id'],n=u['niv'],t=[u['es'],u['en'],u['he']],w=[par(x[0],x) for x in u['w']],s=[par(x[0],x) for x in u['s']],g=u['g'],ge=TE[u['id']],gh=u['gh'])
        if u['d']: o['d']=dict(t=u['d']['t'],l=[par(x[0],x) for x in u['d']['l']],q=u['d']['q'])
        O.append(o)
for u in parse('espanol.txt'): O.append(dict(id=u['id'],n=u['niv'],t=[u['es'],u['en'],u['he']],w=[[x[1],x[0],''] for x in u['w']],s=[[x[1],x[0],''] for x in u['s']],g=[],ge=[],gh=u['gh']))
json.dump(O,open('/home/claude/jab-mail/data/curso.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(O),'unidades',sum(len(u['w']) for u in O),'palabras',sum(len(u['s']) for u in O),'frases',sum(len(u.get('d',{}).get('l',[])) for u in O),'renglones de diálogo')
for u in O:
    if len(set(x[1] for x in u['w']))<12 or len(set(x[0] for x in u['w']))<12: print('repetidas',u['id'])

# Charlas habladas: [hebreo con nekudot, español, inglés, hebreo sin nekudot si se escribe distinto]
def lin(x):
    v=x[0].replace('{','').replace('}','');p=par(v,x)
    return p
fijas=lambda t:[i for i,z in enumerate(t.split()) if '{' in z][0]
CH=[dict(id=c['id'],n=c['n'],u=c['tras'],t=c['t'],p=[dict(a=lin(h['a']),q=h['q'],r=[[lin(a),lin(b)]+([[fijas(a[0]),fijas(a[1])]] if '{' in a[0] else []) for a,b in h['r']],l=1 if any('{' in a[0] for a,_ in h['r']) else 0) for h in c['p']]) for c in charlas()]
for c,o in zip(charlas(),CH):
    for h,k in zip(c['p'],o['p']):
        for (a,_),(b,*_2) in zip(h['r'],k['r']):
            if '{' in a[0]: # palabra libre (un nombre, una ciudad): se corrige sólo lo que viene antes
                n=lambda t:[i for i,z in enumerate(t.split()) if '{' in z][0]
                h2=b[2:]; b[1]=a[1].replace('{','').replace('}',''); b[2]=a[2].replace('{','').replace('}','')
json.dump(CH,open('/home/claude/jab-mail/data/charlas.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(CH),'charlas',sum(len(c['p']) for c in CH),'preguntas',sum(len(h['r']) for c in CH for h in c['p']),'respuestas')
# Números de cada palabra para el oído de la app (tokens de Whisper). Se arma con: python3 voces.py

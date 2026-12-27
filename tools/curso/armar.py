# Arma data/curso.json con los textos de esta carpeta. Las nekudot vienen de nik.json (servicio gratuito de Dicta) y se pisan con nekudot-corregidas.txt
import json,re,sys
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from nak import parse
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
for f in ('principiante.txt','normal.txt','avanzado.txt','sagrado.txt'):
    for u in parse(f):
        o=dict(id=u['id'],n=u['niv'],t=[u['es'],u['en'],u['he']],w=[par(x[0],x) for x in u['w']],s=[par(x[0],x) for x in u['s']],g=u['g'],ge=TE[u['id']],gh=u['gh'])
        if u['d']: o['d']=dict(t=u['d']['t'],l=[par(x[0],x) for x in u['d']['l']],q=u['d']['q'])
        O.append(o)
for u in parse('espanol.txt'): O.append(dict(id=u['id'],n=u['niv'],t=[u['es'],u['en'],u['he']],w=[[x[1],x[0],''] for x in u['w']],s=[[x[1],x[0],''] for x in u['s']],g=[],ge=[],gh=u['gh']))
json.dump(O,open('/home/claude/jab-mail/data/curso.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(O),'unidades',sum(len(u['w']) for u in O),'palabras',sum(len(u['s']) for u in O),'frases',sum(len(u.get('d',{}).get('l',[])) for u in O),'renglones de diálogo')
for u in O:
    if len(set(x[1] for x in u['w']))<12 or len(set(x[0] for x in u['w']))<12: print('repetidas',u['id'])

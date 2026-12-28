#!/usr/bin/env python3
"""Baja las letras de Google Fonts y las deja adentro de Jabruta (assets/letras y css/letras), para que la app
no le pida nada a Google cuando alguien la abre. Se corre a mano sólo si se agrega una letra nueva."""
import re,os,subprocess,hashlib,urllib.parse as U,concurrent.futures as C
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'
G='https://fonts.googleapis.com/css2?'
def baja(u,sal=None):
    r=subprocess.run(['curl','-sf','-m','60','--retry','3','-A',UA,u],capture_output=True)
    if r.returncode: return None
    if sal: open(sal,'wb').write(r.stdout)
    return r.stdout
slug=lambda f:f.lower().replace(' ','-')
QUEDAN={'hebrew','latin','latin-ext',''}
def armar(css,pre):
    """Deja sólo hebreo y latino, baja los archivos y cambia las direcciones"""
    out=[];bajar={}
    for m in re.finditer(r'(?:/\*\s*([\w-]*)\s*\*/\s*)?(@font-face\s*\{[^}]*\})',css):
        sub,b=m[1] or '',m[2]
        if sub not in QUEDAN: continue
        u=re.search(r'url\((https:[^)]+)\)',b)[1];fam=re.search(r"font-family:\s*'([^']+)'",b)[1]
        n=f"{slug(fam)}-{sub+'-' if sub else ''}{hashlib.md5(u.encode()).hexdigest()[:6]}.woff2"
        n=pre+n;bajar[n]=u;out.append(re.sub(r'\s+',' ',b.replace(u,'RUTA/'+n)))
    return '\n'.join(out)+'\n',bajar
s=open('js/app.js').read()
fams=[]
for v in('FUENTES_HE','FUENTES_TR'):
    fams+=re.findall(r'\["[\w]+", "([^"]+)", "',s[s.index('const '+v):s.index('];',s.index('const '+v))])
BASE='family=Frank+Ruhl+Libre:wght@400;500;700&family=David+Libre:wght@400;500&family=Noto+Serif+Hebrew:wght@400;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&family=Instrument+Sans:wght@400;500;600&family=Heebo:wght@400;500;600&family=Cinzel:wght@500;600&family=Noto+Rashi+Hebrew:wght@400;500&family=EB+Garamond:ital,wght@0,400;0,500;1,400&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;1,7..72,400&display=swap'
ya={U.unquote_plus(x.split(':')[0]) for x in re.findall(r'family=([^&]+)',BASE)}
resto=[f for f in fams if f not in ya]
todo={}
css,b=armar(baja(G+BASE).decode(),'');todo|=b;open('css/letras.css','w').write('/* Letras propias (tools/letras/bajar.py). Licencias abiertas: SIL OFL / Apache */\n'+css.replace('RUTA','../assets/letras'))
for f in resto:
    q='family='+U.quote_plus(f);r=None
    for w in(':wght@400;500;700',':wght@400;700',''):
        r=baja(G+q+w+'&display=swap')
        if r:break
    if not r: print('NO ESTÁ',f);continue
    css,b=armar(r.decode(),'');todo|=b;open(f'css/letras/{slug(f)}.css','w').write(css.replace('RUTA','../../assets/letras'));print(f,w or 'normal',len(b))
m=''
for f in resto:
    r=baja(G+'family='+U.quote_plus(f)+'&text='+U.quote('אבגדAaBb')+'&display=swap')
    if r: css,b=armar(r.decode(),'m-');todo|=b;m+=css
open('css/letras/muestras.css','w').write(m.replace('RUTA','../../assets/letras'))
with C.ThreadPoolExecutor(8) as ex:
    ok=list(ex.map(lambda k:(k[0],baja(k[1],'assets/letras/'+k[0]) is not None),todo.items()))
print(len(ok),'archivos; fallaron',[n for n,o in ok if not o])

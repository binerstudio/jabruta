# Arma el sidur de estudio de la Biblioteca: data/sidur/*.json y js/sidur-libro.js
# Uso: python3 tools/sidur-armar.py <carpeta con los textos fuente>. Lo de todos los días sale de la base (sidur-jabad); acá van las partes nuevas y las explicaciones.
import unicodedata,json,re,glob,sys,os
F=sys.argv[1]; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
nk=re.compile('[\u0591-\u05bd\u05bf-\u05c7]')
def con(t):
    t=nk.sub('',re.sub('<[^>]+>','',t or '')).replace('יהוה','יי')
    return re.sub('[^א-ת]','',t).replace('ו','').replace('י','')
def load(f):
    t=open(f).read();d=json.JSONDecoder();i=0;o=[]
    while i<len(t):
        if t[i].isspace(): i+=1;continue
        a,i=d.raw_decode(t,i); o+=a
    return o
DB={};J={};T={}
for f in ['tanaj-27','sidur-jabad','sidur-sefard','sidur-edot','sidur-ashkenaz','hagada-pesaj','tanaj-28']:
    for s in load(f'{F}/db_{f}.json'):
        es=(s['traduccion'] or {}).get('es')
        if f=='sidur-jabad': J.setdefault(s['seccion_id'],{})[s['orden']]=es
        if f.startswith('tanaj'): T.setdefault(f+'/'+s['seccion_id'],{})[s['orden']]=s
        c=con(s['original'])
        if len(c)>5 and es: DB.setdefault(c,es)
hojas={}
for z in ('chabad','sefard'):
    for f in sorted(glob.glob(f'{F}/Nt-f_amud/corpus/siddur/{z}/[0-9]*')):
        for l in json.load(open(f))['leaves']: hojas[z[0].upper()+':'+l['path']]=l
def segs(src):
    k,p=src.split(':',1); r=[]
    if k=='A':
        for s in json.load(open(f'{F}/SiddurAmIsrael_SiddurAmIsrael/assets/prayers/home/nusach/chabad/{p}.json'))['sections']:
            r.append((bool(s.get('is_rubric')),s['text'] if isinstance(s['text'],str) else ' '.join(s['text'])))
        return r
    for s in hojas[src]['he']['segs']:
        if k=='S': r.append((s.get('kind') in('instruction','note','heading'),s.get('text') or ' '.join(('('+re.sub('<[^>]+>','',q.get('text','')).strip(' ()')+')' if q.get('kind')=='instruction' else q.get('text','')) for q in s.get('parts',[])))); continue
        for q in (s.get('parts') or [s]): r.append(((q.get('kind') or s.get('kind')) in('instruction','note','heading'),q.get('text','')))
    return r
def limpio(t):
    t=re.sub('[\ufb1d-\ufb4f]',lambda m:unicodedata.normalize('NFD',m[0]),t)
    t=re.sub(r'<br\s*/?>',' ',t); t=re.sub('<[^>]+>','',t).replace('\u05bd','')
    t=re.sub('י[\u0591-\u05c7]*ה[\u0591-\u05c7]*ו[\u0591-\u05c7]*ה[\u0591-\u05c7]*(?![א-ת])','יְיָ',t)
    t=t.replace('( ','(').replace(' )',')')
    return re.sub(r'\s+',' ',t).strip()
def mac(t): return t.replace('B! M!','B! que nos santificó con Sus preceptos y nos ordenó').replace('B!','Bendito eres Tú, Hashem, nuestro Dios, Rey del universo,').replace('universo, el Dios','universo, el Dios').strip()
def rng(x):
    o=[]
    for a in x.split(','):
        m=a.split('-'); o+=list(range(int(m[0]),int(m[-1])+1))
    return o
def tr(t):
    m=re.match(r'^\{([JT]):([^}]+)\}',t)
    if not m: return mac(t)
    p=m[2].split(':')
    if m[1]=='J': v=[J[p[0]][i] for i in rng(p[1])]
    else:
        c=T['tanaj-27/'+p[0]]; v=[c[i]['traduccion']['es'] for i in (rng(p[1]) if len(p)>1 else sorted(c))]
    return re.sub(r'\s+',' ',' '.join(v)+' '+t[m.end():]).strip()
NUM='uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve treinta'.split()
def nn(n): return NUM[n-1] if n<=30 else ('treinta' if n<40 else 'cuarenta')+(' y '+NUM[n%10-1] if n%10 else '')
def un(n): return re.sub('uno$','un',nn(n)).replace('veintiun','veintiún')
SEF=['Jésed (bondad)','Guevurá (firmeza)','Tiféret (armonía)','Nétzaj (constancia)','Hod (humildad)','Iesod (conexión)','Maljut (dignidad)']
def omer(S):
    o=[]
    for n in range(1,50):
        i=3+(n-1)*3; f,h=limpio(S[i][1]),re.sub(r'^\d+\.\s*','',limpio(S[i+1][1]))
        assert 'עמר' in nk.sub('',h),(n,h)
        w,d=divmod(n,7)
        t=f"Hoy {'es' if n==1 else 'son'} {un(n)} día{'s' if n>1 else ''}"
        if w: t+=f", que son {'una' if w==1 else nn(w)} semana{'s' if w>1 else ''}"+(f" y {un(d)} día{'s' if d>1 else ''}" if d else '')
        dia=15+n; fe=f'{dia} de nisán' if dia<=30 else (f'{dia-30} de iyar' if dia<=59 else f'{dia-59} de siván')
        o.append((nk.sub('',f),h,t+' del Ómer.',f'Noche del {fe}. {SEF[(n-1)%7]} dentro de {SEF[(n-1)//7]}.'))
    return o
secs=[];cont={};act=None;S=None;src=None;usados={}
for a in ('extra1','extra2','extra3','extra4'):
    for ln in open(f'{R}/trad/sidur/{a}.txt'):
        ln=ln.rstrip('\n')
        if not ln.strip() or ln.startswith('# '): continue
        if ln[0]=='@':
            i,g,t,h=ln[1:].split('|'); act=[]; cont[i]=act; secs.append({'id':i,'g':g,'es':t,'he':h}); continue
        m=re.match(r'^([CSA]):(.+)$',ln)
        if m: src=ln.strip(); S=segs(src); continue
        if ln.startswith('L:'): L=ln[2:]; continue
        if ln=='OMER': act+=omer(S); continue
        if ln[0]=='*':
            ob,c,r=L.split('/'); e=ln.split('::')[2].strip()
            for k,n in enumerate(rng(r)):
                s=T[ob+'/'+c][n]; act.append((s['num'],limpio(s['nikud'] or s['original']),s['traduccion']['es'],e if k==0 else ''))
            continue
        p=[x.strip() for x in ln.split('::')]; m=re.match(r'^(\d+)(?:-(\d+))?\s*(=)?\s*(\{.*\})?$',p[0]); assert m,ln
        a1,b1=int(m[1]),int(m[2] or m[1])
        if m[3]: t='='; e=p[1] if len(p)>1 else ''
        elif m[4]: t=m[4]; e=p[1] if len(p)>1 else ''
        else: t=p[1]; e=p[2] if len(p)>2 else ''
        usados.setdefault((secs[-1]['id'],src),set()).update(range(a1,b1+1))
        if t=='=':
            pr=True
            for k in range(a1,b1+1):
                ins,x=S[k]
                if ins and con(x) not in DB: continue
                if ins: continue
                assert con(x) in DB,(secs[-1]['id'],k,x[:60])
                act.append(('',limpio(x),DB[con(x)],e if pr else '')); pr=False
            continue
        he=' '.join(('('+nk.sub('',limpio(x)).strip(' :()—-')+':)') if ins else limpio(x) for ins,x in S[a1:b1+1] if limpio(x))
        act.append(('',re.sub(r'\s+([,.:])',r'\1',he),tr(t),e))
for (i,sr),u in usados.items():
    f=[k for k,(ins,x) in enumerate(segs(sr)) if not ins and k not in u and len(con(x))>3]
    if f and 'Omer' not in sr and 'Musaf' not in sr and 'Kabbalat' not in sr: print('sin usar',i,sr,f)
D=R+'/data/sidur'; os.makedirs(D,exist_ok=True)
for f in glob.glob(D+'/*.json'): os.remove(f)
for i,L in cont.items():
    json.dump({'obra':'libro-sidur','seccion':i,'segmentos':[{'ref':f'libro-sidur.{i}.{n}','num':a or '','original':nk.sub('',h),'nikud':h,'traduccion':{'es':t},'explicacion':{'es':e} if e else {}} for n,(a,h,t,e) in enumerate(L,1)]},open(f'{D}/{i}.json','w'),ensure_ascii=False,separators=(',',':'))
EX={}
for ln in open(f'{R}/trad/sidur/explicaciones.txt'):
    m=re.match(r'^([\w-]+):(\d+) :: (.+)$',ln.strip())
    if m:
        assert int(m[2]) in J.get(m[1],{}),ln[:50]; EX.setdefault(m[1],{})[m[2]]=m[3]
    elif ln.strip() and ln[0]!='#': raise SystemExit(ln)
json.dump(EX,open(D+'/exp.json','w'),ensure_ascii=False,separators=(',',':'))
GR={'Al despertar':'השכמת הבוקר','Antes de Shajarit':'קודם שחרית','Shajarit':'שחרית','Minjá':'מנחה','Maariv':'ערבית','De noche':'לילה','Mesa y berajot':'סעודה וברכות','Shabat y Iom Tov':'שבת ויום טוב','Rosh Jódesh y fiestas':'ראש חודש ומועדים','Momentos de la vida':'מעגל החיים'}
W=[]
for x in json.load(open(F+'/sec_jabad.json')):
    o=x['orden']; g='Al despertar' if o<=7 else 'Antes de Shajarit' if o<=14 else 'Shajarit' if o<=32 else 'Minjá' if o<=38 else 'Maariv'
    W.append({'id':x['id'],'g':g,'es':x['titulo']['es'].split(' · ')[-1],'he':x['titulo']['he'].split(' · ')[-1],'de':1})
orden=['De noche','Mesa y berajot','Shabat y Iom Tov','Rosh Jódesh y fiestas','Momentos de la vida']
W+=sorted(secs,key=lambda s:orden.index(s['g']))
sal=[{'id':s['id'],'titulo':{'es':s['g']+' · '+s['es'],'he':GR[s['g']]+' · '+s['he'].replace(' · ',', ')},**({'de':1} if s.get('de') else {})} for s in W]
open(R+'/js/sidur-libro.js','w').write('// Generado por tools/sidur-armar.py: índice del sidur de estudio (Biblioteca)\nwindow.SIDUR_LIBRO = '+json.dumps(sal,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(W),'secciones',sum(len(v) for v in cont.values()),'párrafos nuevos',sum(1 for v in cont.values() for q in v if q[3])+sum(len(v) for v in EX.values()),'explicaciones')

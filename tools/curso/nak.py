import re,json,sys,urllib.request,concurrent.futures as cf,ssl
D='/home/claude/jab-mail/tools/curso/'
def parse(f):
    U=[];u=None
    for ln in open(D+f):
        ln=ln.rstrip('\n')
        if not ln.strip(): continue
        c=ln[0]
        if c=='#':
            a=ln[2:].split('|');u=dict(id=a[0],niv=a[1],es=a[2],en=a[3],he=a[4],w=[],s=[],g=[],gh=[],d=None);U.append(u)
        elif c=='>': u['s'].append(ln[2:].split('='))
        elif c=='?': u['g']=[x.strip() for x in ln[2:].split(' | ')]
        elif c=='¿': u['gh']=[x.strip() for x in ln[2:].split(' | ')]
        elif c=='@': u['d']=dict(t=ln[2:].split('|'),l=[],q=None)
        elif c=='-': u['d']['l'].append(ln[2:].split('='))
        elif c=='Q': u['d']['q']=[[y.split('*') for y in x.split('=')] for x in ln[2:].split('|')]
        else: u['w']=[x.split('=') for x in ln.split(';')]
    return U
def charlas():
    # Charlas habladas: A = lo que dice la app, T = consigna, R = respuesta que vale => reacción de la app. {así} = palabra libre
    O=[];c=None
    for ln in open(D+'charlas.txt'):
        ln=ln.rstrip('\n')
        if not ln.strip(): continue
        if ln[0]=='#':
            a=ln[2:].split('|');assert len(a)==6,a;c=dict(id=a[0],n=a[1],tras=a[2],t=a[3:],p=[]);O.append(c)
        elif ln[0]=='A': x=ln[2:].split('=');assert len(x)==3,ln;c['p'].append(dict(a=x,q=None,r=[]))
        elif ln[0]=='T': x=ln[2:].split('|');assert len(x)==3,ln;c['p'][-1]['q']=x
        elif ln[0]=='R':
            a,b=ln[2:].split('=>');a=a.split('=');b=b.split('=');assert len(a)==3 and len(b)==3,ln;c['p'][-1]['r'].append([a,b])
        else: raise SystemExit('renglón raro: '+ln)
    for c in O:
        for h in c['p']: assert h['q'] and h['r'],(c['id'],h['a'])
    return O
if __name__=='__main__':
    T=[]
    for f in ('principiante.txt','normal.txt','avanzado.txt','sagrado.txt','nuevas.txt'):
        for u in parse(f):
            for x in u['w']+u['s']+(u['d']['l'] if u['d'] else []):
                assert len(x)==3,(u['id'],x); T.append(x[0])
            assert len(u['w'])==12,(u['id'],len(u['w']))
    for u in parse('espanol.txt'):
        for x in u['w']+u['s']: assert len(x)==2,(u['id'],x)
        assert len(u['w'])==12,(u['id'],len(u['w']))
    for c in charlas():
        for h in c['p']:
            T.append(h['a'][0]); T+=[x for r in h['r'] for x in (r[0][0].replace('{','').replace('}',''),r[1][0])]
    T=list(dict.fromkeys(T));print(len(T))
    try: N=json.load(open('/home/claude/jab-mail/tools/curso/nekudot.json'))
    except: N={}
    def q(t):
        r=urllib.request.Request('https://nakdan-u1-0.loadbalancer.dicta.org.il/api',data=json.dumps({"task":"nakdan","data":t,"genre":"modern"}).encode(),headers={'content-type':'application/json'})
        for k in range(4):
            try:
                j=json.load(urllib.request.urlopen(r,timeout=40));return t,''.join((x['options'][0] if x.get('options') else x['word']) for x in j).replace('|','')
            except Exception as e: err=e
        return t,None
    with cf.ThreadPoolExecutor(6) as ex:
        for t,n in ex.map(q,[t for t in T if t not in N]):
            if n: N[t]=n
            else: print('falla',t)
    json.dump(N,open('/home/claude/jab-mail/tools/curso/nekudot.json','w'),ensure_ascii=False,indent=0);print(len(N))

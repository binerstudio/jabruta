# Arma data/intros.json (presentación corta de cada libro): python3 tools/intro/armar.py ids.json
import json,sys,fnmatch
ids=json.load(open(sys.argv[1]));T={};S={};R={};G=[]
for l in open('tools/intro/tratados.txt'):
  a,n,x=l.strip().split('|');k,s=a.split(' ');T[k]=(n,x);S[s]=(n,x)
for l in open('tools/intro/libros.txt'):
  k,x=l.strip().split('|',1);G.append((k,x))
O={};F=[]
low=lambda x:x[0].lower()+x[1:]
for i in ids:
  p,_,n=i.partition('-');v=None
  ex=[x for k,x in G if k==i]
  if ex: v=ex[0]
  elif p=='mishna' and n in T: v=T[n][1]
  elif p=='bavli' and n in S: v=S[n][1]
  elif p=='ierushalmi' and n in T: v='El Talmud de la Tierra de Israel, más breve que el Bavli y anterior a él. '+T[n][1]
  else:
    c=sorted([(len(k),x) for k,x in G if '*' in k and fnmatch.fnmatch(i,k)],reverse=True)
    if c: v=c[0][1]
  if v: O[i]=v
  else: F.append(i)
json.dump(O,open('data/intros.json','w'),ensure_ascii=False,separators=(',',':'));print(len(O),'de',len(ids),'faltan',F)

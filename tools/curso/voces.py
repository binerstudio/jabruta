# Tokens de Whisper de todo lo que se puede decir en voz alta en el curso (data/curso-voz.json). Correr después de armar.py
# Necesita: pip install tokenizers, y tokenizer.json de onnx-community/whisper-tiny
import json,re,sys
from tokenizers import Tokenizer
T=Tokenizer.from_file(sys.argv[1] if len(sys.argv)>1 else 'tokenizer.json');R='/home/claude/jab-mail/data/'
st=lambda s:re.sub('[\u0591-\u05BD\u05BF-\u05C7]','',s)
O={'he':{},'es':{}}
def pon(l,t):
    w=[re.sub(r'[^\w׳״\'"-]','',x) for x in t.split()];w=[x for x in w if x]
    if 0<len(w)<=9: O[l][t]=[T.encode(' '+x,add_special_tokens=False).ids for x in w]
def par(x):
    pon('he',x[3] if len(x)>3 else st(x[0])); pon('es',re.sub(r'\(.*?\)','',x[1]).strip())
for u in json.load(open(R+'curso.json')):
    for x in u['w']+u['s']+(u['d']['l'] if u.get('d') else []): par(x)
for c in json.load(open(R+'charlas.json')):
    for h in c['p']:
        for r in h['r']: par(r[0])
i=T.token_to_id
O['ini']={l:[i('<|startoftranscript|>'),i('<|%s|>'%l),i('<|transcribe|>'),i('<|notimestamps|>')] for l in ('he','es')}
json.dump(O,open(R+'curso-voz.json','w'),ensure_ascii=False,separators=(',',':'));print({k:len(v) for k,v in O.items()})

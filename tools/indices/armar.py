# Completa data/estructura.json: nombres de perakim, hiljot en español y grupos que faltaban.
# Uso: python3 tools/indices/armar.py [perek.json]   (perek.json: [{k:"mishna-01:1", w:[primeras palabras]}])
import json,sys
F='data/estructura.json';d=json.load(open(F))
P={'Bereshit':'Bereshit','Noach':'Nóaj','Lech Lecha':'Lej Lejá','Vayera':'Vaierá','Chayei Sara':'Jaiei Sará','Toldot':'Toldot','Vayetzei':'Vaietzé','Vayishlach':'Vaishlaj','Vayeshev':'Vaieshev','Miketz':'Miketz','Vayigash':'Vaigash','Vayechi':'Vaiejí','Shemot':'Shemot','Vaera':'Vaerá','Bo':'Bo','Beshalach':'Beshalaj','Yitro':'Itró','Mishpatim':'Mishpatim','Terumah':'Terumá','Tetzaveh':'Tetzavé','Ki Tisa':'Ki Tisá','Vayakhel':'Vaiakhel','Pekudei':'Pekudei','Vayikra':'Vaikrá','Tzav':'Tzav','Shmini':'Sheminí','Tazria':'Tazría','Metzora':'Metzorá','Achrei Mot':'Ajarei Mot','Kedoshim':'Kedoshim','Emor':'Emor','Behar':'Behar','Bechukotai':'Bejukotai','Bamidbar':'Bamidbar','Nasso':'Nasó',"Beha'alotcha":'Behaalotjá',"Sh'lach":'Shelaj','Korach':'Kóraj','Chukat':'Jukat','Balak':'Balak','Pinchas':'Pinjás','Matot':'Matot','Masei':'Masei','Devarim':'Devarim','Vaetchanan':'Vaetjanán','Eikev':'Ékev',"Re'eh":'Reé','Shoftim':'Shoftim','Ki Teitzei':'Ki Tetzé','Ki Tavo':'Ki Tavó','Nitzavim':'Nitzavim','Vayeilech':'Vaiélej',"Ha'Azinu":'Haazinu',"V'Zot HaBerachah":'Vezot HaBerajá'}
ES={
'shulchan-aruj-oraj-jaim':'Al levantarse|Tzitzit|Tefilín|Berajot de la mañana|Kriat Shemá|Tefilá|Birkat Kohanim|Lectura de la Torá|Beit Hakneset|Netilat iadaim|La comida y Birkat Hamazón|Berajot de las frutas|Otras berajot|Shabat|Eruvín|Tejumín|Eruvei tejumín|Rosh Jódesh|Pésaj|Iom Tov|Jol Hamoed|Tishá BeAv|Ayunos|Rosh Hashaná|Iom Kipur|Sucá|Lulav|Janucá|Purim y la Meguilá',
'shulchan-aruj-yore-dea':'Shejitá|Terefot|Regalos al kohén|Miembro de animal vivo|Carne que se perdió de vista|Jélev (grasas prohibidas)|Sangre|Salado|Animales domésticos y salvajes|Lo que sale de un animal vivo|Aves|Peces|Insectos|Huevos|Carne con leche|Mezclas|Comida de no judíos|Kasherizar utensilios|Lo que da mal gusto|Iain nésej|Utensilios de vino|Idolatría|Interés|Costumbres de los idólatras|Adivinación y magia|Tatuajes y arrancarse el pelo|Afeitado|Ropa del otro sexo|Nidá|Mikvaot|Votos|Juramentos|Honrar al padre y la madre|Honrar al rav|Honrar a los sabios|Maestros|Estudio de la Torá|Tzedaká|Brit milá|Esclavos|Conversos|Séfer Torá|Mezuzá|Shiluaj hakén|Jadash (grano nuevo)|Orlá|Injerto de árboles|Kilaim de la viña|Kilaim de semillas|Kilaim de animales|Shaatnez|Pidión habén|Primogénito de animal puro|Primogénito de burro|Jalá|Terumot y maasrot|Excomunión|Visitar enfermos|Keriá|Aninut|Avelut',
'shulchan-aruj-even-haezer':'Pru urvú|Matrimonio|Kidushín|Ketubot|Guitín|Miún|Ibum|Jalitzá',
'shulchan-aruj-joshen-mishpat':'Jueces|Testimonio|Préstamos|Demandante y demandado|Cobro de los huérfanos|Hipotecas|Prendas inmobiliarias|Cobro de deudas|Poderes|Garantes|Daños entre vecinos|Socios de un terreno|División de sociedades|Derecho del vecino|Sociedades|Enviados y corredores|Onaá|Regalos|Regalos de quien está por morir|Objetos perdidos|Descargar y cargar|Bienes sin dueño|Herencias|Tutores|Depósito|Cuidador pago|Artesanos|Alquiler|Arrendamientos|Contratar trabajadores|Robo|Hurto con violencia|Daños|Delación|Daños materiales|Lesiones a personas'}
def pon(o,L):
  g=d[o]['g']; assert len(L)==len(g),(o,len(L),len(g))
  for x,n in zip(g,L):
    while len(x)<6: x.append(None)
    x[6:]=[n]
for o,s in ES.items(): pon(o,s.split('|'))
for i in range(1,6): pon(f'tanaj-0{i}',[P[g[1]] for g in d[f'tanaj-0{i}']['g']])
# Midrash Rabá por parashá
HE={g[1]:g[0] for i in range(1,6) for g in d[f'tanaj-0{i}']['g']}
M={'midrash-01':[('Bereshit',1),('Noach',30),('Lech Lecha',39),('Vayera',48),('Chayei Sara',58),('Toldot',63),('Vayetzei',68),('Vayishlach',75),('Vayeshev',84),('Miketz',89),('Vayigash',93),('Vayechi',96),100],
'midrash-02':[('Shemot',1),('Vaera',6),('Bo',13),('Beshalach',20),('Yitro',27),('Mishpatim',30),('Terumah',33),('Tetzaveh',36),('Ki Tisa',39),('Vayakhel',48),('Pekudei',51),52],
'midrash-03':[('Vayikra',1),('Tzav',7),('Shmini',11),('Tazria',14),('Metzora',16),('Achrei Mot',20),('Kedoshim',24),('Emor',26),('Behar',33),('Bechukotai',35),37],
'midrash-04':[('Bamidbar',1),('Nasso',6),("Beha'alotcha",15),("Sh'lach",16),('Korach',18),('Chukat',19),('Balak',20),('Pinchas',21),('Matot',22),('Masei',23),23]}
for o,L in M.items():
  fin=L[-1];L=L[:-1];d[o]={'t':'parasha','g':[[HE[n],n,str(a),0,str((L[i+1][1]-1) if i+1<len(L) else fin),None,P[n]] for i,(n,a) in enumerate(L)]}
d['midrash-05']={'t':'rot','r':{str(i+1):HE[n] for i,n in enumerate(['Devarim','Vaetchanan','Eikev',"Re'eh",'Shoftim','Ki Teitzei','Ki Tavo','Nitzavim','Vayeilech',"Ha'Azinu","V'Zot HaBerachah"])}}
# Tehilim por día de la semana
D=[('יום ראשון','Domingo','Sunday',1),('יום שני','Lunes','Monday',30),('יום שלישי','Martes','Tuesday',51),('יום רביעי','Miércoles','Wednesday',73),('יום חמישי','Jueves','Thursday',90),('יום שישי','Viernes','Friday',107),('שבת קודש','Shabat','Shabbat',120)]
d['tanaj-27']={'t':'dia','g':[[h,en,str(a),0,str(D[i+1][3]-1 if i<6 else 150),None,es] for i,(h,es,en,a) in enumerate(D)]}
# Musar
d['musar-mesilat-iesharim']={'t':'rot','r':dict(zip(map(str,range(1,27)),'בביאור כלל חובת האדם בעולמו|בביאור מדת הזהירות|בביאור חלקי הזהירות|בדרך קניית הזהירות|בביאור מפסידי הזהירות וההרחקה מהם|בביאור מדת הזריזות|בביאור חלקי הזריזות|בדרך קניית הזריזות|בביאור מפסידי הזריזות וההרחקה מהם|בביאור מדת הנקיות|בפרטי מדת הנקיות|בדרכי קניית הנקיות והרחקת מפסידיה|בביאור מדת הפרישות|בביאור חלקי הפרישות|בדרכי קניית הפרישות|בביאור מדת הטהרה|בדרכי קניית הטהרה|בביאור מדת החסידות|בביאור חלקי החסידות|במשקל החסידות|בדרכי קניית החסידות|בביאור מדת הענוה וחלקיה|בדרכי קניית הענוה|בביאור יראת החטא|בדרך קניית יראת החטא|בביאור מדת הקדושה'.split('|')))}
d['musar-orjot-tzadikim']={'t':'rot','r':{str(i+1):'שער '+x for i,x in enumerate('הגאוה|הענוה|הבושה|העזות|האהבה|השנאה|הרחמים|האכזריות|השמחה|הדאגה|החרטה|הכעס|הרצון|הקנאה|הזריזות|העצלות|הנדיבות|הצייקנות|הזכירה|השכחה|השתיקה|השקר|האמת|החנופה|לשון הרע|התשובה|התורה|יראת שמים'.split('|'))}}
# Zohar por libro del Jumash
d['zohar']={'t':'tomo','g':[['הקדמה ובראשית','Introduction and Bereshit','1',0,'13',None,'Introducción y Bereshit'],['שמות','Shemot','1401',0,'25',None,'Shemot'],['ויקרא','Vayikra','26',0,'35',None,'Vaikrá'],['במדבר','Bamidbar','36',0,'45',None,'Bamidbar'],['דברים','Devarim','46',0,'52',None,'Devarim'],['הוספות','Addenda','53',0,'55',None,'Agregados']]}
# Perakim de la Mishná (y el Ierushalmi) por sus primeras palabras
if len(sys.argv)>1:
  for x in json.load(open(sys.argv[1])):
    o,s=x['k'].split(':');w=x['w'];w=['ר׳' if z=='ר' else z for z in w];n=' '.join(w[:3 if w[0] in('רבי','אמר','כל','כלי') else 2])
    d.setdefault(o,{'t':'rot','r':{}})['r'][s]=n
  for i in range(1,64): d['='][f'ierushalmi-{i:02d}']=f'mishna-{i:02d}'
# Capítulos de Nevi'im y Ketuvim con su tema (español)
for l in open('tools/indices/tanaj_es.txt'):
  n,t=l.rstrip('\n').split(' ',1);d['tanaj-'+n]={'t':'rot','rs':{str(i+1):x for i,x in enumerate(t.split('|'))}}
json.dump(d,open(F,'w'),ensure_ascii=False,separators=(',',':'))
print(len(d))

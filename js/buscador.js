/* Jabruta · Buscador por temas: entiende palabras de referencia, distintas formas de escribir y errores de tipeo.
   Cada renglón de TEMAS:  Nombre | palabras que llevan ahí | libros | lugares
   Libros:  ids separados por coma; «tanaj-01..05» es un rango.
   Lugares: oj242 (Oraj Jaim) yd87 eh26 jm259 · k75 (Kitzur) · r3.1 (Rambam, libro 3, sección 1) · t27.23 (Tanaj, libro 27, cap. 23)
            s:id (sidur) · h:id (Hagadá) · b:id (brajá) · m:id (historia) · g:obra.sección · #/ruta      «~Texto» le pone nombre */
(function () {
  "use strict";
  const TEMAS = `
Jumash|jumash,chumash,humash,pentateuco,tora,torah,la tora,5 libros,cinco libros,jamisha jumshei tora,chumashim,parasha,parashat hashavua,parsha,perasha,sidra,sedra,parasha de la semana,lectura de la tora,חומש,תורה,פרשה|tanaj-01..05|#/diario~Jumash de hoy, con Rashi
Tanaj|tanaj,tanach,tanakh,biblia,bible,biblia hebrea,antiguo testamento,mikra,escrituras,24 libros,תנך,מקרא|tanaj-01..39|
Neviim|neviim,nevi'im,nebiim,profetas,profeta,navi,nach,naj,neviim rishonim,neviim ajaronim,profecia,נביאים|tanaj-06..26|r1.1~Las leyes de la profecía (Rambam)
Ketuvim|ketuvim,ketubim,jetuvim,escritos,hagiografos,sifrei emet,כתובים|tanaj-27..39|
Trei Asar|trei asar,tere asar,los doce,doce profetas,profetas menores,twelve prophets,minor prophets,תרי עשר|tanaj-15..26|
Meguilot|meguilot,megillot,jamesh meguilot,cinco rollos,five scrolls,rollos,מגילות|tanaj-30..34|
Bereshit|genesis,el genesis,beresheet,breishit,bereishis,creacion,creacion del mundo,seis dias,origen del mundo,sheshet iemei bereshit,adan y eva,adam,java,eva,jardin del eden,gan eden,arbol del conocimiento,serpiente|tanaj-01,rashi-t-01,midrash-01|t1.1~La creación del mundo,t1.2~Adam y Javá en el Gan Eden,t1.3~El árbol y la serpiente
Shemot|exodo,exodus,shmos,shemos,shmot,salida de egipto,ietziat mitzraim,yetziat mitzrayim,mitzraim,egipto,faraon,paro,esclavitud|tanaj-02,rashi-t-02,midrash-02|t2.1~La esclavitud en Egipto,t2.7~Empiezan las diez plagas,t2.12~La salida de Egipto,h:maguid-avadim~Avadim hainu
Vaikrá|levitico,leviticus,vayikra,vaikra,torat kohanim|tanaj-03,rashi-t-03,midrash-03|
Bamidbar|numeros,numbers,bemidbar,bamidbor,desierto,40 anos,cuarenta anos en el desierto|tanaj-04,rashi-t-04,midrash-04|
Devarim|deuteronomio,deuteronomy,dvarim,mishne tora de moshe|tanaj-05,rashi-t-05,midrash-05|
Iehoshúa|josue,joshua,yehoshua,ieoshua,ierijo,jerico,conquista de israel|tanaj-06|t6.6~La caída de Ierijó
Shoftim|jueces,judges,shimshon,sanson,samson,dalila,gideon,guidon,devora,debora,iftaj|tanaj-07|t7.4~Devorá,t7.13~El nacimiento de Shimshón
Shmuel|samuel,shmuel,shemuel,jana,ana la profetisa,shaul,rey saul|tanaj-08,tanaj-09|t8.1~La tefilá de Jana,t8.9~Shaul
Melajim|reyes,kings,melachim,melakhim,primer templo,rey shlomo,salomon,solomon,juicio de salomon|tanaj-10,tanaj-11|t10.3~El juicio del rey Shlomó,t10.6~La construcción del Beit Hamikdash
Ieshaiahu|isaias,isaiah,yeshayahu,yeshaya,ieshaia|tanaj-12|t12.11~El lobo y el cordero
Irmiahu|jeremias,jeremiah,yirmiyahu,irmia|tanaj-13,tanaj-32|
Iejezkel|ezequiel,ezekiel,yechezkel,iejeskel,huesos secos,merkava,carro celestial|tanaj-14|t14.1~La Merkavá,t14.37~El valle de los huesos secos
Hoshea|oseas,hosea|tanaj-15|
Ioel|joel,yoel|tanaj-16|
Amós|amos|tanaj-17|
Ovadiá|abdias,obadiah,ovadia|tanaj-18|
Ioná|jonas,jonah,yona,ballena,el pez,ninive|tanaj-19|t19.1~Ioná escapa,t19.2~Adentro del pez
Mijá|miqueas,micah,micha|tanaj-20|
Najum|nahum,nachum|tanaj-21|
Javakuk|habacuc,habakkuk,chavakuk|tanaj-22|
Tzefaniá|sofonias,zephaniah|tanaj-23|
Jagai|hageo,haggai,chagai|tanaj-24|
Zejariá|zacarias,zechariah|tanaj-25|
Malají|malaquias,malachi|tanaj-26|
Tehilim|salmos,salmo,psalms,psalm,tehillim,tilim,teilim,tehilin,mizmor,rey david,david hamelej,tehilim del dia,תהילים,תהלים|tanaj-27,rashi-t-27|t27.23~Hashem es mi pastor (23),t27.121~Alzo mis ojos a los montes (121),t27.20~Para un momento difícil (20),t27.130~Desde lo profundo (130),t27.100~Agradecimiento (100),#/diario~El Tehilim de hoy
Mishlei|proverbios,proverbs,mishle,mishlei shlomo,eshet jail,eshet chayil,mujer virtuosa,sabiduria|tanaj-28|t28.31~Éshet jáil
Iov|job,iyov,sufrimiento,por que sufren los justos|tanaj-29|
Shir HaShirim|cantar de los cantares,song of songs,shir hashirim,cantares|tanaj-30,midrash-06|
Rut|ruth,ruth la moabita,noemi,naomi,boaz|tanaj-31,midrash-07|
Eijá|lamentaciones,lamentations,eicha,eija,kinot|tanaj-32,midrash-08|oj549~Hiljot Tishá BeAv
Kohelet|eclesiastes,ecclesiastes,koheles,vanidad de vanidades,havel havalim|tanaj-33,midrash-09|t33.3~Hay un tiempo para todo
Ester|esther,megillat esther,meguilat ester,la meguila,mordejai,mordechai,haman,ajashverosh,asuero|tanaj-34,midrash-10,bavli-meguila|t34.1~El banquete de Ajashverosh,oj686~Hiljot Purim y la Meguilá
Daniel|daniel,foso de los leones,nabucodonosor,nevujadnetzar|tanaj-35|t35.6~Daniel en el foso de los leones
Ezra y Nejemiá|esdras,nehemias,ezra,nehemiah,nechemia,segundo templo|tanaj-36,tanaj-37|
Divrei HaIamim|cronicas,chronicles,paralipomenos,divre hayamim|tanaj-38,tanaj-39|

Diluvio|diluvio,noe,noah,noaj,arca,arca de noe,mabul,teiva,flood|tanaj-01|t1.6~Nóaj y el arca,t1.7~El diluvio,b:keshet~La brajá del arco iris
Torre de Babel|babel,torre de babel,migdal bavel,dor haflaga,tower of babel,idiomas del mundo|tanaj-01|t1.11~La torre de Babel
Abraham|abraham,avraham,abram,avram,patriarca,sara,sarah,abraham avinu,ishmael,hagar|tanaj-01|t1.12~Lej Lejá,t1.18~Los tres invitados,t1.22~La Akeidá
Akeidá|akeida,akedah,akeidat itzjak,sacrificio de isaac,atadura de isaac,isaac,itzjak,yitzchak|tanaj-01|t1.22~La Akeidá,s:akeida~La Akeidá en el sidur
Sodoma|sodoma,gomorra,sedom,sdom,lot,sodom|tanaj-01|t1.19~La destrucción de Sedom
Iaakov|jacob,iaakov,yaakov,esav,esau,rajel,lea,rivka,rebeca,raquel,escalera de jacob,doce tribus,tribus,shvatim|tanaj-01|t1.27~La bendición de Itzjak,t1.28~La escalera de Iaakov,t1.32~La pelea con el ángel,t1.49~Las bendiciones a las tribus
Iosef|jose,joseph,iosef,yosef,yosef hatzadik,tunica de colores,suenos del faraon|tanaj-01|t1.37~Iosef y sus hermanos,t1.41~Los sueños del faraón,t1.45~Iosef se da a conocer
Moshé Rabenu|moises,moses,moshe,moshe rabenu,zarza ardiente,aharon,aaron,miriam|tanaj-02,tanaj-05|t2.2~El nacimiento de Moshé,t2.3~La zarza ardiente,t5.34~La muerte de Moshé
Las diez plagas|plagas,diez plagas,makot mitzraim,ten plagues,eser makot,ranas,langostas,primogenitos|tanaj-02|t2.7~Las primeras plagas,t2.10~Langostas y oscuridad,h:maguid-plagas~Las plagas en la Hagadá
Cruce del mar|mar rojo,cruce del mar,kriat iam suf,krias yam suf,iam suf,splitting of the sea,shirat haiam,cantico del mar,az iashir|tanaj-02|t2.14~El mar se abre,t2.15~La Shirá,s:shajarit-shirat-haiam~Shirat haiam en la tefilá
Entrega de la Torá|matan tora,matan torah,monte sinai,har sinai,sinai,entrega de la tora,diez mandamientos,los 10 mandamientos,ten commandments,aseret hadibrot,aseres hadibros,mandamientos|tanaj-02,tanaj-05|t2.19~El pueblo llega a Sinai,t2.20~Los Diez Mandamientos,t5.5~Los Diez Mandamientos, otra vez
Becerro de oro|becerro,becerro de oro,egel,jet haegel,golden calf|tanaj-02|t2.32~El becerro de oro
Mishkán|mishkan,tabernaculo,tabernacle,menora,arca del pacto,aron hakodesh,arca de la alianza,querubines|tanaj-02|t2.25~La construcción del Mishkán,t2.28~La ropa de los kohanim
Maná|mana,pan del cielo,manna|tanaj-02,tanaj-04|t2.16~Cae el maná
Los espías|espias,meraglim,spies,kalev,caleb|tanaj-04|t4.13~Los espías
Koraj|koraj,korach,rebelion|tanaj-04|t4.16~La rebelión de Koraj
Bilam|bilam,balaam,balak,burra que habla,balac|tanaj-04|t4.22~Balak y Bilam
David y Goliat|goliat,goliath,david y goliat,filisteos,plishtim|tanaj-08|t8.17~David y Goliat
Eliahu HaNaví|elias,elijah,eliahu,eliyahu hanavi,monte carmelo,karmel,elisha,eliseo|tanaj-10,tanaj-11|t10.18~Eliahu en el monte Karmel,t11.2~Eliahu sube al cielo
Mitzvot|mitzvot,mitzvos,mitzva,preceptos,mandamientos de la tora,613,taryag,613 mitzvot,תריג,מצוות|sefer-hajinuj,halaja-sefer-hamitzvot,halaja-sefer-mitzvot-gadol,halaja-sefer-mitzvot-katan,halaja-minjat-jinuj|

Guemará|guemara,gemara,gmara,talmud,talmud bavli,bavli,babilonico,shas,daf,daf iomi,daf yomi,masejet,masechta,tratado,תלמוד,גמרא,בבלי|bavli-*|
Talmud Ierushalmi|ierushalmi,yerushalmi,jerusalem talmud,talmud de jerusalem,irushalmi,ירושלמי|ierushalmi-*|
Mishná|mishna,mishnah,mishnaiot,mishnayot,mishnaios,seis ordenes,shisha sidrei mishna,tana,tanaim,משנה,משניות|mishna-*|
Séder Zeraim|zeraim,zraim,semillas,agricultura,leyes del campo|mishna-01..11,bavli-berajot|
Séder Moed|moed,seder moed,fiestas en la mishna|mishna-12..23|
Séder Nashim|nashim,mujeres,seder nashim|mishna-24..30|
Séder Nezikín|nezikin,nezikim,danos,seder nezikin|mishna-31..40|
Séder Kodashim|kodashim,kodshim,cosas santas,sacrificios,korbanot,korban,ofrendas|mishna-41..51,rambam-09|t3.1~Los korbanot en la Torá,s:korban-hatamid~El korbán tamid
Séder Taharot|taharot,tohorot,taharos,pureza,impureza,tuma,tahara|mishna-52..63,rambam-10|
Rashi|rashi,rabi shlomo itzjaki,comentario de rashi,rashi hakadosh,רשי|rashi-t-01..05,rashi-berajot,rashi-shabat,rashi-bava-metzia,rashi-kidushin|
Tosafot|tosafot,tosfot,tosafos,tosfos,baalei hatosafot,תוספות|tosafot-*|
Comentaristas de la Torá|comentaristas,meforshim,mefarshim,comentarios de la tora,ramban,najmanides,nachmanides,ibn ezra,sforno,seforno,or hajaim,or hachaim,onkelos,targum,unkelus,מפרשים|ramban-t-01,ibn-ezra-01,sforno-01,or-hajaim-01,onkelos-01,rashi-t-01|
Bartenura|bartenura,bertinoro,ovadia mibartenura,rab|bartenura-01..11|
Pirkei Avot|pirkei avot,pirke avot,avot,avos,pirkei avos,etica de los padres,ethics of the fathers,maximas de los padres,dichos de los padres,אבות,פרקי אבות|mishna-40,bartenura-40|g:mishna-40.1~Moshé recibió la Torá en Sinai,g:mishna-40.2~¿Cuál es el camino recto?,g:mishna-40.4~¿Quién es sabio?
Bavot|bavot,tres bavot,bava,baba,jueces y dinero|bavli-bava-kama,bavli-bava-metzia,bavli-bava-batra|
Midrash|midrash,medrash,midrash raba,midrash rabbah,agada,hagada del talmud,aggadah,relatos de los sabios,מדרש|midrash-01..10,ein-iaakov|#/maasiot~Historias de tzadikim

Shulján Aruj|shuljan aruj,shulchan aruch,shuljan arukh,codigo de leyes,codigo de la ley judia,code of jewish law,rab iosef karo,yosef karo,rama,remo,מחבר,שולחן ערוך|shulchan-aruj-oraj-jaim,shulchan-aruj-yore-dea,shulchan-aruj-even-haezer,shulchan-aruj-joshen-mishpat,shulchan-aruj-harav,kitzur-shulchan-aruj|
Halajá|halaja,halacha,halajot,halachot,leyes,ley judia,hiljot,hilchos,hilchot,jewish law,dinim,din,poskim,הלכה,הלכות|kitzur-shulchan-aruj,shulchan-aruj-oraj-jaim,shulchan-aruj-yore-dea,shulchan-aruj-even-haezer,shulchan-aruj-joshen-mishpat,shulchan-aruj-harav,rambam-01|
Oraj Jaim|oraj jaim,orach chaim,vida diaria,leyes de todos los dias|shulchan-aruj-oraj-jaim,tur-oj,beit-iosef-oj,mishna-brura,magen-avraham,taz-oraj-jaim,aruj-hashuljan-oj|
Ioré Deá|iore dea,yoreh deah,yore dea,yoreh deia|shulchan-aruj-yore-dea,tur-yd,beit-iosef-yd,shaj-yore-dea,taz-yore-dea,aruj-hashuljan-yd|
Even HaEzer|even haezer,eben haezer,leyes de matrimonio|shulchan-aruj-even-haezer,tur-eh,beit-iosef-eh,aruj-hashuljan-eh|
Joshen Mishpat|joshen mishpat,choshen mishpat,leyes de dinero,mamonot,monetarias|shulchan-aruj-joshen-mishpat,tur-jm,beit-iosef-jm,aruj-hashuljan-jm|
Tur y Beit Iosef|tur,arba turim,baal haturim,beit iosef,beis yosef,bet yosef,rabenu iaakov ben asher|tur-oj,tur-yd,tur-eh,tur-jm,beit-iosef-oj,beit-iosef-yd,beit-iosef-eh,beit-iosef-jm|
Aruj HaShulján|aruj hashuljan,aruch hashulchan,rab epstein|aruj-hashuljan-oj,aruj-hashuljan-yd,aruj-hashuljan-eh,aruj-hashuljan-jm|
Mishná Brurá|mishna brura,mishnah berurah,mishna berura,jafetz jaim,chofetz chaim,jofetz jaim,rab israel meir hacohen|mishna-brura|m:los-muebles-del-jafetz-jaim
Kitzur|kitzur,kitsur,resumen de leyes,rab ganzfried,ganzfried,resumen halaja|kitzur-shulchan-aruj|k1~Al levantarse,k6~Las brajot,k72~La santidad del Shabat
Rambam|rambam,maimonides,mishne tora,mishneh torah,iad jazaka,yad hachazaka,rabi moshe ben maimon,רמבם|rambam-01..14,halaja-sefer-hamitzvot,musar-more-nevujim|#/diario~El Rambam de hoy
Shulján Aruj HaRav|shuljan aruj harav,alter rebe,rabi shneur zalman,shneur zalman,schneur zalman,baal hatania,admur hazaken|shulchan-aruj-harav,jasidut-tania,jasidut-tora-or,jasidut-likutei-tora|m:iud-tet-kislev,m:el-alter-rebe-y-1812

Tania|tania,tanya,likutei amarim,beinoni,benoni,alma animal,nefesh habehamit,nefesh haelokit,תניא|jasidut-tania|g:jasidut-tania.6~Las dos almas (capítulo 1),g:jasidut-tania.37~Amor al prójimo (capítulo 32),#/diario~El Tania de hoy
Jasidut|jasidut,chassidut,chasidut,hasidut,chassidus,jasidus,jasidismo,hasidismo,filosofia jasidica,maamar,maamarim,maimer,dvar maljut,חסידות|jasidut-*|
Jabad|jabad,chabad,habad,lubavitch,rebe,el rebe,rebbe,rebe de lubavitch,schneerson,חבד|jasidut-tania,jasidut-tora-or,jasidut-likutei-tora,jasidut-derej-mitzvoteja,jasidut-kuntres-hahitpaalut,jasidut-shaar-hayijud,shulchan-aruj-harav,sidur-jabad|#/ensenanzas~Enseñanzas,#/diarias~Enseñanzas diarias,m:los-dolares-del-rebe,m:tomjei-tmimim
Baal Shem Tov|baal shem tov,besht,baal shem,israel ben eliezer,maguid de mezritch,maguid,בעשט|jasidut-keter-shem-tov,jasidut-tzavaat-harivash,jasidut-shivjei-habesht,jasidut-toldot-iaakov-iosef,jasidut-maguid-devarav-leiaakov|m:la-revelacion-del-besht,m:flauta-iom-kipur,m:el-besht-y-el-lobo
Kabalá|kabala,cabala,kabbalah,qabala,mistica,misticismo,sefirot,secretos de la tora,sod,arizal,ari hakadosh,jaim vital,rashbi,shimon bar iojai,קבלה,סוד|zohar,kabala-*|m:trece-anos-en-la-cueva,m:el-arizal-y-las-almas
Zohar|zohar,zoar,libro del esplendor,tikunei zohar,זוהר|zohar,kabala-tikunei-zohar|
Reencarnación|reencarnacion,guilgul,gilgul,guilgulim,otra vida,vidas pasadas,reincarnation|kabala-shaar-hagilgulim|
Musar|musar,mussar,etica,etica judia,crecimiento personal,trabajo personal,superacion,middot,midot,rasgos de caracter,caracter,מוסר,מידות|musar-mesilat-iesharim,musar-orjot-tzadikim,musar-jovot-halevavot,musar-shaarei-teshuva,musar-menorat-hamaor,musar-sefer-jasidim|k29~Las midot,r1.11~Deot, la conducta (Rambam)
Pensamiento judío|majshava,machshava,pensamiento,filosofia,filosofia judia,fe,emuna,emunah,creer en di-s,dios,existencia de dios,hashem,jewish philosophy,אמונה,מחשבה,creencias,13 principios,trece principios,ani maamin,libre albedrio,bejira,providencia,hashgaja pratit,ciencia,por que creer|musar-kuzari,musar-more-nevujim,majshava-emunot-vedeot,majshava-derej-hashem,majshava-netivot-olam,majshava-tiferet-israel|r1.1~Fundamentos de la Torá (Rambam)
Ramjal|ramjal,ramchal,moshe jaim luzzatto,luzzatto|musar-mesilat-iesharim,majshava-derej-hashem|
Maharal|maharal,maharal de praga,golem,praga|majshava-netivot-olam,majshava-tiferet-israel|m:el-golem-de-praga

Shabat|shabat,shabbat,shabbos,shabes,shabess,sabado,sabath,sabbat,leyes de shabat,shmirat shabat,dia de descanso,שבת|bavli-shabat,mishna-12,ierushalmi-12,rambam-03|oj242~Hiljot Shabat,k72~La santidad del Shabat,k80~Trabajos prohibidos,k75~Encendido de las velas,k77~El kidush,k96~La havdalá,r3.1~Shabat en el Rambam
Velas de Shabat|velas,candles,candelas,encendido,encendido de velas,hadlakat nerot,nerot,neshek,licht,velas de shabat,shabat candles||b:nerot-shabat~La brajá de las velas,b:nerot-iom-tov~Velas de Iom Tov,k75~Las leyes del encendido,oj263~Shulján Aruj sobre las velas
Kidush|kidush,kiddush,kidush de shabat,copa de vino,vaijulu|bavli-pesajim|k77~Kidush y comidas de Shabat,oj271~Hiljot kidush,b:hagafen~Hagafen
Havdalá|havdala,havdalah,motzaei shabat,motzash,salida de shabat,fin de shabat,melave malka||k96~Las leyes de la havdalá,oj296~Havdalá en el Shulján Aruj,b:besamim~Besamim
Muktzé|muktze,muktzeh,muktza,mover cosas en shabat||k88~Muktzé en el Kitzur,k89~Base de algo muktzé,oj308~Muktzé en el Shulján Aruj
Trabajos de Shabat|melajot,melachot,39 melajot,39 trabajos,treinta y nueve trabajos,trabajos prohibidos,que no se puede hacer en shabat,avot melajot,borer,cocinar en shabat,bishul,celular en shabat,telefono en shabat,prender la luz,luz en shabat,electricidad,fuego,escribir en shabat,manejar en shabat,cocinar,calentar comida||k80~Los trabajos prohibidos,oj318~Cocinar en Shabat,oj319~Borer (seleccionar),r3.1~Shabat en el Rambam
Eruv|eruv,eiruv,eruvin,trasladar en shabat,cargar en shabat,reshut harabim|bavli-eruvin,mishna-13|k94~Eruv jatzerot,oj345~Hiljot eruvín,k81~Los dominios de Shabat
Salud en Shabat|enfermo en shabat,pikuaj nefesh,pikuach nefesh,peligro de vida,medico en shabat,emergencia en shabat,parto en shabat||k92~Peligro de vida en Shabat,k91~Molestias leves,k93~Parto en Shabat,oj328~El enfermo en Shabat

Iom Tov|iom tov,yom tov,yomtov,jaguim,chagim,jag,fiestas,festividades,holidays,fiestas judias,שלוש רגלים,חגים|bavli-beitza,rambam-03|oj495~Hiljot Iom Tov,k98~Iom Tov en el Kitzur,oj530~Jol Hamoed
Rosh Hashaná|rosh hashana,rosh hashanah,ano nuevo,ano nuevo judio,new year,iom hadin,dia del juicio,tishrei,ראש השנה|bavli-rosh-hashana,mishna-19|oj581~Hiljot Rosh Hashaná,k129~Rosh Hashaná en el Kitzur,b:shofar~El shofar
Shofar|shofar,cuerno,tekiot,tekia,toque del shofar|bavli-rosh-hashana|b:shofar~La brajá del shofar,oj585~Las brajot y el toque,r3.59~Hiljot shofar (Rambam)
Elul y selijot|elul,selijot,slijot,selichot,mes de elul,ledavid hashem ori||k128~El mes de Elul,t27.27~LeDavid Hashem Orí
Iom Kipur|iom kipur,yom kippur,yom kipur,kipur,kippur,dia del perdon,day of atonement,kol nidre,neila,kaparot,יום כיפור|bavli-yoma,mishna-16|oj604~Hiljot Iom Kipur,k131~La víspera de Iom Kipur,k133~Iom Kipur en el Kitzur,m:flauta-iom-kipur
Teshuvá|teshuva,teshuvah,tshuva,arrepentimiento,retorno,volver,perdon,pedir perdon,vidui,confesion,baal teshuva,repentance,תשובה|musar-shaarei-teshuva|r1.37~Hiljot Teshuvá (Rambam),k130~Los diez días de Teshuvá
Sucot|sucot,sukkot,sukkos,sucos,suca,sukkah,cabana,cabanas,fiesta de las cabanas,sjaj,ushpizin,סוכות,סוכה,sukot,sucoth,sukkah,zman simjateinu,otono|bavli-suka,mishna-17|oj625~Hiljot Sucá,k134~La sucá en el Kitzur,b:suca~La brajá de la sucá,oj645~Lulav
Lulav y etrog|lulav,etrog,esrog,arba minim,cuatro especies,four species,hadas,arava|bavli-suka|oj645~Hiljot Lulav,k136~El lulav y el etrog,k137~Cómo se agita,b:lulav~La brajá del lulav
Simjat Torá|simjat tora,simchat torah,simjas tora,shemini atzeret,hakafot,hoshana raba,alegria de la tora||k138~Hoshaná Rabá, Sheminí Atzéret y Simjat Torá,t5.33~Vezot HaBerajá
Janucá|januca,hanukkah,chanukah,hanuka,chanuka,januka,hanuca,januquia,hanukkia,macabeos,iehuda hamacabi,yavan,griegos,milagro del aceite,luces,lights,חנוכה,januka,janukia,chanukkah,hanukah,janucah,janike,janike guelt,levivot,sufganiot,sevivon,dreidel,perinola,8 dias,ocho dias||b:januca~Las brajot de las velas,oj670~Hiljot Janucá,k139~Janucá en el Kitzur,g:bavli-shabat.21b~«¿Qué es Janucá?» (Guemará),r3.95~Meguilá y Janucá (Rambam),#/januca~Janucá en Jabruta
Tu Bishvat|tu bishvat,tu beshvat,tu bshvat,ano nuevo de los arboles,arboles,siete especies,shivat haminim|bavli-rosh-hashana|b:haetz~Haetz,k51~Brajot de las frutas
Purim|purim,mishloaj manot,mishloach manot,matanot laevionim,seudat purim,disfraz,adar,פורים,porim,puryim,hamantashen,oznei haman,mascaras,ad delo iada,emborracharse|bavli-meguila,tanaj-34,mishna-21|oj686~Hiljot Purim,k141~La lectura de la Meguilá,k142~Mishloaj manot y la seudá,b:meguila~Las brajot de la Meguilá
Pésaj|pesaj,pesach,pascua,passover,peisaj,pesaj judio,fiesta de la libertad,nisan,פסח|hagada-pesaj,bavli-pesajim,mishna-14|oj429~Hiljot Pésaj,k111~Revisar el jametz,k114~Venta del jametz,k119~El Séder
Séder de Pésaj|seder,seder de pesaj,hagada,haggada,haggadah,hagada de pesaj,ma nishtana,cuatro preguntas,cuatro copas,cuatro hijos,afikoman,maror,jad gadia,daienu,dayenu,הגדה|hagada-pesaj|h:kadesh~Kadesh: empieza el Séder,h:maguid-ma-nishtana~Ma nishtaná,h:maguid-cuatro-hijos~Los cuatro hijos,h:maguid-daienu~Daienu,h:motzi-matza~Motzí matzá,h:nirtza-jad-gadia~Jad gadiá,k119~Las leyes del Séder
Jametz y matzá|jametz,chametz,hametz,matza,matzah,matzo,leudado,bedikat jametz,biur jametz,levadura,kitniot|bavli-pesajim|k108~La matzá,k111~Bedikat jametz,k112~Biur jametz,k114~Vender el jametz,r3.50~Jametz y matzá (Rambam),m:el-jametz-de-berditchev
Sefirat HaÓmer|omer,sefirat haomer,cuenta del omer,sefira,counting the omer,lag baomer,49 dias||k120~La cuenta del Ómer,oj489~Shulján Aruj sobre el Ómer,h:nirtza-omer~La cuenta en la Hagadá,m:trece-anos-en-la-cueva
Shavuot|shavuot,shavuos,pentecostes,fiesta de las semanas,tikun leil shavuot,שבועות,chag shavuot,shabuot,shevuot,shavuoth,bikurim,comer lacteos|tanaj-31|t2.20~Los Diez Mandamientos,oj494~Shavuot en el Shulján Aruj
Tres semanas y Tishá BeAv|tisha beav,tisha bav,9 de av,nueve de av,tres semanas,three weeks,bein hametzarim,17 de tamuz,diecisiete de tamuz,destruccion del templo,jurban,churban,תשעה באב|tanaj-32,midrash-08|oj549~Hiljot Tishá BeAv,k122~Las tres semanas,k124~Tishá BeAv en el Kitzur,k126~Recuerdo de la destrucción,g:bavli-guitin.55b~La destrucción en la Guemará,m:kamtza-y-bar-kamtza
Ayunos|ayuno,ayunos,taanit,taanis,fast,fasting,10 de tevet,diez de tevet,asara betevet,ayuno de guedalia,ayuno de ester|bavli-taanit,mishna-20|oj562~Hiljot ayunos,k121~Los ayunos en el Kitzur
Rosh Jódesh|rosh jodesh,rosh chodesh,luna nueva,mes nuevo,mes hebreo,calendario,calendario hebreo,kidush levana,halel,hallel,ano bisiesto||oj417~Hiljot Rosh Jódesh,k97~Rosh Jódesh y kidush levaná,r3.71~La santificación del mes (Rambam),#/diario~El día de hoy

Tefilá|tefila,tefilah,tfila,rezo,rezar,oracion,orar,plegaria,plegarias,prayer,pray,davenen,davening,sidur,siddur,majzor,avoda shebalev,תפילה,סידור,plegar,rezar en hebreo,como rezar,daven,davening,nusaj,kavana,concentracion,sidur jabad,rezo judio|sidur-jabad,sidur-ashkenaz,sidur-sefard,sidur-edot,bavli-berajot|#/tefila/shajarit~Shajarit,#/tefila/minja~Minjá,#/tefila/maariv~Maariv,oj89~Hiljot Tefilá,k18~La Amidá en el Kitzur
Shajarit|shajarit,shacharit,shaharit,shajaris,shacharis,tefila de la manana,rezo de la manana,morning prayer,pesukei dezimra,שחרית|sidur-jabad|#/tefila/shajarit~Abrir Shajarit,k12~Prepararse para la tefilá,k14~Pesukei dezimrá
Minjá|minja,mincha,minha,tefila de la tarde,rezo de la tarde,afternoon prayer,מנחה|sidur-jabad|#/tefila/minja~Abrir Minjá,k69~Minjá en el Kitzur,oj232~Minjá en el Shulján Aruj
Maariv|maariv,arvit,arbit,mayriv,tefila de la noche,rezo de la noche,evening prayer,ערבית,מעריב|sidur-jabad|#/tefila/maariv~Abrir Maariv,k70~Arvit en el Kitzur,oj235~Arvit en el Shulján Aruj
Amidá|amida,amidah,shemone esre,shmone esre,shemona esre,shmoneh esrei,dieciocho bendiciones,עמידה,שמונה עשרה|bavli-berajot|s:shajarit-amida~La Amidá de Shajarit,s:minja-amida~La Amidá de Minjá,s:maariv-amida~La Amidá de Maariv,k18~Las leyes de la Amidá
Shemá Israel|shema,shma,shema israel,shma yisrael,kriat shema,krias shma,oie israel,escucha israel,שמע|bavli-berajot|t5.6~El Shemá en la Torá,s:shajarit-kriat-shema~El Shemá en Shajarit,oj58~Hiljot kriat Shemá,k17~El Shemá en el Kitzur,k71~El Shemá antes de dormir
Kadish|kadish,kaddish,cadish,kadish iatom,kadish de duelo,oracion por los muertos,mourners kaddish,קדיש||s:shajarit-kadish-shalem~Kadish shalem,s:kadish-derabanan~Kadish derabanán,k26~El kadish de los deudos,k15~Leyes del kadish
Tajanún|tajanun,tachanun,vidui,nefilat apaim||s:shajarit-tajanun~Tajanún,k22~Las leyes del tajanún
Aleinu|aleinu,alenu,aleinu leshabeaj||s:shajarit-ein-kelokeinu-aleinu~Aleinu en Shajarit,s:maariv-aleinu~Aleinu en Maariv
Minián|minian,minyan,diez hombres,quorum,jazan,chazan,shliaj tzibur||k15~El minián, en el Kitzur,oj55~El minián, en el Shulján Aruj
Sinagoga|sinagoga,beit hakneset,beit knesset,shul,shil,templo,synagogue,beis medrash,casa de estudio||oj150~Hiljot Beit Hakneset,k13~La santidad del Beit Hakneset
Birkat Kohanim|birkat kohanim,birkas kohanim,bendicion sacerdotal,priestly blessing,duchenen,kohen,cohen,kohanim,sacerdote|tanaj-03|oj128~Hiljot Birkat Kohanim,k100~Birkat Kohanim en el Kitzur,t4.6~Las palabras en la Torá
Lectura de la Torá|kriat hatora,krias hatorah,alia,alia a la tora,aliot,aliyah,haftara,maftir,sefer tora,sefer torah,rollo de la tora,torah scroll||oj136~Hiljot lectura de la Torá,k23~La lectura en el Kitzur,k28~El Séfer Torá,yd270~Hiljot Séfer Torá
Modé Aní|mode ani,modeh ani,al despertar,levantarse,despertarse,rutina de la manana,manana||s:mode-ani~Modé aní,k1~Al levantarse,oj1~Shulján Aruj, siman 1
Tefilín|tefilin,tefillin,tfilin,filacterias,phylacteries,ponerse tefilin,rabenu tam,תפילין,tefilim,teflin,tifilin,tefila shel iad,tefila shel rosh|bavli-menajot|b:tefilin~La brajá,s:tefilin~Tefilín en el sidur,oj25~Hiljot Tefilín,k10~Tefilín en el Kitzur,r2.20~Tefilín en el Rambam,m:las-alas-de-elisha
Tzitzit y talit|tzitzit,tzitzis,sisit,zizit,flecos,talit,tallit,tales,tallis,talis,manto,ציצית,טלית|bavli-menajot|b:tzitzit~La brajá del talit,b:talit-katan~Talit katán,oj8~Hiljot Tzitzit,k9~Tzitzit en el Kitzur
Mezuzá|mezuza,mezuzah,mesusa,mezuzot,puerta,poner mezuza,casa nueva,jinukat habait,מזוזה||b:mezuza~La brajá,yd285~Hiljot Mezuzá,k11~Mezuzá en el Kitzur
Kipá|kipa,kippah,kipah,iarmulke,yarmulke,kapel,cubrirse la cabeza,gorro,כיפה||k3~Vestirse y caminar con recato
Lashón hakódesh|hebreo,ivrit,aprender hebreo,leer hebreo,alef bet,alefato,fonetica||#/hebreo~Aprender hebreo desde cero,#/tefila/shajarit~El sidur, con fonética,#/brajot~Brajot con fonética

Brajot|berajot,brajot,brachot,brochos,berachot,braja,beraja,bracha,bendicion,bendiciones,blessing,blessings,que braja se dice,ברכות,ברכה,braha,brajas,berajas,beraca,brocha,birajot,las brajot,birjot hanehenin,birkot|bavli-berajot,mishna-01|#/brajot~Todas las brajot,b:hamotzi~Hamotzí,b:mezonot~Mezonot,b:hagafen~Hagafen,b:haetz~Haetz,b:haadama~Haadamá,b:shehakol~Shehakol,b:shehejeianu~Shehejeianu
Birkat Hamazón|birkat hamazon,birkas hamazon,bircat hamazon,bentchen,benching,bentsh,bendicion despues de comer,despues de comer,grace after meals,zimun,ברכת המזון||b:birkat-hamazon~El texto completo,k44~Birkat Hamazón en el Kitzur,k45~El zimún,oj182~Shulján Aruj
Pan|pan,bread,hamotzi,jala trenzada,sandwich||b:hamotzi~Hamotzí,b:netilat-iadaim~Netilat iadaim,k41~Leyes de Hamotzí
Netilat iadaim|netilat iadaim,netilas yadayim,netilat yadaim,lavado de manos,lavarse las manos,washing hands,neguel vaser,נטילת ידיים||b:netilat-iadaim~La brajá,k40~Antes del pan,k2~Al levantarse,oj157~Hiljot Netilat Iadaim
Frutas y verduras|frutas,fruta,verduras,verdura,manzana,uva,banana,fruit,vegetables,haetz,haadama,naranja,pera,frutilla,papa,tomate,zanahoria,lechuga,sandia,melon,higo,datil,oliva,aceituna,granada||b:haetz~Haetz, frutas del árbol,b:haadama~Haadamá, de la tierra,k52~Diferencia entre las dos,oj202~Brajot de las frutas
Vino|vino,wine,hagafen,jugo de uva,iain nesej,yayin nesech,stam ieinam,mevushal||b:hagafen~Hagafen,k49~Brajá del vino,k47~Vino de no judíos,yd123~Hiljot iain nésej
Galletitas, torta y pastas|galletitas,torta,tortas,pasta,fideos,pizza,mezonot,cake,cookies,al hamijia,meein shalosh,galleta,galletita,alfajor,factura,medialuna,tallarines,ravioles,cereal,cereales,arroz,panqueque||b:mezonot~Mezonot,b:al-hamijia~Al hamijiá,k48~Leyes de mezonot
Agua, carne y otros|agua,carne,huevo,pescado,leche,golosinas,gaseosa,shehakol,chocolate,cafe,te,mate,jugo,helado,caramelo,caramelos,dulce,sopa,pollo,cerveza,papas fritas,agua mineral||b:shehakol~Shehakol,b:bore-nefashot~Boré nefashot
Al salir del baño|asher iatzar,asher yatzar,bano,ir al bano,salir del bano||b:asher-iatzar~Asher iatzar,k4~El baño, en el Kitzur
Naturaleza|arco iris,arcoiris,rainbow,trueno,truenos,rayo,relampago,relampagos,tormenta,lluvia,thunder,sol,luna,mar,montana,estrellas,naturaleza,cielo,terremoto,flores||b:keshet~Al ver un arco iris,b:truenos~Al escuchar truenos,b:relampagos~Al ver relámpagos,k60~Brajot de lo que se ve
Ropa y cosas nuevas|ropa nueva,shehejeianu,shehecheyanu,cosa nueva,comprar algo nuevo,estrenar,buena noticia||b:shehejeianu~Shehejeianu,b:hatov-vehametiv~Hatov vehametiv,k59~Leyes de shehejeianu
Viajes|viaje,viajar,viajes,travel,avion,auto,ruta,tefilat haderej,tefilas haderech,oracion del viajero,travelers prayer,barco,vacaciones,camino,colectivo,aeropuerto||k68~Tefilat hadérej y las leyes del viaje
Agradecer un milagro|hagomel,birkat hagomel,milagro,milagros,salvarse,agradecer,agradecimiento,gracias,gratitud||k61~Birkat hagomel,t27.100~Mizmor letodá

Kashrut|kashrut,kosher,casher,kasher,kashrus,cashrut,comida kosher,comida casher,alimentos permitidos,taref,treif,כשרות,כשר,cocher,casherut,casrut,comer,comida,que puedo comer,no kosher,hashgaja,hechsher|bavli-julin,shulchan-aruj-yore-dea,rambam-05|yd87~Carne con leche,yd1~Shejitá,k46~Comidas prohibidas,t3.11~Los animales permitidos,r5.23~Comidas prohibidas (Rambam)
Carne con leche|carne con leche,carne y leche,basar bejalav,basar bechalav,milk and meat,milchig,fleishig,leche y carne,esperar entre carne y leche,בשר בחלב,hamburguesa,cheeseburger,hamburguesa con queso,queso,manteca,parve,pareve,6 horas,seis horas|bavli-julin|yd87~Hiljot basar bejalav,yd89~Cuánto se espera,k46~Kitzur, siman 46
Shejitá|shejita,shechita,shojet,shochet,faena,matanza,cuchillo,שחיטה,matar animales,matar un animal,matar,slaughter,terefa,terefot|bavli-julin,mishna-43|yd1~Hiljot Shejitá,r5.40~Shejitá (Rambam)
Mezclas|taaruvot,taarovet,mezcla,mezclas,bitul,batel beshishim,uno en sesenta,60||yd98~Hiljot mezclas,yd109~Bitul berov
Animales kosher|animales puros,animales kosher,cerdo,chancho,camello,pig,aves,peces,pescado kosher,aletas y escamas,insectos,bichos,langosta||t3.11~La lista en la Torá,yd79~Animales,yd82~Aves,yd83~Peces,yd84~Insectos
Sangre y salado|sangre,salado de la carne,melija,melicha,kasherizar carne,higado||yd69~Hiljot melijá,k36~El salado en el Kitzur,yd65~Sangre
Utensilios|kelim,utensilios,platos,ollas,tevilat kelim,tevilas keilim,kasherizar,kasher la cocina,cocina,hagala,horno||b:tevilat-kelim~La brajá de tevilat kelim,k37~Tevilat kelim en el Kitzur,yd120~Hiljot kelim,k116~Kasherizar para Pésaj
Jalá|jala,challah,halla,hafrashat jala,separar jala,masa||b:jala~La brajá,yd322~Hiljot Jalá,k35~Jalá en el Kitzur
Leche y pan de no judíos|jalav israel,cholov yisroel,jalav,pat akum,pat israel,bishul akum,comida de no judios||yd112~Pan, leche y cocina,k38~Kitzur, siman 38
Diezmos|maaser,maasrot,terumot,trumot,diezmo,diezmos,tithe,leket shijeja,bikurim|mishna-06,mishna-07,mishna-08,rambam-07|yd331~Terumot y maasrot,k34~Tzedaká y maaser
Shemitá|shemita,shmita,ano sabatico,sabatico,iovel,jubileo,pruzbul,prosbul|mishna-05|r7.73~Shemitá y Iovel (Rambam),k180~La remisión de deudas,t3.25~En la Torá
Shaatnez|shaatnez,shatnez,lana y lino,kilaim,injertos,mezcla de semillas|mishna-04|yd298~Shaatnez,k176~Shaatnez en el Kitzur,k174~Injertos

Casamiento|casamiento,boda,matrimonio,casarse,jupa,chuppah,huppa,jatuna,chasuna,wedding,marriage,novio,novia,jatan,kala,sheva brajot,siete bendiciones,anillo,ketuba,kesuba,חתונה,חופה,jupa y kidushin,casorio,comprometerse,compromiso,tnaim,badeken,romper la copa,romper un vaso|bavli-kidushin,bavli-ketubot,shulchan-aruj-even-haezer,rambam-04|b:carta-rebe-jupa~Carta del Rebe para la jupá,k147~La jupá,k149~Sheva brajot,k146~El ayuno de los novios,eh26~Hiljot Kidushín,k145~La mitzvá de casarse
Pareja y shalom bait|shalom bait,shalom bayis,pareja,esposo,esposa,marido,mujer,convivencia,amor de pareja,shiduj,shidduch,noviazgo,pelea,peleas,amor,novios,encontrar pareja,alma gemela,zivug,basherte|bavli-kidushin|k145~El matrimonio en el Kitzur,t28.31~Éshet jáil
Divorcio|divorcio,guet,get,divorce,separacion,guerushin,aguna|bavli-guitin,mishna-29|eh119~Hiljot Guitín,r4.26~Divorcio (Rambam)
Pureza familiar|taharat hamishpaja,taharas hamishpacha,pureza familiar,nida,niddah,mikve,mikveh,mikva,tevila,family purity,טהרת המשפחה,מקווה|bavli-nida,mishna-57,mishna-58|yd183~Hiljot Nidá,yd201~Mikvaot,k153~Nidá en el Kitzur,k162~La tevilá
Recato|tzniut,tznius,recato,modestia,modesty,ijud,yichud,shomer neguia||k3~Vestirse con recato,k152~Ijud,eh21~Even HaEzer, siman 21
Hijos|hijos,ninos,tener hijos,pru urvu,fertilidad,embarazo,parto,nacimiento,bebe,children,quedar embarazada,embarazada,esteril,familia,familia numerosa,hija,hijo||eh1~Pru urvú,k93~El parto en Shabat,t8.1~La tefilá de Jana,k165~Educar a los hijos
Educación|educacion,jinuj,chinuch,educar,escuela,ensenar a los hijos,jeder,education||k165~Jinuj en el Kitzur,yd245~Los maestros,t28.22~«Educá al joven según su camino»
Brit milá|brit,brit mila,bris,bris milah,circuncision,mila,mohel,berit,sandak,ברית מילה||yd260~Hiljot milá,k163~Brit milá en el Kitzur,t1.17~El pacto con Abraham,r2.44~Milá (Rambam)
Pidión habén|pidion haben,pidyon haben,rescate del primogenito,primogenito,bejor|bavli-bejorot|yd305~Hiljot pidión habén,k164~En el Kitzur
Bar y bat mitzvá|bar mitzva,bar mitzvah,bat mitzva,bat mitzvah,13 anos,trece anos,mayoria de edad||k10~Los tefilín,oj55~Desde cuándo se cuenta para el minián,k165~Educación en las mitzvot
Padres|padres,padre,madre,papa,mama,honrar a los padres,kibud av,kibud av vaem,honor your parents,respeto a los padres,כיבוד אב||yd240~Hiljot kibud av vaem,k143~Honrar a los padres,m:dama-ben-netina,m:las-manos-de-rabi-tarfon
Maestros y sabios|rav,rabino,rabinos,rabbi,maestro,respeto al rav,kavod harav,talmid jajam,sabios||yd242~Honrar al rav,k144~Honrar al maestro y a los sabios
Conversión|conversion,guiur,giyur,guer,converso,convertirse,convert,ger,prosélito,proselito|tanaj-31|yd268~Hiljot guerim,r5.13~El guiur en el Rambam,m:onkelos-y-los-soldados,m:en-un-solo-pie

Duelo|duelo,avelut,aveilus,avel,muerte,muerto,fallecimiento,fallecer,shiva,shive,sheloshim,luto,mourning,entierro,entierros,cementerio,levaya,levaia,keria,אבלות,velorio,velar,tumba,lapida,matzeva,sepultura,consuelo,nijum avelim,condolencias,pesame||k204~Cuándo empieza el duelo,k195~La keriá,k199~El entierro,k207~Consolar a los deudos,k208~Lo prohibido en la shivá,yd340~Shulján Aruj, keriá y duelo,b:daian-haemet~Daián haemet,r14.56~Duelo (Rambam)
Iortzait|iortzait,yahrzeit,yortzeit,aniversario de fallecimiento,azkara,hilula,izkor,yizkor||k221~El día del iortzait,k26~El kadish de los deudos
Mundo venidero|mundo venidero,olam haba,olam habá,gan eden,paraiso,infierno,guehinom,gehenom,despues de la muerte,alma,almas,neshama,resurreccion,tejiat hametim,afterlife,עולם הבא,cielo,guehinam,juicio despues de la muerte,vida despues de la muerte,recompensa y castigo|bavli-sanhedrin|g:bavli-sanhedrin.90a~Todo Israel tiene parte en el Olam Habá,r1.37~Hiljot Teshuvá (Rambam)
Mashíaj|mashiaj,moshiach,mesias,messiah,gueula,geula,redencion,redemption,tercer templo,fin de los dias,משיח,גאולה,fin del mundo,final de los tiempos,profecia del mashiaj,gog umagog,era mesianica|bavli-sanhedrin|r14.70~Reyes y guerras (Rambam),g:bavli-sanhedrin.97a~La época del Mashíaj (Guemará),t12.11~La profecía de Ieshaiahu
Beit Hamikdash|beit hamikdash,beis hamikdash,templo de jerusalem,templo sagrado,kotel,muro de los lamentos,jerusalem,ierushalaim,yerushalayim,har habait,temple,בית המקדש,kohen gadol,sumo sacerdote,altar,mizbeaj,ketoret,incienso,segundo templo|mishna-50,mishna-49,rambam-08|t10.6~El Templo de Shlomó,t27.122~Me alegré cuando me dijeron
Tierra de Israel|israel,eretz israel,tierra prometida,tierra santa,holy land,hebron,vivir en israel,aliya,sionismo,jeruslem,galilea,tzfat,safed,tiberiades,exilio,galut|rambam-07|t5.8~Una tierra buena,t27.126~Shir hamaalot,m:el-viaje-a-eretz-israel

Estudio de la Torá|talmud tora,talmud torah,estudiar tora,estudio,estudiar,limud tora,torah study,jabruta,javruta,chavruta,תלמוד תורה||yd246~Hiljot Talmud Torá,k27~El estudio en el Kitzur,r1.18~Talmud Torá (Rambam),#/planes~Armar un plan de estudio,m:rabi-akiva-y-rajel
Tzedaká|tzedaka,tzedakah,sedaka,zedaka,caridad,charity,ayudar,ayuda a los pobres,pobres,pobre,donar,donacion,צדקה|mishna-02,bavli-bava-batra|yd247~Hiljot Tzedaká,k34~Tzedaká en el Kitzur,r7.11~Regalos a los pobres (Rambam),m:el-amor-de-sasov
Bondad|guemilut jasadim,gemilut chasadim,jesed,chesed,bondad,buenas acciones,favores,invitados,hajnasat orjim,hospitalidad,kindness,voluntariado,generosidad,compartir,amigo,amigos,amistad,ayudar a otros||t1.18~Abraham recibe invitados,k179~Prestar a quien necesita,k193~Visitar enfermos
Amor al prójimo|ahavat israel,ahavas yisroel,amor al projimo,ama a tu projimo,veahavta lereaja kamoja,love your neighbor,unidad||g:jasidut-tania.37~Tania, capítulo 32,t3.19~«Amarás a tu prójimo»,m:en-un-solo-pie,m:la-gota-y-la-piedra~La gota y la piedra
Lashón hará|lashon hara,loshon hora,hablar mal,chisme,chismes,rejilut,rechilus,gossip,cuidar la boca,shmirat halashon,לשון הרע,insultar,insulto,malas palabras,critica,criticar,secretos,verguenza,avergonzar||k30~Chismes y lashón hará,t3.13~La tzaráat,t27.34~«Cuidá tu lengua del mal»
Verdad y mentira|mentira,mentir,verdad,emet,engano,enganar,robar la confianza,gueneivat daat,lie,truth,onaa||k62~No engañar al vender,k63~No lastimar con palabras,jm227~Onaá
Enojo y paciencia|enojo,enojarse,ira,bronca,paciencia,anger,savlanut,rencor,venganza,odio,celos,envidia,resentimiento,perdonar,pelearse,machloket,majloket,discusion||k29~Las midot,r1.11~Deot (Rambam),k30~No vengarse ni guardar rencor
Humildad y orgullo|humildad,orgullo,anava,gaava,soberbia,humility,pride|musar-orjot-tzadikim|k29~Las midot,m:los-dos-bolsillos,m:el-recipiente-de-barro
Alegría|alegria,simja,simcha,felicidad,feliz,joy,happiness,tristeza,triste,depresion,animo||k31~Todo en nombre del Cielo,t27.100~Sirvan a Hashem con alegría,g:mishna-40.4~¿Quién es rico? El que se alegra con lo que tiene
Confianza en Hashem|bitajon,bitachon,confianza,trust,preocupacion,ansiedad,miedo,angustia,problemas,momento dificil,ayuda de dios,esperanza,dudas,crisis,fuerza,animo,animarse,tranquilidad,paz,shalom,stress,estres,problema|musar-jovot-halevavot|t27.23~Hashem es mi pastor,t27.121~¿De dónde vendrá mi ayuda?,t27.20~En el día de angustia,m:todo-es-para-bien,m:gam-zu-letova
Temor y amor a Hashem|irat shamaim,yirat shamayim,temor a dios,amor a dios,ahavat hashem,cercania a hashem,devekut|musar-mesilat-iesharim,jasidut-tania|r1.1~Fundamentos de la Torá (Rambam),t5.6~«Amarás a Hashem»

Trabajo y dinero|trabajo,parnasa,parnassah,dinero,negocio,negocios,comercio,sueldo,empleado,patron,money,business,vender,comprar,plata,guita,ganar plata,laburo,riqueza,rico,pobreza,sustento,ganarse la vida,exito|bavli-bava-metzia,shulchan-aruj-joshen-mishpat|k62~Leyes de comercio,k185~El trabajador,jm331~Contratar trabajadores
Préstamos e interés|prestamo,prestamos,prestar,ribit,ribis,interes,intereses,usura,heter iska,deuda,deudas,loan,interest,ריבית|bavli-bava-metzia|yd159~Hiljot ribit,k65~Ribit en el Kitzur,k66~Heter iska,k179~La mitzvá de prestar,jm39~Hiljot préstamos
Objetos perdidos|objetos perdidos,hashavat aveida,hashavas aveidah,encontrar algo,perdi algo,lost and found,elu metziot,השבת אבידה|bavli-bava-metzia|g:bavli-bava-metzia.21a~Elu metziot,jm259~Hiljot objetos perdidos,k187~En el Kitzur
Robo|robo,robar,ladron,hurto,gueneiva,gezel,theft,stealing|bavli-bava-kama|k182~Robo y hurto,jm348~Hiljot gueneivá,jm359~Hiljot guezeilá
Daños|dano,danar,golpear,lastimar,violencia,buey que cornea,damages,nezikin|bavli-bava-kama,mishna-31,rambam-11|jm378~Hiljot daños,k183~Daños a la propiedad,k184~Lesiones
Juicios y testigos|juez,jueces,juicio,juicios,tribunal,beit din,beis din,sanhedrin,testigo,testigos,court,din tora|bavli-sanhedrin,bavli-makot,rambam-14|jm1~Hiljot daianim,jm28~Testimonio,k181~Litigios en el Kitzur
Herencia|herencia,herencias,testamento,ierusha,yerusha,inheritance|bavli-bava-batra|jm276~Hiljot herencias,r13.65~Herencias (Rambam)
Vecinos y socios|vecino,vecinos,socio,socios,sociedad,neighbors,partners|bavli-bava-batra|jm153~Daños entre vecinos,jm176~Sociedades
Promesas y juramentos|promesa,promesas,voto,votos,neder,nedarim,juramento,jurar,shevua,hatarat nedarim,vow,oath,bli neder|bavli-nedarim,bavli-shevuot|yd203~Hiljot nedarim,k67~Votos en el Kitzur

Salud|salud,cuerpo,cuidar el cuerpo,dieta,dormir,ejercicio,fumar,health||k32~Cuidar el cuerpo,k33~Cosas peligrosas,k190~Evitar peligros
Enfermos|enfermo,enfermos,enfermedad,bikur jolim,bikur cholim,visitar enfermos,refua,refua shelema,curacion,sanacion,medico,healing,sick,רפואה,cura,curar,dolor,hospital,operacion,cirugia,tehilim por un enfermo,mi sheberaj||t27.20~Tehilim 20,t27.121~Tehilim 121,t27.130~Tehilim 130,k192~El enfermo y el médico,k193~Visitar enfermos,yd335~Hiljot bikur jolim
Animales|animales,mascota,mascotas,perro,gato,tzaar baalei jaim,crueldad con animales,sufrimiento animal,animals||k191~No hacer sufrir a los animales,k87~Los animales en Shabat,m:el-ternero-y-las-comadrejas,m:el-burro-de-rabi-pinjas
Nido de pájaros|shiluaj haken,shiluach haken,nido,pajaros,bird nest||yd292~Hiljot shilúaj hakén,t5.22~En la Torá
Idolatría y magia|idolatria,avoda zara,avodah zarah,idolos,magia,brujeria,astrologia,horoscopo,adivinacion,tarot,ajin hara,ain hara,mal de ojo,cinta roja,avodá zará|bavli-avoda-zara,mishna-38|yd139~Hiljot avodá zará,yd179~Adivinación y magia,k166~Kitzur, siman 166,r1.25~Idolatría (Rambam)
Tatuajes|tatuaje,tatuajes,tattoo,tatoo,ketovet kaaka,piercing||yd180~Shulján Aruj,k169~Tatuajes en el Kitzur
Barba y pelo|barba,afeitarse,afeitar,peiot,payot,payos,peies,corte de pelo,pelo,beard,shave||yd181~Shulján Aruj,k170~Barba y peiot en el Kitzur
Ropa|ropa,vestimenta,vestirse,lo ilbash,ropa de hombre,ropa de mujer,clothes||k3~Cómo vestirse,yd182~Ropa del otro sexo,yd298~Shaatnez
Sueños|sueno,suenos,sonar,dreams,interpretacion de suenos,hatavat jalom|bavli-berajot|g:bavli-berajot.55a~Los sueños en la Guemará,t1.41~Los sueños del faraón,oj220~Un mal sueño
Ángeles y demonios|angel,angeles,malaj,demonio,demonios,shedim,dibuk,ashmedai,angels,demons|kabala-shaar-hagilgulim|m:ashmedai-y-el-shamir,m:el-shed-de-siete-cabezas,m:el-besht-y-el-dibuk,m:el-cuchillo-del-angel
Dormir|antes de dormir,noche,acostarse,kriat shema al hamita,bedtime,hamapil||k71~La noche y el Shemá de dormir,oj239~Shulján Aruj
Mujeres|mujer judia,mujeres en la tora,mitzvot de la mujer,women||b:nerot-shabat~Las velas,b:jala~Jalá,k162~La tevilá,t7.4~Devorá,t8.1~Jana,t28.31~Éshet jáil

Tzadikim|biografia,biografias,vida de tzadikim,vidas,quien fue,quien era,tzadikim,tzadik,iortzait,yahrzeit,yortzait,hilula,צדיקים,יארצייט||#/tzadikim~La vida de los tzadikim,#/maasiot~Historias de tzadikim
Historias|historia,historias,maase,maasiot,maises,mases,cuento,cuentos,relatos,stories,tzadik,tzadikim,milagros de tzadikim,para contar,מעשיות|ein-iaakov,jasidut-shivjei-habesht|#/maasiot~Las 150 historias,m:flauta-iom-kipur,m:kamtza-y-bar-kamtza,m:rabi-akiva-y-rajel,m:el-principe-pavo
Rabí Akiva|rabi akiva,rabbi akiva,akiva,akiba|bavli-berajot|m:rabi-akiva-y-rajel,m:todo-es-para-bien,m:la-gota-y-la-piedra,g:bavli-berajot.61b~Rabí Akiva y el Shemá
Hilel y Shamai|hilel,hillel,shamai,shammai,beit hilel,beit shamai,no hagas a otro,lo que no te gusta|mishna-40|m:en-un-solo-pie,m:hilel-en-el-techo,g:bavli-shabat.31a~Las historias de Hilel (Guemará),g:mishna-40.1~«Si yo no soy para mí…»
Rabí Najman|rabi najman,najman,nachman,breslov,breslev,rebe najman||m:el-principe-pavo,m:el-sabio-y-el-simple
Vort para la mesa|dvar tora,dvar torah,devar tora,vort,idea para la mesa,ensenanza,ensenanzas,ensenanza diaria,frase,frases,lección,leccion,para la mesa de shabat,idea,mensaje,discurso,palabras de tora|mishna-40|#/ensenanzas~Enseñanzas,#/diarias~Enseñanzas diarias,#/maasiot~Historias para contar
Estudio diario|jitas,chitas,hitas,estudio diario,estudio de hoy,hoy,hoy jitas,rambam diario,daily study,shiurim,shiur,חתת,diario,todos los dias,plan diario,rutina,racha,hayom yom|jasidut-tania|#/diario~Jitas y Rambam de hoy,#/diarias~Enseñanza del día,#/planes~Planes de estudio
Por dónde empezar|empezar,por donde empiezo,por donde empezar,principiante,basico,nuevo,start,beginner,no se nada,quiero aprender|tanaj-01,mishna-40,kitzur-shulchan-aruj,musar-mesilat-iesharim|#/diario~Un poquito por día,#/maasiot~Historias cortas,#/brajot~Las brajot de todos los días,#/planes~Armar un plan
`;
  /* ---------- Comparar palabras ---------- */
  const J = () => window.Jabruta, X = () => J().x;
  const norma = (s) => String(s || "").replace(/[֑-ׇ]/g, "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[״׳"'’`]/g, "").replace(/[.,;:!?¿¡()«»\-–—·/]/g, " ").replace(/\s+/g, " ").trim();
  // Palabras que no dicen nada del tema
  const VACIAS = new Set("el la los las lo un una unos de del al y o en con para por sobre que cual cuales como es son se hay me mi tu su quiero buscar busco leer ver libro libros sefer the of and to in for about what is how how do i a an book books read hiljot hilchot hilchos hiljos leyes ley laws halajot halachot masejet masechet masechta tratado parashat parshat parasha parsha perashat של על את ספר הלכות מסכת פרשת".split(" "));
  function limpia(q) { const p = norma(q).split(" ").filter((w) => !VACIAS.has(w)); return p.length ? p.join(" ") : norma(q); }
  // Cómo suena: junta las distintas maneras de pasar el hebreo a letras latinas (jalá, challah, hala…)
  const memo = new Map();
  function suena(s) {
    if (memo.has(s)) return memo.get(s);
    const r = s.split(" ").map((w) => (/[א-ת]/.test(w) ? w : w.replace(/sch|sh/g, "S").replace(/tz|ts|cz/g, "z").replace(/kh|ch/g, "j").replace(/ph/g, "f").replace(/th/g, "t").replace(/ck|qu|q/g, "k").replace(/c(?=[ei])/g, "s").replace(/c/g, "k").replace(/gu(?=[ei])/g, "g")
      .replace(/ou|oo/g, "u").replace(/ei|ey|ee/g, "e").replace(/([a-zS])[jhx]+(?=[aeiou])/g, "$1J").replace(/[jhx]/g, "").replace(/[wv]/g, "b").replace(/y/g, "i").replace(/(.)\1+/g, "$1").replace(/m$/, "n"))).join(" ").trim();
    memo.set(s, r); return r;
  }
  function parecido(a, b, tope) { // distancia entre dos palabras, cortando cuando se pasa del tope
    if (Math.abs(a.length - b.length) > tope) return tope + 1;
    let f = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const n = [i]; let min = i;
      for (let j = 1; j <= b.length; j++) { n[j] = Math.min(f[j] + 1, n[j - 1] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); min = Math.min(min, n[j]); }
      if (min > tope) return tope + 1; f = n;
    }
    return f[b.length];
  }
  const entera = (frase, parte) => (" " + frase + " ").includes(" " + parte + " ");
  // De 0 a 100: cuánto se parece lo que escribió a una palabra de referencia
  function puntos(q, a) {
    if (!q || !a) return 0;
    if (q === a) return 100;
    if (q.length >= 3 && a.startsWith(q)) return 84 - Math.min(10, (a.length - q.length) / 3);
    if (a.length >= 3 && entera(q, a)) return 72 + Math.min(8, a.length / 3);
    const pq = q.split(" "), pa = a.split(" ");
    if (q.length >= 3 && pq.every((w) => pa.some((x) => x.startsWith(w)))) return 66;
    const sq = suena(q), sa = suena(a);
    if (sq.length >= 3 && sq === sa) return 92;
    if (sq.length >= 2 && sq === sa && Math.min(q.length, a.length) >= 4 && parecido(q, a, 2) <= 2) return 88;
    if (sq.length >= 4 && sa.startsWith(sq)) return 62;
    if (sa.length >= 4 && entera(sq, sa)) return 60;
    if (q.length >= 5 && a.length >= 5 && !/ /.test(q + a) && parecido(q, a, q.length >= 8 ? 2 : 1) <= (q.length >= 8 ? 2 : 1)) return 54;
    return 0;
  }

  /* ---------- Diccionario ---------- */
  let temas = null, obrasTit = null, obrasN = 0;
  const lista = () => (temas = temas || TEMAS.split("\n").filter((l) => l.includes("|")).map((l) => {
    const [n, pal, obras, lug] = l.split("|");
    return { n, pal: [...new Set([n, ...pal.split(",")].map(norma).filter(Boolean))], obras: obras.split(",").map((x) => x.trim()).filter(Boolean),
      lug: (lug || "").split(/,(?=(?:oj|yd|eh|jm|k|r|t)\d|[shbmg]:|#\/)/).map((x) => x.trim()).filter(Boolean) };
  }));
  const todas = () => X().obras().concat(window.COMENTARIOS || []);
  function expandir(l) {
    const T = todas(), ya = new Set(), out = [];
    const mete = (o) => { if (o && !ya.has(o.id)) { ya.add(o.id); out.push(o); } };
    l.forEach((k) => {
      const r = k.match(/^(.*-)(\d+)\.\.(\d+)$/);
      if (r) for (let i = +r[2]; i <= +r[3]; i++) { const id = r[1] + String(i).padStart(r[2].length, "0"); mete(T.find((o) => o.id === id)); }
      else if (k.endsWith("*")) T.filter((o) => o.id.startsWith(k.slice(0, -1))).forEach(mete);
      else mete(T.find((o) => o.id === k));
    });
    return out;
  }
  let extra = null; // brajot e historias, para mostrar su nombre
  const cargarExtra = () => (extra = extra || Promise.all([fetch("data/brajot.json").then((r) => r.json()).catch(() => null), window.Extras.cargarMaasiot().catch(() => null)]).then(([b, m]) => ({
    b: Object.fromEntries(((b && b.brajot) || []).map((x) => [x.id, x])), m: Object.fromEntries((Array.isArray(m) ? m : (m && (m.maasiot || m.items)) || []).map((x) => [x.id, x])) })));
  const SA = { oj: "shulchan-aruj-oraj-jaim", yd: "shulchan-aruj-yore-dea", eh: "shulchan-aruj-even-haezer", jm: "shulchan-aruj-joshen-mishpat" };
  function lugar(cod, tema, E) {
    const i = cod.indexOf("~"), c = i < 0 ? cod : cod.slice(0, i), txt = i < 0 ? "" : cod.slice(i + 1), es = X().prefs.idiomaApp === "es", nom = J().nom;
    let ob = null, sec = null, m;
    if (c.startsWith("#/")) return { t: txt || c, sub: "", href: c, ic: "app" };
    if (c.startsWith("b:")) { const x = E.b[c.slice(2)]; return x && { t: es && txt ? txt : nom(x.t), sub: { es: "Brajá", en: "Blessing", he: "ברכה" }[X().prefs.idiomaApp] + (x.cuando ? " · " + nom(x.cuando) : ""), href: "#/brajot/" + x.id, ic: "app" }; }
    if (c.startsWith("m:")) { const x = E.m[c.slice(2)]; return x && { t: x.t, sub: { es: "Historia", en: "Story", he: "מעשה" }[X().prefs.idiomaApp] + (x.quien ? " · " + x.quien : ""), href: "#/maasiot/" + x.id, ic: "app" }; }
    if ((m = c.match(/^(oj|yd|eh|jm)(\d+)$/))) { ob = SA[m[1]]; sec = m[2]; }
    else if ((m = c.match(/^k(\d+)$/))) { ob = "kitzur-shulchan-aruj"; sec = m[1]; }
    else if ((m = c.match(/^r(\d+)\.(\w+)$/))) { ob = "rambam-" + m[1].padStart(2, "0"); sec = m[2]; }
    else if ((m = c.match(/^t(\d+)\.(\d+)$/))) { ob = "tanaj-" + m[1].padStart(2, "0"); sec = m[2]; }
    else if (c.startsWith("s:")) { ob = "sidur-jabad"; sec = c.slice(2); }
    else if (c.startsWith("h:")) { ob = "hagada-pesaj"; sec = c.slice(2); }
    else if ((m = c.match(/^g:([a-z0-9-]+)\.(\w+)$/))) { ob = m[1]; sec = m[2]; }
    const o = todas().find((x) => x.id === ob), s = o && (o.secciones || []).find((x) => x.id === sec);
    if (!s) return null;
    return { t: es && txt ? txt : nom(s.titulo), sub: `${nom(o.titulo)} · ${nom(s.titulo)}`, href: `#/leer/${o.id}/${encodeURIComponent(s.id)}`, o };
  }

  // Índices de los libros (parashiot, perakim, hiljot): también se pueden buscar por nombre
  let est = null;
  const cargarEst = () => (est = est || fetch("data/estructura.json").then((r) => r.json()).then((j) => {
    const L = []; const T = new Map(todas().map((o) => [o.id, o]));
    Object.entries(j).forEach(([id, e]) => {
      const o = T.get(id); if (!o || !e || !Array.isArray(e.g)) return;
      let ant = 0;
      e.g.forEach((g) => {
        const s = (o.secciones || []).find((x) => x.id === String(g[2])); if (!s) return;
        const n = parseInt(g[2], 10); if (e.t === "hiljot" && n < ant) return; ant = n || ant;
        L.push({ o, s, seg: g[3], he: g[0], n: { es: g[6] || g[1], en: g[1], he: g[0] }, pal: [...new Set([g[0], g[1], g[6]].filter(Boolean).map((x) => limpia(x)))], t: e.t });
      });
    });
    return L;
  }).catch(() => []));
  const PESO = { tanaj: 0, guemara: 1, halaja: 2, mishna: 3, jasidut: 4 };

  async function buscar(q) {
    const nq = norma(q), lq = limpia(q);
    if (nq.length < 2) return null;
    const [E, G] = await Promise.all([cargarExtra(), cargarEst()]);
    const pt = (pal) => { let m = 0; for (const a of pal) { m = Math.max(m, puntos(nq, a), lq === nq ? 0 : puntos(lq, a) - 1); if (m >= 100) break; } return m; };
    const T = lista().map((t, i) => ({ t, i, p: pt(t.pal) + (puntos(lq, t.pal[0]) >= 100 ? 5 : 0) })).filter((x) => x.p >= 50).sort((a, b) => b.p - a.p || a.i - b.i);
    const O = titulos(nq, lq, true);
    if (O.length && O[0].p >= 88) for (let i = T.length - 1; i >= 0; i--) if (T[i].p < 60) T.splice(i, 1); // es el nombre de un libro: sin parecidos lejanos
    const mejor = T.length ? T[0].p : 0;
    const fuertes = T.filter((x) => x.p >= Math.max(50, mejor - (mejor >= 90 ? 9 : 14))).slice(0, 3), otros = T.filter((x) => !fuertes.includes(x)).slice(0, 8);
    const usados = new Set();
    const grupos = fuertes.map(({ t }) => ({ n: t.n, obras: expandir(t.obras), lug: t.lug.map((c) => lugar(c, t, E)).filter((x) => x && !usados.has(x.href) && usados.add(x.href)) })).filter((g) => g.obras.length || g.lug.length);
    const partes = G.map((g) => ({ g, p: pt(g.pal) })).filter((x) => x.p >= (mejor >= 90 ? 66 : 54)).sort((a, b) => b.p - a.p || (a.g.o.comenta ? 1 : 0) - (b.g.o.comenta ? 1 : 0) || (PESO[a.g.o.categoria] ?? 9) - (PESO[b.g.o.categoria] ?? 9))
      .map(({ g }) => ({ t: J().nom(g.n), he: g.he, sub: `${J().nom(g.o.titulo)} · ${J().nom(g.s.titulo)}`, o: g.o, href: `#/leer/${g.o.id}/${encodeURIComponent(g.s.id)}${g.seg > 1 ? "?s=" + encodeURIComponent(`${g.o.id}.${g.s.id}.${g.seg}`) : ""}` }))
      .filter((x) => !usados.has(x.href) && usados.add(x.href)).slice(0, 14);
    return { grupos, otros: otros.map((x) => x.t.n), partes, obras: O.map((x) => x.o) };
  }
  // Libros cuyo título suena parecido a lo que escribió
  function titulos(nq, lq, conPuntos) {
    const T = todas();
    if (!obrasTit || obrasN !== T.length) { obrasN = T.length; obrasTit = T.map((o) => ({ o, pal: Object.values(o.titulo || {}).flatMap((v) => { const n = norma(v), u = norma(String(v).split("·").pop()); return n === u ? [n] : [n, u]; }) })); }
    const R = obrasTit.map((x) => ({ o: x.o, p: Math.max(...x.pal.map((a) => Math.max(puntos(nq, a), puntos(lq, a)))) })).filter((x) => x.p >= 54).sort((a, b) => b.p - a.p || (a.o.comenta ? 1 : 0) - (b.o.comenta ? 1 : 0));
    return conPuntos ? R : R.map((x) => x.o);
  }
  // Un nombre suelto → el libro («salmos» → Tehilim), para «salmos 23» o «kiddushin 2b»
  function obraDe(nombre, conDaf) {
    const n = norma(nombre), l = limpia(nombre); if (!n) return null;
    const t = titulos(n, l).filter((o) => !o.comenta), g = conDaf && t.find((o) => /^bavli-/.test(o.id)); if (g) return g;
    let mejor = null, p = 0; lista().forEach((x) => { if (!x.obras.length || /[*]|\.\./.test(x.obras[0])) return; const v = Math.max(...x.pal.map((a) => Math.max(puntos(n, a), puntos(l, a)))); if (v > p) { p = v; mejor = x; } });
    if (t[0] && puntos(l, norma(J().nom(t[0].titulo))) >= p) return t[0];
    return p >= 84 && mejor ? expandir([mejor.obras[0]])[0] : t[0] || null;
  }
  window.Buscador = { buscar, obraDe, temas: () => lista().map((t) => t.n), _: { lista, puntos, suena, lugar, cargarExtra, expandir } };
})();

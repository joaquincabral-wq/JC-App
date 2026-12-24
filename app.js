'use strict';
/* JC App Única V1.7.2 — entreno + nutrición, offline.
   Lee y escribe las claves históricas de JC-Training y Nutrition en el
   mismo origen GitHub Pages, para no perder historial ni pesos. Lo nuevo
   (comidas marcadas, creatina, compra, cintura/fotos) vive en claves
   jcUnified* propias. */
const VERSION='1.7.2';
const DAYS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const HISTORY_KEY='jcTrainingHistoryV1';
const NOTES_KEY='jcTrainingExerciseNotesV1';
const PLAN_KEY='jcTrainingWeeklyPlansV111';
const PLAN_ONCE_KEY='jcTrainingOneWeekPlansV111';
const PLANNED_WEIGHT_KEY='jcTrainingPlannedWeightsV112';
const REST_KEY='jcTrainingExerciseRestV1';
const VARIANT_KEY='jcTrainingExerciseVariantsV110';
const UNIFIED_KEY='jcUnifiedV1';
const PRE_BACKUP_KEY='jcUnifiedPreMigrationBackupV1';
const MIGRATED_KEY='jcUnifiedMigratedV1';

/* Rutina real: [clave histórica, nombre visible, series, reps, descanso s, nota] */
const ROUTINE={
 lunes:{title:'Empuje — pecho y hombros',type:'training',ex:[
  ['Press de banca plano con barra','Press de banca plano con barra',3,8,120,'Mitad lado'],
  ['Press inclinado mancuernas','Press inclinado mancuernas',3,10,120,''],
  ['Elevaciones laterales','Elevaciones laterales en polea unilateral',4,24,75,'Por detrás'],
  ['Press militar máquina/Smith','Press militar máquina/Smith',2,10,120,'Mitad lado'],
  ['Tríceps cuerda','Tríceps cuerda',3,12,75,''],
  ['Tríceps sobre cabeza','Tríceps sobre cabeza',2,24,75,'Con polea y cuerda. Individual, 12 por lado'],
  ['Crunch en polea','Crunch en polea',3,20,90,'']]},
 martes:{title:'Tracción — espalda y bíceps',type:'training_high',ex:[
  ['Jalón pronado abierto','Jalón pronado abierto',3,10,120,''],
  ['Remo con pecho apoyado','Remo con pecho apoyado',3,10,120,'Agarre neutro, palmas mirándose'],
  ['Reverse peck-deck','Reverse peck-deck',3,15,75,'Para hombro'],
  ['Jalón brazos rectos','Jalón brazos rectos',3,12,75,'Barra recta'],
  ['Curl inclinado','Curl unilateral en polea',3,10,75,'Mancuernas de 15. Polea 22,5'],
  ['Curl martillo','Curl martillo',3,12,75,'Mitad lado'],
  ['Rueda abdominal','Rueda abdominal',3,15,75,'']]},
 miércoles:{title:'Pierna A — cuádriceps',type:'training_high',ex:[
  ['Prensa','Prensa de piernas',3,10,120,''],['Hack squat','Hack squat',3,10,120,''],
  ['Extensión cuádriceps','Extensión de cuádriceps',3,12,75,''],
  ['Curl femoral sentado','Curl femoral sentado',3,12,90,''],
  ['Gemelos en máquina','Gemelos en máquina',4,15,75,'']]},
 jueves:{title:'Torso — equilibrio',type:'training',ex:[
  ['Press plano mancuernas','Press plano con mancuernas',3,10,120,''],
  ['Jalón neutro/cerrado','Jalón neutro o cerrado',3,10,120,''],
  ['Remo con pecho apoyado','Remo con pecho apoyado',3,10,120,''],
  ['Elevaciones laterales','Elevaciones laterales',3,15,75,''],
  ['Curl bíceps','Curl de bíceps',3,12,75,''],
  ['Tríceps cuerda','Tríceps en polea con cuerda',3,12,75,''],
  ['Flexión lateral en polea','Flexión lateral en polea',3,12,75,'']]},
 viernes:{title:'Pierna B — femoral y glúteos',type:'training_high',ex:[
  ['Hip thrust','Hip thrust',3,10,120,''],
  ['Peso muerto rumano con mancuernas','Peso muerto rumano con mancuernas',3,10,120,'Solo con visto bueno médico/fisio; RIR 3+ y sin progresar carga hasta comprobar tolerancia'],
  ['Curl femoral tumbado','Curl femoral tumbado',3,12,90,''],
  ['Extensión cuádriceps','Extensión de cuádriceps',2,15,75,''],
  ['Gemelos sentado','Gemelos sentado',3,15,75,''],
  ['Elevación de rodillas en silla romana','Elevación de rodillas en silla romana',3,12,75,'']]},
 sábado:{title:'Descanso / carrera opcional',type:'rest',ex:[]},
 domingo:{title:'Descanso / carrera opcional',type:'rest',ex:[]}
};
/* Override Navidad ya programado en JC-Training V1.17.0 */
const CHRISTMAS={
 '2026-12-21':{title:'Pierna A completa',type:'training_high',ex:[['Prensa','Prensa de piernas',3,10,120,''],['Hack squat','Hack squat',2,10,120,''],['Hip thrust','Hip thrust',2,10,120,''],['Curl femoral sentado','Curl femoral sentado',3,12,90,''],['Extensión cuádriceps','Extensión de cuádriceps',2,12,75,''],['Gemelos en máquina','Gemelos en máquina',3,15,75,''],['Elevación de rodillas en silla romana','Elevación de rodillas en silla romana',2,12,75,'']]},
 '2026-12-22':{title:'Torso A — pecho y dorsal',type:'training',ex:[['Press de banca plano con barra','Press de banca plano con barra',3,8,120,'Mitad lado'],['Jalón pronado abierto','Jalón pronado abierto',3,10,120,''],['Press inclinado mancuernas','Press inclinado mancuernas',3,10,120,''],['Remo con pecho apoyado','Remo con pecho apoyado',3,10,120,'Agarre neutro, palmas mirándose'],['Elevaciones laterales','Elevaciones laterales en polea unilateral',3,24,75,'Por detrás'],['Reverse peck-deck','Reverse peck-deck',2,15,75,'Para hombro'],['Tríceps cuerda','Tríceps cuerda',2,12,75,''],['Curl inclinado','Curl unilateral en polea',2,10,75,'Mancuernas de 15. Polea 22,5'],['Crunch en polea','Crunch en polea',2,20,90,'']]},
 '2026-12-23':{title:'Pierna B moderada — última pierna',type:'training_high',ex:[['Hip thrust','Hip thrust',2,10,120,'RIR 3'],['Prensa','Prensa de piernas',2,12,120,'RIR 3'],['Curl femoral tumbado','Curl femoral tumbado',2,12,90,'RIR 2'],['Extensión cuádriceps','Extensión de cuádriceps',2,12,75,'RIR 2'],['Gemelos sentado','Gemelos sentado',2,15,75,'RIR 2']]},
 '2026-12-24':{title:'Torso B — hombro, dorsal y abdomen',type:'flexible',ex:[['Press plano mancuernas','Press plano con mancuernas',3,10,120,''],['Jalón neutro/cerrado','Jalón neutro o cerrado',3,10,120,''],['Press militar máquina/Smith','Press militar máquina/Smith',2,10,120,'Mitad lado'],['Jalón brazos rectos','Jalón brazos rectos',3,12,75,'Barra recta'],['Elevaciones laterales','Elevaciones laterales en polea unilateral',3,24,75,'Por detrás'],['Reverse peck-deck','Reverse peck-deck',2,15,75,'Para hombro'],['Curl martillo','Curl martillo',2,12,75,'Mitad lado'],['Tríceps sobre cabeza','Tríceps sobre cabeza',2,24,75,'Con polea y cuerda. Individual, 12 por lado'],['Rueda abdominal','Rueda abdominal',2,15,75,'']]}
};
const REST_DATES=new Set(['2026-12-25','2026-12-26','2026-12-27','2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03']);
const COMPOUNDS=new Set(['Press de banca plano con barra','Press inclinado mancuernas','Press militar máquina/Smith','Jalón pronado abierto','Remo con pecho apoyado','Jalón neutro/cerrado','Hip thrust','Press plano mancuernas','Prensa','Hack squat']);
const ABS=new Set(['Crunch en polea','Rueda abdominal','Flexión lateral en polea','Elevación de rodillas en silla romana']);

const TARGETS_BEFORE={training:{kcal:2300,p:180,c:240,f:70},training_high:{kcal:2450,p:180,c:275,f:70},cardio:{kcal:2200,p:180,c:190,f:80},rest:{kcal:2150,p:180,c:170,f:83},flexible:{kcal:0,p:180,c:0,f:0}};
const TARGETS_JUNE={training:{kcal:2100,p:180,c:190,f:70},training_high:{kcal:2250,p:180,c:225,f:70},cardio:{kcal:2000,p:180,c:140,f:80},rest:{kcal:1950,p:180,c:120,f:83},flexible:{kcal:0,p:180,c:0,f:0}};
function targetsFor(date,type){
  const base=date>='2027-01-04'?TARGETS_JUNE:TARGETS_BEFORE;
  return base[type]||base.rest;
}
/* Menús Nutrition V9.17.0; desde 2027-01-04, cantidades recortadas en hidratos */
const MENUS={
 lunes:[['Desayuno',['2 huevos','120 ml claras de huevo','60 g avena','250 ml bebida de almendras sin azúcar','100 g arándanos']],['Media mañana',['100 g Quark Milsani bajo en grasas (Aldi)','50 g pan integral','100 g kiwi']],['Comida',['180 g pechuga de pollo','75 g arroz en crudo','300 g verdura','12 g AOVE']],['Merienda',['250 g queso fresco batido 0%','150 g melocotón','15 g pistachos']],['Cena',['220 g merluza','250 g patata','300 g ensalada','15 g AOVE']]],
 martes:[['Desayuno',['60 g crema de arroz ProCao','25 g proteína en polvo','250 ml bebida de almendras sin azúcar','120 g plátano']],['Media mañana',['150 g queso cottage','23 g Pan Wasa Original','100 g kiwi']],['Comida',['140 g ternera magra','55 g pasta en crudo','300 g verdura','15 g AOVE','180 g lentejas cocidas y escurridas']],['Merienda',['200 g queso fresco batido 0%','100 g arándanos','15 g pistachos']],['Cena',['240 g bacalao','300 g patata','300 g ensalada','15 g AOVE']]],
 miércoles:[['Desayuno',['2 huevos','100 ml claras de huevo','70 g pan integral','50 g aguacate','100 g kiwi']],['Media mañana',['150 g queso cottage','23 g Pan Wasa Original','150 g melocotón']],['Comida',['180 g pechuga de pollo','300 g batata en crudo','300 g verdura','12 g AOVE']],['Merienda',['50 g crema de arroz ProCao','20 g proteína en polvo','200 ml bebida de almendras sin azúcar']],['Cena',['220 g dorada','85 g arroz en crudo','300 g ensalada','12 g AOVE']]],
 jueves:[['Desayuno',['60 g avena','25 g proteína en polvo','250 ml bebida de almendras sin azúcar','100 g arándanos','10 g pistachos']],['Media mañana',['80 g pechuga de pavo','50 g pan integral','100 g kiwi']],['Comida',['180 g cinta de lomo','280 g patata','300 g verdura','12 g AOVE']],['Merienda',['160 g queso cottage','150 g melocotón','35 g pan integral','10 g pistachos']],['Cena',['150 g salmón','180 g patata','300 g ensalada']]],
 viernes:[['Desayuno',['2 huevos','120 ml claras de huevo','60 g crema de arroz ProCao','250 ml bebida de almendras sin azúcar','100 g plátano']],['Media mañana',['30 g lomo de pavo Mercadona','60 g pan integral','100 g kiwi']],['Comida',['140 g ternera magra','20 g arroz en crudo','300 g verdura','10 g AOVE','150 g garbanzos cocidos y escurridos']],['Merienda',['150 g queso cottage','100 g arándanos','23 g Pan Wasa Original']],['Cena',['220 g merluza','300 g patata','300 g ensalada','15 g AOVE']]],
 sábado:[['Desayuno',['2 huevos','120 ml claras de huevo','50 g aguacate','70 g pan integral','100 g kiwi']],['Comida',['220 g pechuga de pollo','230 g patata','300 g verdura','15 g AOVE']],['Merienda',['200 g queso cottage','100 g arándanos','20 g pistachos']],['Cena',['220 g dorada','200 g patata','300 g ensalada','15 g AOVE']]],
 domingo:[['Desayuno',['50 g avena','35 g proteína en polvo','250 ml bebida de almendras sin azúcar','100 g arándanos']],['Comida',['180 g ternera magra','65 g arroz en crudo','300 g verdura','12 g AOVE']],['Merienda',['220 g queso cottage','150 g melocotón','15 g nueces']],['Cena',['260 g bacalao','230 g patata','300 g ensalada','20 g AOVE']]]
};
const MENUS_JUNE=JSON.parse(JSON.stringify(MENUS));
MENUS_JUNE.lunes[0][1][2]='40 g avena';MENUS_JUNE.lunes[1][1][1]='30 g pan integral';MENUS_JUNE.lunes[2][1][1]='55 g arroz en crudo';MENUS_JUNE.lunes[4][1][1]='200 g patata';
MENUS_JUNE.martes[0][1][0]='40 g crema de arroz ProCao';MENUS_JUNE.martes[0][1][3]='100 g plátano';MENUS_JUNE.martes[2][1][1]='40 g pasta en crudo';MENUS_JUNE.martes[4][1][1]='220 g patata';
MENUS_JUNE.miércoles[0][1][2]='50 g pan integral';MENUS_JUNE.miércoles[2][1][1]='240 g batata en crudo';MENUS_JUNE.miércoles[3][1][0]='35 g crema de arroz ProCao';MENUS_JUNE.miércoles[4][1][1]='65 g arroz en crudo';
MENUS_JUNE.jueves[0][1][0]='40 g avena';MENUS_JUNE.jueves[1][1][1]='30 g pan integral';MENUS_JUNE.jueves[2][1][1]='220 g patata';MENUS_JUNE.jueves[3][1]=['160 g queso cottage','150 g melocotón','10 g pistachos'];
MENUS_JUNE.viernes[0][1][2]='40 g crema de arroz ProCao';MENUS_JUNE.viernes[0][1][4]='80 g plátano';MENUS_JUNE.viernes[1][1][1]='40 g pan integral';MENUS_JUNE.viernes[4][1][1]='220 g patata';
MENUS_JUNE.sábado[0][1][3]='30 g pan integral';MENUS_JUNE.sábado[1][1][1]='170 g patata';MENUS_JUNE.sábado[2][1][1]='50 g arándanos';MENUS_JUNE.sábado[3][1][1]='140 g patata';
MENUS_JUNE.domingo[0][1][0]='30 g avena';MENUS_JUNE.domingo[1][1][1]='45 g arroz en crudo';MENUS_JUNE.domingo[2][1][1]='100 g melocotón';MENUS_JUNE.domingo[3][1][1]='170 g patata';

const STATE_YIELD={ // gramos en cada estado por 100 g de referencia del menú
 pollo:[105,100,72],pavo:[105,100,72],lomo_pavo:[105,100,75],ternera:[105,100,70],lomo:[105,100,72],
 merluza:[108,100,80],bacalao:[108,100,80],dorada:[108,100,78],salmon:[105,100,82],atun:[105,100,78],
 arroz:[null,100,260],pasta:[null,100,220],avena:[null,100,300],crema_arroz:[null,100,300],
 patata:[100,100,95],batata:[100,100,92],lentejas:[100,42,100],garbanzos:[100,42,100],
 verdura:[100,100,85],ensalada:[null,100,null]};
const STATE_NAMES=['congelado','crudo','cocinado'];
function stateConvert(key,grams,fromState){
  const y=STATE_YIELD[key];if(!y||!y[fromState])return null;
  const ref=grams/y[fromState]*100;
  return y.map(v=>v?Math.round(ref*v/100/5)*5:null);
}
const MENU_STATE={lentejas:2,garbanzos:2}; // en el menú las legumbres van ya cocidas; el resto, en crudo/seco
function stateLine(key,grams){
  const from=MENU_STATE[key]===undefined?1:MENU_STATE[key];
  const r=stateConvert(key,grams,from);if(!r)return '';
  const label=i=>(key==='lentejas'||key==='garbanzos')&&i===1?'en seco':STATE_NAMES[i];
  const parts=r.map((v,i)=>v&&i!==from?v+' g '+label(i):null).filter(Boolean);
  return parts.length?grams+' g '+STATE_NAMES[from]+' ≈ '+parts.join(' · '):'';
}
const SHOPPING=['Pechuga de pollo','Ternera magra','Merluza','Bacalao','Dorada','Salmón','Huevos','Claras de huevo','Queso fresco batido 0%','Queso cottage','Quark Milsani','Bebida de almendras sin azúcar','Verdura variada','Ensalada','Patata','Batata','Aguacate','Kiwi','Arándanos','Melocotón','Plátano','Avena','Arroz','Pasta','Lentejas cocidas','Garbanzos cocidos','Crema de arroz ProCao','Proteína en polvo','Pistachos','Nueces','AOVE','Pan integral','Pan Wasa Original','Creatina'];


/* ---------- alimentos, equivalencias y sustituciones ---------- */
/* [clave, nombre, grupo, kcal, proteína, hidratos, grasas por 100 g, alias] */
const FOODS=[
 ['pollo','Pechuga de pollo','proteina',165,31,0,3.6,['pechuga de pollo']],
 ['pavo','Pechuga de pavo','proteina',135,29,0,1.5,['pechuga de pavo']],
 ['lomo_pavo','Lomo de pavo Mercadona','proteina',110,22,2,1.5,['lomo de pavo']],
 ['ternera','Ternera magra','proteina',170,26,0,7,['ternera magra']],
 ['lomo','Cinta de lomo','proteina',180,24,0,9,['cinta de lomo']],
 ['merluza','Merluza','proteina',90,19,0,1.5,['merluza']],
 ['bacalao','Bacalao','proteina',82,18,0,0.7,['bacalao']],
 ['dorada','Dorada','proteina',130,20,0,5,['dorada']],
 ['salmon','Salmón','proteina',208,20,0,13,['salmón','salmon']],
 ['atun','Atún al natural','proteina',116,26,0,1,['atún','atun']],
 ['huevo','Huevo','proteina',143,13,1,10,['huevos','huevo']],
 ['claras','Claras de huevo','proteina',52,11,1,0.2,['claras de huevo','claras']],
 ['queso_batido','Queso fresco batido 0%','lacteo',57,10,4,0.2,['queso fresco batido']],
 ['cottage','Queso cottage','lacteo',98,12,3,4,['queso cottage']],
 ['quark','Quark Milsani bajo en grasas','lacteo',67,12,4,0.2,['quark']],
 ['proteina_polvo','Proteína en polvo','lacteo',380,76,8,5,['proteína en polvo','proteina en polvo']],
 ['leche','Leche semidesnatada','lacteo',46,3.4,4.8,1.6,['leche semidesnatada','leche']],
 ['yogur','Yogur griego 0%','lacteo',59,10,3.6,0.4,['yogur griego','yogur']],
 ['bebida_almendras','Bebida de almendras sin azúcar','lacteo',15,0.5,0.5,1.1,['bebida de almendras']],
 ['arroz','Arroz en crudo','hidrato',360,7,79,0.6,['arroz en crudo','arroz']],
 ['pasta','Pasta en crudo','hidrato',355,13,71,1.5,['pasta en crudo','pasta']],
 ['avena','Avena','hidrato',379,13,60,7,['avena']],
 ['crema_arroz','Crema de arroz ProCao','hidrato',360,7,80,1,['crema de arroz']],
 ['patata','Patata','hidrato',77,2,17,0.1,['patata']],
 ['batata','Batata','hidrato',86,1.6,20,0.1,['batata']],
 ['pan_integral','Pan integral','hidrato',247,13,41,4,['pan integral','pan bimbo','pan']],
 ['wasa','Pan Wasa Original','hidrato',330,10,64,2,['pan wasa']],
 ['lentejas','Lentejas cocidas','hidrato',116,9,20,0.4,['lentejas']],
 ['garbanzos','Garbanzos cocidos','hidrato',164,9,27,2.6,['garbanzos']],
 ['platano','Plátano','fruta',89,1.1,23,0.3,['plátano','platano']],
 ['kiwi','Kiwi','fruta',61,1.1,15,0.5,['kiwi']],
 ['arandanos','Arándanos','fruta',57,0.7,14,0.3,['arándanos','arandanos']],
 ['melocoton','Melocotón','fruta',39,0.9,10,0.3,['melocotón','melocoton']],
 ['manzana','Manzana','fruta',52,0.3,14,0.2,['manzana']],
 ['aguacate','Aguacate','grasa',160,2,9,15,['aguacate']],
 ['aove','AOVE','grasa',884,0,0,100,['aove','aceite de oliva']],
 ['pistachos','Pistachos','grasa',562,20,28,45,['pistachos']],
 ['nueces','Nueces','grasa',654,15,14,65,['nueces']],
 ['almendras','Almendras','grasa',579,21,22,50,['almendras']],
 ['verdura','Verdura','verdura',30,2,5,0.3,['verdura']],
 ['ensalada','Ensalada','verdura',20,1.5,3,0.2,['ensalada']]
];
const FOOD_BY_KEY=Object.fromEntries(FOODS.map(f=>[f[0],f]));
function foodByKey(k){return FOOD_BY_KEY[k]||null}
function matchFood(text){
  const t=String(text||'').toLowerCase();
  let best=null,bestLen=0;
  for(const f of FOODS)for(const a of f[7])if(t.includes(a)&&a.length>bestLen){best=f;bestLen=a.length}
  return best;
}
function parseItem(text){
  const food=matchFood(text);
  const m=String(text).match(/(\d+(?:[.,]\d+)?)\s*(g|ml|kg)?/i);
  let grams=m?Number(m[1].replace(',','.')):0;
  if(m&&m[2]&&m[2].toLowerCase()==='kg')grams*=1000;
  if(food&&food[0]==='huevo'&&(!m||!m[2]))grams=(grams||2)*50;
  if(food&&food[0]==='wasa'&&grams<30&&grams>0&&!/g/i.test(text))grams*=12;
  return{food,grams,text:String(text)};
}
function macrosFor(food,grams){
  if(!food||!grams)return{kcal:0,p:0,c:0,f:0};
  const k=grams/100;
  return{kcal:Math.round(food[3]*k),p:Math.round(food[4]*k*10)/10,c:Math.round(food[5]*k*10)/10,f:Math.round(food[6]*k*10)/10};
}
function equivalenceBasis(food){return food[2]==='proteina'||food[2]==='lacteo'?'p':food[2]==='grasa'?'kcal':'c'}
function equivalentGrams(fromFood,fromGrams,toFood){
  if(!fromFood||!toFood||!fromGrams)return 0;
  const basis=equivalenceBasis(fromFood);
  const idx={kcal:3,p:4,c:5}[basis];
  if(!toFood[idx])return 0;
  const target=fromFood[idx]*fromGrams/100;
  return Math.max(5,Math.round(target/toFood[idx]*100/5)*5);
}
function alternativesFor(itemText){
  const{food,grams}=parseItem(itemText);
  if(!food||!grams)return[];
  return FOODS.filter(f=>f[2]===food[2]&&f[0]!==food[0]).map(f=>{
    const g=equivalentGrams(food,grams,f);
    return{food:f,grams:g,macros:macrosFor(f,g),label:g+' g '+f[1].toLowerCase()};
  }).filter(a=>a.grams>0&&a.grams<=700);
}
function mealMacros(items){
  const tot={kcal:0,p:0,c:0,f:0};
  items.forEach(it=>{const{food,grams}=parseItem(it);const m=macrosFor(food,grams);tot.kcal+=m.kcal;tot.p+=m.p;tot.c+=m.c;tot.f+=m.f});
  tot.p=Math.round(tot.p);tot.c=Math.round(tot.c);tot.f=Math.round(tot.f);
  return tot;
}

/* Ajuste automático de macros: compensa en la misma comida sin tocar nunca
   un alimento cambiado por el usuario. Lo que compensa la app queda en
   x.comp[fecha][comida] para poder restaurarlo tal cual si el cambio del
   usuario desaparece. */
function compLedger(x,date,i){return (x.comp&&x.comp[date]&&x.comp[date][i])||{}}
function userChangedJs(x,date,meal,i){
  const ledger=compLedger(x,date,i);
  return meal[1].map((_,j)=>j).filter(j=>!(j in ledger)&&(
    (x.qty&&x.qty[date]&&x.qty[date][i+':'+j])||
    (x.swaps&&x.swaps[date]&&x.swaps[date][i+':'+j])||
    (x.omitted&&x.omitted[date]&&x.omitted[date][i+':'+j])));
}
function clearCompensation(x,date,i,j,dropQty){
  if(x.comp&&x.comp[date]&&x.comp[date][i])delete x.comp[date][i][j];
  if(dropQty&&x.qty&&x.qty[date])delete x.qty[date][i+':'+j];
}
function autoAdjustMealState(x,date,meal,i,excludeJ){
  const sw=(x.swaps&&x.swaps[date])||{},om=(x.omitted&&x.omitted[date])||{},
    ad=(x.added&&x.added[date])||{},qt=(x.qty&&x.qty[date])||{};
  const eff=()=>meal[1].map((t,j)=>om[i+':'+j]?null:(qt[i+':'+j]||sw[i+':'+j]||t)).filter(Boolean).concat(ad[i]||[]);
  const orig=mealMacros(meal[1]);const now=mealMacros(eff());
  let diffK=now.kcal-orig.kcal,diffP=now.p-orig.p;const changes=[];
  const excluded=new Set([...(Array.isArray(excludeJ)?excludeJ:[excludeJ]),...userChangedJs(x,date,meal,i)]);
  const items=meal[1].map((t,j)=>({j,text:om[i+':'+j]?null:(qt[i+':'+j]||sw[i+':'+j]||t),origGrams:parseItem(t).grams}))
    .filter(o=>o.text&&!excluded.has(o.j))
    .map(o=>({...o,parsed:parseItem(o.text)})).filter(o=>o.parsed.food&&o.parsed.grams);
  const floorFor=f=>f[0]==='wasa'?10:f[2]==='grasa'?5:20;
  const apply=(o,wanted)=>{
    const cap=Math.max(o.origGrams*2,o.origGrams+50);
    let newG=Math.min(cap,Math.max(floorFor(o.parsed.food),Math.round(wanted/5)*5));
    if(newG===o.parsed.grams)return 0;
    if((wanted<o.parsed.grams&&newG>o.parsed.grams)||(wanted>o.parsed.grams&&newG<o.parsed.grams))return 0;
    x.qty=x.qty||{};x.qty[date]=x.qty[date]||{};
    x.comp=x.comp||{};x.comp[date]=x.comp[date]||{};x.comp[date][i]=x.comp[date][i]||{};
    if(!(o.j in x.comp[date][i]))x.comp[date][i][o.j]=x.qty[date][i+':'+o.j]||null;
    x.qty[date][i+':'+o.j]=newG+' g '+o.parsed.food[1].toLowerCase();
    changes.push(o.parsed.food[1]+' → '+newG+' g');
    const dG=newG-o.parsed.grams;o.parsed.grams=newG;return dG;
  };
  if(Math.abs(diffP)>=4){
    const cands=items.filter(o=>['proteina','lacteo'].includes(o.parsed.food[2])&&o.parsed.food[4]>8&&o.parsed.food[0]!=='huevo')
      .sort((a,b)=>b.parsed.grams-a.parsed.grams);
    for(const o of cands){
      if(Math.abs(diffP)<4)break;
      const dG=apply(o,o.parsed.grams-diffP/(o.parsed.food[4]/100));
      diffP+=dG*o.parsed.food[4]/100;diffK+=dG*o.parsed.food[3]/100;
    }
  }
  if(Math.abs(diffK)>=20){
    const cands=[...items.filter(o=>o.parsed.food[2]==='hidrato'),...items.filter(o=>o.parsed.food[2]==='fruta')]
      .sort((a,b)=>(a.parsed.food[2]===b.parsed.food[2]?b.parsed.grams-a.parsed.grams:a.parsed.food[2]==='hidrato'?-1:1));
    for(const o of cands){
      if(Math.abs(diffK)<20)break;
      const dG=apply(o,o.parsed.grams-diffK/(o.parsed.food[3]/100));
      diffK+=dG*o.parsed.food[3]/100;
    }
  }
  return changes;
}
function maybeAutoState(x,date,meals,i,excludeJ){
  const ledger=compLedger(x,date,i);
  const userChanged=userChangedJs(x,date,meals[i],i).length>0
    ||((x.added&&x.added[date]&&x.added[date][i]||[]).length>0);
  if(!userChanged&&Object.keys(ledger).length){
    Object.entries(ledger).forEach(([j,prev])=>{
      if(prev)x.qty[date][i+':'+j]=prev;
      else if(x.qty&&x.qty[date])delete x.qty[date][i+':'+j];
    });
    delete x.comp[date][i];return;
  }
  if(x.autoAdjust)autoAdjustMealState(x,date,meals[i],i,excludeJ);
}


/* Variantes por patrón: [clave histórica propia, nombre visible] */

/* Biblioteca de ejercicios: [nombre, grupo, material, series, reps, descanso s, técnica] */
const LIBRARY=[
['Press de banca plano con barra','Pecho','Barra',3,8,120,'Omóplatos juntos, pies firmes, barra al pecho bajo.'],
['Press inclinado mancuernas','Pecho','Mancuernas',3,10,120,'Banco 30°, baja hasta notar estiramiento.'],
['Press plano mancuernas','Pecho','Mancuernas',3,10,120,'Controla la bajada, sin chocar arriba.'],
['Press en máquina convergente','Pecho','Máquina',3,10,90,'Pecho fuera, empuja sin encoger hombros.'],
['Cruce en polea','Pecho','Polea',3,15,75,'Ligera flexión de codo fija, junta las manos abajo.'],
['Fondos en paralelas','Pecho','Peso corporal',3,10,90,'Inclina el torso, baja hasta 90° de codo.'],
['Aperturas en máquina (peck-deck)','Pecho','Máquina',3,15,75,'Codos a la altura del hombro, aprieta 1 s.'],
['Jalón pronado abierto','Espalda','Polea',3,10,120,'Pecho arriba, barra a la clavícula.'],
['Jalón neutro/cerrado','Espalda','Polea',3,10,120,'Codos pegados al cuerpo al bajar.'],
['Dominadas asistidas','Espalda','Máquina',3,8,120,'Barbilla sobre la barra, baja controlado.'],
['Remo con pecho apoyado','Espalda','Máquina',3,10,120,'Pecho pegado al apoyo, tira con los codos.'],
['Remo en polea sentado','Espalda','Polea',3,12,90,'Espalda recta, junta omóplatos al final.'],
['Remo con mancuerna','Espalda','Mancuernas',3,12,90,'Apoya la rodilla, codo hacia la cadera.'],
['Jalón brazos rectos','Espalda','Polea',3,12,75,'Brazos casi rectos, mueve desde el hombro.'],
['Pullover en máquina','Espalda','Máquina',3,12,75,'Recorrido amplio sin arquear la lumbar.'],
['Peso muerto rumano con mancuernas','Espalda','Mancuernas',3,10,120,'Cadera atrás, espalda neutra. Solo con visto bueno profesional.'],
['Press militar máquina/Smith','Hombro','Máquina',2,10,120,'Glúteo apretado, sin arquear la lumbar.'],
['Press militar con mancuernas','Hombro','Mancuernas',3,10,90,'Sube sin chocar las mancuernas.'],
['Elevaciones laterales en polea unilateral','Hombro','Polea',3,24,75,'Cable por detrás, sube hasta la horizontal. 12 por lado.'],
['Elevaciones laterales con mancuernas','Hombro','Mancuernas',3,15,75,'Lidera con los codos, sin balanceo.'],
['Reverse peck-deck','Hombro','Máquina',3,15,75,'Para deltoides posterior: abre sin encoger trapecio.'],
['Face pull','Hombro','Polea',3,15,75,'Cuerda a la frente, rotación externa al final.'],
['Pájaros en polea','Hombro','Polea',3,15,75,'Torso inclinado, abre con codos semiflexionados.'],
['Curl unilateral en polea','Bíceps','Polea',3,10,75,'Codo fijo junto al cuerpo.'],
['Curl martillo','Bíceps','Mancuernas',3,12,75,'Agarre neutro, sin balancear el torso.'],
['Curl con barra','Bíceps','Barra',3,10,90,'Codos pegados, baja del todo.'],
['Curl inclinado mancuernas','Bíceps','Mancuernas',3,12,75,'Banco inclinado, estira bien abajo.'],
['Curl en máquina','Bíceps','Máquina',3,12,75,'Ajusta el asiento: codo alineado con el eje.'],
['Tríceps cuerda','Tríceps','Polea',3,12,75,'Abre la cuerda al final, codos fijos.'],
['Tríceps sobre cabeza','Tríceps','Polea',2,24,75,'Individual con cuerda, 12 por lado.'],
['Tríceps con barra en polea','Tríceps','Polea',3,12,75,'Extiende del todo sin mover los hombros.'],
['Fondos en máquina','Tríceps','Máquina',3,12,90,'Torso vertical para cargar el tríceps.'],
['Press cerrado con barra','Tríceps','Barra',3,10,120,'Agarre a la anchura de hombros, codos pegados.'],
['Prensa','Pierna','Máquina',3,10,120,'Pies altos, no bloquees rodillas.'],
['Prensa horizontal','Pierna','Máquina',3,12,90,'Recorrido completo sin despegar la cadera.'],
['Hack squat','Pierna','Máquina',3,10,120,'Espalda pegada, baja hasta paralelo.'],
['Sentadilla en multipower','Pierna','Multipower',3,10,120,'Pies adelantados, torso erguido.'],
['Sentadilla goblet','Pierna','Mancuernas',3,12,90,'Mancuerna al pecho, codos dentro de rodillas.'],
['Sentadilla búlgara','Pierna','Mancuernas',3,10,90,'Por pierna. Torso ligeramente inclinado.'],
['Zancadas con mancuernas','Pierna','Mancuernas',3,12,90,'Paso largo, rodilla alineada con el pie.'],
['Extensión cuádriceps','Pierna','Máquina',3,12,75,'Aprieta 1 s arriba, baja lento.'],
['Curl femoral sentado','Pierna','Máquina',3,12,90,'Cadera pegada al asiento.'],
['Curl femoral tumbado','Pierna','Máquina',3,12,90,'Sin despegar la cadera del banco.'],
['Curl femoral de pie','Pierna','Máquina',3,12,75,'Por pierna, sin balancear.'],
['Hip thrust','Glúteo','Barra',3,10,120,'Barbilla al pecho, aprieta glúteo arriba.'],
['Puente de glúteo en máquina','Glúteo','Máquina',3,12,90,'Pausa de 1 s en la extensión completa.'],
['Patada de glúteo en máquina','Glúteo','Máquina',3,12,75,'Por pierna. Torso fijo, sin arquear la lumbar.'],
['Patada de glúteo en polea','Glúteo','Polea',3,12,75,'Por pierna. Tobillera, cadera estable.'],
['Abducción de cadera en máquina','Glúteo','Máquina',3,15,75,'Inclínate un poco adelante para el glúteo medio.'],
['Gemelos en máquina','Gemelo','Máquina',4,15,75,'Pausa abajo en estiramiento, sube del todo.'],
['Gemelos sentado','Gemelo','Máquina',3,15,75,'Para el sóleo: recorrido completo y lento.'],
['Gemelos de pie con mancuernas','Gemelo','Mancuernas',3,15,75,'Apóyate en un escalón para más recorrido.'],
['Crunch en polea','Abdomen','Polea',3,20,90,'Flexiona la columna, no tires con los brazos.'],
['Rueda abdominal','Abdomen','Rueda',3,15,75,'Glúteo apretado, sin hundir la lumbar.'],
['Elevación de rodillas en silla romana','Abdomen','Silla romana',3,12,75,'Sube enrollando la pelvis.'],
['Crunch en máquina','Abdomen','Máquina',3,15,75,'Recorrido corto y controlado.'],
['Flexión lateral en polea','Abdomen','Polea',3,12,75,'Por lado. Sin rotar el torso.'],
['Plancha','Abdomen','Peso corporal',3,40,60,'Segundos por serie. Cuerpo en línea recta.'],
['Cinta de correr','Cardio','Cinta',1,20,0,'Minutos. Suave: poder hablar.'],
['Bicicleta estática','Cardio','Bici',1,20,0,'Minutos a ritmo constante.'],
['Elíptica','Cardio','Elíptica',1,20,0,'Minutos, sin apoyarte en las manillas.'],
['Remo ergómetro','Cardio','Remo',1,15,0,'Minutos. Empuja con piernas primero.'],
['Natación','Cardio','Piscina',1,30,0,'Minutos a ritmo cómodo.'],
['Movilidad de cadera','Movilidad','Peso corporal',2,10,30,'90/90 y aperturas controladas.'],
['Movilidad torácica','Movilidad','Peso corporal',2,10,30,'Rotaciones con respiración lenta.'],
['Estiramiento de pectoral en marco','Movilidad','Peso corporal',2,30,30,'Segundos por lado, sin forzar el hombro.']];
const LIB_MUSCLES=['Todos','Pecho','Espalda','Hombro','Bíceps','Tríceps','Pierna','Glúteo','Gemelo','Abdomen','Cardio','Movilidad'];
function searchLibrary(q,muscle){q=(q||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 return LIBRARY.filter(e=>(!muscle||muscle==='Todos'||e[1]===muscle)&&(!q||(e[0]+' '+e[1]+' '+e[2]).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q)))}

const VARIANTS={
 'Prensa':[['Prensa horizontal','Prensa horizontal'],['Sentadilla en multipower','Sentadilla en multipower'],['Sentadilla goblet','Sentadilla goblet']],
 'Hack squat':[['Sentadilla en multipower','Sentadilla en multipower'],['Prensa','Prensa de piernas'],['Sentadilla búlgara','Sentadilla búlgara']],
 'Hip thrust':[['Puente de glúteo en máquina','Puente de glúteo en máquina'],['Patada de glúteo en máquina','Patada de glúteo en máquina',12,'por pierna'],['Patada de glúteo en polea','Patada de glúteo en polea',12,'por pierna'],['Peso muerto rumano con mancuernas','Peso muerto rumano con mancuernas']],
 'Curl femoral sentado':[['Curl femoral tumbado','Curl femoral tumbado'],['Curl femoral de pie','Curl femoral de pie']],
 'Curl femoral tumbado':[['Curl femoral sentado','Curl femoral sentado'],['Curl femoral de pie','Curl femoral de pie']],
 'Extensión cuádriceps':[['Sentadilla búlgara','Sentadilla búlgara'],['Zancadas con mancuernas','Zancadas con mancuernas'],['Sentadilla goblet','Sentadilla goblet']],
 'Gemelos en máquina':[['Gemelos sentado','Gemelos sentado'],['Gemelos de pie con mancuernas','Gemelos de pie con mancuernas']],
 'Gemelos sentado':[['Gemelos en máquina','Gemelos en máquina'],['Gemelos de pie con mancuernas','Gemelos de pie con mancuernas']],
 'Elevación de rodillas en silla romana':[['Crunch en polea','Crunch en polea'],['Rueda abdominal','Rueda abdominal']],
 'Press de banca plano con barra':[['Press plano mancuernas','Press plano con mancuernas'],['Press en máquina convergente','Press en máquina convergente'],['Fondos en paralelas','Fondos en paralelas']],
 'Press inclinado mancuernas':[['Press inclinado en multipower','Press inclinado en multipower'],['Press inclinado en máquina','Press inclinado en máquina']],
 'Press plano mancuernas':[['Press de banca plano con barra','Press de banca plano con barra'],['Press en máquina convergente','Press en máquina convergente']],
 'Press militar máquina/Smith':[['Press militar con mancuernas','Press militar con mancuernas'],['Press de hombro en máquina','Press de hombro en máquina']],
 'Elevaciones laterales':[['Elevaciones laterales con mancuernas','Elevaciones laterales con mancuernas'],['Elevaciones laterales en máquina','Elevaciones laterales en máquina']],
 'Reverse peck-deck':[['Pájaros en polea','Pájaros en polea'],['Face pull','Face pull']],
 'Tríceps cuerda':[['Tríceps con barra en polea','Tríceps con barra en polea'],['Fondos en máquina','Fondos en máquina']],
 'Tríceps sobre cabeza':[['Tríceps tras nuca con mancuerna','Tríceps tras nuca con mancuerna'],['Tríceps cuerda','Tríceps cuerda']],
 'Crunch en polea':[['Crunch en máquina','Crunch en máquina'],['Rueda abdominal','Rueda abdominal']],
 'Jalón pronado abierto':[['Jalón neutro/cerrado','Jalón neutro o cerrado'],['Dominadas asistidas','Dominadas asistidas'],['Jalón en máquina','Jalón en máquina']],
 'Jalón neutro/cerrado':[['Jalón pronado abierto','Jalón pronado abierto'],['Dominadas asistidas','Dominadas asistidas']],
 'Remo con pecho apoyado':[['Remo en polea sentado','Remo en polea sentado'],['Remo con mancuerna','Remo con mancuerna'],['Remo en máquina','Remo en máquina']],
 'Jalón brazos rectos':[['Pullover en máquina','Pullover en máquina'],['Jalón pronado abierto','Jalón pronado abierto']],
 'Curl inclinado':[['Curl con mancuernas','Curl con mancuernas'],['Curl en polea con barra','Curl en polea con barra']],
 'Curl bíceps':[['Curl con mancuernas','Curl con mancuernas'],['Curl en polea con barra','Curl en polea con barra']],
 'Curl martillo':[['Curl martillo en polea','Curl martillo en polea'],['Curl con mancuernas','Curl con mancuernas']],
 'Rueda abdominal':[['Crunch en polea','Crunch en polea'],['Elevación de rodillas en silla romana','Elevación de rodillas en silla romana']],
 'Peso muerto rumano con mancuernas':[['Hip thrust','Hip thrust'],['Curl femoral tumbado','Curl femoral tumbado']],
 'Flexión lateral en polea':[['Crunch en polea','Crunch en polea'],['Plancha lateral','Plancha lateral']]
};
function variantsFor(ex,date){const v=VARIANTS[ex[0]]||[];if(date>='2026-12-21'&&date<='2026-12-24')return v.filter(x=>x[0]!=='Peso muerto rumano con mancuernas');return v}
function effectiveExercise(store,date,ex){
  const u=unified(store),v=u.exVariant&&u.exVariant[date]&&u.exVariant[date][ex[0]];
  if(!v)return ex;
  return[v[0],v[1],ex[2],v[2]||ex[3],ex[4],v[3]?((ex[5]?ex[5]+' · ':'')+v[3]):ex[5]];
}

function iso(d=new Date()){const x=new Date(d);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,10)}
function dayName(date){return DAYS[new Date(date+'T12:00:00').getDay()]}
function isReentry(date){return date>='2027-01-04'&&date<='2027-01-10'}
function planForDate(date){
  if(CHRISTMAS[date])return CHRISTMAS[date];
  if(REST_DATES.has(date))return{title:date<='2026-12-27'?'Navidad / viaje — descanso':'Baqueira / descanso',type:'flexible',ex:[]};
  return ROUTINE[dayName(date)];
}
function menusForDate(date){
  if(date==='2026-12-24')return[['Desayuno',['Proteína clara: 300 g queso fresco batido 0% o 2 huevos con claras','Pan integral y fruta','Café con leche si te apetece']],['Comida',['Proteína clara con verdura e hidratos si te apetece']],['Cena',['Cena de Nochebuena en familia, libre y sin compensar']]];
  if(REST_DATES.has(date))return[['Desayuno',['Proteína clara: queso batido/cottage o huevos con claras','Pan integral o avena y fruta','Creatina diaria']],['Comida',['Flexible en familia: busca una fuente de proteína si encaja']],['Cena',['Proteína clara para cerrar el día en 160–180 g flexibles']]];
  const src=date>='2027-01-04'?MENUS_JUNE:MENUS;
  return src[dayName(date)]||[];
}
function suggestedRir(name,date){
  if(name==='Peso muerto rumano con mancuernas')return'3+';
  if(date==='2026-12-23')return COMPOUNDS.has(name)?'3':'2';
  if(isReentry(date)&&COMPOUNDS.has(name))return'3';
  return COMPOUNDS.has(name)?'2':ABS.has(name)?'1–2':'1';
}

/* ---------- almacenamiento y migración segura ---------- */
function storageOf(env){return env&&env.localStorage?env.localStorage:(typeof localStorage!=='undefined'?localStorage:null)}
function readJSON(store,key,fallback){try{const v=store.getItem(key);return v==null?fallback:JSON.parse(v)}catch(e){return fallback}}
function snapshotStorage(store){
  const storage={};
  for(let i=0;i<store.length;i++){const k=store.key(i);if(k&&k!==PRE_BACKUP_KEY)storage[k]=store.getItem(k)}
  return{app:'JC App Única',version:VERSION,exportedAt:new Date().toISOString(),storage};
}
function migrate(store){
  if(!store)return{ok:false,warning:'Almacenamiento no disponible'};
  if(store.getItem(MIGRATED_KEY))return{ok:true,already:true};
  try{
    if(!store.getItem(PRE_BACKUP_KEY))store.setItem(PRE_BACKUP_KEY,JSON.stringify(snapshotStorage(store)));
    const unified=readJSON(store,UNIFIED_KEY,{});
    unified.meals=unified.meals||{};unified.creatine=unified.creatine||{};
    unified.shopping=unified.shopping||{};unified.progress=unified.progress||[];
    store.setItem(UNIFIED_KEY,JSON.stringify(unified));
    store.setItem(MIGRATED_KEY,'1');
    return{ok:true};
  }catch(e){
    return{ok:false,warning:'No se pudo guardar la copia previa (almacenamiento lleno o no disponible). No se ha migrado nada; exporta un backup y libera espacio.'};
  }
}
function restorePreBackup(store){
  const raw=store.getItem(PRE_BACKUP_KEY);if(!raw)return{ok:false,warning:'No hay copia previa'};
  let data;try{data=JSON.parse(raw)}catch(e){return{ok:false,warning:'Copia previa ilegible'}}
  const keep=raw;
  const keys=[];for(let i=0;i<store.length;i++)keys.push(store.key(i));
  keys.forEach(k=>store.removeItem(k));
  Object.entries(data.storage||{}).forEach(([k,v])=>store.setItem(k,typeof v==='string'?v:JSON.stringify(v)));
  store.setItem(PRE_BACKUP_KEY,keep);store.setItem(MIGRATED_KEY,'restored');
  return{ok:true};
}
function exportBackup(store){return snapshotStorage(store)}
function importBackup(store,data){
  if(!data||typeof data!=='object'||!data.storage||typeof data.storage!=='object')return{ok:false,warning:'Backup no válido'};
  try{
    if(!store.getItem(PRE_BACKUP_KEY))store.setItem(PRE_BACKUP_KEY,JSON.stringify(snapshotStorage(store)));
    Object.entries(data.storage).forEach(([k,v])=>{if(k!==PRE_BACKUP_KEY)store.setItem(k,typeof v==='string'?v:JSON.stringify(v))});
    store.setItem(MIGRATED_KEY,'1');
    return{ok:true};
  }catch(e){return{ok:false,warning:'No se pudo importar (almacenamiento lleno o no disponible)'}}
}
function unified(store){const u=readJSON(store,UNIFIED_KEY,{});u.meals=u.meals||{};u.creatine=u.creatine||{};u.shopping=u.shopping||{};u.progress=u.progress||[];return u}
function saveUnified(store,u){store.setItem(UNIFIED_KEY,JSON.stringify(u))}

/* ---------- historial de entrenamiento (formato JC-Training) ---------- */
function loadHistory(store){return readJSON(store,HISTORY_KEY,{})}
function sessionsFor(store,name){
  const h=loadHistory(store),out=[];
  Object.entries(h).forEach(([date,s])=>{const v=s&&s.ex&&s.ex[name];if(v&&v.completed)out.push([date,v])});
  return out.sort((a,b)=>a[0].localeCompare(b[0]));
}
function lastFor(store,name){const a=sessionsFor(store,name);return a.length?a[a.length-1]:null}
function topWeight(v){const num=x=>Number(String(x).replace(',','.'));const w=(v&&v.weights||[]).map(num).filter(Number.isFinite);if(w.length)return Math.max(...w);const x=num(v&&v.weight);return Number.isFinite(x)?x:0}
function exerciseState(store,date,day,ex){
  const[name,,sets,reps]=ex,h=loadHistory(store),saved=h[date]&&h[date].ex&&h[date].ex[name];
  if(saved)return{weights:Array.from({length:sets},(_,i)=>(saved.weights||[])[i]??(saved.weights||[])[0]??saved.weight??''),
    reps:Array.from({length:sets},(_,i)=>(saved.reps||[])[i]??reps),
    done:Array.from({length:sets},(_,i)=>!!(saved.done||[])[i]),
    rir:saved.rir||'',completed:!!saved.completed,pain:!!saved.pain,sides:saved.sides||null,variantName:saved.variantName||ex[1]};
  const planned=readJSON(store,PLANNED_WEIGHT_KEY,{})[day]&&readJSON(store,PLANNED_WEIGHT_KEY,{})[day][name];
  const last=lastFor(store,name);
  const weights=Array.isArray(planned)?Array.from({length:sets},(_,i)=>planned[i]??'')
    :Array.from({length:sets},(_,i)=>last?((last[1].weights||[])[i]??(last[1].weights||[])[0]??last[1].weight??''):'');
  return{weights,reps:Array(sets).fill(reps),done:Array(sets).fill(false),rir:'',completed:false,pain:false,variantName:ex[1]};
}
function storeExercise(store,date,day,ex,state){
  const h=loadHistory(store);if(!h[date])h[date]={day,ex:{}};h[date].day=day;
  h[date].ex[ex[0]]={...state,variantName:ex[1]};
  store.setItem(HISTORY_KEY,JSON.stringify(h));
}
function advice(store,ex,date){
  const[name,,sets,reps]=ex,last=lastFor(store,name),rir=suggestedRir(name,date);
  if(name==='Peso muerto rumano con mancuernas')return'Solo con visto bueno médico/fisio. Carga muy ligera, RIR 3+, sin progresar hasta comprobar tolerancia. Si hay dolor lumbar o síntomas en la pierna, suspende.';
  if(isReentry(date)){const top=last?topWeight(last[1]):0;return'Reentrada: '+(top>0?'carga sugerida '+(Math.round(top*.9*2)/2)+'–'+(Math.round(top*.95*2)/2)+' kg (90–95 %). ':'carga cómoda. ')+(COMPOUNDS.has(name)?'Compuesto a RIR 3. ':'RIR '+rir+'. ')+'Sin buscar marcas; desde el 11 de enero, doble progresión normal.'}
  if(!last)return'Primera sesión registrada: carga para '+reps+' repeticiones con RIR '+rir+'.';
  const v=last[1],r=Number(v.rir),threshold=Number(String(rir).match(/\d+/)[0]);
  const need=PER_SIDE.has(name)?reps*2:reps;const ok=Number.isFinite(r)&&r>=threshold&&(v.reps||[]).length>=sets&&(v.reps||[]).every(x=>Number(x)>=need);
  if(ok)return'✓ Completaste el rango con RIR '+rir+': prueba el menor incremento de carga y vuelve a la parte baja del rango.';
  if(Number.isFinite(r)&&r<threshold)return'→ No subas la carga: recupera el RIR '+rir+' sumando repeticiones o bajando peso.';
  return'→ Mantén la carga y suma repeticiones hasta '+reps+' en todas las series con RIR '+rir+'.';
}
function bestMark(store,names){
  let best=0,date='';
  names.forEach(n=>sessionsFor(store,n).forEach(([d,v])=>{const w=topWeight(v);if(w>best){best=w;date=d}}));
  return{weight:best,date};
}


const UNILATERAL=new Set(['Elevaciones laterales','Curl inclinado','Elevaciones laterales en polea unilateral','Curl unilateral en polea','Tríceps sobre cabeza','Patada de glúteo en máquina','Patada de glúteo en polea','Sentadilla búlgara','Curl femoral de pie','Flexión lateral en polea','Remo con mancuerna']);
function isUnilateral(name){return UNILATERAL.has(name)||/unilateral|por pierna|por lado/i.test(name||'')}
const PER_SIDE=new Set(['Curl inclinado','Curl unilateral en polea','Patada de glúteo en máquina','Patada de glúteo en polea','Sentadilla búlgara','Curl femoral de pie','Flexión lateral en polea','Remo con mancuerna']);
function sideReps(st,s,target,name){const sd=st.sides&&st.sides[s];if(sd)return sd;
 if(PER_SIDE.has(name))return[target||0,target||0];
 const total=Number(st.reps&&st.reps[s])||target||0;return[Math.ceil(total/2),Math.floor(total/2)]}
function est1RM(weight,reps){const w=Number(String(weight).replace(',','.')),r=Number(reps);return w>0&&r>0?Math.round(w*(1+r/30)*2)/2:0}
function isCardio(name){const e=LIBRARY.find(x=>x[0]===name);return (e&&e[1]==='Cardio')||/cinta de correr|bicicleta|elíptica|ergómetro|escaladora|caminata|natación|remo erg/i.test(name||'')}
function sessionVolume(store,date){const h=loadHistory(store),day=h[date];let vol=0,sets=0,total=0;
  if(day&&day.ex)Object.entries(day.ex).forEach(([name,v])=>{(v.weights||[]).forEach((w,i)=>{total++;if(v.done&&v.done[i]){sets++;if(!isCardio(name))vol+=(Number(String(w).replace(',','.'))||0)*(Number((v.reps||[])[i])||0)}})});
  return{vol:Math.round(vol),sets,total}}
function plateCalc(total,bar){bar=bar||20;let side=(Number(total)-bar)/2;if(!(side>=0))return null;
  const discs=[25,20,15,10,5,2.5,1.25],out=[];
  discs.forEach(d=>{const n=Math.floor(side/d+1e-9);if(n>0){out.push(n+'×'+String(d).replace('.',','));side=Math.round((side-n*d)*100)/100}});
  return{discs:out,rest:side}}
if(typeof module!=='undefined'&&module.exports){
  module.exports={VERSION,ROUTINE,CHRISTMAS,REST_DATES,MENUS,MENUS_JUNE,targetsFor,planForDate,menusForDate,suggestedRir,isReentry,migrate,restorePreBackup,exportBackup,importBackup,snapshotStorage,loadHistory,sessionsFor,lastFor,exerciseState,storeExercise,advice,bestMark,iso,dayName,FOODS,foodByKey,parseItem,macrosFor,equivalentGrams,alternativesFor,mealMacros,VARIANTS,variantsFor,effectiveExercise,stateConvert,stateLine,STATE_YIELD,est1RM,sessionVolume,plateCalc,LIBRARY,searchLibrary,isUnilateral,sideReps,autoAdjustMealState,maybeAutoState,userChangedJs,clearCompensation,
  KEYS:{HISTORY_KEY,UNIFIED_KEY,PRE_BACKUP_KEY,MIGRATED_KEY}};
}

/* ---------- interfaz ---------- */
if(typeof document!=='undefined'){
const store=storageOf(window);
const migration=migrate(store);
let view='hoy',selectedDate=iso(),timer=null,openSwap=null,openVariant=null,openAdd=null,expandedDone=new Set(),lastView=null,pendingFocus=null;
const $=s=>document.querySelector(s);
const esc=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const fmtDate=d=>new Date(d+'T12:00:00').toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
function setTitle(t,sub){$('#pageTitle').textContent=t;$('#pageSub').textContent=sub}
function proteinDone(date){
  const u=unified(store),meals=menusForDate(date),st=u.meals[date]||{};
  const done=meals.filter((_,i)=>st[i]&&st[i].status==='done').length;
  return meals.length?Math.round(done/meals.length*100):0;
}
function nextMeal(date){
  const u=unified(store),meals=menusForDate(date),st=u.meals[date]||{};
  const i=meals.findIndex((_,j)=>!st[j]||st[j].status==='pending');
  return i<0?null:{index:i,name:meals[i][0],items:meals[i][1]};
}
function backupCard(){
  return `<section class="card"><h3>Copia de seguridad</h3><p class="muted">Backup completo en un toque, compatible con JC-Training, Nutrition y tu espacio de salud. Hay copia previa automática guardada en este móvil.</p>
  <div class="row"><button class="primary" id="shareBackup">Compartir backup</button><button class="secondary" id="downloadBackup">Descargar</button></div>
  <div class="row" style="margin-top:10px"><label class="secondary" style="text-align:center;border-radius:16px;padding:14px">Importar backup<input type="file" accept="application/json" id="importBackup" hidden></label>
  <button class="secondary" id="restoreBackup">Restaurar copia previa</button></div></section>`;
}
function bindBackup(){
  const dl=()=>{const blob=new Blob([JSON.stringify(exportBackup(store),null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='JC_app_unica_backup_'+iso()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
  const sh=$('#shareBackup'),dn=$('#downloadBackup'),im=$('#importBackup'),re=$('#restoreBackup');
  if(dn)dn.onclick=dl;
  if(sh)sh.onclick=async()=>{const text=JSON.stringify(exportBackup(store),null,2);const file=new File([text],'JC_app_unica_backup_'+iso()+'.json',{type:'application/json'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'Backup JC'});return}catch(e){if(e.name==='AbortError')return}}dl()};
  if(im)im.onchange=async()=>{const f=im.files[0];if(!f)return;try{const data=JSON.parse(await f.text());
    if(!confirm('Importar este backup sustituirá los datos actuales de JC en este móvil. ¿Continuar?'))return;
    const r=importBackup(store,data);alert(r.ok?'Backup importado.':r.warning);render()}catch(e){alert('No se ha podido leer el backup.')}};
  if(re)re.onclick=()=>{if(!confirm('Restaurar la copia previa revertirá los datos de JC en este móvil al momento anterior a la migración. ¿Continuar?'))return;
    const r=restorePreBackup(store);alert(r.ok?'Copia previa restaurada.':r.warning);render()};
}
function warnCard(){return migration.ok?'':`<section class="card warn"><h3>⚠️ Migración no aplicada</h3><p class="muted">${esc(migration.warning)}</p></section>`}
function renderHoy(){
  setTitle('Hoy',fmtDate(selectedDate));
  const plan=planForDate(selectedDate),t=targetsFor(selectedDate,plan.type),u=unified(store);
  const pct=proteinDone(selectedDate),next=nextMeal(selectedDate);
  const h=loadHistory(store),doneEx=plan.ex.filter(e=>h[selectedDate]&&h[selectedDate].ex&&h[selectedDate].ex[e[0]]&&h[selectedDate].ex[e[0]].completed).length;
  $('#app').innerHTML=warnCard()+`
  <section class="hero"><div class="eyebrow">${esc(dayName(selectedDate))} · ${esc(selectedDate)}</div><h2>${esc(plan.title)}</h2>
  <p>${plan.ex.length?doneEx+' de '+plan.ex.length+' ejercicios guardados. Doble progresión: compuestos RIR 2, aislamiento RIR 1, abdomen RIR 1–2.':'Descanso y familia. Proteína anclada en desayuno y cena, sin compensar.'}</p>
  ${plan.ex.length?'<button class="primary" id="startSession">Empezar sesión</button>':''}</section>
  <section class="card"><div class="ringwrap"><div class="ring" style="--p:${pct}%"><div><div><b>${t.p} g</b><span>proteína objetivo</span></div></div></div>
  <div><h3>${t.kcal?t.kcal.toLocaleString('es-ES')+' kcal':'Día flexible'}</h3><p class="muted">${t.kcal?'Hidratos '+t.c+' g · Grasas '+t.f+' g · ':''}Comidas hechas: ${pct} % del menú.</p>
  <p class="muted">${next?'Próxima comida: <b>'+esc(next.name)+'</b>':'Menú del día completado.'}</p></div></div></section>
  <section class="card"><label class="check" style="border:0;padding:4px 0"><input type="checkbox" id="creatine" ${u.creatine[selectedDate]?'checked':''}><span><b>Creatina</b><br><span class="muted">Tu dosis diaria, también en Baqueira.</span></span></label></section>
  ${isReentry(selectedDate)?'<section class="card"><h3>↩ Semana de reentrada</h3><p class="muted">Cargas al 90–95 %, compuestos a RIR 3 y línea base del Proyecto Junio 2027: cintura y fotos en las mismas condiciones.</p></section>':''}
  ${backupCard()}`;
  const ss=$('#startSession');if(ss)ss.onclick=()=>switchView('entreno');
  $('#creatine').onchange=e=>{const x=unified(store);x.creatine[selectedDate]=e.target.checked;saveUnified(store,x)};
  bindBackup();
}
function stopTimer(){if(timer)clearInterval(timer.interval);timer=null;const el=$('#timerBox');if(el)el.classList.remove('on')}
function drawTimer(){
  if(!timer)return;const box=$('#timerBox'),num=$('#timerNum'),lab=$('#timerLabel');if(!box||!num)return;
  const left=Math.max(0,Math.ceil((timer.endsAt-Date.now())/1000));
  box.classList.add('on');if(lab)lab.textContent=timer.label?'Descanso · '+timer.label:'Descanso';
  num.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
}
function startTimer(sec,label){
  stopTimer();
  timer={endsAt:Date.now()+sec*1000,label:label||'',interval:setInterval(()=>{
    if(!timer)return;
    if(Date.now()>=timer.endsAt){stopTimer();if(navigator.vibrate)navigator.vibrate(250);alert('Descanso terminado')}
    else drawTimer();
  },500)};
  drawTimer();
}
function renderEntreno(){
  setTitle('Entreno',fmtDate(selectedDate));
  const basePlan=planForDate(selectedDate),day=dayName(selectedDate),notes=readJSON(store,NOTES_KEY,{});
  const extras=(unified(store).extraEx&&unified(store).extraEx[selectedDate])||[];
  const plan={...basePlan,ex:[...basePlan.ex,...extras]};
  let html=warnCard()+`<section class="hero"><div class="eyebrow">${esc(day)} · ${esc(selectedDate)}</div><h2>${esc(plan.title)}</h2>
  <p>${plan.ex.length?'Marca cada serie hecha y el descanso arranca solo. Precarga de tu última sesión registrada.':'Sin gimnasio hoy. Esquí, descanso o actividad suave; cero compensaciones.'}</p>
  ${plan.ex.length?(()=>{const sv=sessionVolume(store,selectedDate);return sv.sets?`<p class="muted">Sesión: <b>${sv.sets} series hechas</b> · volumen <b>${sv.vol.toLocaleString('es-ES')} kg</b></p>`:''})():''}
  <div class="row"><button class="secondary" id="prevDay">← Día anterior</button><button class="secondary" id="todayBtn">Hoy</button><button class="secondary" id="nextDay">Día siguiente →</button></div></section>
  <div class="timer" id="timerBox"><span class="muted" id="timerLabel">Descanso</span><b id="timerNum">2:00</b><div class="row"><button class="secondary" id="timerPlus">+15 s</button><button class="secondary" id="timerSkip">Saltar</button></div></div>`;
  html+=(()=>{const d0=new Date(selectedDate+'T12:00:00');const dow=(d0.getDay()+6)%7;d0.setDate(d0.getDate()-dow);
    const days=[...Array(7)].map((_,k)=>{const d=new Date(d0);d.setDate(d0.getDate()+k);return iso(d)});
    const hist=loadHistory(store);
    return `<section class="card"><h3>Resumen de entrenos de la semana</h3>
    <p class="muted">Semana del ${esc(fmtDate(days[0]))} al ${esc(fmtDate(days[6]))}. Toca un día para ver sus ejercicios.</p>
    ${days.map(date=>{const pl=planForDate(date);const exs=pl.ex||[];
      const doneN=exs.filter(e=>hist[date]&&hist[date].ex&&hist[date].ex[e[0]]&&hist[date].ex[e[0]].completed).length;
      return `<details ${date===selectedDate?'open':''}><summary><b>${esc(dayName(date))} ${esc(date.slice(8,10))}/${esc(date.slice(5,7))}</b> · ${esc(pl.title)}${exs.length?' · '+exs.length+' ejercicios':''}${doneN?' · '+doneN+' hechos':''}</summary>
      ${exs.length?exs.map(e=>`<p class="muted" style="margin:6px 0"><b>${esc(e[1])}</b> · ${e[2]} × ${e[3]}${isCardio(e[0])?' min':''} · descanso ${e[4]} s</p>`).join(''):'<p class="muted">Sin gimnasio: descanso, esquí o actividad suave.</p>'}</details>`}).join('')}
    </section>`})();
  const u0=unified(store);
  const setsFor=ex=>{const n=u0.setCount&&u0.setCount[selectedDate]&&u0.setCount[selectedDate][ex[0]];return n?Math.min(8,Math.max(1,n)):ex[2]};
  const removedEx=(u0.removedEx&&u0.removedEx[selectedDate])||[];
  let order=(u0.exOrder&&u0.exOrder[selectedDate])||plan.ex.map((_,i)=>i);
  order=order.filter(i=>plan.ex[i]&&!removedEx.includes(plan.ex[i][0]));plan.ex.forEach((_,i)=>{if(!order.includes(i)&&!removedEx.includes(plan.ex[i][0]))order.push(i)});
  order.forEach((i,pos)=>{
    const baseEx=plan.ex[i],ex=effectiveExercise(store,selectedDate,baseEx);
    const isVariant=ex[0]!==baseEx[0];
    let st=exerciseState(store,selectedDate,day,ex);
    const draft=u0.drafts&&u0.drafts[selectedDate]&&u0.drafts[selectedDate][ex[0]];
    if(draft&&!st.completed)st={...st,...draft,completed:false};
    const nSets=setsFor(ex);
    while(st.weights.length<nSets){st.weights.push(st.weights[st.weights.length-1]||'');st.reps.push(st.reps[st.reps.length-1]??ex[3]);st.done.push(false);if(st.sides)st.sides.push(st.sides[st.sides.length-1]||[0,0])}
    st.weights=st.weights.slice(0,nSets);st.reps=st.reps.slice(0,nSets);st.done=st.done.slice(0,nSets);if(st.sides)st.sides=st.sides.slice(0,nSets);
    const last=lastFor(store,ex[0]);
    if(st.completed&&!expandedDone.has('ex:'+selectedDate+':'+i)){
      html+=`<section class="exercise done" data-ex="${i}"><div class="exhead"><div class="grow"><h3>${pos+1}. ${esc(ex[1])}</h3>
      <div class="target">${esc((st.weights||[]).join('/')||'-')} kg · ${esc((st.reps||[]).join('/'))} reps${st.rir?' · RIR '+esc(st.rir):''}${st.pain?' · ⚠️ dolor':''}${(()=>{const top=Math.max(0,...(st.weights||[]).map(w=>Number(String(w).replace(',','.'))||0));const ti=(st.weights||[]).findIndex(w=>(Number(String(w).replace(',','.'))||0)===top);const rm=est1RM(top,(st.reps||[])[ti]);const prev=sessionsFor(store,ex[0]).filter(([d])=>d<selectedDate);const bestPrev=prev.length?Math.max(...prev.map(([,v])=>topWeight(v))):0;return (rm?' · 1RM est. '+String(rm).replace('.',',')+' kg':'')+(top>bestPrev&&bestPrev>0?' · 🏆 récord de peso':'')})()}</div></div>
      <span class="badge">HECHO</span><button class="mini" data-expand="ex:${i}" aria-label="Ver ${esc(ex[1])}">Ver ▾</button></div></section>`;
      return;
    }
    html+=`<section class="exercise ${st.completed?'done':''}" data-ex="${i}"><div class="exhead"><div class="grow"><h3>${pos+1}. ${esc(ex[1])}</h3>
    <div class="target">Objetivo · ${nSets} × ${ex[3]}${isCardio(ex[0])?' min':''} · descanso ${ex[4]} s · RIR ${esc(suggestedRir(ex[0],selectedDate))}${ex[5]?' · '+esc(ex[5]):''}</div></div>
    <div class="movebtns"><button class="mini" data-move="${pos}:-1" ${pos===0?'disabled':''} aria-label="Subir ${esc(ex[1])}">↑</button><button class="mini" data-move="${pos}:1" ${pos===order.length-1?'disabled':''} aria-label="Bajar ${esc(ex[1])}">↓</button></div>
    ${st.completed?'<span class="badge">HECHO</span><button class="mini" data-expand="ex:'+i+'" aria-label="Contraer">Contraer ▴</button>':''}${i>=plan.ex.length-extras.length&&extras.length?'<button class="mini" data-extra-remove="'+(i-(plan.ex.length-extras.length))+'" aria-label="Quitar ejercicio añadido">✕</button>':''}</div>
    ${isVariant?`<p class="muted">Variante de ${esc(baseEx[1])} · mismas series y RIR, historial propio. <button class="mini" data-variant-undo="${i}">↩ Original</button></p>`:''}
    <div class="row" style="margin:8px 0"><button class="secondary" data-variant-open="${i}">⇄ Variante si está ocupado</button>
    <button class="secondary" data-uni-toggle="${i}">${(u0.uniMode&&u0.uniMode[ex[0]])?'Unilateral (izq + der)':'Simultáneo'}</button>
    <button class="secondary" data-sets="${i}:-1" ${nSets<=1?'disabled':''}>− Serie</button>
    <button class="secondary" data-sets="${i}:1" ${nSets>=8?'disabled':''}>+ Serie</button>
    <button class="secondary" data-ex-remove="${i}">✕ Quitar</button></div>
    ${openVariant===i?`<div class="swapbox"><p class="muted">Mismo patrón, ${ex[2]} series · RIR ${esc(suggestedRir(baseEx[0],selectedDate))}. Lo ya registrado hoy no se toca.</p>
    <div class="altgrid">${variantsFor(baseEx,selectedDate).map(v=>`<button class="alt" data-variant-apply="${i}:${esc(v[0])}|${esc(v[1])}|${v[2]||''}|${esc(v[3]||'')}"><b style="font-size:19px">${esc(v[1])}</b><small>${ex[2]} × ${v[2]||ex[3]}${v[3]?' '+esc(v[3]):''} · historial propio</small></button>`).join('')||'<p class="muted">Sin variantes para este ejercicio.</p>'}</div></div>`:''}
    ${last?`<p class="muted">Anterior (${esc(last[0])}): <b>${esc((last[1].weights||[]).join('/')||last[1].weight||'-')} kg</b> · ${esc((last[1].reps||[]).join('/'))} · RIR ${esc(last[1].rir||'-')}</p>`:''}
    ${isCardio(ex[0])?`<div class="labels"><span>Serie</span><span>Tiempo (min)</span><span></span><span>Hecha</span></div>
    ${st.weights.map((w,s)=>`<div class="setrow"><b>S${s+1}</b>
      <div class="stepper"><button data-step="${i}:${s}:w:-1" aria-label="Menos minutos">−</button><input inputmode="numeric" data-weight="${i}:${s}" value="${esc(w||ex[3])}" placeholder="min"><button data-step="${i}:${s}:w:1" aria-label="Más minutos">+</button></div>
      <span class="muted">minutos</span>
      <button class="setdone ${st.done[s]?'on':''}" data-done="${i}:${s}">${st.done[s]?'✓':'Hecha'}</button></div>`).join('')}`
    :`<div class="labels"><span>Serie</span><span>Peso kg</span><span>${(u0.uniMode&&u0.uniMode[ex[0]])?'Reps izq + der':'Reps'}</span><span>Hecha</span></div>
    ${st.weights.map((w,s)=>`<div class="setrow"><b>S${s+1}</b>
      <div class="stepper"><button data-step="${i}:${s}:w:-2.5" aria-label="Menos peso">−</button><input inputmode="decimal" data-weight="${i}:${s}" value="${esc(w)}" placeholder="kg"><button data-step="${i}:${s}:w:2.5" aria-label="Más peso">+</button></div>
      ${(u0.uniMode&&u0.uniMode[ex[0]])?(()=>{const sd=sideReps(st,s,ex[3],ex[0]);return `<div class="stepper"><input inputmode="numeric" data-repL="${i}:${s}" value="${sd[0]}" aria-label="Repeticiones izquierda"><span class="muted">+</span><input inputmode="numeric" data-repR="${i}:${s}" value="${sd[1]}" aria-label="Repeticiones derecha"><button class="mini" data-dup-side="${i}:${s}" aria-label="Duplicar al otro lado" title="Duplicar al otro lado">=</button><span class="muted" data-side-total="${i}:${s}">=${sd[0]+sd[1]}</span></div>`})()
      :`<div class="stepper"><button data-step="${i}:${s}:r:-1" aria-label="Menos repeticiones">−</button><input inputmode="numeric" data-rep="${i}:${s}" value="${esc(st.reps[s])}"><button data-step="${i}:${s}:r:1" aria-label="Más repeticiones">+</button></div>`}
      <button class="setdone ${st.done[s]?'on':''}" data-done="${i}:${s}">${st.done[s]?'✓':'Hecha'}</button></div>`).join('')}`}
    <label>RIR final</label><input type="text" inputmode="decimal" data-rir="${i}" value="${esc(st.rir)}" placeholder="${esc(suggestedRir(ex[0],selectedDate))}">
    <label>Nota del ejercicio</label><textarea data-note="${i}" rows="2" placeholder="Asiento, agarre, sensaciones...">${esc(notes[ex[0]]||'')}</textarea>
    <label class="check"><input type="checkbox" data-pain="${i}" ${st.pain?'checked':''}><span>Dolor o molestia en este ejercicio</span></label>
    <p class="muted">${esc(advice(store,ex,selectedDate))}</p>
    <details><summary><b>Historial de ${esc(ex[1])}</b></summary>${sessionsFor(store,ex[0]).slice(-6).reverse().map(([d,v])=>`<p class="muted">${esc(d)} · ${esc((v.weights||[]).join('/')||v.weight||'-')} kg · ${esc((v.reps||[]).join('/'))} · RIR ${esc(v.rir||'-')}${v.pain?' · ⚠️ dolor':''}</p>`).join('')||'<p class="muted">Sin sesiones registradas todavía.</p>'}</details>
    <button class="primary" data-save="${i}" style="margin-top:12px">Guardar ejercicio</button></section>`;
  });
  if(removedEx.length)html+=`<section class="card"><h3>Ejercicios quitados hoy</h3>${removedEx.map(k=>{const e=plan.ex.find(x=>x[0]===k);return e?`<div class="meal" style="padding:6px 0"><span class="grow">${esc(e[1])}</span><button class="mini" data-ex-restore="${esc(k)}">↩ Recuperar</button></div>`:''}).join('')}</section>`;
  html+=`<section class="card"><h3>Biblioteca de ejercicios</h3><p class="muted">${LIBRARY.length} ejercicios y actividades. Busca por nombre, grupo o material y añade a la sesión de hoy.</p>
  <input type="search" id="libSearch" placeholder="Buscar: remo, polea, glúteo..." style="width:100%">
  <div class="row" style="flex-wrap:wrap;margin-top:10px">${LIB_MUSCLES.map(m=>`<button class="mini" data-lib-muscle="${m}">${m}</button>`).join('')}</div>
  <div id="libResults" style="margin-top:10px"></div></section>`;
  if(plan.ex.length)html+=`<section class="card"><h3>Calculadora de discos</h3><p class="muted">Peso total con barra de 20 kg: discos por lado.</p>
  <div class="row"><input type="number" id="plateTotal" inputmode="decimal" value="60" style="max-width:120px"><span class="muted">kg en total</span></div>
  <p id="plateResult" style="font-size:19px"></p></section>`;
  $('#app').innerHTML=html;
  const plateCalcUI=()=>{const el=$('#plateResult');if(!el)return;const r=plateCalc(Number($('#plateTotal').value)||0);
    el.innerHTML=r?(r.discs.length?'<b>'+r.discs.join(' + ')+'</b> por lado':'Solo la barra')+(r.rest>0?' · sobran '+String(r.rest*2).replace('.',',')+' kg sin disco exacto':''):'Peso menor que la barra.'};
  const pt=$('#plateTotal');if(pt){pt.oninput=plateCalcUI;plateCalcUI()}
  let libMuscle='Todos';
  const libRender=()=>{const q=$('#libSearch')?$('#libSearch').value:'';
    const res=searchLibrary(q,libMuscle).slice(0,30);
    $('#libResults').innerHTML=res.length?res.map(e=>`<div class="meal" style="padding:8px 0;border-top:1px solid var(--line,#333)"><div class="grow"><b>${esc(e[0])}</b>
    <p class="muted" style="margin:2px 0">${esc(e[1])} · ${esc(e[2])} · ${e[3]} × ${e[4]}${e[5]?' · descanso '+e[5]+' s':''}<br>${esc(e[6])}</p></div>
    <button class="mini" data-lib-add="${esc(e[0])}">＋ Añadir</button></div>`).join(''):'<p class="muted">Sin resultados para esa búsqueda.</p>';
    document.querySelectorAll('[data-lib-add]').forEach(btn=>btn.onclick=()=>{
      const e=LIBRARY.find(x=>x[0]===btn.dataset.libAdd);if(!e)return;
      const x=unified(store);x.extraEx=x.extraEx||{};x.extraEx[selectedDate]=x.extraEx[selectedDate]||[];
      x.extraEx[selectedDate].push([e[0],e[0],e[3],e[4],e[5]||90,e[6]]);
      saveUnified(store,x);pendingFocus='[data-ex="'+(plan.ex.length)+'"]';render();
    });};
  const ls=$('#libSearch');if(ls){ls.oninput=libRender;
    document.querySelectorAll('[data-lib-muscle]').forEach(btn=>btn.onclick=()=>{libMuscle=btn.dataset.libMuscle;libRender()});
    libRender();}
  document.querySelectorAll('[data-extra-remove]').forEach(btn=>btn.onclick=()=>{
    const x=unified(store);if(x.extraEx&&x.extraEx[selectedDate])x.extraEx[selectedDate].splice(Number(btn.dataset.extraRemove),1);
    saveUnified(store,x);render();});
  const shift=n=>{const d=new Date(selectedDate+'T12:00:00');d.setDate(d.getDate()+n);selectedDate=iso(d);render()};
  $('#prevDay').onclick=()=>shift(-1);$('#nextDay').onclick=()=>shift(1);
  document.querySelectorAll('[data-expand]').forEach(btn=>btn.onclick=()=>{const[kind,idx]=btn.dataset.expand.split(':');const key=kind+':'+selectedDate+':'+idx;expandedDone.has(key)?expandedDone.delete(key):expandedDone.add(key);render()});

  $('#todayBtn').onclick=()=>{selectedDate=iso();render()};
  drawTimer();
  document.querySelectorAll('[data-move]').forEach(btn=>btn.onclick=()=>{
    const[pos,dir]=btn.dataset.move.split(':').map(Number);
    const x=unified(store);x.exOrder=x.exOrder||{};
    let ord=(x.exOrder[selectedDate]||plan.ex.map((_,i)=>i)).filter(i=>plan.ex[i]);
    plan.ex.forEach((_,i)=>{if(!ord.includes(i))ord.push(i)});
    const j=pos+dir;if(j<0||j>=ord.length)return;
    [ord[pos],ord[j]]=[ord[j],ord[pos]];
    x.exOrder[selectedDate]=ord;saveUnified(store,x);render();
  });
  const tp=$('#timerPlus'),ts=$('#timerSkip');
  if(ts)ts.onclick=stopTimer;
  if(tp)tp.onclick=()=>{if(timer){timer.endsAt+=15000;drawTimer()}};
  const captureDrafts=()=>{
    const x=unified(store);x.drafts=x.drafts||{};x.drafts[selectedDate]=x.drafts[selectedDate]||{};
    order.forEach(i=>{
      const ex=effectiveExercise(store,selectedDate,plan.ex[i]);
      const weights=[],reps=[],done=[],sides=[];
      for(let s=0;s<setsFor(ex);s++){
        const w=document.querySelector(`[data-weight="${i}:${s}"]`),r=document.querySelector(`[data-rep="${i}:${s}"]`),d=document.querySelector(`[data-done="${i}:${s}"]`);
        const rl=document.querySelector(`[data-repL="${i}:${s}"]`),rr=document.querySelector(`[data-repR="${i}:${s}"]`);
        if(!w)return;weights.push(w.value.trim());
        if(rl&&rr){const L=Number(rl.value)||0,R=Number(rr.value)||0;sides.push([L,R]);reps.push(L+R)}
        else reps.push(r?Number(r.value)||0:Number(w.value)||0);
        done.push(d.classList.contains('on'));
      }
      x.drafts[selectedDate][ex[0]]={weights,reps,done,sides:sides.length?sides:null,rir:document.querySelector(`[data-rir="${i}"]`).value.trim(),pain:document.querySelector(`[data-pain="${i}"]`).checked};
    });
    saveUnified(store,x);
  };
  document.querySelectorAll('[data-variant-open]').forEach(b=>b.onclick=()=>{captureDrafts();const i=Number(b.dataset.variantOpen);openVariant=openVariant===i?null:i;render()});
  document.querySelectorAll('[data-variant-apply]').forEach(b=>b.onclick=()=>{
    captureDrafts();
    const[i,rest]=b.dataset.variantApply.split(/:(.+)/);const[key,name,reps,note]=rest.split('|');
    const x=unified(store);x.exVariant=x.exVariant||{};x.exVariant[selectedDate]=x.exVariant[selectedDate]||{};
    x.exVariant[selectedDate][plan.ex[Number(i)][0]]=[key,name,Number(reps)||undefined,note||undefined];saveUnified(store,x);openVariant=null;pendingFocus='[data-ex="'+i+'"]';render();
  });
  document.querySelectorAll('[data-variant-undo]').forEach(b=>b.onclick=()=>{
    captureDrafts();
    const x=unified(store);if(x.exVariant&&x.exVariant[selectedDate])delete x.exVariant[selectedDate][plan.ex[Number(b.dataset.variantUndo)][0]];
    saveUnified(store,x);render();
  });
  document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
    const[i,s,kind,delta]=b.dataset.step.split(':');
    const input=document.querySelector(kind==='w'?`[data-weight="${i}:${s}"]`:`[data-rep="${i}:${s}"]`);
    const cur=Number(String(input.value).replace(',','.'))||0;
    input.value=String(Math.max(0,Math.round((cur+Number(delta))*10)/10)).replace('.',',');
  });
  document.querySelectorAll('[data-done]').forEach(b=>b.onclick=()=>{
    b.classList.toggle('on');b.textContent=b.classList.contains('on')?'✓':'Hecha';
    if(b.classList.contains('on')){const[i,s]=b.dataset.done.split(':').map(Number);
      const ex=effectiveExercise(store,selectedDate,plan.ex[i]);startTimer(ex[4],ex[1]);
      const nw=document.querySelector(`[data-weight="${i}:${s+1}"]`),nr=document.querySelector(`[data-rep="${i}:${s+1}"]`);
      const cw=document.querySelector(`[data-weight="${i}:${s}"]`),cr=document.querySelector(`[data-rep="${i}:${s}"]`);
      if(nw&&cw&&cw.value)nw.value=cw.value;
      if(nr&&cr&&cr.value)nr.value=cr.value;
      ['repL','repR'].forEach(k=>{const n=document.querySelector(`[data-${k}="${i}:${s+1}"]`),c=document.querySelector(`[data-${k}="${i}:${s}"]`);if(n&&c&&c.value)n.value=c.value});}
    captureDrafts();
  });
  document.querySelectorAll('[data-weight],[data-rep],[data-repL],[data-repR],[data-rir],[data-pain]').forEach(el=>{el.oninput=()=>{captureDrafts();
    const key=el.dataset.repL||el.dataset.repR;
    if(key){const l=document.querySelector(`[data-repL="${key}"]`),r=document.querySelector(`[data-repR="${key}"]`),t=document.querySelector(`[data-side-total="${key}"]`);
      if(l&&r&&t)t.textContent='='+((Number(l.value)||0)+(Number(r.value)||0))}};el.onchange=()=>captureDrafts()});
  document.querySelectorAll('[data-uni-toggle]').forEach(b=>b.onclick=()=>{
    captureDrafts();
    const i=Number(b.dataset.uniToggle),ex=effectiveExercise(store,selectedDate,plan.ex[i]);
    const x=unified(store);x.uniMode=x.uniMode||{};x.uniMode[ex[0]]=!x.uniMode[ex[0]];
    saveUnified(store,x);pendingFocus='[data-ex="'+i+'"]';render();
  });
  document.querySelectorAll('[data-sets]').forEach(b=>b.onclick=()=>{
    captureDrafts();
    const[i,dir]=b.dataset.sets.split(':').map(Number),ex=effectiveExercise(store,selectedDate,plan.ex[i]);
    const x=unified(store);x.setCount=x.setCount||{};x.setCount[selectedDate]=x.setCount[selectedDate]||{};
    const cur=(x.setCount[selectedDate][ex[0]]||ex[2])+dir;
    x.setCount[selectedDate][ex[0]]=Math.min(8,Math.max(1,cur));
    saveUnified(store,x);pendingFocus='[data-ex="'+i+'"]';render();
  });
  document.querySelectorAll('[data-ex-remove]').forEach(b=>b.onclick=()=>{
    captureDrafts();
    const i=Number(b.dataset.exRemove);
    const x=unified(store);
    if(i>=plan.ex.length-extras.length&&extras.length){x.extraEx[selectedDate].splice(i-(plan.ex.length-extras.length),1)}
    else{x.removedEx=x.removedEx||{};x.removedEx[selectedDate]=x.removedEx[selectedDate]||[];
      if(!x.removedEx[selectedDate].includes(plan.ex[i][0]))x.removedEx[selectedDate].push(plan.ex[i][0])}
    saveUnified(store,x);render();
  });
  document.querySelectorAll('[data-ex-restore]').forEach(b=>b.onclick=()=>{
    const x=unified(store);
    if(x.removedEx&&x.removedEx[selectedDate])x.removedEx[selectedDate]=x.removedEx[selectedDate].filter(k=>k!==b.dataset.exRestore);
    saveUnified(store,x);render();
  });
  document.querySelectorAll('[data-dup-side]').forEach(b=>b.onclick=()=>{
    const[i,s]=b.dataset.dupSide.split(':');
    const l=document.querySelector(`[data-repL="${i}:${s}"]`),r=document.querySelector(`[data-repR="${i}:${s}"]`);
    if(l&&r)r.value=l.value;
  });
  document.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>{
    const i=Number(b.dataset.save),ex=effectiveExercise(store,selectedDate,plan.ex[i]);
    const weights=[],reps=[],done=[],sides=[];
    for(let s=0;s<setsFor(ex);s++){
      weights.push(document.querySelector(`[data-weight="${i}:${s}"]`).value.trim());
      const rl=document.querySelector(`[data-repL="${i}:${s}"]`),rr=document.querySelector(`[data-repR="${i}:${s}"]`);
      if(rl&&rr){const L=Number(rl.value)||0,R=Number(rr.value)||0;sides.push([L,R]);reps.push(L+R)}
      else{const rEl=document.querySelector(`[data-rep="${i}:${s}"]`);reps.push(rEl?Number(rEl.value)||0:Number(weights[s])||0)}
      done.push(document.querySelector(`[data-done="${i}:${s}"]`).classList.contains('on'));
    }
    const state={weights,reps,done,sides:sides.length?sides:null,rir:document.querySelector(`[data-rir="${i}"]`).value.trim(),
      pain:document.querySelector(`[data-pain="${i}"]`).checked,completed:done.every(Boolean)};
    storeExercise(store,selectedDate,day,ex,state);expandedDone.delete('ex:'+selectedDate+':'+i);
    if(state.completed){
      const hAfter=loadHistory(store),posNow=order.indexOf(i);
      const nextIdx=order.slice(posNow+1).concat(order.slice(0,posNow)).find(j=>{
        const e2=effectiveExercise(store,selectedDate,plan.ex[j]);
        return !(hAfter[selectedDate]&&hAfter[selectedDate].ex&&hAfter[selectedDate].ex[e2[0]]&&hAfter[selectedDate].ex[e2[0]].completed);
      });
      pendingFocus='[data-ex="'+(nextIdx===undefined?i:nextIdx)+'"]';
    }
    const xd=unified(store);if(xd.drafts&&xd.drafts[selectedDate])delete xd.drafts[selectedDate][ex[0]];saveUnified(store,xd);
    const n=readJSON(store,NOTES_KEY,{});n[ex[0]]=document.querySelector(`[data-note="${i}"]`).value;store.setItem(NOTES_KEY,JSON.stringify(n));
    render();
  });
}
function swapPanel(mealIdx,itemIdx,itemText){
  const parsed=parseItem(itemText);
  if(!parsed.food||!parsed.grams)return `<div class="swapbox"><p class="muted">Este alimento no está en la tabla de equivalencias. Puedes escribir tu sustitución abajo.</p>
  <div class="row"><input type="text" id="swapCustomText" placeholder="Ej.: 150 g queso cottage"><button class="secondary" data-swap-custom-text="${mealIdx}:${itemIdx}">Usar</button></div></div>`;
  const orig=macrosFor(parsed.food,parsed.grams);
  const alts=alternativesFor(itemText);
  const basis=equivalenceBasis(parsed.food)==='p'?'misma proteína':equivalenceBasis(parsed.food)==='kcal'?'mismas kcal':'mismos hidratos';
  const PREF={huevo:'claras',claras:'queso_batido',pollo:'pavo',pavo:'pollo',lomo_pavo:'pavo',ternera:'pollo',lomo:'pollo',merluza:'bacalao',bacalao:'merluza',dorada:'merluza',salmon:'dorada',atun:'pollo',queso_batido:'cottage',cottage:'quark',quark:'cottage',yogur:'queso_batido',proteina_polvo:'queso_batido',avena:'crema_arroz',crema_arroz:'avena',arroz:'pasta',pasta:'arroz',patata:'batata',batata:'patata',pan_integral:'wasa',wasa:'pan_integral',lentejas:'garbanzos',garbanzos:'lentejas',kiwi:'manzana',platano:'manzana',arandanos:'kiwi',melocoton:'manzana',manzana:'kiwi',aguacate:'pistachos',aove:'aguacate',pistachos:'nueces',nueces:'almendras',almendras:'nueces',verdura:'ensalada',ensalada:'verdura',leche:'yogur',bebida_almendras:'leche'};
  const rec=alts.find(a=>a.food[0]===PREF[parsed.food[0]])||alts.slice().sort((a,b)=>Math.abs(a.macros.kcal-orig.kcal)-Math.abs(b.macros.kcal-orig.kcal))[0];
  return `<div class="swapbox">
  <p class="muted">Sustituir <b>${esc(itemText)}</b> (${orig.kcal} kcal · P ${orig.p} g · H ${orig.c} g · G ${orig.f} g).</p>
  ${stateLine(parsed.food[0],parsed.grams)?`<p class="muted">⚖️ ${esc(stateLine(parsed.food[0],parsed.grams))}</p>`:''}
  ${rec?`<button class="primary" data-swap-apply="${mealIdx}:${itemIdx}:${esc(rec.label)}">Cambiar por ${rec.grams} g de ${esc(rec.food[1].toLowerCase())}</button>
  <p class="muted" style="text-align:center">Peso ajustado automáticamente · ${rec.macros.kcal} kcal · P ${rec.macros.p} g · H ${rec.macros.c} g</p>`:''}
  <p class="muted">Otras opciones con ${basis}:</p>
  <div class="altgrid">${alts.map(a=>`<button class="alt" data-swap-apply="${mealIdx}:${itemIdx}:${esc(a.label)}"><b>${a.grams} g</b><span>${esc(a.food[1])}</span><small>${a.macros.kcal} kcal · P ${a.macros.p} g · H ${a.macros.c} g</small></button>`).join('')}</div>
  <label>O elige cualquier alimento: la cantidad equivalente se pone sola</label>
  <div class="row"><select id="swapFood" data-orig-food="${parsed.food[0]}" data-orig-grams="${parsed.grams}">${FOODS.map(f=>`<option value="${f[0]}" ${f[0]===parsed.food[0]?'selected':''}>${esc(f[1])}</option>`).join('')}</select></div>
  <div class="stepper" style="margin-top:10px"><button id="swapMinus" aria-label="Menos gramos">−</button><input id="swapGrams" inputmode="numeric" value="${parsed.grams}"><button id="swapPlus" aria-label="Más gramos">+</button></div>
  <p class="muted" id="swapPreview"></p>
  <div class="row"><button class="primary" data-swap-custom="${mealIdx}:${itemIdx}">Usar esta sustitución</button><button class="secondary" data-swap-close="1">Cerrar</button></div>
  </div>`;
}
function renderNutricion(){
  setTitle('Nutrición',fmtDate(selectedDate));
  const plan=planForDate(selectedDate),t=targetsFor(selectedDate,plan.type),u=unified(store);
  const meals=menusForDate(selectedDate),st=u.meals[selectedDate]||{},swaps=(u.swaps&&u.swaps[selectedDate])||{},omitted=(u.omitted&&u.omitted[selectedDate])||{},added=(u.added&&u.added[selectedDate])||{},qty=(u.qty&&u.qty[selectedDate])||{};
  let html=warnCard()+`<section class="hero"><div class="eyebrow">Objetivo del día</div><h2>${t.kcal?t.kcal.toLocaleString('es-ES')+' kcal':'Día flexible'}</h2>
  <p>Proteína ${t.p} g${t.kcal?' · Hidratos '+t.c+' g · Grasas '+t.f+' g':''}. ${selectedDate>='2027-01-04'?'Proyecto Junio 2027: déficit ligero, ajuste entre semana y findes sociales protegidos.':'Menús de Nutrition V9.17.0.'}</p>
  <p class="muted">Toca <b>⇄</b> en cualquier alimento para ver equivalencias con pesos, o elige otro alimento y ajusta los gramos.</p>
  <label class="check"><input type="checkbox" id="autoAdjust" ${u.autoAdjust?'checked':''}><span><b>Ajuste automático de macros</b>: si cambias cantidades, compenso en la misma comida para volver al objetivo</span></label>
  <div class="bar"><i style="width:${proteinDone(selectedDate)}%"></i></div><p class="muted">Menú completado: ${proteinDone(selectedDate)} %</p>
  ${(()=>{const orig={kcal:0,p:0,c:0,f:0},now={kcal:0,p:0,c:0,f:0};
    meals.forEach((meal,i)=>{const o=mealMacros(meal[1]);orig.kcal+=o.kcal;orig.p+=o.p;orig.c+=o.c;orig.f+=o.f;
      const eff=meal[1].map((x,j)=>omitted[i+':'+j]?null:(qty[i+':'+j]||swaps[i+':'+j]||x)).filter(Boolean).concat(added[i]||[]);
      const n=mealMacros(eff);now.kcal+=n.kcal;now.p+=n.p;now.c+=n.c;now.f+=n.f});
    const d=(a,b)=>((a-b)>0?'+':'')+(a-b);
    return `<p class="muted">Día ahora: <b>≈ ${now.kcal} kcal · P ${now.p} g · H ${now.c} g · G ${now.f} g</b><br>Menú original: ≈ ${orig.kcal} kcal · P ${orig.p} g · H ${orig.c} g · G ${orig.f} g<br>Diferencia: ${d(now.kcal,orig.kcal)} kcal · P ${d(now.p,orig.p)} g · H ${d(now.c,orig.c)} g · G ${d(now.f,orig.f)} g</p>`})()}
  </section>`;
  html+=(()=>{const d0=new Date(selectedDate+'T12:00:00');const dow=(d0.getDay()+6)%7;d0.setDate(d0.getDate()-dow);
    const days=[...Array(7)].map((_,k)=>{const d=new Date(d0);d.setDate(d0.getDate()+k);return iso(d)});
    return `<section class="card"><h3>Resumen de comidas de la semana</h3>
    <p class="muted">Semana del ${esc(fmtDate(days[0]))} al ${esc(fmtDate(days[6]))}. Toca un día para ver sus comidas.</p>
    ${days.map(date=>{const ms=menusForDate(date),pl=planForDate(date),tt=targetsFor(date,pl.type);
      const stt=u.meals[date]||{};const doneN=ms.filter((_,mi)=>stt[mi]&&stt[mi].status==='done').length;
      const tot=ms.reduce((a,m)=>{const mm=mealMacros(m[1]);a.kcal+=mm.kcal;a.p+=mm.p;return a},{kcal:0,p:0});
      return `<details ${date===selectedDate?'open':''}><summary><b>${esc(dayName(date))} ${esc(date.slice(8,10))}/${esc(date.slice(5,7))}</b> · ${tt.kcal?tt.kcal.toLocaleString('es-ES')+' kcal':'flexible'} · P ${tt.p} g · menú ≈ ${tot.kcal} kcal · P ${tot.p} g${doneN?' · '+doneN+'/'+ms.length+' hechas':''}</summary>
      ${ms.map(m=>`<p class="muted" style="margin:6px 0"><b>${esc(m[0])}:</b> ${esc(m[1].join(' · '))}</p>`).join('')}</details>`}).join('')}
    </section>`})();
  meals.forEach((meal,i)=>{
    const s=st[i]||{status:'pending',substitute:''};
    const label=s.status==='done'?'HECHA':s.status==='skipped'?'OMITIDA':s.status==='substituted'?'SUSTITUIDA':'PENDIENTE';
    const effective=meal[1].map((x,j)=>omitted[i+':'+j]?null:(qty[i+':'+j]||swaps[i+':'+j]||x)).filter(Boolean).concat(added[i]||[]);
    const mm=mealMacros(effective),mo=mealMacros(meal[1]);
    const dd=(a,b)=>((a-b)>0?'+':'')+(a-b);
    if((s.status==='done'||s.status==='skipped'||s.status==='substituted')&&!expandedDone.has('meal:'+selectedDate+':'+i)){
      html+=`<section class="card" data-meal-card="${i}"><div class="meal"><div class="grow"><h3>${esc(meal[0])}</h3>
      <p class="muted" style="margin:4px 0">${s.status==='substituted'&&s.substitute?esc(s.substitute)+' · ':''}≈ ${mm.kcal} kcal · P ${mm.p} g · H ${mm.c} g · G ${mm.f} g</p></div>
      <span class="status ${s.status==='done'?'done':'skipped'}">${label}</span>
      <button class="mini" data-expand="meal:${i}" aria-label="Ver ${esc(meal[0])}">Ver ▾</button></div></section>`;
      return;
    }
    html+=`<section class="card" data-meal-card="${i}"><div class="meal"><div class="grow"><h3>${esc(meal[0])}</h3>
    <p class="muted" style="margin:4px 0">Ahora: <b>≈ ${mm.kcal} kcal · P ${mm.p} g · H ${mm.c} g · G ${mm.f} g</b><br>
    Original: ≈ ${mo.kcal} kcal · P ${mo.p} g · H ${mo.c} g · G ${mo.f} g${mm.kcal!==mo.kcal||mm.p!==mo.p?`<br>Diferencia: ${dd(mm.kcal,mo.kcal)} kcal · P ${dd(mm.p,mo.p)} g · H ${dd(mm.c,mo.c)} g · G ${dd(mm.f,mo.f)} g`:''}</p>
    <ul class="foodlist">${meal[1].map((x,j)=>{
      const sw=swaps[i+':'+j],om=omitted[i+':'+j];
      if(om)return `<li><span class="grow"><s>${esc(sw||x)}</s> <span class="muted">omitido</span></span>
      <button class="mini" data-omit-undo="${i}:${j}" aria-label="Recuperar ${esc(x)}">↩</button></li>`;
      const cur=qty[i+':'+j]||sw||x;
      return `<li><span class="grow" data-swap-open="${i}:${j}" style="cursor:pointer">${cur!==x?`<s>${esc(x)}</s><br><b>${esc(cur)}</b>`:esc(x)}</span>
      <button class="mini" data-qty="${i}:${j}:-1" aria-label="Menos cantidad de ${esc(x)}">−</button>
      <button class="mini" data-qty="${i}:${j}:1" aria-label="Más cantidad de ${esc(x)}">＋</button>
      ${sw||qty[i+':'+j]?`<button class="mini" data-swap-undo="${i}:${j}" aria-label="Deshacer cambio">↩</button>`:''}
      <button class="mini" data-swap-open="${i}:${j}" aria-label="Sustituir ${esc(x)}">⇄</button>
      <button class="mini" data-omit="${i}:${j}" aria-label="Omitir ${esc(x)}">✕</button></li>
      ${openSwap===i+':'+j?`<li class="swapli">${swapPanel(i,j,sw||x)}</li>`:''}`;
    }).join('')}
    ${(added[i]||[]).map((x,k)=>`<li><span class="grow"><b>${esc(x)}</b> <span class="muted">añadido</span></span>
    <button class="mini" data-added-remove="${i}:${k}" aria-label="Quitar ${esc(x)}">✕</button></li>`).join('')}
    </ul>
    <div class="row" style="margin-top:10px"><button class="secondary" data-add-open="${i}">＋ Añadir alimento</button>
    ${Math.abs(mm.kcal-mo.kcal)>=20||Math.abs(mm.p-mo.p)>=4?`<button class="secondary" data-adjust="${i}">⚖️ Ajustar al objetivo</button>`:''}</div>
    ${openAdd===i?`<div class="swapbox"><label>Alimento nuevo</label>
    <select id="addFood">${FOODS.map(f=>`<option value="${f[0]}">${esc(f[1])}</option>`).join('')}</select>
    <div class="stepper" style="margin-top:10px"><button id="addMinus" aria-label="Menos gramos">−</button><input id="addGrams" inputmode="numeric" value="100"><button id="addPlus" aria-label="Más gramos">+</button></div>
    <p class="muted" id="addPreview"></p>
    <div class="row"><button class="primary" data-add-apply="${i}">Añadir a ${esc(meal[0].toLowerCase())}</button><button class="secondary" data-add-close="1">Cerrar</button></div></div>`:''}
    ${s.substitute?`<p class="muted">Sustitución de comida: ${esc(s.substitute)}</p>`:''}</div><span class="status ${s.status==='done'?'done':s.status==='skipped'?'skipped':''}">${label}</span></div>
    <div class="row" style="margin-top:14px">${s.status==='done'||s.status==='skipped'||s.status==='substituted'?`<button class="secondary" data-expand="meal:${i}">Contraer ▴</button>`:''}<button class="secondary" data-meal="${i}:done">Hecha</button><button class="secondary" data-meal="${i}:skipped">Omitida</button><button class="secondary" data-meal="${i}:substituted">Otra comida</button></div></section>`;
  });
  html+=`<section class="card"><h3>Calculadora de equivalencias</h3><p class="muted">Tengo un alimento y quiero cambiarlo por otro manteniendo proteína, hidratos o kcal según el tipo.</p>
  <label>Tengo</label><div class="row"><select id="eqFrom">${FOODS.map(f=>`<option value="${f[0]}">${esc(f[1])}</option>`).join('')}</select>
  <input type="number" id="eqGrams" inputmode="numeric" value="180" style="max-width:110px"></div>
  <label>Quiero</label><select id="eqTo">${FOODS.map(f=>`<option value="${f[0]}" ${f[0]==='merluza'?'selected':''}>${esc(f[1])}</option>`).join('')}</select>
  <p id="eqResult" style="font-size:20px"></p></section>`;
  html+=`<section class="card"><h3>Congelado, crudo o cocinado</h3><p class="muted">Los pesos de tu menú son en crudo (arroz y pasta en seco, legumbres ya cocidas). Si pesas el alimento congelado o ya cocinado, aquí tienes el equivalente.</p>
  <label>Alimento</label><select id="stFood">${Object.keys(STATE_YIELD).map(k=>{const f=foodByKey(k);return `<option value="${k}">${esc(f?f[1]:k)}</option>`}).join('')}</select>
  <label>Lo peso así</label><div class="row"><select id="stState"><option value="0">Congelado</option><option value="1" selected>Crudo</option><option value="2">Cocinado</option></select>
  <input type="number" id="stGrams" inputmode="numeric" value="180" style="max-width:110px"></div>
  <p id="stResult" style="font-size:19px"></p>
  <p class="muted">Orientativo: la carne pierde ~28 % al cocinarse, el pescado ~20 %; el arroz seco triplica casi su peso cocido y la pasta algo más del doble. El congelado incluye algo de glaseado de hielo.</p></section>`;
  $('#app').innerHTML=html;
  const autoAdjustMeal=(x,i,excludeJ)=>autoAdjustMealState(x,selectedDate,meals[i],i,excludeJ);
  const maybeAuto=(x,i,excludeJ)=>maybeAutoState(x,selectedDate,meals,i,excludeJ);
  const changedJs=(x,i)=>userChangedJs(x,selectedDate,meals[i],i);
  const applySwap=(key,label)=>{const x=unified(store);const[ai,aj]=key.split(':').map(Number);clearCompensation(x,selectedDate,ai,aj,true);x.swaps=x.swaps||{};x.swaps[selectedDate]=x.swaps[selectedDate]||{};x.swaps[selectedDate][key]=label;maybeAuto(x,ai,aj);saveUnified(store,x);openSwap=null;render()};
  const aa=$('#autoAdjust');if(aa)aa.onchange=()=>{const x=unified(store);x.autoAdjust=aa.checked;if(aa.checked)meals.forEach((_,i)=>autoAdjustMeal(x,i,changedJs(x,i)));saveUnified(store,x);render()};
  document.querySelectorAll('[data-adjust]').forEach(btn=>btn.onclick=()=>{
    const x=unified(store);const mi=Number(btn.dataset.adjust);const ch=autoAdjustMeal(x,mi,changedJs(x,mi));saveUnified(store,x);render();
    if(ch.length)alert('Ajustado: '+ch.join(' · '));else alert('Ya está en el objetivo o no hay alimento para compensar en esta comida.');
  });
  document.querySelectorAll('[data-qty]').forEach(b=>b.onclick=()=>{
    const[i,j,dir]=b.dataset.qty.split(':').map(Number),key=i+':'+j;
    const x=unified(store);x.qty=x.qty||{};x.qty[selectedDate]=x.qty[selectedDate]||{};
    const curText=x.qty[selectedDate][key]||(x.swaps&&x.swaps[selectedDate]&&x.swaps[selectedDate][key])||meals[i][1][j];
    const parsed=parseItem(curText);if(!parsed.food||!parsed.grams)return;
    let grams,label;
    if(parsed.food[0]==='huevo'){const units=Math.max(1,Math.round(parsed.grams/50)+dir);grams=units*50;label=units+(units===1?' huevo':' huevos')}
    else{const step=parsed.grams>=200?25:10;grams=Math.max(step,parsed.grams+dir*step);label=grams+' g '+parsed.food[1].toLowerCase()}
    if(x.comp&&x.comp[selectedDate]&&x.comp[selectedDate][i])delete x.comp[selectedDate][i][j];
    const origParsed=parseItem(meals[i][1][j]);
    if(origParsed.food&&origParsed.food[0]===parsed.food[0]&&origParsed.grams===grams)delete x.qty[selectedDate][key];
    else x.qty[selectedDate][key]=label;
    maybeAuto(x,i,j);saveUnified(store,x);render();
  });
  document.querySelectorAll('[data-omit]').forEach(b=>b.onclick=()=>{const x=unified(store);x.omitted=x.omitted||{};x.omitted[selectedDate]=x.omitted[selectedDate]||{};x.omitted[selectedDate][b.dataset.omit]=true;maybeAuto(x,Number(b.dataset.omit.split(':')[0]),Number(b.dataset.omit.split(':')[1]));saveUnified(store,x);openSwap=null;render()});
  document.querySelectorAll('[data-omit-undo]').forEach(b=>b.onclick=()=>{const x=unified(store);if(x.omitted&&x.omitted[selectedDate])delete x.omitted[selectedDate][b.dataset.omitUndo];const[oi,oj]=b.dataset.omitUndo.split(':').map(Number);maybeAuto(x,oi,oj);saveUnified(store,x);render()});
  document.querySelectorAll('[data-added-remove]').forEach(b=>b.onclick=()=>{const[i,k]=b.dataset.addedRemove.split(':').map(Number);const x=unified(store);if(x.added&&x.added[selectedDate]&&x.added[selectedDate][i])x.added[selectedDate][i].splice(k,1);maybeAuto(x,i,-1);saveUnified(store,x);render()});
  document.querySelectorAll('[data-add-open]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.addOpen);openAdd=openAdd===i?null:i;render()});
  document.querySelectorAll('[data-add-close]').forEach(b=>b.onclick=()=>{openAdd=null;render()});
  document.querySelectorAll('[data-add-apply]').forEach(b=>b.onclick=()=>{
    const f=foodByKey($('#addFood').value),g=Math.max(0,Number($('#addGrams').value)||0);if(!f||!g)return;
    const x=unified(store);x.added=x.added||{};x.added[selectedDate]=x.added[selectedDate]||{};
    x.added[selectedDate][b.dataset.addApply]=x.added[selectedDate][b.dataset.addApply]||[];
    x.added[selectedDate][b.dataset.addApply].push(g+' g '+f[1].toLowerCase());
    maybeAuto(x,Number(b.dataset.addApply),-1);saveUnified(store,x);openAdd=null;render();
  });
  const addPreview=()=>{const f=foodByKey($('#addFood')?.value),g=Number($('#addGrams')?.value)||0,el=$('#addPreview');
    if(f&&el){const m=macrosFor(f,g);el.textContent=g+' g de '+f[1].toLowerCase()+' ≈ '+m.kcal+' kcal · P '+m.p+' g · H '+m.c+' g · G '+m.f+' g'}};
  const af=$('#addFood'),ag=$('#addGrams');
  if(af){af.onchange=addPreview;ag.oninput=addPreview;addPreview();
    $('#addMinus').onclick=()=>{ag.value=Math.max(0,(Number(ag.value)||0)-10);addPreview()};
    $('#addPlus').onclick=()=>{ag.value=(Number(ag.value)||0)+10;addPreview()};}
  document.querySelectorAll('[data-swap-open]').forEach(b=>b.onclick=()=>{openSwap=openSwap===b.dataset.swapOpen?null:b.dataset.swapOpen;render()});
  document.querySelectorAll('[data-swap-undo]').forEach(b=>b.onclick=()=>{const x=unified(store);if(x.swaps&&x.swaps[selectedDate])delete x.swaps[selectedDate][b.dataset.swapUndo];if(x.qty&&x.qty[selectedDate])delete x.qty[selectedDate][b.dataset.swapUndo];const[si,sj]=b.dataset.swapUndo.split(':').map(Number);maybeAuto(x,si,sj);saveUnified(store,x);render()});
  document.querySelectorAll('[data-swap-apply]').forEach(b=>b.onclick=()=>{const p=b.dataset.swapApply.split(':');applySwap(p[0]+':'+p[1],p.slice(2).join(':'))});
  document.querySelectorAll('[data-swap-close]').forEach(b=>b.onclick=()=>{openSwap=null;render()});
  document.querySelectorAll('[data-swap-custom]').forEach(b=>b.onclick=()=>{
    const f=foodByKey($('#swapFood').value),g=Math.max(0,Number($('#swapGrams').value)||0);
    if(!f||!g)return;applySwap(b.dataset.swapCustom,g+' g '+f[1].toLowerCase());
  });
  document.querySelectorAll('[data-swap-custom-text]').forEach(b=>b.onclick=()=>{
    const v=$('#swapCustomText').value.trim();if(v)applySwap(b.dataset.swapCustomText,v);
  });
  const preview=()=>{const f=foodByKey($('#swapFood')?.value),g=Number($('#swapGrams')?.value)||0,el=$('#swapPreview');
    if(f&&el){const m=macrosFor(f,g);el.textContent=g+' g de '+f[1].toLowerCase()+' ≈ '+m.kcal+' kcal · P '+m.p+' g · H '+m.c+' g · G '+m.f+' g'}};
  const sf=$('#swapFood'),sg=$('#swapGrams');
  if(sf){sf.onchange=()=>{const from=foodByKey(sf.dataset.origFood),to=foodByKey(sf.value);const eg=equivalentGrams(from,Number(sf.dataset.origGrams),to);if(eg)sg.value=eg;preview()};sg.oninput=preview;preview();
    $('#swapMinus').onclick=()=>{sg.value=Math.max(0,(Number(sg.value)||0)-10);preview()};
    $('#swapPlus').onclick=()=>{sg.value=(Number(sg.value)||0)+10;preview()};}
  const eq=()=>{const a=foodByKey($('#eqFrom').value),b=foodByKey($('#eqTo').value),g=Number($('#eqGrams').value)||0;
    const eg=equivalentGrams(a,g,b),m=macrosFor(b,eg),o=macrosFor(a,g);
    $('#eqResult').innerHTML=g+' g de '+esc(a[1].toLowerCase())+' ('+o.kcal+' kcal · P '+o.p+' g · H '+o.c+' g) ≈ <b>'+eg+' g de '+esc(b[1].toLowerCase())+'</b> ('+m.kcal+' kcal · P '+m.p+' g · H '+m.c+' g)';};
  ['eqFrom','eqTo','eqGrams'].forEach(id=>{const el=document.getElementById(id);el.onchange=eq;el.oninput=eq});eq();
  document.querySelectorAll('[data-expand]').forEach(btn=>btn.onclick=()=>{const[kind,idx]=btn.dataset.expand.split(':');const key=kind+':'+selectedDate+':'+idx;expandedDone.has(key)?expandedDone.delete(key):expandedDone.add(key);render()});
  document.querySelectorAll('[data-meal]').forEach(b=>b.onclick=()=>{
    const[i,status]=b.dataset.meal.split(':'),x=unified(store);x.meals[selectedDate]=x.meals[selectedDate]||{};
    let substitute='';
    if(status==='substituted'){substitute=prompt('¿Qué has comido en su lugar?','')||'';if(!substitute)return}
    x.meals[selectedDate][i]={status,substitute};saveUnified(store,x);expandedDone.delete('meal:'+selectedDate+':'+i);
    const nextMealIdx=meals.findIndex((_,j)=>j>Number(i)&&(!x.meals[selectedDate][j]||x.meals[selectedDate][j].status==='pending'));
    pendingFocus='[data-meal-card="'+(nextMealIdx<0?i:nextMealIdx)+'"]';render();
  });
  const stCalc=()=>{const k=$('#stFood').value,g=Number($('#stGrams').value)||0,from=Number($('#stState').value);
    const r=stateConvert(k,g,from),f=foodByKey(k);
    $('#stResult').innerHTML=r?g+' g de '+esc(f[1].toLowerCase())+' '+STATE_NAMES[from]+' ≈ '+r.map((v,i)=>v&&i!==from?'<b>'+v+' g '+STATE_NAMES[i]+'</b>':null).filter(Boolean).join(' · '):'Ese estado no aplica a este alimento.';};
  ['stFood','stState','stGrams'].forEach(id=>{const el=document.getElementById(id);el.onchange=stCalc;el.oninput=stCalc});stCalc();
}
function renderProgreso(){
  setTitle('Progreso','Proyecto Junio 2027');
  const u=unified(store);
  const banca=bestMark(store,['Press de banca plano con barra']);
  const jalon=bestMark(store,['Jalón pronado abierto']);
  const prensa=bestMark(store,['Prensa']);
  const marks=[['Banca',banca],['Jalón',jalon],['Prensa',prensa]];
  const max=Math.max(1,...marks.map(m=>m[1].weight));
  $('#app').innerHTML=warnCard()+`
  <section class="hero"><div class="eyebrow">Proyecto Junio 2027</div><h2>Atlético, definido y más fuerte</h2>
  <p>Recomposición con déficit ligero desde el 4 de enero, proteína 180 g y progresión de cargas como marcador. Control cada 2 semanas: cintura, fotos en las mismas condiciones y marcas.</p></section>
  <section class="card"><h3>Marcas desde tu historial</h3>
  <div class="chart">${marks.map(m=>`<i style="height:${Math.max(8,Math.round(m[1].weight/max*100))}%"><span>${m[1].weight||'—'} kg</span></i>`).join('')}</div>
  <div class="grid2" style="margin-top:14px">${marks.map(m=>`<div class="metric"><b>${m[1].weight||'—'} kg</b><span>${m[0]}${m[1].date?' · '+esc(m[1].date):''}</span></div>`).join('')}</div></section>
  <section class="card"><h3>Control quincenal</h3>
  <label>Fecha</label><input type="date" id="progDate" value="${iso()}">
  <label>Cintura (cm)</label><input type="number" step="0.1" inputmode="decimal" id="progWaist" placeholder="Ej.: 86,5">
  <label>Foto de control (se guarda solo en este móvil)</label><input type="file" accept="image/*" id="progPhoto">
  <button class="primary" id="progSave" style="margin-top:14px">Guardar control</button>
  ${u.progress.slice().reverse().map(p=>`<div style="margin-top:16px"><b>${esc(p.date)}</b> · cintura ${esc(p.waist||'—')} cm${p.photo?`<img class="photo" src="${p.photo}" alt="Foto de control del ${esc(p.date)}">`:''}</div>`).join('')||'<p class="muted">Aún no hay controles guardados. La línea base toca la semana del 4 de enero.</p>'}
  </section>
  <section class="card"><h3>Findes sociales protegidos</h3><p class="muted">Barbacoas y casas rurales comiendo con la gente, sin contar macros ni limitarte y sin compensación al día siguiente. Proteína alta en el desayuno, cero alcohol y ajuste entre semana.</p></section>
  ${backupCard()}`;
  $('#progSave').onclick=()=>{
    const date=$('#progDate').value||iso(),waist=$('#progWaist').value.trim(),file=$('#progPhoto').files[0];
    const save=photo=>{const x=unified(store);x.progress=x.progress.filter(p=>p.date!==date);x.progress.push({date,waist,photo:photo||''});x.progress.sort((a,b)=>a.date.localeCompare(b.date));
      try{saveUnified(store,x);render()}catch(e){alert('No cabe la foto en el almacenamiento del móvil. Guarda solo la cintura o usa una foto más pequeña.')}};
    if(file){const r=new FileReader();r.onload=()=>save(r.result);r.readAsDataURL(file)}else save('');
  };
  bindBackup();
}
function render(){
  const y=window.scrollY,sameView=view===lastView;
  document.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
  if(view==='hoy')renderHoy();else if(view==='entreno')renderEntreno();
  else if(view==='nutricion')renderNutricion();else renderProgreso();
  lastView=view;
  if(pendingFocus){const el=document.querySelector(pendingFocus);pendingFocus=null;
    if(el){el.scrollIntoView({block:'center'});return}}
  window.scrollTo(0,sameView?y:0);
}
function switchView(v){view=v;render()}
document.querySelectorAll('.bottom-nav button').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
render();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').then(r=>r.update()).catch(()=>{});let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!reloaded){reloaded=true;location.reload()}});
}

'use strict';
/* JC App Única V1.0.0 — entreno + nutrición, offline.
   Lee y escribe las claves históricas de JC-Training y Nutrition en el
   mismo origen GitHub Pages, para no perder historial ni pesos. Lo nuevo
   (comidas marcadas, creatina, compra, cintura/fotos) vive en claves
   jcUnified* propias. */
const VERSION='1.0.0';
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
const SHOPPING=['Pechuga de pollo','Ternera magra','Merluza','Bacalao','Dorada','Salmón','Huevos','Claras de huevo','Queso fresco batido 0%','Queso cottage','Quark Milsani','Bebida de almendras sin azúcar','Verdura variada','Ensalada','Patata','Batata','Aguacate','Kiwi','Arándanos','Melocotón','Plátano','Avena','Arroz','Pasta','Lentejas cocidas','Garbanzos cocidos','Crema de arroz ProCao','Proteína en polvo','Pistachos','Nueces','AOVE','Pan integral','Pan Wasa Original','Creatina'];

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
    rir:saved.rir||'',completed:!!saved.completed,pain:!!saved.pain,variantName:saved.variantName||ex[1]};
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
  const ok=Number.isFinite(r)&&r>=threshold&&(v.reps||[]).length>=sets&&(v.reps||[]).every(x=>Number(x)>=reps);
  if(ok)return'✓ Completaste el rango con RIR '+rir+': prueba el menor incremento de carga y vuelve a la parte baja del rango.';
  if(Number.isFinite(r)&&r<threshold)return'→ No subas la carga: recupera el RIR '+rir+' sumando repeticiones o bajando peso.';
  return'→ Mantén la carga y suma repeticiones hasta '+reps+' en todas las series con RIR '+rir+'.';
}
function bestMark(store,names){
  let best=0,date='';
  names.forEach(n=>sessionsFor(store,n).forEach(([d,v])=>{const w=topWeight(v);if(w>best){best=w;date=d}}));
  return{weight:best,date};
}
if(typeof module!=='undefined'&&module.exports){
  module.exports={VERSION,ROUTINE,CHRISTMAS,REST_DATES,MENUS,MENUS_JUNE,targetsFor,planForDate,menusForDate,suggestedRir,isReentry,migrate,restorePreBackup,exportBackup,importBackup,snapshotStorage,loadHistory,sessionsFor,lastFor,exerciseState,storeExercise,advice,bestMark,iso,dayName,
  KEYS:{HISTORY_KEY,UNIFIED_KEY,PRE_BACKUP_KEY,MIGRATED_KEY}};
}

/* ---------- interfaz ---------- */
if(typeof document!=='undefined'){
const store=storageOf(window);
const migration=migrate(store);
let view='hoy',selectedDate=iso(),timer=null;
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
function startTimer(sec){
  stopTimer();let left=sec;const box=$('#timerBox'),num=$('#timerNum');
  if(!box)return;box.classList.add('on');
  const draw=()=>{num.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')};
  draw();timer={interval:setInterval(()=>{left--;if(left<=0){stopTimer();if(navigator.vibrate)navigator.vibrate(250);alert('Descanso terminado')}else draw()},1000)};
}
function renderEntreno(){
  setTitle('Entreno',fmtDate(selectedDate));
  const plan=planForDate(selectedDate),day=dayName(selectedDate),notes=readJSON(store,NOTES_KEY,{});
  let html=warnCard()+`<section class="hero"><div class="eyebrow">${esc(day)} · ${esc(selectedDate)}</div><h2>${esc(plan.title)}</h2>
  <p>${plan.ex.length?'Marca cada serie hecha y el descanso arranca solo. Precarga de tu última sesión registrada.':'Sin gimnasio hoy. Esquí, descanso o actividad suave; cero compensaciones.'}</p>
  <div class="row"><button class="secondary" id="prevDay">← Día anterior</button><button class="secondary" id="todayBtn">Hoy</button><button class="secondary" id="nextDay">Día siguiente →</button></div></section>
  <div class="timer" id="timerBox"><span class="muted">Descanso</span><b id="timerNum">2:00</b><div class="row"><button class="secondary" id="timerPlus">+15 s</button><button class="secondary" id="timerSkip">Saltar</button></div></div>`;
  plan.ex.forEach((ex,i)=>{
    const st=exerciseState(store,selectedDate,day,ex),last=lastFor(store,ex[0]);
    html+=`<section class="exercise ${st.completed?'done':''}" data-ex="${i}"><div class="exhead"><div><h3>${esc(ex[1])}</h3>
    <div class="target">Objetivo · ${ex[2]} × ${ex[3]} · descanso ${ex[4]} s · RIR ${esc(suggestedRir(ex[0],selectedDate))}${ex[5]?' · '+esc(ex[5]):''}</div></div>
    ${st.completed?'<span class="badge">HECHO</span>':''}</div>
    ${last?`<p class="muted">Anterior (${esc(last[0])}): <b>${esc((last[1].weights||[]).join('/')||last[1].weight||'-')} kg</b> · ${esc((last[1].reps||[]).join('/'))} · RIR ${esc(last[1].rir||'-')}</p>`:''}
    <div class="labels"><span>Serie</span><span>Peso kg</span><span>Reps</span><span>Hecha</span></div>
    ${st.weights.map((w,s)=>`<div class="setrow"><b>S${s+1}</b>
      <div class="stepper"><button data-step="${i}:${s}:w:-2.5" aria-label="Menos peso">−</button><input inputmode="decimal" data-weight="${i}:${s}" value="${esc(w)}" placeholder="kg"><button data-step="${i}:${s}:w:2.5" aria-label="Más peso">+</button></div>
      <div class="stepper"><button data-step="${i}:${s}:r:-1" aria-label="Menos repeticiones">−</button><input inputmode="numeric" data-rep="${i}:${s}" value="${esc(st.reps[s])}"><button data-step="${i}:${s}:r:1" aria-label="Más repeticiones">+</button></div>
      <button class="setdone ${st.done[s]?'on':''}" data-done="${i}:${s}">${st.done[s]?'✓':'Hecha'}</button></div>`).join('')}
    <label>RIR final</label><input type="text" inputmode="decimal" data-rir="${i}" value="${esc(st.rir)}" placeholder="${esc(suggestedRir(ex[0],selectedDate))}">
    <label>Nota del ejercicio</label><textarea data-note="${i}" rows="2" placeholder="Asiento, agarre, sensaciones...">${esc(notes[ex[0]]||'')}</textarea>
    <label class="check"><input type="checkbox" data-pain="${i}" ${st.pain?'checked':''}><span>Dolor o molestia en este ejercicio</span></label>
    <p class="muted">${esc(advice(store,ex,selectedDate))}</p>
    <details><summary><b>Historial de ${esc(ex[1])}</b></summary>${sessionsFor(store,ex[0]).slice(-6).reverse().map(([d,v])=>`<p class="muted">${esc(d)} · ${esc((v.weights||[]).join('/')||v.weight||'-')} kg · ${esc((v.reps||[]).join('/'))} · RIR ${esc(v.rir||'-')}${v.pain?' · ⚠️ dolor':''}</p>`).join('')||'<p class="muted">Sin sesiones registradas todavía.</p>'}</details>
    <button class="primary" data-save="${i}" style="margin-top:12px">Guardar ejercicio</button></section>`;
  });
  $('#app').innerHTML=html;
  const shift=n=>{const d=new Date(selectedDate+'T12:00:00');d.setDate(d.getDate()+n);selectedDate=iso(d);render()};
  $('#prevDay').onclick=()=>shift(-1);$('#nextDay').onclick=()=>shift(1);
  $('#todayBtn').onclick=()=>{selectedDate=iso();render()};
  const tp=$('#timerPlus'),ts=$('#timerSkip');
  if(ts)ts.onclick=stopTimer;
  if(tp)tp.onclick=()=>{if(timer){/* suma visual */const n=$('#timerNum');const p=n.textContent.split(':');let left=Number(p[0])*60+Number(p[1])+15;stopTimer();startTimer(left)}};
  document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
    const[i,s,kind,delta]=b.dataset.step.split(':');
    const input=document.querySelector(kind==='w'?`[data-weight="${i}:${s}"]`:`[data-rep="${i}:${s}"]`);
    const cur=Number(String(input.value).replace(',','.'))||0;
    input.value=String(Math.max(0,Math.round((cur+Number(delta))*10)/10)).replace('.',',');
  });
  document.querySelectorAll('[data-done]').forEach(b=>b.onclick=()=>{
    b.classList.toggle('on');b.textContent=b.classList.contains('on')?'✓':'Hecha';
    if(b.classList.contains('on'))startTimer(plan.ex[Number(b.dataset.done.split(':')[0])][4]);
  });
  document.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>{
    const i=Number(b.dataset.save),ex=plan.ex[i];
    const weights=[],reps=[],done=[];
    for(let s=0;s<ex[2];s++){
      weights.push(document.querySelector(`[data-weight="${i}:${s}"]`).value.trim());
      reps.push(Number(document.querySelector(`[data-rep="${i}:${s}"]`).value)||0);
      done.push(document.querySelector(`[data-done="${i}:${s}"]`).classList.contains('on'));
    }
    const state={weights,reps,done,rir:document.querySelector(`[data-rir="${i}"]`).value.trim(),
      pain:document.querySelector(`[data-pain="${i}"]`).checked,completed:done.every(Boolean)};
    storeExercise(store,selectedDate,day,ex,state);
    const n=readJSON(store,NOTES_KEY,{});n[ex[0]]=document.querySelector(`[data-note="${i}"]`).value;store.setItem(NOTES_KEY,JSON.stringify(n));
    render();
  });
}
function renderNutricion(){
  setTitle('Nutrición',fmtDate(selectedDate));
  const plan=planForDate(selectedDate),t=targetsFor(selectedDate,plan.type),u=unified(store);
  const meals=menusForDate(selectedDate),st=u.meals[selectedDate]||{};
  let html=warnCard()+`<section class="hero"><div class="eyebrow">Objetivo del día</div><h2>${t.kcal?t.kcal.toLocaleString('es-ES')+' kcal':'Día flexible'}</h2>
  <p>Proteína ${t.p} g${t.kcal?' · Hidratos '+t.c+' g · Grasas '+t.f+' g':''}. ${selectedDate>='2027-01-04'?'Proyecto Junio 2027: déficit ligero, ajuste entre semana y findes sociales protegidos.':'Menús de Nutrition V9.17.0.'}</p>
  <div class="bar"><i style="width:${proteinDone(selectedDate)}%"></i></div><p class="muted">Menú completado: ${proteinDone(selectedDate)} %</p></section>`;
  meals.forEach((meal,i)=>{
    const s=st[i]||{status:'pending',substitute:''};
    const label=s.status==='done'?'HECHA':s.status==='skipped'?'OMITIDA':s.status==='substituted'?'SUSTITUIDA':'PENDIENTE';
    html+=`<section class="card"><div class="meal"><div class="grow"><h3>${esc(meal[0])}</h3><ul>${meal[1].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
    ${s.substitute?`<p class="muted">Sustitución: ${esc(s.substitute)}</p>`:''}</div><span class="status ${s.status==='done'?'done':s.status==='skipped'?'skipped':''}">${label}</span></div>
    <div class="row" style="margin-top:14px"><button class="secondary" data-meal="${i}:done">Hecha</button><button class="secondary" data-meal="${i}:skipped">Omitida</button><button class="secondary" data-meal="${i}:substituted">Sustituir</button></div></section>`;
  });
  html+=`<section class="card"><h3>Lista de la compra</h3><p class="muted">Base semanal de tu menú. Marca lo que ya tengas o hayas comprado.</p>
  ${SHOPPING.map(item=>`<label class="check"><input type="checkbox" data-shop="${esc(item)}" ${u.shopping[item]?'checked':''}><span>${esc(item)}</span></label>`).join('')}</section>`;
  $('#app').innerHTML=html;
  document.querySelectorAll('[data-meal]').forEach(b=>b.onclick=()=>{
    const[i,status]=b.dataset.meal.split(':'),x=unified(store);x.meals[selectedDate]=x.meals[selectedDate]||{};
    let substitute='';
    if(status==='substituted'){substitute=prompt('¿Qué has comido en su lugar?','')||'';if(!substitute)return}
    x.meals[selectedDate][i]={status,substitute};saveUnified(store,x);render();
  });
  document.querySelectorAll('[data-shop]').forEach(c=>c.onchange=()=>{const x=unified(store);x.shopping[c.dataset.shop]=c.checked;saveUnified(store,x)});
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
  document.querySelectorAll('.bottom-nav button').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
  if(view==='hoy')renderHoy();else if(view==='entreno')renderEntreno();
  else if(view==='nutricion')renderNutricion();else renderProgreso();
  window.scrollTo(0,0);
}
function switchView(v){view=v;render()}
document.querySelectorAll('.bottom-nav button').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
render();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
}

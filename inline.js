const KEY='hoy-data-v1';
const APP_VERSION='V52';
// Interruptor técnico en este archivo: false oculta Calendario para todos los usuarios.
// No borra datos; al volver a true, el calendario reaparece.
const HOY_CONFIG={modules:{calendarEnabled:true}};
function calendarIsAvailable(){return HOY_CONFIG.modules.calendarEnabled;}
const APP_RELEASE_DATE='29/12/2026';
let dataIntegrityError=false;
const DATA_BACKUP_KEY='hoy-data-v1-backup';
const DATA_BACKUP_AT_KEY='hoy-data-v1-backup-at';
const cores=[['tomas','TOMÁS','Cuerpo · Mente · Alma','tom','◉'],['asoka','ASOKA','Música · Videoclips','aso','♫'],['ruby','RUBY','Grupo · Eventos · Contenido','rub','✳'],['godd','GODD','Ropa · Merchandising','god','◇']];
let data=read(),tab='today',currentCore=null,currentProject=null,currentMission=null;
if(!Array.isArray(data.missions))data.missions=[];if(!Array.isArray(data.missionFolders))data.missionFolders=[];if(!Array.isArray(data.projectMissionFolders))data.projectMissionFolders=[];if(!Array.isArray(data.sessions))data.sessions=[];if(!Array.isArray(data.tasks))data.tasks=[];if(!Array.isArray(data.projects))data.projects=[];if(!Array.isArray(data.notes))data.notes=[];if(!data.ideasByCore)data.ideasByCore={};if(!data.projectIdeas)data.projectIdeas={};if(!Array.isArray(data.deletedCores))data.deletedCores=[];if(!Array.isArray(data.notes))data.notes=[];if(!data.coreIcons)data.coreIcons={};if(!Array.isArray(data.customCores))data.customCores=[];if(!Array.isArray(data.coreOrder))data.coreOrder=[];if(!Array.isArray(data.completionEvents))data.completionEvents=[];if(!Array.isArray(data.routines))data.routines=[];data.customCores.forEach(id=>{if(!cores.some(c=>c[0]===id))cores.push([id,data.coreNames?.[id]||'NÚCLEO',data.coreDescs?.[id]||'','custom','']);});
function progressEntityKey(kind,id){return `${kind}:${id}`}
function initializeProgressTracking(){
 if(!Array.isArray(data.progressLedger))data.progressLedger=[];
 if(!data.progressTracking){
  const baseline=[];
  (data.missions||[]).filter(m=>m&&(m.done||m.completedAt)).forEach(m=>baseline.push(progressEntityKey('mission',m.id)));
  (data.tasks||[]).filter(t=>t&&t.done).forEach(t=>baseline.push(progressEntityKey('task',t.id)));
  (data.projects||[]).filter(p=>p&&p.completedAt).forEach(p=>baseline.push(progressEntityKey('project',p.id)));
  data.progressTracking={startedAt:Date.now(),baseline};
  if(!dataIntegrityError){try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}}
 }
}
initializeProgressTracking();
if(!dataIntegrityError&&!data.schemaVersion){data.schemaVersion=1;try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}}

function read(){
 try{
  const raw=localStorage.getItem(KEY);
  if(raw===null)return {projects:[],tasks:[],sessions:[],notes:[]};
  const parsed=JSON.parse(raw);
  if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw new Error('Formato de datos inválido');
  return parsed;
 }catch(error){dataIntegrityError=true;return {projects:[],tasks:[],sessions:[],notes:[]}}
}
function save(){
 if(dataIntegrityError){setSaveStatus('Datos protegidos: importá una copia','error');return false;}
 try{
  const existing=localStorage.getItem(KEY),lastBackup=Number(localStorage.getItem(DATA_BACKUP_AT_KEY)||0);
  if(existing&&Date.now()-lastBackup>6*60*60*1000){
   try{JSON.parse(existing);localStorage.setItem(DATA_BACKUP_KEY,existing);localStorage.setItem(DATA_BACKUP_AT_KEY,String(Date.now()));}catch(e){}
  }
  data.schemaVersion=1;
  localStorage.setItem(KEY,JSON.stringify(data));setSaveStatus('Guardado','ok');return true
 }catch(e){setSaveStatus('Error al guardar','error');return false}
}
const DRAFT_KEY='hoy-drafts-v1';
function setSaveStatus(label,state='ok'){
 const el=document.getElementById('saveStatus');
 if(el){el.textContent='● '+label;el.className='small '+(state==='error'?'save-error':state==='pending'?'save-pending':'save-ok')}
}
function readDrafts(){try{return JSON.parse(localStorage.getItem(DRAFT_KEY))||{}}catch(e){return {}}}
function writeDraft(key,value){
 setSaveStatus('Guardando…','pending');
 try{const drafts=readDrafts();drafts[key]={value,updatedAt:Date.now()};localStorage.setItem(DRAFT_KEY,JSON.stringify(drafts));setSaveStatus('Borrador guardado','ok')}
 catch(e){setSaveStatus('Error al guardar','error')}
}
function getDraft(key){return readDrafts()[key]?.value||{}}
function clearDraft(key){const drafts=readDrafts();delete drafts[key];try{localStorage.setItem(DRAFT_KEY,JSON.stringify(drafts))}catch(e){}}
function bindDraftFields(key,ids){
 const draft=getDraft(key);
 ids.forEach(id=>{
  const el=document.getElementById(id);if(!el)return;
  if(draft[id]!==undefined)el.value=draft[id];
  el.addEventListener('input',()=>{
   const value={};ids.forEach(field=>{const node=document.getElementById(field);if(node)value[field]=node.value});
   writeDraft(key,value);
  });
 });
}
function uid(){return crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random())}
function safe(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function coreName(k){return data.coreNames?.[k]||cores.find(c=>c[0]===k)?.[1]||k}
function coreDesc(k){return data.coreDescs?.[k]||cores.find(c=>c[0]===k)?.[2]||''}
function cname(k){return coreName(k)}
function coreIcon(k){return ''}
function fmt(d){return new Date(d).toLocaleString('es-AR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}
function project(id){return data.projects.find(p=>p.id===id)}
function mission(id){return data.missions.find(m=>m.id===id)}
function missionTasks(id){return data.tasks.filter(t=>t.missionId===id)}
function activeCores(){const list=cores.filter(c=>!(data.deletedCores||[]).includes(c[0]));const order=Array.isArray(data.coreOrder)?data.coreOrder:[];return list.sort((a,b)=>{const ai=order.indexOf(a[0]),bi=order.indexOf(b[0]);return (ai<0?9999:ai)-(bi<0?9999:bi)})}
function moveCore(id,delta){const list=activeCores(),i=list.findIndex(c=>c[0]===id),j=i+delta;if(i<0||j<0||j>=list.length)return;[list[i],list[j]]=[list[j],list[i]];data.coreOrder=list.map(c=>c[0]);if(!save())return;render()}
function touchCore(k,projectId=null,missionId=null){const now=Date.now();data.lastMovement={core:k,projectId,missionId,at:now};if(projectId){const p=project(projectId);if(p)p.lastAt=now}if(missionId){const m=mission(missionId);if(m)m.lastActivityAt=now}save()}
function coreIdeas(k){return Array.isArray(data.ideasByCore[k])?data.ideasByCore[k]:[]}
function render(){
 const calendarNav=document.getElementById('calendarNav');if(calendarNav)calendarNav.hidden=!calendarIsAvailable();if(!calendarIsAvailable()&&tab==='calendar')tab='today';
 document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
 const app=document.getElementById('app');
 if(tab==='today') app.innerHTML=today();
 if(tab==='calendar') app.innerHTML=calendarPage();
 if(tab==='cores') app.innerHTML=corePage();
 if(tab==='history') app.innerHTML=historyPage();
 if(tab==='ideas') app.innerHTML=ideasPage();
 if(tab==='advice') app.innerHTML=advicePage();
 refreshBrain();
}

function setTheme(on){document.body.classList.toggle('dark',!!on);localStorage.setItem('hoy-theme',on?'dark':'light');const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.content=on?'#14212a':'#eaf4f8'}
function initTheme(){const saved=localStorage.getItem('hoy-theme');setTheme(saved===null?true:saved==='dark')}
function missionCompletion(){const ms=data.missions.filter(m=>!m.archived);if(!ms.length)return 0;const completed=ms.filter(m=>{const ts=missionTasks(m.id);return ts.length>0&&ts.every(t=>t.done)}).length;return Math.round(completed/ms.length*100)}
const adviceLibrary={bible:[],martin:[],sanmartin:[
 {text:'Humanizar el carácter y hacerlo sensible aun con los insectos que nos perjudican.',ref:'Máximas de San Martín a Mercedes · 1825'},
 {text:'Inspirarla amor a la verdad y odio a la mentira.',ref:'Máximas de San Martín a Mercedes · 1825'},
 {text:'Inspirarla gran confianza y amistad, pero uniendo el respeto.',ref:'Máximas de San Martín a Mercedes · 1825'},
 {text:'Estimular en Mercedes la caridad con los pobres.',ref:'Máximas de San Martín a Mercedes · 1825'},
 {text:'Respeto sobre la propiedad ajena.',ref:'Máximas de San Martín a Mercedes · 1825'},
 {text:'Acostumbrarla a guardar un secreto.',ref:'Máximas de San Martín a Mercedes · 1825'},
 {text:'Inspirarla sentimientos de indulgencia hacia todas las religiones.',ref:'Máximas de San Martín a Mercedes · 1825'},
 {text:'Dulzura con los criados, pobres y viejos.',ref:'Máximas de San Martín a Mercedes · 1825'},
 {text:'Que hable poco y lo preciso.',ref:'Máximas de San Martín a Mercedes · 1825'},
 {text:'Acostumbrarla a estar formal en la mesa.',ref:'Máximas de San Martín a Mercedes · 1825'},
 {text:'Amor al aseo y desprecio al lujo.',ref:'Máximas de San Martín a Mercedes · 1825'},
 {text:'Inspirarla amor por la Patria y por la Libertad.',ref:'Máximas de San Martín a Mercedes · 1825'}
]};
function curatedBibleAdvice(items){
 const ranges=[['Proverbios',3,5,6],['Proverbios',16,1,3],['Proverbios',27,17,19],['Eclesiastés',3,1,8],['Mateo',5,3,10],['Mateo',6,25,34],['Mateo',7,24,27],['Lucas',6,27,31],['Romanos',12,9,18],['1 Corintios',13,4,7],['Filipenses',4,4,9],['Santiago',1,19,22],['Gálatas',6,7,10],['Salmos',23,1,6],['Salmos',37,3,7],['Miqueas',6,8,8]];
 return ranges.map(([book,ch,a,z])=>{const found=items.filter(v=>{const m=v.ref.match(/^(.*?) (\d+):(\d+)$/);return m&&m[1]===book&&Number(m[2])===ch&&Number(m[3])>=a&&Number(m[3])<=z});if(!found.length)return null;return {text:found.map(v=>v.text.replace(/^\d+\s*/, '')).join(' '),ref:`${book} ${ch}:${a}${z>a?'-'+z:''}`}}).filter(Boolean);
}
async function loadAdviceSources(){
 try{const [b,m]=await Promise.all([fetch('bible-consejos.json').then(r=>r.json()),fetch('martin-fierro.json').then(r=>r.json())]);
 adviceLibrary.bible=b.items;
 adviceLibrary.martin=m.items.filter(v=>v.text&&v.text.trim().split('\n').length>=3).map(v=>({text:v.text,ref:v.reference}));
 }catch(e){console.error('No se pudieron cargar las fuentes de Consejos',e)}
}
function chooseAdviceOnLaunch(){const seen=data.adviceSeen||{};data.adviceCurrent={};Object.keys(adviceLibrary).forEach(k=>{if(!adviceLibrary[k].length)return;let ids=seen[k]||[];if(ids.length>=adviceLibrary[k].length)ids=[];const pool=adviceLibrary[k].map((_,i)=>i).filter(i=>!ids.includes(i));const pick=pool[Math.floor(Math.random()*pool.length)];data.adviceCurrent[k]=pick;ids.push(pick);seen[k]=ids;});data.adviceSeen=seen;if(!dataIntegrityError){try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}}}
function advicePage(){const order=['bible','martin','sanmartin'];return `<p class="eyebrow">CONSEJOS</p><h1>Consejos</h1><div class="advice-stack">${order.map(k=>{const v=adviceLibrary[k][data.adviceCurrent?.[k]??0]||{text:'No se pudo cargar este contenido.',ref:'Fuente no disponible'};return `<article class="advice-panel panel"><blockquote>“${safe(v.text)}”</blockquote><div class="small">${safe(v.ref)}</div></article>`}).join('')}</div>`}

function showAllPriorities(){const list=[...data.tasks.filter(t=>!t.done&&t.priority==='Alta').map(t=>({kind:'task',item:t})),...data.missions.filter(m=>!(m.completedAt||m.done)&&!m.archivedCompleted&&m.priority==='Alta').map(m=>({kind:'mission',item:m}))].sort((a,b)=>(a.item.created||0)-(b.item.created||0));modal(`<h2>Todas las urgencias</h2>${list.map(({kind,item})=>{const p=project(item.projectId),m=kind==='mission'?item:(item.missionId?mission(item.missionId):null);return `<div class="item"><button class="text-button" onclick="closeModal();${m?`openMission('${m.id}')`:`openProject('${item.projectId}')`}">${safe(kind==='mission'?item.name:item.title)}</button><div class="small">${p?cname(p.core)+' · '+safe(p.name):'Proyecto'}${m&&kind==='task'?' · '+safe(m.name):''} · ${kind==='mission'?'Misión':'Tarea de la misión'}</div></div>`}).join('')||'<p class="muted">No hay urgencias pendientes.</p>'}<div class="actions"><button class="btn ghost" onclick="closeModal()">Cerrar</button></div>`) }
// CALENDARIO HOY V24 — los elementos se guardan dentro de hoy-data-v1 sin alterar proyectos ni misiones.
if(!Array.isArray(data.calendarItems))data.calendarItems=[];
let calDate=new Date(),calView='week';
const calTypes={event:['Evento','▣'],activity:['Actividad','◉'],note:['Anotación','✎']};
function calISO(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function calParse(v){const [y,m,d]=v.split('-').map(Number);return new Date(y,m-1,d,12)}
function calEsc(v){return safe(v||'')}
function calItemsForDay(day){return data.calendarItems.filter(x=>calOccurs(x,day)).sort((a,b)=>(a.time||'').localeCompare(b.time||''))}
function calOccurs(x,day){const start=calParse(x.date), target=calParse(day);if(target<start)return false;const diff=Math.round((target-start)/86400000), rule=x.repeat||'none';if(rule==='none')return diff===0;if(x.until&&day>x.until)return false;if(rule==='daily')return true;if(rule==='weekly')return diff%7===0&&(x.days?.length?x.days.includes(target.getDay()):true);if(rule==='monthly')return start.getDate()===target.getDate();if(rule==='custom')return (x.interval||1)>0&&diff%(x.interval||1)===0;return false}
function calMonthLabel(d){return d.toLocaleDateString('es-AR',{month:'long',year:'numeric'})}

const routineDays=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
function routineList(){if(!Array.isArray(data.routines))data.routines=[];return data.routines}
function routinePanel(){const rs=routineList();return `<section class="panel routine-panel"><div class="row between"><div><p class="small">PLANTILLAS SEMANALES</p><h2>Tu rutina</h2></div>${rs.length<5?`<button class="btn secondary" onclick="routineCreate()">＋ Rutina</button>`:''}</div>${rs.length?rs.map(r=>`<details class="routine-card"><summary><b>${calEsc(r.name)}</b><span class="small">${(r.activities||[]).length} actividades</span></summary><div class="routine-manage row"><button class="text-button" onclick="routineRename('${r.id}')">Renombrar</button><button class="text-button danger-text" onclick="routineDeleteAll('${r.id}')">Eliminar rutina</button></div><div class="routine-days">${routineDays.map((d,i)=>{const items=(r.activities||[]).filter(a=>a.day===i);return `<div class="routine-day"><div class="routine-day-head"><b>${d}</b><button class="text-button" onclick="routineAdd('${r.id}',${i})">＋ Añadir</button></div>${items.length?items.map(a=>`<div class="routine-activity"><div><b>${calEsc(a.title)}</b><div class="small">${a.time||'Sin horario'}${a.duration?' · '+a.duration+' min':''} · ${a.toCalendar?'En calendario':'Solo rutina'}</div></div><div class="row"><button class="text-button" onclick="routineEdit('${r.id}','${a.id}')">Editar</button><button class="text-button danger-text" onclick="routineDelete('${r.id}','${a.id}')">×</button></div></div>`).join(''):'<p class="small muted">Sin actividades</p>'}</div>`}).join('')}</div></details>`).join(''):'<p class="small muted">Todavía no creaste rutinas. Agregá una para organizar tu semana.</p>'}</section>`}
function routineCreate(){if(routineList().length>=5)return alert('Podés crear hasta cinco rutinas.');modal(`<h2>Nueva rutina semanal</h2><label>Nombre</label><input id="routineName" maxlength="50" placeholder="Ej. Mi semana"><div class="actions"><button class="btn" onclick="routineSaveNew()">Crear rutina</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function routineSaveNew(){const name=document.getElementById('routineName').value.trim();if(!name)return alert('Escribí un nombre.');if(routineList().length>=5)return alert('Ya alcanzaste el máximo de cinco rutinas.');routineList().push({id:uid(),name,activities:[],created:Date.now()});if(!save())return;closeModal();render()}
function routineAdd(rid,day){modal(`<h2>Agregar actividad · ${routineDays[day]}</h2><label>Actividad</label><input id="routineTitle" maxlength="100" placeholder="¿Qué querés hacer?"><label>Horario (opcional)</label><input id="routineTime" type="time"><label>Duración en minutos (opcional)</label><input id="routineDuration" type="number" min="1" max="1440" placeholder="60"><label class="cal-check"><input id="routineToCalendar" type="checkbox"> Añadir también al Calendario</label><div class="actions"><button class="btn" onclick="routineSaveActivity('${rid}',${day})">Guardar actividad</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function routineSaveActivity(rid,day,aid){const r=routineList().find(x=>x.id===rid);if(!r)return;const title=document.getElementById('routineTitle').value.trim();if(!title)return alert('Escribí el nombre de la actividad.');const time=document.getElementById('routineTime').value,duration=Number(document.getElementById('routineDuration').value)||null,toCalendar=document.getElementById('routineToCalendar').checked;const previous=aid?r.activities.find(x=>x.id===aid):null;const a={id:aid||uid(),day,title,time,duration,toCalendar,calendarItemId:previous?.calendarItemId||null};if(!Array.isArray(r.activities))r.activities=[];if(aid){const i=r.activities.findIndex(x=>x.id===aid);if(i>=0)r.activities[i]=a}else r.activities.push(a);if(toCalendar&&!a.calendarItemId)a.calendarItemId=routineCalendarAdd(a);else if(toCalendar&&a.calendarItemId){const linked=(data.calendarItems||[]).find(x=>x.id===a.calendarItemId);if(linked){linked.title=a.title;linked.time=a.time||'';linked.repeat='weekly';linked.interval=1}}if(!toCalendar&&a.calendarItemId){data.calendarItems=(data.calendarItems||[]).filter(x=>x.id!==a.calendarItemId);a.calendarItemId=null}if(!save())return;closeModal();render()}
function routineCalendarAdd(a){const now=new Date(),weekday=(now.getDay()+6)%7,delta=(a.day-weekday+7)%7,d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+delta,12);const date=calISO(d),id=uid();data.calendarItems.push({id,kind:'activity',title:a.title,date,time:a.time||'',repeat:'weekly',interval:1,until:null,reminder:false,core:'neutral',doneDates:[],created:Date.now(),routineActivityId:a.id});return id}
function routineRename(rid){const r=routineList().find(x=>x.id===rid);if(!r)return;modal(`<h2>Renombrar rutina</h2><label>Nombre</label><input id="routineName" maxlength="50" value="${calEsc(r.name)}"><div class="actions"><button class="btn" onclick="routineRenameSave('${rid}')">Guardar</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function routineRenameSave(rid){const r=routineList().find(x=>x.id===rid),name=document.getElementById('routineName').value.trim();if(!r||!name)return alert('Escribí un nombre.');r.name=name;if(!save())return;closeModal();render()}
function routineDeleteAll(rid){const r=routineList().find(x=>x.id===rid);if(!r||!confirm('¿Eliminar esta rutina? Los elementos que ya añadiste al calendario se conservarán.'))return;data.routines=data.routines.filter(x=>x.id!==rid);if(!save())return;render()}
function routineEdit(rid,aid){const r=routineList().find(x=>x.id===rid),a=r?.activities?.find(x=>x.id===aid);if(!a)return;modal(`<h2>Editar actividad</h2><label>Actividad</label><input id="routineTitle" maxlength="100" value="${calEsc(a.title)}"><label>Horario (opcional)</label><input id="routineTime" type="time" value="${a.time||''}"><label>Duración en minutos (opcional)</label><input id="routineDuration" type="number" min="1" max="1440" value="${a.duration||''}"><label class="cal-check"><input id="routineToCalendar" type="checkbox" ${a.toCalendar?'checked':''}> Añadir también al Calendario</label><div class="actions"><button class="btn" onclick="routineSaveActivity('${rid}',${a.day},'${aid}')">Guardar cambios</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function routineDelete(rid,aid){const r=routineList().find(x=>x.id===rid);if(!r||!confirm('¿Eliminar esta actividad de la rutina? Los elementos ya añadidos al calendario no se borrarán.'))return;r.activities=r.activities.filter(x=>x.id!==aid);if(!save())return;render()}
function calendarPage(){if(!calendarIsAvailable())return '';const y=calDate.getFullYear(),m=calDate.getMonth(),first=new Date(y,m,1),offset=(first.getDay()+6)%7,days=new Date(y,m+1,0).getDate();let cells='';for(let i=0;i<offset;i++)cells+='<span class="cal-empty"></span>';for(let n=1;n<=days;n++){const d=new Date(y,m,n,12),iso=calISO(d),items=calItemsForDay(iso),today=iso===calISO(new Date());cells+=`<button class="cal-day ${today?'is-today':''} ${iso===calISO(calDate)?'is-selected':''}" onclick="calSelect('${iso}')"><span>${n}</span><i>${items.slice(0,3).map(x=>`<b class="${x.core||'neutral'} ${x.kind}"></b>`).join('')}</i></button>`}
const chosen=calISO(calDate),items=calItemsForDay(chosen),missions=data.missions.filter(x=>!x.archived&&!x.done&&!x.completedAt&&!x.calendarDate&&!data.calendarItems.some(ci=>ci.kind==='mission'&&ci.missionId===x.id));
const list=items.length?items.map(x=>calItemRow(x,chosen)).join(''):'<p class="small muted">No hay elementos para este día.</p>';
let body=calView==='month'?`<div class="cal-weekdays">${['L','M','X','J','V','S','D'].map(x=>`<span>${x}</span>`).join('')}</div><div class="cal-grid">${cells}</div>`:calView==='week'?calWeekView():`<div class="cal-day-focus"><strong>${calDate.toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'})}</strong><p class="small">${items.length} elemento(s)</p></div>`;
const unscheduled=activeCores().map(c=>{const key=c[0],coreProjects=data.projects.filter(p=>!p.archived&&p.core===key),groups=coreProjects.map(p=>{const ms=missions.filter(x=>x.projectId===p.id);if(!ms.length)return '';return `<details class="cal-project-group"><summary>${calEsc(p.name)} · ${ms.length}</summary>${ms.map(x=>`<div class="cal-unscheduled"><span>${calEsc(x.name||x.title||'Misión')}</span><button class="text-button" onclick="calLinkMission('${x.id}')">＋ Fecha</button></div>`).join('')}</details>`}).join('');const count=coreProjects.reduce((n,p)=>n+missions.filter(x=>x.projectId===p.id).length,0);return count?`<details class="cal-core-group"><summary><span class="cal-dot ${key}"></span>${calEsc(coreName(key))}<span class="small muted">${count}</span></summary>${groups}</details>`:''}).join('');
return `<div class="cal-head"><div><p class="small">ORGANIZACIÓN</p><h1>Calendario</h1></div><div class="cal-head-actions"><button class="btn" onclick="newCalendarItem()">＋ Nuevo</button></div></div>${routinePanel()}<section class="panel cal-panel"><div class="cal-toolbar"><button class="cal-arrow" onclick="calMove(-1)">‹</button><strong>${calMonthLabel(calDate)}</strong><button class="cal-arrow" onclick="calMove(1)">›</button></div><div class="cal-views">${['week','month','day'].map((v,i)=>`<button class="${calView===v?'active':''}" onclick="calView='${v}';render()">${['Semana','Mes','Día'][i]}</button>`).join('')}</div>${body}<div class="cal-selected-date"><span>${calDate.toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'})}</span><button class="text-button" onclick="calDate=new Date();render()">Hoy</button></div>${list}</section><section class="panel"><div class="row between"><h3>Sin programar</h3><span class="small">${missions.length} misiones</span></div><p class="small muted">Abrí un núcleo y después un proyecto para elegir qué misiones agendar.</p>${unscheduled||'<p class="small muted">No hay misiones pendientes sin programar.</p>'}</section><p class="small muted cal-legend">● Misión · ▣ Evento · ◉ Actividad · ✎ Anotación</p>`}
function calWeekView(){const start=new Date(calDate);start.setDate(start.getDate()-((start.getDay()+6)%7));return `<div class="cal-week-list">${Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);const iso=calISO(d),it=calItemsForDay(iso);return `<button class="cal-week-row ${iso===calISO(calDate)?'is-selected':''}" onclick="calSelect('${iso}')"><b>${d.toLocaleDateString('es-AR',{weekday:'short',day:'numeric'})}</b><span>${it.length?it.map(x=>calEsc(x.title)).join(' · '):'—'}</span></button>`}).join('')}</div>`}
function calMove(n){if(calView==='day')calDate.setDate(calDate.getDate()+n);else if(calView==='week')calDate.setDate(calDate.getDate()+7*n);else calDate.setMonth(calDate.getMonth()+n);render()}
function calSelect(v){calDate=calParse(v);render()}
function calItemRow(x,day){const linked=x.kind==='mission',label=linked?(mission(x.missionId)?.name||'Misión vinculada'):x.title;return `<div class="cal-item"><span class="cal-dot ${x.core||'neutral'} ${x.kind}"></span><div class="cal-item-main"><b class="cal-item-link" role="link" tabindex="0" onclick="calOpenTarget('${x.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();calOpenTarget('${x.id}')}" style="cursor:pointer">${calEsc(label)}</b><span>${linked?'Misión':calTypes[x.kind]?.[0]||'Elemento'}${x.time?' · '+x.time:''}${x.repeat&&x.repeat!=='none'?' · Repite':''}</span></div><div class="cal-item-actions"><button class="text-button" onclick="calToggleDone('${x.id}','${day}')">${x.doneDates?.includes(day)?'Hecho ✓':'Marcar'}</button><button onclick="calItemOptions('${x.id}')" aria-label="Opciones del elemento">⋯</button></div></div>`}
function newCalendarItem(){modal(`<h2>Nuevo elemento</h2><div class="cal-type-choices"><button class="btn secondary" onclick="calNewForm('mission')">◎ Vincular misión existente</button><button class="btn secondary" onclick="calNewMissionForm()">＋ Crear misión</button><button class="btn secondary" onclick="calNewForm('event')">▣ Evento</button><button class="btn secondary" onclick="calNewForm('activity')">◉ Actividad</button><button class="btn secondary" onclick="calNewForm('note')">✎ Anotación</button></div>`)}
function calBaseFields(core='neutral'){return `<label>Fecha</label><input id="calDate" type="date" value="${calISO(calDate)}"><label>Hora (opcional)</label><input id="calTime" type="time"><label>Repetir</label><select id="calRepeat" onchange="document.getElementById('calRepeatExtra').hidden=this.value==='none'"><option value="none">No repetir</option><option value="daily">Todos los días</option><option value="weekly">Todas las semanas</option><option value="monthly">Todos los meses</option><option value="custom">Personalizada</option></select><div id="calRepeatExtra" hidden><label>Repetir cada (días)</label><input id="calInterval" type="number" min="1" value="2"><label>Hasta (opcional)</label><input id="calUntil" type="date"></div><label class="cal-check"><input id="calReminder" type="checkbox" checked> Recordatorio activado</label>`}
function calNewForm(kind){const isMission=kind==='mission',available=data.missions.filter(m=>!m.archived&&!m.done&&!m.completedAt);modal(`<h2>${isMission?'Vincular misión existente':'Nuevo '+calTypes[kind][0].toLowerCase()}</h2>${isMission?`<label>Misión existente</label><select id="calMission">${available.map(m=>`<option value="${m.id}">${calEsc(m.name||m.title)} · ${calEsc(coreName(project(m.projectId)?.core||'neutral'))}</option>`).join('')}</select><p class="small muted">Se conserva el núcleo y proyecto que ya tiene asignados. No se modifican.</p>`:`<label>Nombre</label><input id="calTitle" placeholder="¿Qué querés agendar?" maxlength="100"><label>Núcleo (opcional)</label><select id="calCore"><option value="neutral">Sin núcleo</option>${activeCores().map(c=>`<option value="${c[0]}">${calEsc(coreName(c[0]))}</option>`).join('')}</select>`}${calBaseFields()}<div class="actions"><button class="btn" onclick="calSave('${kind}')">Guardar</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function calNewMissionForm(){const cs=activeCores();modal(`<h2>Crear misión y agendar</h2><label>Núcleo</label><select id="calNewCore" onchange="calFillProjects()">${cs.map(c=>`<option value="${c[0]}">${calEsc(coreName(c[0]))}</option>`).join('')}</select><label>Proyecto</label><select id="calNewProject">${data.projects.filter(p=>!p.archived&&p.core===cs[0]?.[0]).map(p=>`<option value="${p.id}">${calEsc(p.name)}</option>`).join('')}</select><label>Nombre de la misión</label><input id="calNewMissionName" maxlength="100" placeholder="¿Qué misión querés crear?"><label>Descripción (opcional)</label><textarea id="calNewMissionDesc"></textarea>${calBaseFields()}<div class="actions"><button class="btn" onclick="calSaveNewMission()">Crear y agendar</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function calFillProjects(){const core=document.getElementById('calNewCore').value,sel=document.getElementById('calNewProject');sel.innerHTML=data.projects.filter(p=>!p.archived&&p.core===core).map(p=>`<option value="${p.id}">${calEsc(p.name)}</option>`).join('')}
function calReadSchedule(){return {date:document.getElementById('calDate').value,time:document.getElementById('calTime').value,repeat:document.getElementById('calRepeat').value,interval:Number(document.getElementById('calInterval')?.value||1),until:document.getElementById('calUntil')?.value||null,reminder:document.getElementById('calReminder').checked}}
function calSaveNewMission(){const pid=document.getElementById('calNewProject').value,name=document.getElementById('calNewMissionName').value.trim(),v=calReadSchedule();if(!pid)return alert('Elegí un proyecto para esta misión.');if(!name)return alert('Escribí el nombre de la misión.');if(!v.date)return alert('Elegí una fecha.');const m={id:uid(),projectId:pid,name,description:document.getElementById('calNewMissionDesc').value.trim(),priority:'Media',order:nextMissionOrder(pid),created:Date.now()};data.missions.push(m);data.calendarItems.push({id:uid(),kind:'mission',title:name,missionId:m.id,date:v.date,time:v.time,core:project(pid)?.core||'neutral',repeat:v.repeat,interval:v.interval,until:v.until,reminder:v.reminder,doneDates:[],created:Date.now()});save();closeModal();calDate=calParse(v.date);tab='calendar';render()}
function calSave(kind){const v=calReadSchedule();if(!v.date)return alert('Elegí una fecha.');const linked=kind==='mission',m=linked?mission(document.getElementById('calMission').value):null,title=linked?(m?.name||m?.title||'Misión'):(document.getElementById('calTitle').value.trim());if(!linked&&!title)return alert('Escribí un nombre.');if(linked&&data.calendarItems.some(x=>x.kind==='mission'&&x.missionId===m.id))return alert('Esta misión ya está agendada.');const core=linked?(project(m?.projectId)?.core||'neutral'):document.getElementById('calCore').value;data.calendarItems.push({id:uid(),kind,title,missionId:m?.id||null,date:v.date,time:v.time,core,repeat:v.repeat,interval:v.interval,until:v.until,reminder:v.reminder,doneDates:[],created:Date.now()});save();closeModal();calDate=calParse(v.date);tab='calendar';render()}
function calLinkMission(id){const m=mission(id);if(!m)return;calNewForm('mission');const sel=document.getElementById('calMission');if(sel)sel.value=id}
function calScheduleMission(id){const m=mission(id);if(!m)return;calNewForm('mission');const sel=document.getElementById('calMission');if(sel)sel.value=id}
function calOpenTarget(id){const x=data.calendarItems.find(i=>i.id===id);if(!x)return;if(x.kind==='mission'&&x.missionId&&mission(x.missionId)){openMission(x.missionId);return;}const title=String(x.title||'').trim().toLocaleLowerCase('es');if(!title)return;const p=data.projects.find(item=>String(item.name||'').trim().toLocaleLowerCase('es')===title);if(p){openProject(p.id);return;}} function calItemOptions(id){const x=data.calendarItems.find(i=>i.id===id);if(!x)return;const linked=x.kind==='mission';modal(`<h2>Elemento del calendario</h2><p>${calEsc(linked?(mission(x.missionId)?.name||'Misión vinculada'):x.title)}</p><p class="small muted">${linked?'Quitarla del calendario no elimina ni modifica la misión.':'Eliminarlo solo afecta al calendario.'}</p><div class="actions"><button class="btn danger" onclick="calDeleteItem('${id}')">${linked?'Quitar del calendario':'Eliminar elemento'}</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function calDeleteItem(id){const x=data.calendarItems.find(i=>i.id===id);if(!x)return;const linked=x.kind==='mission';if(!confirm(linked?'¿Quitar esta misión del calendario? La misión seguirá existiendo en su proyecto.':'¿Eliminar este elemento del calendario?'))return;data.calendarItems=data.calendarItems.filter(i=>i.id!==id);save();closeModal();render()}
function calToggleDone(id,day){
 const x=data.calendarItems.find(i=>i.id===id);if(!x)return;
 if(!Array.isArray(x.doneDates))x.doneDates=[];
 const alreadyMarked=x.doneDates.includes(day);
 if(alreadyMarked){x.doneDates=x.doneDates.filter(d=>d!==day);if(!save())return;render();return;}
 let completedMission=null;
 if(x.kind==='mission'){
  const choice=confirm('¿También querés completar la misión en HOY?\n\nAceptar: completar en HOY.\nCancelar: marcar solamente en el calendario.');
  if(choice){
   const m=mission(x.missionId);
   if(m&&!m.done&&!m.completedAt){
    const completedAt=Date.now();m.done=true;m.completedAt=completedAt;m.doneAt=completedAt;
    data.v50LastProductiveAt=completedAt;recordProgressCompletion('mission',m);addCompletionEvent('mission','completed',m.name);completedMission=m;
   }
  }
 }
 x.doneDates.push(day);
 if(!save())return;
 if(completedMission)celebrate('mission');
 render();
}

function coreTile(c,index=0){const color=data.coreColors?.[c[0]]||defaultCoreColor(c[0]),list=activeCores();return `<div class="core-tile" style="--core-color:${color}" role="button" tabindex="0" onclick="showCore('${c[0]}')" onkeydown="if(event.key==='Enter'){showCore('${c[0]}')}"><div class="core-tile-copy"><strong>${safe(coreName(c[0]))}</strong><span class="core-description">${safe(coreDesc(c[0]))}</span></div><div class="core-tile-actions"><button onclick="event.stopPropagation();moveCore('${c[0]}',-1)" ${index===0?'disabled':''} aria-label="Subir núcleo">↑</button><button onclick="event.stopPropagation();moveCore('${c[0]}',1)" ${index===list.length-1?'disabled':''} aria-label="Bajar núcleo">↓</button><button onclick="event.stopPropagation();editCore('${c[0]}')" aria-label="Editar núcleo">✎</button></div></div>`}
function defaultCoreColor(k){return ({tomas:'#91b9c7',asoka:'#86a9c7',ruby:'#c89ca7',godd:'#c9a66d'})[k]||'#c99b4b'}
function hexWithAlpha(hex,alpha){const h=String(hex||'#c99b4b').replace('#','');if(!/^[0-9a-f]{6}$/i.test(h))return '#c99b4b20';return `#${h}${alpha}`}

function corePage(){return `<div class="row between"><div><p class="small">ESPACIOS DE TRABAJO</p><h1>Núcleos</h1></div><button class="btn" onclick="newCore()">＋ Núcleo</button></div><p class="muted">Cada núcleo mantiene sus proyectos e historial.</p><div class="core-stack">${activeCores().map((c,i)=>coreTile(c,i)).join('')}</div>`}
function newCore(){modal(`<h2>Nuevo núcleo</h2><label>Nombre</label><input id="newCoreName" placeholder="Nombre del núcleo"><label>Descripción</label><input id="newCoreDesc" placeholder="Área de trabajo"><label>Color del bloque</label><input id="newCoreColor" type="color" value="#c99b4b"><div class="actions"><button class="btn" onclick="saveNewCore()">Crear núcleo</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function saveNewCore(){const name=document.getElementById('newCoreName').value.trim();if(!name)return alert('Escribí un nombre.');const id='custom-'+uid();cores.push([id,name,document.getElementById('newCoreDesc').value.trim(),'custom','◇']);if(!data.customCores)data.customCores=[];data.customCores.push(id);if(!data.coreNames)data.coreNames={};if(!data.coreDescs)data.coreDescs={};if(!data.coreIcons)data.coreIcons={};if(!data.coreColors)data.coreColors={};data.coreNames[id]=name;data.coreDescs[id]=document.getElementById('newCoreDesc').value.trim();data.coreIcons[id]='';data.coreColors[id]=document.getElementById('newCoreColor').value;save();closeModal();tab='cores';render()}

function showCore(k){currentCore=k;tab='core';touchCore(k);renderCore()}
function renderCore(){document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',false));document.getElementById('app').innerHTML=coreDetail(currentCore)}
function coreDetail(k){
 const c=cores.find(x=>x[0]===k);if(!c)return '<div class="empty">Núcleo no disponible.</div>';
 const ps=data.projects.filter(p=>p.core===k&&!p.archived);
 const nucleusIdeas=[...(data.notes||[]).filter(i=>i.core===k&&!i.hiddenFromNucleus),...(coreIdeas(k)||[])].filter((x,i,a)=>a.findIndex(y=>y.id===x.id)===i);
 return `<button class="btn ghost" onclick="tab='cores';render()">← Núcleos</button>
 <div class="headline"><div><p class="small">${safe(coreName(c[0]))}</p><h1>${safe(coreDesc(c[0]))}</h1></div><button class="edit-icon" onclick="editCore('${k}')" aria-label="Editar núcleo">✎</button></div>
 <div class="row between"><h2>Proyectos</h2><button class="btn" onclick="newProject('${k}')">+ Proyecto</button></div>
 ${ps.length?ps.map(p=>projectCard(p)).join(''):'<div class="empty">Todavía no hay proyectos en este núcleo.</div>'}
 <details class="v39-core-ideas"><summary><span>Ideas de ${safe(coreName(k))}</span><span class="v39-dots" aria-hidden="true">•••</span></summary>
 <div class="v39-core-ideas-body"><div class="v39-core-ideas-actions"><button class="btn secondary" onclick="newCoreIdea('${k}')">＋ Idea</button></div>
 ${nucleusIdeas.length?nucleusIdeas.slice().sort((a,b)=>(b.at||0)-(a.at||0)).map(i=>`<div class="v39-core-idea"><div><b>${safe(i.title||'Idea')}</b><p>${safe(i.text)}</p><small>${i.at?fmt(i.at):''}</small></div><button class="v39-dots" onclick="scopedIdeaMenu('${i.id}',(data.ideasByCore['${k}']||[]).some(x=>x.id==='${i.id}')?'core':'coreNote','${k}')" aria-label="Administrar idea">•••</button></div>`).join(''):'<p class="small muted">Todavía no hay ideas para este núcleo.</p>'}
 </div></details>
 <div class="actions"><button class="btn danger" onclick="deleteCore('${k}')">Eliminar núcleo</button></div>`;
}
function projectCard(p){
 const ms=data.missions.filter(m=>m.projectId===p.id&&!(m.completedAt||m.done));
 return `<div class="project-card" onclick="openProject('${p.id}')"><div class="headline"><span class="eyebrow">${cname(p.core)} / PROYECTO</span><div class="row" style="gap:6px"><button class="edit-icon" onclick="event.stopPropagation();editProject('${p.id}')" aria-label="Editar proyecto">✎</button><button class="edit-icon delete-shortcut" onclick="event.stopPropagation();deleteProject('${p.id}')" aria-label="Eliminar proyecto" title="Eliminar proyecto">×</button></div></div><div class="row between"><h3>${safe(p.name)}</h3>${p.completedAt?'<span class="tag">TERMINADO</span>':''}</div><p class="small">${safe(p.description||'Espacio de trabajo')}</p><div class="row between small"><span>${ms.length} misiones</span><span>${p.lastAt?'Actividad '+fmt(p.lastAt):'Sin actividad'}</span></div></div>`;
}

function projectMissionFolders(pid){return (data.projectMissionFolders||[]).filter(f=>f.projectId===pid)}
function newProjectMissionFolder(pid){modal(`<h2>Nueva carpeta de misiones</h2><label>Nombre</label><input id="pmfName" placeholder="Ej. Producción, Pendientes"><label>Color</label><input id="pmfColor" type="color" value="#c99b4b"><div class="actions"><button class="btn" onclick="saveProjectMissionFolder('${pid}')">Crear carpeta</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function saveProjectMissionFolder(pid){const name=document.getElementById('pmfName').value.trim();if(!name)return alert('Escribí un nombre.');if(!Array.isArray(data.projectMissionFolders))data.projectMissionFolders=[];data.projectMissionFolders.push({id:uid(),projectId:pid,name,color:document.getElementById('pmfColor').value||'#c99b4b'});save();closeModal();openProject(pid)}
function editProjectMissionFolder(fid){const f=(data.projectMissionFolders||[]).find(x=>x.id===fid);if(!f)return;modal(`<h2>Editar carpeta</h2><label>Nombre</label><input id="epmfName" value="${safe(f.name)}"><label>Color</label><input id="epmfColor" type="color" value="${safe(f.color||'#c99b4b')}"><div class="actions"><button class="btn" onclick="updateProjectMissionFolder('${fid}')">Guardar</button><button class="btn danger" onclick="deleteProjectMissionFolder('${fid}')">Eliminar carpeta</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function updateProjectMissionFolder(fid){const f=(data.projectMissionFolders||[]).find(x=>x.id===fid);if(!f)return;f.name=document.getElementById('epmfName').value.trim()||f.name;f.color=document.getElementById('epmfColor').value||f.color;save();closeModal();openProject(f.projectId)}
function deleteProjectMissionFolder(fid){const f=(data.projectMissionFolders||[]).find(x=>x.id===fid);if(!f)return;if(!confirm('¿Eliminar carpeta? Las misiones se conservarán sin carpeta.'))return;data.missions.forEach(m=>{if(m.folderId===fid)delete m.folderId});data.projectMissionFolders=data.projectMissionFolders.filter(x=>x.id!==fid);save();closeModal();openProject(f.projectId)}
function missionPriorityBadge(m){return `<span class="priority-badge priority-${String(m.priority||'Media').toLowerCase()}">${safe(m.priority||'Media')}</span>`}

let projectFolderFilter = {};
function toggleProjectFolders(pid){const el=document.getElementById('folderMenu-'+pid);if(el)el.hidden=!el.hidden}
function setProjectFolderFilter(pid,folderId){projectFolderFilter[pid]=folderId;openProject(pid)}
function missionSortMode(pid){return data.missionSortBy?.[pid]||'manual'}
function nextMissionOrder(pid){
 const list=data.missions.filter(m=>m.projectId===pid);
 const ordered=list.slice().sort((a,b)=>{
  const ao=Number.isFinite(a.order)?a.order:null,bo=Number.isFinite(b.order)?b.order:null;
  if(ao!==null&&bo!==null&&ao!==bo)return ao-bo;
  if(ao!==null&&bo===null)return -1;
  if(ao===null&&bo!==null)return 1;
  return (a.created||0)-(b.created||0);
 });
 ordered.forEach((m,i)=>{if(!Number.isFinite(m.order))m.order=i});
 return ordered.length?Math.max(...ordered.map(m=>Number.isFinite(m.order)?m.order:-1))+1:0;
}
function sortMissions(list,mode){const a=list.slice();if(mode==='oldest')return a.sort((x,y)=>(x.created||0)-(y.created||0));if(mode==='dueSoon'||mode==='dueLate'){const val=m=>m.dueDate||m.deadline||m.date||m.calendarDate||(data.calendarItems||[]).find(c=>c.kind==='mission'&&c.missionId===m.id)?.date||'9999-12-31';return a.sort((x,y)=>mode==='dueSoon'?val(x).localeCompare(val(y)):val(y).localeCompare(val(x)));}if(mode==='manual')return a.sort((x,y)=>(x.order??0)-(y.order??0));return a.sort((x,y)=>(y.created||0)-(x.created||0));}
function setMissionSort(pid,mode){if(!data.missionSortBy)data.missionSortBy={};data.missionSortBy[pid]=mode;if(!save())return;openProject(pid)}
function missionSortControl(pid){const mode=missionSortMode(pid);return `<label class="sort-control"><span>Ordenar por</span><select aria-label="Ordenar misiones" onchange="setMissionSort('${pid}',this.value)"><option value="newest" ${mode==='newest'?'selected':''}>Más recientes primero</option><option value="oldest" ${mode==='oldest'?'selected':''}>Más antiguas primero</option><option value="dueSoon" ${mode==='dueSoon'?'selected':''}>Vencimiento más próximo</option><option value="dueLate" ${mode==='dueLate'?'selected':''}>Vencimiento más lejano</option><option value="manual" ${mode==='manual'?'selected':''}>Orden manual</option></select></label>`}

function projectIdeasSection(p){
 const a=data.projectIdeas[p.id]||[];
 return `<details class="v39-core-ideas v48-project-ideas">
 <summary><span>Ideas de ${safe(p.name)}</span><span class="v39-dots" aria-hidden="true">•••</span></summary>
 <div class="v39-core-ideas-body">
 <div class="v39-core-ideas-actions"><button class="btn secondary" onclick="newScopedIdea('project','${p.id}')">＋ Idea</button></div>
 ${a.map(i=>`<div class="v39-core-idea"><div><b>${safe(i.title||'Idea')}</b><p>${safe(i.text)}</p><small>${i.at?fmt(i.at):''}</small></div><div class="v48-project-idea-actions"><button class="edit-icon" onclick="editScopedIdea('${i.id}','project','${p.id}')" aria-label="Editar idea">✎</button><button class="v39-dots v48-project-idea-menu" onclick="scopedIdeaMenu('${i.id}','project','${p.id}')" aria-label="Administrar idea">•••</button></div></div>`).join('')||'<p class="small muted">Todavía no hay ideas para este proyecto.</p>'}
 </div></details>`;
}
function scopedIdeaCard(i,k,oid){return `<div class="v41-idea-card" style="--v41-idea-bg:${safe(i.color||'#22323c')}"><div class="row between"><b>${safe(i.title||'Idea')}</b><div class="row"><button class="edit-icon" onclick="editScopedIdea('${i.id}','${k}','${oid}')" aria-label="Editar color e idea">✎</button><button class="v41-dots" onclick="scopedIdeaMenu('${i.id}','${k}','${oid}')">•••</button></div></div><p>${safe(i.text)}</p><small>${i.at?fmt(i.at):''}</small></div>`}
function newScopedIdea(k,oid){modal(`<h2>Nueva idea</h2><label>Título</label><input id="v41Title"><label>Idea</label><textarea id="v41Text"></textarea><div class="actions"><button class="btn" onclick="saveScopedIdea('${k}','${oid}')">Guardar idea</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function saveScopedIdea(k,oid){const text=document.getElementById('v41Text').value.trim();if(!text)return alert('Escribí la idea.');if(k!=='project')return;const store=data.projectIdeas;(store[oid]||(store[oid]=[])).push({id:uid(),title:document.getElementById('v41Title').value.trim(),text,at:Date.now()});if(!save())return;closeModal();openProject(oid)}
function ideaCollectionMenu(k,oid){modal(`<h2>Ideas</h2><button class="btn secondary" onclick="closeModal();newScopedIdea('${k}','${oid}')">＋ Crear nueva idea</button><div class="actions"><button class="btn ghost" onclick="closeModal()">Cerrar</button></div>`)}
function scopedIdeaMenu(id,k,oid){modal(`<h2>Administrar idea</h2><button class="btn secondary" onclick="closeModal();${(k==='core'||k==='coreNote')?`editCoreIdea('${oid}','${id}')`:`editScopedIdea('${id}','${k}','${oid}')`}">Editar idea</button><button class="btn secondary" onclick="moveScopedIdeaPrompt('${id}','${k}','${oid}')">Trasladar idea</button><button class="btn danger" onclick="${(k==='core'||k==='coreNote')?`deleteCoreIdea('${oid}','${id}')`:`deleteScopedIdea('${id}','${k}','${oid}')`}">Eliminar idea</button><div class="actions"><button class="btn ghost" onclick="closeModal()">Cerrar</button></div>`)}
function editScopedIdea(id,k,oid){if(k!=='project')return;const s=data.projectIdeas,i=(s[oid]||[]).find(x=>x.id===id);if(!i)return;modal(`<h2>Editar idea</h2><label>Título</label><input id="v41Title" value="${safe(i.title||'')}"><label>Idea</label><textarea id="v41Text">${safe(i.text)}</textarea><label>Color</label><select id="v41Color"><option value="#22323c" ${(!i.color||i.color==='#22323c')?'selected':''}>Azul petróleo</option><option value="#26313a" ${i.color==='#26313a'?'selected':''}>Grafito azulado</option><option value="#2b3039" ${i.color==='#2b3039'?'selected':''}>Carbón</option><option value="#302b36" ${i.color==='#302b36'?'selected':''}>Ciruela oscura</option><option value="#26352f" ${i.color==='#26352f'?'selected':''}>Verde pizarra</option></select><div class="actions"><button class="btn" onclick="saveScopedEdit('${id}','${k}','${oid}')">Guardar</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function saveScopedEdit(id,k,oid){if(k!=='project')return;const s=data.projectIdeas,i=(s[oid]||[]).find(x=>x.id===id);if(!i)return;i.title=document.getElementById('v41Title').value.trim();i.text=document.getElementById('v41Text').value.trim();i.color=document.getElementById('v41Color').value;if(!save())return;closeModal();openProject(oid)}
function deleteScopedIdea(id,k,oid){if(!confirm('¿Eliminar idea?'))return;if(k!=='project')return;const s=data.projectIdeas;s[oid]=(s[oid]||[]).filter(x=>x.id!==id);if(!save())return;closeModal();openProject(oid)}
function ideaDestinationFields(selectedCore='',selectedProject=''){
 const coreOptions=activeCores().map(c=>`<option value="${c[0]}" ${c[0]===selectedCore?'selected':''}>${safe(coreName(c[0]))}</option>`).join('');
 return `<label>Núcleo</label><select id="v41Core" onchange="refreshV41Targets()"><option value="">Elegí un núcleo</option>${coreOptions}</select>
 <div id="v41ProjectWrap"><label>Proyecto</label><select id="v41Project"><option value="">Elegí un proyecto</option></select></div>`;
}
function moveScopedIdeaPrompt(id,k,oid){
 const sourceCore=k==='core'?oid:'';
 modal(`<h2>Trasladar idea</h2><p class="small muted">La idea se quitará de su ubicación actual y quedará únicamente en el destino elegido.</p>
 <label>Destino</label><select id="v41Dest" onchange="refreshV41Targets()"><option value="general">Ideas generales</option><option value="core">Núcleo</option><option value="project">Proyecto</option></select>
 ${ideaDestinationFields(sourceCore,'')}
 <div class="actions"><button class="btn" onclick="moveScopedIdea('${id}','${k}','${oid}')">Trasladar</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`);
 refreshV41Targets();
}
function refreshV41Targets(){
 const type=document.getElementById('v41Dest')?.value,coreId=document.getElementById('v41Core')?.value||'',wrap=document.getElementById('v41ProjectWrap'),sel=document.getElementById('v41Project');
 if(wrap)wrap.style.display=type==='project'?'':'none';
 if(sel){
  const ps=data.projects.filter(p=>!p.archived&&p.core===coreId);
  sel.innerHTML=`<option value="">Elegí un proyecto</option>`+ps.map(p=>`<option value="${p.id}">${safe(p.name)}</option>`).join('');
  sel.disabled=type!=='project'||!coreId;
 }
 const cs=document.getElementById('v41Core');if(cs)cs.disabled=type==='general';
}
function takeIdeaFrom(source,oid,id){
 if(source==='project'){const a=data.projectIdeas[oid]||[],i=a.find(x=>x.id===id);data.projectIdeas[oid]=a.filter(x=>x.id!==id);return i}
 if(source==='core'){const a=data.ideasByCore[oid]||[],i=a.find(x=>x.id===id);data.ideasByCore[oid]=a.filter(x=>x.id!==id);return i}
 const i=(data.notes||[]).find(x=>x.id===id);data.notes=(data.notes||[]).filter(x=>x.id!==id);return i;
}
function putIdeaAt(i,type,coreId,pid){
 if(type==='general'){delete i.core;delete i.projectId;delete i.hiddenFromGeneral;delete i.hiddenFromNucleus;(data.notes||(data.notes=[])).push(i)}
 else if(type==='core'){delete i.projectId;i.core=coreId;i.hiddenFromGeneral=true;if(!data.ideasByCore)data.ideasByCore={};(data.ideasByCore[coreId]||(data.ideasByCore[coreId]=[])).push(i)}
 else if(type==='project'){const p=project(pid);if(!p)return false;i.core=p.core;i.projectId=pid;i.hiddenFromGeneral=true;(data.projectIdeas[pid]||(data.projectIdeas[pid]=[])).push(i)}
 return true;
}
function moveScopedIdea(id,k,oid){
 const type=document.getElementById('v41Dest')?.value,coreId=document.getElementById('v41Core')?.value||'',pid=document.getElementById('v41Project')?.value||'';
 if(type==='core'&&!coreId)return alert('Elegí un núcleo.');
 if(type==='project'&&(!coreId||!pid))return alert('Elegí un núcleo y un proyecto.');
 const i=takeIdeaFrom(k,oid,id);if(!i)return;
 if(!putIdeaAt(i,type,coreId,pid))return alert('No se pudo encontrar el proyecto.');
 if(!save())return;closeModal();
 if(k==='project')openProject(oid);else if(k==='core')showCore(oid);else{tab='ideas';render()}
}
function moveGeneralIdea(id,source,core){
 const k=source==='core'?'core':'general',oid=core||'';
 moveScopedIdeaPrompt(id,k,oid);
}
function assignGeneralIdea(id,source,core){moveScopedIdea(id,source==='core'?'core':'general',core||'')}

function openProject(pid){
 currentProject=pid;const p=project(pid);if(!p)return;tab='project';touchCore(p.core,pid);
 const allMs=data.missions.filter(m=>m.projectId===pid).slice(),ms=sortMissions(allMs.filter(m=>!(m.completedAt||m.done)&&!m.archivedCompleted),missionSortMode(pid)),doneMs=allMs.filter(m=>!!(m.completedAt||m.done)&&!m.archivedCompleted),archivedMs=allMs.filter(m=>!!m.archivedCompleted);
 const oldTasks=data.tasks.filter(t=>t.projectId===pid&&!t.missionId),folders=projectMissionFolders(pid),activeFolder=projectFolderFilter[pid]||'';
 const folderCountMissions=allMs.filter(m=>!(m.completedAt||m.done)&&!m.archivedCompleted&&!m.archived),looseCount=folderCountMissions.filter(m=>!m.folderId).length;
 const visibleMs=activeFolder==='__none__'?ms.filter(m=>!m.folderId):(activeFolder?ms.filter(m=>m.folderId===activeFolder):ms);
 const activeFolderName=!activeFolder?'General':activeFolder==='__none__'?'Sin carpeta':(folders.find(f=>f.id===activeFolder)?.name||'Carpeta');const folderShortcuts=`<div class="folder-toolbar"><h3>Carpetas</h3><button class="folder-dots" aria-label="Ver carpetas" onclick="toggleProjectFolders('${pid}')">···</button></div><div class="folder-current small">Mostrando: <b>${safe(activeFolderName)}</b></div><div class="folder-menu" id="folderMenu-${pid}" hidden><button class="folder-menu-item" onclick="newProjectMissionFolder('${pid}')">＋ Nueva carpeta</button><button class="folder-menu-item ${!activeFolder?'selected':''}" onclick="setProjectFolderFilter('${pid}','')"><span class="folder-count">${folderCountMissions.length}</span><span class="folder-label">📂 General</span></button><button class="folder-menu-item ${activeFolder==='__none__'?'selected':''}" onclick="setProjectFolderFilter('${pid}','__none__')"><span class="folder-count">${looseCount}</span><span class="folder-label">📁 Sin carpeta</span></button>${folders.map(f=>{const count=folderCountMissions.filter(m=>m.folderId===f.id).length;return `<div class="folder-menu-row"><button class="folder-menu-item ${activeFolder===f.id?'selected':''}" onclick="setProjectFolderFilter('${pid}','${f.id}')"><span class="folder-count">${count}</span><span class="folder-label">📁 ${safe(f.name)}</span></button><button class="folder-shortcut-edit" onclick="editProjectMissionFolder('${f.id}')" aria-label="Editar carpeta">✎</button></div>`}).join('')}</div>`;
 document.getElementById('app').innerHTML=`<button class="btn ghost" onclick="showCore('${p.core}')">← ${cname(p.core)}</button><p class="eyebrow">${cname(p.core)} / PROYECTO</p><div class="headline"><h1>${safe(p.name)}</h1><button class="edit-icon" onclick="editProject('${p.id}')">✎</button></div><p class="muted">${safe(p.description||'')}</p>${p.completedAt?`<span class="tag">PROYECTO TERMINADO · ${fmt(p.completedAt)}</span>`:''}
 ${projectIdeasSection(p)}
 <div class="row between section-head"><div><h2>Misiones</h2><p class="small">Dividí el proyecto en partes de trabajo.</p></div><button class="btn" onclick="newMission('${p.id}')">＋ Misión</button></div>
 ${folderShortcuts}${missionSortControl(pid)}
 <div id="projectBulkActions" class="project-bulk-actions"><span id="selectedMissionCount" class="small"></span><button class="btn" onclick="moveSelectedMissions('${p.id}')">Meter en carpeta</button><button class="btn ghost" onclick="selectedMissionIds.clear();openProject('${p.id}')">Cancelar selección</button></div>
 <div class="mission-grid">${visibleMs.map(m=>missionCard(m,visibleMs)).join('')||'<div class="empty">'+(activeFolder?'Esta carpeta no tiene misiones.':'No hay misiones pendientes.')+'</div>'}</div>${doneMs.length?`<details class="mission-completed-list"><summary><span>Misiones completadas</span><span class="completed-count">${doneMs.length}</span><span class="completed-more">⋯</span></summary><div class="completed-missions">${doneMs.map(m=>`<div class="item row between"><div><b>${safe(m.name)}</b><div class="small">Completada · ${fmt(m.completedAt||m.doneAt||Date.now())}</div></div><div class="v37-actions"><button class="v37-mini" onclick="archiveCompletedMission('${m.id}')">Archivar</button><button class="v37-mini" onclick="openMission('${m.id}')">Ver</button></div></div>`).join('')}</div></details>`:''}${archivedMs.length?`<details class="mission-completed-list"><summary><span>Misiones archivadas</span><span class="completed-count">${archivedMs.length}</span></summary><div class="completed-missions">${archivedMs.map(m=>`<div class="item row between"><div><b>${safe(m.name)}</b><div class="small">Archivada · sigue completada</div></div><button class="v37-mini" onclick="restoreArchivedMission('${m.id}')">Restaurar</button></div>`).join('')}</div></details>`:''}
 ${oldTasks.length?`<div class="panel"><h3>Tareas de la misión sin asignar</h3><p class="small">Estas tareas ya existían en el proyecto. Podés mantenerlas acá o asignarlas a una misión más adelante.</p>${oldTasks.map(t=>taskRow(t)).join('')}</div>`:''}
 <div class="completion-actions">${p.completedAt?`<span class="tag">TERMINADO · ${fmt(p.completedAt)}</span>`:''}<button class="btn ${p.completedAt?'secondary':''}" onclick="toggleProjectComplete('${p.id}')">${p.completedAt?'↶ Reabrir proyecto':'✓ Finalizar proyecto'}</button></div><div class="actions"><button class="btn ghost" onclick="editProject('${p.id}')">Editar proyecto</button><button class="btn ghost" onclick="archiveProject('${p.id}')">Archivar</button><button class="btn danger" onclick="deleteProject('${p.id}')">Eliminar</button></div>`;
 updateBulkMissionActions();
}
function missionCard(m,visibleSiblings=null){
 const ts=missionTasks(m.id),done=ts.filter(t=>t.done).length,siblings=visibleSiblings||sortMissions(data.missions.filter(x=>x.projectId===m.projectId&&!(x.completedAt||x.done)),missionSortMode(m.projectId));const idx=siblings.findIndex(x=>x.id===m.id),number=data.missions.filter(x=>x.projectId===m.projectId&&!(x.completedAt||x.done)).sort((a,b)=>(a.order??0)-(b.order??0)).findIndex(x=>x.id===m.id)+1;
 const taskProgress=ts.length?`<div class="small mission-task-count">${done}/${ts.length} tareas completadas</div>`:'';const f=projectMissionFolders(m.projectId).find(x=>x.id===m.folderId),folderName=f?f.name:'General',folderColor=f?(f.color||'#789db2'):'#91a8b2';const folderLabel=`<span class="mission-folder-label" style="--folder-color:${safe(folderColor)}"><i class="folder-dot"></i>${safe(folderName)}</span>`;
 const manual=missionSortMode(m.projectId)==='manual';return `<div class="mission-card" role="button" tabindex="0" aria-label="Abrir misión ${safe(m.name)}" onclick="openMission('${m.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openMission('${m.id}')}"><div class="mission-line"><div class="mission-index"><div class="mission-number-tile"><span class="number">${number}</span></div>${missionPriorityBadge(m)}</div><div class="mission-main"><h3>${safe(m.name)} ${m.completedAt?'✓':''}</h3>${m.description?`<p class="small">${safe(m.description)}</p>`:''}${taskProgress}${folderLabel}</div><div class="mission-tools"><input class="mission-select" type="checkbox" aria-label="Seleccionar misión ${safe(m.name)}" title="Seleccionar misión" ${selectedMissionIds.has(m.id)?'checked':''} onclick="event.stopPropagation()" onchange="toggleMissionSelection('${m.id}',this.checked)">${manual?`<button onclick="event.stopPropagation();moveMission('${m.id}',-1)" ${idx===0?'disabled':''} aria-label="Subir misión">↑</button><button onclick="event.stopPropagation();moveMission('${m.id}',1)" ${idx===siblings.length-1?'disabled':''} aria-label="Bajar misión">↓</button>`:''}<button onclick="event.stopPropagation();editMission('${m.id}')" aria-label="Editar misión">✎</button><button class="delete-shortcut" onclick="event.stopPropagation();deleteMission('${m.id}')" aria-label="Eliminar misión" title="Eliminar misión">×</button></div></div></div>`;
}
function moveMission(mid,delta){const m=mission(mid);if(!m)return;const folder=projectFolderFilter[m.projectId]||'';const all=data.missions.filter(x=>x.projectId===m.projectId&&!(x.completedAt||x.done));const list=folder==='__none__'?all.filter(x=>!x.folderId):(folder?all.filter(x=>x.folderId===folder):all);const sorted=sortMissions(list,'manual'),i=sorted.findIndex(x=>x.id===mid),j=i+delta;if(j<0||j>=sorted.length)return;[sorted[i],sorted[j]]=[sorted[j],sorted[i]];sorted.forEach((x,n)=>x.order=n);if(!data.missionSortBy)data.missionSortBy={};data.missionSortBy[m.projectId]='manual';if(!save())return;openProject(m.projectId)}

function openMission(mid){
 const m=mission(mid);if(!m)return;currentMission=mid;const p=project(m.projectId);if(!p)return;tab='mission';touchCore(p.core,p.id,mid);
 const ts=missionTasks(mid),isDone=!!(m.completedAt||m.done);const index=data.missions.filter(x=>x.projectId===m.projectId).slice().sort((a,b)=>(a.order??0)-(b.order??0)).findIndex(x=>x.id===m.id)+1;
 document.getElementById('app').innerHTML=`<button class="btn ghost" onclick="openProject('${p.id}')">← ${safe(p.name)}</button><p class="eyebrow">${cname(p.core)} / ${safe(p.name)}</p><div class="mission-hero ${isDone?'status-done':''}"><div class="mission-number-tile"><span class="number">${index}</span></div><div class="headline"><h1>${safe(m.name)}</h1></div>${missionPriorityBadge(m)}${m.description?`<p class="muted">${safe(m.description)}</p>`:''}${isDone?`<span class="tag">COMPLETADA · ${fmt(m.completedAt)}</span>`:''}</div>
 <div class="mission-detail-actions v37-actions">${calendarIsAvailable()?`<button class="v37-mini" onclick="calScheduleMission('${m.id}')">▦ Agendar</button>`:''}<button class="v37-mini" onclick="toggleMissionComplete('${m.id}')">${isDone?'↶ Reabrir':'✓ Completar'}</button><button class="v37-mini" onclick="moveMissionToFolder('${m.id}')">▤ Carpeta</button><button class="v37-mini" onclick="editMission('${m.id}')">✎ Editar</button></div>
 
 <div class="row between section-head"><div><h2>Tareas de la misión</h2><p class="small">${ts.filter(t=>!t.done).length} pendientes · ${ts.filter(t=>t.done).length} completadas</p></div><button class="btn" onclick="newTask('${p.id}','${m.id}')">＋ Nueva tarea</button></div>
 <div class="task-list">${ts.map(t=>taskRow(t)).join('')||'<div class="empty">Todavía no hay tareas de la misión.</div>'}</div><div class="v37-bottom-actions"><button class="btn danger" onclick="deleteMission('${m.id}')">Eliminar misión</button>${isDone?`<button class="v37-mini" onclick="archiveCompletedMission('${m.id}')">Archivar misión</button>`:''}</div>`;
}

function newMissionFolder(mid){modal(`<h2>Nueva carpeta</h2><label>Nombre de la carpeta</label><input id="mfName" placeholder="Ej. Investigación, Producción, Pendientes"><label>Color de la carpeta</label><input id="mfColor" type="color" value="#c99b4b"><div class="actions"><button class="btn" onclick="saveMissionFolder('${mid}')">Crear carpeta</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function saveMissionFolder(mid){const name=document.getElementById('mfName').value.trim();if(!name)return alert('Escribí un nombre para la carpeta.');if(!Array.isArray(data.missionFolders))data.missionFolders=[];data.missionFolders.push({id:uid(),missionId:mid,name,color:document.getElementById('mfColor').value||'#c99b4b',created:Date.now()});if(!save())return;closeModal();openMission(mid)}
function editMissionFolder(fid){const f=(data.missionFolders||[]).find(x=>x.id===fid);if(!f)return;modal(`<h2>Editar carpeta</h2><label>Nombre</label><input id="emfName" value="${safe(f.name)}"><label>Color</label><input id="emfColor" type="color" value="${safe(f.color||'#c99b4b')}"><div class="actions"><button class="btn" onclick="updateMissionFolder('${fid}')">Guardar cambios</button><button class="btn danger" onclick="deleteMissionFolder('${fid}')">Eliminar carpeta</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function updateMissionFolder(fid){const f=(data.missionFolders||[]).find(x=>x.id===fid);if(!f)return;f.name=document.getElementById('emfName').value.trim()||f.name;f.color=document.getElementById('emfColor').value||f.color;if(!save())return;closeModal();openMission(f.missionId)}
function deleteMissionFolder(fid){const f=(data.missionFolders||[]).find(x=>x.id===fid);if(!f)return;if(!confirm('¿Eliminar esta carpeta? Las tareas se conservarán y quedarán sin carpeta.'))return;data.tasks.forEach(t=>{if(t.folderId===fid)delete t.folderId});data.missionFolders=data.missionFolders.filter(x=>x.id!==fid);if(!save())return;closeModal();openMission(f.missionId)}

function taskRow(t){return `<div class="task-row" id="task-${t.id}"><div class="task-main"><label><input class="check" type="checkbox" ${t.done?'checked':''} onchange="toggleTask('${t.id}')"><span class="${t.done?'completed':''}">${safe(t.title)}</span></label><div class="small">${t.priority||'Media'}</div></div><div class="task-actions"><button class="edit-icon" onclick="editTask('${t.id}')" aria-label="Editar tarea">✎</button></div></div>`}
function historyPage(){
 const now=new Date(),currentMonth=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
 const selectedMonth=data.progressViewMonth||currentMonth;
 const ledger=(data.progressLedger||[]).filter(entry=>progressMonthKey(entry.at)===selectedMonth);
 const counts={mission:new Set(),task:new Set(),project:new Set()};
 ledger.forEach(entry=>{if(counts[entry.kind])counts[entry.kind].add(entry.entityId)});
 const events=(data.completionEvents||[]).slice().reverse();
 const trackingStart=data.progressTracking?.startedAt?new Date(data.progressTracking.startedAt).toLocaleDateString('es-AR'):'';
 const eventLabel=e=>({completed:'Completado',reopened:'Reabierto',archived:'Archivado',restored:'Restaurado'})[e.action]||'Actividad';
 const eventRows=events.map(e=>`<div class="event-row completion-event"><div><b>${eventLabel(e)}: ${safe(e.label)}</b><div class="small">${e.kind==='task'?'Tarea de la misión':e.kind==='mission'?'Misión':'Proyecto'} · ${fmt(e.at)}</div></div><button class="edit-icon completion-delete" onclick="deleteCompletionEvent('${e.id}')" aria-label="Eliminar registro" title="Eliminar registro">×</button></div>`).join('');
 return `<p class="small">MEMORIA DE TRABAJO</p><h1>Historial</h1>
 <div class="panel"><div class="row between" style="align-items:center;gap:12px;flex-wrap:wrap"><h2 style="margin:0">Tu progreso este mes</h2><label class="small" style="margin:0"><input type="month" value="${safe(selectedMonth)}" onchange="setProgressMonth(this.value)" aria-label="Elegir mes del progreso"></label></div><p class="small muted">${safe(progressMonthLabel(selectedMonth))}</p><div class="completion-stats"><div class="completion-stat"><strong>${counts.mission.size}</strong><span>Misiones</span></div><div class="completion-stat"><strong>${counts.task.size}</strong><span>Tareas</span></div><div class="completion-stat"><strong>${counts.project.size}</strong><span>Proyectos</span></div></div><p class="small muted">Se cuentan finalizaciones únicas registradas desde ${safe(trackingStart)}. Archivar, restaurar o reabrir no suma ni resta logros.</p></div>
 <details class="panel completion-log">
 <summary><span>Actividad registrada</span><span class="completion-log-more" aria-hidden="true">•••</span></summary>
 <div class="completion-log-body">
 ${events.length?`<div class="completion-log-actions"><button class="text-button danger-text" onclick="clearCompletionLog()">Borrar actividad registrada</button></div>${eventRows}`:'<p class="muted">Todavía no hay actividad registrada.</p>'}
 </div></details>
 <div class="panel"><h2>Cómo funciona HOY</h2><p class="small">Una guía rápida para organizarte.</p><button class="btn secondary" onclick="showTutorial()">Ver tutorial</button></div><div class="panel"><h2>Copias de seguridad</h2><p class="small">Tus datos se guardan en este navegador. Exportá una copia periódicamente.</p><button class="btn secondary" onclick="exportData()">Descargar copia JSON</button><label>Restaurar copia</label><input type="file" accept="application/json" onchange="importData(event)"></div>
 <div class="version-history"><p class="small version-history-label">VERSIÓN DE LA APLICACIÓN</p><div class="version-history-line"><span>${APP_VERSION}</span><span class="version-history-date">· ${APP_RELEASE_DATE}</span></div></div>`;
}
function showTutorial(){modal(`<h2>Cómo funciona HOY</h2><p><b>Núcleos:</b> organizá las áreas de tu vida.</p><p><b>Proyectos:</b> agrupá objetivos relacionados con un núcleo.</p><p><b>Misiones:</b> dividí cada proyecto en etapas.</p><p><b>Tareas de la misión:</b> convertí cada misión en acciones concretas.</p><p><b>Ideas:</b> capturá pensamientos y convertí los que quieras desarrollar en misiones.</p><p><b>Historial:</b> consultá lo que terminaste y tu progreso.</p><hr><p><b>Por ejemplo, tenés un proyecto de una panadería.</b></p><div class="tutorial-example"><div class="tutorial-core"><div class="tutorial-task-label">Núcleo</div><h3>🏪 Panadería</h3><div class="tutorial-project"><div class="tutorial-task-label">Proyecto</div><b>Restauración de la panadería</b><div class="tutorial-mission"><div class="tutorial-task-label">Misión</div><b>Pintar paredes</b><div class="tutorial-task-label">Tareas de la misión</div><div class="tutorial-task">Contratar pintor</div><div class="tutorial-task">Comprar pintura</div></div><div class="tutorial-mission"><div class="tutorial-task-label">Misión</div><b>Cambiar piso</b><div class="tutorial-task-label">Tareas de la misión</div><div class="tutorial-task">Contratar quién lo coloca</div><div class="tutorial-task">Tomar medidas</div><div class="tutorial-task">Ir a comprar los materiales</div></div></div></div></div><div class="actions"><button class="btn" onclick="closeModal()">Entendido</button></div>`)}
function openArchivedProject(pid){const p=project(pid);if(!p)return;const was=p.archived;p.archived=false;openProject(pid);p.archived=was;}

function modal(content){document.getElementById('modal').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="sheet">${content}</div></div>`}
function closeModal(){document.getElementById('modal').innerHTML=''}
function newProject(core=currentCore||'tomas'){modal(`<h2>Nuevo proyecto</h2><label>Núcleo</label><select id="pCore">${activeCores().map(c=>`<option value="${c[0]}" ${c[0]===core?'selected':''}>${safe(coreName(c[0]))}</option>`).join('')}</select><label>Nombre</label><input id="pName" placeholder="Ej. Videoclip nuevo"><label>Descripción</label><textarea id="pDesc" placeholder="¿De qué se trata?"></textarea><div class="actions"><button class="btn" onclick="saveProject()">Crear proyecto</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function saveProject(){const name=document.getElementById('pName').value.trim();if(!name)return alert('Escribí un nombre.');const p={id:uid(),core:document.getElementById('pCore').value,name,description:document.getElementById('pDesc').value.trim(),created:Date.now(),archived:false,last:'',next:'',lastAt:null};data.projects.push(p);save();closeModal();currentCore=p.core;renderCore()}
function editProject(pid){const p=project(pid);if(!p)return;modal(`<h2>Editar proyecto</h2><label>Nombre</label><input id="eName" value="${safe(p.name)}"><label>Descripción</label><textarea id="eDesc">${safe(p.description)}</textarea><div class="actions"><button class="btn" onclick="updateProject('${pid}')">Guardar</button><button class="btn danger" onclick="deleteProject('${pid}')">Eliminar proyecto</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function updateProject(pid){const p=project(pid);p.name=document.getElementById('eName').value.trim()||p.name;p.description=document.getElementById('eDesc').value;save();closeModal();openProject(pid)}
let selectedMissionIds=new Set();
function toggleMissionSelection(mid,checked){
 if(checked)selectedMissionIds.add(mid);else selectedMissionIds.delete(mid);
 updateBulkMissionActions();
}
function updateBulkMissionActions(){
 const bar=document.getElementById('projectBulkActions');
 if(!bar)return;
 const count=selectedMissionIds.size;
 bar.classList.toggle('visible',count>0);
 const label=document.getElementById('selectedMissionCount');
 if(label)label.textContent=count?`${count} misión(es) seleccionada(s)`:''; 
}
function moveMissionToFolder(mid){
 const m=mission(mid);if(!m)return;
 selectedMissionIds.clear();
 modal(`<h2>Meter en carpeta</h2><p class="small">Elegí dónde querés guardar esta misión.</p><label>Carpeta</label><select id="moveMissionFolder">${missionFolderOptions(m.projectId,m.folderId||'')}</select><div class="actions"><button class="btn" onclick="applyMoveMissionToFolder('${mid}')">Confirmar</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`);
}
function applyMoveMissionToFolder(mid){
 const m=mission(mid);if(!m)return;
 const folderId=document.getElementById('moveMissionFolder').value;
 if(folderId)m.folderId=folderId;else delete m.folderId;
 if(!save())return;closeModal();openProject(m.projectId);
}
function moveSelectedMissions(pid){
 const ids=[...selectedMissionIds].filter(id=>{const m=mission(id);return m&&m.projectId===pid});
 if(!ids.length)return alert('Primero seleccioná una o más misiones.');
 modal(`<h2>Meter en carpeta</h2><p class="small">Vas a mover ${ids.length} misión(es).</p><label>Carpeta de destino</label><select id="bulkMissionFolder">${missionFolderOptions(pid)}</select><div class="actions"><button class="btn" onclick="applyBulkMoveMissions('${pid}')">Mover seleccionadas</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`);
}
function applyBulkMoveMissions(pid){
 const folderId=document.getElementById('bulkMissionFolder').value||null;
 selectedMissionIds.forEach(id=>{const m=mission(id);if(m&&m.projectId===pid){if(folderId)m.folderId=folderId;else delete m.folderId;}});
 selectedMissionIds.clear();
 if(!save())return;closeModal();openProject(pid);
}
function missionFolderOptions(pid,selected=''){return `<option value="" ${!selected?'selected':''}>📂 General (sin carpeta)</option>${projectMissionFolders(pid).map(f=>`<option value="${f.id}" ${selected===f.id?'selected':''}>📁 ${safe(f.name)}</option>`).join('')}`}
function newMission(pid){modal(`<h2>Nueva misión</h2><label>Nombre</label><input id="mName" placeholder="Ej. Canción, Video, Lanzamiento"><label>Descripción</label><textarea id="mDesc" placeholder="¿Qué abarca esta misión?"></textarea><label>Carpeta</label><select id="mFolder">${missionFolderOptions(pid)}</select><label>Prioridad</label><select id="mPriority"><option>Media</option><option>Alta</option><option>Baja</option></select><div class="actions"><button class="btn" onclick="saveMission('${pid}')">Crear misión</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function saveMission(pid){const name=document.getElementById('mName').value.trim();if(!name)return alert('Escribí un nombre.');const m={id:uid(),projectId:pid,name,description:document.getElementById('mDesc').value.trim(),folderId:document.getElementById('mFolder').value||null,priority:document.getElementById('mPriority').value,order:nextMissionOrder(pid),created:Date.now()};data.missions.push(m);save();closeModal();openProject(pid)}
function editMission(mid){const m=mission(mid);if(!m)return;modal(`<h2>Editar misión</h2><label>Nombre</label><input id="emName" value="${safe(m.name)}"><label>Descripción</label><textarea id="emDesc">${safe(m.description||'')}</textarea><label>Carpeta</label><select id="emFolder">${missionFolderOptions(m.projectId,m.folderId||'')}</select><label>Prioridad</label><select id="emPriority"><option ${m.priority==='Alta'?'selected':''}>Alta</option><option ${(!m.priority||m.priority==='Media')?'selected':''}>Media</option><option ${m.priority==='Baja'?'selected':''}>Baja</option></select><div class="actions"><button class="btn" onclick="updateMission('${mid}')">Guardar</button><button class="btn danger" onclick="deleteMission('${mid}')">Eliminar misión</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function updateMission(mid){const m=mission(mid);m.name=document.getElementById('emName').value.trim()||m.name;m.description=document.getElementById('emDesc').value;m.folderId=document.getElementById('emFolder').value||null;m.priority=document.getElementById('emPriority').value;save();closeModal();openProject(m.projectId)}
function newTask(pid,mid=''){const folders=(data.missionFolders||[]).filter(f=>f.missionId===mid);modal(`<h2>Nueva tarea de la misión</h2><label>Tarea de la misión</label><input id="tTitle" placeholder="¿Qué hay que hacer?"><label>Prioridad</label><select id="tPriority"><option>Media</option><option>Alta</option><option>Baja</option></select><div class="actions"><button class="btn" onclick="saveTask('${pid}','${mid}')">Guardar tarea de la misión</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function saveTask(pid,mid=''){const title=document.getElementById('tTitle').value.trim();if(!title)return alert('Escribí una tarea.');data.tasks.push({id:uid(),projectId:pid,missionId:mid||null,folderId:document.getElementById('tFolder')?.value||null,title,priority:document.getElementById('tPriority').value,done:false,created:Date.now()});save();closeModal();mid?openMission(mid):openProject(pid)}

function editCore(k){const color=data.coreColors?.[k]||defaultCoreColor(k);modal(`<h2>Editar núcleo</h2><label>Nombre</label><input id="cName" value="${safe(coreName(k))}"><label>Descripción</label><input id="cDesc" value="${safe(coreDesc(k))}"><label>Color del bloque</label><input id="cColor" type="color" value="${color}"><div class="actions"><button class="btn" onclick="saveCore('${k}')">Guardar cambios</button><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn danger" onclick="deleteCore('${k}')">Eliminar núcleo</button></div>`)}
function saveCore(k){if(!data.coreNames)data.coreNames={};if(!data.coreDescs)data.coreDescs={};if(!data.coreIcons)data.coreIcons={};if(!data.coreColors)data.coreColors={};data.coreNames[k]=document.getElementById('cName').value.trim()||coreName(k);data.coreDescs[k]=document.getElementById('cDesc').value.trim();data.coreIcons[k]='';data.coreColors[k]=document.getElementById('cColor').value||defaultCoreColor(k);save();closeModal();if(tab==='core')renderCore();else render()}

function editTask(tid){const t=data.tasks.find(x=>x.id===tid);if(!t)return;modal(`<h2>Editar tarea de la misión</h2><label>Nombre</label><input id="etTitle" value="${safe(t.title)}"><label>Carpeta</label><select id="etFolder"><option value="">Sin carpeta</option>${(data.missionFolders||[]).filter(f=>f.missionId===t.missionId).map(f=>`<option value="${f.id}" ${t.folderId===f.id?'selected':''}>📁 ${safe(f.name)}</option>`).join('')}</select><label>Prioridad</label><select id="etPriority"><option ${t.priority==='Baja'?'selected':''}>Baja</option><option ${t.priority==='Media'?'selected':''}>Media</option><option ${t.priority==='Alta'?'selected':''}>Alta</option></select><div class="actions"><button class="btn" onclick="saveTaskEdit('${tid}')">Guardar cambios</button><button class="btn danger" onclick="deleteTask('${tid}')">Eliminar tarea</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function saveTaskEdit(tid){const t=data.tasks.find(x=>x.id===tid);if(!t)return;t.title=document.getElementById('etTitle').value.trim()||t.title;t.priority=document.getElementById('etPriority').value;t.folderId=document.getElementById('etFolder')?.value||null;if(!save())return;closeModal();if(t.missionId)openMission(t.missionId);else openProject(t.projectId)}
function deleteTask(tid){if(!confirm('¿Eliminar esta tarea de la misión?'))return;const t=data.tasks.find(x=>x.id===tid);data.tasks=data.tasks.filter(x=>x.id!==tid);if(!save())return;closeModal();if(t.missionId)openMission(t.missionId);else openProject(t.projectId)}



function progressMonthKey(timestamp){
 const d=new Date(timestamp);
 return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
}
function recordProgressCompletion(kind,item){
 if(!item||!item.id)return;
 const key=progressEntityKey(kind,item.id);
 if((data.progressTracking?.baseline||[]).includes(key))return;
 if(!Array.isArray(data.progressLedger))data.progressLedger=[];
 if(data.progressLedger.some(entry=>entry.kind===kind&&entry.entityId===item.id))return;
 data.progressLedger.push({id:uid(),kind,entityId:item.id,at:Date.now()});
}
function progressMonthLabel(key){
 const [year,month]=String(key||'').split('-').map(Number);
 if(!year||!month)return '';
 return new Date(year,month-1,1).toLocaleDateString('es-AR',{month:'long',year:'numeric'});
}
function setProgressMonth(value){
 if(!/^\\d{4}-\\d{2}$/.test(value))return;
 data.progressViewMonth=value;
 if(!save())return;
 render();
}
function addCompletionEvent(kind,action,label){if(!Array.isArray(data.completionEvents))data.completionEvents=[];data.completionEvents.push({id:uid(),kind,action,label,at:Date.now()});}
function deleteCompletionEvent(id){if(!confirm('¿Eliminar este registro del historial? La misión o tarea conservará su estado.'))return;data.completionEvents=(data.completionEvents||[]).filter(e=>e.id!==id);if(!save())return;render()}
function clearCompletionLog(){if(!confirm('¿Borrar todo el registro de finalizaciones? Esto no modificará el estado de misiones, tareas ni proyectos.'))return;data.completionEvents=[];if(!save())return;render()}
function toggleMissionComplete(mid){const m=mission(mid);if(!m)return;const reopening=!!(m.completedAt||m.done);if(reopening){m.completedAt=null;m.done=false;addCompletionEvent('mission','reopened',m.name)}else{m.completedAt=Date.now();m.done=true;m.doneAt=Date.now();data.v50LastProductiveAt=Date.now();recordProgressCompletion('mission',m);addCompletionEvent('mission','completed',m.name)}if(!save())return;if(!reopening)celebrate('mission');openMission(mid)}
function toggleProjectComplete(pid){const p=project(pid);if(!p)return;const reopening=!!p.completedAt;if(reopening){p.completedAt=null;p.archived=false;addCompletionEvent('project','reopened',p.name);if(!save())return;openProject(pid)}else{if(!confirm('¿Finalizar y archivar este proyecto? Lo vas a encontrar en Historial → Proyectos terminados.'))return;p.completedAt=Date.now();p.archived=true;data.v50LastProductiveAt=Date.now();recordProgressCompletion('project',p);addCompletionEvent('project','completed',p.name);if(data.lastMovement?.projectId===pid)data.lastMovement=null;if(!save())return;tab='history';render();celebrate('project')}}
function toggleTask(tid){const t=data.tasks.find(x=>x.id===tid);if(t){t.done=!t.done;t.completedAt=t.done?Date.now():null;if(t.done)recordProgressCompletion('task',t);if(t.missionId){const m=mission(t.missionId);if(m)m.lastActivityAt=Date.now()}addCompletionEvent('task',t.done?'completed':'reopened',t.title);if(!save())return;if(t.done)celebrate('task');if(currentMission)openMission(currentMission);else if(currentProject)openProject(currentProject);else render()}}
function celebrate(kind){document.body.classList.remove('celebrate-'+kind);void document.body.offsetWidth;document.body.classList.add('celebrate-'+kind);setTimeout(()=>document.body.classList.remove('celebrate-'+kind),850)}
function startSession(pid,mid=''){
 const p=project(pid),m=mid?mission(mid):null,key='session-'+pid+(mid?'-'+mid:'');
 modal(`<p class="eyebrow">${cname(p.core)} / ${safe(p.name)}${m?' / '+safe(m.name):''}</p><h2>Registrar sesión</h2><p class="muted">Anotá el avance. El borrador se guarda automáticamente; podés volver después.</p><label>¿Qué hiciste?</label><textarea id="sDone" placeholder="Avances realizados..."></textarea><label>¿Cuál es el próximo paso?</label><textarea id="sNext" placeholder="La acción concreta para continuar..."></textarea><p class="small">● Guardado automático activado</p><div class="actions"><button class="btn" onclick="saveSession('${pid}','${mid}')">Guardar sesión</button><button class="btn ghost" onclick="closeModal()">Volver después</button></div>`);
 bindDraftFields(key,['sDone','sNext']);
}
function saveSession(pid,mid=''){
 const done=document.getElementById('sDone').value.trim(),next=document.getElementById('sNext').value.trim();
 if(!done&&!next)return alert('Registrá al menos un dato.');
 const p=project(pid),m=mid?mission(mid):null,key='session-'+pid+(mid?'-'+mid:'');
 data.sessions.push({id:uid(),projectId:pid,missionId:mid||null,core:p.core,done,where:'',next,at:Date.now()});
 if(m)m.lastActivityAt=Date.now();
 p.last=done;p.next=next;p.lastAt=Date.now();
 if(!save())return;
 clearDraft(key);closeModal();mid?openMission(mid):openProject(pid);
}
function archiveProject(pid){if(!confirm('¿Archivar este proyecto? Podrás restaurarlo desde Historial.'))return;const p=project(pid);p.archived=true;addCompletionEvent('project','archived',p.name);if(data.lastMovement?.projectId===pid){const fallback=data.projects.filter(x=>!x.archived&&x.lastAt).sort((a,b)=>b.lastAt-a.lastAt)[0];data.lastMovement=fallback?{core:fallback.core,projectId:fallback.id,at:fallback.lastAt}:null}save();showCore(p.core)}
function restoreProject(pid){const p=project(pid);if(!p)return;p.archived=false;addCompletionEvent('project','restored',p.name);save();render()}
function deleteProject(pid){const p=project(pid);if(!p||!confirm('¿Eliminar definitivamente este proyecto, sus misiones, tareas y sesiones?'))return;const mids=data.missions.filter(m=>m.projectId===pid).map(m=>m.id);data.projects=data.projects.filter(x=>x.id!==pid);const removedMissionIds=data.missions.filter(m=>m.projectId===pid).map(m=>m.id);data.missions=data.missions.filter(m=>m.projectId!==pid);data.missionFolders=(data.missionFolders||[]).filter(f=>!removedMissionIds.includes(f.missionId));if(data.projectIdeas)delete data.projectIdeas[pid];data.tasks=data.tasks.filter(t=>t.projectId!==pid);data.sessions=data.sessions.filter(s=>s.projectId!==pid);if(data.lastMovement?.projectId===pid)data.lastMovement=null;save();closeModal();showCore(p.core)}
function deleteMission(mid){const m=mission(mid);if(!m||!confirm('¿Eliminar esta misión, sus tareas y sus sesiones?'))return;data.missions=data.missions.filter(x=>x.id!==mid);data.missionFolders=(data.missionFolders||[]).filter(f=>f.missionId!==mid);data.tasks=data.tasks.filter(t=>t.missionId!==mid);data.sessions=data.sessions.filter(s=>s.missionId!==mid);if(data.lastMovement?.missionId===mid)data.lastMovement={core:project(m.projectId)?.core,projectId:m.projectId,at:Date.now()};save();closeModal();openProject(m.projectId)}
function deleteCore(k){const pids=data.projects.filter(p=>p.core===k).map(p=>p.id);if(!confirm('¿Eliminar definitivamente este núcleo y TODO su contenido: proyectos, misiones, tareas, ideas y sesiones? Esta acción no se puede deshacer.'))return;data.projects=data.projects.filter(p=>p.core!==k);data.missions=data.missions.filter(m=>!pids.includes(m.projectId));data.tasks=data.tasks.filter(t=>!pids.includes(t.projectId));data.sessions=data.sessions.filter(s=>s.core!==k&&!pids.includes(s.projectId));delete data.ideasByCore[k];data.deletedCores=[...new Set([...(data.deletedCores||[]),k])];if(data.coreNames)delete data.coreNames[k];if(data.coreDescs)delete data.coreDescs[k];if(data.coreIcons)delete data.coreIcons[k];if(data.coreColors)delete data.coreColors[k];if(data.lastMovement?.core===k)data.lastMovement=null;save();tab='cores';render()}
function moveIdea(id,source,core,delta){data.ideaSortMode='manual';const arr=source==='core'?coreIdeas(core):data.notes;const sorted=arr.slice().sort((a,b)=>{const ao=Number.isFinite(a.manualOrder)?a.manualOrder:null,bo=Number.isFinite(b.manualOrder)?b.manualOrder:null;if(ao!==null||bo!==null){if(ao===null)return 1;if(bo===null)return -1;return ao-bo;}return (b.at||0)-(a.at||0)});const idx=sorted.findIndex(x=>x.id===id),next=idx+delta;if(idx<0||next<0||next>=sorted.length)return;const item=sorted[idx];sorted.splice(idx,1);sorted.splice(next,0,item);sorted.forEach((x,i)=>x.manualOrder=i);if(source==='core')data.ideasByCore[core]=sorted;else data.notes=sorted;if(!save())return;if(source==='core')openIdeas(core);else{tab='ideas';render()}}
function setIdeaSort(mode){data.ideaSortMode=mode;if(!save())return;tab='ideas';render()}
function allIdeas(mode=data.ideaSortMode||'newest'){const list=(data.notes||[]).filter(i=>!i.hiddenFromGeneral).map(i=>({...i,source:'note'}));Object.entries(data.ideasByCore||{}).forEach(([core,arr])=>(arr||[]).forEach(i=>{if(!i.hiddenFromGeneral&&!list.some(x=>x.id===i.id))list.push({...i,core,source:'core'});}));if(mode==='oldest')return list.sort((a,b)=>(a.at||0)-(b.at||0));if(mode==='manual')return list.sort((a,b)=>{const ao=Number.isFinite(a.manualOrder)?a.manualOrder:null,bo=Number.isFinite(b.manualOrder)?b.manualOrder:null;if(ao!==null||bo!==null){if(ao===null)return 1;if(bo===null)return -1;return ao-bo;}return (b.at||0)-(a.at||0)});return list.sort((a,b)=>(b.at||0)-(a.at||0));}
function ideasPage(){
 const mode=data.ideaSortMode||'newest',list=allIdeas(mode);
 return `<div class="headline"><div><p class="eyebrow">CAPTURA Y CREACIÓN</p><h1>Ideas 💡</h1><p class="muted">Guardá ideas ahora y convertílas en misiones cuando estés listo.</p></div><button class="btn" onclick="newGlobalIdea()">＋ Idea</button></div>
 <div class="idea-sort-row"><label class="sort-control">Ordenar por <select onchange="setIdeaSort(this.value)"><option value="newest" ${mode==='newest'?'selected':''}>Más recientes primero</option><option value="oldest" ${mode==='oldest'?'selected':''}>Más antiguas primero</option><option value="manual" ${mode==='manual'?'selected':''}>Orden manual</option></select></label></div>
 ${list.length?list.map(i=>`<div class="idea-list-card"><b>${safe(i.title||(i.at?'Idea · '+fmt(i.at):'Idea'))}</b><p>${safe(i.text)}</p><div class="idea-meta">${i.core?safe(coreName(i.core))+' · ':''}${i.at?fmt(i.at):''}</div>
 <div class="idea-card-actions"><button class="btn secondary idea-convert" onclick="convertIdea('${i.id}','${i.source}','${i.core||''}')">Convertir en misión</button>
 <div class="idea-reorder"><button class="v39-round-arrow" onclick="moveIdea('${i.id}','${i.source}','${i.core||''}',-1)" aria-label="Subir idea">↑</button><button class="v39-round-arrow" onclick="moveIdea('${i.id}','${i.source}','${i.core||''}',1)" aria-label="Bajar idea">↓</button></div>
 <button class="v41-dots" onclick="moveGeneralIdea('${i.id}','${i.source}','${i.core||''}')" aria-label="Asignar idea">•••</button><button class="edit-icon idea-edit" onclick="editGlobalIdea('${i.id}','${i.source}','${i.core||''}')" aria-label="Editar idea">✎</button>
 <button class="v39-remove-idea" onclick="removeIdeaFromGeneral('${i.id}','${i.source}','${i.core||''}')" aria-label="Quitar de Ideas generales">×</button></div></div>`).join(''):'<div class="empty">Todavía no guardaste ideas. Tocá «Idea» para capturar la primera.</div>'}`;
}
function ideaProjectOptions(coreId='',selected=''){const list=data.projects.filter(p=>!p.archived&&(!coreId||p.core===coreId));return `<option value="">Sin proyecto</option>${list.map(p=>`<option value="${p.id}" ${p.id===selected?'selected':''}>${safe(p.name)}</option>`).join('')}`;}
function refreshGlobalIdeaProjects(){const coreId=document.getElementById('gIdeaCore')?.value||'',sel=document.getElementById('gIdeaProject');if(!sel)return;sel.innerHTML=ideaProjectOptions(coreId);if(coreId&&sel.value){const p=project(sel.value);if(p&&p.core!==coreId)sel.value='';}}
function syncGlobalIdeaCore(){const pid=document.getElementById('gIdeaProject')?.value,p=pid?project(pid):null,core=document.getElementById('gIdeaCore');if(p&&core){core.value=p.core;refreshGlobalIdeaProjects();document.getElementById('gIdeaProject').value=pid;}}
function newGlobalIdea(){modal(`<h2>Nueva idea</h2><label>Idea</label><textarea id="gIdeaText" placeholder="Anotá lo que se te ocurrió..."></textarea><label>Título</label><input id="gIdeaTitle" placeholder="Nombre breve"><label>Núcleo (opcional)</label><select id="gIdeaCore" onchange="refreshGlobalIdeaProjects()"><option value="">Sin clasificar</option>${activeCores().map(c=>`<option value="${c[0]}">${safe(coreName(c[0]))}</option>`).join('')}</select><label>Proyecto (opcional)</label><select id="gIdeaProject" onchange="syncGlobalIdeaCore()">${ideaProjectOptions()}</select><div class="actions"><button class="btn" onclick="saveGlobalIdea()">Guardar idea</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`);bindDraftFields('global-idea',['gIdeaTitle','gIdeaText','gIdeaCore','gIdeaProject']);}
function saveGlobalIdea(){const text=document.getElementById('gIdeaText').value.trim();if(!text)return alert('Escribí la idea.');const pid=document.getElementById('gIdeaProject').value||'',p=pid?project(pid):null;const item={id:uid(),title:document.getElementById('gIdeaTitle').value.trim(),text,core:p?p.core:document.getElementById('gIdeaCore').value,projectId:pid,at:Date.now()};if(data.ideaSortMode==='manual'){const min=Math.min(0,...(data.notes||[]).map(x=>Number.isFinite(x.manualOrder)?x.manualOrder:0));item.manualOrder=min-1;}data.notes.push(item);if(!save())return;clearDraft('global-idea');closeModal();tab='ideas';render();}
function findIdea(id,source,core){return source==='core'?coreIdeas(core).find(x=>x.id===id):(data.notes||[]).find(x=>x.id===id)}
function editGlobalIdea(id,source,core){const i=findIdea(id,source,core);if(!i)return;const selectedProject=i.projectId||'',selectedCore=i.core||core||'';modal(`<h2>Editar idea</h2><label>Idea</label><textarea id="gIdeaText">${safe(i.text)}</textarea><label>Título</label><input id="gIdeaTitle" value="${safe(i.title||'')}"><label>Núcleo (opcional)</label><select id="gIdeaCore" onchange="refreshGlobalIdeaProjects()"><option value="">Sin clasificar</option>${activeCores().map(c=>`<option value="${c[0]}" ${c[0]===selectedCore?'selected':''}>${safe(coreName(c[0]))}</option>`).join('')}</select><label>Proyecto (opcional)</label><select id="gIdeaProject" onchange="syncGlobalIdeaCore()">${ideaProjectOptions(selectedCore,selectedProject)}</select><div class="actions"><button class="btn" onclick="updateGlobalIdea('${id}','${source}','${core}')">Guardar</button><button class="btn danger" onclick="deleteGlobalIdea('${id}','${source}','${core}')">Eliminar idea</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function updateGlobalIdea(id,source,core){const i=findIdea(id,source,core);if(!i)return;const pid=document.getElementById('gIdeaProject')?.value||'',p=pid?project(pid):null;i.title=document.getElementById('gIdeaTitle').value.trim();i.text=document.getElementById('gIdeaText').value.trim();i.projectId=pid;i.core=p?p.core:(document.getElementById('gIdeaCore')?.value||'');if(!save())return;closeModal();tab='ideas';render()}
function deleteGlobalIdea(id,source,core){if(!confirm('¿Eliminar esta idea?'))return;if(source==='core')data.ideasByCore[core]=coreIdeas(core).filter(x=>x.id!==id);else data.notes=data.notes.filter(x=>x.id!==id);save();render()}
function convertIdea(id,source,core){const i=findIdea(id,source,core);if(!i)return;const projects=data.projects.filter(p=>!p.archived);modal(`<h2>Convertir idea en misión</h2><label>Núcleo</label><select id="ideaCore" onchange="refreshIdeaProjects()">${activeCores().map(c=>`<option value="${c[0]}" ${core&&c[0]===core?'selected':''}>${safe(coreName(c[0]))}</option>`).join('')}</select><label>Proyecto donde querés crearla</label><select id="ideaProject">${projects.map(p=>`<option value="${p.id}" ${core&&p.core===core?'selected':''}>${safe(coreName(p.core))} · ${safe(p.name)}</option>`).join('')}</select><label>Nombre de la misión</label><input id="ideaMissionName" value="${safe(i.title||i.text.slice(0,55))}"><label>Descripción</label><textarea id="ideaMissionDesc">${safe(i.text)}</textarea><div class="actions"><button class="btn" onclick="createMissionFromIdea('${id}','${source}','${core}')">Crear misión</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`);refreshIdeaProjects();}function refreshIdeaProjects(){const coreId=document.getElementById('ideaCore')?.value;const sel=document.getElementById('ideaProject');if(!sel)return;const list=data.projects.filter(p=>!p.archived&&p.core===coreId);sel.innerHTML=list.map(p=>`<option value="${p.id}">${safe(p.name)}</option>`).join('');if(!list.length)sel.innerHTML='<option value="">No hay proyectos en este núcleo</option>';}
function createMissionFromIdea(id,source,core){const pid=document.getElementById('ideaProject').value;if(!pid)return alert('Primero creá un proyecto.');const p=project(pid);const name=document.getElementById('ideaMissionName').value.trim();if(!name)return alert('Poné un nombre a la misión.');const order=nextMissionOrder(pid);data.missions.push({id:uid(),projectId:pid,name,description:document.getElementById('ideaMissionDesc').value.trim(),icon:'✦',order,created:Date.now()});const i=findIdea(id,source,core);if(i)i.convertedTo=pid;save();closeModal();tab='project';openProject(pid);}
function openIdeas(k){currentCore=k;touchCore(k);const ideas=coreIdeas(k),mode=data.ideaSortMode||'newest';document.getElementById('app').innerHTML=`<button class="btn ghost" onclick="showCore('${k}')">← ${safe(coreName(k))}</button><div class="row between section-head"><div><p class="eyebrow">${safe(coreName(k))}</p><h1>Ideas</h1></div><span class="idea-bulb">💡</span></div><button class="btn" onclick="newCoreIdea('${k}')">＋ Nueva idea</button><div class="idea-sort-row"><label class="sort-control">Ordenar por <select onchange="setIdeaSortAndCore(this.value,'${k}')"><option value="newest" ${mode==='newest'?'selected':''}>Más recientes primero</option><option value="oldest" ${mode==='oldest'?'selected':''}>Más antiguas primero</option><option value="manual" ${mode==='manual'?'selected':''}>Orden manual</option></select></label></div><div class="panel">${ideas.length?ideas.slice().sort((a,b)=>mode==='oldest'?(a.at||0)-(b.at||0):mode==='manual'?((a.manualOrder??999999)-(b.manualOrder??999999)):(b.at||0)-(a.at||0)).map(i=>`<div class="idea-card"><b>${safe(i.title||(i.at?'Idea · '+fmt(i.at):'Idea'))}</b><p>${safe(i.text)}</p><div class="small">${fmt(i.at)}</div><div class="idea-actions"><button class="edit-icon" onclick="moveIdea('${i.id}','core','${k}',-1)" aria-label="Subir idea">↑</button><button class="edit-icon" onclick="moveIdea('${i.id}','core','${k}',1)" aria-label="Bajar idea">↓</button><button class="edit-icon" onclick="editCoreIdea('${k}','${i.id}')" aria-label="Editar idea">✎</button></div></div>`).join(''):'<div class="empty">Todavía no hay ideas en este núcleo.</div>'}</div>`}
function setIdeaSortAndCore(mode,k){data.ideaSortMode=mode;if(!save())return;openIdeas(k)}
function editCoreIdea(k,id){const i=coreIdeas(k).find(x=>x.id===id);if(!i)return;modal(`<h2>Editar idea</h2><label>Idea</label><textarea id="ideaText">${safe(i.text)}</textarea><label>Título</label><input id="ideaTitle" value="${safe(i.title||'')}"><label>Proyecto (opcional)</label><select id="ideaProject">${ideaProjectOptions(k,i.projectId||'')}</select><div class="actions"><button class="btn" onclick="updateCoreIdea('${k}','${id}')">Guardar</button><button class="btn danger" onclick="deleteCoreIdea('${k}','${id}')">Eliminar idea</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function updateCoreIdea(k,id){const i=coreIdeas(k).find(x=>x.id===id);if(!i)return;i.title=document.getElementById('ideaTitle').value.trim();i.text=document.getElementById('ideaText').value.trim();i.projectId=document.getElementById('ideaProject')?.value||'';save();closeModal();openIdeas(k)}
function deleteCoreIdea(k,id){if(!confirm('¿Eliminar esta idea?'))return;data.ideasByCore[k]=coreIdeas(k).filter(x=>x.id!==id);save();openIdeas(k)}
function quickCapture(){
 modal(`<h2>Captura rápida</h2><p class="muted">La idea se guarda como borrador mientras escribís.</p><label>Idea o pendiente</label><textarea id="noteText" placeholder="Escribí acá..."></textarea><label>Núcleo</label><select id="noteCore" onchange="refreshQuickNoteProjects()"><option value="">Sin clasificar</option>${activeCores().map(c=>`<option value="${c[0]}">${safe(coreName(c[0]))}</option>`).join('')}</select><label>Proyecto (opcional)</label><select id="noteProject" onchange="syncQuickNoteCore()">${ideaProjectOptions()}</select><div class="actions"><button class="btn" onclick="saveNote()">Guardar idea</button><button class="btn ghost" onclick="closeModal()">Volver después</button></div>`);
 bindDraftFields('quick-note',['noteText','noteCore','noteProject']);
}
function refreshQuickNoteProjects(){const coreId=document.getElementById('noteCore')?.value||'',sel=document.getElementById('noteProject');if(sel)sel.innerHTML=ideaProjectOptions(coreId);}
function syncQuickNoteCore(){const p=project(document.getElementById('noteProject')?.value),core=document.getElementById('noteCore');if(p&&core){core.value=p.core;refreshQuickNoteProjects();document.getElementById('noteProject').value=p.id;}}
function saveNote(){const text=document.getElementById('noteText').value.trim();if(!text)return alert('Escribí una idea.');const pid=document.getElementById('noteProject').value||'',p=pid?project(pid):null;const item={id:uid(),text,core:p?p.core:document.getElementById('noteCore').value,projectId:pid,at:Date.now()};if(data.ideaSortMode==='manual'){const min=Math.min(0,...(data.notes||[]).map(x=>Number.isFinite(x.manualOrder)?x.manualOrder:0));item.manualOrder=min-1;}data.notes.push(item);if(!save())return;clearDraft('quick-note');closeModal();alert('Idea guardada.')}
// SISTEMA DE ATENCIÓN V30: agenda, pendientes olvidados y sugerencias de enfoque.
const ATTENTION_DAY=86400000;
function attentionDateLabel(iso){return calParse(iso).toLocaleDateString('es-AR',{weekday:'short',day:'numeric',month:'short'})}
function attentionCalendarItems(day){return (data.calendarItems||[]).filter(x=>x.reminder!==false&&!x.doneDates?.includes(day)&&calOccurs(x,day)).map(x=>({id:x.id,type:'calendar',title:x.kind==='mission'?(mission(x.missionId)?.name||x.title||'Misión'):x.title||'Recordatorio',core:x.core||'neutral',time:x.time||'',day,kind:x.kind,missionId:x.missionId||null})).filter(x=>x.title)}
function attentionMissionItems(){const now=Date.now(),week=7*ATTENTION_DAY,today=calISO(new Date());return data.missions.filter(m=>!m.archived&&!m.done&&!m.completedAt&&m.projectId&&project(m.projectId)&&!project(m.projectId).archived).map(m=>{const activity=m.lastActivityAt||m.created||now;return {...m,_activity:activity,_age:now-activity}}).filter(m=>m._age>=week&&!(m.attentionSnoozedUntil>now)&&!(m.attentionReviewDate&&m.attentionReviewDate>=today)&&!(m.attentionDismissedAt&&m.attentionDismissedAt>=m._activity))}
function attentionProjectNudge(){const active=data.projects.filter(p=>!p.archived&&!p.completedAt);return active.length>7?{count:active.length}:null}
function attentionReviewItems(day){return data.missions.filter(m=>m.attentionReviewDate===day&&!m.done&&!m.completedAt).map(m=>({id:m.id,type:'mission-review',title:m.name,core:project(m.projectId)?.core||'neutral',day}))}
function attentionDayItems(day){return [...attentionCalendarItems(day),...attentionReviewItems(day)]}
function attentionUpcomingItems(){const today=calParse(calISO(new Date())),out=[];for(let i=2;i<=7;i++){const d=new Date(today);d.setDate(d.getDate()+i);const iso=calISO(d);out.push(...attentionCalendarItems(iso))}data.missions.filter(m=>m.attentionReviewDate&&!m.done&&!m.completedAt).forEach(m=>{if(m.attentionReviewDate>=calISO(new Date())&&m.attentionReviewDate<=calISO(new Date(Date.now()+7*ATTENTION_DAY)))out.push({id:m.id,type:'mission-review',title:m.name,core:project(m.projectId)?.core||'neutral',day:m.attentionReviewDate})});return out.sort((a,b)=>(a.day||'').localeCompare(b.day||''))}
function attentionCount(){const t=calISO(new Date()),tom=calISO(new Date(Date.now()+ATTENTION_DAY));return attentionDayItems(t).length+attentionDayItems(tom).length+attentionMissionItems().length}
function attentionState(){const today=attentionCalendarItems(calISO(new Date())).length,tomorrow=attentionCalendarItems(calISO(new Date(Date.now()+ATTENTION_DAY))).length,overdue=attentionMissionItems().length;let color='#8fc5d8';if(today&&tomorrow)color='#9455C8';else if(today)color='#DC4148';else if(tomorrow)color='#287FD2';else if(overdue)color='#E58A32';return {today,tomorrow,overdue,color,count:today+tomorrow+overdue}}
function refreshBrain(){const a=attentionState();const el=document.getElementById('attentionBrain');if(el){el.style.setProperty('--brain-color',a.color);const c=el.querySelector('.brain-count');if(c){c.textContent=a.count;c.hidden=!a.count}}}
function attentionOpenCalendar(id,day){const item=(data.calendarItems||[]).find(x=>x.id===id);if(!item)return;closeModal();if(!calendarIsAvailable()){alert('Calendario está desactivado en esta publicación.');return}calDate=calParse(day||item.date);calView='day';tab='calendar';render();setTimeout(()=>calItemOptions(id),80)}
function attentionOpenTarget(type,id,day){closeModal();if(type==='calendar'){attentionOpenCalendar(id,day);return}if(type==='mission-review'){const m=mission(id);if(m){delete m.attentionReviewDate;delete m.attentionSnoozedUntil;m.lastActivityAt=Date.now();save()}openMission(id);return}if(type==='mission'){openMission(id);return}if(type==='task'){const t=data.tasks.find(x=>x.id===id);if(!t)return;openMission(t.missionId);setTimeout(()=>{const el=document.getElementById('task-'+id);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.style.outline='2px solid var(--accent)';setTimeout(()=>el.style.outline='',1800)}},120)}}
function attentionReviewMission(id){const m=mission(id);if(!m)return;const d=new Date();d.setDate(d.getDate()+7);const min=calISO(new Date());modal(`<h2>Volver a revisar</h2><p class="muted">Elegí cuándo querés que HOY vuelva a preguntarte por esta misión.</p><label>Fecha de revisión</label><input id="attentionReviewDate" type="date" min="${min}" value="${calISO(d)}"><div class="actions"><button class="btn" onclick="attentionSaveReview('${id}')">Programar revisión</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`)}
function attentionSaveReview(id){const m=mission(id);const date=document.getElementById('attentionReviewDate')?.value;if(!m||!date)return alert('Elegí una fecha.');m.attentionReviewDate=date;m.attentionSnoozedUntil=calParse(date).getTime();if(!save())return;closeModal();openAttention()}
function attentionResumeMission(id){const m=mission(id);if(!m)return;m.lastActivityAt=Date.now();delete m.attentionSnoozedUntil;delete m.attentionReviewDate;save();openMission(id)}
function attentionDeleteMission(id){const m=mission(id);if(!m)return;if(!confirm(`¿Eliminar la misión «${m.name}» y sus tareas? Esta acción no se puede deshacer.`))return;data.missions=data.missions.filter(x=>x.id!==id);data.tasks=data.tasks.filter(t=>t.missionId!==id);data.missionFolders=(data.missionFolders||[]).filter(f=>f.missionId!==id);data.calendarItems=(data.calendarItems||[]).filter(x=>x.missionId!==id);if(!save())return;openAttention()}
function attentionDismissAllOverdue(){const items=attentionMissionItems();if(!items.length)return;if(!confirm(`¿Borrar los ${items.length} recordatorios de «Atrasadas / sin movimiento»? Las misiones y sus tareas no se eliminarán. Si una misión vuelve a tener actividad y pasa otra semana sin movimiento, podrá aparecer nuevamente.`))return;const dismissedAt=Date.now();items.forEach(item=>{const m=mission(item.id);if(m)m.attentionDismissedAt=dismissedAt});if(!save())return;openAttention();refreshBrain()}
function attentionProjectCard(){const n=attentionProjectNudge();if(!n)return '';return `<section class="attention-section attention-advice"><div class="attention-tag">Sugerencia de enfoque</div><h3>Hey, perrito 🐶</h3><p>El que mucho abarca, poco aprieta. Tenés <b>${n.count} proyectos activos</b>. Antes de sumar más, estaría bueno dedicarles tiempo a los que ya empezaste. Desarrollalos y llevalos adelante.</p><p class="small muted">Podés crear otro proyecto igualmente; HOY solo te invita a enfocarte.</p><div class="attention-actions"><button class="btn secondary" onclick="closeModal();tab='cores';render()">Ver mis proyectos</button><button class="btn ghost" onclick="closeModal();newProject()">Crear otro proyecto</button></div></section>`}
function attentionCalendarSection(title,items){const rows=items.length?items.map(x=>`<div class="attention-row" role="button" tabindex="0" onclick="attentionOpenTarget('${x.type==='mission-review'?'mission-review':'calendar'}','${x.id}','${x.day}')" onkeydown="if(event.key==='Enter'){attentionOpenTarget('${x.type==='mission-review'?'mission-review':'calendar'}','${x.id}','${x.day}')}"><span class="cal-dot ${x.core}"></span><div class="attention-row-main"><b>${calEsc(x.title)}</b><small>${x.time||'Revisión de misión'} · ${attentionDateLabel(x.day)}</small></div><span>›</span></div>`).join(''):'<div class="attention-empty">Nada pendiente.</div>';return `<section class="attention-section"><div class="row between"><h3>${title}</h3><span class="small">${items.length}</span></div>${rows}</section>`}
function attentionOverdueSection(items){const rows=items.length?items.map(m=>{const p=project(m.projectId),age=Math.floor(m._age/ATTENTION_DAY);return `<div class="attention-row"><span class="cal-dot ${p?.core||'neutral'}"></span><div class="attention-row-main"><b>${calEsc(m.name||'Misión')}</b><small>${calEsc(p?.name||'Proyecto')} · Sin movimiento hace ${age} días</small><div class="attention-actions"><button class="btn secondary" onclick="attentionResumeMission('${m.id}')">Retomar</button><button class="btn ghost" onclick="attentionReviewMission('${m.id}')">Reprogramar revisión</button><button class="btn ghost" onclick="attentionDeleteMission('${m.id}')">Eliminar</button></div></div></div>`}).join(''):'<div class="attention-empty">No hay misiones olvidadas.</div>';return `<section class="attention-section"><div class="row between"><h3>ATRASADAS / SIN MOVIMIENTO</h3><div class="row" style="align-items:center;gap:8px"><span class="small">${items.length}</span>${items.length?`<button class="btn ghost" style="font-size:11px;padding:6px 9px" onclick="attentionDismissAllOverdue()">Borrar todos</button>`:''}</div></div>${rows}</section>`}
function openAttention(){const today=calISO(new Date()),tomorrow=calISO(new Date(Date.now()+ATTENTION_DAY)),a=attentionDayItems(today),b=attentionDayItems(tomorrow),upcoming=attentionUpcomingItems(),overdue=attentionMissionItems();const future=upcoming.filter(x=>x.day!==today&&x.day!==tomorrow);const review=future.map(x=>`<div class="attention-row" role="button" tabindex="0" onclick="${x.type==='mission-review'?`attentionOpenTarget('mission-review','${x.id}')`:`attentionOpenTarget('calendar','${x.id}','${x.day}')`}"><span class="cal-dot ${x.core}"></span><div class="attention-row-main"><b>${calEsc(x.title)}</b><small>${attentionDateLabel(x.day)}</small></div><span>›</span></div>`).join('');const todaySection=attentionCalendarSection('HOY · '+attentionDateLabel(today),a);const tomorrowSection=b.length?attentionCalendarSection('MAÑANA · '+attentionDateLabel(tomorrow),b):'';const upcomingSection=future.length?`<section class="attention-section"><div class="row between"><h3>PRÓXIMAMENTE</h3><span class="small">${future.length}</span></div>${review}</section>`:'';const overdueSection=overdue.length?attentionOverdueSection(overdue):'';modal(`<div class="attention-modal-head"><span class="brain-symbol">🧠</span><h2>Tu atención</h2></div>${attentionProjectCard()}${todaySection}${tomorrowSection}${upcomingSection}${overdueSection}<div class="attention-actions"><button class="btn" onclick="attentionNewReminder()">＋ Crear recordatorio</button></div><div class="actions"><button class="btn ghost" onclick="closeModal()">Cerrar</button></div>`)}
function attentionNewReminder(){if(!calendarIsAvailable())return alert('El calendario está desactivado en esta publicación.');calDate=new Date();modal(`<h2>Nuevo recordatorio</h2><label>¿Qué necesitás recordar?</label><input id="calTitle" placeholder="Escribí tu recordatorio" maxlength="100"><label>Núcleo (opcional)</label><select id="calCore"><option value="neutral">Sin núcleo</option>${activeCores().map(c=>`<option value="${c[0]}">${calEsc(coreName(c[0]))}</option>`).join('')}</select>${calBaseFields()}<div class="actions"><button class="btn" onclick="attentionSaveReminder()">Guardar recordatorio</button><button class="btn ghost" onclick="closeModal();openAttention()">Cancelar</button></div>`)}
function attentionSaveReminder(){const title=document.getElementById('calTitle').value.trim(),v=calReadSchedule();if(!title)return alert('Escribí qué necesitás recordar.');if(!v.date)return alert('Elegí una fecha.');data.calendarItems.push({id:uid(),kind:'note',title,core:document.getElementById('calCore').value||'neutral',date:v.date,time:v.time,repeat:v.repeat,interval:v.interval,until:v.until,reminder:v.reminder,doneDates:[],created:Date.now()});if(!save())return;closeModal();calDate=calParse(v.date);tab='calendar';render()}
function checkReminderAlerts(){const today=calISO(new Date()),items=attentionCalendarItems(today);if(!items.length)return;const key='hoy-reminder-alert-'+today;let shown=[];try{shown=JSON.parse(sessionStorage.getItem(key)||'[]')}catch(e){}const due=items.filter(x=>{const original=(data.calendarItems||[]).find(z=>z.id===x.id);const hour=original?.time||'09:00';return hour<=new Date().toTimeString().slice(0,5)&&!shown.includes(x.id)});if(!due.length)return;shown.push(...due.map(x=>x.id));try{sessionStorage.setItem(key,JSON.stringify(shown))}catch(e){}const banner=document.getElementById('reminderBanner');if(banner){banner.innerHTML=`<b>🐶 Tenés ${due.length} recordatorio(s)</b><button onclick="openAttention()">Ver</button><button aria-label="Cerrar" onclick="this.parentElement.hidden=true">×</button>`;banner.hidden=false}}
function checkAttentionPrompts(){const now=Date.now();if(!data.attentionMeta)data.attentionMeta={};const meta=data.attentionMeta,overdue=attentionMissionItems(),projects=attentionProjectNudge();const missionDue=overdue.length&&(!meta.lastMissionNudgeAt||now-meta.lastMissionNudgeAt>=7*ATTENTION_DAY);const projectDue=projects&&(!meta.lastProjectNudgeAt||now-meta.lastProjectNudgeAt>=7*ATTENTION_DAY);if(!missionDue&&!projectDue)return;const banner=document.getElementById('reminderBanner');if(!banner||!banner.hidden)return;const bits=[];if(missionDue){bits.push(`${overdue.length} misión(es) llevan más de una semana sin movimiento`);meta.lastMissionNudgeAt=now}if(projectDue){bits.push(`tenés ${projects.count} proyectos activos`);meta.lastProjectNudgeAt=now}if(!save())return;banner.innerHTML=`<b>🐶 Hey, perrito. ${bits.join(' y ')}.</b><button onclick="openAttention()">Revisar</button><button aria-label="Cerrar" onclick="this.parentElement.hidden=true">×</button>`;banner.hidden=false}

const V50_DAY=86400000;
let v50LastTick=Date.now();
function v50Banner(message,actionText,actionCode){
 const banner=document.getElementById('reminderBanner');
 if(!banner||!banner.hidden)return false;
 banner.innerHTML=`<b>${message}</b>${actionText?`<button onclick="${actionCode}">${actionText}</button>`:''}<button aria-label="Cerrar" onclick="this.parentElement.hidden=true">×</button>`;
 banner.hidden=false;return true;
}
function v50ProductiveBaseline(){
 if(data.v50LastProductiveAt)return data.v50LastProductiveAt;
 const events=(data.completionEvents||[]).filter(e=>e&&e.action==='completed'&&(e.kind==='mission'||e.kind==='project')&&Number(e.at)>0);
 let latest=events.reduce((n,e)=>Math.max(n,Number(e.at)||0),0);
 if(!latest){
  latest=[...(data.missions||[]).filter(m=>m&&(m.done||m.completedAt)),...(data.projects||[]).filter(p=>p&&p.completedAt)].reduce((n,x)=>Math.max(n,Number(x.completedAt||x.doneAt)||0),0);
 }
 data.v50LastProductiveAt=latest||Date.now();save();return data.v50LastProductiveAt;
}
function checkV50Devil(){
 const last=v50ProductiveBaseline(),meta=data.v50AttentionMeta||(data.v50AttentionMeta={});
 if(Date.now()-last<=7*V50_DAY||meta.devilShownFor===last)return false;
 if(v50Banner('😈 Ah, mirá quién decidió volver. Veo que estuviste disfrutando de tu tiempo libre. ¿Por qué mejor no te vas a distraer un rato más? Total, tus sueños y tus metas pueden esperar, ¿no?')){meta.devilShownFor=last;save();return true;}
 return false;
}
function checkV50PeriodicAttention(){
 const now=Date.now(),meta=data.v50AttentionMeta||(data.v50AttentionMeta={});
 const reminders=[
  {key:'ideas',days:4,message:'🐶 Eh, perrito, recordá mirar tus ideas. Quizás hay algo interesante ahí.',action:"tab='ideas';render()",label:'Ver ideas'},
  {key:'order',days:10,message:'🐶 Recordá mantener tus núcleos, proyectos y misiones ordenados. Un espacio de trabajo ordenado te ayuda a tener más claro qué hacer.',action:"tab='cores';render()",label:'Ordenar espacio'},
  {key:'motivation',days:8,message:'🐶 Seguí metiéndole. Roma no se construyó en un día.',action:"tab='today';render()",label:'Volver a Hoy'}
 ];
 for(const item of reminders){
  const field='last_'+item.key;
  if(!meta[field]){meta[field]=now;save();continue;}
  if(now-meta[field]>=item.days*V50_DAY){
   if(v50Banner(item.message,item.label,item.action)){meta[field]=now;save();return true;}
   return false;
  }
 }
 return false;
}
function v50EnsureDailyTime(){
 const d=new Date(),today=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 if(!data.v50DailyTime||data.v50DailyTime.date!==today)data.v50DailyTime={date:today,totalMs:0,shown:{}};
 if(!data.v50DailyTime.shown)data.v50DailyTime.shown={};
 return data.v50DailyTime;
}
function v50CheckTimeMilestones(){
 const record=v50EnsureDailyTime(),hours=record.totalMs/3600000;
 const milestones=[
  {hours:1,key:'one',message:'🐶 Dale, venís bien, no la aflojes'},
  {hours:3,key:'three',message:'🐶 Ah, estás comprometido en serio. Bien ahí'},
  {hours:6,key:'six',message:'🐶 Si seguís trabajando así vas a conquistar el mundo cuando quieras'}
 ];
 for(const milestone of milestones){
  if(hours>=milestone.hours&&!record.shown[milestone.key]){
   if(v50Banner(milestone.message)){record.shown[milestone.key]=true;save();return;}
   return;
  }
 }
}
function v50TimeTick(forceElapsed=false){
 if(dataIntegrityError)return;
 const now=Date.now(),record=v50EnsureDailyTime(),visible=document.visibilityState==='visible';
 if(visible||forceElapsed){const delta=Math.max(0,Math.min(now-v50LastTick,60000));record.totalMs+=delta;}
 v50LastTick=now;
 v50CheckTimeMilestones();
 try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){}
}
function initV50Tracking(){
 v50LastTick=Date.now();v50EnsureDailyTime();v50ProductiveBaseline();
 document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='hidden')v50TimeTick(true);
  else{v50LastTick=Date.now();checkV50Devil();checkV50PeriodicAttention();}
 });
 window.addEventListener('pagehide',()=>v50TimeTick());
 setInterval(v50TimeTick,10000);
 checkV50Devil();
 checkV50PeriodicAttention();
}

function initAttention(){refreshBrain();checkReminderAlerts();checkAttentionPrompts();initV50Tracking();setInterval(()=>{refreshBrain();checkReminderAlerts();checkV50Devil();checkV50PeriodicAttention()},30000)}
function exportData(){if(dataIntegrityError){alert('No se puede exportar una copia desde datos ilegibles. Restaurá primero una copia JSON válida.');return;}const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='hoy-copia-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(a.href)}
function importData(e){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const x=JSON.parse(r.result);if(!Array.isArray(x.projects)||!Array.isArray(x.tasks))throw 0;if(confirm('Esto reemplazará los datos actuales. ¿Continuar?')){data={...x,projects:x.projects,tasks:x.tasks,sessions:x.sessions||[],missions:x.missions||[],notes:x.notes||[],ideasByCore:x.ideasByCore||{},deletedCores:x.deletedCores||[],schemaVersion:1};dataIntegrityError=false;if(save()){render();alert('Copia restaurada.')}}}catch{alert('El archivo no parece una copia válida de HOY.')}};r.readAsText(f)}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{tab=b.dataset.tab;render()}));
loadAdviceSources().then(()=>{chooseAdviceOnLaunch();initTheme();render();initAttention();if(dataIntegrityError)alert('HOY no pudo leer tus datos guardados. Para protegerlos, no va a sobrescribirlos. Entrá a Configuración y restaurá una copia JSON válida.');});
window.addEventListener('pagehide',()=>{if(dataIntegrityError)return;try{data.schemaVersion=1;localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}});
if('serviceWorker' in navigator && location.protocol!=='file:'){
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!window.__hoySwReloading){window.__hoySwReloading=true;location.reload();}});
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>reg.update()).catch(()=>{});
}
// Keep the splash as the first visible screen; reveal the app only after its fade finishes.
const hoySplash=document.getElementById('sunSplash');
if(hoySplash){
 const finishSplash=()=>document.documentElement.classList.remove('hoy-booting');
 hoySplash.addEventListener('animationend',finishSplash,{once:true});
 setTimeout(finishSplash,1100);
}else{
 document.documentElement.classList.remove('hoy-booting');
}

/* HOY V37 — funciones integradas sobre las estructuras originales de V36 */
if(!Array.isArray(data.coreShortcuts))data.coreShortcuts=[];
if(!Array.isArray(data.dismissedAdvice))data.dismissedAdvice=[];
function archiveCompletedMission(id){const m=mission(id);if(!m||!(m.completedAt||m.done))return alert('Solo podés archivar misiones completadas.');m.archivedCompleted=true;m.archivedAt=Date.now();if(!save())return;openProject(m.projectId)}
function restoreArchivedMission(id){const m=mission(id);if(!m||!m.archivedCompleted)return;delete m.archivedCompleted;delete m.archivedAt;if(!save())return;openProject(m.projectId)}
function manageCoreShortcuts(k){
 const used=(data.coreShortcuts||[]).filter(x=>x.core===k);
 const opts=[];
 data.missions.filter(m=>{const p=project(m.projectId);return p&&p.core===k&&!m.archivedCompleted}).forEach(m=>opts.push({id:m.id,type:'mission',label:'Misión · '+m.name}));
 data.tasks.filter(t=>{const p=project(t.projectId);return p&&p.core===k}).forEach(t=>opts.push({id:t.id,type:'task',label:'Tarea · '+t.title}));
 modal(`<h2>Accesos directos</h2><p class="small muted">Podés colocar hasta 3 accesos directos en este núcleo.</p>${used.map(x=>`<div class="v37-idea-row"><span>${safe(opts.find(o=>o.id===x.id&&o.type===x.type)?.label||'Elemento')}</span><button class="v37-mini" onclick="removeCoreShortcut('${k}','${x.id}')">Quitar</button></div>`).join('')}<label>Agregar misión o tarea</label><select id="v37ShortcutChoice">${opts.filter(o=>!used.some(x=>x.id===o.id&&x.type===o.type)).map(o=>`<option value="${o.type}|${o.id}">${safe(o.label)}</option>`).join('')}</select><div class="actions"><button class="btn" onclick="addCoreShortcut('${k}')">Colocar</button><button class="btn ghost" onclick="closeModal()">Cerrar</button></div>`);
}
function addCoreShortcut(k){const el=document.getElementById('v37ShortcutChoice');if(!el||!el.value)return;const [type,id]=el.value.split('|');const used=data.coreShortcuts.filter(x=>x.core===k);if(used.length>=3)return alert('Ya tenés 3 accesos directos.');if(!used.some(x=>x.id===id&&x.type===type))data.coreShortcuts.push({core:k,id,type});if(!save())return;closeModal();showCore(k)}
function removeCoreShortcut(k,id){data.coreShortcuts=data.coreShortcuts.filter(x=>!(x.core===k&&x.id===id));if(!save())return;closeModal();showCore(k)}
function newCoreIdea(k){
 modal(`<h2>Nueva idea · ${safe(coreName(k))}</h2><label>Idea</label><textarea id="ideaText" placeholder="Desarrollá la idea..."></textarea><label>Título</label><input id="ideaTitle" placeholder="Nombre breve"><label>Proyecto (opcional)</label><select id="ideaProject">${ideaProjectOptions(k)}</select><div class="actions"><button class="btn" onclick="saveCoreIdea('${k}')">Guardar idea</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`);
}
function saveCoreIdea(k){
 const text=document.getElementById('ideaText')?.value.trim();if(!text)return alert('Escribí la idea.');
 if(!data.ideasByCore)data.ideasByCore={};if(!data.projectIdeas)data.projectIdeas={};if(!data.ideasByCore[k])data.ideasByCore[k]=[];
 const item={id:uid(),title:document.getElementById('ideaTitle')?.value.trim()||'',text,projectId:document.getElementById('ideaProject')?.value||'',core:k,hiddenFromGeneral:true,at:Date.now()};
 if(data.ideaSortMode==='manual'){const min=Math.min(0,...data.ideasByCore[k].map(x=>Number.isFinite(x.manualOrder)?x.manualOrder:0));item.manualOrder=min-1;}
 data.ideasByCore[k].push(item);if(!save())return;closeModal();showCore(k);
}
function editCoreIdea(k,id){const i=(data.ideasByCore[k]||[]).find(x=>x.id===id)||(data.notes||[]).find(x=>x.id===id);if(!i)return;modal(`<h2>Editar idea</h2><label>Título</label><input id="v37EditIdeaTitle" value="${safe(i.title||'')}"><label>Idea</label><textarea id="v37EditIdeaText">${safe(i.text)}</textarea><div class="actions"><button class="btn" onclick="saveCoreIdeaEdit('${k}','${id}')">Guardar</button><button class="btn danger" onclick="deleteIdeaCompletely('${id}')">Eliminar idea completamente</button><button class="btn ghost" onclick="closeModal()">Cerrar</button></div>`)}
function saveCoreIdeaEdit(k,id){const i=(data.ideasByCore[k]||[]).find(x=>x.id===id)||(data.notes||[]).find(x=>x.id===id);if(!i)return;i.title=document.getElementById('v37EditIdeaTitle').value.trim();i.text=document.getElementById('v37EditIdeaText').value.trim();if(!save())return;closeModal();showCore(k)}
function removeIdeaFromGeneral(id,source,core){const i=source==='core'?(data.ideasByCore[core]||[]).find(x=>x.id===id):(data.notes||[]).find(x=>x.id===id);if(!i)return;if(!i.core&&!core)return alert('Esta idea no está asignada a un núcleo. Podés eliminarla desde Editar.');if(!confirm('¿Quitar de Ideas generales y conservar dentro del núcleo?'))return;i.hiddenFromGeneral=true;if(!save())return;render()}
function deleteIdeaCompletely(id){if(!confirm('¿Eliminar esta idea definitivamente, también del núcleo?'))return;data.notes=(data.notes||[]).filter(x=>x.id!==id);Object.keys(data.ideasByCore||{}).forEach(k=>data.ideasByCore[k]=(data.ideasByCore[k]||[]).filter(x=>x.id!==id));if(!save())return;closeModal();render()}
let v37PriorityCore='';
function v37PriorityItems(){return [...data.tasks.filter(t=>!t.done&&t.priority==='Alta').map(item=>({kind:'task',item})),...data.missions.filter(m=>!(m.completedAt||m.done)&&!m.archivedCompleted&&m.priority==='Alta').map(item=>({kind:'mission',item}))]}
function v37PrioritySort(a,b){const order=data.priorityOrder||[];const ai=order.indexOf(a.item.id),bi=order.indexOf(b.item.id);if(ai>=0||bi>=0)return (ai<0?999999:ai)-(bi<0?999999:bi);return (a.item.created||0)-(b.item.created||0)}
function v37MovePriority(id,delta){const list=v37PriorityItems().sort(v37PrioritySort),ids=list.map(x=>x.item.id);let i=ids.indexOf(id),j=i+delta;if(i<0||j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];data.priorityOrder=ids;if(!save())return;showAllPriorities()}
function showAllPriorities(){const list=v37PriorityItems().filter(x=>{const p=project(x.item.projectId);return !v37PriorityCore||(p&&p.core===v37PriorityCore)}).sort(v37PrioritySort);const dots=activeCores().map(c=>`<button class="v37-core-dot ${v37PriorityCore===c[0]?'active':''}" style="--v37dot:${data.coreColors?.[c[0]]||defaultCoreColor(c[0])}" onclick="v37PriorityCore='${c[0]}';showAllPriorities()" aria-label="Filtrar por núcleo"></button>`).join('');modal(`<h2>Todas las urgencias</h2><div class="v37-priority-filters"><button class="v37-mini" onclick="v37PriorityCore='';showAllPriorities()">Todas</button>${dots}</div>${list.map(({kind,item})=>{const p=project(item.projectId),m=kind==='mission'?item:(item.missionId?mission(item.missionId):null);return `<div class="item row between"><div><button class="text-button" onclick="closeModal();${m?`openMission('${m.id}')`:`openProject('${item.projectId}')`}">${safe(kind==='mission'?item.name:item.title)}</button><div class="small">${p?safe(p.name):'Proyecto'} · ${kind==='mission'?'Misión':'Tarea'}</div></div><div class="v37-actions"><button class="v37-mini" onclick="v37MovePriority('${item.id}',-1)">↑</button><button class="v37-mini" onclick="v37MovePriority('${item.id}',1)">↓</button></div></div>`}).join('')||'<p class="muted">No hay urgencias pendientes.</p>'}<div class="actions"><button class="btn ghost" onclick="closeModal()">Cerrar</button></div>`)}
function dismissAdvice(code){if(!data.dismissedAdvice.includes(code))data.dismissedAdvice.push(code);if(!save())return;closeModal();render()}
const v37AttentionProjectCard=attentionProjectCard;
attentionProjectCard=function(){if(data.dismissedAdvice.includes('focus-projects'))return '';const n=attentionProjectNudge();if(!n)return '';return `<section class="attention-section attention-advice"><div class="attention-tag">Sugerencia de enfoque</div><h3>Hey, perrito 🐶</h3><p>El que mucho abarca, poco aprieta. Tenés <b>${n.count} proyectos activos</b>. Antes de sumar más, estaría bueno dedicarles tiempo a los que ya empezaste. Desarrollalos y llevalos adelante.</p><p class="small muted">Podés crear otro proyecto igualmente; HOY solo te invita a enfocarte.</p><div class="attention-actions"><button class="btn secondary" onclick="closeModal();tab='cores';render()">Ver mis proyectos</button><button class="btn ghost" onclick="dismissAdvice('focus-projects')">Eliminar aviso</button></div></section>`};
(function v37Styles(){const st=document.createElement('style');st.textContent=`.v37-actions{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.v37-mini{border:1px solid var(--line);background:transparent;color:var(--text);border-radius:12px;padding:6px 9px;font-size:12px;min-height:30px}.v37-bottom-actions{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:20px}.v37-core-block{margin:18px 0;padding:14px;border:1px solid var(--line);border-radius:18px}.v37-idea-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)}.v37-idea-row p{margin:4px 0}.v37-priority-filters{display:flex;gap:12px;align-items:center;margin:12px 0}.v37-core-dot{width:17px;height:17px;padding:0;border:0;border-radius:50%;background:var(--v37dot)}.v37-core-dot.active{outline:2px solid var(--text);outline-offset:3px}.mission-detail-actions.v37-actions{margin:12px 0}.folder-toolbar .btn{display:none!important}button,.btn,.edit-icon{touch-action:manipulation}`;document.head.appendChild(st)})();
document.addEventListener('dblclick',e=>{if(e.target.closest('button,a,input,select,textarea,.task-row,.mission-card'))e.preventDefault()},{passive:false});


function deleteGlobalIdea(id,source,core){deleteIdeaCompletely(id)}


// HOY V38 — mejoras incrementales sobre V37. Se conservan las claves y registros existentes.
if(!Array.isArray(data.pinnedMissions)) data.pinnedMissions=[];
if(typeof data.priorityCoreFilter!=='string') data.priorityCoreFilter='';

function v38PriorityList(){
 const list=[
  ...data.tasks.filter(t=>!t.done&&t.priority==='Alta').map(t=>({kind:'task',item:t})),
  ...data.missions.filter(m=>!(m.completedAt||m.done)&&!m.archivedCompleted&&m.priority==='Alta').map(m=>({kind:'mission',item:m}))
 ];
 const core=data.priorityCoreFilter||'';
 return list.filter(x=>{if(!core)return true;const p=project(x.item.projectId);return p&&p.core===core})
  .sort((a,b)=>(a.item.created||0)-(b.item.created||0));
}
function v38PriorityFilter(){
 const options=[['','Todas'],...activeCores().map(c=>[c[0],coreName(c[0])])];
 modal(`<h2>Filtrar prioridades</h2><div class="v38-filter-options">${options.map(([id,label])=>`<button class="btn ${data.priorityCoreFilter===id?'':'ghost'}" onclick="data.priorityCoreFilter='${id}';save();closeModal();render()">${safe(label)}</button>`).join('')}</div><div class="actions"><button class="btn ghost" onclick="closeModal()">Cerrar</button></div>`);
}
function showAllPriorities(){
 const list=v38PriorityList();
 modal(`<h2>Todas las urgencias</h2>${list.map(({kind,item})=>{const p=project(item.projectId),m=kind==='mission'?item:(item.missionId?mission(item.missionId):null);return `<div class="item"><button class="text-button" onclick="closeModal();${m?`openMission('${m.id}')`:`openProject('${item.projectId}')`}">${safe(kind==='mission'?item.name:item.title)}</button><div class="small">${p?cname(p.core)+' · '+safe(p.name):'Proyecto'}${m&&kind==='task'?' · '+safe(m.name):''} · ${kind==='mission'?'Misión':'Tarea de la misión'}</div></div>`}).join('')||'<p class="muted">No hay urgencias pendientes.</p>'}<div class="actions"><button class="btn ghost" onclick="closeModal()">Cerrar</button></div>`);
}
function managePinnedMissions(){
 if(!Array.isArray(data.pinnedShortcuts))data.pinnedShortcuts=(data.pinnedMissions||[]).map(id=>({type:'mission',id})).slice(0,3);
 const current=data.pinnedShortcuts.map(x=>({...x,item:x.type==='project'?project(x.id):mission(x.id)})).filter(x=>x.item);
 const coresHtml=activeCores().map(c=>`<option value="${c[0]}">${safe(coreName(c[0]))}</option>`).join('');
 modal(`<h2>Accesos fijados</h2><p class="small muted">Podés fijar hasta 3 proyectos o misiones.</p>
 ${current.map((x,i)=>`<div class="v38-pin-row"><span>${i+1}. ${safe(x.item.name)} <small>· ${x.type==='project'?'Proyecto':'Misión'}</small></span><button class="v37-mini" onclick="unpinMission('${x.type}','${x.id}')" aria-label="Quitar acceso">×</button></div>`).join('')||'<p class="muted">Todavía no fijaste accesos.</p>'}
 <label>Qué querés fijar</label><select id="v39PinType" onchange="refreshPinnedChoices()"><option value="project">Proyecto</option></select>
 <label>Núcleo</label><select id="v39PinCore" onchange="refreshPinnedChoices()">${coresHtml}</select>
 <div id="v39ProjectChoice"><label>Proyecto</label><select id="v39PinProject" onchange="refreshPinnedChoices()"></select></div>
 <div id="v39MissionChoice" hidden><label>Misión</label><select id="v39PinMission"></select></div>
 <div class="actions"><button class="btn" onclick="pinMission()">＋ Fijar</button><button class="btn ghost" onclick="closeModal()">Cerrar</button></div>`);
 refreshPinnedChoices();
}
function today(){
 const active=data.projects.filter(p=>!p.archived);
 const priorities=v38PriorityList();
 const recent=priorities.slice(0,3).map(({kind,item})=>{
  const p=project(item.projectId),m=kind==='mission'?item:(item.missionId?mission(item.missionId):null),title=kind==='mission'?item.name:item.title;
  return `<div class="item"><button class="text-button" onclick="${m?`openMission('${m.id}')`:`openProject('${item.projectId}')`}">${safe(title)}</button><div class="small">${p?cname(p.core)+' · '+safe(p.name):'Proyecto'}${m&&kind==='task'?' · '+safe(m.name):''} · ${kind==='mission'?'Misión':'Tarea de la misión'}</div></div>`;
 }).join('');
 if(!Array.isArray(data.pinnedShortcuts)){
  data.pinnedShortcuts=(data.pinnedMissions||[]).map(id=>({type:'mission',id})).slice(0,3);
  save();
 }
 const pinned=(data.pinnedShortcuts||[]).map(x=>({ ...x, item:x.type==='project'?project(x.id):mission(x.id)})).filter(x=>x.item&&!x.item.archived&&!x.item.archivedCompleted).slice(0,3);
 const pendingTasks=data.tasks.filter(t=>!t.done).length;
 const pendingMissions=data.missions.filter(m=>!m.completedAt&&!m.done&&!m.archivedCompleted).length;
 return `<p class="small">CENTRO DE CONTROL</p><h1 class="dashboard-title">El mundo es de quien lo hace suyo</h1>
 <div class="panel" id="priorityPanel"><div class="row between"><h2>Prioridades</h2><button class="v38-priority-trigger" onclick="v38PriorityFilter()" aria-label="Filtrar prioridades"><span>${priorities.length}</span><span aria-hidden="true">⌄</span></button></div>${priorities.length?recent:'<p class="muted">No hay prioridades altas pendientes.</p>'}${priorities.length>3?`<button class="v39-priority-more" onclick="showAllPriorities()" aria-label="Ver todas las prioridades">•••</button>`:''}</div>
 <div class="row between v39-core-heading"><h2>Tus núcleos</h2><button class="btn ghost v39-see-cores" onclick="tab='cores';render()">Ver todos</button></div><div class="core-stack">${activeCores().map((c,i)=>coreTile(c,i)).join('')}</div>
 ${pinned.length?`<section class="v38-pinned panel"><div class="row between"><h2>Accesos fijados</h2><button class="folder-dots" onclick="managePinnedMissions()" aria-label="Administrar accesos fijados">···</button></div>${pinned.map((x,i)=>{const p=x.type==='project'?x.item:project(x.item.projectId);return `<button class="v38-pinned-item" onclick="${x.type==='project'?`openProject('${x.id}')`:`openMission('${x.id}')`}"><span class="v38-pin-index">${i+1}</span><span><b>${safe(x.item.name)}</b><small>${x.type==='project'?'Proyecto':'Misión'}${p?' · '+safe(coreName(p.core))+(x.type==='mission'?' · '+safe(p.name):''):''}</small></span><span class="v38-pin-arrow">›</span></button>`}).join('')}</section>`:`<div class="v38-pin-empty"><button class="btn ghost v39-fix-button" onclick="managePinnedMissions()">＋ Fijar</button></div>`}
 <div class="activity-inline"><span><b>${active.length}</b> proyectos</span><span><b>${pendingTasks}</b> tareas de la misión pendientes</span><span><b>${pendingMissions}</b> misiones pendientes</span></div><div class="theme-control"><span>Modo oscuro</span><label class="switch"><input type="checkbox" id="themeSwitch" ${localStorage.getItem('hoy-theme')==='dark'?'checked':''} onchange="setTheme(this.checked)"><span></span></label></div>`;
}
function historyPage(){
 const now=new Date(),currentMonth=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
 const selectedMonth=data.progressViewMonth||currentMonth;
 const ledger=(data.progressLedger||[]).filter(entry=>progressMonthKey(entry.at)===selectedMonth);
 const counts={mission:new Set(),task:new Set(),project:new Set()};
 ledger.forEach(entry=>{if(counts[entry.kind])counts[entry.kind].add(entry.entityId)});
 const events=(data.completionEvents||[]).slice().reverse();
 const trackingStart=data.progressTracking?.startedAt?new Date(data.progressTracking.startedAt).toLocaleDateString('es-AR'):'';
 const eventLabel=e=>({completed:'Completado',reopened:'Reabierto',archived:'Archivado',restored:'Restaurado'})[e.action]||'Actividad';
 const eventRows=events.map(e=>`<div class="event-row completion-event"><div><b>${eventLabel(e)}: ${safe(e.label)}</b><div class="small">${e.kind==='task'?'Tarea de la misión':e.kind==='mission'?'Misión':'Proyecto'} · ${fmt(e.at)}</div></div><button class="edit-icon completion-delete" onclick="deleteCompletionEvent('${e.id}')" aria-label="Eliminar registro" title="Eliminar registro">×</button></div>`).join('');
 return `<p class="small">MEMORIA DE TRABAJO</p><h1>Historial</h1>
 <div class="panel"><div class="row between" style="align-items:center;gap:12px;flex-wrap:wrap"><h2 style="margin:0">Tu progreso este mes</h2><label class="small" style="margin:0"><input type="month" value="${safe(selectedMonth)}" onchange="setProgressMonth(this.value)" aria-label="Elegir mes del progreso"></label></div><p class="small muted">${safe(progressMonthLabel(selectedMonth))}</p><div class="completion-stats"><div class="completion-stat"><strong>${counts.mission.size}</strong><span>Misiones</span></div><div class="completion-stat"><strong>${counts.task.size}</strong><span>Tareas</span></div><div class="completion-stat"><strong>${counts.project.size}</strong><span>Proyectos</span></div></div><p class="small muted">Se cuentan finalizaciones únicas registradas desde ${safe(trackingStart)}. Archivar, restaurar o reabrir no suma ni resta logros.</p></div>
 <details class="panel completion-log"><summary><span>Actividad registrada</span><span class="completion-log-more" aria-hidden="true">•••</span></summary><div class="completion-log-body">${events.length?`<div class="completion-log-actions"><button class="text-button danger-text" onclick="clearCompletionLog()">Borrar actividad registrada</button></div>${eventRows}`:'<p class="muted">Todavía no hay actividad registrada.</p>'}</div></details>
 <div class="panel"><h2>Cómo funciona HOY</h2><p class="small">Una guía rápida para organizarte.</p><button class="btn secondary" onclick="showTutorial()">Ver tutorial</button></div><div class="panel"><h2>Copias de seguridad</h2><p class="small">Tus datos se guardan en este navegador. Exportá una copia periódicamente.</p><button class="btn secondary" onclick="exportData()">Descargar copia JSON</button><label>Restaurar copia</label><input type="file" accept="application/json" onchange="importData(event)"></div>
 <div class="version-history"><p class="small version-history-label">VERSIÓN DE LA APLICACIÓN</p><div class="version-history-line"><span>${APP_VERSION}</span><span class="version-history-date">· ${APP_RELEASE_DATE}</span></div></div>`;
}(function v38Styles(){
 const st=document.createElement('style');
 st.textContent=`
 .v38-priority-trigger{display:inline-flex;align-items:center;gap:9px;background:transparent;border:1px solid var(--line);color:var(--text);border-radius:999px;padding:5px 12px;min-width:56px;justify-content:center}
 .v38-priority-trigger span:first-child{font-variant-numeric:tabular-nums}
 .v38-filter-options{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}
 .v38-filter-options .btn{min-width:90px}
 .v38-pinned{margin-top:18px}
 .v38-pinned-item{display:flex;align-items:center;gap:12px;width:100%;padding:11px 4px;background:transparent;border:0;border-bottom:1px solid var(--line);color:var(--text);text-align:left}
 .v38-pinned-item>span:nth-child(2){display:flex;flex-direction:column;gap:3px;min-width:0}
 .v38-pinned-item small{color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .v38-pin-index{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--line);flex:none}
 .v38-pin-arrow{margin-left:auto;font-size:24px;color:var(--muted)}
 .v38-pin-empty{margin:12px 0;text-align:right}
 .v38-pin-row{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
 .completed-projects summary{display:flex;align-items:center;gap:10px;cursor:pointer}
 .completed-projects summary span:first-child{font-weight:700}
 .completed-projects summary .completion-log-more{margin-left:auto;order:3}
 .completed-projects summary .completed-count{order:2}
 .btn{border-radius:999px!important;padding:10px 18px}
 .actions .btn{border-radius:999px!important}
 `;
 document.head.appendChild(st);
})();


/* HOY V39: compact controls, nucleus ideas and mixed pinned shortcuts */
(function hoyV39Styles(){
 const st=document.createElement('style');
 st.textContent=`
 .idea-card-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
 .idea-card-actions .idea-convert{white-space:nowrap;flex:0 0 auto;padding:7px 12px!important;font-size:13px;line-height:1.15;border-radius:999px!important;min-height:34px}
 .v39-round-arrow{width:32px;height:32px;min-width:32px;border-radius:50%;display:inline-grid;place-items:center;padding:0;background:var(--panel);border:1px solid var(--line);color:var(--text);font-size:18px;line-height:1}
 .v39-round-arrow:active{transform:scale(.96)}
 .v39-remove-idea{width:30px;height:30px;min-width:30px;border-radius:50%;display:inline-grid;place-items:center;padding:0;background:transparent;border:1px solid var(--line);color:var(--muted);font-size:19px;line-height:1}
 .idea-reorder{display:flex;gap:5px}
 .v39-priority-more{display:flex;align-items:center;justify-content:center;margin:5px auto 0;padding:2px 8px;border:0;background:transparent;color:var(--muted);font-size:17px;letter-spacing:4px;line-height:1.2;width:auto;min-height:0}
 .v39-core-heading{margin-top:8px}
 .v39-see-cores{padding:7px 13px!important;font-size:13px;min-height:34px}
 .v39-fix-button{padding:7px 17px!important;min-height:35px;font-size:14px}
 .v38-pin-empty{margin:8px 0;text-align:right}
 .v39-core-ideas{margin:18px 0 8px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:9px 0}
 .v39-core-ideas>summary{display:flex;align-items:center;gap:10px;cursor:pointer;list-style:none;color:var(--muted);font-size:14px;font-weight:600;padding:5px 2px}
 .v39-core-ideas>summary::-webkit-details-marker{display:none}
 .v39-dots{margin-left:auto;font-size:18px;letter-spacing:3px;color:var(--muted);padding:0 5px}
 .v39-core-ideas-body{padding:8px 2px 2px}
 .v39-core-ideas-actions{display:flex;justify-content:flex-end;margin:0 0 8px}
 .v39-core-ideas-actions .btn{padding:6px 13px!important;font-size:13px;min-height:32px}
 .v39-core-idea{display:flex;align-items:flex-start;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}
 .v39-core-idea:last-child{border-bottom:0}
 .v39-core-idea>div{min-width:0;flex:1}
 .v39-core-idea p{margin:5px 0;color:var(--text);white-space:pre-wrap}
 .v39-core-idea small{color:var(--muted)}
 .v39-core-idea .edit-icon{flex:none}
 .v39-pin-empty .v39-fix-button{border-radius:999px!important}
 @media(max-width:420px){
  .idea-card-actions{gap:5px}
  .idea-card-actions .idea-convert{font-size:12px;padding:7px 10px!important}
  .v39-round-arrow{width:30px;height:30px;min-width:30px}
 }
 `;
 document.head.appendChild(st);
})();

function editCoreIdea(k,id){
 const i=(data.ideasByCore[k]||[]).find(x=>x.id===id)||(data.notes||[]).find(x=>x.id===id&&x.core===k);if(!i)return;
 modal(`<h2>Editar idea</h2><label>Título</label><input id="v39CoreIdeaTitle" value="${safe(i.title||'')}"><label>Idea</label><textarea id="v39CoreIdeaText">${safe(i.text||'')}</textarea><div class="actions"><button class="btn" onclick="saveCoreIdeaEdit('${k}','${id}')">Guardar</button><button class="btn danger" onclick="deleteCoreIdea('${k}','${id}')">Eliminar definitivamente</button><button class="btn ghost" onclick="closeModal()">Cancelar</button></div>`);
}
function saveCoreIdeaEdit(k,id){
 const i=(data.ideasByCore[k]||[]).find(x=>x.id===id)||(data.notes||[]).find(x=>x.id===id&&x.core===k);if(!i)return;
 i.title=document.getElementById('v39CoreIdeaTitle').value.trim();i.text=document.getElementById('v39CoreIdeaText').value.trim();if(!i.text)return alert('Escribí la idea.');
 if(!save())return;closeModal();showCore(k);
}
function deleteCoreIdea(k,id){
 if(!confirm('¿Eliminar esta idea definitivamente de todos lados?'))return;
 data.notes=(data.notes||[]).filter(x=>x.id!==id);
 if(!data.ideasByCore)data.ideasByCore={};if(!data.projectIdeas)data.projectIdeas={};Object.keys(data.ideasByCore).forEach(core=>data.ideasByCore[core]=(data.ideasByCore[core]||[]).filter(x=>x.id!==id));
 if(!save())return;closeModal();showCore(k);
}

(function hoyV39MigrateIdeas(){
 let changed=false;
 if(!data.pinnedShortcuts&&Array.isArray(data.pinnedMissions)){
  data.pinnedShortcuts=data.pinnedMissions.map(id=>({type:'mission',id})).slice(0,3);changed=true;
 }
 Object.values(data.ideasByCore||{}).forEach(arr=>(arr||[]).forEach(item=>{if(item.hiddenFromGeneral!==true){item.hiddenFromGeneral=true;changed=true}}));
 if(changed)save();
})();

function refreshPinnedChoices(){
 const type=document.getElementById('v39PinType')?.value||'project',core=document.getElementById('v39PinCore')?.value||'';
 const projectSel=document.getElementById('v39PinProject'),missionSel=document.getElementById('v39PinMission');if(!projectSel||!missionSel)return;
 const oldProject=projectSel.value,ps=data.projects.filter(p=>p.core===core&&!p.archived);
 projectSel.innerHTML=ps.map(p=>`<option value="${p.id}">${safe(p.name)}</option>`).join('')||'<option value="">No hay proyectos</option>';
 if(ps.some(p=>p.id===oldProject))projectSel.value=oldProject;
 const pid=projectSel.value,ms=data.missions.filter(m=>m.projectId===pid&&!m.archived&&!m.archivedCompleted);
 missionSel.innerHTML=ms.map(m=>`<option value="${m.id}">${safe(m.name)}</option>`).join('')||'<option value="">No hay misiones</option>';
 document.getElementById('v39MissionChoice').hidden=type!=='mission';
}
function pinMission(){
 const type=document.getElementById('v39PinType')?.value||'project';
 const id=type==='project'?document.getElementById('v39PinProject')?.value:document.getElementById('v39PinMission')?.value;
 if(!id)return alert(type==='project'?'No hay proyectos disponibles en ese núcleo.':'No hay misiones disponibles en ese proyecto.');
 if(!Array.isArray(data.pinnedShortcuts))data.pinnedShortcuts=(data.pinnedMissions||[]).map(id=>({type:'mission',id})).slice(0,3);
 if(data.pinnedShortcuts.length>=3)return alert('Podés fijar hasta 3 accesos directos.');
 if(data.pinnedShortcuts.some(x=>x.type===type&&x.id===id))return alert('Ese acceso ya está fijado.');
 data.pinnedShortcuts.push({type,id});if(!save())return;managePinnedMissions();render();
}
function unpinMission(type,id){
 if(typeof id==='undefined'){id=type;type='mission'}
 data.pinnedShortcuts=(data.pinnedShortcuts||[]).filter(x=>!(x.type===type&&x.id===id));
 if(!save())return;managePinnedMissions();render();
}

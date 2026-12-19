// Plan del día por perfil. Solo los identificadores y resultados pasan a la copia.
let activeMission=null;
function missionPrefs(o={}){
 o=o||{};
 return {enabled:o.enabled!==false, count:[3,5,7].includes(o.count)?o.count:5,
  mins:[5,10,15].includes(o.mins)?o.mins:10, world:WS.includes(o.world)?o.world:0, challenge:o.challenge!==false}
}
function cleanMission(m){
 if(!m||!Number.isInteger(m.date)||!WS.includes(m.w)||!Array.isArray(m.ids)||!m.ids.length||m.ids.length>7||
    !m.ids.every(id=>typeof id==="string"&&/^M\d-N\d-\d+d?$/.test(id))||new Set(m.ids).size!==m.ids.length)return null;
 const n=m.ids.length, bound=x=>Number.isInteger(x)&&x>=0&&x<=n?x:0;
 return {date:m.date,w:m.w,ids:m.ids,done:bound(m.done),solo:Math.min(bound(m.done),bound(m.solo)),
  reviews:bound(m.reviews),challenges:bound(m.challenges),guided:!!m.guided,stars:iv(m.stars,0,21),elapsed:iv(m.elapsed,0,3600000)}
}
function missionList(m){
 const bank=new Map(DATA.problems.map(p=>[p.id,p]));
 return m.ids.map(id=>{const p=bank.get(id.replace(/d$/,""));return p&&id.endsWith("d")?{...p,id,l:4,draw:true}:p})
}
function dailyPlan(){
 const prefs=missionPrefs(st.mPrefs),date=reviewDay(Date.now()),old=cleanMission(st.mission);
 if(MD()||!prefs.enabled)return null;
 if(old&&old.date===date&&missionList(old).every(Boolean))return old;
 let [w,l]=nextLv();
 if(prefs.world){
  w=prefs.world;
  const levels=[1,2,3,4].filter(i=>pool(w,i).length);
  l=levels.find(i=>i>=PL(w)&&cnt(w,i)<need(w,i))||levels.at(-1)
 }
 let choices=pool(w,l);
 if(!choices.length){choices=DATA.problems.filter(p=>!prefs.world||p.w===w);if(!choices.length)return null;w=choices[0].w}
 const mastery=skill(w,l),first=!st.log.length,weak=mastery!==null&&mastery<.5;
 const due=review().filter(p=>!prefs.world||p.w===w);
 const n=prefs.count,items=due.slice(0,Math.min(n-1,due.length>=5?3:weak?2:1));
 const reviews=items.length;
 const target=prefs.challenge&&!first&&!weak&&reviews<3?Math.min(n-reviews-1,mastery===1?2:1):0;
 const order=(a,b)=>Number(!!st.solved[a.id])-Number(!!st.solved[b.id])||dif(a)-dif(b);
 const available=p=>!items.some(x=>x.id===p.id);
 const sorted=choices.slice().sort(order);
 // Un nivel con pocos ejercicios puede compartir todos sus problemas con el repaso.
 const free=sorted.filter(available);
 const reserve=Math.min(target,Math.max(0,free.length-1));
 for(const p of free.slice(0,n-reviews-reserve))items.push(p);
 let challenges=0;
 for(const p of sorted.filter(available).sort((a,b)=>dif(b)-dif(a))){
  if(challenges>=reserve||items.length>=n)break;
  items.push(p);challenges++
 }
 if(!items.length)return null;
 return {date,w,ids:items.map(p=>p.id),reviews,challenges,guided:first&&w===1,done:0,stars:0,solo:0,elapsed:0}
}
function missionSettings(){
 const p=missionPrefs(st.mPrefs),yes=[[1,"Sí"],[0,"No"]];
 const field=(i,t,id,opts,v)=>ROW({i,t,c:SEL(id,"missionPrefs",opts,v,t)});
 return LH("Mi misión de hoy")+LST(
  field("target","Activar misión","msOn",yes,+p.enabled)+
  field("clock","Tiempo orientativo","msTime",[5,10,15].map(x=>[x,x+" min"]),p.mins)+
  field("blocks","Problemas","msCount",[3,5,7].map(x=>[x,x]),p.count)+
  field("map","Mundo de refuerzo","msWorld",[[0,"Automático"],...WS.filter(w=>DATA.problems.some(q=>q.w===w)).map(w=>[w,WN[w]])],p.world)+
  field("bolt","Reto final","msChallenge",yes,+p.challenge))+
  NOTE("La misión avisa cuando toca descansar. Cambiar la cantidad, el mundo o los retos inicia otra misión y conserva los resultados.")
}
function setMissionPrefs(){
 const get=id=>+document.getElementById(id).value,prev=missionPrefs(st.mPrefs);
 const p=st.mPrefs=missionPrefs({enabled:!!get("msOn"),mins:get("msTime"),count:get("msCount"),world:get("msWorld"),challenge:!!get("msChallenge")});
 if(p.count!==prev.count||p.world!==prev.world||p.challenge!==prev.challenge){st.mission=null;clearDraft()}
 save();show()
}
// El borrador de una actividad a medias se queda en este dispositivo.
const draftKey=(id=st.cur)=>"barri.draft."+id;
function clearDraft(id){try{localStorage.removeItem(draftKey(id))}catch{}}
function checkpoint(){
 const m=activeMission;
 if(!m||S.done||S.fin||!S.on||P[S.i]?.id!==m.ids[m.done])return;
 const {t0,...state}=S;
 try{localStorage.setItem(draftKey(),JSON.stringify({date:m.date,id:P[S.i].id,text:P[S.i].t,ms:Date.now()-t0,state}))}catch{}
}
window.addEventListener("pagehide",checkpoint);
function beginMission(){
 const m=dailyPlan();
 if(!m||m.done>=m.ids.length)return go("adv");
 const list=missionList(m);
 let draft;
 try{draft=JSON.parse(localStorage.getItem(draftKey()))}catch{}
 st.mission=m;save();
 startList(list,()=>{
  activeMission=m;
  S.i=m.done;S.stars=m.stars;prefill();
  if(draft?.date===m.date&&draft.id===list[S.i].id&&draft.text===list[S.i].t&&Array.isArray(draft.state?.ops)){
   // JSON convierte en null los huecos sin rellenar de la operación.
   draft.state.ops=draft.state.ops.map(v=>v??undefined);
   Object.assign(S,draft.state,{i:m.done,stars:m.stars,t0:Date.now()-draft.ms,on:true,done:false,fin:false})
  }
 })
}
function missionDone(r){
 const m=activeMission;
 if(!m||m.ids[m.done]!==r.id)return;
 m.done++;m.stars+=r.pst;m.elapsed+=r.dt;
 if(!r.hints&&!r.errs)m.solo++;
 st.mission=m;clearDraft()
}
function missionMessage(m){
 const focus=["","sumar y restar","comparar cantidades","representar fracciones","multiplicar y dividir","resolver problemas en varios pasos","combinar pistas","razonar con proporciones"];
 return "Hoy has practicado cómo "+focus[m.w]+". "+(m.solo?"Has resuelto "+pl(m.solo,"problema","problemas")+" sin pistas ni errores.":"¡Sigue practicando con Bloquito!")
}
function missionIntro(){
 const m=activeMission;
 if(!m||S.step!==0)return "";
 const i=S.i,label=i<m.reviews?"Repaso":i>=m.ids.length-m.challenges?"Reto":"Práctica";
 const rest=m.elapsed>=missionPrefs(st.mPrefs).mins*60000?" · Puedes descansar y seguir después.":"";
 return `<div class="note mission-step">${label} · ${i+1} de ${m.ids.length}${rest}</div>`+
 (m.guided&&!i?`<div class="card ms-example"><b>Así se hace</b><p>Si juntas 2 y 3, la barra completa vale 5.</p><div><span>2</span><span>3</span></div><strong>2 + 3 = 5</strong></div>`:"")
}
function missionHome(m){
 const n=m.ids.length,finished=m.done===n,t=tiers(),prefs=missionPrefs(st.mPrefs);
 const stages=[["Repasar",m.reviews],["Practicar",n-m.reviews-m.challenges],["Reto",m.challenges]].filter(a=>a[1]);
 if(stages.length===1&&n>=3)stages.splice(0,1,["Aprender",1],["Practicar",n-2],["Completar",1]);
 let offset=0;
 const progress=stages.map(([label,count])=>{
  const cells=Array.from({length:count},()=>{const i=offset++;return `<i class="${i<m.done?"solved":i===m.done?"current":""}"></i>`}).join("");
  return `<span><span>${cells}</span>${label}</span>`
 }).join("");
 const action=finished?"Practicar libremente":m.done||st.mission?.date===m.date?"Continuar":m.reviews?"Repasar y seguir":"¡Empezamos!";
 const intro=finished?"¡Misión cumplida!":m.done?m.done+" de "+n+" completados. ¡Seguimos!":pl(n,"problema","problemas")+" en unos "+prefs.mins+" minutos.";
 const rv=review().length;
 return `<div class="hm daily">${bar()}<div class="hmc"><div class="hml">
 <div class="gr">${mas(84)}<div class="gt"><h2 class="hi">¡Hola${st.name?", "+esc(st.name):""}!</h2><p>${intro}</p></div><button class="rnd" data-act="msSpeak" aria-label="Escuchar la misión">${ic("vol",22)}</button></div>
 ${durOf()&&minsToday()>=durOf()?'<div class="note">¡Buen trabajo! Descansa un poco.</div>':""}
 <section class="mission"><small>Tu misión de hoy</small><h2>${WN[m.w]}</h2>
 ${finished?`<p>${missionMessage(m)}</p>`:`<div class="ms-stages" role="progressbar" aria-label="Problemas completados" aria-valuenow="${m.done}" aria-valuemax="${n}">${progress}</div>`}
 <button class="lc hero" ${finished?'data-go="adv"':'data-act="msStart"'}>${ic("play",20)}${action}</button></section>
 <div class="ms-links"><button data-go="learn">Aprender con Bloquito</button>${rv?`<button data-rev="1">Repasar (${rv})</button>`:""}</div></div>
 <div class="hmr"><div class="ms-grid"><button data-go="adv"><span>${ic("map",30)}</span>Mundos</button><button data-mix="1"><span>${ic("mix",30)}</span>Mezcla</button></div>
 <button class="ms-album" data-go="album"><span>${ic("award",38)}</span><span>Mi álbum<small>${t.filter(b=>b.lv).length} de ${t.length} insignias</small></span>${ic("chev",22)}</button>
 <button class="tut" data-go="gate">${ic("lock",18)} Zona del tutor</button></div></div></div>`
}

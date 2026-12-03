// Fluxo da luta: início, turnos e IA
import {CH} from '../data/characters.js';
import {S,pick,val,log,opp,cur,mk,defOf,upOf,why,chk,fmt,banEligible,velOf} from './rules.js';
import {act,setMode,upkeep,tick} from './effects.js';
import {attack,estimateDamage} from './combat.js';
export function remainingDelay(G){return Math.max(0,(G.delay||0)-(Date.now()-(G.scheduledAt||Date.now()))*(G.scheduledSpeed||G.speed||1))}
export function schedule(fn,ms=600){const G=S.G;if(!G)return;clearTimeout(G.timer);G.pendingFn=fn;G.delay=Math.max(0,ms);G.scheduledAt=Date.now();G.scheduledSpeed=G.speed||1;if(G.paused){G.remainingMs=G.delay;G.timer=0;return}G.remainingMs=null;G.timer=setTimeout(()=>{G.timer=0;const next=G.pendingFn;G.pendingFn=null;G.delay=0;if(next&&!G.paused)next()},G.delay/(G.speed||1))}
export function setBattleSpeed(speed){const G=S.G;if(!G)return;const remaining=G.timer&&G.pendingFn&&!G.paused?remainingDelay(G):null;if(G.timer)clearTimeout(G.timer);G.timer=0;G.speed=+speed;if(remaining!==null)schedule(G.pendingFn,remaining)}
S.schedule=schedule;
export function start(){const SEL=S.SEL,P=[mk(SEL.me,!SEL.cpu,SEL.d),mk(SEL.ai,0,SEL.d)];
 const order=P[0].key=='minato'?[0,1]:P[1].key=='minato'?[1,0]:P[0].mx.ag>P[1].mx.ag?[0,1]:P[0].mx.ag<P[1].mx.ag?[1,0]:pick([[0,1],[1,0]]);
 const eligible=target=>CH[target.key].T.filter(banEligible);
 if(P[0].key=='itachi'&&SEL.banTechnique&&eligible(P[1]).some(t=>t.id==SEL.banTechnique))P[1].bannedTechniqueId=SEL.banTechnique;
 if(P[1].key=='itachi'){const options=eligible(P[0]);const preferred=options.filter(t=>t.t=='atk'&&!t.genjutsu).sort((a,b)=>(val(b.atk,P[0])||0)-(val(a.atk,P[0])||0))[0]||options[0];if(preferred)P[0].bannedTechniqueId=preferred.id}
 S.G={P,order,i:0,round:1,log:[],over:0,pend:null,msg:'',cpuMode:!!SEL.cpu,paused:false,speed:SEL.speed||1,timer:0,pendingFn:null};
 for(const f of P)if(f.bannedTechniqueId)log(1,`A fraqueza do seu jutsu... Sou eu!: Itachi bane ${CH[f===P[0]?P[1].key:P[0].key].T.find(t=>t.id==f.bannedTechniqueId)?.n||f.bannedTechniqueId} antes da luta.`);
 log(1,`${P[order[0]].n} começa (${P[order[0]].key=='minato'?'Relâmpago Amarelo da Folha':'maior AG ou sorteio'}).`);nextTurn()}
export function nextTurn(){const f=cur();f.turns++;f.atk=0;f.genjutsuUsed=0;f.izanamiSkip=false;f.immobilizedThisTurn=f.controlled>0;if(f.immobilizedThisTurn){f.controlled--;if(f.controlDamage){f.cur.hp-=f.controlDamage;log(0,`${f.n} sofre ${fmt(f.controlDamage)} de dano enquanto está incapacitado (${f.controlled} turno(s) restante(s)).`)}else log(0,`${f.n} está imobilizado (${f.controlled} turno(s) restante(s)); só poderá usar técnicas instantâneas ou sem selos que sua ficha permita.`);if(f.controlled<=0)f.controlDamage=0}upkeep(f);if(chk())return;
 if(f.izanamiTrapped){const threshold=Math.min(8,(f.izanamiLosses||0)+1),roll=Math.floor(Math.random()*8)+1;log(0,`Izanami: ${f.n} rola ${roll} no d8; precisa de ≤${threshold} para se libertar.`);if(roll<=threshold){f.izanamiTrapped=false;f.izanamiLosses=0;log(0,`${f.n} se liberta do loop do Izanami e pode agir neste turno.`)}else{f.izanamiLosses=threshold;f.izanamiSkip=true;log(0,`${f.n} permanece preso no loop e perde este turno (${threshold}/7 turnos perdidos).`);S.render();S.schedule(()=>{if(!chk())endTurn()},700);return}}
 S.render();if(!f.h)schedule(()=>aiTurn(f,opp(f)),800)}
export function endTurn(){const G=S.G;cur().koto=0;cur().kn=0;cur().izanamiSkip=false;G.i++;if(G.i>1){G.i=0;tick()}if(chk())return;nextTurn()}
S.endTurn=endTurn;
function attackPower(t,f){return val(t.atk,f)+(t.fis?f.mx.atk:0)+(t.kunaiBonus&&f.on.kunai?t.kunaiBonus:0)}
function usefulActivation(f,o,q,T){
 if(q.t=='massacre')return o.cloneCount>0&&o.cloneDef<=5000;
 if(q.id=='rastro')return T.some(t=>t.t=='atk'&&t.fis&&!why(f,o,t))&&f.key=='shisui'&&velOf(o)<(o.key=='shisui'?3:4);
 const fake={...f,mx:{...f.mx},cur:{...f.cur},on:{...f.on},cd:{...f.cd},use:{...f.use}};
 if(q.t=='mode')setMode(fake,q.id,1);else if(q.t=='sus')fake.sus=q.s;else if(q.t=='equip')fake.on.kunai=99;else if(q.t=='flag')fake.on[q.id]=99;else return false;
 return T.some(t=>t.t=='atk'&&!t.genjutsu&&!t.controlledTurns&&(!why(fake,o,t))&&(why(f,o,t)||estimateDamage(o,attackPower(t,f),t)<=0&&estimateDamage(o,attackPower(t,fake),t)>0));
}
export function aiTurn(f,o){const G=S.G;if(G.over||cur()!==f)return;const d=f.diff,T=CH[f.key].T;
 if(d==2&&f.turns==1){const sensors=T.filter(t=>(t.sensor||t.sensorLevel)&&!f.on[t.id]&&!t.noai&&!why(f,o,t)).sort((a,b)=>(b.sensorLevel||1)-(a.sensorLevel||1)||(a.ck||0)-(b.ck||0));if(sensors.length){act(f,sensors[0],o);S.render();schedule(()=>endTurn(),700);return}}
 if(Math.random()<[.3,.65,.9][d]){
  let c=T.filter(t=>t.t!='atk'&&t.t!='disc'&&!t.noai&&!f.on[t.id]&&!why(f,o,t));
  c=c.filter(t=>{const u=upOf(t);return t.t=='koto'||((!t.ck||f.cur.ck-t.ck>f.mx.ck*.3)&&(!u||!u.hp||f.cur.hp>f.mx.hp*.5))});
  if(d==2){const passing=T.some(t=>t.t=='atk'&&!t.genjutsu&&!why(f,o,t)&&estimateDamage(o,attackPower(t,f),t)>0);c=c.filter(t=>t.t=='massacre'&&o.cloneCount&&o.cloneDef<=5000||!passing&&usefulActivation(f,o,t,T))}
  c.sort((a,b)=>(b.s||0)-(a.s||0)||Math.random()-.5);
  let n=[1,2,3][d];for(const t of c){if(n<=0)break;if(!why(f,o,t)){act(f,t,o);n--}}
  if(chk())return}
 const at=T.filter(t=>(t.t=='atk'||t.t=='disc')&&!why(f,o,t));
 let ch=null;
 if(d==0)ch=Math.random()<.8?pick(at.length?at:[null]):null;
  else{const sc=at.map(t=>{const a=attackPower(t,f);
   if(t.t=='disc')return[t,1e9];
   if(t.izanami)return[t,(!o.cloneCount&&o.sus<4?1e9:0)/(1+(t.ck||0)/f.cur.ck*(d==2?.8:.2))];
   return[t,estimateDamage(o,a,t)/(1+(t.ck||0)/f.cur.ck*(d==2?.8:.2))]}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
  if(sc.length)ch=d==2?sc[0][0]:pick(sc.slice(0,3))[0]}
 S.render();
 schedule(()=>{if(ch&&!G.over)attack(f,o,ch);else{log(0,`${f.n} encerra o turno.`);S.render();schedule(()=>{if(!G.over)endTurn()},600)}},700)}
S.continueTurn=()=>{if(S.G&&!S.G.over){const f=cur();aiTurn(f,opp(f))}};

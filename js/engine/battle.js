// Fluxo da luta: início, turnos e IA
import {CH} from '../data/characters.js';
import {S,pick,val,log,opp,cur,mk,defOf,upOf,why,chk,fmt,banEligible,velOf,kunaiMult} from './rules.js';
import {act,setMode,upkeep,tick} from './effects.js';
import {attack,estimateDamage,escOpts} from './combat.js';
export function remainingDelay(G){return Math.max(0,(G.delay||0)-(Date.now()-(G.scheduledAt||Date.now()))*(G.scheduledSpeed||G.speed||1))}
export function schedule(fn,ms=600){const G=S.G;if(!G)return;clearTimeout(G.timer);G.pendingFn=fn;G.delay=Math.max(0,ms);G.scheduledAt=Date.now();G.scheduledSpeed=G.speed||1;if(G.paused){G.remainingMs=G.delay;G.timer=0;return}G.remainingMs=null;G.timer=setTimeout(()=>{G.timer=0;const next=G.pendingFn;G.pendingFn=null;G.delay=0;if(next&&!G.paused)next()},G.delay/(G.speed||1))}
export function setBattleSpeed(speed){const G=S.G;if(!G)return;const remaining=G.timer&&G.pendingFn&&!G.paused?remainingDelay(G):null;if(G.timer)clearTimeout(G.timer);G.timer=0;G.speed=+speed;if(remaining!==null)schedule(G.pendingFn,remaining)}
S.schedule=schedule;
export function start(){const SEL=S.SEL,P=[mk(SEL.me,!SEL.cpu,SEL.d),mk(SEL.ai,0,SEL.d)];
 const order=CH[P[0].key].alwaysFirst?[0,1]:CH[P[1].key].alwaysFirst?[1,0]:P[0].mx.ag>P[1].mx.ag?[0,1]:P[0].mx.ag<P[1].mx.ag?[1,0]:pick([[0,1],[1,0]]);
 const eligible=target=>CH[target.key].T.filter(banEligible);
 if(CH[P[0].key].banAbility&&SEL.banTechnique&&eligible(P[1]).some(t=>t.id==SEL.banTechnique))P[1].bannedTechniqueId=SEL.banTechnique;
 if(CH[P[1].key].banAbility){const options=eligible(P[0]);const preferred=options.filter(t=>t.t=='atk'&&!t.genjutsu).sort((a,b)=>(val(b.atk,P[0])||0)-(val(a.atk,P[0])||0))[0]||options[0];if(preferred)P[0].bannedTechniqueId=preferred.id}
 S.G={P,order,i:0,round:1,log:[],over:0,pend:null,msg:'',cpuMode:!!SEL.cpu,paused:false,speed:SEL.speed||1,timer:0,pendingFn:null};
 for(const f of P)if(f.bannedTechniqueId)log(1,`A fraqueza do seu jutsu... Sou eu!: Itachi bane ${CH[f===P[0]?P[1].key:P[0].key].T.find(t=>t.id==f.bannedTechniqueId)?.n||f.bannedTechniqueId} antes da luta.`);
 log(1,`${P[order[0]].n} começa (${CH[P[order[0]].key].alwaysFirst?'Relâmpago Amarelo da Folha':'maior AG ou sorteio'}).`);nextTurn()}
export function nextTurn(){const f=cur();S.G.lastTech=null;f.turns++;f.atk=0;f.genjutsuUsed=0;f.izanamiSkip=false;f.immobilizedThisTurn=f.controlled>0;if(f.immobilizedThisTurn){f.controlled--;if(f.controlDamage){f.cur.hp-=f.controlDamage;log(0,`${f.n} sofre ${fmt(f.controlDamage)} de dano enquanto está incapacitado (${f.controlled} turno(s) restante(s)).`)}else log(0,`${f.n} está imobilizado (${f.controlled} turno(s) restante(s)); só poderá usar técnicas instantâneas ou sem selos que sua ficha permita.`);if(f.controlled<=0)f.controlDamage=0}upkeep(f);{const rg=CH[f.key].regen;if(rg&&f.cur.hp>0&&f.cur.hp<f.mx.hp){const h=Math.min(f.mx.hp-f.cur.hp,Math.round(f.mx.hp*rg));f.cur.hp+=h;log(0,`${f.n} regenera ${fmt(h)} de HP (corpo de Edo Tensei).`)}}if(chk())return;
 if(f.izanamiTrapped){const threshold=Math.min(8,(f.izanamiLosses||0)+1),roll=Math.floor(Math.random()*8)+1;log(0,`Izanami: ${f.n} rola ${roll} no d8; precisa de ≤${threshold} para se libertar.`);if(roll<=threshold){f.izanamiTrapped=false;f.izanamiLosses=0;log(0,`${f.n} se liberta do loop do Izanami e pode agir neste turno.`)}else{f.izanamiLosses=threshold;f.izanamiSkip=true;log(0,`${f.n} permanece preso no loop e perde este turno (${threshold}/7 turnos perdidos).`);S.render();S.schedule(()=>{if(!chk())endTurn()},700);return}}
 S.render();if(!f.h)schedule(()=>aiTurn(f,opp(f)),800)}
export function endTurn(){const G=S.G;cur().koto=0;cur().kn=0;cur().izanamiSkip=false;G.i++;if(G.i>1){G.i=0;tick()}if(chk())return;if(G.i===0&&resolveExhaustionTieBreak())return;nextTurn()}
S.endTurn=endTurn;
export function resolveExhaustionTieBreak(){
 const G=S.G;if(!G||G.over)return false;
 const exhausted=f=>{
  const o=opp(f),T=CH[f.key].T.filter(t=>t.t=='atk'||t.t=='disc');
  const probe={...f,atk:0,genjutsuUsed:0,cur:{...f.cur},on:{...f.on},cd:{...f.cd},use:{...f.use}};
  const reasons=T.map(t=>why(probe,o,t));
  return reasons.length>0&&!reasons.some(r=>!r)&&reasons.some(r=>r=='Falta AG'||r=='Falta CK');
 };
 const [a,b]=G.P;if(!exhausted(a)||!exhausted(b))return false;
 const pct=(f,k)=>f.mx[k]>0?f.cur[k]/f.mx[k]:0;
 const av=[pct(a,'hp'),pct(a,'ck'),pct(a,'ag')],bv=[pct(b,'hp'),pct(b,'ck'),pct(b,'ag')];
 let winner=null;for(let i=0;i<3;i++){if(av[i]>bv[i]){winner=a;break}if(bv[i]>av[i]){winner=b;break}}
 if(winner){G.over=1;G.msg=`${winner.n} vence por desempate de esgotamento (HP% → CK% → AG%).`;log(1,G.msg)}
 else{G.over=1;G.msg='Empate por esgotamento: HP%, CK% e AG% iguais.';log(1,G.msg)}
 S.render();return true;
}
function attackPower(t,f){return Math.round((val(t.atk,f)+(t.fis?f.mx.atk:0)+(t.kunaiBonus&&f.on.kunai?t.kunaiBonus:0))*kunaiMult(f,t))}
function usefulActivation(f,o,q,T){
 if(q.t=='clone'){const threats=CH[o.key].T.some(t=>t.genjutsu||((t.maxTargets||1)>1));return threats&&f.cloneCount<Math.min(2,f.cloneLimit)&&f.cur.ck-(q.ck||500)>f.mx.ck*.35}
 if(q.t=='massacre')return o.cloneCount>0&&o.cloneDef<=5000;
 if(q.id=='rastro')return T.some(t=>t.t=='atk'&&t.fis&&!why(f,o,t))&&f.key=='shisui'&&velOf(o)<(o.key=='shisui'?3:4);
 if(q.ocular||q.id=='shar')return T.some(t=>t.genjutsu&&!why({...f,on:{...f.on,[q.id]:99}},o,t));
 const fake={...f,mx:{...f.mx},cur:{...f.cur},on:{...f.on},cd:{...f.cd},use:{...f.use}};
 if(q.t=='mode')setMode(fake,q.id,1);else if(q.t=='sus')fake.sus=q.s;else if(q.t=='equip')fake.on.kunai=99;else if(q.t=='flag')fake.on[q.id]=99;else return false;
 return T.some(t=>t.t=='atk'&&!t.genjutsu&&!t.controlledTurns&&(!why(fake,o,t))&&(why(f,o,t)||estimateDamage(o,attackPower(t,f),t)<=0&&estimateDamage(o,attackPower(t,fake),t)>0));
}
// Pontuação interna da IA: não altera dano, custos, escapes ou regras de combate.
export function scoreAiAttack(f,o,t,d=f.diff,T=CH[f.key].T){
 if(t.t=='disc')return 1e9;
 const a=attackPower(t,f),escapes=escOpts(f,o,t),slots=Math.max(1,t.maxTargets||1),blockedByClones=o.cloneCount>=slots;
 if(t.izanami)return !blockedByClones&&o.sus<4&&!escapes.length?1e9/(1+(t.ck||0)/Math.max(1,f.cur.ck)*(d==2?.8:.2)):0;
 if(t.genjutsu){
  const autoAvoid=!t.specificGenjutsuEscapes&&!t.noDojutsuEscape&&((t.visual&&o.on.hearing)||o.on.shar||o.on.mang||o.on.rinnegan);
  if(autoAvoid||escapes.length||blockedByClones)return 0;
 }
 const vulnerable=!o.sus&&!!o.on.surprised;
 const damage=blockedByClones?0:estimateDamage(o,a,{...t,directHp:!!t.directHp||vulnerable});
 const cloneValue=blockedByClones?Math.min(Math.max(a,o.mx.hp*.02),o.mx.hp*.1)*.15*Math.min(o.cloneCount,slots):0;
 const control=(t.controlledTurns||0)*Math.max(damage,o.mx.hp*.08);
 const vulnerability=t.vulnerableTurns&&!blockedByClones?o.mx.hp*.08:0;
 const continuing=(t.controlDamage||0)*(t.controlledTurns||0);
 const escapeRisk=escapes.length?Math.min(.9,escapes.length*(d==2?.22:.12)):0;
 const cost=1+(t.ck||0)/Math.max(1,f.cur.ck)*(d==2?.8:.2);
 let score=(damage+cloneValue+control+vulnerability+continuing)*(1-escapeRisk)/cost;
 if(t.distraction&&!o.gender)score*=.5;
 if(t.distraction){const follow=T.find(q=>q.ambush);if(follow){const nextTarget={...o,on:{...o.on,distracted:1,surprised:1}};if(!why(f,nextTarget,follow)){const followScore=scoreAiAttack(f,nextTarget,follow,d,T);score+=followScore*(escOpts(f,nextTarget,follow).length?.35:1)}}}
 const pref={naruto:{clone:.12},'naruto-waves':{clone:.15,ambush:.08},sasuke:{ocular:.08,genjutsu:.2,lightning:.08},'sasuke-academy':{genjutsu:.2},itachi:{genjutsu:.2,mg:.12},shisui:{genjutsu:.2},minato:{}}[f.key]||(f.key.startsWith('itachi')?{genjutsu:.2,mg:.12}:{});
 if(t.genjutsu)score*=1+(pref.genjutsu||0);if(t.surprise)score*=1+(pref.ambush||0);if(t.ocular)score*=1+(pref.ocular||0);if(t.mg)score*=1+(pref.mg||0);if(t.elements?.includes('lightning'))score*=1+(pref.lightning||0);
 return score;
}
export function rankAiAttacks(f,o,T=CH[f.key].T){
 return T.filter(t=>(t.t=='atk'||t.t=='disc')&&!why(f,o,t)).map(t=>[t,scoreAiAttack(f,o,t,f.diff,T)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
}
export function aiTurn(f,o){const G=S.G;if(G.over||cur()!==f)return;const d=f.diff,T=CH[f.key].T;
 if(Math.random()<[.3,.65,.9][d]){
  let c=T.filter(t=>t.t!='atk'&&t.t!='disc'&&!t.noai&&!f.on[t.id]&&!why(f,o,t));
  c=c.filter(t=>{const u=upOf(t);return t.t=='koto'||((!t.ck||f.cur.ck-t.ck>f.mx.ck*.3)&&(!u||!u.hp||f.cur.hp>f.mx.hp*.5))});
  c=c.filter(t=>t.t!='clone'||usefulActivation(f,o,t,T));
  if(d==2){const passing=T.some(t=>t.t=='atk'&&!t.genjutsu&&!why(f,o,t)&&estimateDamage(o,attackPower(t,f),t)>0&&escOpts(f,o,t).length==0);c=c.filter(t=>t.t=='massacre'&&o.cloneCount&&o.cloneDef<=5000||!passing&&usefulActivation(f,o,t,T))}
  c.sort((a,b)=>(b.s||0)-(a.s||0)||Math.random()-.5);
  let n=[1,2,3][d];for(const t of c){if(n<=0)break;if(!why(f,o,t)){act(f,t,o);n--}}
  if(chk())return}
 const at=T.filter(t=>(t.t=='atk'||t.t=='disc')&&!why(f,o,t));
 let ch=null;
 if(d==0)ch=Math.random()<.8?pick(at.length?at:[null]):null;
  else{const sc=rankAiAttacks(f,o,at);
  if(sc.length)ch=d==2?sc[0][0]:pick(sc.slice(0,3))[0]}
 S.render();
 schedule(()=>{if(ch&&!G.over)attack(f,o,ch);else{log(0,`${f.n} encerra o turno.`);S.render();schedule(()=>{if(!G.over)endTurn()},600)}},700)}
S.continueTurn=()=>{if(S.G&&!S.G.over){const f=cur();aiTurn(f,opp(f))}};

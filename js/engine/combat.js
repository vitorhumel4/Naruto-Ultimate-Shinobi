import {activeSummonsOf} from './units.js';
import {SUMMONS} from '../data/summons.js';
import {canHitSize,reapSummons} from "./units.js";
import {dismissSummonWithCooldown} from './units.js';
// Ataques, escapes, defesas reativas e reações
import {CH} from '../data/characters.js';
import {MOD,SUS} from '../data/shared/modes.js';
import {S,log,val,fmt,defOf,velOf,reactionOf,kunaiMult,usesKunai,lastStandReact,fieldReflex,escList,cst,cooldownOf,chk,why,canPerceive,canSense,loseEye,blocksKawarimi,rastroEscapeActive,rastroEscapeReady} from './rules.js';
import {act,off} from './effects.js';
import {elementsOf,compareElementalPower,isCompletelyImmune,nonImmuneElements} from './elements.js';
import {aiLevelFor} from '../data/ai-levels.js';
import {aiProfileFor} from './ai-techniques.js';
import {recordAdaptiveMatch} from './ai-adaptive.js';
import {markVisualEvent} from './visual-events.js';
import {rememberObservedElementalTechnique} from './sharingan-copy.js';
import {destroyTerrain,canChooseTerrainDestruction,RECOVERY_CYCLES,isFlying,positionOf} from './arena.js';

// Passiva Visão Analítica: técnica já vista causa menos dano
function analytic(d,t){const v=CH[d.key].analyticSight;if(!v||!t.id)return 1;d.seen=d.seen||{};const known=!!d.seen[t.id];d.seen[t.id]=1;if(known)log(0,`Visão Analítica: ${d.n} já viu ${t.n} e reduz o dano em ${Math.round(v*100)}%.`);return known?1-v:1}
// Passiva Fluxo da Ilusão: genjutsu bem-sucedido devolve CK
function genFlow(f){const v=CH[f.key].genjutsuFlow;if(!v||f.flowTurn===f.turns)return;f.flowTurn=f.turns;const g=Math.min(f.mx.ck-f.cur.ck,Math.round(f.mx.ck*v));if(g>0){f.cur.ck+=g;log(0,`Fluxo da Ilusão: ${f.n} recupera ${fmt(g)} CK ao prender o alvo no genjutsu.`)}}
function elementalImmunities(f,t={}){const immune=new Set(CH[f.key].immuneElements||[]);for(const k in f.on)for(const e of MOD[k]?.immuneElements||[])immune.add(e);for(const e of SUS[f.sus]?.immuneElements||[])immune.add(e);if(f.on.mantoZero){const ranks={C:1,B:2,A:3,S:4,SS:5,SSS:6};if((ranks[t.rk]||99)<=ranks.S)immune.add('fire')}
  // Cabeça e Corpo Bijū: imunidade para o usuário e o parceiro protegido.
  const guard=id=>f.on[id]||S.G?.duo?.units.some(u=>u.duoTeam===f.duoTeam&&u.on[id]);
  if(guard('cabecaBiju')||guard('corpoBiju'))immune.add('fire');
  if(guard('corpoBiju'))immune.add('lava');
  return[...immune]}
const techniquesFor=f=>[...CH[f.key].T,...(f.copiedTechniques||[])];
function activeExternalShield(f){return techniquesFor(f).find(t=>t.persistentDefense&&t.defenseLayer=='external'&&f.on[t.id])}
function hitKillProtected(f){return !!(f.sus||activeExternalShield(f)||techniquesFor(f).some(t=>t.persistentDefense&&t.defenseLayer=='body'&&f.on[t.id]))}
function adjustedPowers(at,t,defense){const attackElements=nonImmuneElements(elementsOf(t),[]),relation=compareElementalPower(attackElements,elementsOf(defense));return{attack:at*relation.attackFactor,defense:(defense.guardDef||0)*relation.defenseFactor,relation:relation.relation}}
function applyHiraishinMark(f,o,consumeKunai=false){const slot=S.G.P.indexOf(f);o.hiraishinMarkedBy=o.hiraishinMarkedBy||{};if(o.hiraishinMarkedBy[slot]||(f.hiraishinMarkCount||0)>=10)return false;if(consumeKunai){if((f.hiraishinPocket||0)<=0)return false;f.hiraishinPocket--}o.hiraishinMarkedBy[slot]=true;f.hiraishinMarkCount=(f.hiraishinMarkCount||0)+1;log(0,`${f.n} aplica o Selo do Deus Voador do Trovão em ${o.n}; marca persistente (${f.hiraishinMarkCount}/10 alvos)${consumeKunai?'; 1 Kunai Hiraishin usada':''}.`);return true}
export function estimateDamage(o,at,t={}){
  // Óleo + Katon: direto no HP (ignora DEF), mas respeita imunidade.
  if(o.oilCovered>0&&(t.el||t.grp)==='katon'&&baseDamage(o,Number.MAX_SAFE_INTEGER,t)>0)return at;
  return baseDamage(o,at,t);
}
function baseDamage(o,at,t={}){const elements=elementsOf(t),immune=elementalImmunities(o,t);if(isCompletelyImmune(elements,immune))return 0;const usable=nonImmuneElements(elements,immune);let power=at;
 if(!t.ignoreExternal){const shield=activeExternalShield(o);if(shield){const adjusted=adjustedPowers(power,{...t,elements:usable},shield);if(adjusted.attack<=adjusted.defense)return 0;power=adjusted.attack}}
 if(t.hitKill&&!hitKillProtected(o))return o.cur.hp;
 if(t.directHp){if(t.ignoreExternal)return power;if(o.sus)return power>SUS[o.sus].d?power:0;return power}
 if(t.passDef&&!o.sus)return power;
 return power>defOf(o)?power:0}
function hiraishinUnavailable(o){return !!(o.mentalControlThisTurn||o.mentalControlTurns>0||o.on.surprised||o.on.koto||o.koto||o.izanamiTrapped)}
function hiraishinOption(o,t){if(t.clearsHiraishinTerrain||!o.key.startsWith('minato')||!(o.hiraishinTerrain>0)||(o.hiraishinUses||0)>=6||o.cur.ck<=5000||hiraishinUnavailable(o))return null;return{n:'Hiraishin defensivo — teleporte instantâneo',kind:'hiraishin',cost:5000,desc:`Fuga instantânea sem teste de Reação; ${6-(o.hiraishinUses||0)}/6 usos restantes. Exige terreno preparado e que Minato perceba o ataque; não funciona sob incapacitação mental.`}}
function clearHiraishinTerrain(){for(const f of S.G.P){const count=f.hiraishinTerrain||0;if(count){f.hiraishinTerrain=0;log(0,`${f.n}: técnica de campo inteiro destrói ${count} kunai do Hiraishin ainda preparadas; ${f.hiraishinPocket||0} permanecem no bolso.`)}}}
const oilBonus=(o,t)=>o?.oilCovered>0&&(t.el||t.grp)==='katon'?50000:0;
export function attackPowerAgainst(f,o,t={}){const base=basePower(f,o,t);return base+oilBonus(o,t)+(base>0?f.senjAtk||0:0)}
function basePower(f,o,t={}){const raw=Math.round((val(t.atk,f)+(t.fis?f.mx.atk:0)+(t.kunaiBonus&&usesKunai(f,t)?t.kunaiBonus:0))*kunaiMult(f,t));if(!t.splitDamageWithClones)return raw;const targets=Number.isFinite(t.maxTargets)?Math.max(1,Math.floor(t.maxTargets)):1,clones=Math.max(0,o?.cloneCount||0);if(clones>=targets)return 0;return clones?Math.round(raw/targets):raw}
export function escOpts(f,o,t){
  const caught=o.distracted||o.trapped>0;
  const list=caught&&!o.distracted?[]:baseEsc(f,o,t);
  // Casa Secreta: escapa de qualquer ataque percebido.
  if(!caught&&!o.on?.quatroSois&&!(o.ashina>0)&&CH[o.key]?.T.some(x=>x.id==='casaSecreta')&&(o.use?.casaSecreta||0)<3&&!(o.cd?.casaSecreta>0)&&o.cur.ck>=10000&&reactionOf(o)>=1)
    list.push({n:'Casa Secreta',cost:10000,kind:'casa-secreta'});
  return list;
}
function baseEsc(f,o,t){if(o.distracted){o.distracted=0;log(0,`${o.n} está distraído pelos corvos e não consegue reagir.`);return[]}const r=[],a=attackPowerAgainst(f,o,t),cost=Math.max(1000,Math.round(a*.03)),agc=Math.max(2000,Math.round((f.isSummon?Math.min(a,1e6):a)*.03)),crows=!f.isSummon&&f.key.startsWith('itachi')&&activeSummonsOf(S.G,f).some(u=>u.key==='itachi_crow'),rastro=rastroEscapeActive(f,t),rastroReady=!rastro||rastroEscapeReady(f,o,t),escapePrerequisitesMet=(!t.escapeRequiresSensor||canSense(o,t.escapeSensorLevel||1,f))&&reactionOf(o)>=Math.max(t.escapeMinReaction||0,rastro||crows?2:0)&&rastroReady;
 if(t.sealFourSymbolsFinish)return r;
	 const perceived=canPerceive(f,o,t),hiraishin=perceived&&rastroReady?hiraishinOption(o,t):null;if(hiraishin)r.push(hiraishin);
	 if(o.on.surprised)return r;
	 const speed=t.speed||1,requiredReaction=Math.max(t.escapeMinReaction||0,rastro?2:0,speed+(CH[f.key].improvisoPuro&&t.surprise?1:0)+lastStandReact(f)),canReact=reactionOf(o)+fieldReflex(o,a)>=requiredReaction;
	 if(t.hiraishinStep){if(perceived&&reactionOf(o)>=4&&velOf(o)>=4)r.push({n:'Perceber o teleporte — Reação 4 + Velocidade 4',kind:'hiraishin-step-escape',desc:'O Segundo Passo pode ser interrompido se o alvo cumprir os dois requisitos.'});return r}
	 if(o.immobilizedThisTurn){if(!perceived)return r;return Object.assign([...r,...defenseOpts(o,f,a,t).filter(x=>x.tech&&(x.tech.instant||x.tech.noSeals))],{kawBlocked:r.kawBlocked})}
	 if(t.specificGenjutsuEscapes){
	  if(!rastro||rastroReady){
	   if(o.eyesClosed||o.eyesLost>=2||o.on.eyesClosed||o.on.blind||o.on.byakuganKai||o.on.twoRinnegan||o.rinneganEyes>=2||o.on.beastTelepathy)r.push({n:'Evitar pelas condições de escape da ficha',kind:'genjutsu-escape'});
	   if(o.on.shar&&CH[o.key].T.some(x=>x.id=='kai')&&o.cur.ck>t.ck+1)r.push({n:'Sharingan: Genjutsu no Kai',kind:'genjutsu-kai',cost:t.ck+1,desc:`O Kai precisa superar ${fmt(t.ck)} CK de poder do Genjutsu.`});
	   if(o.on.byakugan&&CH[o.key].T.some(x=>x.id=='byakuganKai')&&o.cur.ck>t.ck+1)r.push({n:'Byakugan no Kai',kind:'genjutsu-kai',cost:t.ck+1,desc:`O Kai precisa superar ${fmt(t.ck)} CK de poder do Genjutsu.`});
	  }
	  return r;
	 }
	 if(!perceived)return r;
	 if(t.genjutsu){const rank={C:1,B:2,A:3};if((!rastro||rastroReady)&&!t.izanami&&rank[t.rk]!==undefined&&CH[o.key].T.some(q=>q.genjutsuKai)&&o.cur.ck>=t.ck)r.push({n:'Kai (Genjutsu - Cancelar)',kind:'genjutsu-kai-exact',cost:t.ck,desc:`Cancela Genjutsu até Rank A; custa exatamente ${fmt(t.ck)} CK.`});if(rastro&&escapePrerequisitesMet&&canReact)for(const e of escList(f,t))if(/^v[1-7]$/.test(e)&&rastroEscapeReady(f,o,t,e))r.push({n:'Velocidade '+e.slice(1),cost:0,kind:'escape'});if(t.izanami||t.susanooDefense)r.push(...defenseOpts(o,f,a,t));return r}
		 if(t.commonKaiEscape&&CH[o.key].T.some(q=>q.genjutsuKai)&&o.cur.ck>=t.ck&&(!rastro||rastroReady))r.push({n:'Kai comum — evitar Paralisia dos Pregos',kind:'common-kai-escape',cost:t.ck,desc:`Custa ${fmt(t.ck)} CK e evita o ataque dos Pregos.`});
	 if(t.markHiraishinOnHit&&canSense(o,2)&&reactionOf(o)>=2&&rastroReady)r.push({n:'Sensorial nível 2 + Reação 2 — perceber o selo',kind:'hiraishin-sense-escape',desc:'Percebe a tentativa de marcação e evita o ataque antes de o selo ser aplicado.'});
	for(const e of escList(f,t)){
	  if(e=='ev'){const evAg=CH[o.key].passosLeves?0:agc;if(escapePrerequisitesMet&&canReact&&o.cur.ag>evAg&&rastroEscapeReady(f,o,t,e))r.push({n:'Evasiva',cost:0,ag:evAg,kind:'escape'})}
	  else if(e=='cint'){if(escapePrerequisitesMet&&canReact&&t.tg<=15&&o.cur.ck>cost&&rastroEscapeReady(f,o,t,e))r.push({n:'Cintilação',cost,kind:'escape'})}
	  else if(e=='kaw'){if(escapePrerequisitesMet&&canReact&&(t.tg>=10||t.allowCloseKawarimi)&&(o.use.kaw||0)<5&&o.cur.ck>500&&rastroEscapeReady(f,o,t,e)){if(blocksKawarimi(f,o,t))r.kawBlocked=true;else r.push({n:'Kawarimi',cost:500,kind:'escape',kaw:1,desc:'Substituição corporal; até 5 usos por combate.'})}}
	  else if(/^v[1-7]$/.test(e)){const need=+e.slice(1)-(CH[o.key].corpoCintilante?1:0);if(escapePrerequisitesMet&&canReact&&velOf(o)>=need&&(!t.requiresSensorForEscape||canSense(o,t.escapeSensorLevel||1))&&rastroEscapeReady(f,o,t,e))r.push({n:'Velocidade '+e.slice(1),cost:0,kind:'escape'})}
	  else if(e=='air'&&o.position=='air'&&(!rastro||escapePrerequisitesMet&&canReact&&rastroEscapeReady(f,o,t,e)))r.push({n:'Voo já ativo',cost:0,kind:'air-escape',desc:'Só funciona contra técnicas que listam explicitamente o voo como escape.'})
	}
	 if(t.tg>=10&&(o.use.kaw||0)<5&&o.cur.ck>500&&canReact&&escapePrerequisitesMet&&rastroEscapeReady(f,o,t,'kaw')&&!r.some(x=>x.n=='Kawarimi')){if(blocksKawarimi(f,o,t))r.kawBlocked=true;else r.push({n:'Kawarimi',cost:500,kind:'escape',kaw:1,desc:'Substituição corporal; até 5 usos por combate.'})}
 if(!t.genjutsu&&canReact&&o.on.kunai&&t.weapon&&t.ranged&&o.cur.ag>500)r.push({n:'Bloqueio da Kunai',cost:0,ag:500,kind:'block',desc:'Bloqueia apenas armamentos comuns arremessados, como Kunai e Shuriken.'});
 if(!t.genjutsu||t.susanooDefense)r.push(...defenseOpts(o,f,a,t));
 if(t.armament&&o.on.mantoZero&&canReact){const roar=CH[o.key].T.find(q=>q.id=='megaRoar');if(roar&&o.cur.ck>roar.ck&&(o.cd[roar.id]||0)<=0)r.push({n:'Mega Rugido — defesa frontal',kind:'mega-roar-block',tech:roar,cost:roar.ck,desc:'O Manto de Zero Caudas bloqueia projéteis de armamento; custa CK 5.000 e inicia 1 turno de recarga.'})}return r}

function defenseOpts(o,f,at,t){const r=[],list=[...CH[o.key].T,...(o.copiedTechniques||[])],speed=t.speed||1,requiredReaction=speed+(CH[f.key].improvisoPuro&&t.surprise?1:0)+lastStandReact(f),canReact=reactionOf(o)+fieldReflex(o,at)>=requiredReaction,threat=estimateDamage(o,at,t)>0;
		 for(const q of list){const active=Object.keys(o.on).filter(k=>MOD[k]&&CH[o.key].T.some(x=>x.id==k&&x.grp));
		  if(q.redirectsAttacks&&(t.genjutsu||t.fieldWide||t.maxTargets===Infinity||t.frontal===false))continue;
  if(q.t=='mode'&&q.grp){if(o.on[q.id]||active.some(k=>(MOD[k].power||0)>=(MOD[q.id].power||0)))continue}
  else if(why(o,f,q))continue;
  if(reactionOf(o)+fieldReflex(o,at)<requiredReaction)continue;
	  if(q.t=='guard'){if(q.persistentDefense){if(o.on[q.id])continue;if(q.defenseLayer=='external'){const p=adjustedPowers(at,t,q);if(threat&&p.attack<=p.defense)r.push({n:'Ativar '+q.n,cost:0,kind:'guard',tech:q})}else if(!t.directHp&&!t.piercesBodyArmor&&at>defOf(o)&&defOf(o)+q.guardDef>=at)r.push({n:'Ativar '+q.n,cost:0,kind:'guard',tech:q});continue}
	  if(q.defenseLayer=='external'){const p=adjustedPowers(at,t,q);if(threat&&p.attack<=p.defense)r.push({n:'Defender com '+q.n,cost:0,kind:'guard',tech:q});continue}
   if(!t.directHp&&!t.piercesBodyArmor&&at>defOf(o)&&defOf(o)+q.guardDef>=at&&!why(o,f,q))r.push({n:'Defender com '+q.n,cost:0,kind:'guard',tech:q});continue}
  if(q.t=='sus'){const d=SUS[q.s].d;if((t.susanooDefense&&q.s>=4)||(threat&&d>=at))r.push({n:'Defender com '+q.n,cost:0,kind:'defense',tech:q,againstIzanami:!!(t.izanami&&q.s>=4)})}
  const b=MOD[q.id]?.b;if(q.t=='mode'&&o.key=='naruto'&&b?.def&&threat){const nd=o.mx.def+b.def,nh=o.cur.hp+(b.hp||0);if((!t.directHp&&nd>=at)||nh>at)r.push({n:'Ativar '+q.n+' para defender',cost:0,kind:'defense',tech:q})}
  if(q.id=='yata'&&threat&&t.frontal!==false)r.push({n:'Ativar Espelho de Yata',kind:'yata-activate',tech:q,cost:cst(o,q,'ck')+cst(o,q,'ag'),desc:'Ativação e empunhadura custam CK 20.000 + AG 20.000; anula o golpe frontal.'});
 }
 if(canReact&&o.on.yata&&t.frontal!==false)r.push({n:'Bloquear com Espelho de Yata',kind:'yata',desc:'Anula ataques frontais enquanto o escudo está ativo.'});return r}
export function attack(f,o,t){
  // Senjutsu também soma alvos a técnicas que não são de alvo único.
  const n=t.maxTargets||1;
  if(f.senjAtk&&n>1)t={...t,maxTargets:n+(n<=15?5:n<=30?10:n<=50?15:20)};
  // Quatro Sóis: desviam ataques em massa contra a dupla que sustenta a barreira.
  if((t.maxTargets||1)>1&&S.G.duo?.units.some(u=>u.duoTeam===o.duoTeam&&u.on.quatroSois)){f.cur.ck-=t.ck?cst(f,t,'ck'):0;f.atk=1;log(0,`Os Quatro Sóis desviam ${t.n} para o alto.`);S.render();S.schedule(()=>{if(!chk())S.endTurn()},700);return}
  // Influência da Kurama: reforça a próxima técnica de chakra puro.
  if(f.infused&&t.id==='chakraArm'){f.senjAtk=(f.senjAtk||0)+250000;f.infused=0}
  // Kata do Sapo: golpes curtos alcançam alvos em altura baixa.
  if(f.on?.kataSapo&&t.range==='short')t={...t,lunge:true};
  // Clone de isca intercepta um ataque de alvo único.
  if(o.decoys>0&&(t.maxTargets||1)===1){o.decoys--;f.cur.ck-=t.ck?cst(f,t,'ck'):0;f.cur.ag-=t.ag?cst(f,t,'ag'):0;f.atk=1;log(0,`O clone de ${o.n} intercepta ${t.n}.`);f.senjAtk=0;S.render();S.schedule(()=>{if(!chk())S.endTurn()},700);return}
  resolveHit(f,o,t);f.senjAtk=0;
  // Casa Caiu: o sapo cai e é desinvocado (1 turno de recarga).
  if(t.id==='casaCaiu'){const u=activeSummonsOf(S.G,f).find(x=>x.key===t.requiresSummon);if(u)dismissSummonWithCooldown(S.G,f,u,1)}if(f.on)delete f.on.crowLocate}
function resolveHit(f,o,t){const G=S.G;if(t.fromCrowSummon&&isFlying(positionOf(G,o))&&!isFlying(positionOf(G,f.isSummon?f.owner:f))){log(0,`${o.n} está voando e não pode ser alcançado pelo Corvo de Itachi.`);return}if(t.nailsParalysis&&(o.nailsImmunityTurns||0)>0){log(0,`${o.n} está imune à Paralisia dos Pregos; ${t.n} não causa dano nem consome recursos.`);return}const completesHiraishinStep=!!(f.hiraishinFollowup&&t.t=='atk'&&!t.hiraishinStep);if(completesHiraishinStep){f.hiraishinFollowup=false;log(0,`${f.n} conclui o Segundo Passo com ${t.n}.`)}rememberObservedElementalTechnique(f,o,t,cst(f,t,'ck'));G.lastTech=t;G.lastFrom=f;markVisualEvent(G,t.genjutsu?'genjutsu':'attack',f,o,t);for(const k of['ck','ag','hp'])if(t[k])f.cur[k]-=cst(f,t,k);
 if(t.consumeHiraishinKunaiOnUse){f.hiraishinPocket=Math.max(0,(f.hiraishinPocket||0)-1);log(0,`${f.n} consome 1 Kunai Hiraishin; ${f.hiraishinPocket} restam no bolso.`)}
 if(t.followupId){f.cd[t.followupId]=Math.max(f.cd[t.followupId]||0,cooldownOf(CH[f.key].T.find(q=>q.id==t.followupId)||{})+1);if(t.consumeClone&&f.cloneCount){f.cloneCount--;log(0,`${f.n} consome 1 Clone das Sombras como executor.`)}}
	 const supplementary=!!(t.genjutsu||t.supplementary);if(t.genjutsu)f.genjutsuUsed=1;else if(!supplementary||t.sealFourSymbolsStart)f.atk=1;
	 f.use[t.id]=(f.use[t.id]||0)+1;const cd=cooldownOf(t);if(cd)f.cd[t.id]=cd+1;
	 if(t.id=='kunaiThrow')delete f.on.kunai;
	 const consumedSide=t.eyeSide||(t.consumesEye==='nextAvailable'?(f.eyes.left?'left':f.eyes.right?'right':null):null);if(t.consumesEye&&consumedSide&&loseEye(f,consumedSide,!!(t.mangPower||t.mg)))log(0,`${f.n} perde os poderes do olho ${consumedSide} durante o restante desta luta.`);
	 log(0,`${f.n} usa ${t.n}!${t.chatDesc||t.desc?' — '+(t.chatDesc||t.desc):''}`);
 if(t.mandatoryTerrainDestruction&&G.arena){const r=destroyTerrain(G,{by:G.P.indexOf(f),technique:t.id,depth:t.terrainDestructionDepth||'sub1'});if(r.ok)log(0,`${t.n} destrói o solo da arena${r.restarted?' de novo; a recuperação recomeça':''}.${r.expelled.length?` Expulsos do subsolo: ${r.expelled.map(target=>target.n).join(', ')}.`:''} O terreno se recupera após ${RECOVERY_CYCLES} ciclos completos.`)}
 if(t.clearsHiraishinTerrain)clearHiraishinTerrain();
 const end=()=>{S.render();if(supplementary){if(!f.h)S.schedule(()=>{if(!chk()&&S.continueTurn)S.continueTurn()},700);return}S.schedule(()=>{if(!chk())S.endTurn()},700)};
 if(t.t=='disc'){const d=1+Math.floor(Math.random()*8);log(0,`Discurso: rolou ${d} (precisa ≤6).`);if(d<=6){G.over=1;G.winnerSlot=G.P.indexOf(f);G.msg=`${f.n} convenceu ${o.n} e vence por W.O.!`;log(1,G.msg);recordAdaptiveMatch(G,S.SEL);S.render();return}return end()}
	 const at=attackPowerAgainst(f,o,t),opts=escOpts(f,o,t);let clonesResolved=false;
	 if(opts.kawBlocked)log(0,`${f.n} bloqueia o Kawarimi de ${o.n} com ${f.on.hearing?'o Sensoriamento Auditivo':f.on.mang?'o Mangekyou Sharingan':'o Sharingan'}.`);
 if(!t.genjutsu&&(t.maxTargets||1)>1&&o.cloneCount){const intercepted=Math.min(o.cloneCount,t.maxTargets);o.cloneCount-=intercepted;clonesResolved=true;log(0,`${o.n}: ${intercepted} Clone${intercepted>1?'s':''} das Sombras recebem alvos próprios da técnica e desaparecem. Restam ${o.cloneCount}.`);markVisualEvent(G,'clone-break',f,o,t);if(intercepted>=t.maxTargets){log(0,`${t.n} atingiu somente clones.`);return end()}}
 if(t.genjutsu&&t.maxTargets&&o.cloneCount){const intercepted=Math.min(o.cloneCount,t.maxTargets);o.cloneCount-=intercepted;clonesResolved=true;log(0,`${o.n}: ${intercepted} Clone${intercepted>1?'s':''} das Sombras ${intercepted>1?'recebem':'recebe'} o Genjutsu e desaparecem. Restam ${o.cloneCount}.`);markVisualEvent(G,'clone-break',f,o,t);if(intercepted>=t.maxTargets){log(0,`${t.n} foi interceptada pelos clones.`);return end()}}
 if(t.susanooDefense&&o.sus>=4){log(0,`${o.n} já está protegido pelo Susanoo Corpo Completo; Izanami não o atinge.`);markVisualEvent(G,'blocked',f,o,t);return end()}
	 const hit=(defender,choice)=>{
	  const protectedAtImpact=hitKillProtected(defender);
  const targets=Math.max(1,t.maxTargets||1),clones=clonesResolved?0:Math.min(defender.cloneCount,targets);
	  if(clones){defender.cloneCount-=clones;log(0,`${defender.n}: ${clones} Clone${clones>1?'s':''} das Sombras ${clones>1?'recebem':'recebe'} o efeito e desaparecem. Restam ${defender.cloneCount}.`)}
	  if(clones>=targets){log(0,`${t.n} foi interceptada pelos clones.`);return}
	  if(CH[defender.key].crowSub&&!defender.use.crowSub&&t.t=='atk'&&!t.genjutsu&&targets===1&&(t.tg||1)<=5){defender.use.crowSub=1;log(0,`Dispersão em Corvos: ${defender.n} se desfaz em corvos e evita ${t.n} (uma vez por luta).`);markVisualEvent(G,'evade',defender,f,t);return}
	  if(t.hiraishinStep){f.hiraishinFollowup=true;f.hiraishinRangeAdvantage=true;f.position=defender.position;log(0,`${f.n} surge junto a ${defender.n}; escolha um ataque para concluir o Segundo Passo neste turno.`);markVisualEvent(G,'impact',f,defender,t);return}
	  if(t.hiraishinSeal){if(applyHiraishinMark(f,defender))markVisualEvent(G,'impact',f,defender,t);return}
	  if(t.sealFourSymbolsStart){f.sealFourSymbolsFollowup=true;log(0,`${f.n} toca ${defender.n} e ativa o Selo de Quatro Símbolos; use o Card Recipiente agora neste mesmo turno.`);markVisualEvent(G,'impact',f,defender,t);return}
	  if(t.sealFourSymbolsFinish){f.sealFourSymbolsFollowup=false;defender.cur.hp=0;log(0,`${defender.n} é selado no recipiente pelo Selo de Quatro Símbolos e derrotado${CH[defender.key].reanimado?' apesar do Edo Tensei':''}.`);markVisualEvent(G,'impact',f,defender,t);return}
	  const attackElements=elementsOf(t),immune=elementalImmunities(defender,t);if(isCompletelyImmune(attackElements,immune)){log(0,`${defender.n} é imune a todas as naturezas elementais de ${t.n}; nenhum componente causa dano.`);markVisualEvent(G,'blocked',f,defender,t);return}
  if(t.blindTurns){defender.on.blinded=t.blindTurns;log(0,`${defender.n} tem a visão/sensoriamento prejudicado por ${t.blindTurns} turnos.`);markVisualEvent(G,'impact',f,defender,t);return}
  if(t.distraction){defender.on.distracted=2;defender.on.surprised=2;log(0,`${defender.n} é distraído e fica vulnerável durante a oportunidade seguinte.`);markVisualEvent(G,'impact',f,defender,t);return}
  if(t.genjutsu){if(!t.specificGenjutsuEscapes&&!t.noDojutsuEscape&&((t.visual&&defender.on.hearing)||defender.on.shar||defender.on.mang||defender.on.rinnegan)){log(0,`${defender.n} evita o Genjutsu com seu sensor ou Doujutsu.`);markVisualEvent(G,'evade',defender,f,t);return}
   if(CH[f.key].genjutsuFlow)genFlow(f);if(t.izanami){defender.izanamiTrapped=true;defender.izanamiLosses=0;log(0,`${defender.n} é preso no loop do Izanami. O loop não causa dano nem o protege; no início de cada turno, rola d8 para tentar se libertar.`);markVisualEvent(G,'genjutsu-impact',f,defender,t);return}
   if(t.controlledTurns){defender.controlled=t.controlledTurns;defender.controlDamage=t.controlDamage||0;defender.mentalControlTurns=Math.max(defender.mentalControlTurns||0,t.controlledTurns);log(0,`${defender.n} é incapacitado por ${t.controlledTurns} turnos${defender.controlDamage?' e sofrerá '+fmt(defender.controlDamage)+' de dano por turno':''}.`)}
   else{const duration=t.vulnerableTurns||2;defender.on.surprised=duration+(t.vulnerableTurns?1:0);log(0,`${defender.n} é pego pelo Genjutsu e fica vulnerável a dano direto no HP por ${duration} ${duration==1?'turno':'rodadas'}.`)}markVisualEvent(G,'genjutsu-impact',f,defender,t);return}
  let power=at;const usable=nonImmuneElements(attackElements,immune),reactive=choice?.kind=='guard'&&!choice.tech.persistentDefense?choice.tech:null;
  if(reactive?.defenseLayer=='external'){const p=adjustedPowers(power,{...t,elements:usable},reactive);power=p.attack;if(power<=p.defense){log(0,`${reactive.n} bloqueia o golpe; ATK elemental efetivo ${fmt(power)} não supera a DEF ${fmt(p.defense)}.`);return}log(0,`${reactive.n} é superada pelo ataque; a técnica prossegue.`)}
  const shield=activeExternalShield(defender);if(shield&&!t.ignoreExternal){const p=adjustedPowers(power,{...t,elements:usable},shield);power=p.attack;if(power<=p.defense){log(0,`${shield.n} bloqueia o golpe; ATK efetivo ${fmt(power)} não supera a DEF ${fmt(p.defense)}.`);return}delete defender.on[shield.id];log(0,`${shield.n} é destruída: recebeu potência ${fmt(power)}, superior à sua DEF ${fmt(p.defense)}.`)}
	  const armor=techniquesFor(defender).find(q=>q.persistentDefense&&q.defenseLayer=='body'&&defender.on[q.id]);if(armor&&(t.piercesBodyArmor||(t.armament&&armor.breakOnArmament))){delete defender.on[armor.id];log(0,`${armor.n} é burlado/quebrado por ${t.n}.`)}else if(armor&&power>armor.guardDef){delete defender.on[armor.id];log(0,`${armor.n} é destruído: ATK ${fmt(power)} supera sua DEF ${fmt(armor.guardDef)}.`)}
  const seenMult=analytic(defender,t),external=!!defender.sus,bodyGuard=choice?.kind=='guard'&&choice.tech.defenseLayer!='external'?choice.tech.guardDef:0,d=defOf(defender)+bodyGuard,bypass=(t.directHp&&(t.ignoreExternal||!external))||(!external&&defender.on.surprised),surpriseMult=!!(t.surprise&&CH[defender.key].surpriseVulnerability)?1.25:1;let hitLanded=false,damageDealt=0,visualDamage=0;
	  if(t.hitKill&&!protectedAtImpact){damageDealt=Math.max(0,defender.cur.hp);defender.cur.hp=0;hitLanded=true;visualDamage=damageDealt;log(0,`${defender.n} é derrotado pelo hit kill do ${t.n}; nenhuma defesa corporal estava ativa.`)}
	  else if(bypass){damageDealt=Math.round(power*surpriseMult*seenMult);defender.cur.hp-=damageDealt;hitLanded=true;visualDamage=damageDealt;log(0,`${defender.n} sofre ${fmt(damageDealt)} de dano direto no HP${t.directHp?' (ignora DEF corporal)':' (vulnerável pelo Genjutsu)'}${surpriseMult>1?' — Irmão do Gênio: +25% após defesa':''}.`)}
  else if(t.passDef&&!external){damageDealt=Math.round(power*surpriseMult*seenMult);defender.cur.hp-=damageDealt;hitLanded=true;visualDamage=damageDealt;log(0,`${defender.n} sofre ${fmt(damageDealt)} de dano; a técnica passa pela DEF corporal.`)}
  else if(power>d){damageDealt=Math.round(power*surpriseMult*seenMult);defender.cur.hp-=damageDealt;hitLanded=true;visualDamage=damageDealt;log(0,`${defender.n} sofre ${fmt(damageDealt)} de dano (ATK ${fmt(power)} > DEF ${fmt(d)})${surpriseMult>1?' — Irmão do Gênio: +25% após defesa':''}.`)}
  else log(0,`Sem dano: ATK ${fmt(power)} não supera DEF ${fmt(d)}.`);
  if(hitLanded&&CH[f.key].prideOfProdigy&&f.prideTriggeredTurn!==f.turns){f.prideTriggeredTurn=f.turns;if(Math.random()<.2){const bonus=Math.floor(damageDealt*.25);defender.cur.hp-=bonus;visualDamage+=bonus;log(0,`Orgulho do Prodígio: Sasuke converte seu acerto em ${fmt(bonus)} de dano adicional ao HP (25% do dano mitigado).`)}}
	  if(hitLanded&&t.markHiraishinOnHit&&applyHiraishinMark(f,defender,true))markVisualEvent(G,'impact',f,defender,t);
  if(t.paralyze&&(hitLanded||!at)&&defender.cur.hp>0){defender.controlled=Math.max(defender.controlled||0,t.paralyze);defender.controlDamage=0}
  if(t.controlledTurns&&(hitLanded||!at)&&defender.cur.hp>0){defender.controlled=Math.max(defender.controlled,t.controlledTurns);if(t.mentalControl)defender.mentalControlTurns=Math.max(defender.mentalControlTurns||0,t.controlledTurns);defender.immobilizedThisTurn=true;defender.controlDamage=t.controlDamage||0;if(t.nailsParalysis){defender.nailsImmunityTurns=Math.max(defender.nailsImmunityTurns||0,t.paralysisImmunityTurns||0);log(0,`${defender.n} fica imobilizado por ${t.controlledTurns} turno e imune à técnica Paralisia dos Pregos por ${defender.nailsImmunityTurns} turnos.`)}else log(0,`${defender.n} fica incapacitado por ${t.controlledTurns} turnos; só poderá usar técnicas instantâneas ou sem selos se a ficha permitir.`)}markVisualEvent(G,hitLanded?'damage':'blocked',f,defender,t,visualDamage);
 };
 const res=c=>{G.pend=null;let avoided=false;
  if(c&&c.kind=='common-kai-escape'){o.cur.ck-=c.cost;avoided=true;log(0,`${o.n} escapa com Kai comum, gastando ${fmt(c.cost)} CK para evitar ${t.n}.`)}
	  else if(c&&(c.kind=='genjutsu-kai'||c.kind=='genjutsu-kai-exact')){o.cur.ck-=c.cost;avoided=true;log(0,`${o.n} escapa com ${c.n}, gastando ${fmt(c.cost)} CK para cancelar o Genjutsu.`)}
	  else if(c&&c.kind=='casa-secreta'){avoided=true;o.cur.ck-=c.cost;useHouse(o);log(0,`${o.n} escapa para a Casa Secreta.`)}
    if(c&&c.kind=='genjutsu-escape'){avoided=true;log(0,`${o.n} evita o Genjutsu pelas condições de escape da ficha.`)}
	  else if(c&&c.kind=='hiraishin-step-escape'){avoided=true;log(0,`${o.n} percebe o teleporte e interrompe o Segundo Passo com Reação 4 + Velocidade 4.`)}
	  else if(c&&c.kind=='hiraishin-sense-escape'){avoided=true;log(0,`${o.n} percebe o corte e evita o Selo Hiraishin com sensorial nível 2 + Reação 2.`)}
  else if(c&&c.kind=='air-escape'){avoided=true;log(0,`${o.n} escapa de ${t.n} com voo já ativo.`)}
  else if(c&&c.kind=='hiraishin'){o.cur.ck-=c.cost;o.hiraishinTerrain--;o.hiraishinPocket=(o.hiraishinPocket||0)+1;o.hiraishinUses=(o.hiraishinUses||0)+1;avoided=true;log(0,`${o.n} escapa instantaneamente com Hiraishin; CK −${fmt(c.cost)}, kunai de volta ao bolso (${o.hiraishinUses}/6 usos; ${o.hiraishinTerrain} no campo).`)}
  else if(c&&c.kind=='escape'){o.cur.ck-=c.cost;o.cur.ag-=c.ag||0;if(c.kaw)o.use.kaw=(o.use.kaw||0)+1;log(0,`${o.n} escapa com ${c.n}${c.kaw?' ('+o.use.kaw+'/5 usos)':''}.`)}
  else if(c&&c.kind=='block'){o.cur.ag-=c.ag;log(0,`${o.n} bloqueia o armamento com a Kunai. Agilidade −${c.ag}.`)}
  else if(c&&c.kind=='mega-roar-block'){o.cur.ck-=c.cost;o.use[c.tech.id]=(o.use[c.tech.id]||0)+1;o.cd[c.tech.id]=cooldownOf(c.tech)+1;log(0,`${o.n} bloqueia o projétil com Mega Rugido; CK −${fmt(c.cost)}.`)}
  else if(c&&c.kind=='yata')log(0,`${o.n} anula o ataque frontal com o Espelho de Yata.`);
  else if(c&&c.kind=='yata-activate'){act(o,c.tech,f);log(0,`${o.n} ativa o Espelho de Yata e anula o golpe frontal.`)}
  else if(!avoided){if(c&&(c.kind=='defense'||c.kind=='guard')){if(c.kind=='defense'){if(c.tech.grp){const previous=Object.keys(o.on).find(k=>MOD[k]&&CH[o.key].T.some(x=>x.id==k&&x.grp));if(previous)off(o,previous)}act(o,c.tech,f);if(t.izanami&&c.tech.t=='sus'&&c.tech.s>=4){avoided=true;log(0,`${o.n} ergue o Susanoo Corpo Completo e bloqueia Izanami.`)}else log(0,`${o.n} reage ativando uma defesa.`)}else act(o,c.tech,f)}if(!avoided)hit(o,c)}
  if(avoided)markVisualEvent(G,'evade',o,f,t);else if(c&&['block','yata','yata-activate','mega-roar-block'].includes(c.kind))markVisualEvent(G,'blocked',f,o,t);end()};
 if(!opts.length)return res(null);
 if(o.h){G.pend={opts,cb:res,at,t};S.render()}else res(aiEsc(o,opts,at,t))}

export function aiEsc(o,opts,at,t={}){
 const level=aiLevelFor(o),profile=aiProfileFor(o);
 const succeeds=choice=>Math.random()<=level.escapeQuality*(choice?.kind=='hiraishin'?1:level.reactionQuality);
 const loopDefense=opts.find(x=>x.againstIzanami);if(loopDefense)return succeeds()?loopDefense:null;
 const genjutsu=opts.filter(x=>x.kind=='genjutsu-escape'||x.kind=='genjutsu-kai'||x.kind=='genjutsu-kai-exact'||x.kind=='common-kai-escape');
 if(genjutsu.length){const choice=genjutsu.slice().sort((a,b)=>(a.cost||0)-(b.cost||0))[0];return succeeds(choice)?choice:null}
	 const dmg=t.hiraishinStep?o.mx.hp:estimateDamage(o,at,t);if(!dmg&&!t.genjutsu&&!t.controlledTurns&&!t.vulnerableTurns&&!t.izanami&&!t.distraction)return null;
 const resourcesLow=o.cur.ck<o.mx.ck*.25||o.cur.ag<o.mx.ag*.25;
 if(dmg<o.mx.hp*.03&&resourcesLow&&(profile.sensibilidadeARecursos||0)>0.75&&opts.every(x=>(x.cost||0)>0))return null;
	 const choices=opts.filter(x=>['escape','air-escape','hiraishin','hiraishin-step-escape','hiraishin-sense-escape','defense','guard','block','yata-activate','yata','mega-roar-block'].includes(x.kind));
 const costOf=x=>(x.cost||x.tech?.ck||0)/Math.max(1,o.cur.ck)+(x.ag||x.tech?.ag||0)/Math.max(1,o.cur.ag)+(x.tech?.hp||0)/Math.max(1,o.cur.hp);
 choices.sort((a,b)=>costOf(a)-costOf(b));
 const choice=choices[0]||null;return choice&&succeeds(choice)?choice:null
}

// Destruição opcional: usa custos, limite e recarga da técnica sem atingir o oponente
// nem consumir a ação de ataque do turno.
export function destroyTerrainByTechnique(f,o,t){
  const G=S.G;
  if(!G||G.over||!G.arena||!canChooseTerrainDestruction(G,f,t)||why(f,o,t,{ignorePositionReach:true}))return false;
  for(const k of['ck','ag','hp'])if(t[k])f.cur[k]-=cst(f,t,k);
  f.use[t.id]=(f.use[t.id]||0)+1;
  const cd=cooldownOf(t);if(cd)f.cd[t.id]=cd+1;
  const r=destroyTerrain(G,{by:G.P.indexOf(f),technique:t.id,depth:t.terrainDestructionDepth||'sub1'});
  if(!r.ok)return false;
  log(0,`${f.n} usa ${t.n} contra o terreno: o solo da arena é destruído${r.restarted?' de novo; a recuperação recomeça':''} e ${o.n} não é atingido.${r.expelled.length?` Expulsos do subsolo: ${r.expelled.map(target=>target.n).join(', ')}.`:''} O terreno se recupera após ${RECOVERY_CYCLES} ciclos completos.`);
  if(!chk())S.render();
  return true;
}

export function summonTurnAction(unit,target,{fromCrowSummon=false}={}){
  const G=S.G,owner=unit.owner;
  G.lastTech=null;G.lastFrom=unit;
  if(SUMMONS[unit.key]?.kit)return summonKitAction(unit,target);
  if(fromCrowSummon&&isFlying(positionOf(G,target))&&!isFlying(positionOf(G,owner))){
    log(0,`${target.n} está voando e não pode ser alcançado pelo Corvo de Itachi.`);
    return false;
  }
  const cost=1000;
  if(unit.cur.ck<=cost){
    log(0,`${unit.n} não tem CK suficiente para agir.`);
    return false;
  }
  unit.cur.ck-=cost;
  const power=unit.mx.atk||0,damage=power>defOf(target)?power:0;
  if(damage)target.cur.hp-=damage;
  log(0,`${unit.n} ataca ${target.n} com ATK ${fmt(power)}${damage?` e causa ${fmt(damage)} de dano`:' sem superar a DEF'}; CK −${fmt(cost)}.`);
  return true;
}

// Ataque contra invocação: mesmo fluxo de um ataque contra lutador.
export function attackSummon(f,unit,t){
  if(!canHitSize(unit,t)){log(0,`${t.n} não tem alvos suficientes para atingir ${unit.n}.`);return false}
  if(why(f,unit,t))return false;
  if(!CH[unit.key])Object.defineProperty(CH,unit.key,{value:{n:unit.n,st:unit.mx,T:[]},enumerable:false,configurable:true});
  attack(f,unit,t);reapSummons(S.G);return true;
}

const elementOf=t=>t.el||t.grp;
function summonReaches(t,target){
  const p=positionOf(S.G,target);
  if(!p)return true;
  if(p.depth&&p.depth!=='ground')return false;
  const h=p.height||'ground';
  if(t.flood&&h!=='ground'&&h!=='low')return false;
  return h==='ground'||(t.range==='medium'&&h!=='max')||t.range==='long';
}
function summonDamage(unit,target,t,shots=1){
  const power=(unit.isSummon?t.atk+oilBonus(target,t):attackPowerAgainst(unit,target,t))*shots;
  return estimateDamage(target,power,t);
}
// Golpe em área na invocação: tamanho, alcance, poder, imunidade e DEF. Não cobra custo de novo.
export function areaHit(f,unit,t){
  if(!canHitSize(unit,t)||!summonReaches(t,unit))return 0;
  const damage=summonDamage(f,unit,t);
  // Segundo inimigo no 2x2: reage por conta própria (evasiva ou defesa).
  if(!unit.isSummon&&summonEscape(f,unit,t,damage))return 0;
  unit.cur.hp-=damage;
  const stun=t.paralyze||t.controlledTurns;if(stun&&unit.cur.hp>0&&(damage||!t.atk))unit.controlled=Math.max(unit.controlled||0,stun);
  log(0,`${t.n} também atinge ${unit.n}${damage?`: ${fmt(damage)} de dano`:', sem dano'}.`);
  reapSummons(S.G);
  return damage;
}
// Turno de uma invocação com kit próprio: usa a melhor técnica que pode pagar.
function summonKitAction(unit,target){
  const G=S.G,owner=unit.owner;
  if(unit.flooded){G.arena.terrain.unusable=false;unit.flooded=false}
  for(const id in unit.cd)if(unit.cd[id]>0)unit.cd[id]--;
  const manual=!!owner.h;
  const usable=SUMMONS[unit.key].kit.filter(t=>!unit.cd[t.id]&&unit.cur.ck>=(t.ck||0)&&unit.cur.ag>=(t.ag||0)&&(!t.ownerCk||manual&&owner.cur.ck>t.ownerCk)&&summonReaches(t,target))
    .map(t=>{const shots=t.shots?Math.min(t.shots,Math.floor(unit.cur.ck/t.ck)):1;return{t,shots,damage:summonDamage(unit,target,t,shots)}});
  if(manual)return openSummonTurn(unit,target,usable,new Set());
  const pick=usable.filter(x=>x.damage>0).sort((a,b)=>Math.min(b.damage,target.cur.hp)-Math.min(a.damage,target.cur.hp)||((a.t.ck||0)+(a.t.ag||0))*a.shots-((b.t.ck||0)+(b.t.ag||0))*b.shots)[0];
  if(!pick){log(0,`${unit.n} não age neste turno.`);return false}
  return performSummon(unit,target,pick);
}
// Turno completo: uma técnica de cada categoria, até o jogador encerrar.
function openSummonTurn(unit,target,usable,used){
  const G=S.G,owner=unit.owner,cat=t=>t.cat||'Ataque';
  const left=usable.filter(x=>!used.has(cat(x.t))&&unit.cur.ck>=(x.t.ck||0)*x.shots&&unit.cur.ag>=(x.t.ag||0)&&(!x.t.ownerCk||owner.cur.ck>x.t.ownerCk));
  const done=()=>{G.pend=null;S.render();G.resume?.()};
  if(!left.length||target.cur.hp<=0){done();return'pending'}
  G.pend={panel:true,opts:[],at:0,t:{n:unit.n},cb:done,title:`Turno de ${unit.n}`,
    info:`HP ${fmt(unit.cur.hp)} · CK ${fmt(unit.cur.ck)} · AG ${fmt(unit.cur.ag)} · alvo: ${target.n}`,
    options:[...left.map(x=>({label:x.t.id==='gbTantou'&&!unit.tanto?'Equipamento/Controle · Equipar Tantō':`${cat(x.t)} · ${x.t.n} · dano ${fmt(x.damage)}`,run:()=>{G.pend=null;used.add(cat(x.t));if(x.t.id==='gbTantou'&&!unit.tanto){unit.tanto=true;log(0,`${unit.n} equipa a Tantō.`)}else performSummon(unit,target,x);if(!chk())openSummonTurn(unit,target,usable,used);S.render()}})),{label:'Encerrar turno da invocação',run:done}]};
  S.render();return'pending';
}
function performSummon(unit,target,{t,shots,damage}){
  const G=S.G,owner=unit.owner;
  unit.cur.ck-=(t.ck||0)*shots;unit.cur.ag-=t.ag||0;
  if(t.ownerCk)owner.cur.ck-=t.ownerCk;
  if(t.cool)unit.cd[t.id]=t.cool+1;
  const oiled=target.oilCovered>0&&t.el==='katon';
  if(target.oilCovered>0)target.oilCovered--;
  G.lastTech=t;G.lastFrom=unit;
  const hit=()=>{
    if(t.oil){target.oilCovered=t.oil;target.controlled=Math.max(target.controlled||0,t.oil)}
    if(t.bind){target.controlled=Math.max(target.controlled||0,t.bind);target.controlDamage=0}
    if(t.flood){if(G.arena&&!G.arena.terrain.unusable){G.arena.terrain.unusable=true;unit.flooded=true}const p=positionOf(G,target);if(p)p.distance='medium'}
    target.cur.hp-=damage;
    log(0,`${unit.n} usa ${t.n}${shots>1?` (${shots} tiros)`:''}${damage?`: ${fmt(damage)} de dano`:''}.`);
  };
  // Dois ou mais tiros exigem Velocidade 5.
  const opts=oiled?[]:escapeOptions(unit,target,shots>1?{...t,esc:['v5']}:t,damage);
  // Defensor humano: painel de reação do próprio jogo.
  if(target.h&&opts.length){
    G.pend={opts,at:damage,t,cb:c=>{G.pend=null;if(c)takeEscape(target,t,c);else hit();S.render();if(!chk())G.resume?.()}};
    S.render();return'pending';
  }
  if(opts.length&&damage>0)takeEscape(target,t,opts[0]);else hit();
  return true;
}
// Escape/defesa contra a invocação, com as mesmas opções de um ataque normal.
function escapeOptions(unit,target,t,damage){
  if(!CH[unit.key])Object.defineProperty(CH,unit.key,{value:{n:unit.n,st:unit.mx,T:[]},enumerable:false,configurable:true});
  return escOpts(unit,target,t).filter(c=>(c.cost||0)<=target.cur.ck&&(c.ag||0)<=target.cur.ag&&(c.kind!=='defense'||(c.tech?.def||0)>=damage)&&!/kai|genjutsu/.test(c.kind));
}
function takeEscape(target,t,c){
  target.cur.ck-=c.cost||0;target.cur.ag-=c.ag||0;if(c.kind==='casa-secreta')useHouse(target);
  log(0,`${target.n}: ${c.n} contra ${t.n}.`);
}
// Segundo alvo de área: usa automaticamente a primeira reação possível.
function summonEscape(unit,target,t,damage){
  const c=damage>0&&escapeOptions(unit,target,t,damage)[0];
  if(!c)return false;
  takeEscape(target,t,c);return true;
}

function useHouse(u){u.use.casaSecreta=(u.use.casaSecreta||0)+1;u.cd.casaSecreta=2}

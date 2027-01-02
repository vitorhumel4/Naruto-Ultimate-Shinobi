import {setupDuo,duoAdvance,duoRoundDone} from './duo.js';
import {canHitSize} from "./units.js";
import {attackSummon,areaHit} from './combat.js';
// Fluxo da luta: início, turnos e IA
import {CH} from '../data/characters.js';
import {AI_LEVELS,aiLevelFor} from '../data/ai-levels.js';
import {S,pick,val,log,opp,cur,mk,defOf,upOf,why,chk,fmt,banEligible,velOf} from './rules.js';
import {act,setMode,upkeep,tick} from './effects.js';
import {attack,attackPowerAgainst,estimateDamage,escOpts,destroyTerrainByTechnique} from './combat.js';
import {assessThreat} from './ai-threat.js';
import {aiProfileFor,techniqueAllowedByThreat} from './ai-techniques.js';
import {beginAdaptiveRun,adaptDuringMatch,recordAdaptiveMatch} from './ai-adaptive.js';
import {isCopyableElementalTechnique} from './sharingan-copy.js';
import {syncFighterPosition} from './movement.js';
import {createArenaState,aiWantsTerrainDestruction} from './arena.js';
import {activeSummonsOf,createBattleSides,dismissSummonWithCooldown} from './units.js';
import {summonTurnAction} from './combat.js';
import {DEFAULT_ARENA_ID} from '../data/arenas.js';

export function remainingDelay(G){return Math.max(0,(G.delay||0)-(Date.now()-(G.scheduledAt||Date.now()))*(G.scheduledSpeed||G.speed||1))}
export function schedule(fn,ms=600){const G=S.G;if(!G)return;clearTimeout(G.timer);G.pendingFn=fn;G.delay=Math.max(0,ms);G.scheduledAt=Date.now();G.scheduledSpeed=G.speed||1;if(G.paused){G.remainingMs=G.delay;G.timer=0;return}G.remainingMs=null;G.timer=setTimeout(()=>{G.timer=0;const next=G.pendingFn;G.pendingFn=null;G.delay=0;if(next&&!G.paused)next()},G.delay/(G.speed||1))}
export function setBattleSpeed(speed){const G=S.G;if(!G)return;const remaining=G.timer&&G.pendingFn&&!G.paused?remainingDelay(G):null;if(G.timer)clearTimeout(G.timer);G.timer=0;G.speed=+speed;if(remaining!==null)schedule(G.pendingFn,remaining)}
S.schedule=schedule;

export function start(){
  const SEL=S.SEL,adaptive=SEL.d===4;
  const adaptiveState=adaptive?beginAdaptiveRun(SEL.adaptiveStart??1,!!SEL.adaptiveStartChanged):null;
  if(adaptive){SEL.adaptiveStart=adaptiveState.level;SEL.adaptiveStartChanged=false}
  const p1=mk(SEL.me,!SEL.cpu,adaptive?1:SEL.d);
  const p2=mk(SEL.ai,0,adaptive?adaptiveState.level:SEL.d);
  p1.aiMode=adaptive?(SEL.cpu?'simulated-player':'human'):(SEL.cpu?'cpu':'human');
  p2.aiMode=adaptive?'adaptive':'cpu';
  const P=[p1,p2];
  const order=CH[P[0].key].alwaysFirst?[0,1]:CH[P[1].key].alwaysFirst?[1,0]:P[0].mx.ag>P[1].mx.ag?[0,1]:P[0].mx.ag<P[1].mx.ag?[1,0]:pick([[0,1],[1,0]]);
  const eligible=target=>CH[target.key].T.filter(banEligible);
  if(CH[P[0].key].banAbility&&SEL.banTechnique&&eligible(P[1]).some(t=>t.id==SEL.banTechnique))P[1].bannedTechniqueId=SEL.banTechnique;
  if(CH[P[1].key].banAbility){const options=eligible(P[0]);const preferred=options.filter(t=>t.t=='atk'&&!t.genjutsu).sort((a,b)=>(val(b.atk,P[0])||0)-(val(a.atk,P[0])||0))[0]||options[0];if(preferred)P[0].bannedTechniqueId=preferred.id}
  S.G={P,order,i:0,round:1,log:[],over:0,pend:null,msg:'',cpuMode:!!SEL.cpu,paused:false,speed:SEL.speed||1,timer:0,pendingFn:null,
    adaptive:adaptive?{playerIndex:0,botIndex:1,lastRound:null}:null,adaptiveRecorded:false,winnerSlot:null,
    arena:createArenaState(SEL.arena||DEFAULT_ARENA_ID,P.length),sides:createBattleSides(P),terrainChoice:'attack'};
  if(SEL.duo){const units=SEL.duo.map((key,i)=>mk(key,i<2&&!SEL.cpu,SEL.d===4?2:SEL.d));units.forEach((u,i)=>u.aiMode=u.h?'human':'cpu');S.G.adaptive=null;setupDuo(S.G,units);
    for(const f of units)if(CH[f.key].banAbility){const options=units.filter(u=>u.duoTeam!==f.duoTeam).flatMap(u=>CH[u.key].T.filter(banEligible).map(t=>({u,t}))).filter(x=>!x.u.bannedTechniqueId);
      const power=x=>x.t.t=='atk'&&!x.t.genjutsu?val(x.t.atk,x.u)||0:0;
      const pickBan=(f.h&&options.find(x=>x.t.id===SEL.banTechnique))||options.sort((a,b)=>power(b)-power(a))[0];
      if(pickBan){pickBan.u.bannedTechniqueId=pickBan.t.id;log(1,`A fraqueza do seu jutsu... Sou eu!: ${f.n} bane ${pickBan.t.n} de ${pickBan.u.n}.`)}}}
  for(const f of SEL.duo?[]:P)if(f.bannedTechniqueId)log(1,`A fraqueza do seu jutsu... Sou eu!: Itachi bane ${CH[f===P[0]?P[1].key:P[0].key].T.find(t=>t.id==f.bannedTechniqueId)?.n||f.bannedTechniqueId} antes da luta.`);
  if(adaptive)log(0,`IA Adaptativa começa no nível ${AI_LEVELS[adaptiveState.level].name}.`);
  if(adaptive&&SEL.cpu)log(0,'P1 usa uma IA fixa em Médio como jogador simulado; a CPU P2 adapta a dificuldade.');
  log(1,`${P[order[0]].n} começa (${CH[P[order[0]].key].alwaysFirst?'Relâmpago Amarelo da Folha':'maior AG ou sorteio'}).`);nextTurn()
}

export function nextTurn(){const G=S.G,owner=G.lastTurnOwner;G.lastTurnOwner=null;for(const unit of G.P)syncFighterPosition(G,unit,CH[unit.key]?.T);if(owner&&!G.over){const summon=activeSummonsOf(G,owner).find(unit=>!unit.edoTensei&&unit.cur.hp>0),target=G.P.find(unit=>unit!==owner);if(summon&&target){G.resume=()=>{G.lastTurnOwner=null;nextTurn()};const acted=summonTurnAction(summon,target,{fromCrowSummon:summon.blocksFlyingTargetUnlessUserFlies});if(acted==='pending'){G.i&=1;S.render();return}if(chk())return}}if(G.duo){duoAdvance(G,tick);if(G.over||chk())return}const f=cur();G.lastTech=null;f.turns++;f.senjDef=0;f.senjTurn=0;f.finta=0;if(f.trapped>0)f.trapped--;if(f.ashina>0)f.ashina--;if(f.reaper&&--f.reaper===0){f.cur.hp=0;log(1,`${f.n} morre pelo Selo do Ceifeiro.`)};f.atk=0;f.genjutsuUsed=0;f.izanamiSkip=false;f.mentalControlThisTurn=(f.mentalControlTurns||0)>0;if(f.mentalControlTurns>0)f.mentalControlTurns--;f.immobilizedThisTurn=f.controlled>0;if(f.immobilizedThisTurn){f.controlled--;if(f.controlDamage){f.cur.hp-=f.controlDamage;log(0,`${f.n} sofre ${fmt(f.controlDamage)} de dano enquanto está incapacitado (${f.controlled} turno(s) restante(s)).`)}else log(0,`${f.n} está imobilizado (${f.controlled} turno(s) restante(s)); só poderá usar técnicas instantâneas ou sem selos que sua ficha permita.`);if(f.controlled<=0)f.controlDamage=0}upkeep(f);{const rg=CH[f.key].regen;if(rg&&f.cur.hp>0&&f.cur.hp<f.mx.hp){const h=Math.min(f.mx.hp-f.cur.hp,Math.round(f.mx.hp*rg));f.cur.hp+=h;log(0,`${f.n} regenera ${fmt(h)} de HP (corpo de Edo Tensei).`)}}if(chk())return;
  if(f.izanamiTrapped){const threshold=Math.min(8,(f.izanamiLosses||0)+1),roll=Math.floor(Math.random()*8)+1;log(0,`Izanami: ${f.n} rola ${roll} no d8; precisa de ≤${threshold} para se libertar.`);if(roll<=threshold){f.izanamiTrapped=false;f.izanamiLosses=0;log(0,`${f.n} se liberta do loop do Izanami e pode agir neste turno.`)}else{f.izanamiLosses=threshold;f.izanamiSkip=true;log(0,`${f.n} permanece preso no loop e perde este turno (${threshold}/7 turnos perdidos).`);S.render();S.schedule(()=>{if(!chk())endTurn()},700);return}}
  S.render();if(!f.h)schedule(()=>aiTurn(f,opp(f)),800)}
export function endTurn(){const G=S.G,ending=cur();for(const side of G.sides||[])for(const unit of [...side.summons])if(unit.defeated||unit.cur.hp<=0)dismissSummonWithCooldown(G,unit.owner,unit);G.lastTurnOwner=ending;if(ending.nailsImmunityTurns>0){ending.nailsImmunityTurns--;if(ending.nailsImmunityTurns===0)log(0,`${ending.n} deixa de estar imune à Paralisia dos Pregos.`)}ending.koto=0;ending.kn=0;ending.izanamiSkip=false;G.i++;if(G.duo?duoRoundDone(G):G.i>1){G.i=0;tick();if(G.over){recordAdaptiveMatch(G,S.SEL);return}const adjustment=adaptDuringMatch(G);if(adjustment?.changed){const bot=G.P[G.adaptive.botIndex];S.SEL.adaptiveStart=bot.diff;S.SEL.adaptiveStartChanged=false;log(0,`IA Adaptativa ajusta para ${AI_LEVELS[bot.diff].name} após avaliar o HP dos dois combatentes.`);S.render()}}if(chk())return;if(!G.duo&&G.i===0&&resolveExhaustionTieBreak())return;nextTurn()}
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
  if(winner){G.over=1;G.winnerSlot=G.P.indexOf(winner);G.msg=`${winner.n} vence por desempate de esgotamento (HP% → CK% → AG%).`;log(1,G.msg)}
  else{G.over=1;G.winnerSlot=null;G.msg='Empate por esgotamento: HP%, CK% e AG% iguais.';log(1,G.msg)}
  recordAdaptiveMatch(G,S.SEL);S.render();return true;
}

function usefulActivation(f,o,q,T){
  if(q.t=='clone'){const threats=CH[o.key].T.some(t=>t.genjutsu||((t.maxTargets||1)>1));return threats&&f.cloneCount<Math.min(2,f.cloneLimit)&&f.cur.ck-(q.ck||500)>f.mx.ck*.35}
  if(q.t=='massacre')return o.cloneCount>0&&o.cloneDef<=5000;
  if(q.hiraishinPrep)return f.hiraishinTerrain<=0&&f.hiraishinPocket>0&&f.hiraishinUses<6&&CH[o.key].T.some(t=>t.t=='atk'&&!t.clearsHiraishinTerrain&&!why(o,f,t)&&(estimateDamage(f,attackPowerAgainst(o,f,t),t)>0||t.genjutsu&&(t.controlledTurns||t.vulnerableTurns||t.izanami)));
  if(q.id=='rastro')return T.some(t=>t.t=='atk'&&t.fis&&!why(f,o,t))&&CH[f.key].rastroUser&&velOf(o)<(CH[o.key].corpoCintilante?3:4);
  if(q.copyTechnique)return !!f.observedElementalTechnique&&f.copyUsedTurn!==f.turns;
  if(q.id=='shar'&&f.key=='sasuke-waves'&&CH[o.key].T.some(isCopyableElementalTechnique))return true;
  if(q.ocular||q.id=='shar')return T.some(t=>t.genjutsu&&!why({...f,on:{...f.on,[q.id]:99}},o,t));
  const fake={...f,mx:{...f.mx},cur:{...f.cur},on:{...f.on},cd:{...f.cd},use:{...f.use}};
  if(q.t=='mode')setMode(fake,q.id,1);else if(q.t=='sus')fake.sus=q.s;else if(q.t=='equip')fake.on[q.equipFlag||'kunai']=99;else if(q.t=='flag')fake.on[q.id]=99;else return false;
  return T.some(t=>t.t=='atk'&&!t.genjutsu&&!t.controlledTurns&&(!why(fake,o,t))&&(why(f,o,t)||estimateDamage(o,attackPowerAgainst(f,o,t),t)<=0&&estimateDamage(o,attackPowerAgainst(fake,o,t),t)>0));
}

function activationScore(f,opponent,technique,level){
  const profile=aiProfileFor(f),pref=profile.preferencias||{},bias=profile.tecnicaBias||{};
  let score=Number(technique.s)||0;
  if(technique.t=='clone')score*=(0.8+0.4*(pref.clones??0.5))*(1+(bias.clone||0));
  if(technique.t=='guard'||technique.persistentDefense)score*=0.8+0.4*(pref.defesa??0.5);
  if(technique.genjutsu)score*=0.8+0.4*(pref.genjutsu??0.5);
  if(technique.ocular)score*=1+(bias.ocular||0);
  if(technique.copyTechnique&&f.observedElementalTechnique&&f.copyUsedTurn!==f.turns)score+=100;
  if(technique.id=='shar'&&f.key=='sasuke-waves'&&!f.on.shar&&CH[opponent.key].T.some(isCopyableElementalTechnique))score+=50;
  if(technique.mg)score*=1+(bias.mg||0);
  if(profile.signature?.includes(technique.id))score+=1;
  if(f.turns<=1&&profile.aberturaIds?.includes(technique.id))score+=1000;
  const cost=(technique.ck||0)/Math.max(1,f.cur.ck)+(technique.hp||0)/Math.max(1,f.cur.hp)+(technique.ag||0)/Math.max(1,f.cur.ag);
  return score-cost*(0.2+level.resourceDiscipline+0.4*(profile.sensibilidadeARecursos??0.5));
}

export function scoreAiAttack(f,o,t,d=f.diff,T=CH[f.key].T,threat=null){
  if(t.t=='disc')return 1e9;
  if(t.hiraishinStep){const followups=T.filter(q=>q.t=='atk'&&!q.genjutsu&&!q.supplementary&&!q.hiraishinStep&&!why(f,o,q));if(!followups.length)return 0;return Math.max(...followups.map(q=>scoreAiAttack(f,o,q,d,T,threat)))*0.45}
  if(t.sealFourSymbolsFinish)return 1e9;
  const level=aiLevelFor({...f,diff:d});
  const a=attackPowerAgainst(f,o,t),escapes=escOpts(f,o,t),slots=Math.max(1,t.maxTargets||1),blockedByClones=o.cloneCount>=slots;
  if(t.sealFourSymbolsStart){if(blockedByClones)return 0;const defenderLevel=aiLevelFor(o),risk=escapes.length?(o.h?0.85:defenderLevel.escapeQuality*defenderLevel.reactionQuality):0,cost=1+(t.ck||0)/Math.max(1,f.cur.ck)*(.15+level.resourceDiscipline+.4*(aiProfileFor(f).sensibilidadeARecursos??0.5));return o.cur.hp*(1-risk)/cost}
  if(t.izanami)return !blockedByClones&&o.sus<4&&!escapes.length?1e9/(1+(t.ck||0)/Math.max(1,f.cur.ck)*(0.15+level.resourceDiscipline)):0;
  if(t.genjutsu){
    const autoAvoid=!t.specificGenjutsuEscapes&&!t.noDojutsuEscape&&((t.visual&&o.on.hearing)||o.on.shar||o.on.mang||o.on.rinnegan);
    if(autoAvoid||escapes.length||blockedByClones)return 0;
  }
  const vulnerable=!o.sus&&!!o.on.surprised;
  const damage=blockedByClones?0:estimateDamage(o,a,{...t,directHp:!!t.directHp||vulnerable});
  const cloneTargets=!t.genjutsu&&slots>1?Math.min(o.cloneCount,slots):0;
  const cloneValue=cloneTargets?Math.min(Math.max(a,o.mx.hp*.02),o.mx.hp*.1)*.15*cloneTargets:0;
  const control=(t.controlledTurns||0)*Math.max(damage,o.mx.hp*.08);
  const vulnerability=t.vulnerableTurns&&!blockedByClones?o.mx.hp*.08:0;
  const continuing=(t.controlDamage||0)*(t.controlledTurns||0);
  const personality=aiProfileFor(f);
  const defenderLevel=aiLevelFor(o),defenderProfile=aiProfileFor(o);
  const escapeProbability=o.h ? 0.85 : defenderLevel.escapeQuality*defenderLevel.reactionQuality;
  const defenderResourcesLow=o.cur.ck<o.mx.ck*.25||o.cur.ag<o.mx.ag*.25;
  const defenderSavesResources=defenderResourcesLow&&(defenderProfile.sensibilidadeARecursos||0)>.75&&damage<o.mx.hp*.03&&escapes.every(x=>(x.cost||0)>0);
  const escapeRisk=escapes.length&&!defenderSavesResources?escapeProbability:0;
  const cost=1+(t.ck||0)/Math.max(1,f.cur.ck)*(.15+level.resourceDiscipline+.4*(personality.sensibilidadeARecursos??0.5));
  let score=((damage+control+vulnerability+continuing)*(1-escapeRisk)+cloneValue)/cost;
  if(t.distraction&&!o.gender)score*=.5;
  if(t.distraction){
    const follow=T.find(q=>q.ambush);
    if(follow){const nextTarget={...o,on:{...o.on,distracted:1,surprised:1}};if(!why(f,nextTarget,follow)){const followScore=scoreAiAttack(f,nextTarget,follow,d,T,threat);score+=followScore*level.comboUse*(escOpts(f,nextTarget,follow).length?.35:1)}}
  }
  const profile=aiProfileFor(f),pref=profile.preferencias||{},bias=profile.tecnicaBias||{};
  const affinity=k=>0.8+0.4*(pref[k]??0.5);
  if(t.genjutsu)score*=affinity('genjutsu')*(1+(bias.genjutsu||0));
  if(t.fis)score*=affinity('taijutsu');
  if(t.surprise||t.ambush)score*=affinity('surpresa')*(1+(bias.ambush||0));
  if(t.controlledTurns||t.controlDamage||t.vulnerableTurns||t.distraction)score*=affinity('controle');
  if(t.ocular)score*=1+(bias.ocular||0);
  if(t.mg)score*=1+(bias.mg||0);
  if(t.elements?.includes('lightning'))score*=1+(bias.lightning||0);
  if(profile.signature?.includes(t.id))score*=1.08;
  if(f.turns<=1&&profile.aberturaIds?.includes(t.id))score*=1.35;
  return score;
}

export function rankAiAttacks(f,o,T=CH[f.key].T,threat=null){
  const level=aiLevelFor(f),assessment=threat||assessThreat(f,o,level);
  const legal=T.filter(t=>(t.t=='atk'||t.t=='disc')&&!why(f,o,t));
  const allowed=legal.filter(t=>techniqueAllowedByThreat(f,t,assessment));
  const selected=allowed.length?allowed:legal;
  return selected.map(t=>[t,scoreAiAttack(f,o,t,f.diff,T,assessment)]).sort((a,b)=>b[1]-a[1]);
}

export function aiTurn(f,o){
  const G=S.G;if(G.over||cur()!==f)return;
  const level=aiLevelFor(f),T=[...CH[f.key].T,...(f.copiedTechniques||[])],threat=assessThreat(f,o,level);
  {const breaker=T.find(t=>t.t==='atk'&&aiWantsTerrainDestruction(G,f,o,t)&&!why(f,o,t));if(breaker&&Math.random()<level.activationChance&&destroyTerrainByTechnique(f,o,breaker)&&chk())return}
  if(Math.random()<level.activationChance){
    const call=T.find(t=>t.t=='summon'&&!activeSummonsOf(G,f).length&&!why(f,o,t));if(call)act(f,call,o);
    let candidates=T.filter(t=>t.t!='summon'&&t.t!='atk'&&t.t!='disc'&&!t.noai&&!f.on[t.id]&&!why(f,o,t));
    candidates=candidates.filter(t=>{const u=upOf(t),copyCost=t.copyTechnique?(f.observedElementalTechnique?.ckPaid||0):0;return t.t=='koto'||((!t.ck||f.cur.ck-t.ck-copyCost>f.mx.ck*.3)&&(!u||!u.hp||f.cur.hp>f.mx.hp*.5))});
    candidates=candidates.filter(t=>t.t!='clone'||usefulActivation(f,o,t,T));
    candidates=candidates.filter(t=>t.copyTechnique&&f.observedElementalTechnique||t.id=='shar'&&f.key=='sasuke-waves'&&CH[o.key].T.some(isCopyableElementalTechnique)||techniqueAllowedByThreat(f,t,threat));
    if(level.id==='dificil'||level.id==='muito-dificil'){
      const passing=T.some(t=>t.t=='atk'&&!t.genjutsu&&!why(f,o,t)&&estimateDamage(o,attackPowerAgainst(f,o,t),t)>0&&escOpts(f,o,t).length==0);
      candidates=candidates.filter(t=>t.t=='massacre'&&o.cloneCount&&o.cloneDef<=5000||t.copyTechnique&&f.observedElementalTechnique||t.id=='shar'&&f.key=='sasuke-waves'&&CH[o.key].T.some(isCopyableElementalTechnique)||!passing&&usefulActivation(f,o,t,T));
    }
    candidates.sort((a,b)=>activationScore(f,o,b,level)-activationScore(f,o,a,level)||Math.random()-.5);
    let remaining=level.activationsPerTurn;
    for(const t of candidates){if(remaining<=0)break;if(!why(f,o,t)){act(f,t,o);remaining--;if(t.copyTechnique){const copied=f.copiedTechniques?.at(-1);if(copied)T.push(copied)}if(chk())return}}
  }
  const legal=T.filter(t=>(t.t=='atk'||t.t=='disc')&&!why(f,o,t));
  const ranked=rankAiAttacks(f,o,legal);
  let chosen=null;
  if(ranked.length){
    const considered=ranked.slice(0,Math.max(1,level.optionsConsidered));
    const errorPool=ranked.slice(0,Math.max(4,level.optionsConsidered));
    chosen=Math.random()<level.errorChance?pick(errorPool)[0]:considered[0][0];
  }
  S.render();
  schedule(()=>{if(chosen&&!G.over){const unit=activeSummonsOf(G,o)[0];
    // Mira a invocação se puder derrubá-la; senão, divide os golpes entre ela e o dono.
    const power=unit?attackPowerAgainst(f,unit,chosen):0,aim=unit&&canHitSize(unit,chosen)&&power>unit.mx.def&&(power>=unit.cur.hp||Math.random()<.5);
    if(!aim||!attackSummon(f,unit,chosen)){attack(f,o,chosen);const mate=G.duo&&(chosen.ilimitado||(chosen.maxTargets??1)>1)&&G.duo.units.find(u=>u.duoTeam===o.duoTeam&&u!==o&&u.cur.hp>0);if(mate){areaHit(f,mate,chosen);for(const u of activeSummonsOf(G,mate))if(u!==unit)areaHit(f,u,chosen)}if(unit&&(chosen.ilimitado||(chosen.maxTargets??1)>1))areaHit(f,unit,chosen)}}else{log(0,`${f.n} encerra o turno.`);S.render();schedule(()=>{if(!G.over)endTurn()},600)}},700)
}
S.continueTurn=()=>{if(S.G&&!S.G.over){const f=cur();aiTurn(f,opp(f))}};

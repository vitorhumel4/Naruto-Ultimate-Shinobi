import {reapSummons} from './units.js';
import {canAddSummon,activeSummonsOf} from './units.js';
import {SUMMONS} from '../data/summons.js';
// Estado global, utilitários e regras (requisitos, velocidade, reação, vitória)
import {CH} from '../data/characters.js';
import {MOD,SUS} from '../data/shared/modes.js';
import {FLAG} from '../data/shared/flags.js';
import {elementsOf} from './elements.js';
import {DIFF} from '../data/ai-levels.js';
import {isCopyableElementalTechnique} from './sharingan-copy.js';
import {readAdaptiveState,recordAdaptiveMatch} from './ai-adaptive.js';
import {arenaBlock,OBSTACLE_RUN_ID} from './arena.js';
import {canReachDepth,canReachHeight,DEPTH_RANK} from './movement.js';
export {DIFF};
export const fmt=n=>n>=9e8?'Ilimitado':Math.round(n).toLocaleString('pt-BR'),pick=a=>a[Math.floor(Math.random()*a.length)];
export const val=(x,f)=>typeof x=='function'?x(f):x;
export const S={G:null,SEL:{me:'naruto',ai:'sasuke',d:1,adaptiveStart:readAdaptiveState().level,adaptiveStartChanged:false,cpu:false,speed:1,banTechnique:''},render(){},endTurn(){},schedule(){}};
export const opp=f=>S.G.P[0]===f?S.G.P[1]:S.G.P[0],cur=()=>S.G.P[S.G.order[S.G.i]];
export const log=(t,m)=>{S.G.log.push([t,m])};
export const mk=(k,h,d)=>{const ch=CH[k],st=ch.st;return{key:k,n:ch.n,h,diff:d,mx:{...st},cur:{hp:st.hp,ck:st.ck,ag:st.ag},on:{},cd:{},use:{},sus:0,turns:0,koto:0,kmark:0,kn:0,atk:0,genjutsuUsed:0,cloneCount:0,cloneDef:ch.shadowCloneDef??1000,cloneLimit:ch.shadowCloneLimit??2,cloneChoice:1,controlled:0,controlDamage:0,mentalControlTurns:0,mentalControlThisTurn:false,izanamiTrapped:false,izanamiLosses:0,izanamiSkip:false,hiraishinPocket:k.startsWith('minato')?6:0,hiraishinTerrain:0,hiraishinUses:0,hiraishinMarkCount:0,speed:st.speed||1,baseReaction:st.reaction??1,range:'short',position:'ground',hidden:false,eyes:{left:true,right:true},eyesClosed:false,eyesLost:0,eyeSacrificed:false,mangEyeLost:false,bannedTechniqueId:''}};
export function defOf(f){return baseDefOf(f)+(f.senjDef||0)}
function baseDefOf(f){let d=f.sus?SUS[f.sus].d:f.mx.def;if(f.key=='sasuke')d+=Math.floor((1-f.cur.hp/f.mx.hp)*5e4);for(const t of [...CH[f.key].T,...(f.copiedTechniques||[])])if(t.persistentDefense&&t.defenseLayer=='body'&&f.on[t.id])d+=t.guardDef||0;return d}
export function velOf(f){let v=f.speed||1;for(const k in f.on)if(MOD[k]&&MOD[k].vel)v=Math.max(v,MOD[k].vel);return v}
function activeSensors(f,target=null){return CH[f.key].T.filter(t=>(t.sensor||t.sensorLevel)&&f.on[t.id]&&!(target?.on?.chakraMask&&(t.chakraSensor||t.commonSensor))&&(!t.sensorGround||(f.position==='ground'&&(!target||['ground','underground'].includes(target.position)))))}
export function sensorLevel(f,target=null){return activeSensors(f,target).reduce((level,t)=>Math.max(level,t.sensorLevel||1),0)}
function advancedSensorLevel(f){return activeSensors(f).filter(t=>!t.commonSensor).reduce((level,t)=>Math.max(level,t.sensorLevel||1),0)}
export function canSense(f,required=1,target=null){return activeSensors(f,target).some(t=>(t.sensorLevel||1)>=required)}
// Passivas do Minato
export const usesKunai=(f,t)=>!!(f.on.kunai||t.needsHiraishinKunai)&&!!(t.needsKunai||t.needsHiraishinKunai||t.kunaiBonus||['kunaiThrow','ookiiKunai','throwOokiiKunai'].includes(t.id));
export const kunaiMult=(f,t)=>CH[f.key].kunaiBoost&&usesKunai(f,t)?1+CH[f.key].kunaiBoost:1;
export const lastStandReact=f=>CH[f.key].lastStand&&f.cur.hp<f.mx.hp*.2?1:0;
export const fieldReflex=(o,power)=>CH[o.key].fieldReflexes&&power>defOf(o)?1:0;
// Sensoriamento Auditivo, Sharingan e Mangekyou Sharingan ativos do atacante impedem o Kawarimi do alvo.
// O auditivo funciona de olhos fechados; os dōjutsus dependem de enxergar o alvo e de ter ao menos um olho.
export const blocksKawarimi=(attacker,defender,t={})=>!!attacker.on.hearing||(!!(attacker.on.shar||attacker.on.mang)&&(attacker.eyesLost||0)<2&&canPerceive(attacker,defender,t));
export function reactionOf(f,...rest){return baseReaction(f,...rest)+(f.finta||0)}
function baseReaction(f){let r=f.baseReaction??1;if(f.eyesLost<2)for(const k in f.on){if(k=='shar')r=Math.max(r,3);if(k=='mang'||k=='prev')r=Math.max(r,4);if(MOD[k]&&MOD[k].react)r=Math.max(r,MOD[k].react)}return Math.max(r,advancedSensorLevel(f))}
export function hasNature(f,nature){return CH[f.key].T.some(t=>t.id!==`rockDome`&&elementsOf(t).includes(nature))}
export const upOf=t=>t.up||(t.t=='mode'&&MOD[t.id]?.up)||(t.t=='flag'&&FLAG[t.id]?.up)||(t.t=='sus'&&SUS[t.s]?.up)||null;
export const rastroEscapeActive=(f,t)=>!!(f?.on?.rastro&&CH[f.key]?.rastroUser&&t?.t=='atk');
export function rastroEscapeReady(attacker,target,t={},escapeCode=''){
 if(!rastroEscapeActive(attacker,t))return true;
 const reactionNeed=Math.max(2,t.escapeMinReaction||0,(t.speed||1)+(CH[attacker.key].improvisoPuro&&t.surprise?1:0)+lastStandReact(attacker));
 const sensorNeed=Math.max(1,(t.escapeRequiresSensor||t.requiresSensorForEscape)?(t.escapeSensorLevel||1):1);
 const escapeSpeed=/^v[1-7]$/.test(escapeCode)?Number(escapeCode.slice(1)):0;
 const speedNeed=Math.max(3,t.escapeSpeed||0,escapeSpeed)-(CH[target.key].corpoCintilante?1:0);
 return canSense(target,sensorNeed,attacker)&&reactionOf(target)>=reactionNeed&&velOf(target)>=speedNeed;
}
export const escList=(f,t)=>{
 const listed=t.esc||[];
 if(!rastroEscapeActive(f,t))return listed;
 const speed=Math.max(3,t.escapeSpeed||0,...listed.map(e=>/^v[1-7]$/.test(e)?Number(e.slice(1)):0));
 const base=`v${speed}`;
 return listed.includes(base)?listed:[...listed,base];
};
export const cst=(f,t,k)=>{const ch=CH[f.key];let v=(t[k]||0)*(t.t=='clone'?(t.count||1):1);
 if(k=='ck'){let m=1;if(ch.sealDiscount&&(t.seal||t.sealDiscountEligible))m-=ch.sealDiscount;if(ch.ckEff&&(t.genjutsu||t.ocular||t.mg))m-=ch.ckEff;if(ch.ironWill&&f.cur.hp<f.mx.hp*.4)m-=ch.ironWill;v*=Math.max(.2,m)}
 return Math.round(v)};
export const cooldownOf=t=>t.cd??({S:1,SS:2,SSS:3}[t.rk]||0);
export const banEligible=t=>!['mode','equip','sus','koto','massacre'].includes(t.t)&&!t.sensor&&!t.sensorLevel&&!t.ocular&&!t.dojutsu&&!t.armament&&!t.weapon;
const hiddenPosition=f=>['underground','dome','water','hidden'].includes(f.position)||f.hidden||f.on.hidden;
const distantPosition=f=>['air','giant','underground','dome','water'].includes(f.position);
export function canPerceive(attacker,defender,t={}){const obstructed=hiddenPosition(attacker)||!!t.hiddenAttack||attacker.on.visualBlocked||defender.on.visualBlocked||attacker.on.blinded||defender.on.blinded||defender.on.blind||defender.eyesClosed||defender.eyesLost>=2;return !obstructed||canSense(defender,t.requiredSensorLevel||1,attacker)}
export function hasVisualContact(f,o,t={}){if(t.visualBypass||t.id=='koto')return true;if(f.eyesLost>=2||o.eyesLost>=2||f.eyesClosed||o.eyesClosed||f.on.blind||o.on.blind||f.on.blinded||o.on.blinded||f.on.visualBlocked||o.on.visualBlocked)return false;const blocked=new Set(['underground','dome','water','giant']);if(blocked.has(f.position)||blocked.has(o.position))return false;if((f.position=='air')!==(o.position=='air'))return false;return true}
function hasListedEscapeNow(attacker,target,t){
 const power=val(t.atk,attacker)+(t.fis?attacker.mx.atk:0),agCost=Math.max(2000,Math.round(power*.03)),ckCost=Math.max(1000,Math.round(power*.03));
 const rastro=rastroEscapeActive(attacker,t);
 if((!canPerceive(attacker,target,t)&&!(rastro&&t.specificGenjutsuEscapes))||reactionOf(target)+fieldReflex(target,power)<(t.speed||1)+lastStandReact(attacker)||(rastro&&!rastroEscapeReady(attacker,target,t)))return false;
 if(rastro&&t.specificGenjutsuEscapes){const specific=target.eyesClosed||target.eyesLost>=2||target.on.eyesClosed||target.on.blind||target.on.byakuganKai||target.on.twoRinnegan||target.rinneganEyes>=2||target.on.beastTelepathy||(target.on.shar&&CH[target.key].T.some(q=>q.id=='kai')&&target.cur.ck>t.ck+1)||(target.on.byakugan&&CH[target.key].T.some(q=>q.id=='byakuganKai')&&target.cur.ck>t.ck+1);return !!specific}
 for(const e of escList(attacker,t)){
  if(e=='ev'&&(CH[target.key].passosLeves||target.cur.ag>agCost)&&rastroEscapeReady(attacker,target,t,e))return true;
  if(e=='cint'&&t.tg<=15&&target.cur.ck>ckCost&&rastroEscapeReady(attacker,target,t,e))return true;
	  if(e=='kaw'&&!blocksKawarimi(attacker,target,t)&&(t.tg>=10||t.allowCloseKawarimi)&&(target.use.kaw||0)<5&&target.cur.ck>500&&rastroEscapeReady(attacker,target,t,e))return true;
	  if(/^v[1-7]$/.test(e)){const need=+e.slice(1)-(CH[target.key].corpoCintilante?1:0);if(velOf(target)>=need&&(!t.requiresSensorForEscape||canSense(target,t.escapeSensorLevel||1))&&rastroEscapeReady(attacker,target,t,e))return true}
	  if(e=='air'&&target.position=='air'&&rastroEscapeReady(attacker,target,t,e))return true;
 }
			 if(!blocksKawarimi(attacker,target,t)&&(t.tg>=10||t.allowCloseKawarimi)&&(target.use.kaw||0)<5&&target.cur.ck>500&&rastroEscapeReady(attacker,target,t,'kaw'))return true;
		 if(t.commonKaiEscape&&CH[target.key].T.some(q=>q.genjutsuKai)&&target.cur.ck>=t.ck&&rastroEscapeReady(attacker,target,t))return true;
		 if(t.requiresSensorForEscape&&canSense(target,t.escapeSensorLevel||1)&&velOf(target)>=(t.escapeSpeed||1)&&rastroEscapeReady(attacker,target,t))return true;
	 if(!t.ignoreExternal&&[...CH[target.key].T,...(target.copiedTechniques||[])].some(q=>q.persistentDefense&&q.defenseLayer=='external'&&target.on[q.id]&&(q.guardDef||0)>=power))return true;
 if(target.sus&&SUS[target.sus].d>=power)return true;
 return false;
}
export function loseEye(f,side,mangPower=false){if(!['left','right'].includes(side)||!f.eyes[side])return false;f.eyes[side]=false;f.eyesLost=Number(!f.eyes.left)+Number(!f.eyes.right);if(mangPower){f.mangEyeLost=true;f.sus=0}if(f.eyesLost>=2)f.on.blind=99;return true}
export function why(f,o,t,{ignorePositionReach=false}={}){
 if(f.bannedTechniqueId&&f.bannedTechniqueId==t.id)return'Banida por “A fraqueza do seu jutsu... Sou eu!”';
 if(t.t==='summon'&&S.G?.sides){if(activeSummonsOf(S.G,f).some(x=>x.key===t.summon))return'';const check=canAddSummon(S.G,f,SUMMONS[t.summon]);if(!check.ok)return check.reason}
 if(t.requiresSummon&&!activeSummonsOf(S.G||{},f).some(x=>x.key===t.requiresSummon))return'Invoque o Gamabunta primeiro';
 if(t.t==='reaper'&&!(o?.controlled>0||o?.immobilizedThisTurn))return'Exige o alvo imobilizado';
 if(f.forgotten?.includes(t.id))return'Esquecida pela Técnica de Apagar Memória';
 if(t.fx==='senjutsu'&&(f.senjutsu??250000)<t.amount)return'Reserva de Senjutsu insuficiente';
 if(t.fx==='senjutsu'&&(f.senjTurn||0)+t.amount>25000)return'Limite de 25.000 de Senjutsu por turno';
 if(t.fx==='quatroCantos'&&!activeSummonsOf(S.G||{},o).some(u=>SUMMONS[u.key]?.species==='toad'))return'Não há sapo inimigo em campo';
 if(t.fx==='casaSecreta')return'Use como reação quando for atacado';
 if(t.needsMate&&!S.G?.duo?.units.some(u=>u!==f&&u.duoTeam===f.duoTeam&&!u.out))return'Exige um parceiro (modo 2x2)';
 if(t.needsClone&&!(f.cloneCount>0))return'Exige clones em campo';
 if(t.t==='atk'&&f.on?.quatroSois)return'Sustentando a barreira: não pode atacar';
 if(t.t==='atk'&&t.range==='short'&&f.trapped>0)return'Preso nos Oito Trigramas';
 if(f.ashina>0&&t.ck)return'Chakra selado pelo Selo de Ashina';
 if(t.needsImmobile&&!(o?.controlled>0||o?.immobilizedThisTurn))return'Exige o alvo imobilizado';
 if((t.fx==='transferencia'||t.fx==='recuperacao')&&!S.G?.duo?.units.some(u=>u!==f&&u.duoTeam===f.duoTeam&&!u.out))return'Exige um parceiro (modo 2x2)';
 if(t.fx&&t.max&&(f.use?.[t.id]||0)>=t.max)return'Limite de usos atingido';
 if(t.requiresActive&&!t.requiresActive.some(id=>f.on?.[id]))return'Requer o modo ou doujutsu correspondente ativo';
 {const blocked=S.G?.arena?arenaBlock(S.G,f,t,CH[f.key]?.T.some(x=>x.id===OBSTACLE_RUN_ID)||CH[f.key]?.groundMovement===true):'';if(blocked)return blocked}
 if(t.t==='atk'&&S.G?.arena&&!ignorePositionReach){let defenderPosition=S.G.arena.positions?.[S.G.P.indexOf(o)];if(t.mandatoryTerrainDestruction&&S.G.arena.terrain?.destructible){const depth=DEPTH_RANK[defenderPosition?.depth||'ground']??0,limit=DEPTH_RANK[t.terrainDestructionDepth||'sub1']??1;if(depth>0&&depth<=limit)defenderPosition={...defenderPosition,height:'ground',depth:'ground'}}if(!f.hiraishinRangeAdvantage&&!canReachHeight(S.G.arena.positions?.[S.G.P.indexOf(f)],defenderPosition,t))return'O ataque não alcança a altura do alvo';if(!canReachDepth(f,defenderPosition,t,level=>canSense(f,level,o)))return'O ataque não alcança a profundidade do alvo'}
 if(f.izanamiSkip)return'Este turno foi perdido no loop do Izanami';
	 if(t.humanOnly&&o&&(o.human===false||t.immuneKeys?.includes(o.key)))return'Izanami só afeta humanos; Kabuto e Zetsu são imunes';
	 if(t.nailsParalysis&&o?.nailsImmunityTurns>0)return`Alvo imune à Paralisia dos Pregos por ${o.nailsImmunityTurns} turno(s)`;
	 if(t.copyTechnique){if(f.key!=='sasuke-waves')return'Só Sasuke País das Ondas possui Sharingan Copiar';if(!f.on.shar)return'Requer Sharingan ativo';const observation=f.observedElementalTechnique;if(!observation||!isCopyableElementalTechnique(observation.technique))return'Aguarde o adversário usar uma técnica elemental copiável';if(f.copyUsedTurn===f.turns)return'Já copiou uma técnica neste turno';if((f.copiedTechniques||[]).some(copy=>copy.copiedFromKey===observation.sourceKey&&copy.copiedFromId===observation.technique.id))return'Essa técnica já foi copiada nesta luta';if(f.cur.ck<=cst(f,t,'ck')+observation.ckPaid)return`Falta CK: precisa de ${fmt(cst(f,t,'ck')+observation.ckPaid)} para copiar`}
	 if(f.hiraishinFollowup&&(t.t!=='atk'||t.genjutsu||t.supplementary||t.hiraishinStep))return'Escolha um ataque para concluir o Segundo Passo';
	 if(t.sealFourSymbolsStart&&f.hiraishinFollowup)return'Conclua o Segundo Passo antes de iniciar o Selo de Quatro Símbolos';
	 if(f.sealFourSymbolsFollowup&&!t.sealFourSymbolsFinish)return'Use o Card Recipiente agora para concluir o Selo de Quatro Símbolos';
	 if(t.sealFourSymbolsFinish&&!f.sealFourSymbolsFollowup)return'Requer contato bem-sucedido com o Card Selamento';
	 if(t.sealFourSymbolsStart){if(f.atk)return'Já atacou neste turno';const finish=CH[f.key].T.find(q=>q.sealFourSymbolsFinish);if(finish&&f.cur.ag<=cst(f,finish,'ag'))return'Requer AG acima de 1.000 para concluir o Card Recipiente'}
	 if(t.hiraishinStep){if(!f.key.startsWith('minato'))return'Só Minato pode usar o Segundo Passo';if((f.hiraishinPocket||0)<=0)return'Requer uma Kunai Hiraishin no bolso';if(f.hiraishinFollowup)return'O Segundo Passo já está em andamento';if(f.atk)return'Já atacou neste turno';if(!CH[f.key].T.some(q=>q.t==='atk'&&!q.genjutsu&&!q.supplementary&&!q.hiraishinStep&&!why(f,o,q)))return'Requer ao menos um ataque disponível para concluir o Segundo Passo'}
	 if(t.hiraishinTransport){if(!f.key.startsWith('minato'))return'Só Minato pode usar esta técnica';const slot=S.G?.P?.indexOf(f)??-1;if(!o?.hiraishinMarkedBy?.[slot])return'Requer o oponente marcado pelo Hiraishin';if(f.hiraishinRangeAdvantage)return'Minato já está junto ao alvo marcado'}
 if(t.hiraishinPrep){if(!f.key.startsWith('minato'))return'Só Minato pode preparar kunai do Hiraishin';if((f.hiraishinTerrain||0)>0)return'Já há kunai preparadas no campo';if((f.hiraishinPocket||0)<=0)return'Não há kunai do Hiraishin disponíveis no bolso';if(t.count>(f.hiraishinPocket||0))return`Só há ${f.hiraishinPocket} kunai do Hiraishin no bolso`;if((f.hiraishinUses||0)>=6)return'Limite de 6 usos do Hiraishin atingido'}
 if(t.t=='flag'&&(t.ocular||t.sensorLevel)&&f.on[t.id]&&!t.sensorPulse)return'';
 if(f.immobilizedThisTurn&&!t.instant&&!t.noSeals)return'Imobilizado: só pode usar técnica instantânea ou sem selos';
 if(t.ocular&&f.eyesLost>=2)return'Cego: não pode usar técnicas oculares';
	 if(t.eyeSide&&f.eyes[t.eyeSide]===false)return'Olho '+t.eyeSide+' perdido';
	 if((f.use.izanami||0)>0&&t.mg&&!t.izanami&&t.id!='mang')return'Após o primeiro Izanami, as demais técnicas do Mangekyō estão bloqueadas';
	 if(t.id=='rastro'&&f.sus>=2)return'Clones de Rastro não podem ser usados com Susanoo Esqueleto ou forma superior';
	 if(t.t=='sus'&&t.s>=2&&f.on.rastro)return'Susanoo Esqueleto ou forma superior não pode coexistir com Clones de Rastro';
	 if(t.t=='sus'&&f.mangEyeLost)return'Perdeu um Mangekyō; não pode usar Susanoo';
 if(t.grp){if(f.on[t.id])return'';const x=Object.keys(f.on).find(k=>MOD[k]&&CH[f.key].T.some(q=>q.id==k&&q.grp));if(x)return'Desative '+MOD[x].n+' antes'}
 if(t.t=='equip'&&f.on[t.id])return'Já equipada';
 if(t.t=='clone'&&f.cloneCount+(t.count||1)>f.cloneLimit)return`Limite: ${f.cloneLimit} Clones das Sombras`;
 if(t.t=='clone'&&f.cur.ck<=cst(f,t,'ck'))return'Falta CK';
 if(t.t=='massacre'&&(!o.cloneCount||o.cloneDef>5000))return o.cloneCount?'Massacre não dissipa clones com DEF acima de 5.000':'Não há clones para dissipar';
	 if(t.t!='atk'&&t.t!='disc'&&t.t!='clone'&&f.on[t.id]&&t.t!='sus'&&!t.grp&&!t.persistentDefense&&!t.hiraishinPrep&&!t.sensorPulse)return'Já ativo';
	 if(t.genjutsu&&f.genjutsuUsed)return'Já usou um Genjutsu neste turno';
	 if((t.t=='atk'||t.t=='disc')&&!t.genjutsu&&!t.supplementary&&!t.sealFourSymbolsFinish&&f.atk)return'Já atacou neste turno';
	 if((t.t=='atk'||t.t=='disc')&&f.koto)return'Controlado pelo Koto';
	 if(f.cd[t.id]>0)return'Recarga: '+f.cd[t.id]+' rodada(s)';
	 if(t.max&&(f.use[t.id]||0)>=t.max)return'Limite de usos';
	 if(t.t=='atk'&&t.needsKunai&&!f.on.kunai)return'Requer Kunai empunhada';
	 if(t.needsHiraishinKunai&&(f.hiraishinPocket||0)<=0)return'Requer uma Kunai Hiraishin no bolso';
	 if(f.hiraishinFollowup&&t.t==='atk'&&!t.genjutsu&&!t.supplementary&&!t.hiraishinStep&&f.atk)return'Já atacou neste turno';
	 if(t.hiraishinSeal){if(!f.key.startsWith('minato'))return'Só Minato pode aplicar este selo';if(!o||o.cur.hp<=0)return'Requer um alvo vivo';const slot=S.G?.P?.indexOf(f)??-1;if(o.hiraishinMarkedBy?.[slot])return'O alvo já está marcado por este usuário';if((f.hiraishinMarkCount||0)>=10)return'Limite de 10 alvos marcados pelo Hiraishin'}
 if(t.maleOnly&&o&&CH[o.key].gender!=='male')return'Só funciona contra alvos masculinos';
 if(t.ambush&&!o?.on.distracted)return'Requer que o alvo tenha sido distraído';
 if(t.requiresMantoZero&&!f.on.mantoZero)return'Requer Manto de Zero Caudas ativo';
  if(f.turns<=1){if(t.t1===false)return'Trapaça no 1º turno';
  if(t.t=='atk'&&t.controlledTurns&&o){const power=val(t.atk,f)+(t.fis?f.mx.atk:0),bodyCanWithstand=!t.directHp&&!t.passDef&&!t.piercesBodyArmor&&power<=defOf(o);if(!bodyCanWithstand&&!hasListedEscapeNow(f,o,t))return'Trapaça no 1º turno: o alvo não possui escape válido para esta imobilização'}
  if(t.t=='atk'){const e=escList(f,t),onlyHighVelocity=e.length==0||e.every(x=>/^v([3-9])/.test(x));if(rastroEscapeActive(f,t)?!o||!hasListedEscapeNow(f,o,t):onlyHighVelocity)return'Trapaça no 1º turno: sem escape possível'}}
	 if(t.requiresShortRange&&o&&(distantPosition(f)||distantPosition(o))&&!f.hiraishinRangeAdvantage)return'Requer curto alcance; alguém está fora do alcance próximo';
 if(t.visual&&!hasVisualContact(f,o,t))return'Sem contato visual para esta técnica';
 if((t.t=='atk'||t.t=='disc')&&o&&hiddenPosition(o)&&!canSense(f,t.requiredTargetSensorLevel||1,o))return'Requer um sensorial para localizar o oponente oculto';
 if(t.requiresNature&&!hasNature(f,t.requiresNature))return'Requer natureza elemental '+t.requiresNature;
 const r=t.req&&t.req(f,o,S.G);if(r)return r;
 for(const k of['ck','ag','hp'])if(t[k]&&t.t!='clone'&&f.cur[k]<=cst(f,t,k))return'Falta '+k.toUpperCase();
 return''}
export function chk(){const G=S.G;reapSummons(G);if(G.over)return 1;
 for(const f of G.duo?G.duo.units:G.P){if(f.out)continue;const o=G.duo?(G.duo.units.find(u=>u.duoTeam!==f.duoTeam&&!u.out)||G.duo.units.find(u=>u.duoTeam!==f.duoTeam)):opp(f);let r='';
  if(f.cur.hp<=0&&CH[f.key].autoSacrificio&&!f.eyeSacrificed){f.eyeSacrificed=true;loseEye(f,f.eyes.left?'left':'right',true);log(0,`Auto Sacrifício: ${f.n} remove automaticamente um olho do Mangekyō. No modo 1v1, não há aliado, reviver ou roubar/controlar o olho para simular.`)}
  if(f.cur.hp<=0&&CH[f.key].reanimado){const lt=G.lastTech,fin=lt&&G.lastFrom&&G.lastFrom!==f&&(lt.ilimitado||lt.seal);if(!fin){f.cur.hp=1;log(0,`Corpo Reanimado: ${f.n} se regenera; só selamento ou ataque ilimitado pode derrotá-lo.`)}}
  if(f.cur.hp<=0)r='morreu';else if(f.cur.ck<=0)r='desmaiou por exaustão de chakra';else if(f.cur.ag<=0)r='desmaiou por exaustão de agilidade';
  if(r&&G.duo){f.out=true;f.cur.hp=Math.min(0,f.cur.hp);log(1,`${f.n} ${r}.`);
    if(G.duo.units.some(u=>u.duoTeam===f.duoTeam&&!u.out))continue;
    G.over=1;G.winnerSlot=o.duoTeam;G.P[f.duoTeam]=f;G.P[o.duoTeam]=o;G.msg=`Dupla ${o.duoTeam+1} vence!`;log(1,G.msg);S.render();return 1}
  if(r){G.over=1;G.winnerSlot=G.P.indexOf(o);const outcome=G.lastTech?.sealFourSymbolsFinish&&G.lastFrom===o?'foi selado':r;G.msg=`${o.n} vence! ${f.n} ${outcome}.`;log(1,G.msg);recordAdaptiveMatch(G,S.SEL);S.render();return 1}
  if(f.key=='sasuke'&&!f.hate&&f.cur.hp<=f.mx.hp*.3){f.hate=1;for(const k in f.cd)f.cd[k]=Math.max(0,f.cd[k]-1);log(0,'Maldição do Ódio: HP em 30%, recargas reduzidas em 1.')}}
 return 0}

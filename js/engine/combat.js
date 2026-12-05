// Ataques, escapes, defesas reativas e reações
import {CH} from '../data/characters.js';
import {MOD,SUS} from '../data/shared/modes.js';
import {S,log,val,fmt,defOf,velOf,reactionOf,escList,cst,cooldownOf,chk,why,canPerceive,canSense,loseEye} from './rules.js';
import {act,off} from './effects.js';
import {elementsOf,compareElementalPower,isCompletelyImmune,nonImmuneElements} from './elements.js';
function elementalImmunities(f,t={}){const immune=new Set(CH[f.key].immuneElements||[]);for(const k in f.on)for(const e of MOD[k]?.immuneElements||[])immune.add(e);for(const e of SUS[f.sus]?.immuneElements||[])immune.add(e);if(f.on.mantoZero){const ranks={C:1,B:2,A:3,S:4,SS:5,SSS:6};if((ranks[t.rk]||99)<=ranks.S)immune.add('fire')}return[...immune]}
function activeExternalShield(f){return CH[f.key].T.find(t=>t.persistentDefense&&t.defenseLayer=='external'&&f.on[t.id])}
function adjustedPowers(at,t,defense){const attackElements=nonImmuneElements(elementsOf(t),[]),relation=compareElementalPower(attackElements,elementsOf(defense));return{attack:at*relation.attackFactor,defense:(defense.guardDef||0)*relation.defenseFactor,relation:relation.relation}}
export function estimateDamage(o,at,t={}){const elements=elementsOf(t),immune=elementalImmunities(o,t);if(isCompletelyImmune(elements,immune))return 0;const usable=nonImmuneElements(elements,immune);let power=at;
 if(!t.ignoreExternal){const shield=activeExternalShield(o);if(shield){const adjusted=adjustedPowers(power,{...t,elements:usable},shield);if(adjusted.attack<=adjusted.defense)return 0;power=adjusted.attack}}
 if(t.directHp){if(t.ignoreExternal)return power;if(o.sus)return power>SUS[o.sus].d?power:0;return power}
 if(t.passDef&&!o.sus)return power;
 return power>defOf(o)?power:0}
export function escOpts(f,o,t){const r=[],a=val(t.atk,f)+(t.fis?f.mx.atk:0),cost=Math.max(1000,Math.round(a*.03)),agc=Math.max(2000,Math.round(a*.03));
 if(o.on.surprised||!canPerceive(f,o,t))return r;
 const speed=t.speed||1,requiredReaction=speed+(CH[f.key].improvisoPuro&&t.surprise?1:0),canReact=reactionOf(o)>=requiredReaction;
 if(o.immobilizedThisTurn)return defenseOpts(o,f,a,t).filter(x=>x.tech&&(x.tech.instant||x.tech.noSeals));
 if(t.specificGenjutsuEscapes){
  if(o.eyesClosed||o.eyesLost>=2||o.on.eyesClosed||o.on.blind||o.on.byakuganKai||o.on.twoRinnegan||o.rinneganEyes>=2||o.on.beastTelepathy)r.push({n:'Evitar pelas condições de escape da ficha',kind:'genjutsu-escape'});
  if(o.on.shar&&CH[o.key].T.some(x=>x.id=='kai')&&o.cur.ck>t.ck+1)r.push({n:'Sharingan: Genjutsu no Kai',kind:'genjutsu-kai',cost:t.ck+1,desc:`O Kai precisa superar ${fmt(t.ck)} CK de poder do Genjutsu.`});
  if(o.on.byakugan&&CH[o.key].T.some(x=>x.id=='byakuganKai')&&o.cur.ck>t.ck+1)r.push({n:'Byakugan no Kai',kind:'genjutsu-kai',cost:t.ck+1,desc:`O Kai precisa superar ${fmt(t.ck)} CK de poder do Genjutsu.`});
  return r;
 }
 if(t.genjutsu){const rank={C:1,B:2,A:3};if(!t.izanami&&(rank[t.rk]||0)<=3&&CH[o.key].T.some(q=>q.genjutsuKai)&&o.cur.ck>=t.ck)r.push({n:'Kai (Genjutsu - Cancelar)',kind:'genjutsu-kai-exact',cost:t.ck,desc:`Cancela Genjutsu até Rank A; custa exatamente ${fmt(t.ck)} CK.`});if(t.izanami||t.susanooDefense)r.push(...defenseOpts(o,f,a,t));return r}
 for(const e of escList(f,t)){
  if(e=='ev'){if(canReact&&o.cur.ag>agc)r.push({n:'Evasiva',cost:0,ag:agc,kind:'escape'})}
  else if(e=='cint'){if(canReact&&t.tg<=15&&o.cur.ck>cost)r.push({n:'Cintilação',cost,kind:'escape'})}
  else if(e=='kaw'){if(canReact&&t.tg>=10&&(o.use.kaw||0)<5&&o.cur.ck>500)r.push({n:'Kawarimi',cost:500,kind:'escape',kaw:1,desc:'Substituição corporal; até 5 usos por combate.'})}
  else if(/^v[1-7]$/.test(e)){const need=+e.slice(1)-(o.key=='shisui'?1:0);if(canReact&&velOf(o)>=need&&(!t.requiresSensorForEscape||canSense(o,t.escapeSensorLevel||1)))r.push({n:'Velocidade '+e.slice(1),cost:0,kind:'escape'})}
 }
 if(t.tg>=10&&(o.use.kaw||0)<5&&o.cur.ck>500&&canReact&&!r.some(x=>x.n=='Kawarimi'))r.push({n:'Kawarimi',cost:500,kind:'escape',kaw:1,desc:'Substituição corporal; até 5 usos por combate.'});
 if(!t.genjutsu&&canReact&&o.on.kunai&&t.weapon&&t.ranged&&o.cur.ag>500)r.push({n:'Bloqueio da Kunai',cost:0,ag:500,kind:'block',desc:'Bloqueia apenas armamentos comuns arremessados, como Kunai e Shuriken.'});
 if(!t.genjutsu||t.susanooDefense)r.push(...defenseOpts(o,f,a,t));
 if(t.armament&&o.on.mantoZero&&canReact){const roar=CH[o.key].T.find(q=>q.id=='megaRoar');if(roar&&o.cur.ck>roar.ck&&(o.cd[roar.id]||0)<=0)r.push({n:'Mega Rugido — defesa frontal',kind:'mega-roar-block',tech:roar,cost:roar.ck,desc:'O Manto de Zero Caudas bloqueia projéteis de armamento; custa CK 5.000 e inicia 1 turno de recarga.'})}return r}
function defenseOpts(o,f,at,t){const r=[],list=CH[o.key].T,speed=t.speed||1,requiredReaction=speed+(CH[f.key].improvisoPuro&&t.surprise?1:0),canReact=reactionOf(o)>=requiredReaction,threat=estimateDamage(o,at,t)>0;
 for(const q of list){const active=Object.keys(o.on).filter(k=>MOD[k]&&CH[o.key].T.some(x=>x.id==k&&x.grp));
  if(q.t=='mode'&&q.grp){if(o.on[q.id]||active.some(k=>(MOD[k].power||0)>=(MOD[q.id].power||0)))continue}
  else if(why(o,f,q))continue;
  if(reactionOf(o)<requiredReaction)continue;
  if(q.t=='guard'){if(q.persistentDefense){if(o.on[q.id])continue;if(q.defenseLayer=='external'){const p=adjustedPowers(at,t,q);if(threat&&p.attack<=p.defense)r.push({n:'Ativar '+q.n,cost:0,kind:'guard',tech:q})}else if(!t.directHp&&!t.piercesBodyArmor&&at>defOf(o)&&defOf(o)+q.guardDef>=at)r.push({n:'Ativar '+q.n,cost:0,kind:'guard',tech:q});continue}
   if(q.defenseLayer=='external'){const p=adjustedPowers(at,t,q);if(threat&&p.attack<=p.defense)r.push({n:'Defender com '+q.n,cost:0,kind:'guard',tech:q});continue}
   if(!t.directHp&&!t.piercesBodyArmor&&at>defOf(o)&&defOf(o)+q.guardDef>=at&&!why(o,f,q))r.push({n:'Defender com '+q.n,cost:0,kind:'guard',tech:q});continue}
  if(q.t=='sus'){const d=SUS[q.s].d;if((t.susanooDefense&&q.s>=4)||(threat&&d>=at))r.push({n:'Defender com '+q.n,cost:0,kind:'defense',tech:q,againstIzanami:!!(t.izanami&&q.s>=4)})}
  const b=MOD[q.id]?.b;if(q.t=='mode'&&o.key=='naruto'&&b?.def&&threat){const nd=o.mx.def+b.def,nh=o.cur.hp+(b.hp||0);if((!t.directHp&&nd>=at)||nh>at)r.push({n:'Ativar '+q.n+' para defender',cost:0,kind:'defense',tech:q})}
  if(q.id=='yata'&&threat&&t.frontal!==false)r.push({n:'Ativar Espelho de Yata',kind:'yata-activate',tech:q,cost:cst(o,q,'ck')+cst(o,q,'ag'),desc:'Ativação e empunhadura custam CK 20.000 + AG 20.000; anula o golpe frontal.'});
 }
 if(canReact&&o.on.yata&&t.frontal!==false)r.push({n:'Bloquear com Espelho de Yata',kind:'yata',desc:'Anula ataques frontais enquanto o escudo está ativo.'});return r}
export function attack(f,o,t){const G=S.G;for(const k of['ck','ag','hp'])if(t[k])f.cur[k]-=cst(f,t,k);
 if(t.followupId){f.cd[t.followupId]=Math.max(f.cd[t.followupId]||0,cooldownOf(CH[f.key].T.find(q=>q.id==t.followupId)||{})+1);if(t.consumeClone&&f.cloneCount){f.cloneCount--;log(0,`${f.n} consome 1 Clone das Sombras como executor.`)}}
 const supplementary=!!(t.genjutsu||t.supplementary);if(t.genjutsu)f.genjutsuUsed=1;else if(!supplementary)f.atk=1;
 f.use[t.id]=(f.use[t.id]||0)+1;const cd=cooldownOf(t);if(cd)f.cd[t.id]=cd+1;
 if(t.id=='kunaiThrow')delete f.on.kunai;
 const consumedSide=t.eyeSide||(t.consumesEye==='nextAvailable'?(f.eyes.left?'left':f.eyes.right?'right':null):null);if(t.consumesEye&&consumedSide&&loseEye(f,consumedSide,!!(t.mangPower||t.mg)))log(0,`${f.n} perde os poderes do olho ${consumedSide} durante o restante desta luta.`);
 log(0,`${f.n} usa ${t.n}!${t.chatDesc||t.desc?' — '+(t.chatDesc||t.desc):''}`);
 const end=()=>{S.render();if(supplementary){if(!f.h)S.schedule(()=>{if(!chk()&&S.continueTurn)S.continueTurn()},700);return}S.schedule(()=>{if(!chk())S.endTurn()},700)};
 if(t.t=='disc'){const d=1+Math.floor(Math.random()*8);log(0,`Discurso: rolou ${d} (precisa ≤6).`);if(d<=6){G.over=1;G.msg=`${f.n} convenceu ${o.n} e vence por W.O.!`;log(1,G.msg);S.render();return}return end()}
 const at=val(t.atk,f)+(t.fis?f.mx.atk:0)+(t.kunaiBonus&&f.on.kunai?t.kunaiBonus:0),opts=escOpts(f,o,t);let clonesResolved=false;
 if(!t.genjutsu&&(t.maxTargets||1)>1&&o.cloneCount){const intercepted=Math.min(o.cloneCount,t.maxTargets);o.cloneCount-=intercepted;clonesResolved=true;log(0,`${o.n}: ${intercepted} Clone${intercepted>1?'s':''} das Sombras recebem alvos próprios da técnica e desaparecem. Restam ${o.cloneCount}.`);if(intercepted>=t.maxTargets){log(0,`${t.n} atingiu somente clones.`);return end()}}
 if(t.genjutsu&&t.maxTargets&&o.cloneCount){const intercepted=Math.min(o.cloneCount,t.maxTargets);o.cloneCount-=intercepted;clonesResolved=true;log(0,`${o.n}: ${intercepted} Clone${intercepted>1?'s':''} das Sombras ${intercepted>1?'recebem':'recebe'} o Genjutsu e desaparecem. Restam ${o.cloneCount}.`);if(intercepted>=t.maxTargets){log(0,`${t.n} foi interceptada pelos clones.`);return end()}}
 if(t.susanooDefense&&o.sus>=4){log(0,`${o.n} já está protegido pelo Susanoo Corpo Completo; Izanami não o atinge.`);return end()}
 const hit=(defender,choice)=>{
  const targets=Math.max(1,t.maxTargets||1),clones=clonesResolved?0:Math.min(defender.cloneCount,targets);
  if(clones){defender.cloneCount-=clones;log(0,`${defender.n}: ${clones} Clone${clones>1?'s':''} das Sombras ${clones>1?'recebem':'recebe'} o efeito e desaparecem. Restam ${defender.cloneCount}.`)}
  if(clones>=targets){log(0,`${t.n} foi interceptada pelos clones.`);return}
  const attackElements=elementsOf(t),immune=elementalImmunities(defender,t);if(isCompletelyImmune(attackElements,immune)){log(0,`${defender.n} é imune a todas as naturezas elementais de ${t.n}; nenhum componente causa dano.`);return}
  if(t.blindTurns){defender.on.blinded=t.blindTurns;log(0,`${defender.n} tem a visão/sensoriamento prejudicado por ${t.blindTurns} turnos.`);return}
  if(t.distraction){defender.on.distracted=2;defender.on.surprised=2;log(0,`${defender.n} é distraído e fica vulnerável durante a oportunidade seguinte.`);return}
  if(t.genjutsu){if(!t.specificGenjutsuEscapes&&!t.noDojutsuEscape&&((t.visual&&defender.on.hearing)||defender.on.shar||defender.on.mang||defender.on.rinnegan)){log(0,`${defender.n} evita o Genjutsu com seu sensor ou Doujutsu.`);return}
   if(t.izanami){defender.izanamiTrapped=true;defender.izanamiLosses=0;log(0,`${defender.n} é preso no loop do Izanami. O loop não causa dano nem o protege; no início de cada turno, rola d8 para tentar se libertar.`);return}
   if(t.controlledTurns){defender.controlled=t.controlledTurns;defender.controlDamage=t.controlDamage||0;log(0,`${defender.n} é incapacitado por ${t.controlledTurns} turnos${defender.controlDamage?' e sofrerá '+fmt(defender.controlDamage)+' de dano por turno':''}.`)}
   else{const duration=t.vulnerableTurns||2;defender.on.surprised=duration+(t.vulnerableTurns?1:0);log(0,`${defender.n} é pego pelo Genjutsu e fica vulnerável a dano direto no HP por ${duration} ${duration==1?'turno':'rodadas'}.`)}return}
  let power=at;const usable=nonImmuneElements(attackElements,immune),reactive=choice?.kind=='guard'&&!choice.tech.persistentDefense?choice.tech:null;
  if(reactive?.defenseLayer=='external'){const p=adjustedPowers(power,{...t,elements:usable},reactive);power=p.attack;if(power<=p.defense){log(0,`${reactive.n} bloqueia o golpe; ATK elemental efetivo ${fmt(power)} não supera a DEF ${fmt(p.defense)}.`);return}log(0,`${reactive.n} é superada pelo ataque; a técnica prossegue.`)}
  const shield=activeExternalShield(defender);if(shield&&!t.ignoreExternal){const p=adjustedPowers(power,{...t,elements:usable},shield);power=p.attack;if(power<=p.defense){log(0,`${shield.n} bloqueia o golpe; ATK efetivo ${fmt(power)} não supera a DEF ${fmt(p.defense)}.`);return}delete defender.on[shield.id];log(0,`${shield.n} é destruída: recebeu potência ${fmt(power)}, superior à sua DEF ${fmt(p.defense)}.`)}
  const armor=CH[defender.key].T.find(q=>q.persistentDefense&&q.defenseLayer=='body'&&defender.on[q.id]);if(armor&&(t.piercesBodyArmor||(t.armament&&armor.breakOnArmament))){delete defender.on[armor.id];log(0,`${armor.n} é burlado/quebrado por ${t.n}.`)}else if(armor&&power>armor.guardDef){delete defender.on[armor.id];log(0,`${armor.n} é destruído: ATK ${fmt(power)} supera sua DEF ${fmt(armor.guardDef)}.`)}
  const external=!!defender.sus,bodyGuard=choice?.kind=='guard'&&choice.tech.defenseLayer!='external'?choice.tech.guardDef:0,d=defOf(defender)+bodyGuard,bypass=(t.directHp&&(t.ignoreExternal||!external))||(!external&&defender.on.surprised),surpriseMult=!!(t.surprise&&CH[defender.key].surpriseVulnerability)?1.25:1;let hitLanded=false,damageDealt=0;
  if(bypass){damageDealt=Math.round(power*surpriseMult);defender.cur.hp-=damageDealt;hitLanded=true;log(0,`${defender.n} sofre ${fmt(damageDealt)} de dano direto no HP${t.directHp?' (ignora DEF corporal)':' (vulnerável pelo Genjutsu)'}${surpriseMult>1?' — Irmão do Gênio: +25% após defesa':''}.`)}
  else if(t.passDef&&!external){damageDealt=Math.round(power*surpriseMult);defender.cur.hp-=damageDealt;hitLanded=true;log(0,`${defender.n} sofre ${fmt(damageDealt)} de dano; a técnica passa pela DEF corporal.`)}
  else if(power>d){damageDealt=Math.round(power*surpriseMult);defender.cur.hp-=damageDealt;hitLanded=true;log(0,`${defender.n} sofre ${fmt(damageDealt)} de dano (ATK ${fmt(power)} > DEF ${fmt(d)})${surpriseMult>1?' — Irmão do Gênio: +25% após defesa':''}.`)}
  else log(0,`Sem dano: ATK ${fmt(power)} não supera a DEF ${fmt(d)}.`)
  if(hitLanded&&CH[f.key].prideOfProdigy&&f.prideTriggeredTurn!==f.turns){f.prideTriggeredTurn=f.turns;if(Math.random()<.2){const bonus=Math.floor(damageDealt*.25);defender.cur.hp-=bonus;log(0,`Orgulho do Prodígio: Sasuke converte seu acerto em ${fmt(bonus)} de dano adicional ao HP (25% do dano mitigado).`)}}
  if(t.controlledTurns&&(hitLanded||!at)&&defender.cur.hp>0){defender.controlled=Math.max(defender.controlled,t.controlledTurns);defender.immobilizedThisTurn=true;defender.controlDamage=t.controlDamage||0;log(0,`${defender.n} fica incapacitado por ${t.controlledTurns} turnos; só poderá usar técnicas instantâneas ou sem selos se a ficha permitir.`)}
 };
 const res=c=>{G.pend=null;let avoided=false;
  if(c&&(c.kind=='genjutsu-kai'||c.kind=='genjutsu-kai-exact')){o.cur.ck-=c.cost;avoided=true;log(0,`${o.n} escapa com ${c.n}, gastando ${fmt(c.cost)} CK para cancelar o Genjutsu.`)}
  else if(c&&c.kind=='genjutsu-escape'){avoided=true;log(0,`${o.n} evita o Genjutsu pelas condições de escape da ficha.`)}
  else if(c&&c.kind=='escape'){o.cur.ck-=c.cost;o.cur.ag-=c.ag||0;if(c.kaw)o.use.kaw=(o.use.kaw||0)+1;log(0,`${o.n} escapa com ${c.n}${c.kaw?' ('+o.use.kaw+'/5 usos)':''}.`)}
  else if(c&&c.kind=='block'){o.cur.ag-=c.ag;log(0,`${o.n} bloqueia o armamento com a Kunai. Agilidade −${c.ag}.`)}
  else if(c&&c.kind=='mega-roar-block'){o.cur.ck-=c.cost;o.use[c.tech.id]=(o.use[c.tech.id]||0)+1;o.cd[c.tech.id]=cooldownOf(c.tech)+1;log(0,`${o.n} bloqueia o projétil com Mega Rugido; CK −${fmt(c.cost)}.`)}
  else if(c&&c.kind=='yata')log(0,`${o.n} anula o ataque frontal com o Espelho de Yata.`);
  else if(c&&c.kind=='yata-activate'){act(o,c.tech,f);log(0,`${o.n} ativa o Espelho de Yata e anula o golpe frontal.`)}
  else if(!avoided){if(c&&(c.kind=='defense'||c.kind=='guard')){if(c.kind=='defense'){if(c.tech.grp){const previous=Object.keys(o.on).find(k=>MOD[k]&&CH[o.key].T.some(x=>x.id==k&&x.grp));if(previous)off(o,previous)}act(o,c.tech,f);if(t.izanami&&c.tech.t=='sus'&&c.tech.s>=4){avoided=true;log(0,`${o.n} ergue o Susanoo Corpo Completo e bloqueia Izanami.`)}else log(0,`${o.n} reage ativando uma defesa.`)}else act(o,c.tech,f)}if(!avoided)hit(o,c)}
  end()};
 if(!opts.length)return res(null);
 if(o.h){G.pend={opts,cb:res,at,t};S.render()}else res(aiEsc(o,opts,at,t))}
export function aiEsc(o,opts,at,t={}){const loopDefense=opts.find(x=>x.againstIzanami);if(loopDefense)return loopDefense;const genjutsu=opts.filter(x=>x.kind=='genjutsu-escape'||x.kind=='genjutsu-kai'||x.kind=='genjutsu-kai-exact');if(genjutsu.length)return genjutsu.slice().sort((a,b)=>(a.cost||0)-(b.cost||0))[0];const dmg=estimateDamage(o,at,t);if(!dmg)return null;const d=o.diff,r=Math.random();if(d==0&&r>.3)return null;if(d==1&&r>.7)return null;if(d==2&&dmg<o.mx.hp*.03&&opts.every(x=>x.cost>0))return null;return opts.filter(x=>['escape','defense','guard','block','yata-activate','yata','mega-roar-block'].includes(x.kind)).slice().sort((a,b)=>(a.cost||0)-(b.cost||0))[0]||null}
f(!t.specificGenjutsuEscapes&&!t.noDojutsuEscape&&((t.visual&&defender.on.hearing)||defender.on.shar||defender.on.mang||defender.on.rinnegan)){log(0,`${defender.n} evita o Genjutsu com seu sensor ou Doujutsu.`);return}
   if(t.izanami){defender.izanamiTrapped=true;defender.izanamiLosses=0;log(0,`${defender.n} é preso no loop do Izanami. O loop não causa dano nem o protege; no início de cada turno, rola d8 para tentar se libertar.`);return}
   if(t.controlledTurns){defender.controlled=t.controlledTurns;defender.controlDamage=t.controlDamage||0;log(0,`${defender.n} é incapacitado por ${t.controlledTurns} turnos${defender.controlDamage?' e sofrerá '+fmt(defender.controlDamage)+' de dano por turno':''}.`)}
   else{const duration=t.vulnerableTurns||2;defender.on.surprised=duration+(t.vulnerableTurns?1:0);log(0,`${defender.n} é pego pelo Genjutsu e fica vulnerável a dano direto no HP por ${duration} ${duration==1?'turno':'rodadas'}.`)}return}
  let power=at;const usable=nonImmuneElements(attackElements,immune),reactive=choice?.kind=='guard'&&!choice.tech.persistentDefense?choice.tech:null;
  if(reactive?.defenseLayer=='external'){const p=adjustedPowers(power,{...t,elements:usable},reactive);power=p.attack;if(power<=p.defense){log(0,`${reactive.n} bloqueia o golpe; ATK elemental efetivo ${fmt(power)} não supera a DEF ${fmt(p.defense)}.`);return}log(0,`${reactive.n} é superada pelo ataque; a técnica prossegue.`)}
  const shield=activeExternalShield(defender);if(shield&&!t.ignoreExternal){const p=adjustedPowers(power,{...t,elements:usable},shield);power=p.attack;if(power<=p.defense){log(0,`${shield.n} bloqueia o golpe; ATK efetivo ${fmt(power)} não supera a DEF ${fmt(p.defense)}.`);return}delete defender.on[shield.id];log(0,`${shield.n} é destruída: recebeu potência ${fmt(power)}, superior à sua DEF ${fmt(p.defense)}.`)}
  const armor=CH[defender.key].T.find(q=>q.persistentDefense&&q.defenseLayer=='body'&&defender.on[q.id]);if(armor&&(t.piercesBodyArmor||(t.armament&&armor.breakOnArmament))){delete defender.on[armor.id];log(0,`${armor.n} é burlado/quebrado por ${t.n}.`)}else if(armor&&power>armor.guardDef){delete defender.on[armor.id];log(0,`${armor.n} é destruído: ATK ${fmt(power)} supera sua DEF ${fmt(armor.guardDef)}.`)}
  const external=!!defender.sus,bodyGuard=choice?.kind=='guard'&&choice.tech.defenseLayer!='external'?choice.tech.guardDef:0,d=defOf(defender)+bodyGuard,bypass=(t.directHp&&(t.ignoreExternal||!external))||(!external&&defender.on.surprised),surpriseMult=!!(t.surprise&&CH[defender.key].surpriseVulnerability)?1.25:1;let hitLanded=false,damageDealt=0;
  if(bypass){damageDealt=Math.round(power*surpriseMult);defender.cur.hp-=damageDealt;hitLanded=true;log(0,`${defender.n} sofre ${fmt(damageDealt)} de dano direto no HP${t.directHp?' (ignora DEF corporal)':' (vulnerável pelo Genjutsu)'}${surpriseMult>1?' — Irmão do Gênio: +25% após defesa':''}.`)}
  else if(t.passDef&&!external){damageDealt=Math.round(power*surpriseMult);defender.cur.hp-=damageDealt;hitLanded=true;log(0,`${defender.n} sofre ${fmt(damageDealt)} de dano; a técnica passa pela DEF corporal.`)}
  else if(power>d){damageDealt=Math.round(power*surpriseMult);defender.cur.hp-=damageDealt;hitLanded=true;log(0,`${defender.n} sofre ${fmt(damageDealt)} de dano (ATK ${fmt(power)} > DEF ${fmt(d)})${surpriseMult>1?' — Irmão do Gênio: +25% após defesa':''}.`)}
  else log(0,`Sem dano: ATK ${fmt(power)} não supera a DEF ${fmt(d)}.`)
  if(hitLanded&&CH[f.key].prideOfProdigy&&f.prideTriggeredTurn!==f.turns){f.prideTriggeredTurn=f.turns;if(Math.random()<.2){const bonus=Math.floor(damageDealt*.25);defender.cur.hp-=bonus;log(0,`Orgulho do Prodígio: Sasuke converte seu acerto em ${fmt(bonus)} de dano adicional ao HP (25% do dano mitigado).`)}}
  if(t.controlledTurns&&(hitLanded||!at)&&defender.cur.hp>0){defender.controlled=Math.max(defender.controlled,t.controlledTurns);defender.immobilizedThisTurn=true;defender.controlDamage=t.controlDamage||0;log(0,`${defender.n} fica incapacitado por ${t.controlledTurns} turnos; só poderá usar técnicas instantâneas ou sem selos se a ficha permitir.`)}
 };
 const res=c=>{G.pend=null;let avoided=false;
  if(c&&(c.kind=='genjutsu-kai'||c.kind=='genjutsu-kai-exact')){o.cur.ck-=c.cost;avoided=true;log(0,`${o.n} escapa com ${c.n}, gastando ${fmt(c.cost)} CK para cancelar o Genjutsu.`)}
  else if(c&&c.kind=='genjutsu-escape'){avoided=true;log(0,`${o.n} evita o Genjutsu pelas condições de escape da ficha.`)}
  else if(c&&c.kind=='escape'){o.cur.ck-=c.cost;o.cur.ag-=c.ag||0;if(c.kaw)o.use.kaw=(o.use.kaw||0)+1;log(0,`${o.n} escapa com ${c.n}${c.kaw?' ('+o.use.kaw+'/5 usos)':''}.`)}
  else if(c&&c.kind=='block'){o.cur.ag-=c.ag;log(0,`${o.n} bloqueia o armamento com a Kunai. Agilidade −${c.ag}.`)}
  else if(c&&c.kind=='mega-roar-block'){o.cur.ck-=c.cost;o.use[c.tech.id]=(o.use[c.tech.id]||0)+1;o.cd[c.tech.id]=cooldownOf(c.tech)+1;log(0,`${o.n} bloqueia o projétil com Mega Rugido; CK −${fmt(c.cost)}.`)}
  else if(c&&c.kind=='yata')log(0,`${o.n} anula o ataque frontal com o Espelho de Yata.`);
  else if(c&&c.kind=='yata-activate'){act(o,c.tech,f);log(0,`${o.n} ativa o Espelho de Yata e anula o golpe frontal.`)}
  else if(!avoided){if(c&&(c.kind=='defense'||c.kind=='guard')){if(c.kind=='defense'){if(c.tech.grp){const previous=Object.keys(o.on).find(k=>MOD[k]&&CH[o.key].T.some(x=>x.id==k&&x.grp));if(previous)off(o,previous)}act(o,c.tech,f);if(t.izanami&&c.tech.t=='sus'&&c.tech.s>=4){avoided=true;log(0,`${o.n} ergue o Susanoo Corpo Completo e bloqueia Izanami.`)}else log(0,`${o.n} reage ativando uma defesa.`)}else act(o,c.tech,f)}if(!avoided)hit(o,c)}
  end()};
 if(!opts.length)return res(null);
 if(o.h){G.pend={opts,cb:res,at,t};S.render()}else res(aiEsc(o,opts,at,t))}
export function aiEsc(o,opts,at,t={}){const loopDefense=opts.find(x=>x.againstIzanami);if(loopDefense)return loopDefense;const genjutsu=opts.filter(x=>x.kind=='genjutsu-escape'||x.kind=='genjutsu-kai'||x.kind=='genjutsu-kai-exact');if(genjutsu.length)return genjutsu.slice().sort((a,b)=>(a.cost||0)-(b.cost||0))[0];const dmg=estimateDamage(o,at,t);if(!dmg)return null;const d=o.diff,r=Math.random();if(d==0&&r>.3)return null;if(d==1&&r>.7)return null;if(d==2&&dmg<o.mx.hp*.03&&opts.every(x=>x.cost>0))return null;return opts.filter(x=>['escape','defense','guard','block','yata-activate','yata','mega-roar-block'].includes(x.kind)).slice().sort((a,b)=>(a.cost||0)-(b.cost||0))[0]||null}
,`${reactive.n} bloqueia o golpe; ATK elemental efetivo ${fmt(power)} não supera a DEF ${fmt(p.defense)}.`);return}log(0,`${reactive.n} é superada pelo ataque; a técnica prossegue.`)}
  const shield=activeExternalShield(defender);if(shield&&!t.ignoreExternal){const p=adjustedPowers(power,{...t,elements:usable},shield);power=p.attack;if(power<=p.defense){log(0,`${shield.n} bloqueia o golpe; ATK efetivo ${fmt(power)} não supera a DEF ${fmt(p.defense)}.`);return}delete defender.on[shield.id];log(0,`${shield.n} é destruída: recebeu potência ${fmt(power)}, superior à sua DEF ${fmt(p.defense)}.`)}
  const armor=CH[defender.key].T.find(q=>q.persistentDefense&&q.defenseLayer=='body'&&defender.on[q.id]);if(armor&&(t.piercesBodyArmor||(t.armament&&armor.breakOnArmament))){delete defender.on[armor.id];log(0,`${armor.n} é burlado/quebrado por ${t.n}.`)}else if(armor&&power>armor.guardDef){delete defender.on[armor.id];log(0,`${armor.n} é destruído: ATK ${fmt(power)} supera sua DEF ${fmt(armor.guardDef)}.`)}
  const external=!!defender.sus,bodyGuard=choice?.kind=='guard'&&choice.tech.defenseLayer!='external'?choice.tech.guardDef:0,d=defOf(defender)+bodyGuard,bypass=(t.directHp&&(t.ignoreExternal||!external))||(!external&&defender.on.surprised),surpriseMult=!!(t.surprise&&CH[defender.key].surpriseVulnerability)?1.25:1;let hitLanded=false,damageDealt=0;
  if(bypass){damageDealt=Math.round(power*surpriseMult);defender.cur.hp-=damageDealt;hitLanded=true;log(0,`${defender.n} sofre ${fmt(damageDealt)} de dano direto no HP${t.directHp?' (ignora DEF corporal)':' (vulnerável pelo Genjutsu)'}${surpriseMult>1?' — Irmão do Gênio: +25% após defesa':''}.`)}
  else if(t.passDef&&!external){damageDealt=Math.round(power*surpriseMult);defender.cur.hp-=damageDealt;hitLanded=true;log(0,`${defender.n} sofre ${fmt(damageDealt)} de dano; a técnica passa pela DEF corporal.`)}
  else if(power>d){damageDealt=Math.round(power*surpriseMult);defender.cur.hp-=damageDealt;hitLanded=true;log(0,`${defender.n} sofre ${fmt(damageDealt)} de dano (ATK ${fmt(power)} > DEF ${fmt(d)})${surpriseMult>1?' — Irmão do Gênio: +25% após defesa':''}.`)}
  else log(0,`Sem dano: ATK ${fmt(power)} não supera a DEF ${fmt(d)}.`)
  if(hitLanded&&CH[f.key].prideOfProdigy&&f.prideTriggeredTurn!==f.turns){f.prideTriggeredTurn=f.turns;if(Math.random()<.2){const bonus=Math.floor(damageDealt*.25);defender.cur.hp-=bonus;log(0,`Orgulho do Prodígio: Sasuke converte seu acerto em ${fmt(bonus)} de dano adicional ao HP (25% do dano mitigado).`)}}
  if(t.controlledTurns&&(hitLanded||!at)&&defender.cur.hp>0){defender.controlled=Math.max(defender.controlled,t.controlledTurns);defender.immobilizedThisTurn=true;defender.controlDamage=t.controlDamage||0;log(0,`${defender.n} fica incapacitado por ${t.controlledTurns} turnos; só poderá usar técnicas instantâneas ou sem selos se a ficha permitir.`)}
 };
 const res=c=>{G.pend=null;let avoided=false;
  if(c&&c.kind=='genjutsu-kai'){o.cur.ck-=c.cost;avoided=true;log(0,`${o.n} escapa com ${c.n}, gastando ${fmt(c.cost)} CK — mais que os ${fmt(t.ck)} CK do Genjutsu.`)}
  else if(c&&c.kind=='genjutsu-escape'){avoided=true;log(0,`${o.n} evita o Genjutsu pelas condições de escape da ficha.`)}
  else if(c&&c.kind=='escape'){o.cur.ck-=c.cost;o.cur.ag-=c.ag||0;if(c.kaw)o.use.kaw=(o.use.kaw||0)+1;log(0,`${o.n} escapa com ${c.n}${c.kaw?' ('+o.use.kaw+'/5 usos)':''}.`)}
  else if(c&&c.kind=='block'){o.cur.ag-=c.ag;log(0,`${o.n} bloqueia o armamento com a Kunai. Agilidade −${c.ag}.`)}
  else if(c&&c.kind=='yata')log(0,`${o.n} anula o ataque frontal com o Espelho de Yata.`);
  else if(c&&c.kind=='yata-activate'){act(o,c.tech,f);log(0,`${o.n} ativa o Espelho de Yata e anula o golpe frontal.`)}
  else if(!avoided){if(c&&(c.kind=='defense'||c.kind=='guard')){if(c.kind=='defense'){if(c.tech.grp){const previous=Object.keys(o.on).find(k=>MOD[k]&&CH[o.key].T.some(x=>x.id==k&&x.grp));if(previous)off(o,previous)}act(o,c.tech,f);if(t.izanami&&c.tech.t=='sus'&&c.tech.s>=4){avoided=true;log(0,`${o.n} ergue o Susanoo Corpo Completo e bloqueia Izanami.`)}else log(0,`${o.n} reage ativando uma defesa.`)}else act(o,c.tech,f)}if(!avoided)hit(o,c)}
  end()};
 if(!opts.length)return res(null);
 if(o.h){G.pend={opts,cb:res,at,t};S.render()}else res(aiEsc(o,opts,at,t))}
export function aiEsc(o,opts,at,t={}){const loopDefense=opts.find(x=>x.againstIzanami);if(loopDefense)return loopDefense;const genjutsu=opts.filter(x=>x.kind=='genjutsu-escape'||x.kind=='genjutsu-kai');if(genjutsu.length)return genjutsu.slice().sort((a,b)=>(a.cost||0)-(b.cost||0))[0];const dmg=estimateDamage(o,at,t);if(!dmg)return null;const d=o.diff,r=Math.random();if(d==0&&r>.3)return null;if(d==1&&r>.7)return null;if(d==2&&dmg<o.mx.hp*.03&&opts.every(x=>x.cost>0))return null;return opts.filter(x=>['escape','defense','guard','block','yata-activate','yata'].includes(x.kind)).slice().sort((a,b)=>(a.cost||0)-(b.cost||0))[0]||null}

import {positionOf} from './arena.js';
import {addSummon,activeSummonsOf,dismissSummonWithCooldown} from './units.js';
import {SUMMONS} from '../data/summons.js';
import {CH} from '../data/characters.js';
import {syncFighterPosition} from './movement.js';
// Ativação/desativação de modos, custos contínuos e passagem de rodada
import {MOD,SUS} from '../data/shared/modes.js';
import {FLAG} from '../data/shared/flags.js';
import {S,log,cst,why} from './rules.js';
import {createCopiedTechnique,rememberObservedElementalTechnique} from './sharingan-copy.js';
import {recordAdaptiveMatch} from './ai-adaptive.js';
import {markVisualEvent} from './visual-events.js';
import {advanceArenaCycle} from './arena.js';
export function setMode(f,id,on,durationOverride){const b=MOD[id].b,s=on?1:-1;
 // Formas Bijū substituem ATK/DEF; a base fica em f.ovr. Só uma forma por vez.
 const set=MOD[id].set;
 if(set){if(on){for(const k in f.on)if(k!==id&&MOD[k]?.set)delete f.on[k];f.ovr=f.ovr||{atk:f.mx.atk,def:f.mx.def};f.mx.atk=f.mx.def=set}
  else if(f.ovr){Object.assign(f.mx,f.ovr);delete f.ovr}}
 for(const k in b){const box=f.ovr&&(k=='atk'||k=='def')?f.ovr:f.mx;box[k]+=s*b[k];if(k!='atk'&&k!='def'){if(on)f.cur[k]+=b[k];else f.cur[k]=Math.min(f.cur[k],f.mx[k])}}
 if(on)f.on[id]=durationOverride??MOD[id].t??99;else delete f.on[id]}
export function off(f,id){if(MOD[id]){setMode(f,id,0);if(id=='kyuMinato')for(const k in f.on)if(MOD[k]?.set)setMode(f,k,0);if(id=='sabio'){f.cd.sabio=Math.max(f.cd.sabio||0,(MOD[id].cooldown||0)+1);if(f.on.sensorSabio){delete f.on.sensorSabio;log(0,`${f.n} desativa Sensor Sábio junto com o Modo Sábio.`)}}}else if(id=='sus')f.sus=0;else{delete f.on[id];if(id=='mang'&&f.sus)f.sus=0}}
export function act(f,t,o){if(t.fx){if(why(f,o,t)||f.cd[t.id]>0)return;const G=S.G;
  for(const k of ['ck','ag'])if(t[k])f.cur[k]-=cst(f,t,k);
  f.use[t.id]=(f.use[t.id]||0)+1;if(t.cd)f.cd[t.id]=t.cd+1;
  const mate=G.duo?.units.find(u=>u!==f&&u.duoTeam===f.duoTeam&&!u.out);
  if(t.fx==='transferencia')mate.cur.ck=Math.min(mate.mx.ck,mate.cur.ck+t.ck);
  if(t.fx==='recuperacao'&&!mate.noHeal&&!mate.amaterasu)for(const k of ['ck','hp'])mate.cur[k]=Math.min(mate.mx[k],mate.cur[k]+20000);
  if(t.fx==='apagarMemoria')o.distracted=1;
  if(t.fx==='quatroCantos')for(const u of activeSummonsOf(G,o))if(SUMMONS[u.key]?.species==='toad')dismissSummonWithCooldown(G,o,u,1);
  if(t.fx==='senjutsu'){f.senjutsu=(f.senjutsu??250000)-t.amount;f.senjTurn=(f.senjTurn||0)+t.amount;const k=t.side==='atk'?'senjAtk':'senjDef';f[k]=(f[k]||0)+t.amount*10;log(0,`${f.n} usa ${t.n}. Reserva de Senjutsu: ${f.senjutsu}.`);return}
  if(t.fx==='trigramas')o.trapped=2;
  if(t.fx==='ashinaSeal'){const h=S.G.arena&&positionOf(S.G,o)?.height;if(!h||h==='ground')o.ashina=2;else log(0,`${o.n} está no ar e evita o selo.`)}
  if(t.fx==='influencia')f.infused=1;
  if(t.fx==='clonesMovimento')f.finta=1;
  if(t.fx==='clonesDistracao')f.decoys=t.decoys;
  log(0,`${f.n} usa ${t.n}.`);return}
 if(t.t==='reaper'){if(why(f,o,t))return;f.cur.ck-=cst(f,t,'ck');f.use[t.id]=1;S.G.lastTech={seal:true};S.G.lastFrom=f;o.cur.hp=0;f.reaper=3;log(1,`${f.n} usa ${t.n}: a alma de ${o.n} é selada. ${f.n} tem 2 turnos de vida.`);return}
 if(t.crow){
  if(why(f,o,t))return;
  if(f.on[t.id]){delete f.on[t.id];log(0,`${f.n} desativa ${t.n}.`)}
  else{f.cur.ck-=cst(f,t,'ck');if(t.crow==='distract')o.distracted=1;else f.on[t.id]=99;log(0,`${f.n} usa ${t.n}.`)}
  for(const unit of S.G?.arena?S.G.P:[])syncFighterPosition(S.G,unit,CH[unit.key]?.T);return}
 if(t.t==='summon'){const own=activeSummonsOf(S.G,f).find(x=>x.key===t.summon);if(own){dismissSummonWithCooldown(S.G,f,own,1);log(0,`${f.n} desinvoca ${own.n}.`);return}if(why(f,o,t))return;f.cur.ck-=cst(f,t,'ck');addSummon(S.G,f,SUMMONS[t.summon]);log(0,`${f.n} usa ${t.n}.`);return}resolveAct(f,t,o);if(S.G?.arena)for(const unit of S.G.P)syncFighterPosition(S.G,unit,CH[unit.key]?.T)}
function resolveAct(f,t,o){const G=S.G;const visualKind=t.t=='sus'?'susanoo':t.t=='mode'||(t.t=='flag'&&(t.ocular||t.sensorLevel))?'transform':'activate';markVisualEvent(G,visualKind,f,o,t);rememberObservedElementalTechnique(f,o,t,cst(f,t,'ck'));
 if(t.copyTechnique){const observation=f.observedElementalTechnique,copy=createCopiedTechnique(observation);if(!copy)return;const activationCost=cst(f,t,'ck'),observedCost=observation.ckPaid;f.cur.ck-=activationCost+observedCost;f.copyUsedTurn=f.turns;f.use[t.id]=(f.use[t.id]||0)+1;f.copiedTechniques=f.copiedTechniques||[];f.copiedTechniques.push(copy);log(0,`${f.n} ativa Sharingan Copiar e aprende ${copy.n.replace(/ \(Copiado\)$/,'')} de ${observation.sourceName}; CK −${activationCost.toLocaleString('pt-BR')} da cópia e −${observedCost.toLocaleString('pt-BR')} pelo jutsu observado. A cópia fica disponível até o fim da luta.`);return}
 if(t.t=='guard'&&t.persistentDefense&&f.on[t.id]){delete f.on[t.id];log(0,`${f.n} desativa ${t.n}.`);return}
 if(t.grp&&f.on[t.id]){off(f,t.id);log(0,`${f.n} desativa ${t.n}.`);return}
 if(t.t=='flag'&&(t.ocular||t.sensorLevel)&&f.on[t.id]&&!t.sensorPulse){off(f,t.id);log(0,`${f.n} desativa ${t.n}.`);return}
 for(const k of['ck','ag','hp'])if(t[k])f.cur[k]-=cst(f,t,k);
 f.use[t.id]=(f.use[t.id]||0)+1;
 if(t.t=='equip'){f.on[t.equipFlag||'kunai']=99;log(0,`${f.n} empunha ${t.equipLabel||'uma Kunai'}. Agilidade −${t.ag}.`)}
 else if(t.t=='clone'){const count=t.count||1;f.cloneCount+=count;log(0,`${f.n} cria ${count} Clone${count>1?'s':''} das Sombras. Clones em campo: ${f.cloneCount}/${f.cloneLimit}. Chakra −${t.ck*count}.`)}
 else if(t.t=='sus'){f.sus=t.s;log(0,`${f.n} ativa ${t.n}.${t.chatDesc||t.desc?' '+(t.chatDesc||t.desc):''}`)}
 else if(t.t=='mode'){setMode(f,t.id,1,t.modeDuration);log(0,`${f.n} ativa ${t.n}.${t.chatDesc||t.desc?' '+(t.chatDesc||t.desc):''}`)}
 else if(t.t=='flag'){if(t.hiraishinPrep){const count=Math.min(f.hiraishinPocket||0,Math.max(1,Math.floor(t.count||1)));f.hiraishinTerrain=count;f.hiraishinPocket-=count;log(0,`${f.n} prepara ${count} kunai especiais no campo para o Hiraishin; ${f.hiraishinPocket} ficam no bolso. AG −${cst(f,t,'ag')}.`)}else if(t.hiraishinTransport){f.hiraishinRangeAdvantage=true;f.position=o?.position||f.position;log(0,`${f.n} usa o Deus Voador do Trovão para se teleportar até a marca de ${o.n}; CK −${cst(f,t,'ck')}. A posição é aproximada no duelo 1×1.`)}else{f.on[t.id]=t.turns||99;log(0,`${f.n} ativa ${t.n}.${t.chatDesc||t.desc?' '+(t.chatDesc||t.desc):''}`)}}
 else if(t.t=='guard'&&t.persistentDefense){f.on[t.id]=99;log(0,`${f.n} ativa ${t.n}; DEF ${t.guardDef.toLocaleString('pt-BR')} persistente, sem manutenção.`)}
 else if(t.t=='guard')log(0,`${f.n} usa ${t.n} como defesa reativa neste golpe.`)
 else if(t.t=='restore'){for(const k in t.restore)f.cur[k]=Math.min(f.mx[k],f.cur[k]+t.restore[k]);log(0,`${f.n} usa ${t.n} e restaura ${Object.entries(t.restore).map(([k,v])=>`${k.toUpperCase()} ${cst(f,{[k]:v},k).toLocaleString('pt-BR')}`).join(' e ')} (sem superar os máximos).`)}
 else if(t.t=='massacre'){const count=o.cloneCount;o.cloneCount=0;log(0,`${f.n} dispara Massacre instantaneamente; ${count} Clone${count==1?'':'s'} das Sombras com DEF ${o.cloneDef.toLocaleString('pt-BR')} são dissipados. (1/1 uso)`)}
 else if(t.t=='koto'){f.on.koto=99;o.koto=1;o.kmark=1;f.kn=1;log(0,`${f.n} prende ${o.n} no Kotoamatsukami! ${o.n} não poderá atacar no próximo turno.`)}}
export function upkeep(f){const l=[];for(const id in f.on){const u=MOD[id]?MOD[id].up:FLAG[id]&&FLAG[id].up;if(u)l.push([id,u,MOD[id]?MOD[id].n:FLAG[id].n])}
 if(f.sus)l.push(['sus',SUS[f.sus].up,'Susanoo']);
 for(const[id,u,n]of l){const hp=u.hp||0;if((hp&&f.cur.hp<=hp)||(u.ck&&f.cur.ck<=u.ck)){off(f,id);if(id=='prev')f.cd.prev=3;log(0,`${n} de ${f.n} se desfaz por falta de recursos.`)}
  else{f.cur.hp-=hp;if(u.ck)f.cur.ck-=u.ck}}
}
export function tick(){const G=S.G;for(const f of G.duo?G.duo.units.filter(u=>!u.out&&u.cur.hp>0):G.P){for(const id in f.on)if(f.on[id]<99){if(--f.on[id]<=0){off(f,id);if(id=='rastro')f.cd.rastro=6;log(0,`${FLAG[id]?.n||MOD[id]?.n||id} de ${f.n} terminou.`)}}
 for(const k in f.cd)if(f.cd[k]>0)f.cd[k]--}
 {const cycle=G.arena?advanceArenaCycle(G):null;if(cycle==='recovered')log(0,'O solo da arena se recuperou e volta a ficar utilizável.');else if(cycle==='counting')log(0,`O solo da arena segue destruído: faltam ${G.arena.terrain.cyclesLeft} ciclo(s) completo(s) para se recuperar.`)}
 if(G.duo)for(const unit of G.duo.units)syncFighterPosition(G,unit,CH[unit.key]?.T);
 G.round++;if(G.round>40&&G.duo){const hp=[0,1].map(t=>G.duo.units.filter(u=>u.duoTeam===t&&!u.out).reduce((s,u)=>s+Math.max(0,u.cur.hp)/u.mx.hp,0));G.over=1;G.round=40;G.winnerSlot=hp[0]==hp[1]?null:hp[0]>hp[1]?0:1;G.msg=G.winnerSlot==null?'Empate: limite de 40 rodadas.':`Dupla ${G.winnerSlot+1} vence por pontos após 40 rodadas.`;log(1,G.msg);S.render();return}
 if(G.round>40){const[a,b]=G.P,pa=a.cur.hp/a.mx.hp,pb=b.cur.hp/b.mx.hp;G.over=1;G.round=40;G.winnerSlot=pa==pb?null:pa>pb?0:1;G.msg=pa==pb?'Empate: limite de 40 rodadas.':(pa>pb?a:b).n+' vence por pontos (maior % de HP após 40 rodadas).';log(1,G.msg);recordAdaptiveMatch(G,S.SEL);S.render()}}

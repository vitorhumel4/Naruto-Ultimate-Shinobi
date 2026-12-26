import {renderDuo} from './ui/duo.js';
import {areaHit} from './engine/combat.js';
import {canHitSize} from './engine/units.js';
import {activeSummonsOf} from './engine/units.js';
import {attackSummon} from './engine/combat.js';
// Interface e ponto de entrada
import {CH} from './data/characters.js';
import {S,fmt,cur,defOf,why,cst,upOf} from './engine/rules.js';
import {start,schedule,aiTurn,setBattleSpeed,remainingDelay} from './engine/battle.js';
import {act} from './engine/effects.js';
import {attack,destroyTerrainByTechnique} from './engine/combat.js';
import {canChooseTerrainDestruction,positionOf} from './engine/arena.js';
import {chk} from './engine/rules.js';
import {endTurn} from './engine/battle.js';
import {log} from './engine/rules.js';
import {selectionScreen} from './selection-screen.js';
import {renderBattleScreen} from './battle-screen.js';
import {createBattleSound} from './ui/battle-audio.js';
const $=s=>document.querySelector(s);
let selectedTechniqueId=null,selectedActionTab='offensive',logExpanded=true,renderedTurnKey='';
const battleSound=createBattleSound();
function startGame(){battleSound.unlock();start()}
function toggleSound(){battleSound.toggle();render()}
function go(i){const G=S.G,t=G.ui[i],f=G.P[0],o=G.P[1];if(!f.h||!t||G.pend||G.over||cur()!==f||why(f,o,t))return;
 if(t.ambush){const choices=CH[f.key].T.filter(q=>q.id==='taifis'||q.t==='atk'&&!q.genjutsu&&!q.ambush&&!why(f,o,q));if(!choices.length)return;const names=choices.map((q,n)=>`${n+1}. ${q.n}`).join('\n'),raw=window.prompt(`Escolha o golpe executado no Ataque Inesperado:\n${names}`, '1');if(raw===null)return;const selected=choices[Number(raw)-1];if(!selected){window.alert('Escolha inválida.');return}const clone=f.cloneCount>0&&window.confirm('Consumir 1 Clone das Sombras como executor?');attack(f,o,{...t,atk:selected.atk??f.mx.atk,fis:selected.fis,ck:(t.ck||0)+(selected.ck||0),ag:(t.ag||0)+(selected.ag||0),hp:selected.hp,needsKunai:selected.needsKunai,kunaiBonus:selected.kunaiBonus,followupId:selected.id,consumeClone:clone}) ;return}
 if(t.genjutsuBoostMax){const raw=window.prompt(`CK para fortalecer ${t.n} (mínimo ${fmt(t.ck)}, máximo ${fmt(t.genjutsuBoostMax)}):`,String(t.ck));if(raw===null)return;const power=Number(raw.replace(/[.,\s]/g,''));if(!Number.isFinite(power)||power<t.ck||power>t.genjutsuBoostMax||power>=f.cur.ck){window.alert(`Informe um valor entre ${fmt(t.ck)} e ${fmt(Math.min(t.genjutsuBoostMax,f.cur.ck-1))} CK.`);return}attack(f,o,{...t,ck:power});return}
 const summon=t.t=='atk'&&activeSummonsOf(S.G,o)[0];
 const area=summon&&(t.ilimitado||(t.maxTargets??1)>1);
 if(summon&&!area&&confirm(`Atacar ${summon.n}? (Cancelar ataca ${o.n})`)){if(!attackSummon(f,summon,t))render()}
 else if(t.t=='atk'||t.t=='disc'){attack(f,o,t);const mate=S.G.duo&&(t.ilimitado||(t.maxTargets??1)>1)&&S.G.duo.units.find(u=>u.duoTeam===o.duoTeam&&u!==o&&u.cur.hp>0);if(mate){areaHit(f,mate,t);chk();render()}if(area){areaHit(f,summon,t);chk();render()}}else{act(f,t,o);if(!chk())render()}}
function esc(i){const p=S.G.pend;if(!p)return;let choice=i<0?null:p.opts[i];if(choice?.kind=='genjutsu-kai'||choice?.kind=='genjutsu-kai-exact'){const exact=choice.kind=='genjutsu-kai-exact',raw=window.prompt(`O Genjutsu custa ${fmt(p.t.ck)} CK. ${exact?'Informe exatamente esse custo':'Informe custo superior'} (disponível: ${fmt(S.G.P[0].cur.ck)}):`,String(choice.cost));if(raw===null)return;const power=Number(raw.replace(/[.,\s]/g,''));if(!Number.isFinite(power)||(exact?power!==p.t.ck:power<=p.t.ck)||power>S.G.P[0].cur.ck){window.alert(exact?'O Kai deve custar exatamente o CK gasto no Genjutsu.':'O Kai precisa superar o poder do Genjutsu.');return}choice={...choice,cost:power}}p.cb(choice)}
function pass(){const G=S.G;if(!G.P[0].h||G.P[0].izanamiSkip||G.P[0].hiraishinFollowup||G.P[0].sealFourSymbolsFollowup||G.pend||G.over||cur()!==G.P[0])return;log(0,`${G.P[0].n} encerra o turno.`);endTurn()}
function setClones(n){if(S.G){S.G.cloneChoice=+n;render()}}
function setHiraishinKunai(n){const G=S.G,f=G?.P?.[0];if(!G||!f||!f.h||f.hiraishinPocket<=0)return;G.hiraishinPrepChoice=Math.max(1,Math.min(f.hiraishinPocket,Math.floor(Number(n)||1)));render()}
function togglePause(){const G=S.G;if(!G||G.over)return;if(!G.paused){if(G.timer&&G.pendingFn){G.remainingMs=remainingDelay(G);clearTimeout(G.timer);G.timer=0}G.paused=true}else{G.paused=false;if(G.pendingFn){const ms=G.remainingMs??0;G.remainingMs=null;schedule(G.pendingFn,ms)}else if(!cur().h)schedule(()=>aiTurn(cur(),G.P.find(x=>x!==cur())),0)}render()}
function setSpeed(n){const G=S.G;if(G)setBattleSpeed(+n);S.SEL.speed=+n;render()}
function toggleEyes(){const G=S.G,f=cur();if(!G||G.over||G.pend||!f.h||f!==G.P[0]||f.eyesLost>=2)return;f.eyesClosed=!f.eyesClosed;if(!f.eyesClosed&&f.on.hearing){delete f.on.hearing;log(0,`${f.n} reabre os olhos; Sensoriamento Auditivo Instintivo desativado.`)}else log(0,`${f.n} ${f.eyesClosed?'fecha':'abre'} os olhos.`);render()}
function selectActionTab(id){selectedActionTab=id;selectedTechniqueId=null;render()}
function selectTechnique(i){const t=S.G?.ui?.[i];if(!t)return;selectedTechniqueId=t.id;S.G.terrainChoice='attack';render()}
function setTerrainChoice(mode){const G=S.G;if(!G)return;G.terrainChoice=mode==='destroy'?'destroy':'attack';render()}
function confirmTechnique(){const G=S.G;if(!G||!selectedTechniqueId)return;const i=G.ui.findIndex(t=>t.id===selectedTechniqueId);if(i<0)return;const f=G.P[0],o=G.P[1],t=G.ui[i];if(!f.h||cur()!==f)return;if(G.terrainChoice==='destroy'&&canChooseTerrainDestruction(G,f,t)){if(why(f,o,t,{ignorePositionReach:true}))return;selectedTechniqueId=null;G.terrainChoice='attack';destroyTerrainByTechnique(f,o,t);if(!chk())render();return}if(why(f,o,t))return;selectedTechniqueId=null;G.terrainChoice='attack';go(i)}
function toggleBattleLog(){logExpanded=!logExpanded;render()}
Object.assign(window,{selectActionTab,selectTechnique,setTerrainChoice,confirmTechnique,toggleBattleLog});
function chooseFamily(group){const fam=k=>k.startsWith('naruto')?'naruto':k.startsWith('sasuke')?'sasuke':k.startsWith('itachi')?'itachi':k.startsWith('minato')?'minato':k.startsWith('shisui')?'shisui':k;const side=S.SEL.pick==='ai'?'ai':'me',keys=Object.keys(CH).filter(k=>fam(k)===group);if(!keys.length)return;const current=S.SEL[side];S.SEL[side]=CH[current]&&fam(current)===group?current:(CH[group]?group:keys[0]);S.SEL[side+'Group']=group;S.SEL.banTechnique='';render();requestAnimationFrame(()=>document.querySelector('.sel-phases')?.scrollIntoView({behavior:'smooth',block:'nearest'}))}
function setPicker(side){if(side!=='me'&&side!=='ai')return;S.SEL.pick=side;render()}
function chooseCharacter(key){if(!CH[key])return;const side=S.SEL.pick==='ai'?'ai':'me';S.SEL[side]=key;S.SEL[side+'Group']=key.startsWith('naruto')?'naruto':key.startsWith('sasuke')?'sasuke':key.startsWith('itachi')?'itachi':key.startsWith('minato')?'minato':key.startsWith('shisui')?'shisui':key;S.SEL.banTechnique='';render()}

function reactionPrompt(p,me){const t=p.t;if(t.sealFourSymbolsStart)return'Card Selamento: se o contato der certo, Minato precisa usar Card Recipiente neste mesmo turno. Evasiva, Kawarimi e Velocidade 1 exigem Sensorial ativo e Reação 2+; Hiraishin defensivo também pode evitar o contato se houver terreno preparado. Qualquer fuga interrompe a sequência.';if(t.hiraishinStep)return'O teleporte não causa dano próprio. Pode ser interrompido apenas com Reação 4 + Velocidade 4; se não for evitado, Minato escolherá um ataque para completar a técnica.';if(t.hitKill)return'Corte do Raijin Voador: Evasiva/Kawarimi exigem Reação 5. Uma defesa corporal ativa impede o hit kill e reduz o efeito a Kunai + ATK de Minato.';if(t.izanami)return'Izanami: clones podem interceptar; Susanoo Corpo Completo pode defendê-lo. Não exige contato visual e não pode ser dissipado.';if(t.specificGenjutsuEscapes)return'Genjutsu visual: escolha apenas um escape previsto na ficha; cada alvo resolve o próprio escape.';if(t.genjutsu)return t.visual?'Técnica visual de Genjutsu; não há reação comum após o lançamento.':'Genjutsu não visual; escolha uma defesa disponível.';if(t.directHp)return'A técnica causa '+fmt(p.at)+' de dano direto no HP; ignora a DEF corporal, mas não defesas externas.';return'ATK '+fmt(p.at)+' contra sua DEF '+fmt(defOf(me))+'. Como reagir?'}

function render(){const G=S.G,SEL=S.SEL,app=$('#app');
 if(!G){
  app.classList.remove('app--battle');app.classList.add('app--setup');selectedTechniqueId=null;renderedTurnKey='';app.innerHTML=selectionScreen(SEL);renderDuo(app,startGame,render);{const rail=app.querySelector('.sel-phases__rail'),on=rail?.querySelector('.is-selected');if(rail&&on)rail.scrollLeft=on.offsetLeft-(rail.clientWidth-on.offsetWidth)/2}return
 }
 app.classList.remove('app--setup');app.classList.add('app--battle');
 const me=G.P[0],ai=G.P[1],current=cur(),turnKey=`${G.round}:${G.i}:${current.key}:${current.turns}`;
 if(turnKey!==renderedTurnKey){selectedTechniqueId=null;renderedTurnKey=turnKey}
 const visualEvent=G.visualEvent&&G.visualEvent.id!==G.visualEventRenderedId?G.visualEvent:null;if(visualEvent)G.visualEventRenderedId=visualEvent.id;const intro=!G.visualIntroPlayed;G.visualIntroPlayed=true;
 let h=renderBattleScreen({G,me,ai,current,activeTab:selectedActionTab,selectedTechniqueId,logExpanded,visualEvent,intro,soundEnabled:battleSound.enabled,positions:{me:positionOf(G,me),ai:positionOf(G,ai)}});
 if(G.pend){const p=G.pend;h+=`<div class="ov"><div class="reaction-sheet"><span class="sheet-grip" aria-hidden="true"></span><b>${ai.n} usa ${p.t.n}!</b><p>${reactionPrompt(p,me)}</p>${p.opts.map((o,i)=>`<button onclick="esc(${i})"><b>${o.n}</b><small>${o.kind=='defense'?('Ativação: '+['ck','ag','hp'].filter(k=>o.tech[k]).map(k=>k.toUpperCase()+' '+fmt(o.tech[k])).join(' · ')+(upOf(o.tech)?' · Por turno: '+['ck','hp','ag'].filter(k=>upOf(o.tech)[k]).map(k=>k.toUpperCase()+' '+fmt(upOf(o.tech)[k])).join(' · '):'')):o.kind=='yata-activate'?'Custa CK '+fmt(o.tech.ck)+' + AG '+fmt(o.tech.ag):o.kind=='block'?'Custa AG '+fmt(o.ag):o.kind=='guard'?'Custo '+['ck','ag','hp'].filter(k=>o.tech[k]).map(k=>k.toUpperCase()+' '+fmt(cst(me,o.tech,k))).join(' · '):o.cost?'Custo total '+fmt(o.cost):o.ag?'Custa AG '+fmt(o.ag):'Sem custo'}${o.desc?` · ${o.desc}`:''}</small></button>`).join('')}<button class="go" onclick="esc(-1)">Receber o golpe</button></div></div>`}
 app.innerHTML=h;renderDuo(app,startGame,render);if(visualEvent)battleSound.play(visualEvent.kind);const l=$('#log');if(l&&logExpanded)l.scrollTop=l.scrollHeight
}
S.render=render;
Object.assign(window,{SEL:S.SEL,render,start:startGame,go,esc,pass,setClones,setHiraishinKunai,togglePause,setSpeed,toggleEyes,setPicker,chooseCharacter,chooseFamily,toggleSound,newDuel(){S.G=null;render()}});render();

// Escolha manual da técnica da invocação e da reação contra ela.
const pickFrom=(title,list)=>list[Number(window.prompt(title))-1]??null;
S.chooseSummonTechnique=(unit,usable)=>{
 const cats=['Ataque','Suplementar/Utilitário','Equipamento/Controle'],list=[];let text=`Turno de ${unit.n} (CK ${unit.cur.ck} · AG ${unit.cur.ag})`;
 for(const cat of cats){const group=usable.filter(x=>(x.t.cat||'Ataque')===cat);if(group.length)text+=`\n\n${cat}`;
  for(const x of group){list.push(x);text+=`\n${list.length}. ${x.t.n} — dano ${x.damage}`}}
 return pickFrom(text+'\n\nDigite o número (vazio = não agir)',list);
};
S.chooseEscape=(target,t,opts)=>opts.length?pickFrom(`${target.n}: reagir a ${t.n}?\n${opts.map((c,i)=>`${i+1}. ${c.n}`).join('\n')}\n(vazio = receber o golpe)`,opts):null;

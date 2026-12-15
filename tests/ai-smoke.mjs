import assert from 'node:assert/strict';
import {CH} from '../js/data/characters.js';
import {AI_LEVELS} from '../js/data/ai-levels.js';
import {S,mk,why} from '../js/engine/rules.js';
import {assessThreat} from '../js/engine/ai-threat.js';
import {classifyTechnique,minimumThreatFor,techniqueAllowedByThreat} from '../js/engine/ai-techniques.js';
import {aiTurn,rankAiAttacks} from '../js/engine/battle.js';
import {ADAPTIVE_STORAGE_KEY,adaptDuringMatch,beginAdaptiveRun,readAdaptiveState,recordAdaptiveMatch,resetAdaptiveStateForTest} from '../js/engine/ai-adaptive.js';

const originalRandom=Math.random;
const originalStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
const storage=new Map();
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:key=>storage.has(key)?storage.get(key):null,
  setItem:(key,value)=>storage.set(key,String(value)),
  removeItem:key=>storage.delete(key)
}});
function duel(a,b,d=3){
  const player=mk(a,true,d),bot=mk(b,false,d);player.turns=bot.turns=2;
  S.G={P:[player,bot],order:[0,1],i:0,round:2,log:[],over:0,pend:null};
  return[player,bot];
}
try {
  Math.random=()=>0.5;
  assert.deepEqual(AI_LEVELS.map(x=>x.name),['Fácil','Médio','Difícil','Muito difícil','Adaptativo']);
  for(let i=1;i<4;i++){
    assert(AI_LEVELS[i].errorChance<AI_LEVELS[i-1].errorChance,'níveis superiores erram menos');
    assert(AI_LEVELS[i].optionsConsidered>=AI_LEVELS[i-1].optionsConsidered,'níveis superiores consideram mais opções');
    assert(AI_LEVELS[i].escapeQuality>=AI_LEVELS[i-1].escapeQuality,'níveis superiores reagem melhor');
  }
  assert.equal(AI_LEVELS[3].neverUnderestimateThreat,true,'Muito difícil nunca subestima ameaça');

  {
    const [bot,opponent]=duel('sasuke','itachi',3);
    const level=AI_LEVELS[3],susanoo=CH.sasuke.T.find(t=>t.id==='sus3');
    assert(susanoo&&classifyTechnique(bot,susanoo)==='trunfo');
    const low=assessThreat(bot,opponent,level);
    assert(low.score>=0&&low.score<=100);
    assert(['Baixa','Média','Alta','Crítica'].includes(low.band));
    assert(low.damageInOneTurn>0&&low.damageInTwoTurns>=low.damageInOneTurn);
    assert(low.score<minimumThreatFor(bot,susanoo),'trunfo fica contido quando o Sasuke começa saudável');
    bot.cur.hp=Math.round(bot.mx.hp*0.08);
    const losing=assessThreat(bot,opponent,level);
    assert(losing.score>low.score,'ameaça deve aumentar quando o bot começa a perder HP');
    assert(techniqueAllowedByThreat(bot,susanoo,losing),'ameaça elevada libera trunfo elegível');
    assert(losing.band==='Crítica');
  }

  {
    const [counter,blocker]=duel('naruto','naruto-waves',1);
    const beforeClones=assessThreat(counter,blocker,AI_LEVELS[1]);
    blocker.cloneCount=2;
    const cloneThreat=assessThreat(counter,blocker,AI_LEVELS[1]);
    const multiTarget=CH.naruto.T.find(t=>t.id==='rasg');
    assert(cloneThreat.score>beforeClones.score,'clones ativos devem elevar a pressão situacional');
    assert(techniqueAllowedByThreat(counter,multiTarget,cloneThreat),
      'pressão dos clones libera o contra-ataque multi-alvo não-trunfo');
    assert(rankAiAttacks(counter,blocker,CH.naruto.T,cloneThreat).some(([t])=>t.id==='rasg'),
      'a IA deve considerar Rasengan Gigante para romper a cobertura de clones');

    const [wideAttack,cloneWall]=duel('naruto','naruto-waves',3);
    cloneWall.cloneCount=12;
    const wideThreat=assessThreat(wideAttack,cloneWall,AI_LEVELS[3]);
    const wideRank=rankAiAttacks(wideAttack,cloneWall,CH.naruto.T,wideThreat);
    assert.equal(wideRank[0]?.[0].id,'sras','ataque multi-alvo deve priorizar remover cobertura extensa de clones');

    const [strong,weak]=duel('naruto','sasuke-academy',1);
    const threat=assessThreat(strong,weak,AI_LEVELS[1]);
    const ranked=rankAiAttacks(strong,weak,CH.naruto.T,threat);
    assert(ranked.length>0,'a IA deve sempre manter ao menos uma ação legal');
    assert(ranked.every(([t])=>classifyTechnique(strong,t)!=='trunfo'),
      'Naruto forte contra Sasuke Academia não deve recorrer a trunfos sem ameaça');
    const signature=CH.naruto.T.find(t=>t.id==='ras');
    assert(signature&&techniqueAllowedByThreat(strong,signature,{score:0}),
      'assinatura ignora o limiar de ameaça');
    strong.cur.ck=signature.ck;
    assert.match(why(strong,weak,signature),/Falta CK/,
      'assinatura não ignora custo/requisitos legais da técnica');
  }

  {
    const minato=mk('minato-hokage',false,3);
    const rasengan=CH['minato-hokage'].T.find(t=>t.id==='rasenganMinato');
    assert.equal(classifyTechnique(minato,rasengan),'avancada','ajuste manual prevalece sobre classificação automática');
    const itachi=mk('itachi',false,3);
    assert.equal(classifyTechnique(itachi,CH.itachi.T.find(t=>t.id==='amaterasuDouble')),'trunfo',
      'técnica ilimitada/de campo todo deve ser trunfo');
    assert.equal(techniqueAllowedByThreat(itachi,CH.itachi.T.find(t=>t.id==='shar'),{score:0}),true,
      'Sharingan assinatura segue disponível com ameaça baixa');
  }

  {
    const [naruto,minato]=duel('naruto','minato-hokage',3);
    const start=CH['minato-hokage'].T.find(t=>t.id==='fourSymbolsSeal');
    const finish=CH['minato-hokage'].T.find(t=>t.id==='fourSymbolsVessel');
    minato.sealFourSymbolsFollowup=true;
    const threat=assessThreat(naruto,minato,AI_LEVELS[3]);
    assert(threat.damageInOneTurn>=naruto.cur.hp,'o avaliador deve reconhecer que Card Recipiente pode encerrar a luta');
    assert.equal(threat.escapeOptions,0,'o Card Recipiente não admite uma segunda resposta de fuga');
    const ranked=rankAiAttacks(minato,naruto,CH['minato-hokage'].T,threat);
    assert.equal(ranked[0]?.[0].id,finish.id,'a IA deve priorizar Card Recipiente como ação obrigatória no mesmo turno');
    assert.match(why(minato,naruto,start),/Card Recipiente/,'a IA não pode recomeçar o contato enquanto deve concluir o Selo');
  }

  {
    const originalNarutoTechniques=CH.naruto.T;
    try {
      CH.naruto.T=[{id:'hiraishinThreatTest',n:'Golpe de teste',t:'atk',atk:200000,tg:15,esc:[]}];
      const [minato,naruto]=duel('minato-hokage','naruto',3);
      minato.hiraishinTerrain=1;minato.mx.def=0;
      const withHiraishin=assessThreat(minato,naruto,AI_LEVELS[3]);
      minato.hiraishinTerrain=0;
      const withoutHiraishin=assessThreat(minato,naruto,AI_LEVELS[3]);
      assert.equal(withHiraishin.escapeOptions,withoutHiraishin.escapeOptions+1,'o estimador reconhece Hiraishin defensivo como resposta ao contato');
    } finally {CH.naruto.T=originalNarutoTechniques}
  }

  {
    resetAdaptiveStateForTest(1);
    assert.equal(beginAdaptiveRun(1,true).level,1,'adaptativo inicia no nível Médio escolhido');
    const [player,bot]=duel('naruto','sasuke',1);
    const game={P:[player,bot],round:1,over:0,adaptive:{playerIndex:0,botIndex:1,lastRound:null}};
    player.cur.hp=player.mx.hp;bot.cur.hp=bot.mx.hp*0.5;
    const up=adaptDuringMatch(game);
    assert.equal(up.after,2,'vantagem do jogador aumenta o nível em apenas um passo');
    assert.equal(bot.diff,2);
    assert.equal(adaptDuringMatch(game),null,'não reajusta duas vezes no mesmo turno');
    game.round++;player.cur.hp=player.mx.hp*0.1;bot.cur.hp=bot.mx.hp*0.9;
    const down=adaptDuringMatch(game);
    assert.equal(down.after,1,'vantagem do bot reduz o nível em apenas um passo');
    assert(Math.abs(down.after-down.before)<=1);
  }

  {
    resetAdaptiveStateForTest(1);
    const [player,bot]=duel('naruto','sasuke',1);
    player.cur.hp=player.mx.hp*0.5;bot.cur.hp=bot.mx.hp*0.5;
    const game={P:[player,bot],over:1,winnerSlot:0,adaptive:{playerIndex:0,botIndex:1}};
    recordAdaptiveMatch(game,{});
    assert.equal(readAdaptiveState().playerWinStreak,1);
    game.adaptiveRecorded=false;game.winnerSlot=null;
    recordAdaptiveMatch(game,{});
    assert.equal(readAdaptiveState().playerWinStreak,0,'empate interrompe sequência consecutiva do jogador');
    assert.equal(readAdaptiveState().botWinStreak,0,'empate interrompe sequência consecutiva do bot');
    game.adaptiveRecorded=false;game.winnerSlot=0;
    const afterNonConsecutiveWin=recordAdaptiveMatch(game,{});
    assert.equal(afterNonConsecutiveWin.state.level,1,'vitórias separadas por empate não contam como sequência');
  }

  {
    resetAdaptiveStateForTest(1);
    const [player,bot]=duel('naruto','sasuke',1);
    const game={P:[player,bot],over:1,winnerSlot:0,adaptive:{playerIndex:0,botIndex:1}};
    player.cur.hp=player.mx.hp;bot.cur.hp=bot.mx.hp*0.6;
    let result=recordAdaptiveMatch(game,{});
    assert.equal(result.state.level,2,'vitória com margem do jogador sobe um nível');
    assert(Math.abs(result.after-result.before)<=1);
    game.adaptiveRecorded=false;game.winnerSlot=0;result=recordAdaptiveMatch(game,{});
    assert.equal(result.state.level,3,'sequência do jogador sobe mais um nível, sem salto');
    game.adaptiveRecorded=false;game.winnerSlot=1;bot.cur.hp=bot.mx.hp;player.cur.hp=player.mx.hp*0.6;
    result=recordAdaptiveMatch(game,{});
    assert.equal(result.state.level,2,'vitória do bot inicia queda gradual');
    game.adaptiveRecorded=false;result=recordAdaptiveMatch(game,{});
    assert.equal(result.state.level,1,'sequência do bot não reduz mais de um nível');
    assert.equal(result.state.matches,4);
    assert.equal(readAdaptiveState().history.length,4);
    assert(storage.has(ADAPTIVE_STORAGE_KEY),'histórico persistido em localStorage');
    assert.equal(JSON.parse(storage.get(ADAPTIVE_STORAGE_KEY)).level,1);
  }

  {
    const [opponent,bot]=duel('naruto','sasuke-waves',3);
    const originalTechniques=CH['sasuke-waves'].T;
    CH['sasuke-waves'].T=[originalTechniques.find(technique=>technique.copyTechnique)];
    bot.on.shar=99;
    bot.observedElementalTechnique={sourceKey:'naruto',sourceName:'Naruto',ckPaid:1500,technique:{id:'aiCopyFire',n:'Katon: Ataque de Teste',rk:'S',t:'atk',atk:100000,ck:1200,elements:['fire'],tg:15,speed:1,esc:[]}};
    S.G.order=[1,0];S.G.i=0;
    const oldSetTimeout=globalThis.setTimeout,oldClearTimeout=globalThis.clearTimeout,oldRandom=Math.random,timers=[];
    globalThis.setTimeout=fn=>{timers.push(fn);return timers.length};globalThis.clearTimeout=()=>{};Math.random=()=>0;
    try {
      const before=bot.cur.ck;
      aiTurn(bot,opponent);
      assert.equal(bot.copiedTechniques.length,1,'IA deve copiar a técnica elemental observada, mesmo em dificuldade alta');
      assert(bot.cur.ck<=before-4500,'IA também paga os 3.000 CK de cópia e os 1.500 CK gastos pelo oponente');
      assert(S.G.log.some(([,message])=>message.includes('CK −3.000 da cópia e −1.500 pelo jutsu observado')),'log da IA discrimina o custo de ativação e o chakra observado');
      const copied=bot.copiedTechniques[0];
      assert(rankAiAttacks(bot,opponent,[...CH[bot.key].T,...bot.copiedTechniques]).some(([technique])=>technique.id===copied.id),'a IA inclui a técnica copiada no repertório ofensivo');
      timers[0]?.();
      assert.equal(S.G.lastTech?.id,copied.id,'a IA deve executar o ataque copiado quando for a melhor ação disponível');
      assert(bot.cur.ck<=before-5700,'a IA paga também o CK normal ao usar a técnica copiada');
    } finally {CH['sasuke-waves'].T=originalTechniques;globalThis.setTimeout=oldSetTimeout;globalThis.clearTimeout=oldClearTimeout;Math.random=oldRandom}
  }

  console.log('ai-smoke: OK (níveis, ameaça, classes, contenção, assinaturas e adaptação)');
} finally {
  Math.random=originalRandom;
  if(originalStorage)Object.defineProperty(globalThis,'localStorage',originalStorage);
  else delete globalThis.localStorage;
}

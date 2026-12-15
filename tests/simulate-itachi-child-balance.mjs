import {CH} from '../js/data/characters.js';
import {S} from '../js/engine/rules.js';
import {start} from '../js/engine/battle.js';

// Timer virtual: percorre os callbacks reais do motor sem esperar pelo relógio.
let timerId=0;
const queue=[],cancelled=new Set();
const originalSetTimeout=globalThis.setTimeout;
const originalClearTimeout=globalThis.clearTimeout;
const originalRandom=Math.random;
globalThis.setTimeout=fn=>{const id=++timerId;queue.push([id,fn]);return id};
globalThis.clearTimeout=id=>cancelled.add(id);
S.render=()=>{};

function rng(seed){let x=seed>>>0;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/0x100000000}}
function play(opponent,seed,reverse){
  Math.random=rng(seed);queue.length=0;cancelled.clear();
  const itachi='itachi-crianca';
  const left=reverse?opponent:itachi,right=reverse?itachi:opponent;
  S.SEL={me:left,ai:right,d:1,adaptiveStart:1,adaptiveStartChanged:false,cpu:true,speed:1,banTechnique:''};
  start();
  let steps=0;
  while(S.G&&!S.G.over&&steps<5000){
    const item=queue.shift();if(!item)break;
    const[id,fn]=item;if(cancelled.has(id))continue;
    fn();steps++;
  }
  const G=S.G;
  const complete=!!G?.over;
  const winner=complete&&Number.isInteger(G.winnerSlot)?G.P[G.winnerSlot]?.key||null:null;
  const result={winner,complete,rounds:G?.round||0,steps,status:G?.msg||''};
  S.G=null;
  return result;
}

const opponents=['naruto-waves','sasuke-academy'];
const matchesPerOpponent=Math.max(1,Number.parseInt(process.env.MATCHES||'500',10)||500);
const baseSeed=(Number.parseInt(process.env.SEED||'20261214',10)||20261214)>>>0;
const summaries=[];
let incomplete=0;
try{
  for(let opponentIndex=0;opponentIndex<opponents.length;opponentIndex++){
    const opponent=opponents[opponentIndex];
    const tally={itachiWins:0,opponentWins:0,draws:0,timeouts:0,rounds:0,steps:0,slot0:0,slot1:0};
    for(let n=0;n<matchesPerOpponent;n++){
      const seed=(baseSeed+opponentIndex*100000+n)>>>0;
      const reverse=n%2===1;
      const result=play(opponent,seed,reverse);
      const itachiSlot=reverse?1:0;
      if(itachiSlot===0)tally.slot0++;else tally.slot1++;
      if(!result.complete){tally.timeouts++;incomplete++;console.log(`INCOMPLETA: Itachi Criança × ${CH[opponent].n}; seed=${seed}; ${result.status||'fila encerrada antes do fim'}`)}
      else if(result.winner==='itachi-crianca')tally.itachiWins++;
      else if(result.winner===opponent)tally.opponentWins++;
      else tally.draws++;
      tally.rounds+=result.rounds;tally.steps+=result.steps;
    }
    const pct=n=>`${(100*n/matchesPerOpponent).toFixed(1).replace('.',',')}%`;
    const summary={opponent:CH[opponent].n,matches:matchesPerOpponent,...tally,itachiWinRate:pct(tally.itachiWins),opponentWinRate:pct(tally.opponentWins),drawRate:pct(tally.draws),averageRounds:(tally.rounds/matchesPerOpponent).toFixed(1).replace('.',',')};
    summaries.push(summary);
    console.log(`${summary.opponent}: Itachi ${summary.itachiWins}/${matchesPerOpponent} (${summary.itachiWinRate}); oponente ${summary.opponentWins}/${matchesPerOpponent} (${summary.opponentWinRate}); empates ${summary.draws} (${summary.drawRate}); média ${summary.averageRounds} rodadas; slots Itachi P1/P2 ${summary.slot0}/${summary.slot1}.`);
  }
  console.log(`Configuração: IA Médio para ambos; ${matchesPerOpponent} partidas por confronto; seed xorshift32 base ${baseSeed}; slots alternados; timers virtuais; partidas incompletas ${incomplete}.`);
  if(incomplete)process.exitCode=1;
} finally {
  Math.random=originalRandom;
  globalThis.setTimeout=originalSetTimeout;
  globalThis.clearTimeout=originalClearTimeout;
  S.G=null;
}

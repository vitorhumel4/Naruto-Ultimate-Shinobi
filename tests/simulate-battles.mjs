import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {CH} from '../js/data/characters.js';
import {S} from '../js/engine/rules.js';
import {start} from '../js/engine/battle.js';
import {resetAdaptiveStateForTest} from '../js/engine/ai-adaptive.js';

// Timer virtual: executa os mesmos callbacks do motor, mas sem esperar tempo de relógio.
let id=0;const queue=[],cancelled=new Set();
globalThis.setTimeout=(fn)=>{const timerId=++id;queue.push([timerId,fn]);return timerId};
globalThis.clearTimeout=(timerId)=>cancelled.add(timerId);
S.render=()=>{};

function rng(seed){let x=seed>>>0;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/0x100000000}}
function play(a,b,difficulty,seed,{playerDiff=null,adaptive=false,adaptiveStart=1,adaptiveStartChanged=false}={}){
  Math.random=rng(seed);queue.length=0;cancelled.clear();
  S.SEL={me:a,ai:b,d:adaptive?4:difficulty,adaptiveStart,adaptiveStartChanged,cpu:true,speed:1,banTechnique:''};
  start();
  if(playerDiff!==null&&S.G?.P?.[0])S.G.P[0].diff=playerDiff;
  const startLevel=S.G?.P?.[1]?.diff??difficulty;
  let steps=0;
  while(S.G&&!S.G.over&&steps<5000){
    const item=queue.shift();if(!item)break;const[timerId,fn]=item;if(cancelled.has(timerId))continue;fn();steps++;
  }
  const G=S.G;
  const winner=G?.over&&Number.isInteger(G.winnerSlot)?G.P[G.winnerSlot]?.key||null:null;
  const status=G?.over?G.msg||'':steps>=5000?'Limite de passos (timeout)':'Fila de timers vazia antes do fim';
  const rounds=G?.round||0,complete=!!G?.over;
  S.G=null;
  return{winner,status,rounds,steps,complete,startLevel};
}

const chars=Object.keys(CH),difficultyNames=['Fácil','Médio','Difícil','Muito difícil','Adaptativo'],N=50,baseSeed=20261213;
const rows=[];let failures=0,incompleteMatches=0,pairsDone=0;
for(let i=0;i<chars.length;i++)for(let j=i+1;j<chars.length;j++){
  const a=chars[i],b=chars[j];
  for(let d=0;d<5;d++){
    const result={a,b,d,winsA:0,winsB:0,draws:0,steps:0,rounds:0,timeouts:0,startLevels:[0,0,0,0]};
    if(d===4)resetAdaptiveStateForTest(1);
    for(let n=0;n<N;n++){
      const seed=(baseSeed+i*100000+j*1000+d*100+n)>>>0;
      const reverse=d===4?false:n%2===1;
      const left=reverse?b:a,right=reverse?a:b;
      const match=play(left,right,d===4?1:d,seed,{adaptive:d===4,adaptiveStart:1,adaptiveStartChanged:d===4&&n===0});
      if(match.winner===a)result.winsA++;else if(match.winner===b)result.winsB++;else result.draws++;
      if(!match.complete){result.timeouts++;incompleteMatches++;failures++;console.log(`INCOMPLETA ${CH[a].n} × ${CH[b].n} / ${difficultyNames[d]} seed=${seed} round=${match.rounds} steps=${match.steps}: ${match.status}`)}
      result.steps+=match.steps;result.rounds+=match.rounds;
      if(d===4)result.startLevels[match.startLevel]++;
    }
    if(result.draws/N>.2){failures++;console.log(`EXCESSO DE EMPATES ${CH[a].n} × ${CH[b].n} / ${difficultyNames[d]}: ${result.draws}/${N} (limite: 10)`)}
    rows.push(result);
  }
  pairsDone++;
  if(pairsDone%10===0||pairsDone===chars.length*(chars.length-1)/2)console.log(`Matriz: ${pairsDone}/${chars.length*(chars.length-1)/2} confrontos; ${rows.length*N} partidas concluídas.`);
}

// Benchmark pareado adicional: o jogador simulado fica em Médio; o CPU P2 usa Difícil ou Muito difícil.
// Cada nível recebe os mesmos personagens, posições e sementes para comparar habilidade, não atributos.
const benchmark={2:{wins:0,losses:0,draws:0,matches:0},3:{wins:0,losses:0,draws:0,matches:0}};
for(let i=0;i<chars.length;i++)for(let j=i+1;j<chars.length;j++)for(let n=0;n<N;n++){
  const a=chars[i],b=chars[j],reverse=n%2===1;
  const player=reverse?b:a,cpu=reverse?a:b,seed=(baseSeed+0x40000000+i*100000+j*1000+n)>>>0;
  for(const d of [2,3]){
    const result=benchmark[d];result.matches++;
    const match=play(player,cpu,d,seed,{playerDiff:1});
    if(!match.complete){incompleteMatches++;failures++;console.log(`INCOMPLETA benchmark Médio × ${difficultyNames[d]}: ${CH[player].n} × ${CH[cpu].n} seed=${seed}: ${match.status}`)}
    if(match.winner===cpu)result.wins++;else if(match.winner===player)result.losses++;else result.draws++;
  }
}
for(const d of [2,3])if(benchmark[d].draws/benchmark[d].matches>.2){failures++;console.log(`EXCESSO DE EMPATES benchmark Médio × ${difficultyNames[d]}: ${benchmark[d].draws}/${benchmark[d].matches}`)}
const hardRate=benchmark[2].wins/benchmark[2].matches,veryHardRate=benchmark[3].wins/benchmark[3].matches;
if(veryHardRate<=hardRate){failures++;console.log(`MUITO DIFÍCIL NÃO SUPEROU DIFÍCIL no benchmark contra Médio: ${benchmark[3].wins}/${benchmark[3].matches} vs ${benchmark[2].wins}/${benchmark[2].matches}`)}

const lines=[
  '# Simulações CPU × CPU — níveis de IA',
  '',
  `- Semente base: ${baseSeed}; ${N} partidas por confronto e dificuldade.`,
  '- A matriz principal inclui Fácil, Médio, Difícil, Muito difícil e Adaptativo; partidas alternam os personagens entre os slots nos níveis fixos.',
  '- No modo Adaptativo, P1 é o jogador simulado em Médio e P2 é a CPU adaptativa; cada confronto começa em Médio, e a progressão é preservada entre suas 50 partidas.',
  '- Benchmark adicional pareado: P1 simulado em Médio contra P2 em Difícil e Muito difícil, com sementes, personagens e slots idênticos entre os níveis.',
  '- O smoke falha se algum confronto exceder 20% de empates, se houver partida incompleta ou se Muito difícil não superar Difícil no benchmark contra Médio.',
  '- PRNG xorshift32 e timers virtuais. Os mesmos argumentos reproduzem os sorteios e callbacks do motor nesta versão.',
  `- Personagens e versões incluídos: ${chars.map(k=>CH[k].n).join(', ')}.`,
  '- A IA não altera atributos, passivas, custos ou regras de combate; este relatório é uma nova linha de base, não uma comparação com matriz anterior executada sob código idêntico.',
  `- Partidas incompletas/timeouts na matriz e benchmark: ${incompleteMatches}.`,
  '',
  '| Confronto | Fácil | Médio | Difícil | Muito difícil | Adaptativo |',
  '|---|---:|---:|---:|---:|---:|'
];
for(let i=0;i<chars.length;i++)for(let j=i+1;j<chars.length;j++){
  const pair=rows.filter(r=>r.a===chars[i]&&r.b===chars[j]);
  const vals=pair.map(r=>{
    const result=`${r.winsA}–${r.winsB}–${r.draws} (${N})`;
    if(r.d!==4)return result;
    const starts=r.startLevels.map((count,level)=>count?`${difficultyNames[level]}:${count}`:null).filter(Boolean).join(', ');
    return `${result}; início ${starts||'—'}`;
  });
  lines.push(`| ${CH[chars[i]].n} × ${CH[chars[j]].n} | ${vals.join(' | ')} |`);
}
lines.push(
  '',
  'Resultados da matriz: vitórias do personagem à esquerda – vitórias do personagem à direita – empates. No modo Adaptativo, P1 à esquerda usa Médio e P2 à direita adapta; “início” indica o nível de P2 no começo de cada partida.',
  '',
  '## Benchmark de habilidade contra Médio',
  '',
  '| Nível do bot P2 | Vitórias | Derrotas | Empates | Aproveitamento em vitórias |',
  '|---|---:|---:|---:|---:|'
);
for(const d of [2,3]){
  const r=benchmark[d],pct=(100*r.wins/r.matches).toFixed(1).replace('.',',');
  lines.push(`| ${difficultyNames[d]} | ${r.wins} | ${r.losses} | ${r.draws} | ${pct}% |`);
}
lines.push('',`Muito difícil ${veryHardRate>hardRate?'superou':'não superou'} Difícil por ${((veryHardRate-hardRate)*100).toFixed(1).replace('.',',')} p.p. em vitórias do bot no benchmark pareado contra Médio.`);
const output=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../SIMULACOES-RESULTADOS.md');
fs.writeFileSync(output,lines.join('\n')+'\n');
console.log(`Matriz: ${rows.length*N} partidas; benchmark: ${Object.values(benchmark)[0].matches*2}; confrontos adaptativos iniciados em Médio: ${chars.length*(chars.length-1)/2}; falhas: ${failures}; relatório: ${output}`);
if(failures)process.exitCode=1;

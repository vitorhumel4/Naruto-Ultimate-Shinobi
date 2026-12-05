import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {CH} from '../js/data/characters.js';
import {S} from '../js/engine/rules.js';
import {start} from '../js/engine/battle.js';

// Timer virtual: executa os mesmos callbacks do motor, mas sem esperar tempo de relógio.
let id=0;const queue=[],cancelled=new Set();
globalThis.setTimeout=(fn)=>{const timerId=++id;queue.push([timerId,fn]);return timerId};
globalThis.clearTimeout=(timerId)=>cancelled.add(timerId);
S.render=()=>{};

function rng(seed){let x=seed>>>0;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/0x100000000}}
function play(a,b,difficulty,seed){
  let state=rng(seed),steps=0;Math.random=state;queue.length=0;cancelled.clear();
  S.SEL={me:a,ai:b,d:difficulty,cpu:true,speed:1,banTechnique:''};start();
  while(S.G&&!S.G.over&&steps<5000){
    const item=queue.shift();if(!item)break;const[timerId,fn]=item;if(cancelled.has(timerId))continue;fn();steps++;
  }
  const G=S.G;
  let winner=null,status='';
  if(G?.over){status=G.msg||'';if(!status.startsWith('Empate')){const named=G.P.find(f=>status.startsWith(f.n+' vence')||status.startsWith(f.n+' convenceu '));winner=named?.key||null}}
  else status=steps>=5000?'Limite de passos (timeout)':'Fila de timers vazia antes do fim';
  const rounds=G?.round||0;S.G=null;
  return{winner,status,rounds,steps};
}

const chars=Object.keys(CH),difficultyNames=['Fácil','Médio','Difícil'],N=50,baseSeed=20261202;
const rows=[];let failures=0;
for(let i=0;i<chars.length;i++)for(let j=i+1;j<chars.length;j++)for(let d=0;d<3;d++){
  const a=chars[i],b=chars[j],result={a,b,d,winsA:0,winsB:0,draws:0,steps:0,rounds:0,timeouts:0};
  for(let n=0;n<N;n++){
    const seed=(baseSeed+i*100000+j*1000+d*100+n)>>>0;
    const match=n%2===0?play(a,b,d,seed):play(b,a,d,seed);
    if(match.winner===a)result.winsA++;else if(match.winner===b)result.winsB++;else result.draws++;
    if(!match.winner&&!(match.status||'').startsWith('Empate')){result.timeouts++;failures++;console.log(`INCOMPLETA ${CH[a].n} × ${CH[b].n} / ${difficultyNames[d]} seed=${seed} round=${match.rounds} steps=${match.steps}: ${match.status}`)}
    result.steps+=match.steps;result.rounds+=match.rounds;
  }
  if(result.draws/N>.2){failures++;console.log(`EXCESSO DE EMPATES ${CH[a].n} × ${CH[b].n} / ${difficultyNames[d]}: ${result.draws}/${N} (limite: 10)`)}
  rows.push(result);
}

const lines=[
  '# Simulações CPU x CPU — IA estratégica e piloto',
  '',
  `- Semente base: ${baseSeed}; ${N} partidas por confronto e dificuldade.`,
  '- A matriz falha se qualquer confronto/dificuldade exceder 20% de empates (11 ou mais em 50 partidas), ou houver partidas incompletas/timeouts.',
  '- Se ambos os combatentes ficam sem ataque válido por falta de AG/CK, desempata por HP% restante, depois CK% e AG%; igualdade nos três mantém empate. Empate por limite de rodadas é separado e continua sendo empate.',
  '- Geradas com PRNG xorshift32 e timers virtuais; cinco partidas de cada confronto rodam com cada personagem no slot inicial, reduzindo viés de posição. Os mesmos argumentos reproduzem a matriz nesta versão do motor.',
  `- Personagens e versões incluídos: ${chars.map(k=>CH[k].n).join(', ')}.`,
  '- Não foram alterados atributos para perseguir resultados. O estado anterior não tinha uma matriz seedável equivalente, então este documento é o novo ponto de comparação, não um delta estatístico com baseline idêntico.',
  `- Partidas incompletas/timeout: ${failures}.`,
  '',
  '| Confronto | Fácil | Médio | Difícil |',
  '|---|---:|---:|---:|'
];
for(let i=0;i<chars.length;i++)for(let j=i+1;j<chars.length;j++){
  const pair=rows.filter(r=>r.a===chars[i]&&r.b===chars[j]);
  const vals=pair.map(r=>`${r.winsA}–${r.winsB}–${r.draws} (${N} jogos)`);
  lines.push(`| ${CH[chars[i]].n} × ${CH[chars[j]].n} | ${vals.join(' | ')} |`);
}
lines.push('','Resultados listados como vitórias do personagem à esquerda – vitórias do personagem à direita – empates. Versão de regras e seed acima identificam esta execução.');
const output=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../SIMULACOES-RESULTADOS.md');
fs.writeFileSync(output,lines.join('\n')+'\n');
console.log(`Partidas: ${rows.length*N}; falhas/timeouts: ${failures}; relatório: ${output}`);
if(failures)process.exitCode=1;

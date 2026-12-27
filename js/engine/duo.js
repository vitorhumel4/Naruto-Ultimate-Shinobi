// Modo 2x2: o motor continua vendo um par em G.P = [dupla 1, dupla 2].
import {CH} from '../data/characters.js';
import {createArenaState} from './arena.js';

const alive=u=>!u.out&&u.cur.hp>0;
export const teamAlive=(G,team)=>G.duo.units.some(u=>u.duoTeam===team&&alive(u));

// Coloca dois lutadores no par ativo, levando a posição e as invocações de cada um.
export function setPair(G,a,b){
  [a,b].forEach((u,team)=>{G.P[team]=u;G.arena.positions[team]=u.duoPos});
}
export function setupDuo(G,units){
  units.forEach((u,i)=>u.duoTeam=i<2?0:1);
  const arena=createArenaState(G.arena.id,4);
  units.forEach((u,i)=>{u.duoPos=arena.positions[i]});
  // Duas equipes fixas: integrantes e invocações ficam no lado da equipe.
  G.sides=[0,1].map(index=>({index,members:units.filter(u=>u.duoTeam===index),summons:[]}));
  const speed=u=>(CH[u.key].alwaysFirst?Infinity:u.mx.ag);
  G.duo={units,order:[...units].sort((a,b)=>speed(b)-speed(a)),turn:-1,actor:null};
  G.order=[0,1];
  setPair(G,units[0],units[2]);
}
// Próximo lutador vivo na iniciativa.
export function duoAdvance(G,endRound){
  const d=G.duo;
  for(let step=0;step<d.order.length;step++){
    d.turn++;
    // Volta ao início da iniciativa: fecha a rodada se o fim de turno ainda não o fez.
    if(d.turn>0&&d.turn%d.order.length===0){
      if(!d.ticked)endRound();
      d.ticked=false;
      if(G.over)return;
    }
    const actor=d.order[d.turn%d.order.length];
    if(!alive(actor))continue;
    const enemies=d.units.filter(u=>u.duoTeam!==actor.duoTeam&&alive(u));
    // A CPU foca quem tem menos HP; o humano pode trocar de alvo na tela.
    const target=[...enemies].sort((a,b)=>a.cur.hp-b.cur.hp)[0];
    d.actor=actor;
    setPair(G,...(actor.duoTeam?[target,actor]:[actor,target]));
    G.i=actor.duoTeam;
    return actor;
  }
}
export function chooseTarget(G,target){
  const actor=G.duo.actor;
  if(!actor.h||G.pend||G.over||!alive(target)||target.duoTeam===actor.duoTeam)return false;
  setPair(G,...(actor.duoTeam?[target,actor]:[actor,target]));
  return true;
}
// A rodada acaba quando não resta ninguém vivo na iniciativa depois do atual.
export function duoRoundDone(G){
  const d=G.duo,done=!d.order.slice(d.turn%d.order.length+1).some(alive);
  if(done)d.ticked=true;
  return done;
}


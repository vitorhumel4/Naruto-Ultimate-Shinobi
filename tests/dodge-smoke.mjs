import assert from 'node:assert/strict';
globalThis.setTimeout = () => 0;
import {SUMMONS} from '../js/data/summons.js';
import {S, mk} from '../js/engine/rules.js';
import {createArenaState} from '../js/engine/arena.js';
import {moveFighter} from '../js/engine/movement.js';
import {endTurn} from '../js/engine/battle.js';
import {attack, summonTurnAction} from '../js/engine/combat.js';
import {addSummon, createBattleSides, dismissSummonWithCooldown} from '../js/engine/units.js';

function createGame(ownerKey = 'naruto', opponentKey = 'sasuke') {
  const P = [mk(ownerKey, false, 1), mk(opponentKey, false, 1)];
  const G = S.G = {
    P, order: [0, 1], i: 0, round: 1, log: [], over: 0, pend: null,
    sides: createBattleSides(P), arena: createArenaState(undefined, P.length),
  };
  S.render = () => {};
  return G;
}
const {CH}=await import('../js/data/characters.js');const {act}=await import('../js/engine/effects.js');const cb=await import('../js/engine/combat.js');
const G=createGame('minato');const [f,o]=G.P;f.h=false;o.h=true;o.turns=f.turns=3;G.round=3;f.cur.ck=1e6;o.cur.ck=o.cur.ag=o.mx.ck=o.mx.ag=1e6;
act(f,CH[f.key].T.find(x=>x.id==='summonGamabunta'),o);const u=G.sides[0].summons[0],hp=o.cur.hp;
assert.equal(cb.summonTurnAction(u,o),'pending','o alvo humano recebe o painel de reação');
const c=G.pend.opts[0];G.pend.cb(c);assert.equal(o.cur.hp,hp,'desviou sem dano');
assert.ok(JSON.stringify(G.log).includes(c.n+' contra'),'log registra a esquiva');
console.log('esquiva ok',c.n);process.exit(0);

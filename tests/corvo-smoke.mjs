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
const {CH}=await import('../js/data/characters.js');
const {act}=await import('../js/engine/effects.js');
const G=createGame('itachi-full');const [f,o]=G.P;f.cur.ck=f.mx.ck=1e5;
const T=id=>CH['itachi-full'].T.find(x=>x.id===id);
act(f,T('crowFlight'),o);assert.ok(!f.on.crowFlight,'exige os corvos');
act(f,T('crows1000'),o);act(f,T('crowFlight'),o);assert.equal(G.arena&&f.on.crowFlight,99);assert.equal(f.cur.ck,89000);
act(f,T('crowDistract'),o);assert.equal(o.distracted,1);
console.log('corvo-smoke ok')
for(const key of ['massacre','akatsuki','akatsuki-doente','guerra','full'].map(v=>'itachi-'+v).concat('itachi'))
  assert.ok(CH[key].T.some(x=>x.id==='crows1000'),key);
for(const key of ['itachi-crianca','itachi-anbu'])assert.ok(!CH[key].T.some(x=>x.id==='crows1000'),key);
console.log('versoes ok')

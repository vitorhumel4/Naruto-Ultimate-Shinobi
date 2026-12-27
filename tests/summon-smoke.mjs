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

{
  const G = createGame();
  const [owner, opponent] = G.P;
  const added = addSummon(G, owner, SUMMONS.gamabunta);
  assert.equal(added.ok, true);
  const summon = added.unit;
  assert.equal(summon.interceptsArea, true);
  assert.equal(summon.maxTargets, 1);
  assert.equal(summon.blocksFlyingTargetUnlessUserFlies, false);

  const hp = opponent.cur.hp;
  const ck = summon.cur.ck;
  opponent.cur.ck = opponent.cur.ag = 1; // sem recursos para esquivar
  endTurn();
  assert.equal(opponent.cur.hp, hp - 500000, 'a summon acts after its owner ends a turn');
  assert.equal(summon.cur.ck, ck, 'physical technique costs no CK');
  assert.equal(summon.cur.ag, summon.mx.ag - 25000, 'the summon pays its own AG cost');

  summon.cur.hp = 0;
  G.i = 0;
  endTurn();
  assert(!G.sides[0].summons.includes(summon), 'defeated summons are removed at end of turn');
  assert.equal(owner.cd.summon_gamabunta, 2, 'one-turn cooldown uses the normal plus-one convention');
  assert.equal(addSummon(G, owner, SUMMONS.gamabunta).ok, false, 'cooldown prevents resummoning');
}

{
  const G = createGame('itachi', 'sasuke');
  const [owner, target] = G.P;
  const added = addSummon(G, owner, SUMMONS.itachi_crow);
  assert.equal(added.ok, true);
  assert.equal(added.unit.interceptsArea, false);
  assert.equal(added.unit.maxTargets, 10);
  assert.equal(added.unit.blocksFlyingTargetUnlessUserFlies, true);
  moveFighter(G, target, {height: 'max'});
  const hp = target.cur.hp;
  const ck = added.unit.cur.ck;
  assert.equal(summonTurnAction(added.unit, target, {fromCrowSummon: true}), false);
  assert.equal(target.cur.hp, hp, 'the crow cannot hit an airborne target from the ground');
  assert.equal(added.unit.cur.ck, ck, 'a blocked crow action does not spend CK');
  assert.match(G.log.at(-1)[1], /voando/);
  const ownerCk = owner.cur.ck;
  attack(owner, target, {id: 'crow-attack', n: 'Corvo de Itachi', t: 'atk', fromCrowSummon: true, ck: 1000, atk: 1000});
  assert.equal(owner.cur.ck, ownerCk, 'combat rejects the crow attack before charging the owner');
  assert.equal(target.cur.hp, hp);

  assert.equal(dismissSummonWithCooldown(G, owner, added.unit), true);
  assert.equal(owner.cd.summon_itachi_crow, 2);
}

S.G = null;
console.log('summon-smoke: OK');

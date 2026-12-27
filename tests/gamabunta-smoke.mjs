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
const {canHitSize}=await import('../js/engine/units.js');
const {attackSummon}=await import('../js/engine/combat.js');
for(const key of ['naruto','minato','minato-jonnin']){
  const G=createGame(key);const [f,o]=G.P;f.cur.ck=f.mx.ck=100000;
  const t=CH[f.key].T.find(x=>x.id==='summonGamabunta');
  act(f,t,o);
  assert.equal(G.sides[0].summons.length,1,key);assert.equal(f.cur.ck,85000,key);
  const unit=G.sides[0].summons[0];
  assert.equal(unit.size,'large');assert.equal(unit.bodyTargets,50);assert.ok(canHitSize(unit,{maxTargets:1}));
  assert.ok(!canHitSize({bodyTargets:100},{maxTargets:49}));assert.ok(canHitSize({bodyTargets:100},{maxTargets:50}));
  const before=o.cur.ck;o.h=false;o.turns=f.turns=2;G.round=3;
  assert.ok(attackSummon(o,unit,{id:'teste',t:'atk',range:'long',n:'teste',atk:1e6,ck:100}));
  assert.equal(o.cur.ck,before-100);
  assert.equal(G.sides[0].summons.length,0);assert.ok(f.cd.summon_gamabunta>0);
  delete f.cd.summon_gamabunta;act(f,t,o);act(f,t,o);assert.equal(G.sides[0].summons.length,0);assert.ok(f.cd.summon_gamabunta>0);
}
assert.ok(!canHitSize({bodyTargets:100},{maxTargets:50,rk:'A'}));assert.ok(canHitSize({bodyTargets:100},{maxTargets:50,rk:'S'}));
assert.ok(!canHitSize({bodyTargets:150},{maxTargets:75,rk:'S'}));assert.ok(!canHitSize({bodyTargets:300},{maxTargets:150,rk:'SS'}));
{const {summonTurnAction}=await import('../js/engine/combat.js');const G=createGame('minato');const [f,o]=G.P;f.cur.ck=1e5;
 act(f,CH[f.key].T.find(x=>x.id==='summonGamabunta'),o);const unit=G.sides[0].summons[0],hp=o.cur.hp;
 assert.ok(unit.waterWalk);o.cur.ck=o.cur.ag=1;f.h=false;assert.ok(summonTurnAction(unit,o));assert.ok(o.cur.hp<hp);assert.ok(unit.cur.ck<unit.mx.ck||unit.cur.ag<unit.mx.ag);}
console.log('gamabunta-smoke ok');
{const {estimateDamage}=await import('../js/engine/combat.js');const {S}=await import('../js/engine/rules.js');
const G=createGame('minato');const [f,o]=G.P;o.h=false;o.cur.ck=o.cur.ag=1;o.cur.hp=o.mx.hp=9e6;f.h=true;f.cur.ck=1e5;
assert.equal(estimateDamage({...o,oilCovered:2},1,{el:'katon'}),1,'óleo+katon vai direto no HP');
act(f,CH[f.key].T.find(x=>x.id==='summonGamabunta'),o);const unit=G.sides[0].summons[0];
const {summonTurnAction}=await import('../js/engine/combat.js');
assert.equal(summonTurnAction(unit,o),'pending');S.G.pend.options.find(x=>x.label.includes('Chicote')).run();
assert.equal(o.controlled,3,'chicote prende');assert.ok(S.G.pend.options.some(x=>x.label.startsWith('Ataque')),'segunda habilidade no mesmo turno');console.log('ajustes ok')}

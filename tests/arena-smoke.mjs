import assert from 'node:assert/strict';
import {CH} from '../js/data/characters.js';
import {renderBattleScreen} from '../js/battle-screen.js';
import {destroyTerrainByTechnique} from '../js/engine/combat.js';
import {tick} from '../js/engine/effects.js';
import {createArenaState, destroyTerrain, groundDestroyed, groundIntact} from '../js/engine/arena.js';
import {S, mk, why} from '../js/engine/rules.js';

const player = mk('naruto', true, 1);
const opponent = mk('sasuke', false, 1);
const technique = CH.naruto.T.find(item => item.id === 'rasg');
player.turns = 2;
const G = S.G = {
  P: [player, opponent], order: [0, 1], i: 0, round: 1, log: [],
  over: 0, pend: null, cpuMode: false, paused: false, ui: [],
  arena: createArenaState(), terrainChoice: 'destroy',
};

const undergroundFighters = [{n: 'sub1'}, {n: 'sub2'}, {n: 'ground'}];
const depthG = {
  P: undergroundFighters,
  round: 1,
  arena: createArenaState(undefined, undergroundFighters.length),
};
depthG.arena.positions[0].depth = 'sub1';
depthG.arena.positions[0].height = 'mid';
depthG.arena.positions[1].depth = 'sub2';
depthG.arena.positions[1].height = 'low';
assert.deepEqual(destroyTerrain(depthG).expelled, [undergroundFighters[0]]);
assert.deepEqual(depthG.arena.positions.map(pos => [pos.depth, pos.height]), [
  ['ground', 'ground'],
  ['sub2', 'low'],
  ['ground', 'ground'],
]);

const initialHp = opponent.cur.hp;
const initialCk = player.cur.ck;
const selection = renderBattleScreen({
  G, me: player, ai: opponent, current: player, activeTab: 'offensive',
  selectedTechniqueId: technique.id, logExpanded: true,
});
assert.match(selection, /Solo intacto/);
assert.match(selection, /Destruir o terreno/);
assert.equal(destroyTerrainByTechnique(player, opponent, technique), true);
assert.equal(groundDestroyed(G), true);
assert.equal(opponent.cur.hp, initialHp, 'destruir o terreno não causa dano ao oponente');
assert.equal(player.atk, 0, 'destruir o terreno não consome o ataque do turno');
assert(player.cur.ck < initialCk, 'a técnica cobra seu custo normal');
assert.equal(player.use[technique.id], 1);
assert.equal(G.arena.terrain.cyclesLeft, 2);

const destroyed = renderBattleScreen({
  G, me: player, ai: opponent, current: player, activeTab: 'offensive',
  selectedTechniqueId: null, logExpanded: true,
});
assert.match(destroyed, /Solo destruído/);
assert.match(why(player, opponent, {
  id: 'ground-test', n: 'Técnica de solo', t: 'atk', atk: 1000, needsIntactGround: true,
}), /Requer solo intacto/);

tick();
assert.equal(G.arena.terrain.cyclesLeft, 2, 'o ciclo parcial da destruição não conta');
tick();
assert.equal(G.arena.terrain.cyclesLeft, 1);
tick();
assert.equal(groundIntact(G), true, 'o solo recupera após dois ciclos completos');
assert.equal(G.arena.terrain.cyclesLeft, 0);

S.G = null;
console.log('arena-smoke: OK');

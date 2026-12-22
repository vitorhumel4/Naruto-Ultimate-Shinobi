import assert from 'node:assert/strict';
import {CH} from '../js/data/characters.js';
import {renderBattleScreen} from '../js/battle-screen.js';
import {destroyTerrainByTechnique} from '../js/engine/combat.js';
import {tick} from '../js/engine/effects.js';
import {arenaBlock, createArenaState, destroyTerrain, groundDestroyed, groundIntact} from '../js/engine/arena.js';
import {S, mk, why} from '../js/engine/rules.js';
import {moveFighter} from '../js/engine/movement.js';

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
assert.match(selection, /Altura solo/);
assert.match(selection, /Prof\. solo/);
for (const character of Object.values(CH)) {
  assert(character.T.some(item => item.id === 'obstacleRun'), `${character.n} has universal Correr em Obstáculos`);
}
assert.equal(CH['naruto-waves'].T.find(item => item.id === 'unexpected').depth, 'sub1');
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
assert.equal(why(player, opponent, CH.naruto.T.find(item => item.id === 'obstacleRun')), '');
assert.equal(arenaBlock(G, player, CH.naruto.T.find(item => item.id === 'obstacleRun')), '');

moveFighter(G, opponent, {height: 'max'});
assert.match(why(player, opponent, {id: 'short-test', n: 'Ataque curto', t: 'atk', atk: 1000}), /não alcança a altura/);
player.hiraishinRangeAdvantage = true;
assert.equal(why(player, opponent, {id: 'hiraishin-short-test', n: 'Ataque curto', t: 'atk', atk: 1000}), '');
player.hiraishinRangeAdvantage = false;
assert.equal(why(player, opponent, {id: 'air-test', n: 'Ataque antiaéreo', t: 'atk', atk: 1000, hitsAir: true}), '');
moveFighter(G, opponent, {height: 'ground', depth: 'sub1'});
assert.match(why(player, opponent, {id: 'depth-test', n: 'Ataque comum', t: 'atk', atk: 1000}), /não alcança a profundidade/);
assert.equal(why(player, opponent, {id: 'depth-pierce-test', n: 'Ataque perfurante', t: 'atk', atk: 1000, piercesGround: true}), '');
assert.equal(why(player, opponent, {id: 'mandatory-terrain-test', n: 'Destruição obrigatória', t: 'atk', atk: 1000, mandatoryTerrainDestruction: true}), '');
const positionedHud = renderBattleScreen({
  G, me: player, ai: opponent, current: player, activeTab: 'offensive',
  selectedTechniqueId: null, logExpanded: true,
});
assert.match(positionedHud, /Altura solo/);
assert.match(positionedHud, /Prof\. sub1/);

tick();
assert.equal(G.arena.terrain.cyclesLeft, 2, 'o ciclo parcial da destruição não conta');
tick();
assert.equal(G.arena.terrain.cyclesLeft, 1);
tick();
assert.equal(groundIntact(G), true, 'o solo recupera após dois ciclos completos');
assert.equal(G.arena.terrain.cyclesLeft, 0);

moveFighter(G, opponent, {height: 'ground', depth: 'sub1'});
G.terrainChoice = 'attack';
const undergroundSelection = renderBattleScreen({
  G, me: player, ai: opponent, current: player, activeTab: 'offensive',
  selectedTechniqueId: technique.id, logExpanded: true,
});
assert.match(undergroundSelection, /Destruir o terreno/);
assert.match(undergroundSelection, /não alcança a profundidade/);
G.terrainChoice = 'destroy';
const destructionSelection = renderBattleScreen({
  G, me: player, ai: opponent, current: player, activeTab: 'offensive',
  selectedTechniqueId: technique.id, logExpanded: true,
});
assert.doesNotMatch(destructionSelection, /Indisponível agora/);
assert.equal(destroyTerrainByTechnique(player, opponent, technique), true);
assert.equal(G.arena.positions[1].depth, 'ground');
assert.match(G.log.at(-1)[1], /Expulsos do subsolo: Sasuke/);

S.G = null;
console.log('arena-smoke: OK');

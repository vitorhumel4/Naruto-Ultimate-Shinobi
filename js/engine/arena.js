// Sistema de Arena (Etapa 1). Módulo puro: não importa regras de combate nem dados de personagens,
// para poder ser usado por rules.js, combat.js, effects.js, battle.js, pela IA e pela interface.
//
// Estado em G.arena:
//   terrain.destroyed = destruição FÍSICA do solo (técnicas poderosas, recupera sozinha);
//   terrain.unusable  = INUTILIZAÇÃO do solo (ex.: inundação); é independente de destroyed.
//   positions[i]      = { distance, height, depth } de cada lutador (índice em G.P).
import {DEFAULT_ARENA_ID, DISTANCES, HEIGHTS, DEPTHS, getArenaDefinition} from '../data/arenas.js';
import {applyTerrainDestructionToDepths} from './movement.js';

export const RECOVERY_CYCLES = 2;                 // ciclos completos para o solo destruído se recuperar
export const OBSTACLE_RUN_ID = 'obstacleRun';     // id da técnica "Correr em Obstáculos"

// ---------- regra dos 3 requisitos da destruição opcional ----------
export const OPTIONAL_DESTRUCTION = Object.freeze({minRank: 'S', minAtk: 200000, minTargets: 3});
const RANK_ORDER = Object.freeze({'S/R': 0, C: 1, B: 2, A: 3, S: 4, SS: 5, SSS: 6});

export const rankAtLeast = (rank, minimum = OPTIONAL_DESTRUCTION.minRank) =>
  (RANK_ORDER[rank] ?? -1) >= RANK_ORDER[minimum];

const numericAtk = (t, f) => {
  try {
    const value = typeof t.atk === 'function' ? t.atk(f) : t.atk;
    return Number.isFinite(value) ? value : (value === Infinity ? Infinity : 0);
  } catch { return 0; }
};

export const targetCountOf = t => (t.ilimitado || t.maxTargets === Infinity) ? Infinity : (t.maxTargets ?? 1);

// Os 3 requisitos têm de valer ao mesmo tempo: Rank S ou superior, ATK >= 200.000 e 3 alvos ou mais.
export function meetsOptionalDestructionCriteria(t, f = {}) {
  if (!t || t.t !== 'atk') return false;
  return rankAtLeast(t.rk) && numericAtk(t, f) >= OPTIONAL_DESTRUCTION.minAtk && targetCountOf(t) >= OPTIONAL_DESTRUCTION.minTargets;
}

// ---------- criação do estado ----------
export const createPosition = (positioning = {}) => ({
  distance: positioning.startDistance || 'short',
  height: positioning.startHeight || 'ground',
  depth: positioning.startDepth || 'ground'
});

export function createArenaState(id = DEFAULT_ARENA_ID, fighterCount = 2) {
  const def = getArenaDefinition(id);
  return {
    id: def.id,
    name: def.name,
    scenery: {...def.scenery},
    terrain: {
      destroyed: false,
      unusable: false,
      unusableReason: null,
      destroyedAtRound: null,
      destroyedBy: null,
      cyclesLeft: 0,
      destructions: 0,
      water: def.terrain.water,
      obstacles: [...def.terrain.obstacles],
      destructible: def.terrain.destructible
    },
    bonuses: [...def.terrain.environmentalBonuses],
    positions: Array.from({length: fighterCount}, () => createPosition(def.positioning))
  };
}

// ---------- consulta do solo ----------
export const groundDestroyed = G => !!G?.arena?.terrain.destroyed;
export const groundUnusable = G => !!G?.arena?.terrain.unusable;
export const groundIntact = G => !G?.arena || (!G.arena.terrain.destroyed && !G.arena.terrain.unusable);

export function terrainStatus(G) {
  const terrain = G?.arena?.terrain;
  if (!terrain) return {kind: 'intact', label: 'Solo intacto', cyclesLeft: 0};
  if (terrain.destroyed) return {kind: 'destroyed', label: 'Solo destruído', cyclesLeft: terrain.cyclesLeft};
  if (terrain.unusable) return {kind: 'unusable', label: 'Solo inutilizado', cyclesLeft: 0};
  return {kind: 'intact', label: 'Solo intacto', cyclesLeft: 0};
}

// ---------- destruição e recuperação ----------
// Nova destruição (mesmo com o solo já destruído) reinicia o contador de recuperação.
export function destroyTerrain(G, {by = null, technique = null, depth = 'sub1'} = {}) {
  const terrain = G?.arena?.terrain;
  if (!terrain || !terrain.destructible) return {ok: false, restarted: false};
  const restarted = terrain.destroyed;
  terrain.destroyed = true;
  terrain.destroyedAtRound = G.round;
  terrain.destroyedBy = {slot: by, technique};
  terrain.cyclesLeft = RECOVERY_CYCLES;
  terrain.destructions++;
  const expelled = applyTerrainDestructionToDepths(G, depth);
  return {ok: true, restarted, expelled};
}

// Chamado ao fim de cada rodada, antes de G.round aumentar.
// O ciclo em que o solo foi destruído é parcial e não conta; contam os ciclos completos seguintes.
export function advanceArenaCycle(G) {
  const terrain = G?.arena?.terrain;
  if (!terrain?.destroyed) return null;
  if (G.round <= terrain.destroyedAtRound) return 'waiting';
  terrain.cyclesLeft = Math.max(0, terrain.cyclesLeft - 1);
  if (terrain.cyclesLeft > 0) return 'counting';
  terrain.destroyed = false;
  terrain.destroyedAtRound = null;
  terrain.destroyedBy = null;
  return 'recovered';
}

// Inutilização (ex.: inundação) é um estado separado da destruição física.
export function setGroundUnusable(G, reason = 'flood') {
  const terrain = G?.arena?.terrain;
  if (!terrain) return false;
  terrain.unusable = true;
  terrain.unusableReason = reason;
  return true;
}
export function clearGroundUnusable(G) {
  const terrain = G?.arena?.terrain;
  if (!terrain) return false;
  terrain.unusable = false;
  terrain.unusableReason = null;
  return true;
}

// ---------- escolha da destruição opcional ----------
export const canChooseTerrainDestruction = (G, f, t) =>
  !!G?.arena?.terrain.destructible && meetsOptionalDestructionCriteria(t, f);

// A CPU só destrói o terreno se houver benefício: solo ainda intacto e oponente dependente do solo.
export function aiWantsTerrainDestruction(G, f, o, t) {
  if (!canChooseTerrainDestruction(G, f, t) || !groundIntact(G)) return false;
  const position = positionOf(G, o);
  return !!position && (position.depth !== 'ground' || !!o.on?.groundDependent);
}

// ---------- posicionamento (base da Etapa 2) ----------
export const positionOf = (G, fighter) => {
  const index = G?.P?.indexOf(fighter) ?? -1;
  return index >= 0 ? G.arena?.positions?.[index] || null : fighter?.duoPos || null;
};
export const isFlying = position => !!position && position.height !== 'ground';
export const isUnderground = position => !!position && position.depth !== 'ground';

export function setPosition(G, fighter, patch = {}) {
  const position = positionOf(G, fighter);
  if (!position) return false;
  if ('distance' in patch && !DISTANCES.includes(patch.distance)) return false;
  if ('height' in patch && !HEIGHTS.includes(patch.height)) return false;
  if ('depth' in patch && !DEPTHS.includes(patch.depth)) return false;
  Object.assign(position, patch);
  return true;
}

// ---------- efeitos do solo sobre as técnicas ----------
// Flags opcionais nas técnicas (nenhuma técnica atual as usa, então o 1v1 não muda):
//   needsIntactGround  — depende de contato com solo intacto;
//   entersUnderground  — entra no subsolo;
//   groundMovement     — movimento terrestre que, com o solo destruído, exige Correr em Obstáculos.
// "Correr em Obstáculos" fica disponível no catálogo de todos, mas precisa estar ativo para permitir
// movimento terrestre sobre solo destruído; quem está voando não precisa dele.
export function arenaBlock(G, f, t, hasGroundPermission = false) {
  if (t?.id === OBSTACLE_RUN_ID) return '';
  const arena = G?.arena;
  if (!arena) return '';
  const terrain = arena.terrain;
  if (t.needsIntactGround && (terrain.destroyed || terrain.unusable))
    return terrain.destroyed ? 'Requer solo intacto: o terreno está destruído' : 'Requer solo utilizável: o solo está inutilizado';
  if (t.entersUnderground && (terrain.destroyed || terrain.unusable))
    return terrain.destroyed ? 'Subsolo bloqueado: o solo está destruído' : 'Subsolo bloqueado: o solo está inutilizado';
  if (t.groundMovement && terrain.destroyed) {
    const flying = isFlying(positionOf(G, f));
    if (hasGroundPermission && !flying && !f.on?.[OBSTACLE_RUN_ID]) return 'Solo destruído: requer Correr em Obstáculos ativo';
  }
  return '';
}

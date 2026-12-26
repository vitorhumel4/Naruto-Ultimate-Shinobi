import {DISTANCES, HEIGHTS, DEPTHS} from '../data/arenas.js';
import {positionOf, setPosition, isFlying, isUnderground} from './arena.js';

export const HEIGHT_RANK = Object.freeze({
  ground: 0,
  low: 1,
  mid: 2,
  max: 3,
});

export const DEPTH_RANK = Object.freeze({
  ground: 0,
  sub1: 1,
  sub2: 2,
});

export const DISTANCE_RANK = Object.freeze({
  short: 0,
  medium: 1,
  long: 2,
});

export function ensurePosition(G, fighter) {
  const pos = positionOf(G, fighter);
  if (!pos) return {distance: 'short', height: 'ground', depth: 'ground'};
  if (!DISTANCES.includes(pos.distance)) pos.distance = 'short';
  if (!HEIGHTS.includes(pos.height)) pos.height = 'ground';
  if (!DEPTHS.includes(pos.depth)) pos.depth = 'ground';
  return pos;
}

export function canReachHeight(attackerPos, defenderPos, t = {}) {
  const atkH = HEIGHT_RANK[attackerPos?.height || 'ground'] ?? 0;
  const defH = HEIGHT_RANK[defenderPos?.height || 'ground'] ?? 0;
  if (defH === 0) return true;
  if (t.hitsAir || t.airborne || t.antiAir) return true;

  if (defH === 1) {
    // Altura baixa: imune a curto comum, mas ataques rápidos de curto alcance podem se aproximar.
    if ((t.range || 'short') === 'short' && !t.quickShortRange && !t.lunge) return false;
    return true;
  }
  if (defH === 2) {
    // Altura média: imune a curto alcance; médio e longo alcançam.
    return (t.range || 'short') !== 'short';
  }
  // Altura máxima: somente longo alcance.
  return t.range === 'long' || (t.tg || 0) >= 20;
}

export function canReachDepth(attacker, defenderPos, t = {}, canSenseFn = null) {
  const defD = DEPTH_RANK[defenderPos?.depth || 'ground'] ?? 0;
  if (defD === 0) return true;
  if (t.hitsUnderground || t.undergroundAttack) {
    const maxDepth = DEPTH_RANK[t.maxDepth || 'sub1'] ?? 1;
    return maxDepth >= defD;
  }
  if (defD === 1) {
    if (t.piercesGround || t.terrainDestructionLevel >= 1) return true;
    if (t.requiresSensorForUnderground && typeof canSenseFn === 'function') {
      return canSenseFn(defenderPos.requiredSensorLevel || 1);
    }
    return false;
  }
  // Subsolo nível 2: exige técnica capaz de alcançar sub2.
  return (DEPTH_RANK[t.maxDepth || 'ground'] ?? 0) >= 2 || (t.terrainDestructionLevel || 0) >= 2;
}

export function applyTerrainDestructionToDepths(G, destructionDepth = 'sub1') {
  const limit = DEPTH_RANK[destructionDepth] ?? 1;
  const expelled = [];
  if (!G?.P || !G?.arena?.positions) return expelled;
  G.P.forEach((fighter, idx) => {
    const pos = G.arena.positions[idx];
    if (!pos) return;
    const currentDepth = DEPTH_RANK[pos.depth] ?? 0;
    if (currentDepth > 0 && currentDepth <= limit) {
      pos.depth = 'ground';
      pos.height = 'ground';
      expelled.push(fighter);
    }
  });
  return expelled;
}

// Aplica voo/subsolo dos modos ativos (técnicas com flightMax ou depth) à posição.
// positionBy guarda o modo responsável, para voltar ao solo quando ele acabar.
export function syncFighterPosition(G, fighter, techniques = []) {
  const pos = positionOf(G, fighter);
  if (!pos) return;
  // Perdeu o modo exigido: o voo acaba.
  for (const t of techniques) {
    if (t.requiresActive && fighter.on?.[t.id] && !t.requiresActive.some(id => fighter.on[id])) delete fighter.on[t.id];
  }
  const active = techniques.find(t => t.t === 'flag' && (t.flightMax || t.depth) && fighter.on?.[t.id]);
  if (pos.positionBy && pos.positionBy !== active?.id) {
    pos.height = 'ground';
    pos.depth = 'ground';
    delete pos.positionBy;
  }
  if (!active) return;
  // Expulso do subsolo pela destruição do terreno: o modo termina.
  if (pos.positionBy && active.depth && pos.depth === 'ground') {
    delete fighter.on[active.id];
    delete pos.positionBy;
    return;
  }
  if (pos.positionBy) return;
  pos.height = active.flightMax || 'ground';
  pos.depth = active.depth || 'ground';
  pos.positionBy = active.id;
}

export function moveFighter(G, fighter, {distance, height, depth} = {}) {
  const patch = {};
  if (distance) patch.distance = distance;
  if (height) patch.height = height;
  if (depth) patch.depth = depth;
  return setPosition(G, fighter, patch);
}

export {isFlying, isUnderground};

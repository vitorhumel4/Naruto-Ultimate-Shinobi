// Parâmetros de habilidade. Nenhum nível modifica atributos, custos ou regras de combate.
export const AI_LEVELS = Object.freeze([
  Object.freeze({
    id: 'facil', name: 'Fácil', errorChance: 0.52, optionsConsidered: 1,
    activationChance: 0.42, activationsPerTurn: 1, threatAccuracy: 0.48,
    escapeQuality: 0.52, reactionQuality: 0.50, resourceDiscipline: 0.35, comboUse: 0.15
  }),
  Object.freeze({
    id: 'medio', name: 'Médio', errorChance: 0.30, optionsConsidered: 2,
    activationChance: 0.62, activationsPerTurn: 1, threatAccuracy: 0.68,
    escapeQuality: 0.68, reactionQuality: 0.67, resourceDiscipline: 0.55, comboUse: 0.38
  }),
  Object.freeze({
    id: 'dificil', name: 'Difícil', errorChance: 0.13, optionsConsidered: 4,
    activationChance: 0.82, activationsPerTurn: 2, threatAccuracy: 0.86,
    escapeQuality: 0.86, reactionQuality: 0.86, resourceDiscipline: 0.78, comboUse: 0.68
  }),
  Object.freeze({
    id: 'muito-dificil', name: 'Muito difícil', errorChance: 0.02, optionsConsidered: 8,
    activationChance: 0.97, activationsPerTurn: 3, threatAccuracy: 1,
    escapeQuality: 0.95, reactionQuality: 0.95, resourceDiscipline: 0.96, comboUse: 0.95,
    neverUnderestimateThreat: true
  }),
  Object.freeze({
    id: 'adaptativo', name: 'Adaptativo', adaptive: true, minLevel: 0, maxLevel: 3, defaultLevel: 1
  })
]);

export const DIFF = Object.freeze(AI_LEVELS.map(level => level.name));
export const FIXED_AI_LEVELS = Object.freeze(AI_LEVELS.slice(0, 4));

export function clampAiLevel(level) {
  const n = Number(level);
  return Number.isFinite(n) ? Math.max(0, Math.min(3, Math.trunc(n))) : 1;
}

export function aiLevelFor(fighter) {
  return FIXED_AI_LEVELS[clampAiLevel(fighter?.diff)];
}

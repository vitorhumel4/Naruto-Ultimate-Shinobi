import {clampAiLevel} from '../data/ai-levels.js';

export const ADAPTIVE_STORAGE_KEY = 'naruto-duelo-shinobi:ai-adaptive:v1';
const emptyState = () => ({
  version: 1, initialized: false, level: 1, matches: 0,
  playerWins: 0, botWins: 0, draws: 0, playerWinStreak: 0, botWinStreak: 0, history: []
});
let memoryState = emptyState();

function normalizeState(value) {
  if (!value || typeof value !== 'object') return emptyState();
  return {
    ...emptyState(), ...value, version: 1,
    initialized: !!value.initialized,
    level: clampAiLevel(value.level),
    matches: Math.max(0, Number(value.matches) || 0),
    playerWins: Math.max(0, Number(value.playerWins) || 0),
    botWins: Math.max(0, Number(value.botWins) || 0),
    draws: Math.max(0, Number(value.draws) || 0),
    playerWinStreak: Math.max(0, Number(value.playerWinStreak) || 0),
    botWinStreak: Math.max(0, Number(value.botWinStreak) || 0),
    history: Array.isArray(value.history) ? value.history.slice(-20) : []
  };
}

function copy(value) {
  return JSON.parse(JSON.stringify(value));
}

export function readAdaptiveState() {
  try {
    const storage = globalThis.localStorage;
    const raw = storage?.getItem(ADAPTIVE_STORAGE_KEY);
    if (raw) {
      memoryState = normalizeState(JSON.parse(raw));
      return copy(memoryState);
    }
  } catch {
    // localStorage pode estar ausente, bloqueado ou conter JSON inválido.
  }
  return copy(memoryState);
}

function saveAdaptiveState(value) {
  memoryState = normalizeState(value);
  try {
    const storage = globalThis.localStorage;
    storage?.setItem(ADAPTIVE_STORAGE_KEY, JSON.stringify(memoryState));
  } catch {
    // O jogo continua usando a cópia em memória se o navegador bloquear o armazenamento.
  }
  return copy(memoryState);
}

export function beginAdaptiveRun(initialLevel = 1, reset = false) {
  const state = readAdaptiveState();
  if (reset || !state.initialized) {
    state.initialized = true;
    state.level = clampAiLevel(initialLevel);
    state.playerWinStreak = 0;
    state.botWinStreak = 0;
    return saveAdaptiveState(state);
  }
  return state;
}

function hpPercent(fighter) {
  return fighter?.mx?.hp > 0 ? Math.max(0, fighter.cur.hp / fighter.mx.hp) : 0;
}

function setLevel(state, delta) {
  const before = state.level;
  state.level = clampAiLevel(before + Math.max(-1, Math.min(1, delta)));
  return {before, after: state.level, changed: before !== state.level};
}

export function adaptDuringMatch(game) {
  if (!game?.adaptive || game.over) return null;
  const {playerIndex, botIndex} = game.adaptive;
  const player = game.P[playerIndex], bot = game.P[botIndex];
  if (!player || !bot || game.adaptive.lastRound === game.round) return null;
  game.adaptive.lastRound = game.round;

  const margin = hpPercent(player) - hpPercent(bot);
  const delta = margin >= 0.22 ? 1 : margin <= -0.22 ? -1 : 0;
  if (!delta) return {changed: false, level: bot.diff, margin};

  const state = readAdaptiveState();
  const result = setLevel(state, delta);
  bot.diff = result.after;
  saveAdaptiveState(state);
  return {...result, margin, level: bot.diff};
}

export function recordAdaptiveMatch(game, selection = null) {
  if (!game?.adaptive || game.adaptiveRecorded) return null;
  game.adaptiveRecorded = true;
  const {playerIndex, botIndex} = game.adaptive;
  const player = game.P[playerIndex], bot = game.P[botIndex];
  if (!player || !bot) return null;

  const playerHp = hpPercent(player), botHp = hpPercent(bot), margin = playerHp - botHp;
  const state = readAdaptiveState();
  const winnerSlot = Number.isInteger(game.winnerSlot) ? game.winnerSlot : null;
  const outcome = winnerSlot === playerIndex ? 'player' : winnerSlot === botIndex ? 'bot' : 'draw';

  if (outcome === 'player') {
    state.playerWins++;
    state.playerWinStreak++;
    state.botWinStreak = 0;
  } else if (outcome === 'bot') {
    state.botWins++;
    state.botWinStreak++;
    state.playerWinStreak = 0;
  } else {
    state.draws++;
    state.playerWinStreak = 0;
    state.botWinStreak = 0;
  }
  state.matches++;

  let delta = margin >= 0.15 ? 1 : margin <= -0.15 ? -1 : 0;
  if (state.playerWinStreak >= 2) delta = 1;
  if (state.botWinStreak >= 2) delta = -1;
  const adjustment = setLevel(state, delta);
  state.history.push({
    match: state.matches, outcome, playerHp, botHp,
    levelUsed: clampAiLevel(bot.diff), nextLevel: state.level
  });
  state.history = state.history.slice(-20);
  state.initialized = true;
  const saved = saveAdaptiveState(state);
  if (selection) {
    selection.adaptiveStart = saved.level;
    selection.adaptiveStartChanged = false;
  }
  return {...adjustment, state: saved, outcome, margin};
}

export function resetAdaptiveStateForTest(level = 1) {
  memoryState = {...emptyState(), initialized: true, level: clampAiLevel(level)};
  try {
    globalThis.localStorage?.removeItem(ADAPTIVE_STORAGE_KEY);
  } catch {
    // Test reset must also work when storage is unavailable.
  }
  return copy(memoryState);
}

const STORAGE_KEY = 'dueloShinobi.soundEnabled';

const RECIPES = {
  attack: [[190, 0.11, 'sawtooth', 0], [360, 0.08, 'triangle', 0.06]],
  genjutsu: [[520, 0.16, 'sine', 0], [410, 0.22, 'sine', 0.1]],
  'genjutsu-impact': [[610, 0.12, 'sine', 0], [470, 0.2, 'sine', 0.08]],
  transform: [[155, 0.2, 'triangle', 0], [310, 0.2, 'sine', 0.08], [465, 0.24, 'sine', 0.17]],
  susanoo: [[85, 0.24, 'triangle', 0], [125, 0.32, 'sawtooth', 0.09]],
  damage: [[115, 0.1, 'square', 0], [82, 0.16, 'triangle', 0.05]],
  blocked: [[480, 0.07, 'triangle', 0], [295, 0.1, 'sine', 0.05]],
  evade: [[720, 0.07, 'sine', 0], [920, 0.09, 'sine', 0.05]],
  impact: [[350, 0.1, 'triangle', 0]],
  'clone-break': [[680, 0.06, 'sine', 0], [380, 0.1, 'triangle', 0.04]],
  activate: [[320, 0.08, 'sine', 0]],
};

export function createBattleSound() {
  let enabled = true;
  try {
    if (globalThis.localStorage?.getItem(STORAGE_KEY) === 'off') enabled = false;
  } catch {}

  let context = null;
  const audioContextClass = () => globalThis.AudioContext || globalThis.webkitAudioContext;

  function unlock() {
    if (!enabled) return;
    try {
      const AudioContext = audioContextClass();
      if (!AudioContext) return;
      context ||= new AudioContext();
      if (context.state === 'suspended') void context.resume();
    } catch {}
  }

  function play(kind) {
    if (!enabled) return;
    const recipe = RECIPES[kind];
    if (!recipe) return;
    unlock();
    if (!context) return;
    const now = context.currentTime;
    for (const [frequency, duration, waveform, delay] of recipe) {
      try {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const start = now + delay;
        oscillator.type = waveform;
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.035, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + duration + 0.015);
      } catch {}
    }
  }

  function toggle() {
    enabled = !enabled;
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
    } catch {}
    if (enabled) play('activate');
    return enabled;
  }

  return {get enabled() { return enabled; }, unlock, play, toggle};
}

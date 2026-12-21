// Catálogo de arenas. Etapa 1: só a Arena Neutra.
// Cada arena separa três componentes independentes:
//   scenery     = cenário (aparência);
//   terrain     = terreno (solo, água, obstáculos, destruição);
//   positioning = posicionamento inicial (alcance, altura e profundidade).
// Arenas personalizadas (Etapa 3) entram aqui sem mudar o motor.

export const DEFAULT_ARENA_ID = 'neutral';

// Alcance, altura e profundidade usados pelo posicionamento (Etapa 2 ativa voo e subsolo).
export const DISTANCES = Object.freeze(['short', 'medium', 'long']);
export const HEIGHTS = Object.freeze(['ground', 'low', 'mid', 'max']);
export const DEPTHS = Object.freeze(['ground', 'sub1', 'sub2']);

export const ARENAS = Object.freeze({
  neutral: Object.freeze({
    id: 'neutral',
    name: 'Arena Neutra',
    scenery: Object.freeze({
      id: 'open-field',
      description: 'Campo aberto, sem cenário que altere o combate.'
    }),
    terrain: Object.freeze({
      ground: 'solid',          // solo sólido e intacto
      water: false,
      obstacles: Object.freeze([]),
      destructible: true,
      environmentalBonuses: Object.freeze([])   // sem bônus ambientais
    }),
    positioning: Object.freeze({
      startDistance: 'short',   // alcance curto
      startHeight: 'ground',    // todos no chão
      startDepth: 'ground'
    })
  })
});

export const getArenaDefinition = id => ARENAS[id] || ARENAS[DEFAULT_ARENA_ID];

// Associação central dos assets de combate.
// Os caminhos são relativos à raiz do jogo (compatíveis com GitHub Pages em subpastas).
// sprite: null significa que a arte específica ainda não foi fornecida; a arena usa o placeholder genérico.
const spriteExpected = key => `imagens/sprites/${key}-sprite.png`;

export const BATTLE_ASSETS = {
  backgrounds: {
    // Arte vetorial local de reserva; o jogo ainda não possui seleção de arena.
    default: 'imagens/cenarios/arena-padrao.svg',
  },
  placeholders: {
    fighter: 'imagens/sprites/placeholder-shinobi.svg',
  },
  characters: {
    naruto: { portrait: 'imagens/naruto-full.png', sprite: 'imagens/sprites/naruto-full-sprite.png', spriteExpected: 'imagens/sprites/naruto-full-sprite.png' },
    'naruto-waves': { portrait: 'imagens/naruto-waves.png', portraitFallback: 'imagens/naruto-full.png', sprite: 'imagens/sprites/naruto-kid-sprites.png', spriteExpected: 'imagens/sprites/naruto-kid-sprites.png' },
    sasuke: { portrait: 'imagens/Sasuke.png', sprite: 'imagens/sprites/sasuke-full-sprite.png', spriteExpected: 'imagens/sprites/sasuke-full-sprite.png' },
    'sasuke-academy': { portrait: 'imagens/sasuke-academia.png', portraitFallback: 'imagens/Sasuke.png', sprite: 'imagens/sprites/sasuke-academia-sprite.png', spriteExpected: 'imagens/sprites/sasuke-academia-sprite.png' },
    'sasuke-waves': { portrait: 'imagens/sasuke-waves.png', portraitFallback: 'imagens/Sasuke.png', sprite: 'imagens/sprites/sasuke-waves-sprite.png', spriteExpected: 'imagens/sprites/sasuke-waves-sprite.png' },
    shisui: { portrait: 'imagens/shisui-full.png', sprite: 'imagens/sprites/shisui.png', spriteExpected: 'imagens/sprites/shisui.png' },
    'shisui-crianca': { portrait: 'imagens/shisui-crianca.png', portraitFallback: 'imagens/shisui-full.png', sprite: 'imagens/sprites/shisui-crianca-sprite.png', spriteExpected: 'imagens/sprites/shisui-crianca-sprite.png' },
    itachi: { portrait: 'imagens/itachi-full.png', sprite: 'imagens/sprites/itachi-akatsuki-sprite.png', spriteExpected: 'imagens/sprites/itachi-akatsuki-sprite.png' },
    'itachi-crianca': { portrait: 'imagens/itachi-crianca.png', portraitFallback: 'imagens/itachi-full.png', sprite: 'imagens/sprites/itachi-crianca.png', spriteExpected: 'imagens/sprites/itachi-crianca.png' },
    'itachi-anbu': { portrait: 'imagens/itachi-anbu.png', portraitFallback: 'imagens/itachi-full.png', sprite: 'imagens/sprites/itachi-anbu-sprite.png', spriteExpected: 'imagens/sprites/itachi-anbu-sprite.png' },
    'itachi-massacre': { portrait: 'imagens/itachi-massacre.png', portraitFallback: 'imagens/itachi-full.png', sprite: 'imagens/sprites/itachi-massacre-sprite.png', spriteExpected: 'imagens/sprites/itachi-massacre-sprite.png' },
    'itachi-akatsuki': { portrait: 'imagens/itachi-akatsuki.png', portraitFallback: 'imagens/itachi-full.png', sprite: 'imagens/sprites/itachi-akatsuki-sprite.png', spriteExpected: 'imagens/sprites/itachi-akatsuki-sprite.png' },
    'itachi-akatsuki-doente': { portrait: 'imagens/itachi-akatsuki-doente.png', portraitFallback: 'imagens/itachi-akatsuki.png', sprite: 'imagens/sprites/itachi-doente-sprite.png', spriteExpected: 'imagens/sprites/itachi-doente-sprite.png' },
    'itachi-guerra': { portrait: 'imagens/itachi-guerra.png', portraitFallback: 'imagens/itachi-full.png', sprite: 'imagens/sprites/itachi-guerra-sprite.png', spriteExpected: 'imagens/sprites/itachi-guerra-sprite.png' },
    'itachi-full': { portrait: 'imagens/itachi-full.png', sprite: 'imagens/sprites/itachi-full-sprite.png', spriteExpected: 'imagens/sprites/itachi-full-sprite.png' },
    minato: { portrait: 'imagens/minato.png', sprite: 'imagens/sprites/minato-sprite.png', spriteExpected: 'imagens/sprites/minato-sprite.png' },
    'minato-jonnin': { portrait: 'imagens/minato-jonin.png', portraitFallback: 'imagens/minato.png', sprite: 'imagens/sprites/minato-jonin-sprite.png', spriteExpected: 'imagens/sprites/minato-jonin-sprite.png' },
    'minato-hokage': { portrait: 'imagens/minato-hokage.png', portraitFallback: 'imagens/minato.png', sprite: 'imagens/sprites/minato-hokage-sprite.png', spriteExpected: 'imagens/sprites/minato-hokage-sprite.png' },
    'minato-guerra': { portrait: 'imagens/minato-edo.png', portraitFallback: 'imagens/minato.png', sprite: 'imagens/sprites/minato-edo-sprite.png', spriteExpected: 'imagens/sprites/minato-edo-sprite.png' },
    'minato-full': { portrait: 'imagens/Minato-full.png', portraitFallback: 'imagens/minato.png', sprite: 'imagens/sprites/minato-hokage-sprite.png', spriteExpected: 'imagens/sprites/minato-hokage-sprite.png' },
  },
  // Ícones vetoriais são desenhados localmente: não dependem de fontes-ícone nem de URLs.
  categoryIcons: {
    activations: '<path d="M12 2 4.5 13h5l-1 9L19.5 10h-5l1-8z"/>',
    armaments: '<path d="m14 4 6 6M4 20l5.5-5.5m-2-2L15 5.5a2.12 2.12 0 0 1 3 3L10.5 16M4 20l4-1-3-3-1 4z"/>',
    modes: '<path d="M12 3a9 9 0 1 0 9 9h-9zM12 3v9h9a9 9 0 0 0-9-9z"/>',
    invocations: '<path d="M12 2 3 12l9 10 9-10-9-10zM7 12h10M12 7v10"/>',
    offensive: '<path d="M12 2 14 9l7 3-7 2-2 8-2-8-7-2 7-3 2-7z"/>',
    defensive: '<path d="M12 3 20 6v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-3zM9 12l2 2 4-5"/>',
    supplementary: '<path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8m0-12.8L5.6 18.4"/>',
    other: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  },
};

export function categoryIcon(name) {
  const paths = BATTLE_ASSETS.categoryIcons[name] || BATTLE_ASSETS.categoryIcons.other;
  return `<svg class="category-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

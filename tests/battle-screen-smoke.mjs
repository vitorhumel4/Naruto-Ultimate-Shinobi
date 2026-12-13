import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {CH} from '../js/data/characters.js';
import {BATTLE_ASSETS} from '../js/data/battle-assets.js';
import {renderBattleScreen} from '../js/battle-screen.js';
import {S, mk} from '../js/engine/rules.js';
import {markVisualEvent} from '../js/engine/visual-events.js';
import {createBattleSound} from '../js/ui/battle-audio.js';

const ids = Object.keys(CH).sort();
assert.deepEqual(Object.keys(BATTLE_ASSETS.characters).sort(), ids, 'cada ID real deve ter uma entrada de assets');
assert(existsSync(BATTLE_ASSETS.backgrounds.default), 'a arena local deve existir');
assert(existsSync(BATTLE_ASSETS.placeholders.fighter), 'o placeholder local de lutador deve existir');
for (const asset of Object.values(BATTLE_ASSETS.characters)) {
  if (asset.portrait) assert(existsSync(asset.portrait), `retrato mapeado deve existir: ${asset.portrait}`);
  if (asset.portraitFallback) assert(existsSync(asset.portraitFallback), `retrato reserva deve existir: ${asset.portraitFallback}`);
  if (asset.sprite) assert(existsSync(asset.sprite), `sprite mapeado deve existir: ${asset.sprite}`);
}
for (const [key, path] of Object.entries({
  naruto: 'imagens/sprites/naruto-full-sprite.png',
  'naruto-waves': 'imagens/sprites/naruto-kid-sprites.png',
  sasuke: 'imagens/sprites/sasuke-full-sprite.png',
  'sasuke-academy': 'imagens/sprites/sasuke-academia-sprite.png',
  itachi: 'imagens/sprites/itachi.png',
  shisui: 'imagens/sprites/shisui.png',
  minato: 'imagens/minato.png',
  'minato-jonnin': 'imagens/minato-jonin.png',
  'minato-hokage': 'imagens/minato-hokage.png',
  'minato-guerra': 'imagens/minato-edo.png',
  'minato-full': 'imagens/Minato-full.png',
})) {
  const field = key.startsWith('minato') ? 'portrait' : 'sprite';
  assert.equal(BATTLE_ASSETS.characters[key][field], path, `${key} deve usar o asset local correto`);
}

const player = mk('minato', true, 1);
const opponent = mk('itachi', false, 1);
const kunai = CH.minato.T.find(technique => technique.id === 'kunai');
assert(kunai, 'Minato deve possuir a técnica comum de kunai usada para validar a prévia');
player.cloneCount = 2;
opponent.on.shar = 99;
const G = S.G = {
  P: [player, opponent], order: [0, 1], i: 0, round: 1, log: [[0, 'Minato empunha uma Kunai.'], [1, 'Itachi ativa o Sharingan.']],
  over: 0, pend: null, cpuMode: false, paused: false, cloneChoice: 1, ui: [],
};
const view = options => renderBattleScreen({
  G, me: player, ai: opponent, current: options.current || player,
  activeTab: options.activeTab || 'armaments', selectedTechniqueId: options.selectedTechniqueId || null,
  logExpanded: true, visualEvent: options.visualEvent || null, intro: !!options.intro,
  soundEnabled: options.soundEnabled ?? true,
});

const html = view({selectedTechniqueId: kunai.id});
assert.equal((html.match(/class="resource-bar/g) || []).length, 6, 'HUD deve renderizar HP, CK e AG para os dois combatentes');
assert(html.includes('Minato — Canônico') && html.includes('Itachi — Canônico'), 'os dois combatentes reais devem aparecer');
assert(html.includes('Estados e passivas') && html.includes('Passivas cadastradas'), 'o painel deve exibir passivas e estados');
assert(html.includes('Clones das Sombras ×2'), 'a interface deve mostrar o total real de clones');
assert.equal((html.match(/class="stage-clone"/g) || []).length, 2, 'a arena deve desenhar duas representações de clone');
assert(html.includes('Empunhar Kunai') && html.includes('Prévia da técnica') && html.includes('Confirmar ação'), 'seleção deve mostrar prévia e confirmação');
assert(html.includes('Rank') && html.includes('Custo'), 'a prévia deve informar rank e custo cadastrados');
assert(html.includes('Minato empunha uma Kunai.') && html.includes('Itachi ativa o Sharingan.'), 'o log deve usar os eventos reais recebidos');
const visualEvent = markVisualEvent(G, 'damage', player, opponent, kunai, 12345);
const feedback = view({visualEvent, intro: true, soundEnabled: false});
assert(feedback.includes('is-entering') && feedback.includes('vfx-actor vfx--damage') && feedback.includes('vfx-target vfx--damage'), 'a entrada e os lados do impacto devem receber classes visuais');
assert(feedback.includes('battle-arena__callout--damage') && feedback.includes('HP'), 'o impacto deve mostrar feedback visual com dano');
const blockedEvent = markVisualEvent(G, 'blocked', player, opponent, kunai);
const blockedFeedback = view({visualEvent: blockedEvent});
assert(blockedFeedback.includes('vfx-actor vfx--blocked') && blockedFeedback.includes('vfx-target vfx--blocked') && blockedFeedback.includes('>DEFESA</span>'), 'o bloqueio deve animar atacante e defensor e priorizar o rótulo de defesa');
const evadeEvent = markVisualEvent(G, 'evade', opponent, player, kunai);
const evadeFeedback = view({visualEvent: evadeEvent});
assert(evadeFeedback.includes('vfx-actor vfx--evade') && evadeFeedback.includes('>ESQUIVA</span>'), 'a esquiva deve animar quem desviou e exibir o rótulo correto');
assert(feedback.includes('aria-pressed="false"') && feedback.includes('Som desligado'), 'o controle de som deve expor estado acessível');
const sound = createBattleSound();
assert.equal(sound.enabled, true, 'som deve vir ativo se não houver preferência salva');
assert.equal(sound.toggle(), false, 'botão deve conseguir silenciar o jogo');
assert.equal(sound.toggle(), true, 'botão deve conseguir reativar o jogo');
for (const label of ['Ativações', 'Armamentos', 'Modos', 'Invocações', 'Jutsus ofensivos', 'Jutsus defensivos', 'Jutsus suplementares'])
  assert(html.includes(label), `categoria deve estar presente: ${label}`);
assert(html.includes('placeholder-shinobi.svg'), 'sprite nulo deve cair no placeholder local');

player.izanamiSkip = 1;
const skipped = view({activeTab: 'offensive'});
assert(skipped.includes('perdeu este turno no loop do Izanami'), 'turno perdido por Izanami deve ser informado');
assert(!skipped.includes('Encerrar turno'), 'não deve mostrar ação para encerrar turno já perdido');
S.G = null;
console.log('battle-screen-smoke: OK (assets, animações, feedback, som, HUD, categorias, clones, estados e Izanami)');

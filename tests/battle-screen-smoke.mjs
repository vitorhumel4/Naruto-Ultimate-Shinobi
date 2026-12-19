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
const S_='imagens/sprites/';
for (const [key, path] of Object.entries({
  naruto: S_+'naruto-full-sprite.png',
  'naruto-waves': S_+'naruto-kid-sprites.png',
  sasuke: S_+'sasuke-full-sprite.png',
  'sasuke-academy': S_+'sasuke-academia-sprite.png',
  'sasuke-waves': S_+'sasuke-waves-sprite.png',
  shisui: S_+'shisui.png',
  'shisui-crianca': S_+'shisui-crianca-sprite.png',
  itachi: S_+'itachi-akatsuki-sprite.png',
  'itachi-crianca': S_+'itachi-crianca.png',
  'itachi-anbu': S_+'itachi-anbu-sprite.png',
  'itachi-massacre': S_+'itachi-massacre-sprite.png',
  'itachi-akatsuki': S_+'itachi-akatsuki-sprite.png',
  'itachi-akatsuki-doente': S_+'itachi-doente-sprite.png',
  'itachi-guerra': S_+'itachi-guerra-sprite.png',
  'itachi-full': S_+'itachi-full-sprite.png',
  minato: S_+'minato-sprite.png',
  'minato-jonnin': S_+'minato-jonin-sprite.png',
  'minato-hokage': S_+'minato-hokage-sprite.png',
  'minato-guerra': S_+'minato-edo-sprite.png',
  'minato-full': S_+'minato-hokage-sprite.png',
})) assert.equal(BATTLE_ASSETS.characters[key].sprite, path, `${key} deve usar o sprite local correto`);
for (const [key, path] of Object.entries({
  minato: 'imagens/minato.png',
  'minato-jonnin': 'imagens/minato-jonin.png',
  'minato-hokage': 'imagens/minato-hokage.png',
  'minato-guerra': 'imagens/minato-edo.png',
  'minato-full': 'imagens/Minato-full.png',
  'shisui-crianca': 'imagens/shisui-crianca.png',
})) assert.equal(BATTLE_ASSETS.characters[key].portrait, path, `${key} deve usar o retrato local correto`);
assert.equal(BATTLE_ASSETS.characters['minato-full'].sprite, BATTLE_ASSETS.characters['minato-hokage'].sprite, 'Minato Hokage e Full compartilham o mesmo sprite');
for (const key of ids) assert(BATTLE_ASSETS.characters[key].sprite, `${key} precisa ter sprite conectado`);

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
assert(html.includes('Kunais do Hiraishin no bolso · 6') && html.includes('Hiraishin defensivo · 6/6 usos restantes'), 'o painel deve informar as kunai disponíveis e os usos defensivos restantes');
assert.equal((html.match(/class="stage-clone"/g) || []).length, 2, 'a arena deve desenhar duas representações de clone');
assert(html.includes('Empunhar Kunai') && html.includes('Prévia da técnica') && html.includes('Confirmar ação'), 'seleção deve mostrar prévia e confirmação');
assert(html.includes('Rank') && html.includes('Custo'), 'a prévia deve informar rank e custo cadastrados');
const activations = view({activeTab: 'activations'});
assert(activations.includes('Kunais no bolso: 6') && activations.includes('Preparar 1 kunai') && activations.includes('setHiraishinKunai(this.value)'), 'a seleção de Preparação deve informar o total no bolso e permitir escolher a quantidade');
assert(activations.includes('Preparação de Terreno (Hiraishin)') && activations.includes('AG 1.000'), 'a ação de preparação deve aparecer com seu custo');
assert(activations.includes('Técnica Sensorial') && activations.includes('CK 1.000'), 'Técnica Sensorial deve aparecer nas ativações com custo correto');
const sasukeWaves = mk('sasuke-waves', true, 1), wavesOpponent = mk('naruto', false, 1);
sasukeWaves.on.shar = 99;
sasukeWaves.observedElementalTechnique = {sourceKey: 'naruto', sourceName: 'Naruto', ckPaid: 2500, technique: {n: 'Katon: Bola de Fogo de Teste'}};
sasukeWaves.copiedTechniques = [{id: 'copy-naruto-testKaton', n: 'Katon: Bola de Fogo de Teste (Copiado)', rk: 'S', t: 'atk', ck: 2500, atk: 1000, elements: ['fire'], copiedTechnique: true}];
const copyGame = {P: [sasukeWaves, wavesOpponent], order: [0, 1], i: 0, round: 2, log: [], over: 0, pend: null, cpuMode: false, paused: false, ui: []};
const copyActions = renderBattleScreen({G: copyGame, me: sasukeWaves, ai: wavesOpponent, current: sasukeWaves, activeTab: 'activations', selectedTechniqueId: 'sharinganCopy', logExpanded: true, visualEvent: null, intro: false, soundEnabled: true});
assert(copyActions.includes('CK 3.000') && copyActions.includes('CK 2.500 da técnica observada'), 'Sharingan Copiar deve exibir os 3.000 CK e o CK adicional observado');
assert(copyActions.includes('Katon: Bola de Fogo de Teste') && copyActions.includes('Naruto'), 'a prévia deve identificar a técnica e o adversário observados');
const copiedActions = renderBattleScreen({G: copyGame, me: sasukeWaves, ai: wavesOpponent, current: sasukeWaves, activeTab: 'offensive', selectedTechniqueId: 'copy-naruto-testKaton', logExpanded: true, visualEvent: null, intro: false, soundEnabled: true});
assert(copiedActions.includes('Katon: Bola de Fogo de Teste (Copiado)'), 'a técnica aprendida deve aparecer entre os jutsus ofensivos');
const minatoOffense = view({activeTab: 'offensive'});
assert(minatoOffense.includes('Técnica do Clone da Sombra de Shuriken') && minatoOffense.includes('CK 5.000') && minatoOffense.includes('AG 5.000'), 'Clone da Sombra de Shuriken deve aparecer nos ataques ofensivos com custos corretos');
player.sealFourSymbolsFollowup = true;
const sealPending = view({activeTab: 'offensive'});
assert(sealPending.includes('Selo de Quatro Símbolos em andamento: use Card Recipiente neste turno'), 'a tela deve indicar a sequência obrigatória do Selo');
assert(sealPending.includes('Selo de Quatro Símbolos · use Card Recipiente agora'), 'o painel de estados deve exibir o follow-up pendente');
assert(!sealPending.includes('Encerrar turno'), 'não deve permitir encerrar o turno antes do Card Recipiente');
assert(G.ui.some(technique => technique.id === 'fourSymbolsVessel'), 'o Card Recipiente deve permanecer disponível durante a sequência');
player.sealFourSymbolsFollowup = false;
const prep = CH.minato.T.find(technique => technique.id === 'hiraishinPrep');
G.hiraishinPrepChoice = 4;
const chosenPrep = view({activeTab: 'activations', selectedTechniqueId: prep.id});
assert(chosenPrep.includes('<option value="4" selected>Preparar 4 kunai</option>') && chosenPrep.includes('Preparar 4 kunai'), 'prévia e seletor devem refletir a quantidade escolhida');
assert.equal(G.ui.find(technique => technique.id === prep.id).count, 4, 'a quantidade escolhida deve chegar à ação');
player.hiraishinPocket = 3;
const clampedPrep = view({activeTab: 'activations', selectedTechniqueId: prep.id});
assert(clampedPrep.includes('<option value="3" selected>Preparar 3 kunai</option>') && clampedPrep.includes('Kunais no bolso: 3'), 'se o saldo diminuir, o seletor deve limitar a escolha e mostrar o novo saldo');
player.hiraishinPocket = 6;
G.hiraishinPrepChoice = 1;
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
const originalMinatoSprite = BATTLE_ASSETS.characters.minato.sprite;
let placeholderView;
try {
  BATTLE_ASSETS.characters.minato.sprite = null;
  placeholderView = view({});
} finally {
  BATTLE_ASSETS.characters.minato.sprite = originalMinatoSprite;
}
assert(placeholderView.includes('placeholder-shinobi.svg'), 'sprite nulo deve cair no placeholder local');

player.izanamiSkip = 1;
const skipped = view({activeTab: 'offensive'});
assert(skipped.includes('perdeu este turno no loop do Izanami'), 'turno perdido por Izanami deve ser informado');
assert(!skipped.includes('Encerrar turno'), 'não deve mostrar ação para encerrar turno já perdido');
 S.G = null;
console.log('battle-screen-smoke: OK (assets, animações, feedback, som, HUD, categorias, clones, estados, Hiraishin e Izanami)');

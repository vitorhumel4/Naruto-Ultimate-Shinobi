import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {CH} from '../js/data/characters.js';
import {BATTLE_ASSETS} from '../js/data/battle-assets.js';
import {renderBattleScreen} from '../js/battle-screen.js';
import {S, mk} from '../js/engine/rules.js';

const ids = Object.keys(CH).sort();
assert.deepEqual(Object.keys(BATTLE_ASSETS.characters).sort(), ids, 'cada ID real deve ter uma entrada de assets');
assert(existsSync(BATTLE_ASSETS.backgrounds.default), 'a arena local deve existir');
assert(existsSync(BATTLE_ASSETS.placeholders.fighter), 'o placeholder local de lutador deve existir');
for (const asset of Object.values(BATTLE_ASSETS.characters)) {
  if (asset.portrait) assert(existsSync(asset.portrait), `retrato mapeado deve existir: ${asset.portrait}`);
  if (asset.portraitFallback) assert(existsSync(asset.portraitFallback), `retrato reserva deve existir: ${asset.portraitFallback}`);
  if (asset.sprite) assert(existsSync(asset.sprite), `sprite mapeado deve existir: ${asset.sprite}`);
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
  logExpanded: true,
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
for (const label of ['Ativações', 'Armamentos', 'Modos', 'Invocações', 'Jutsus ofensivos', 'Jutsus defensivos', 'Jutsus suplementares'])
  assert(html.includes(label), `categoria deve estar presente: ${label}`);
assert(html.includes('placeholder-shinobi.svg'), 'sprite nulo deve cair no placeholder local');

player.izanamiSkip = 1;
const skipped = view({activeTab: 'offensive'});
assert(skipped.includes('perdeu este turno no loop do Izanami'), 'turno perdido por Izanami deve ser informado');
assert(!skipped.includes('Encerrar turno'), 'não deve mostrar ação para encerrar turno já perdido');
S.G = null;
console.log('battle-screen-smoke: OK (18 IDs, assets locais, HUD, categorias, prévia, clones, estados, log e Izanami)');

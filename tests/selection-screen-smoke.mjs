import assert from 'node:assert/strict';
import {CH} from '../js/data/characters.js';
import {BATTLE_ASSETS} from '../js/data/battle-assets.js';
import {selectionScreen} from '../js/selection-screen.js';

const SEL={me:'naruto',ai:'sasuke',d:4,adaptiveStart:1,adaptiveStartChanged:false,cpu:false,speed:1,banTechnique:''};
const html=selectionScreen(SEL);

assert.equal(SEL.meGroup,'naruto','o fluxo antigo inicializa a família de P1 a partir do personagem selecionado');
assert.equal(SEL.aiGroup,'sasuke','o fluxo antigo inicializa a família de P2 a partir do personagem selecionado');
assert.equal((html.match(/class="charlist charlist--groups"/g)||[]).length,2,'cada lado pode escolher sua família de forma independente');
assert.equal((html.match(/class="charlist charlist--versions"/g)||[]).length,2,'cada lado tem uma segunda etapa para escolher a versão');
assert(html.includes("SEL.pick='me';SEL.meGroup='naruto';render()"),'os botões de família ativam P1 antes de atualizar a seleção');
assert(html.includes("SEL.pick='ai';SEL.aiGroup='sasuke';render()"),'os botões de família ativam P2 antes de atualizar a seleção');
assert(html.includes("SEL.pick='me';chooseCharacter('naruto')"),'os botões de versão escolhem para P1');
assert(html.includes("SEL.pick='ai';chooseCharacter('sasuke')"),'os botões de versão escolhem para P2');
assert(html.includes('Escolher Naruto para P1')&&html.includes('Escolher Sasuke para P2'),'os grupos identificam o lado de jogador correto');
assert(html.includes('Selecionar Naruto — País das Ondas para P1'),'as fases de Naruto permanecem selecionáveis');
assert(html.includes('Selecionar Sasuke — País das Ondas para P2'),'Sasuke País das Ondas aparece na escolha de versão');
assert(html.includes(`src="${BATTLE_ASSETS.characters.naruto.portrait}"`),'a seleção continua usando o retrato registrado para Naruto');
assert(html.includes(`src="${BATTLE_ASSETS.characters.sasuke.portrait}"`),'a seleção continua usando o retrato registrado para Sasuke');
assert(html.includes('Dificuldade da CPU')&&html.includes('Assistir CPU x CPU')&&html.includes('Velocidade inicial'),'as configurações atuais da partida continuam acessíveis');
assert(html.includes('Nível inicial do Adaptativo'),'o nível inicial adaptativo continua configurável');
assert(!html.includes('selection-board')&&!html.includes('selection-tile'),'a grade visual recente foi substituída pelo fluxo anterior em duas etapas');

const classic=selectionScreen({...SEL,d:1});
assert(!classic.includes('Nível inicial do Adaptativo'),'a opção adaptativa só aparece quando essa dificuldade está selecionada');

console.log('selection-screen-smoke: OK (fluxo por família/versão, fotos, configurações e Sasuke País das Ondas)');

import {CH} from './data/characters.js';
import {DIFF,fmt,banEligible} from './engine/rules.js';
import {FIXED_AI_LEVELS} from './data/ai-levels.js';
import {portrait} from './data/portraits.js';

const familyOf=key=>key.startsWith('naruto')?'naruto':key.startsWith('sasuke')?'sasuke':key.startsWith('itachi')?'itachi':key.startsWith('minato')?'minato':key.startsWith('shisui')?'shisui':key;
const familyName=key=>({naruto:'Naruto',sasuke:'Sasuke',shisui:'Shisui Uchiha',itachi:'Itachi Uchiha',minato:'Minato Namikaze'}[key]||key);
const fallbackKey=side=>side==='me'?'naruto':'sasuke';
const shortVersionName=character=>character.n.replace(/^.*?[—–-]\s*/,'');

function playerPicker(side,SEL,groups){
  const isP1=side==='me',label=isP1?'Seu personagem':'Oponente',key=CH[SEL[side]]?SEL[side]:fallbackKey(side);
  const groupKey=`${side}Group`,selectedGroup=groups.includes(SEL[groupKey])?SEL[groupKey]:familyOf(key);
  SEL[groupKey]=selectedGroup;
  const members=Object.keys(CH).filter(characterKey=>familyOf(characterKey)===selectedGroup);
  return `<section class="setup-card setup-player" aria-label="${isP1?'Jogador 1':'Jogador 2'}">
    <h2>${label}</h2>
    <div class="selectflow">
      <h3>1. Escolha o personagem</h3>
      <div class="charlist charlist--groups" role="group" aria-label="Famílias de personagens para ${isP1?'P1':'P2'}">${groups.map(group=>`<button type="button" class="${selectedGroup===group?'sel':''}" aria-pressed="${selectedGroup===group}" aria-label="Escolher ${familyName(group)} para ${isP1?'P1':'P2'}" onclick="SEL.pick='${side}';SEL.${groupKey}='${group}';render()">${portrait(group,familyName(group))}<span>${familyName(group)}</span></button>`).join('')}</div>
      <h3>2. Escolha a versão/fase</h3>
      <p class="setup-selection-note">Versões de ${familyName(selectedGroup)}</p>
      <div class="charlist charlist--versions" role="group" aria-label="Versões de ${familyName(selectedGroup)} para ${isP1?'P1':'P2'}">${members.map(characterKey=>`<button type="button" class="${SEL[side]===characterKey?'sel':''}" aria-pressed="${SEL[side]===characterKey}" aria-label="Selecionar ${CH[characterKey].n} para ${isP1?'P1':'P2'}" onclick="SEL.pick='${side}';chooseCharacter('${characterKey}')">${portrait(characterKey,CH[characterKey].n)}<span>${shortVersionName(CH[characterKey])}</span></button>`).join('')}</div>
    </div>
  </section>`;
}

function difficultyOptions(SEL){
  return `<div class="setup-setting setup-setting--difficulty"><h3>Dificuldade da CPU</h3><div class="row" role="group" aria-label="Dificuldade da CPU">${DIFF.map((name,index)=>`<button type="button" class="${SEL.d===index?'sel':''}" aria-pressed="${SEL.d===index}" onclick="SEL.d=${index};render()">${name}</button>`).join('')}</div></div>`;
}

function adaptiveStartOptions(SEL){
  if(SEL.d!==4)return '';
  const level=Number.isInteger(SEL.adaptiveStart)?SEL.adaptiveStart:1;
  return `<div class="setup-setting setup-setting--adaptive"><h3>Nível inicial do Adaptativo</h3><label class="adaptive-level-picker"><span>Começar em</span><select aria-label="Nível inicial da IA Adaptativa" onchange="SEL.adaptiveStart=Number(this.value);SEL.adaptiveStartChanged=true;render()">${FIXED_AI_LEVELS.map((item,index)=>`<option value="${index}" ${level===index?'selected':''}>${item.name}</option>`).join('')}</select></label><small class="setup-note">O jogo começa neste nível, ajusta a dificuldade durante a luta e salva o nível entre partidas.</small></div>`;
}

export function selectionScreen(SEL){
  const groups=[...new Set(Object.keys(CH).map(familyOf))];
  const banned=CH[SEL.ai]?.T.filter(banEligible)||[];
  const banBox=CH[SEL.me]?.banAbility?`<div class="setup-setting setup-setting--ban"><h3>Passiva — A fraqueza do seu jutsu... Sou eu!</h3><label class="check">Técnica do oponente a banir <select onchange="SEL.banTechnique=this.value"><option value="">Não banir</option>${banned.map(t=>`<option value="${t.id}" ${SEL.banTechnique===t.id?'selected':''}>${t.n} · Rank ${t.rk}</option>`).join('')}</select></label><small class="setup-note">Escolha uma técnica antes da luta. Modos, sensoriais, dōjutsus e armamentos não são elegíveis.</small></div>`:'';
  return `<main class="setup-screen">
    <header class="setup-header"><div class="brandline"><span class="brand-icon" aria-hidden="true">忍</span><span class="brand-name">NARUTO: DUELO SHINOBI</span><span class="brand-context">MODO 1 VS 1</span></div><div class="setup-header__intro"><span class="eyebrow">SELEÇÃO DE PERSONAGENS</span><h1>Monte seu duelo</h1><p class="setup-subtitle">Escolha os combatentes e ajuste a partida.</p></div></header>
    ${playerPicker('me',SEL,groups)}
    ${playerPicker('ai',SEL,groups)}
    <section class="setup-card setup-options" aria-label="Configurações da partida"><h2>Configurações da luta</h2>${banBox}${difficultyOptions(SEL)}${adaptiveStartOptions(SEL)}<div class="setup-setting setup-setting--toggles"><label class="check"><input type="checkbox" ${SEL.cpu?'checked':''} onchange="SEL.cpu=this.checked;render()"> Assistir CPU x CPU</label><label class="speed"><span>Velocidade inicial</span><select onchange="setSpeed(this.value)"><option value="1" ${SEL.speed==1?'selected':''}>1×</option><option value="2" ${SEL.speed==2?'selected':''}>2×</option><option value="4" ${SEL.speed==4?'selected':''}>4×</option></select></label></div><button class="go setup-start" type="button" onclick="start()">${SEL.cpu?'Iniciar CPU x CPU':'Começar duelo'}</button></section>
  </main>`;
}

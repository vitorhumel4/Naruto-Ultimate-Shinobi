import {CH} from './data/characters.js';
import {DIFF,fmt,banEligible} from './engine/rules.js';
import {FIXED_AI_LEVELS} from './data/ai-levels.js';
import {portrait} from './data/portraits.js';

const familyOf=key=>key.startsWith('naruto')?'naruto':key.startsWith('sasuke')?'sasuke':key.startsWith('itachi')?'itachi':key.startsWith('minato')?'minato':key;
const familyName=key=>({naruto:'Naruto',sasuke:'Sasuke',shisui:'Shisui',itachi:'Itachi',minato:'Minato'}[familyOf(key)]||familyOf(key));
const fallbackKey=side=>side==='me'?'naruto':'sasuke';

function playerPanel(side,SEL){
  const isP1=side==='me',key=CH[SEL[side]]?SEL[side]:fallbackKey(side),character=CH[key];
  const passives=character.passives||['Nenhuma passiva especial cadastrada.'];
  const stats=[['ATK',character.st.atk],['DEF',character.st.def],['HP',character.st.hp],['CK',character.st.ck],['AG',character.st.ag]];
  return `<section class="select-player select-player--${isP1?'p1':'p2'} ${SEL.pick===(isP1?'me':'ai')?'is-picking':''}" aria-label="${isP1?'Jogador 1':'Jogador 2'}">
    <button class="select-player__activate" type="button" onclick="setPicker('${side}')" aria-pressed="${SEL.pick===(isP1?'me':'ai')}">
      <span class="select-player__identity"><b>${isP1?'P1':'P2'}</b><span>${isP1?'JOGADOR':'CPU'}</span></span>
      <span class="select-player__prompt">${SEL.pick===(isP1?'me':'ai')?'ESCOLHENDO':'ESCOLHER'}</span>
    </button>
    <div class="select-player__body">
      <div class="select-player__portrait">${portrait(key,character.n)}</div>
      <div class="select-player__meta"><span class="select-player__family">${familyName(key)} · ${character.T.length} técnicas</span><h2 class="select-player__name">${character.n}</h2><span class="select-player__phase">VERSÃO SELECIONADA</span></div>
    </div>
    <div class="select-stats" aria-label="Atributos-base">${stats.map(([name,value])=>`<div class="select-stat"><span>${name}</span><b>${fmt(value)}</b></div>`).join('')}</div>
    <details class="select-passives" open><summary>Passivas (${passives.length})</summary><ul>${passives.map(item=>`<li>${item}</li>`).join('')}</ul></details>
  </section>`;
}

function rosterTile(key,character,SEL){
  const p1=SEL.me===key,p2=SEL.ai===key;
  return `<button class="selection-tile ${p1?'has-p1':''} ${p2?'has-p2':''}" type="button" onclick="chooseCharacter('${key}')" aria-label="Selecionar ${character.n} para ${SEL.pick==='ai'?'P2':'P1'}" aria-pressed="${(SEL.pick==='ai'?p2:p1)}">
    <span class="selection-tile__portrait">${portrait(key,character.n)}${p1||p2?`<span class="selection-tile__badges">${p1?'<i>P1</i>':''}${p2?'<i>P2</i>':''}</span>`:''}</span>
    <span class="selection-tile__family">${familyName(key)}</span><b class="selection-tile__name">${character.n.replace(/^.*? — /,'').replace(/^.*? – /,'')}</b>
  </button>`;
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
  const active=SEL.pick==='ai'?'ai':'me';
  SEL.pick=active;
  const characters=Object.entries(CH);
  const banned=CH[SEL.ai]?.T.filter(banEligible)||[];
  const banBox=CH[SEL.me]?.banAbility?`<div class="setup-setting setup-setting--ban"><h3>Passiva — A fraqueza do seu jutsu... Sou eu!</h3><label class="check">Técnica do oponente a banir <select onchange="SEL.banTechnique=this.value"><option value="">Não banir</option>${banned.map(t=>`<option value="${t.id}" ${SEL.banTechnique===t.id?'selected':''}>${t.n} · Rank ${t.rk}</option>`).join('')}</select></label><small class="setup-note">Escolha uma técnica antes da luta. Modos, sensoriais, dōjutsus e armamentos não são elegíveis.</small></div>`:'';
  return `<main class="setup-screen">
    <header class="setup-header"><div class="brandline"><span class="brand-icon" aria-hidden="true">忍</span><span class="brand-name">NARUTO: DUELO SHINOBI</span><span class="brand-context">MODO 1 VS 1</span></div><div class="setup-header__intro"><span class="eyebrow">SELEÇÃO DE PERSONAGENS</span><h1>Monte seu duelo</h1><p class="setup-subtitle">Escolha um jogador e selecione o shinobi. Cada cartão representa uma fase diferente.</p></div></header>
    <section class="setup-arena" aria-label="Seleção de combatentes">
      ${playerPanel('me',SEL)}
      <section class="selection-board" aria-label="Elenco disponível"><div class="selection-board__heading"><div><span class="eyebrow">ELENCO DISPONÍVEL</span><h2>Escolha seu shinobi</h2></div><span class="selection-board__active selection-board__active--${active}">${active==='me'?'P1':'P2'} SELECIONA</span></div><div class="roster-grid">${characters.map(([key,character])=>rosterTile(key,character,SEL)).join('')}</div><p class="selection-board__hint">Selecione P1 ou P2 no painel lateral e toque em uma versão.</p></section>
      ${playerPanel('ai',SEL)}
    </section>
    <section class="setup-options" aria-label="Configurações da partida"><div class="setup-options__heading"><span class="eyebrow">CONFIGURAÇÃO</span><h2>Regras da partida</h2></div>${banBox}${difficultyOptions(SEL)}${adaptiveStartOptions(SEL)}<div class="setup-setting setup-setting--toggles"><label class="check"><input type="checkbox" ${SEL.cpu?'checked':''} onchange="SEL.cpu=this.checked;render()"> Assistir CPU x CPU</label><label class="speed"><span>Velocidade inicial</span><select onchange="setSpeed(this.value)"><option value="1" ${SEL.speed==1?'selected':''}>1×</option><option value="2" ${SEL.speed==2?'selected':''}>2×</option><option value="4" ${SEL.speed==4?'selected':''}>4×</option></select></label></div><button class="go setup-start" type="button" onclick="start()">${SEL.cpu?'Iniciar CPU x CPU':'Começar duelo'}</button></section>
  </main>`;
}

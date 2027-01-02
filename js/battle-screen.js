// Camada visual da batalha. Lê os dados existentes; não resolve nem altera regras de combate.
import {CH} from './data/characters.js';
import {MOD, SUS} from './data/shared/modes.js';
import {FLAG} from './data/shared/flags.js';
import {BATTLE_ASSETS, categoryIcon} from './data/battle-assets.js';
import {portrait} from './data/portraits.js';
import {escalaDe, alturaDe} from './data/escala.js';
import {canChooseTerrainDestruction, positionOf, terrainStatus} from './engine/arena.js';
import {DIFF, fmt, val, defOf, why, cst, upOf, reactionOf, velOf, usesKunai, kunaiMult} from './engine/rules.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
const VISUAL_EVENT_LABELS = {attack: 'ATAQUE', genjutsu: 'GENJUTSU', 'genjutsu-impact': 'GENJUTSU ACERTOU', transform: 'TRANSFORMAÇÃO', susanoo: 'SUSANOO', damage: 'DANO', blocked: 'DEFESA', evade: 'ESQUIVA', impact: 'IMPACTO', 'clone-break': 'CLONES DISSIPADOS', activate: 'ATIVAÇÃO'};
const HEIGHT_LABELS = {ground: 'solo', low: 'baixa', mid: 'média', max: 'máxima'};
const DEPTH_LABELS = {ground: 'solo', sub1: 'sub1', sub2: 'sub2'};

const resourceBar = (label, value, max, kind) => {
  const safeMax = Math.max(1, Number(max) || 1);
  const percent = Math.max(0, Math.min(100, (Number(value) || 0) / safeMax * 100));
  return `<div class="resource-bar resource-bar--${kind}" role="meter" aria-label="${label}: ${esc(fmt(value))} de ${esc(fmt(max))}" aria-valuemin="0" aria-valuemax="${safeMax}" aria-valuenow="${Math.max(0, Number(value) || 0)}"><i style="--bar-fill:${percent}%"></i><span><b>${label}</b><strong>${esc(fmt(Math.max(0, value)))} <small>/ ${esc(fmt(max))}</small></strong></span></div>`;
};

function currentStates(f) {
  const states = Object.keys(f.on).map(id => MOD[id]?.n || FLAG[id]?.n || CH[f.key].T.find(t => t.id === id)?.n || id);
  if (f.sus) states.push(`Susanoo ${SUS[f.sus]?.n || ''}`.trim());
  if (f.cloneCount) states.push(`Clones das Sombras ×${f.cloneCount}`);
  if (f.hiraishinMarkedBy && Object.values(f.hiraishinMarkedBy).some(Boolean)) states.push('Marcado pelo Selo Hiraishin');
  if (f.hiraishinFollowup) states.push('Segundo Passo · escolha um ataque neste turno');
  if (f.hiraishinRangeAdvantage) states.push('Posicionado junto à marca Hiraishin');
  if (f.sealFourSymbolsFollowup) states.push('Selo de Quatro Símbolos · use Card Recipiente agora');
  if (f.key.startsWith('minato')) {
    if (f.hiraishinTerrain > 0) states.push(`Terreno Hiraishin · ${f.hiraishinTerrain} kunai`);
    states.push(`Kunais do Hiraishin no bolso · ${f.hiraishinPocket || 0}`);
    states.push(`Hiraishin defensivo · ${Math.max(0, 6 - (f.hiraishinUses || 0))}/6 usos restantes`);
  }
  if (f.controlled > 0) states.push(`Imobilizado · ${f.controlled} turno(s)`);
  if (f.izanamiTrapped) states.push(`Loop do Izanami · ${f.izanamiLosses || 0}/7`);
  if (f.eyesClosed) states.push('Olhos fechados');
  return [...new Set(states)];
}

function positionBadges(position) {
  const height = HEIGHT_LABELS[position?.height] || HEIGHT_LABELS.ground;
  const depth = DEPTH_LABELS[position?.depth] || DEPTH_LABELS.ground;
  return `<span class="state-chip state-chip--position">Altura ${height}</span><span class="state-chip state-chip--position">Prof. ${depth}</span>`;
}

function fighterHud(f, slot, current, G, position) {
  const right = slot === 'right';
  const active = current === f && !G.over;
  const difficultyLabel = f.aiMode === 'adaptive' ? `Adaptativo — ${DIFF[f.diff]}` : DIFF[f.diff];
  const role = G.cpuMode ? `CPU · ${difficultyLabel}` : f.h ? 'JOGADOR' : `CPU · ${difficultyLabel}`;
  const identity = `<div class="fighter-identity"><div class="fighter-identity__line"><span class="fighter-slot">${right ? 'P2' : 'P1'}</span><span class="fighter-role">${esc(role)}</span>${active ? '<span class="acting-chip">AGINDO</span>' : ''}</div><h2>${esc(f.n)}</h2><div class="fighter-quick-stats"><span>Reação <b>${reactionOf(f)}</b></span><span>ATK <b>${esc(fmt(f.mx.atk))}</b></span><span>DEF <b>${esc(fmt(defOf(f)))}</b></span><span>Vel. <b>${velOf(f)}</b></span></div>${resourceBar('HP', f.cur.hp, f.mx.hp, 'hp')}${resourceBar('CK', f.cur.ck, f.mx.ck, 'ck')}${resourceBar('AG', f.cur.ag, f.mx.ag, 'ag')}<div class="fighter-position-strip">${positionBadges(position)}</div><div class="fighter-state-strip">${f.cloneCount ? `<span class="state-chip state-chip--clone">Clones ×${f.cloneCount}</span>` : ''}${currentStates(f).filter(x => !x.startsWith('Clones das Sombras')).slice(0, 2).map(x => `<span class="state-chip">${esc(x)}</span>`).join('')}${currentStates(f).length > 3 ? `<span class="state-chip state-chip--more">+${currentStates(f).length - 3}</span>` : ''}</div></div>`;
  const avatar = `<span class="fighter-portrait" aria-hidden="true">${portrait(f.key, f.n)}</span>`;
  return `<section class="fighter-hud fighter-hud--${right ? 'right' : 'left'} ${active ? 'is-acting' : ''}" aria-label="${right ? 'Combatente 2' : 'Combatente 1'}: ${esc(f.n)}">${right ? `${identity}${avatar}` : `${avatar}${identity}`}</section>`;
}

function auraFor(f) {
  if (f.sus) return 'aura-susanoo';
  if (Object.keys(f.on).some(id => MOD[id])) return 'aura-mode';
  if (f.izanamiTrapped || f.on.surprised || f.on.distracted || f.on.blinded) return 'aura-genjutsu';
  return '';
}

function stageFighter(f, side, current, G, visualEvent = null) {
  const asset = BATTLE_ASSETS.characters[f.key];
  const sprite = asset?.sprite || BATTLE_ASSETS.placeholders.fighter;
  const count = Math.min(3, Math.max(0, f.cloneCount));
  const active = current === f && !G.over;
  const placeholder = !asset?.sprite;
  const fighterIndex = G.P.indexOf(f);
  const vfxRole = visualEvent?.actorIndex === fighterIndex ? 'actor' : visualEvent?.targetIndex === fighterIndex ? 'target' : '';
  const vfxClass = vfxRole ? `vfx-${vfxRole} vfx--${esc(visualEvent.kind)}` : '';
  const clones = Array.from({length: count}, (_, index) => `<img class="stage-clone" style="--clone-index:${index}" src="${esc(sprite)}" alt="" aria-hidden="true">`).join('');
  return `<div class="stage-fighter stage-fighter--${side} ${active ? 'is-acting' : ''} ${auraFor(f)} ${vfxClass}" data-character-key="${esc(f.key)}" data-scale="${escalaDe(f.key)}" style="--tier:${alturaDe(f.key)}" aria-label="${esc(f.n)}${f.cloneCount ? `, ${f.cloneCount} Clones das Sombras` : ''}"><div class="stage-fighter__art">${clones}<img class="stage-fighter__sprite" src="${esc(sprite)}" alt="" aria-hidden="true" onerror="this.remove()"><span class="stage-fighter__fallback" aria-hidden="true">${esc(f.n.trim().charAt(0).toUpperCase())}</span></div><div class="stage-fighter__label"><span class="stage-turn-tag">${active ? f.h ? 'SUA VEZ' : G.cpuMode ? 'TURNO DA CPU' : 'CPU' : rightSide(side) ? 'P2' : 'P1'}</span><b>${esc(f.n)}</b><small>ATK ${esc(fmt(f.mx.atk))} · DEF ${esc(fmt(defOf(f)))}</small>${f.cloneCount ? `<em>Clones ×${f.cloneCount}</em>` : ''}${placeholder ? '<i>ARTE PROVISÓRIA</i>' : ''}</div></div>`;
}

function rightSide(side) { return side === 'right'; }

function maintainedCosts(f) {
  const costs = [];
  for (const id of Object.keys(f.on)) {
    const upkeep = MOD[id]?.up || FLAG[id]?.up;
    if (!upkeep) continue;
    const values = ['ck', 'hp', 'ag'].filter(key => upkeep[key]).map(key => `${key.toUpperCase()} −${fmt(upkeep[key])}`);
    if (values.length) costs.push(`${MOD[id]?.n || FLAG[id]?.n || id}: ${values.join(' / ')}/turno`);
  }
  if (f.sus) {
    const upkeep = SUS[f.sus]?.up || {};
    const values = ['ck', 'hp', 'ag'].filter(key => upkeep[key]).map(key => `${key.toUpperCase()} −${fmt(upkeep[key])}`);
    if (values.length) costs.push(`Susanoo: ${values.join(' / ')}/turno`);
  }
  return costs;
}

function fighterStatus(f, slot, position) {
  const states = currentStates(f);
  const passives = CH[f.key].passives || ['Nenhuma passiva especial cadastrada.'];
  const costs = maintainedCosts(f);
  return `<section class="status-fighter status-fighter--${slot}"><header><span class="status-slot">${slot === 'left' ? 'P1' : 'P2'}</span><b>${esc(f.n)}</b><span>${f.cloneCount ? `Clones ${f.cloneCount}/${f.cloneLimit}` : ''}</span></header><div class="status-chips">${positionBadges(position)}${states.length ? states.map(state => `<span>${esc(state)}</span>`).join('') : '<span class="status-empty">Sem estados ativos</span>'}</div>${costs.length ? `<p class="upkeep-list">Manutenção: ${costs.map(esc).join(' · ')}</p>` : ''}<details class="passive-details"><summary>Passivas cadastradas (${passives.length})</summary><ul>${passives.map(item => `<li>${esc(item)}</li>`).join('')}</ul></details></section>`;
}

const ACTION_CATEGORIES = [
  {id: 'activations', label: 'Ativações'},
  {id: 'armaments', label: 'Armamentos'},
  {id: 'modes', label: 'Modos'},
  {id: 'invocations', label: 'Invocações'},
  {id: 'offensive', label: 'Jutsus ofensivos'},
  {id: 'defensive', label: 'Jutsus defensivos'},
  {id: 'supplementary', label: 'Jutsus suplementares'},
];
const ACTIVATION_TYPES = new Set(['flag', 'clone', 'koto', 'massacre', 'restore']);

function categoryFor(t) {
  if (t.t === 'equip' || t.armament || t.weapon) return 'armaments';
  if (t.t === 'mode' || t.t === 'sus') return 'modes';
  if (t.t === 'summon' || t.t === 'invocation' || t.invocation) return 'invocations';
  if (t.t === 'guard') return 'defensive';
  if (t.genjutsu || t.controlledTurns || t.supplementary) return 'supplementary';
  if (ACTIVATION_TYPES.has(t.t)) return 'activations';
  if (t.t === 'disc' || (t.t === 'atk' && !t.atk && !t.hitKill && !t.sealFourSymbolsFinish)) return 'supplementary';
  if (t.t === 'atk') return 'offensive';
  return 'other';
}

function actionDetails(t, f) {
  const costs = [];
  for (const [key, label] of [['ck', 'CK'], ['ag', 'AG'], ['hp', 'HP']]) {
    if (t[key]) costs.push(`${label} ${fmt(cst(f, t, key))}`);
  }
  const observation = t.copyTechnique ? f.observedElementalTechnique : null;
  const observedDetails = observation ? [
    observation.technique?.n ? `Técnica observada ${observation.technique.n}` : '',
    observation.sourceName ? `Usuário ${observation.sourceName}` : '',
    Number.isFinite(observation.ckPaid) ? `CK ${fmt(observation.ckPaid)} da técnica observada` : '',
  ].filter(Boolean) : [];
  const rawPower = val(t.atk, f) + (t.fis ? f.mx.atk : 0) + (t.kunaiBonus && usesKunai(f, t) ? t.kunaiBonus : 0);
  const power = (t.atk || t.fis || t.kunaiBonus) ? (t.hitKill ? `Hit kill · dano alternativo ${fmt(Math.round(rawPower * kunaiMult(f, t)))}` : `ATK ${fmt(Math.round(rawPower * kunaiMult(f, t)))}`) : '';
  const hiraishinCount = t.hiraishinPrep ? `Preparar ${t.count || 1} kunai` : '';
  const upkeep = upOf(t);
  const maintenance = upkeep ? ['ck', 'hp', 'ag'].filter(key => upkeep[key]).map(key => `${key.toUpperCase()} ${fmt(upkeep[key])}/turno`).join(' · ') : '';
  const cooldownDefault = {S: 1, SS: 2, SSS: 3}[t.rk];
  const cooldown = t.t === 'atk' && cooldownDefault ? `Recarga ${t.cd ?? cooldownDefault} turno(s)` : '';
  const stats = [`Rank ${t.rk}`, power, hiraishinCount, ...observedDetails, costs.length ? `Custo ${costs.join(' · ')}` : '', maintenance ? `Manutenção ${maintenance}` : '', t.persistentDefense ? 'Defesa persistente' : '', cooldown].filter(Boolean);
  return stats;
}

function cloneChooser(G, f, clone) {
  if (!clone) return '';
  const available = Math.max(1, Math.min(f.cloneLimit - f.cloneCount, Math.floor((f.cur.ck - 1) / (clone.ck || 1))));
  const options = Array.from({length: available}, (_, index) => index + 1).map(count => `<option value="${count}" ${G.cloneChoice === count ? 'selected' : ''}>${count} clone${count > 1 ? 's' : ''} · ${fmt(count * clone.ck)} CK</option>`).join('');
  return `<label class="clone-chooser">Clones das Sombras · limite ${f.cloneLimit - f.cloneCount}<select onchange="setClones(this.value)">${options}</select></label>`;
}

function hiraishinPrepChooser(G, f, prep) {
  const available = f.hiraishinPocket || 0;
  if (!prep || f.hiraishinTerrain > 0 || available <= 0) return '';
  const selected = Math.min(available, Math.max(1, Math.floor(Number(G.hiraishinPrepChoice) || 1)));
  const options = Array.from({length: available}, (_, index) => index + 1).map(count => `<option value="${count}" ${selected === count ? 'selected' : ''}>Preparar ${count} kunai</option>`).join('');
  return `<label class="clone-chooser hiraishin-chooser">Kunais no bolso: ${available}<select aria-label="Quantidade de kunai Hiraishin para preparar" onchange="setHiraishinKunai(this.value)">${options}</select></label>`;
}

function buildActionPanel({G, me, ai, activeTab, selectedTechniqueId}) {
  const T = [...CH[me.key].T, ...(me.copiedTechniques || [])];
  const clone = T.find(t => t.t === 'clone');
  const hiraishinPrep = T.find(t => t.hiraishinPrep);
  const eyeControl = me.eyesLost < 2 ? `<button type="button" class="eye-control" onclick="toggleEyes()">${me.eyesClosed ? 'Abrir os olhos' : 'Fechar os olhos'}</button>` : '';
  const actionable = T.filter(t => t.t !== 'react' && !t.genjutsuKai && (t.t !== 'guard' || t.persistentDefense));
  const groups = Object.fromEntries([...ACTION_CATEGORIES.map(category => [category.id, []]), ['other', []]]);
  for (const technique of actionable) groups[categoryFor(technique)].push(technique);
  const reactionsOnly = T.filter(t => t.t === 'guard' && !t.persistentDefense);
  const categories = [...ACTION_CATEGORIES, ...(groups.other.length ? [{id: 'other', label: 'Outras'}] : [])];
  const currentCategory = categories.find(category => category.id === activeTab) || categories[0];
  const items = groups[currentCategory.id] || [];
  const showActivationControls = currentCategory.id === 'activations';
  const tabs = categories.map(category => {
    const count = groups[category.id]?.length || 0;
    const empty = count === 0;
    return `<button type="button" class="category-tab category-tab--${category.id} ${activeTab === category.id ? 'is-selected' : ''} ${empty ? 'is-empty' : ''}" aria-pressed="${activeTab === category.id}" aria-disabled="${empty}" onclick="selectActionTab('${category.id}')">${categoryIcon(category.id)}<span>${esc(category.label)}</span><b>${count}</b></button>`;
  }).join('');
  const entries = items.map(original => {
    const technique = original.hiraishinPrep ? {...original, count: Math.min(me.hiraishinPocket || 0, Math.max(1, Math.floor(Number(G.hiraishinPrepChoice) || 1)))} : original.t === 'clone' ? {...original, count: G.cloneChoice || 1} : original;
    G.ui.push(technique);
    const index = G.ui.length - 1;
    const reason = why(me, ai, technique,{ignorePositionReach:G.terrainChoice==='destroy'&&canChooseTerrainDestruction(G,me,technique)});
    const isSelected = selectedTechniqueId === technique.id;
    const stats = actionDetails(technique, me);
    const toggleLabel = ((technique.grp || (technique.t === 'flag' && (technique.ocular || technique.sensorLevel)) || (technique.persistentDefense && me.on[technique.id])) && me.on[technique.id]) ? 'Desativar ' : '';
    return `<button type="button" class="technique-choice ${isSelected ? 'is-selected' : ''} ${reason ? 'is-unavailable' : ''}" data-technique-id="${esc(technique.id)}" aria-pressed="${isSelected}" aria-disabled="${!!reason}" onclick="selectTechnique(${index})"><span class="technique-choice__name">${esc(toggleLabel + technique.n)}</span><span class="technique-choice__meta">${stats.map(esc).join(' · ')}${reason ? ` · ${esc(reason)}` : ''}</span></button>`;
  }).join('');
  const selectedIndex = G.ui.findIndex(technique => technique.id === selectedTechniqueId);
  const selected = selectedIndex >= 0 ? G.ui[selectedIndex] : null;
  const selectedReason = selected ? why(me, ai, selected,{ignorePositionReach:G.terrainChoice==='destroy'&&canChooseTerrainDestruction(G,me,selected)}) : '';
  const selectedStats = selected ? actionDetails(selected, me) : [];
  const selectedDescription = selected?.longDesc || selected?.desc || 'Sem descrição cadastrada para esta técnica.';
  const preview = selected ? `<div class="action-preview__top"><span>Prévia da técnica</span><span class="rank-chip">${esc(selected.rk)}</span></div><h3>${esc(selected.n)}</h3><p class="action-preview__meta">${selectedStats.map(esc).join(' · ')}</p><p class="action-preview__description">${esc(selectedDescription)}</p>${terrainChoice(G, me, selected)}${selectedReason ? `<p class="action-preview__reason">Indisponível agora: ${esc(selectedReason)}</p>` : ''}<button type="button" class="confirm-action" onclick="confirmTechnique()" ${selectedReason ? 'disabled' : ''}>Confirmar ação</button>` : `<div class="action-preview__empty"><span class="preview-glyph">✦</span><b>Selecione uma técnica</b><p>Confira rank, custo, manutenção e descrição antes de confirmar.</p></div>`;
  let intro = '';
  if (!items.length && currentCategory.id === 'invocations') intro = '<p class="category-empty">Nenhuma técnica de invocação está cadastrada nesta versão do jogo.</p>';
  else if (!items.length && currentCategory.id === 'defensive') intro = '<p class="category-empty">Não há defesas persistentes nesta fase. Defesas reativas elegíveis aparecem quando o adversário usa uma técnica.</p>';
  else if (!items.length) intro = '<p class="category-empty">Nenhuma técnica desta categoria está cadastrada para esta fase.</p>';
  const reactiveText = currentCategory.id === 'defensive' && reactionsOnly.length ? `<div class="reaction-only-note"><b>Defesas reativas</b><span>${reactionsOnly.map(t => esc(t.n)).join(' · ')}. As opções surgem conforme o golpe e os requisitos reais do motor.</span></div>` : '';
  const activationControls = showActivationControls ? `${cloneChooser(G, me, clone)}${hiraishinPrepChooser(G, me, hiraishinPrep)}${eyeControl}` : '';
  const sealNotice = me.sealFourSymbolsFollowup ? '<p class="category-empty">Selo de Quatro Símbolos em andamento: use Card Recipiente neste turno</p>' : '';
  return `<section class="action-dock" aria-label="Ações do turno"><div class="action-dock__heading"><div><span class="panel-eyebrow">TURNO DO JOGADOR</span><h2>Escolha uma ação</h2></div><span class="action-dock__hint">Selecione, revise e confirme</span></div><nav class="category-tabs" aria-label="Categorias de técnicas">${tabs}</nav><div class="actions-content"><div class="action-browser"><div class="action-browser__scroll">${sealNotice}${activationControls}${intro}${entries || (!intro ? '<p class="category-empty">Nenhuma técnica nesta categoria.</p>' : '')}${reactiveText}</div></div><aside class="action-preview">${preview}</aside></div></section>`;
}

function logPanel(G, expanded) {
  const entries = G.log.slice(-40).map((entry, index) => `<p class="log-entry ${entry[0] ? 'log-entry--system' : ''}"><span>[${String(Math.max(1, G.log.length - Math.min(39, G.log.length - 1 - index))).padStart(2, '0')}]</span>${esc(entry[1])}</p>`).join('');
  return `<aside class="combat-panel log-panel"><header class="combat-panel__heading"><div><span class="panel-eyebrow">REGISTRO DA LUTA</span><h2>Log do turno</h2></div><span class="log-count">${G.log.length} eventos</span></header><div id="log" class="log-entries ${expanded ? '' : 'is-collapsed'}" role="log" aria-live="polite">${entries || '<p class="log-empty">A luta ainda não começou.</p>'}</div></aside>`;
}

function footer(G, current, me, selectedTechniqueId, logExpanded, soundEnabled) {
  const controls = [];
  if (G.cpuMode && !G.over) {
    controls.push(`<button type="button" class="footer-control" onclick="togglePause()">${G.paused ? 'Retomar' : 'Pausar'}</button>`);
    controls.push(`<label class="speed-control"><span>Velocidade</span><select onchange="setSpeed(this.value)"><option value="1" ${G.speed === 1 ? 'selected' : ''}>1×</option><option value="2" ${G.speed === 2 ? 'selected' : ''}>2×</option><option value="4" ${G.speed === 4 ? 'selected' : ''}>4×</option></select></label>`);
  }
  if (!G.over && current === me && me.h && !G.pend && !me.izanamiSkip && !me.hiraishinFollowup && !me.sealFourSymbolsFollowup) controls.push('<button type="button" class="footer-control footer-control--end" onclick="pass()">Encerrar turno</button>');
  controls.push(`<button type="button" class="footer-control footer-control--sound" aria-pressed="${soundEnabled}" onclick="toggleSound()">Som ${soundEnabled ? 'ligado' : 'desligado'}</button>`);
  controls.push(`<button type="button" class="footer-control footer-control--log" aria-expanded="${logExpanded}" onclick="toggleBattleLog()">${logExpanded ? 'Recolher log' : 'Expandir log'}</button>`);
  if (G.over) controls.push('<button type="button" class="footer-control footer-control--end" onclick="newDuel()">Novo duelo</button>');
  const status = G.over ? G.msg : G.paused ? 'Partida pausada' : current.h && current.hiraishinFollowup ? 'Segundo Passo em andamento: escolha um ataque para concluir' : current.h && current.sealFourSymbolsFollowup ? 'Selo de Quatro Símbolos: use Card Recipiente agora' : current.h ? 'Sua vez: escolha uma técnica e confirme' : G.cpuMode ? `Vez da CPU · ${current.n}` : `Aguarde · ${current.n}`;
  return `<footer class="battle-footer"><p class="battle-footer__status">${esc(status)}</p><div class="battle-footer__controls">${controls.join('')}</div></footer>`;
}

function terrainChip(G) {
  const status = terrainStatus(G);
  const counter = status.kind === 'destroyed' ? `<span>Recupera em ${status.cyclesLeft} ${status.cyclesLeft === 1 ? 'ciclo' : 'ciclos'}</span>` : '';
  return `<div class="battle-arena__terrain is-${status.kind}" role="status"><b>${esc(status.label)}</b>${counter}</div>`;
}

function terrainChoice(G, me, selected) {
  if (!selected || !canChooseTerrainDestruction(G, me, selected)) return '';
  const mode = G.terrainChoice === 'destroy' ? 'destroy' : 'attack';
  const note = mode === 'destroy'
    ? 'Destrói o solo, não atinge o oponente e não gasta o ataque do turno. Custos, recarga e limites valem normalmente.'
    : 'Usa a técnica normalmente contra o oponente.';
  return `<div class="terrain-choice" role="radiogroup" aria-label="Efeito da técnica"><button type="button" role="radio" aria-checked="${mode === 'attack'}" class="${mode === 'attack' ? 'is-selected' : ''}" onclick="setTerrainChoice('attack')">Atacar o oponente</button><button type="button" role="radio" aria-checked="${mode === 'destroy'}" class="${mode === 'destroy' ? 'is-selected' : ''}" onclick="setTerrainChoice('destroy')">Destruir o terreno</button><p>${esc(note)}</p></div>`;
}

export function renderBattleScreen({G, me, ai, current, activeTab, selectedTechniqueId, logExpanded, visualEvent = null, intro = false, soundEnabled = true, positions = null}) {
  G.ui = [];
  const turnText = G.over ? 'COMBATE ENCERRADO' : G.paused ? 'PARTIDA PAUSADA' : current.h ? 'SUA VEZ' : G.cpuMode ? 'TURNO DA CPU' : 'VEZ DO OPONENTE';
  const canAct = !G.over && !G.paused && current === me && me.h && !G.pend && !me.izanamiSkip;
  const fighterPositions = positions || {me: positionOf(G, me), ai: positionOf(G, ai)};
  const lastLog = G.log.length ? G.log[G.log.length - 1][1] : 'A luta ainda não começou.';
  const action = canAct ? buildActionPanel({G, me, ai, activeTab, selectedTechniqueId}) : '';
  const inactiveMessage = !G.over && !G.pend && current === me && me.h && me.izanamiSkip ? `<p class="battle-message">${esc(me.n)} perdeu este turno no loop do Izanami.</p>` : !G.over && !G.pend && !canAct ? `<p class="battle-message">${G.paused ? 'A partida está pausada.' : G.cpuMode ? 'A CPU está resolvendo a luta automaticamente.' : `Aguarde a jogada de ${esc(current.n)}.`}</p>` : '';
  const result = G.over ? `<section class="result-banner"><span class="panel-eyebrow">FIM DO COMBATE</span><b>${esc(G.msg)}</b></section>` : '';
  const missingStageAssets = !BATTLE_ASSETS.characters[me.key]?.sprite || !BATTLE_ASSETS.characters[ai.key]?.sprite;
  const groundline = missingStageAssets ? '<div class="battle-arena__groundline"><span>SPRITES ESPECÍFICOS PENDENTES · PLACEHOLDER GENÉRICO EM USO</span></div>' : '';
  const arena = BATTLE_ASSETS.backgrounds.default;
  const eventLabel = visualEvent ? visualEvent.kind === 'damage' && visualEvent.amount ? `−${fmt(visualEvent.amount)} HP` : ['blocked', 'evade', 'clone-break'].includes(visualEvent.kind) ? VISUAL_EVENT_LABELS[visualEvent.kind] : visualEvent.label || VISUAL_EVENT_LABELS[visualEvent.kind] || 'AÇÃO' : '';
  const callout = visualEvent ? `<div class="battle-arena__callout battle-arena__callout--${esc(visualEvent.kind)}" aria-hidden="true"><span>${esc(eventLabel)}</span></div>` : '';
  return `<main class="battle-screen ${G.over ? 'is-over' : ''} ${G.paused ? 'is-paused' : ''} ${intro ? 'is-entering' : ''}"><header class="battle-header">${fighterHud(me, 'left', current, G, fighterPositions.me)}<section class="round-display" aria-label="Estado do combate"><span class="round-display__brand"><i aria-hidden="true">忍</i>DUELO SHINOBI</span><span class="panel-eyebrow">RODADA</span><h1>${G.round}</h1><span class="round-display__mode">DUELO 1 × 1</span><span class="turn-badge ${current === me && me.h ? 'turn-badge--player' : ''}"><i></i>${turnText}</span></section>${fighterHud(ai, 'right', current, G, fighterPositions.ai)}</header><p class="orientation-hint">Para uma visão mais ampla, gire o dispositivo. Os painéis também continuam disponíveis nesta orientação.</p><section class="battle-arena" data-terrain="${terrainStatus(G).kind}" aria-label="Campo de batalha"><img class="battle-arena__background" src="${esc(arena)}" alt="" fetchpriority="high" onerror="this.remove()"><div class="battle-arena__veil"></div><div class="battle-arena__topline"><span>ARENA PROVISÓRIA</span><span>${G.over ? 'RESULTADO' : G.paused ? 'PAUSADO' : esc(lastLog)}</span></div>${terrainChip(G)}<div class="battle-arena__fighters">${stageFighter(me, 'left', current, G, visualEvent)}<span class="arena-versus" aria-hidden="true">VS</span>${stageFighter(ai, 'right', current, G, visualEvent)}</div>${callout}${groundline}</section><section class="battle-panels"><aside class="combat-panel status-panel"><header class="combat-panel__heading"><div><span class="panel-eyebrow">INFORMAÇÕES DA LUTA</span><h2>Estados e passivas</h2></div><span class="panel-side-label">2 COMBATENTES</span></header><div class="status-panel__content">${fighterStatus(me, 'left', fighterPositions.me)}${fighterStatus(ai, 'right', fighterPositions.ai)}</div></aside><section class="action-panel-wrap">${action || inactiveMessage || result}</section>${logPanel(G, logExpanded)}</section>${footer(G, current, me, selectedTechniqueId, logExpanded, soundEnabled)}</main>`;
}

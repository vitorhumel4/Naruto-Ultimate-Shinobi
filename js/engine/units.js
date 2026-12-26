// Fundação para times (2v2) e invocações. Etapa 1: só o estado e as regras; sem interface 2v2.
// Em 1v1 nada muda: G.P continua sendo a lista de lutadores e o alvo padrão é o oponente.
//
// G.sides[i] = { index, members: [lutadores], summons: [unidades invocadas] }
import {CH} from '../data/characters.js';

export const DEFAULT_SUMMON_LIMIT = 1;

export function createBattleSides(P) {
  return P.map((fighter, index) => ({index, members: [fighter], summons: []}));
}

export const sideIndexOf = (G, unit) => {
  if (unit?.isSummon) return unit.sideIndex ?? -1;
  return G?.sides?.findIndex(side => side.members.includes(unit)) ?? -1;
};

export const alliesOf = (G, unit) => {
  const side = G?.sides?.[sideIndexOf(G, unit)];
  return side ? [...side.members, ...side.summons].filter(x => x !== unit && !x.defeated) : [];
};

export const opposingSidesOf = (G, unit) => {
  const own = sideIndexOf(G, unit);
  return (G?.sides || []).filter(side => side.index !== own);
};

// Alvos que o atacante pode escolher: os lutadores do outro lado e as invocações deles.
// Sem invocações (1v1 atual) a lista é só o oponente, e o alvo padrão continua sendo ele.
export function selectableTargets(G, attacker) {
  const targets = [];
  for (const side of opposingSidesOf(G, attacker)) {
    for (const member of side.members) if (!member.defeated) targets.push({kind: 'member', unit: member, owner: member});
    for (const summon of side.summons) if (!summon.defeated) targets.push({kind: 'summon', unit: summon, owner: summon.owner});
  }
  return targets;
}

export function resolveTarget(G, attacker, requested = null) {
  const options = selectableTargets(G, attacker);
  if (requested && options.some(x => x.unit === requested)) return requested;
  const fallback = options.find(x => x.kind === 'member');
  return fallback ? fallback.unit : (options[0]?.unit ?? null);
}

// Limite de invocações simultâneas por personagem. Corpos de Edo Tensei ficam fora do limite.
export const summonLimitOf = owner => CH[owner.key]?.summonLimit ?? DEFAULT_SUMMON_LIMIT;
export const countsTowardSummonLimit = unit => !unit.edoTensei;

export const activeSummonsOf = (G, owner) =>
  (G?.sides?.[sideIndexOf(G, owner)]?.summons || []).filter(s => s.owner === owner && !s.defeated);

export function canAddSummon(G, owner, definition = {}) {
  const cooldown = owner.cd?.[`summon_${definition.key}`] || 0;
  if (cooldown > 0) return {ok: false, reason: `Invocação em recarga por ${cooldown} turno(s)`};
  if (definition.maxPerBattle && (owner.summonUses?.[definition.key] || 0) >= definition.maxPerBattle)
    return {ok: false, reason: 'Limite de usos desta invocação nesta luta atingido'};
  if (definition.edoTensei) return {ok: true, reason: ''};
  const used = activeSummonsOf(G, owner).filter(countsTowardSummonLimit).length;
  const limit = summonLimitOf(owner);
  return used >= limit ? {ok: false, reason: `Limite de ${limit} invocação(ões) simultânea(s) atingido`} : {ok: true, reason: ''};
}

export function createSummonUnit(owner, definition) {
  const st = definition.st || {};
  return {
    key: definition.key,
    n: definition.n,
    isSummon: true,
    owner,
    edoTensei: !!definition.edoTensei,
    interceptsArea: !!definition.interceptsArea,
    maxTargets: definition.maxTargets ?? 1,
    blocksFlyingTargetUnlessUserFlies: !!definition.blocksFlyingTargetUnlessUserFlies,
    mx: {hp: st.hp ?? 0, ck: st.ck ?? 0, ag: st.ag ?? 0, atk: st.atk ?? 0, def: st.def ?? 0},
    cur: {hp: st.hp ?? 0, ck: st.ck ?? 0, ag: st.ag ?? 0},
    on: {}, cd: {}, use: {},
    sus:0,turns:0,koto:0,kmark:0,kn:0,atk:0,genjutsuUsed:0,cloneCount:0,controlled:0,controlDamage:0,mentalControlTurns:0,
    size: definition.size || 'small',
    bodyTargets: BODY_SIZES[definition.size || 'small'],
    waterWalk: !!definition.waterWalk,
    defeated: false
  };
}

export function addSummon(G, owner, definition) {
  const check = canAddSummon(G, owner, definition);
  if (!check.ok) return {ok: false, reason: check.reason, unit: null};
  const sideIndex = sideIndexOf(G, owner);
  if (sideIndex < 0) return {ok: false, reason: 'Lutador sem lado no combate', unit: null};
  const unit = createSummonUnit(owner, definition);
  unit.sideIndex = sideIndex;
  G.sides[sideIndex].summons.push(unit);
  (owner.summonUses ||= {})[definition.key] = (owner.summonUses[definition.key] || 0) + 1;
  return {ok: true, reason: '', unit};
}

export function removeSummon(G, unit) {
  const side = G?.sides?.[unit.sideIndex];
  if (!side) return false;
  unit.defeated = true;
  side.summons = side.summons.filter(x => x !== unit);
  return true;
}

export function dismissSummonWithCooldown(G, owner, unit, turns = 1) {
  if (!removeSummon(G, unit)) return false;
  owner.cd = owner.cd || {};
  owner.cd[`summon_${unit.key}`] = turns + 1;
  return true;
}

export const BODY_SIZES=Object.freeze({small:1,medium:15,large:50,giant:100,colossal:150,immense:300});
// Gigante ou maior: exige 50% dos alvos (corpo único), ataque ilimitado, selamento ou TP ofensivo.
export function canHitSize(target,technique){
  const body=target.bodyTargets??1;
  if(body<BODY_SIZES.giant)return true;
  if(technique.ilimitado||technique.seal||technique.fuuin||technique.offensiveTP)return true;
  const ranks=['E','D','C','B','A','S','SS','SSS'],rank=ranks.indexOf(String(technique.rk||'').replace('+',''));
  const min=body>=BODY_SIZES.immense?'SSS':body>=BODY_SIZES.colossal?'SS':'S';
  // Técnica sem rank explícito: vale só a regra dos 50%.
  return (technique.maxTargets??1)>=body*.5&&(rank<0||rank>=ranks.indexOf(min));
}
export function reapSummons(G){
  for(const side of G?.sides||[])for(const unit of [...side.summons])
    if(unit.cur.hp<=0)dismissSummonWithCooldown(G,unit.owner,unit,1);
}

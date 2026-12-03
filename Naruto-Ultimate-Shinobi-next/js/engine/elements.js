// Naturezas elementais, inferência a partir dos nomes e confronto ataque-defesa.
// Não modela confronto de ataque contra ataque.
export const ELEMENTS = Object.freeze({
  fire: { label: 'Fogo', strong: ['wind'], weak: ['water'] },
  wind: { label: 'Vento', strong: ['lightning'], weak: ['fire'] },
  lightning: { label: 'Raio', strong: ['earth'], weak: ['wind'] },
  earth: { label: 'Terra', strong: ['water'], weak: ['lightning'] },
  water: { label: 'Água', strong: ['fire'], weak: ['earth'] }
});

const ALIASES = Object.freeze({
  fogo: 'fire', katon: 'fire', fire: 'fire',
  vento: 'wind', fuuton: 'wind', futon: 'wind', wind: 'wind',
  raio: 'lightning', relampago: 'lightning', raiton: 'lightning', lightning: 'lightning',
  terra: 'earth', doton: 'earth', earth: 'earth',
  agua: 'water', suiton: 'water', water: 'water'
});

const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function normalizeElement(value) {
  const key = normalize(value).replace(/[^a-z]/g, '');
  return ALIASES[key] || null;
}

export function elementsOf(technique = {}) {
  const explicit = technique.elements || technique.natures;
  if (Array.isArray(explicit)) return [...new Set(explicit.map(normalizeElement).filter(Boolean))];
  if (explicit) return [normalizeElement(explicit)].filter(Boolean);

  const name = normalize(technique.n || technique.name || '');
  const found = [];
  const patterns = [
    [/\b(katon|estilo fogo|liberacao de fogo|tecnica de fogo|dragao de fogo)\b/, 'fire'],
    [/\b(fuuton|futon|estilo vento|liberacao de vento|tecnica de vento|vendaval)\b/, 'wind'],
    [/\b(raiton|estilo raio|liberacao de raio|tecnica de raio|chidori|raikiri)\b/, 'lightning'],
    [/\b(doton|estilo terra|liberacao de terra|tecnica de terra|rocha)\b/, 'earth'],
    [/\b(suiton|estilo agua|liberacao de agua|tecnica de agua|parede de agua)\b/, 'water']
  ];
  for (const [pattern, element] of patterns) if (pattern.test(name)) found.push(element);
  return [...new Set(found)];
}

export function compareElementalPower(attackElements = [], defenseElements = []) {
  const attack = attackElements.map(normalizeElement).filter(Boolean);
  const defense = defenseElements.map(normalizeElement).filter(Boolean);
  if (!attack.length || !defense.length) return { attackFactor: 1, defenseFactor: 1, relation: 'neutral' };

  const relations = [];
  for (const a of attack) for (const d of defense) {
    if (ELEMENTS[a].strong.includes(d)) relations.push('attack-superior');
    else if (ELEMENTS[d].strong.includes(a)) relations.push('defense-superior');
  }
  const hasAttackAdvantage = relations.includes('attack-superior');
  const hasDefenseAdvantage = relations.includes('defense-superior');
  if (hasAttackAdvantage && !hasDefenseAdvantage) return { attackFactor: 1, defenseFactor: 0.5, relation: 'attack-superior' };
  if (hasDefenseAdvantage && !hasAttackAdvantage) return { attackFactor: 0.5, defenseFactor: 1, relation: 'defense-superior' };
  return { attackFactor: 1, defenseFactor: 1, relation: 'neutral' };
}

export function nonImmuneElements(attackElements = [], immuneElements = []) {
  const immunities = new Set(immuneElements.map(normalizeElement).filter(Boolean));
  return attackElements.map(normalizeElement).filter((element, index, all) => element && !immunities.has(element) && all.indexOf(element) === index);
}

export function isCompletelyImmune(attackElements = [], immuneElements = []) {
  const attack = attackElements.map(normalizeElement).filter(Boolean);
  return attack.length > 0 && nonImmuneElements(attack, immuneElements).length === 0;
}

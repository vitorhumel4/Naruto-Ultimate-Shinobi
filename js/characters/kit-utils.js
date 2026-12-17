export function selectKit(catalog, ids, label = 'kit') {
  if (!Array.isArray(catalog)) throw new TypeError(`${label}: catálogo precisa ser uma lista`);
  if (!Array.isArray(ids)) throw new TypeError(`${label}: kit precisa declarar uma lista explícita de IDs`);

  const byId = new Map();
  for (const technique of catalog) {
    if (!technique || typeof technique.id !== 'string' || !technique.id)
      throw new Error(`${label}: técnica sem ID válido no catálogo`);
    if (byId.has(technique.id)) throw new Error(`${label}: ID duplicado no catálogo: ${technique.id}`);
    byId.set(technique.id, technique);
  }

  const seen = new Set();
  const repeated = [];
  for (const id of ids) {
    if (seen.has(id)) repeated.push(id);
    seen.add(id);
  }
  if (repeated.length) throw new Error(`${label}: IDs duplicados no kit: ${[...new Set(repeated)].join(', ')}`);

  const missing = ids.filter(id => !byId.has(id));
  if (missing.length) throw new Error(`${label}: IDs ausentes do catálogo: ${missing.join(', ')}`);

  return catalog.filter(technique => seen.has(technique.id));
}

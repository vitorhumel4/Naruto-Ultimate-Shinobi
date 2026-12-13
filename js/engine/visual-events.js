// Eventos apenas de apresentação; não participam do cálculo nem da resolução do combate.
export function markVisualEvent(G, kind, actor, target = null, technique = null, amount = null) {
  if (!G?.P) return null;
  const previousId = Number(G.visualEvent?.id) || 0;
  const numericAmount = Number(amount);
  G.visualEvent = {
    id: previousId + 1,
    kind,
    actorIndex: G.P.indexOf(actor),
    targetIndex: target ? G.P.indexOf(target) : -1,
    label: technique?.n || '',
    amount: Number.isFinite(numericAmount) && numericAmount > 0 ? numericAmount : null,
  };
  return G.visualEvent;
}

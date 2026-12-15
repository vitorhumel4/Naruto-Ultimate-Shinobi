import {elementsOf} from './elements.js';

const RANK_VALUE = {D: 0, C: 1, B: 2, A: 3, S: 4};

export function isCopyableElementalTechnique(technique) {
  if (!technique || !['atk', 'guard'].includes(technique.t)) return false;
  if (!elementsOf(technique).length || !Object.hasOwn(RANK_VALUE, technique.rk) || RANK_VALUE[technique.rk] > RANK_VALUE.S) return false;
  if (technique.genjutsu || technique.hiden || technique.hidenJutsu || technique.isHiden || technique.clanSecret) return false;
  if (technique.kekkeiGenkai || technique.isKekkeiGenkai || technique.kekkeiGenkaiTechnique || technique.bloodlineTechnique) return false;
  return true;
}

export function rememberObservedElementalTechnique(source, target, technique, ckPaid) {
  if (target?.key !== 'sasuke-waves') return;
  target.observedElementalTechnique = null;
  if (!target.on?.shar || !isCopyableElementalTechnique(technique)) return;
  target.observedElementalTechnique = {
    sourceKey: source.key,
    sourceName: source.n,
    ckPaid: Math.max(0, Number(ckPaid) || 0),
    technique: {
      ...technique,
      elements: [...elementsOf(technique)],
      ...(technique.esc ? {esc: [...technique.esc]} : {}),
    },
  };
}

export function createCopiedTechnique(observation) {
  const source = observation?.technique;
  if (!isCopyableElementalTechnique(source)) return null;
  const copy = {
    ...source,
    id: `copy-${observation.sourceKey}-${source.id}`,
    n: `${source.n} (Copiado)`,
    elements: [...elementsOf(source)],
    copiedTechnique: true,
    copiedFromId: source.id,
    copiedFromKey: observation.sourceKey,
    copiedFromName: observation.sourceName,
    desc: `Copiado com Sharingan de ${observation.sourceName}: ${source.desc || source.n}. Disponível até o fim da luta; paga o CK normal da técnica e respeita sua recarga.`,
  };
  if (source.esc) copy.esc = [...source.esc];
  // A cópia não herda um limite de usos do dono original; permanece sujeita às regras normais de turno e recarga.
  delete copy.max;
  // A técnica copiada concede acesso à natureza que foi reproduzida; requisitos de natureza do usuário original não se aplicam.
  delete copy.requiresNature;
  return copy;
}

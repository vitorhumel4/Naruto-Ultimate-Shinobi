// Compatibilidade da tela de seleção com o registro central de assets.
import {BATTLE_ASSETS} from './battle-assets.js';

export const PASTA = 'imagens/';
export const PORTRAITS = Object.fromEntries(
  Object.entries(BATTLE_ASSETS.characters).map(([key, asset]) => [key, {
    arquivo: asset.portrait,
    fallback: asset.portraitFallback || null,
    esperado: asset.portraitExpected || null,
  }]),
);

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

// Imagem ausente nunca cria um <img> quebrado: mantém o monograma decorativo.
export function portrait(key, nome = '') {
  const p = PORTRAITS[key];
  const inicial = escapeHtml(String(nome || key).trim().charAt(0).toUpperCase() || '?');
  if (!p?.arquivo) return `<span class="pt pt--missing" aria-label="Retrato pendente"><b>${inicial}</b></span>`;
  const fallback = p.fallback ? ` data-fb="${escapeHtml(p.fallback)}"` : '';
  return `<span class="pt"><b>${inicial}</b><img src="${escapeHtml(p.arquivo)}" alt="" loading="lazy"${fallback} onerror="if(this.dataset.fb){this.src=this.dataset.fb;delete this.dataset.fb}else this.remove()"></span>`;
}

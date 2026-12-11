// Mapa: personagem/versão -> arquivo dentro da pasta "imagens/".
// Basta subir os arquivos no GitHub com EXATAMENTE estes nomes.
// Se um arquivo não existir, o jogo usa a imagem base do personagem
// (campo "base") e, se também faltar, mostra a inicial do nome.
export const PASTA = 'imagens/';

export const PORTRAITS = {
  // key do personagem : { arquivo, base (opcional) }
  'naruto':         { arquivo: 'naruto.png' },
  'naruto-waves':   { arquivo: 'naruto-pais-das-ondas.png', base: 'naruto' },
  'sasuke':         { arquivo: 'Sasuke.png' },
  'sasuke-academy': { arquivo: 'sasuke-academia.png', base: 'sasuke' },
  'shisui':         { arquivo: 'shisui.png' },
  'itachi':         { arquivo: 'itachi.png' },
  'minato':         { arquivo: 'minato.png' },
};

const src = k => PORTRAITS[k] ? PASTA + PORTRAITS[k].arquivo : '';

// Retorna o HTML do retrato (imagem sobre a inicial, que serve de reserva).
export function portrait(key, nome = '') {
  const p = PORTRAITS[key];
  const inicial = String(nome || key).trim().charAt(0).toUpperCase();
  if (!p) return `<span class="pt"><b>${inicial}</b></span>`;
  const fb = p.base ? src(p.base) : '';
  return `<span class="pt"><b>${inicial}</b><img src="${src(key)}" alt="" loading="lazy"${fb ? ` data-fb="${fb}"` : ''} onerror="if(this.dataset.fb){this.src=this.dataset.fb;delete this.dataset.fb}else this.remove()"></span>`;
}

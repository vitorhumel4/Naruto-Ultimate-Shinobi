// Mapa: personagem/versão -> arquivo dentro da pasta "imagens/".
// Basta subir os arquivos no GitHub com EXATAMENTE estes nomes.
// Se um arquivo não existir, o jogo usa a imagem base do personagem
// (campo "base") e, se também faltar, mostra a inicial do nome.
export const PASTA = 'imagens/';

export const PORTRAITS = {
  // key do personagem : { arquivo, base (opcional) }
  'naruto':         { arquivo: 'naruto-full.png' },
  'naruto-waves':   { arquivo: 'naruto-waves.png', base: 'naruto' },
  'sasuke':         { arquivo: 'Sasuke.png' },
  'sasuke-academy': { arquivo: 'sasuke-academia.png', base: 'sasuke' },
  'shisui':         { arquivo: 'shisui-full.png' },
  'itachi':         { arquivo: 'itachi-full.png' },
  'itachi-crianca':         { arquivo: 'itachi-crianca.png', base: 'itachi' },
  'itachi-anbu':            { arquivo: 'itachi-anbu.png', base: 'itachi' },
  'itachi-massacre':        { arquivo: 'itachi-massacre.png', base: 'itachi' },
  'itachi-akatsuki':        { arquivo: 'itachi-akatsuki.png', base: 'itachi' },
  'itachi-akatsuki-doente': { arquivo: 'itachi-akatsuki-doente.png', base: 'itachi-akatsuki' },
  'itachi-guerra':          { arquivo: 'itachi-guerra.png', base: 'itachi' },
  'itachi-full':            { arquivo: 'itachi-full.png', base: 'itachi' },
  'minato':         { arquivo: 'minato.png' },
  'minato-jonnin': { arquivo: 'minato-jonnin.png', base: 'minato' },
  'minato-hokage': { arquivo: 'minato-hokage.png', base: 'minato' },
  'minato-guerra': { arquivo: 'minato-guerra.png', base: 'minato' },
  'minato-full':   { arquivo: 'minato-full.png', base: 'minato' },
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

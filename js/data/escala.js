// Escala visual dos personagens na arena.
// 4 tamanhos (a altura é relativa ao adulto = 1):
//   1 = criança, 2 = jovem, 3 = adulto, 4 = criatura colossal.
// Para mudar o tamanho de um personagem, troque só o número dele em ESCALA_PERSONAGEM.
export const ESCALAS = {
  1: { id: 'crianca',  nome: 'Criança',            altura: 0.70 },
  2: { id: 'jovem',    nome: 'Jovem',              altura: 0.88 },
  3: { id: 'adulto',   nome: 'Adulto',             altura: 1.00 },
  4: { id: 'colossal', nome: 'Criatura colossal',  altura: 1.55 },
};

// Personagens não listados aqui usam 3 (adulto).
export const ESCALA_PERSONAGEM = {
  'naruto-waves': 1,
  'sasuke-academy': 1,
  'itachi-crianca': 1,
  'shisui-crianca': 1,
  'shisui': 2,
  'itachi-anbu': 2,
  'itachi-massacre': 2,
  // adultos (3): naruto, sasuke, itachi (Akatsuki em diante), minato (todas as versões)
  // criaturas colossais (4): ainda não há nenhuma; use para invocações e bestas com cauda.
};

export const escalaDe = key => ESCALA_PERSONAGEM[key] ?? 3;
export const alturaDe = key => ESCALAS[escalaDe(key)].altura;

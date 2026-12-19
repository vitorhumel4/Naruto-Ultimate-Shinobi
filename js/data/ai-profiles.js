// Personalidade é dado de decisão; não altera atributos, custos, passivas ou regras.
const neutral = Object.freeze({genjutsu:0.5,taijutsu:0.5,clones:0.5,surpresa:0.5,controle:0.5,defesa:0.5});
const profile = (signature,contencao,limiteTrunfo,tolerancia,sensibilidadeARecursos,preferencias,abertura,aberturaIds,tecnicaBias={}) => Object.freeze({
  signature:Object.freeze(signature),contencao,limiteTrunfo,tolerancia,sensibilidadeARecursos,
  preferencias:Object.freeze({...neutral,...preferencias}),abertura,aberturaIds:Object.freeze(aberturaIds),
  tecnicaBias:Object.freeze(tecnicaBias)
});

export const DEFAULT_AI_PROFILE = profile([],0.5,65,0.5,0.5,{},'Avalia o adversário e escolhe uma opção legal de baixo custo.',[]);

export const AI_PROFILES = Object.freeze({
  naruto: profile(
    ['shadowClone','ras','taifis'],0.82,78,0.74,0.56,
    {clones:0.95,controle:0.58,defesa:0.45,genjutsu:0.22,surpresa:0.78,taijutsu:0.68},
    'Começa com clones para sondar e criar aproximações; reserva modos e técnicas de alto impacto para adversários equivalentes ou desvantagem.',
    ['shadowClone'],{clone:0.12}
  ),
  sasuke: profile(
    ['shar','chi','gbfSasuke','genShar'],0.72,75,0.65,0.68,
    {clones:0.3,controle:0.64,defesa:0.48,genjutsu:0.66,surpresa:0.76,taijutsu:0.78},
    'Abre com Sharingan e mede o adversário; usa fogo à distância e reserva Chidori para uma abertura favorável.',
    ['shar'],{genjutsu:0.2,ocular:0.08,lightning:0.08}
  ),
  'naruto-waves': profile(
    ['shadowClone','taifis','sexy','unexpected'],0.25,65,0.78,0.55,
    {clones:0.95,controle:0.4,defesa:0.35,genjutsu:0.2,surpresa:0.95,taijutsu:0.72},
    'Usa clones, taijutsu e distrações cedo; guarda o Manto de Zero Caudas para ameaça alta/crítica ou quando estiver perdendo.',
    ['shadowClone','taifis'],{clone:0.15,ambush:0.08}
  ),
  'sasuke-academy': profile(
    ['taifis','kunaiThrow','shadowClone','gbfSasuke'],0.6,55,0.55,0.62,
    {clones:0.52,controle:0.58,defesa:0.42,genjutsu:0.3,surpresa:0.55,taijutsu:0.78},
    'Começa com kunai e taijutsu; usa clones taticamente e a Grande Bola de Fogo quando houver oportunidade.',
    ['kunai','kunaiThrow'],{genjutsu:0.2}
  ),
  shisui: profile(
    ['shar','seg','rastro','shisuiGen'],0.78,88,0.62,0.55,
    {clones:0.58,controle:0.91,defesa:0.42,genjutsu:0.94,surpresa:0.96,taijutsu:0.58},
    'Ativa Sharingan, usa mobilidade para sondar e prioriza genjutsu de controle; conserva Koto e opções custosas para ameaça alta.',
    ['shar','seg'],{genjutsu:0.2}
  ),
  'shisui-crianca': profile(
    ['shar','rastro','tantoStrike'],0.4,60,0.62,0.6,
    {clones:0.5,controle:0.3,defesa:0.5,genjutsu:0.1,surpresa:0.78,taijutsu:0.75},
    'Empunha a Tantō, ativa Sharingan e Clones de Rastro cedo e luta de perto; guarda a Grande Bola de Fogo e a Shuriken V.D.M.S para abrir distância ou ameaça maior.',
    ['tanto','shar'],{}
  ),
  itachi: profile(
    ['shar','genShar','massacre'],0.82,75,0.3,0.88,
    {clones:0.4,controle:0.92,defesa:0.8,genjutsu:0.95,surpresa:0.8,taijutsu:0.35},
    'Ativa Sharingan e busca controle por genjutsu; reserva Mangekyō, Tsukuyomi, Amaterasu e Susanoo para ameaça alta/crítica ou desvantagem.',
    ['shar'],{genjutsu:0.2,mg:0.12}
  ),
  'itachi-crianca': profile(
    ['gbf','flor','kunaiThrow','taifis','generalKai'],0.3,45,0.48,0.72,
    {clones:0.35,controle:0.58,defesa:0.52,genjutsu:0.58,surpresa:0.72,taijutsu:0.48},
    'Começa com kunai ou taijutsu e usa cedo o pequeno repertório de fogo; poupa chakra quando baixo.',
    ['kunaiThrow'],{genjutsu:0.2,mg:0.12}
  ),
  'itachi-anbu': profile(
    ['shar','genShar','confNeg','shadowClone'],0.7,75,0.35,0.85,
    {clones:0.6,controle:0.9,defesa:0.65,genjutsu:0.95,surpresa:0.8,taijutsu:0.35},
    'Ativa Sharingan, observa a resposta e prioriza genjutsu/controle econômico; reserva técnicas custosas para perigo real.',
    ['shar'],{genjutsu:0.2,mg:0.12}
  ),
  'itachi-massacre': profile(
    ['shar','genShar','confNeg','massacre'],0.72,78,0.35,0.82,
    {clones:0.35,controle:0.92,defesa:0.7,genjutsu:0.95,surpresa:0.85,taijutsu:0.4},
    'Ativa Sharingan e controla o ritmo com genjutsu; Mangekyō e técnicas caras ficam para ameaça alta ou desvantagem.',
    ['shar'],{genjutsu:0.2,mg:0.12}
  ),
  'itachi-akatsuki': profile(
    ['shar','genShar','confNeg','shadowClone'],0.88,75,0.38,0.85,
    {clones:0.7,controle:0.96,defesa:0.75,genjutsu:0.96,surpresa:0.82,taijutsu:0.4},
    'Abre com Sharingan, avalia o oponente e busca controle por genjutsu; conserva trunfos e recursos contra fichas fracas.',
    ['shar'],{genjutsu:0.2,mg:0.12}
  ),
  'itachi-akatsuki-doente': profile(
    ['shar','genShar','confNeg'],0.82,78,0.32,0.88,
    {clones:0.35,controle:0.92,defesa:0.68,genjutsu:0.95,surpresa:0.7,taijutsu:0.3},
    'Ativa Sharingan e procura controle por genjutsu; preserva HP e chakra e evita trunfos quando a ameaça é baixa.',
    ['shar'],{genjutsu:0.2,mg:0.12}
  ),
  'itachi-guerra': profile(
    ['shar','genShar','confNeg'],0.82,75,0.48,0.72,
    {clones:0.42,controle:0.9,defesa:0.78,genjutsu:0.86,surpresa:0.68,taijutsu:0.35},
    'Ativa Sharingan, usa controle econômico e escala para Mangekyō ou Susanoo somente com ameaça alta ou desvantagem.',
    ['shar'],{genjutsu:0.2,mg:0.12}
  ),
  'itachi-full': profile(
    ['shar','genShar','confNeg','massacre'],0.84,75,0.3,0.88,
    {clones:0.48,controle:0.95,defesa:0.76,genjutsu:0.96,surpresa:0.78,taijutsu:0.2},
    'Abre com Sharingan e genjutsu; mantém Mangekyō, Tsukuyomi, Amaterasu e Susanoo sob o limiar de ameaça.',
    ['shar'],{genjutsu:0.2,mg:0.12}
  ),
  minato: profile(
    ['kunai','rasenganMinato'],0.85,82,0.35,0.72,
    {clones:0.35,controle:0.62,defesa:0.55,genjutsu:0.2,surpresa:0.9,taijutsu:0.55},
    'Usa kunai para sondar e prioriza precisão e surpresa; reserva o Modo Sábio para ameaça crítica ou desvantagem.',
    ['kunai']
  ),
  'minato-jonnin': profile(
    ['kunaiThrow','rasenganMinato','shadowClone'],0.82,75,0.62,0.72,
    {clones:0.52,controle:0.66,defesa:0.48,genjutsu:0.3,surpresa:0.88,taijutsu:0.62},
    'Começa com leitura e kunai; usa clones para abrir espaço e Rasengan contra resistência relevante.',
    ['kunai','kunaiThrow']
  ),
  'minato-hokage': profile(
    ['kunai','kunaiThrow','rasenganMinato','shadowClone'],0.86,70,0.58,0.68,
    {clones:0.4,controle:0.7,defesa:0.55,genjutsu:0.15,surpresa:0.95,taijutsu:0.65},
    'Usa iniciativa, kunai e taijutsu para testar o adversário; reserva Rasengan e recursos de alto impacto para resistência real.',
    ['kunai','kunaiThrow']
  ),
  'minato-guerra': profile(
    ['rasenganMinato','shadowClone','kunaiThrow','taifis'],0.82,68,0.48,0.22,
    {clones:0.62,controle:0.6,defesa:0.55,genjutsu:0.5,surpresa:0.62,taijutsu:0.58},
    'Aproveita a iniciativa, começa com kunai/taijutsu e usa Rasengan ou modos poderosos contra rivais equivalentes.',
    ['kunaiThrow'],
  ),
  'minato-full': profile(
    ['rasenganMinato','taifis','shadowClone','kunaiThrow'],0.86,72,0.62,0.72,
    {clones:0.45,controle:0.65,defesa:0.62,genjutsu:0.15,surpresa:0.95,taijutsu:0.78},
    'Abre com uma ação precisa de kunai; conserva Modo Sábio e técnicas de alto impacto contra fichas fracas.',
    ['kunaiThrow']
  )
});

// O classificador usa rank, custo, dano, alvos e flags; estas exceções são explícitas e auditáveis.
export const TECHNIQUE_CLASS_OVERRIDES = Object.freeze({
  naruto:Object.freeze({disc:'trunfo'}),
  'minato-jonnin':Object.freeze({rasenganMinato:'avancada'}),
  'minato-hokage':Object.freeze({rasenganMinato:'avancada'}),
  'minato-guerra':Object.freeze({rasenganMinato:'avancada'})
});

// Migração dos antigos multiplicadores de pref de battle.js para dados.
// Os valores são fatores aditivos aplicados somente às flags correspondentes.
export const AI_PROFILE_REVIEW = Object.freeze({
  naruto:Object.freeze(['Esta ficha agrega fases diferentes; foi tratada como Naruto de auge e recebe contenção alta.']),
  sasuke:Object.freeze(['A fronteira numérica entre ameaça Alta/Crítica é uma calibração operacional; técnicas Mangekyō e Susanoo não são assinaturas.']),
  'naruto-waves':Object.freeze(['Manto de Zero Caudas foi tratado como trunfo por seu grande aumento temporário de atributos; confirmar limiar 65/100. Jutsu Sexy permanece sujeito a gênero e requisitos.']),
  'sasuke-academy':Object.freeze(['Grande Bola de Fogo está em assinatura por ser marcante nesta versão, embora classificada como trunfo; confirmar se a exceção de assinatura deve permitir uso cedo.']),
  'shisui-crianca':Object.freeze(['A ficha não lista Mangekyō nem genjutsu; o perfil é de combate físico com Tantō. Confirmar se a Shuriken V.D.M.S deve ficar fora da assinatura.']),
  shisui:Object.freeze(['Koto ficou fora da assinatura por ser recurso excepcional de uso único; confirmar se deve ser assinatura apesar do limiar alto.']),
  itachi:Object.freeze(['Massacre é uma passiva acionável sob condições de clones; foi mantida como assinatura.']),
  'itachi-crianca':Object.freeze(['A ficha não possui ativação Sharingan; não foi inventada técnica para cumprir a tendência geral de Itachi. Confirmar se a versão deve ter Sharingan no catálogo.']),
  'itachi-anbu':Object.freeze(['Efêmero tem a flag mg=true na ficha embora esta versão não liste Mangekyō; ficou fora da assinatura e continua condicionada por sua classificação/requisitos.']),
  'itachi-massacre':Object.freeze(['Massacre é passiva de uso único e foi mantida como assinatura; confirmar se passivas devem integrar signature.']),
  'itachi-akatsuki':Object.freeze(['A escala numérica de ameaça Alta/Crítica não é definida pela especificação; 75/100 é a interpretação adotada.']),
  'itachi-akatsuki-doente':Object.freeze(['A escala de ameaça e o efeito de doença além dos atributos/passivas não são definidos; 78/100 é calibração operacional.']),
  'itachi-guerra':Object.freeze(['A escala numérica de ameaça Alta/Crítica não é definida pela especificação; 75/100 é a interpretação adotada.']),
  'itachi-full':Object.freeze(['A escala numérica de ameaça Alta/Crítica não é definida pela especificação; 75/100 é a interpretação adotada.']),
  minato:Object.freeze(['Hiraishin defensivo exige preparação de terreno; Corte, Espada, Segundo Passo e transporte geral estão implementados. Formação/Mawashi e redirecionamento de golpes em andamento permanecem pendentes no 1v1.']),
  'minato-jonnin':Object.freeze(['Hiraishin defensivo exige preparação de terreno; Corte, Espada, Segundo Passo e transporte geral estão implementados. Formação/Mawashi e redirecionamento de golpes em andamento permanecem pendentes.']),
  'minato-hokage':Object.freeze(['Hiraishin defensivo exige preparação de terreno; Corte, Espada, Segundo Passo e transporte geral estão implementados. Formação/Mawashi permanecem pendentes. O catálogo não define formalmente a classe trunfo.']),
  'minato-guerra':Object.freeze(['Hiraishin defensivo exige preparação de terreno; Corte, Espada, Segundo Passo e transporte geral estão implementados. Formação/Mawashi e salvamento de aliados permanecem pendentes no protótipo 1v1. Modo Sábio foi tratado como poder a conter contra fichas fracas.']),
  'minato-full':Object.freeze(['Hiraishin defensivo exige preparação de terreno; Corte, Espada, Segundo Passo e transporte geral estão implementados. Formação/Mawashi permanecem pendentes. Modo Sábio não foi colocado em assinatura.'])
});

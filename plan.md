# Plano — Naruto: Duelo Shinobi (nova versão)

## Abordagem

Partir do estado local atual, que já contém a atualização do Genjutsu Sharingan e ajustes anteriores do protótipo. Preservar todas as alterações pendentes; não resetar arquivos nem fazer commit/push. Manter o jogo estático, sem dependências novas, com o estilo mobile-first existente e interface em português.

Separar os dados por personagem e as técnicas comuns nos módulos já usados. Aplicar regras transversais em `js/engine/rules.js`, `combat.js`, `effects.js` e `battle.js`, mantendo a interface em `js/main.js`. Registrar passivas e descrições junto aos dados dos personagens para exibição na tela. Adicionar Minato como módulo próprio e incluí-lo no registro central.

## Estrutura atual e responsabilidades

- `index.html`: documento e estilos do protótipo; preservar o tema e o layout responsivo.
- `js/main.js`: seleção pré-luta, interface de técnicas, reações, passivas e fluxo de duelo.
- `js/data/characters.js`: registro central dos personagens.
- `js/data/shared/techniques.js`, `modes.js`, `flags.js`: técnicas, modos e estados compartilhados.
- `js/characters/*.js`: ficha, técnicas e passivas de cada personagem.
- `js/engine/rules.js`: criação de estado, requisitos, reação, recarga e fim da luta.
- `js/engine/combat.js`: ataques, genjutsu, clones, escapes e defesas.
- `js/engine/effects.js`: ativações, manutenção, duração e desativação.
- `js/engine/battle.js`: ordem dos turnos e decisão da IA.
- `tests/engine-smoke.mjs`: testes rápidos existentes do motor.

## Decisões de implementação

1. Atualizar HP inicial de todos os personagens cadastrados para o dobro do valor anterior e cadastrar Minato com ATK 35.000, DEF 30.000, HP 700.000, AG 450.000 e CK 350.000.
2. Fazer todos começarem com reação 0. O Sensorial comum será uma ativação normal universal, custa 1.000 CK, permanece ativo até o fim da luta/desativação e concede +1 reação. Capacidades sensoriais adicionais serão níveis próprios e não se somarão entre si.
3. Conservar o Genjutsu Sharingan comum separado do exclusivo de Shisui e manter o comportamento já implementado. Completar apenas interações que caibam no motor sem contradizer as fichas: limite de genjutsu, dissipação de clones, condições visuais e escapes específicos. Disponibilizar na UI o fechamento/abertura dos olhos; olhos fechados bloqueiam contato visual, e reabrir os olhos desativa o sensoriamento auditivo do Itachi. Aplicar ao sensor auditivo nível 1, sem somar com outros níveis; isso foi confirmado pelo jogador.
4. Registrar passivas com nome e explicação. Implementar Maldição do Ódio, Fardo do Irmão, Massacre, ban pré-luta do Itachi e ajuste de fuga do Shisui onde o fluxo atual permitir; representar explicitamente limitações do 1v1 nas passivas de salvamento/Auto Sacrifício.
5. Implementar Minato com limite de 2 clones das sombras, passiva de prioridade de abertura e técnicas com mecânica suficientemente definida para um ataque/estado individual. Reutilizar técnicas comuns somente quando sua regra é compatível e não duplicar entradas existentes.
6. Melhorar a IA Difícil para evitar ativação de efeitos sem uso plausível no turno/kit e selecionar ataques cuja força supere a defesa quando isso for vantajoso.
7. Criar `MINATO-PENDENCIAS.md` com técnicas jogáveis apenas parcialmente representáveis ou dependentes de sistemas ausentes, preservando mecânicas e ambiguidades da ficha. O jogo continua 1v1; não fingir suporte a equipes reais, múltiplos adversários, marcas/teleporte Hiraishin, selamentos ou estados de campo inexistentes.
8. Atualizar testes do motor sem remover testes existentes, especialmente os da atualização prévia do Genjutsu.

## Limites conhecidos

O protótipo tem dois combatentes e não possui unidades aliadas, posições/zonas de campo, marcas persistentes de Hiraishin, teleporte, entidades de invocação, selamentos de alvo, dimensões ou resolução completa de múltiplos adversários. Técnicas que dependam desses sistemas permanecem documentadas como pendências em vez de receber uma adaptação que altere seu efeito. Alterações de olhos que exijam escolher olho esquerdo/direito também só devem ser ativadas quando houver dados de ficha suficientes.

## Patch autorizado — regras de elemento, defesa e IA (01/12/2026)

Implementar no motor 1v1 as regras confirmadas pelo usuário, sem apagar as mudanças locais já pendentes e sem commit/push. Reusar o tema mobile-first atual e manter a interface em português.

### Resultados incluídos neste patch

- Fraquezas elementais: Fogo supera Vento e é vulnerável a Água; Vento supera Raio e é vulnerável a Fogo; Raio supera Terra e é vulnerável a Vento; Terra supera Água e é vulnerável a Raio; Água supera Fogo e é vulnerável a Terra. O ajuste é metade da potência do componente/técnica inferior (ATK/DEF) em disputa entre ataque e defesa de mesmo nível. Defesas sem elemento conservam DEF integral. Não criar resposta ataque-contra-ataque.
- Combinações permitidas: Fogo+Vento, Raio+Água, Terra+Água. A técnica carrega ambas as naturezas, sem bônus de ATK nem penetração de DEF. Imunidades são verificadas por componente; só bloqueiam inteiramente quando todos os elementos da técnica forem imunes. Elementos não imunes continuam relevantes, sem duplicar a potência total.
- Separar DEF corporal (bônus que se soma à DEF atual, inclusive Colete) e proteção externa. Atacantes que ignoram DEF corporal não atravessam automaticamente proteções externas. Colete soma DEF corporal enquanto ativo e cai quando o ataque supera sua própria DEF ou quando um armamento especificado para atravessá-lo o atinge. Cúpula de Rocha Doton protege de todos os lados, persiste sem custo de manutenção e cai quando ATK supera sua DEF; fica disponível a todo personagem com Doton. Em duelo 1v1, aliados adicionais não existem para receber a defesa.
- Personificação de Chakra burla apenas sensores comuns de chakra, não audição ou outras formas de percepção.
- Sensorial comum concede +1 reação aditivo; entre os demais níveis sensoriais continua valendo somente o maior. IA Difícil ativa no primeiro turno o sensor disponível de maior nível, desempata pelo menor custo e prioriza isso ao invés de tentar atacar.
- Modo Sábio recebe 2 turnos de cooldown após desligar/expirar. A futura exceção de enviar clones ao Monte Myōboku depende dos sistemas de clone/dimensão e não entra nesta entrega.
- Corrigir decisão defensiva da IA contra arremesso de Kunai/ataques que ignoram DEF corporal, incluindo armamentos e defesas externas.
- Revisar Ilusão Demoníaca: Paralisia dos Pregos: fuga requer sensorial e velocidade nível I; a imobilização não-genjutsu é explicitamente suplementar e combina com outro ataque. Efeitos de controle em ataque comum não o tornam suplementar. Aplicar a regra de trapaça de primeiro turno: se o alvo não tiver fuga adequada no primeiro movimento, a técnica não pode ser usada nesse turno.
- Acrescentar técnicas de Naruto/Sasuke apenas quando a ficha presente define atributos, custos, requisitos e efeito que o duelo atual consiga representar sem simular equipes/multialvos inexistentes. A expansão de equipes e ataques verdadeiramente multilateral/frontal, defesas para aliados, teleportes/dimensões e valores ilimitados permanece etapa de arquitetura; não declarar tais sistemas completos.
- Incluídas após revisar as fichas: Naruto — Rasengan da Raposa Demoníaca (Manto de Uma Cauda, ATK atual somando o bônus do modo, CK 10.000); Garra da Nove-Caudas (200.000 + ATK atual, CK 11.000, AG 15.000 e dano direto ao HP); Sasuke — Estilo Fogo: Técnica da Grande Bola de Fogo (50.000 ATK, 3.000 CK, até 15 alvos/clones, atordoamento por 2 turnos e cooldown de 1). Perda de membros, mais de um inimigo real e disparo pelo Susanoo seguem pendentes.

### Estrutura

- `js/data/shared/techniques.js`, `js/characters/*.js`: metadados de natureza, defesa, requisitos e técnicas compatíveis.
- `js/data/shared/modes.js`: imunidades e recarga de Modo Sábio.
- `js/engine/rules.js`: mapa elemental, composição da reação, sensoriamento/burlamento, defesa corporal e regra do primeiro turno.
- `js/engine/combat.js`: resolução de dano, defesas persistentes/reativas e escolha da IA de escape.
- `js/engine/effects.js` e `js/engine/battle.js`: ativação/destruição de defesas, cooldowns e decisão prioritária da IA.
- `js/main.js`: exibir ativações/desativações e descrição de defesas persistentes sem mudar o estilo atual.
- `tests/engine-smoke.mjs`: manter e ampliar a suíte existente.

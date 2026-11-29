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

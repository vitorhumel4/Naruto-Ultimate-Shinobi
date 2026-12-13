# IA e dificuldades — Naruto: Duelo Shinobi

A dificuldade muda a qualidade das decisões da CPU. Ela não concede atributos, recursos, passivas ou ações fora das regras de combate. Os dois combatentes continuam usando os mesmos requisitos, custos, técnicas e condições de vitória.

## Níveis de dificuldade

| Nível | Erro de decisão | Opções consideradas | Chance de ativação | Ativações por turno | Precisão da ameaça | Qualidade de escape | Qualidade de reação | Disciplina de recursos | Combos |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Fácil | 52% | 1 | 42% | 1 | 48% | 52% | 50% | 35% | 15% |
| Médio | 30% | 2 | 62% | 1 | 68% | 68% | 67% | 55% | 38% |
| Difícil | 13% | 4 | 82% | 2 | 86% | 86% | 86% | 78% | 68% |
| Muito difícil | 2% | 8 | 97% | 3 | 100% | 95% | 95% | 96% | 95% |

Os percentuais e limites estão em `js/data/ai-levels.js`. Muito difícil não subestima a ameaça. Sua superioridade prática é verificada por benchmark de partidas contra Médio, descrito em `SIMULACOES-RESULTADOS.md`.

## Ameaça e liberação de técnicas

`assessThreat(bot, opponent)` estima dano em um e dois turnos usando `estimateDamage`, considera DEF e atributos atuais, risco de morte, estados, modos, dōjutsus, clones, escapes, HP e recursos. O resultado vai de 0 a 100 e usa as faixas Baixa (<25), Média (25–49), Alta (50–74) e Crítica (75–100).

A classificação automática em `js/engine/ai-techniques.js` considera rank, custos de CK/HP/AG, dano, alvos e flags. Os perfis em `js/data/ai-profiles.js` podem substituir itens específicos. Técnicas básicas não exigem ameaça mínima; padrão, avançada e trunfo usam limiares crescentes, ajustados pela contenção do personagem.

Técnicas de assinatura podem ignorar o limiar de ameaça. Ainda precisam passar por `why()`, então a assinatura não ignora custos, recargas ou requisitos. Se nenhuma ação legal passar pelo limiar, a IA escolhe a melhor opção legal disponível.

## Personalidade por ficha

Cada uma das 18 fichas tem um perfil de assinatura, contenção, limiar de trunfo, tolerância ao risco, sensibilidade a recursos, preferências e abertura. Os dados ficam em `js/data/ai-profiles.js`; as decisões são aplicadas sem substituir regras ou dados das fichas.

O array `AI_PROFILE_REVIEW` registra as escolhas que precisam de confirmação do autor:

- Naruto geral: a ficha agrega fases distintas e foi tratada como versão de auge.
- Sasuke geral: os limiares de ameaça para técnicas Mangekyō e Susanoo são calibração operacional.
- Naruto — País das Ondas: Manto de Zero Caudas é trunfo; confirmar o limiar 65/100. Jutsu Sexy depende dos requisitos já cadastrados.
- Sasuke — Academia: Grande Bola de Fogo consta como assinatura apesar da classificação como trunfo; confirmar se deve ser liberada cedo.
- Shisui: Koto ficou fora das assinaturas por ser recurso excepcional de uso único.
- Itachi geral e Itachi — Massacre: Massacre foi tratado como passiva acionável e assinatura.
- Itachi — Criança: não possui ativação Sharingan no catálogo; nenhuma técnica foi inventada para simular essa característica.
- Itachi — Anbu: Efêmero tem flag `mg` na ficha, mas Mangekyō não consta no catálogo dessa versão.
- Itachi — Akatsuki, Akatsuki Doente, Guerra e Full: os limiares numéricos de ameaça foram interpretados a partir das quatro faixas definidas.
- Minato geral: Hiraishin/kunai marcada não é uma ação disponível no catálogo e não foi presumida.
- Minato — Jōnin: Hiraishin/kunai marcada não consta como ação explícita.
- Minato — Hokage: Hiraishin não foi convertido em ação; o catálogo não define formalmente as categorias estratégicas.
- Minato — Guerra: Hiraishin e salvamento de aliados não são simulados no protótipo 1v1; Modo Sábio é contido contra fichas fracas.
- Minato — Full: Hiraishin não foi presumido e Modo Sábio não foi colocado como assinatura.

## Adaptação

O jogador escolhe um nível inicial entre Fácil, Médio, Difícil e Muito difícil. Adaptativo começa nesse nível e permanece dentro desses limites. A diferença percentual de HP é reavaliada uma vez por rodada: vantagem do jogador de pelo menos 22 pontos percentuais aumenta a dificuldade em um nível; vantagem equivalente do bot reduz um nível.

Entre partidas, margem de HP de pelo menos 15 pontos percentuais e sequências de vitórias podem subir ou descer a dificuldade. Empates interrompem as duas sequências. Cada ajuste altera no máximo um nível. O histórico mantém até 20 resultados em `localStorage`, com fallback em memória se o navegador bloquear o armazenamento. O HUD informa o nível atual.

Na matriz de simulação, P1 é o jogador simulado em Médio e P2 é a CPU adaptativa. Cada confronto começa em Médio, e o histórico adaptativo avança entre as 50 partidas desse confronto.

## Testes

Execute na raiz do repositório:

```sh
node tests/engine-smoke.mjs
node tests/battle-screen-smoke.mjs
node tests/ai-smoke.mjs
node tests/simulate-battles.mjs
```

Os smokes verificam as regras existentes, a interface, classificação, contenção, assinaturas, ameaça e adaptação gradual. A matriz usa PRNG seedável e timers virtuais; falha quando um confronto ultrapassa 20% de empates, uma partida fica incompleta ou Muito difícil não supera Difícil no benchmark pareado contra Médio. Os dados completos e as sementes estão em `SIMULACOES-RESULTADOS.md`.

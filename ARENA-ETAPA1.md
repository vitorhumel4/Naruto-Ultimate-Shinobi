# Arena — Etapa 1

## O que existe
- **Arena Neutra** (`js/data/arenas.js`): campo aberto, solo intacto, sem bônus ambientais, todos no chão, alcance curto. Cenário, terreno e posicionamento são componentes separados.
- **Estado da arena** (`G.arena`, criado em `start()`): `terrain.destroyed` (destruição física) e `terrain.unusable` (inutilização, ex.: inundação) são estados independentes. `positions[i]` guarda `distance` (`short|medium|long`), `height` (`ground|low|mid|max`) e `depth` (`ground|sub1|sub2`) de cada lutador, pronto para a Etapa 2.

## Destruição do terreno
- **Opcional**: a técnica precisa cumprir os 3 requisitos ao mesmo tempo: Rank S ou superior, ATK >= 200.000 e 3 alvos ou mais (`maxTargets >= 3` ou ilimitado). Hoje isso vale só para Rasengan Gigante (S), Arte Eremita: Rasengan Gigante (SS), Super Rasengan Gigante (SS) e Amaterasu: Camada Dupla (SSS). Rasenshuriken, Susanoo: Tsukumo, Susanoo: Golpe e as técnicas do Minato não cumprem os requisitos e não entram.
  - Ao selecionar uma técnica qualificada, a confirmação mostra "Atacar o oponente" ou "Destruir o terreno".
  - "Destruir o terreno": consome CK/AG/HP, recarga e limites normais; destrói o solo; não causa dano ao oponente; **não** consome o ataque do turno.
- **Obrigatória**: flag `mandatoryTerrainDestruction: true` na técnica. Destrói o solo automaticamente, atinge o oponente normalmente e consome o ataque do turno.
- **Recuperação**: o solo volta após **2 ciclos completos** depois da destruição (o ciclo em que ocorreu é parcial e não conta). Nova destruição reinicia o contador.

## Efeitos do solo destruído ou inutilizado
Flags opcionais nas técnicas (nenhuma técnica atual as usa, então o 1v1 atual não muda):
- `needsIntactGround`: depende de solo intacto.
- `entersUnderground`: entra no subsolo (bloqueado com solo destruído ou inutilizado).
- `groundMovement`: movimento terrestre. Com o solo destruído exige **Correr em Obstáculos** ativo (`f.on.obstacleRun`), mas só de quem tem a técnica ou a permissão `groundMovement: true` no personagem e não está voando. A técnica não é concedida a ninguém automaticamente.

## IA
A CPU respeita o estado da arena pelas mesmas regras do jogador (`why()`), só destrói o terreno quando o solo está intacto e o oponente depende dele (subsolo ou `groundDependent`) e não repete a destruição com o solo já destruído.

## Fundação para 2v2 e invocações (`js/engine/units.js`)
`G.sides[i] = {members, summons}`; alvos selecionáveis entre dono e invocação (`selectableTargets`, `resolveTarget`); limite de invocações por personagem (`summonLimit`, padrão 1) com corpos de Edo Tensei fora do limite. Em 1v1 o único alvo continua sendo o oponente.

## Pendente
- **Etapa 2**: voo (`height`) e subsolo (`depth`) ativos, mudança de alcance, técnicas "Correr em Obstáculos" e escapes `impulso`/`subsolo`.
- **Etapa 3**: arenas personalizadas (cenário, obstáculos, água e bônus ambientais) e seleção da arena na tela inicial.
- Interface 2v2 e cadastro das invocações.

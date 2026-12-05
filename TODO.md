# TODO — Naruto: Duelo Shinobi

Atualizado para a nova versão com base nas regras fornecidas. Itens marcados como concluídos referem-se ao código local já existente; os demais permanecem abertos até haver implementação correspondente.

## [x] Genjutsu Sharingan comum e versão exclusiva do Shisui

- Manter o genjutsu comum disponível a Itachi e Sasuke (e a Shisui), distinto da técnica **Sharingan: Genjutsu (Shisui)**, que é exclusiva do Shisui.
- O comum é Rank A, custa 1.000 CK, exige contato visual/curto alcance, atinge até 3 alvos e vulnerabiliza o alvo a dano direto no HP por 1 turno.
- O CK do comum pode ser aumentado até 50.000; o Kai deve gastar mais CK que o genjutsu para escapar.
- O genjutsu exclusivo do Shisui custa 3.000 CK, atinge até 2 alvos visualizados a longo alcance que estejam no mesmo grupo e vulnerabiliza por 2 turnos.
- Preservar os escapes específicos do comum e a dissipação/interceptação de clones já testada.

## [x] HP base dobrado e cadastro de Minato

- Dobrar o HP base de cada personagem existente: Naruto de 450.000 para 900.000; Sasuke de 400.000 para 800.000; Shisui de 300.000 para 600.000; Itachi de 250.000 para 500.000.
- Cadastrar Minato Namikaze com ATK 35.000, DEF 30.000, HP 700.000 (350.000 antes do dobro), AG 450.000 e CK 350.000.
- Definir o limite de clones das sombras de Minato como 2, sem alterar o limite de clones já definido para os outros personagens.

## [x] Reação e sistema sensorial — regra vigente

- **Todos começam com Reação 1.** Esta decisão posterior substitui a anotação antiga de Reação 0.
- O Sensorial Comum universal foi removido; não se soma reação por uma técnica sensorial universal.
- Sensoriais próprios concedem a reação definida para cada ficha; sensores diferentes não se somam, prevalece o maior nível, salvo exceção expressa.
- Reação não identifica oponentes ocultos. Para localizá-los, é necessário sensorial específico, dōjutsu ou outro método da ficha.
- Para escapar de ataque com velocidade/reação exigida, o defensor precisa ter Reação suficiente e perceber/localizar o ataque. Sensoriais previnem ocultação seguida de surpresa, salvo exceções explícitas da ficha.

## [x] Regras de alcance, percepção e visibilidade

- Todos começam em curto alcance.
- Voar, ficar em invocação/Susanoo gigante, entrar no subsolo, fechar-se em domo de areia/rocha ou inundar o campo e entrar na água podem retirar alguém do curto alcance e impedir genjutsu visual, salvo exceções expressas da ficha (por exemplo, Kotoamatsukami).
- A interface permite fechar/abrir os olhos no próprio turno; olhos fechados impedem contato visual e o uso de técnicas visuais; reabrir os olhos desativa o Sensoriamento Auditivo Instintivo do Itachi.
- Sem contato visual, um ataque/efeito visual não pode atingir; sem sensor ou outro meio de localização, não se pode reagir a um oponente oculto.
- Tratar distância, visão e ocultação como estados explícitos quando uma técnica cadastrada suportar esses estados; não conceder automaticamente esses estados a técnicas que não os descrevem.

## [x] Genjutsu, imobilização, clones e alvos

- Limitar a um genjutsu por turno; genjutsu é suplementar e não causa dano físico por definição. Se acertar, o alvo não reage ao ataque combinado.
- Genjutsus dissipam clones; cada alvo de técnica multi-alvo resolve sua própria fuga/defesa. A fuga de um alvo não protege os demais.
- Imobilizações que não são genjutsu não compartilham o limite de um genjutsu por turno e podem combinar com ataques. Resolver imobilização e ataque separadamente; se preso, o defensor ainda pode usar técnicas instantâneas ou sem selos quando a ficha permitir.
- Manter limite de clones de sombra individual por personagem; clones de outras variedades não consomem esse limite.

## [x] Dōjutsu, olhos e duração dos efeitos

- Dōjutsu são técnicas oculares; compra/desbloqueio não é relevante neste protótipo.
- Ativações de dōjutsu permanecem até serem desativadas ou a luta terminar, mesmo sem manutenção por turno.
- Perder um olho remove os poderes daquele olho; perder ambos causa cegueira e remove técnicas oculares. Para Uchiha, o olho específico pode importar; perder qualquer Mangekyō invalida Susanoo. Izanami consome os poderes do olho usado; uma segunda utilização consome o outro e deixa o usuário cego.
- Efeitos de jogo valem somente durante a luta.
- Izanami (Rank SSS, 30.000 CK) está jogável: curto alcance, sem contato visual, apenas contra humanos, uso a partir do 6º turno pessoal de Itachi, uma vez por olho e com 3 turnos de recarga. Kabuto e Zetsu são imunes; Sharingan/Rinnegan não oferecem imunidade nem Kai dissipa o efeito.
- O alvo entra em loop e, no início de cada turno, rola d8: escapa com resultado ≤1, depois ≤2, até ≤7; perder o sétimo turno libera automaticamente no limite 8. O loop não causa dano nem proteção; clones interceptam e Susanoo Corpo Completo pode bloquear/ser ativado como reação.
- O primeiro uso consome o olho esquerdo, remove Tsukuyomi, invalida Susanoo e bloqueia todas as demais técnicas Mangekyō, inclusive as associadas ao olho restante; o próprio Izanami continua disponível para a segunda utilização. O segundo uso consome o direito e causa cegueira. Os efeitos dos olhos duram somente até o fim da luta.

## [x] Passivas de Naruto, Sasuke, Itachi e Shisui

- **Naruto — O Menino da Profecia:** nomear e explicar a passiva; ela desbloqueia a técnica **Discurso**, cujo nome na seleção permanece Discurso. Explicar que a técnica permite o efeito já cadastrado para ela.
- **Sasuke — Maldição do Ódio:** ao chegar a 30% de HP, reduz recargas em 1; preservar o comportamento existente e apresentá-lo pelo nome da passiva.
- **Itachi — Fardo do Irmão:** ao usar técnicas que envolvem Mangekyō Sharingan, Itachi perde o dobro de HP indicado pela técnica.
- **Itachi — Massacre:** Itachi dispara várias shurikens instantaneamente e dissipa os clones das sombras com DEF de até 5.000; pode usar uma vez por partida. Não destrói clones com DEF superior a 5.000.
- **Itachi — “A fraqueza do seu jutsu... Sou eu!”:** antes da luta, Itachi pode banir uma técnica de um único oponente, uma vez por partida. Não pode banir modos, sensoriais, dōjutsus ou armamentos.
- **Shisui — Corpo Cintilante:** precisa de um nível de velocidade a menos para escapar de técnicas. Afeta apenas fuga, não velocidade dos ataques; funciona junto com Cintilação Corporal e variantes.
- **Shisui — Auto Sacrifício:** ao receber golpe fatal, remove automaticamente o olho. Um aliado pode recolher ou destruir o olho. Impede reviver Shisui e usar o Mangekyō contra aliado; em 1v1, impede roubo, controle ou uso posterior do olho após a morte, dentro dos sistemas existentes.

## [x] Minato — passivas e técnicas compatíveis

- **Relâmpago Amarelo da Folha:** Minato sempre começa a luta, independentemente da Agilidade.
- **O Herói de Konoha:** quando um aliado está prestes a morrer, Minato o salva por Hiraishin sem custo e sem preparação, se for possível. O modo atual não tem aliados/equipe real; não simular salvamento de um aliado inexistente.
- Incluir as técnicas de Minato que a ficha descreve suficientemente e que o motor 1v1 consegue representar sem alterar a intenção. Incluir a mecânica explicitada de cada técnica, sem tratar preços de compra/ryos como regra.
- Manter as técnicas parcialmente representáveis ou dependentes de sistemas ausentes no arquivo `MINATO-PENDENCIAS.md`.

## [x] IA Difícil

- Evitar reativar buffs/efeitos que a IA não pretende usar, incluindo o caso de Shisui ativar Clones de Rastro sem planejar ataque físico.
- Preferir ataques cujo ATK supera a DEF do oponente, especialmente quando o ataque pode causar dano útil.
- Evitar repetir ativações improdutivas em loop e respeitar recursos, requisitos, recargas e limites.

## [x] Entrega da nova versão

- Preservar as alterações locais pré-existentes e os testes atuais.
- Disponibilizar um pacote ZIP aplicável com as mudanças acumuladas da nova versão, sem commit/push automático enquanto o repositório tiver alterações locais pendentes.
- Não marcar como implementadas funcionalidades de equipe/múltiplos adversários ou técnicas que dependam de sistemas ainda ausentes.

## [x] Patch 01/12/2026 — natureza elemental e defesas

- Aplicar o ciclo confirmado: Fogo é forte contra Vento/fraco contra Água; Vento forte contra Raio/fraco contra Fogo; Raio forte contra Terra/fraco contra Vento; Terra forte contra Água/fraco contra Raio; Água forte contra Fogo/fraco contra Terra. Uma natureza inferior tem metade da potência (ATK/DEF) no confronto elemental entre ataque e defesa de mesma potência; defesa sem natureza não sofre redução. Não há ainda confronto ação ataque-contra-ataque.
- Permitir combinações Fogo+Vento, Raio+Água e Terra+Água. Técnica combinada conta com as duas naturezas, sem bônus de ATK ou penetração de DEF. Avaliar imunidade por componente; a técnica só é bloqueada por imunidade quando todos os componentes são imunes. Componentes restantes continuam relevantes, sem duplicar o ATK total.
- Separar DEF corporal (soma à DEF atual) de defesas externas. Ataques que ignoram DEF corporal não ignoram automaticamente proteção externa. Colete ativo soma DEF corporal; cai por ataque cujo ATK supere a DEF do Colete ou por armamento cuja ficha permita atravessar/quebrar o Colete. Cúpula de Rocha Doton protege todos os lados, fica ativa sem custo contínuo e se rompe quando o ATK recebido supera sua DEF. Disponibilizar a Cúpula a todos que tenham Doton; o modo 1v1 não tem companheiros adicionais para proteger.

## [x] Patch 01/12/2026 — sensor, Modo Sábio, IA e trapaça

- Personificação de Chakra burla somente sensores comuns de chakra; não burla audição nem outros tipos de percepção.
- A regra antiga de Sensorial Comum universal e de sua soma com outros sensores foi substituída: não há Sensorial Comum universal, e todos começam com Reação 1.
- IA Difícil não deve procurar nem ativar um sensor universal inexistente; sensoriais próprios continuam sujeitos à ficha e à oportunidade estratégica.
- Modo Sábio tem cooldown de 2 turnos após ser desativado ou expirar. A futura exceção de clones enviados ao Monte Myōboku depende de regras de clones/dimensões e não será simulada no modo atual.
- IA deve reconhecer que ataques que ignoram DEF corporal ainda podem ser defendidos por barreiras e proteções externas disponíveis; avaliar arremesso de Kunai/armamentos conforme a DEF relevante, não como dano inevitável.
- Ilusão Demoníaca: Paralisia dos Pregos exige sensorial e velocidade nível I para fugir, e é uma imobilização suplementar combinável com outro ataque. A regra de trapaça do primeiro turno impede lançá-la se o oponente não tiver escape adequado naquele primeiro movimento. Efeitos de controle em ataques comuns (como a Bola de Fogo de Sasuke) não tornam o ataque suplementar.

## [~] Patch 01/12/2026 — expansão de técnicas compatíveis de Naruto e Sasuke

- **Naruto — Rasengan da Raposa Demoníaca:** ATK base de 100.000 representado pelo ATK atual de Naruto (base + bônus do modo), CK 10.000 e requisito de Manto de Uma Cauda. A ficha permite até 3 caudas, mas o protótipo só tem o Manto de Uma Cauda; outras gradações continuam pendentes.
- **Naruto — Garra da Nove-Caudas:** ATK 200.000 mais ATK atual, CK 11.000, AG 15.000, requer chakra de Kurama e causa dano direto ao HP sem ignorar escudos externos. Mutilação/perda de membros não é simulada.
- **Sasuke — Estilo Fogo: Técnica da Grande Bola de Fogo:** ATK 50.000, CK 3.000, até 15 alvos (representados por clones/alvo principal no modelo atual), atordoa por 2 turnos ao atingir e tem 1 turno de cooldown. Disparo pelo Susanoo e combate com 15 adversários reais não são simulados.
- Continuar adicionando técnicas das fichas somente quando atributos, custos, requisitos e efeito puderem ser representados sem inventar regras. Não presumir suporte a múltiplos combatentes.
- Ataques em área/frontal/multilateral verdadeiros, defesa para três aliados além do usuário, teleportes/dimensões, sistema completo de armamentos e ataques de valor ilimitado ficam para uma etapa de arquitetura, pois o estado atual só mantém dois combatentes e não calcula posições/direções/equipes.

## Validação deste patch

- `node tests/engine-smoke.mjs`: passou (“Todos os testes rápidos do motor passaram.”).
- `node --check` em todos os módulos JavaScript modificados e `git diff --check`: passaram.
- Não foi criado commit, push nem novo ZIP nesta etapa; as alterações locais pré-existentes foram preservadas.

## Patch atual — IA estratégica e conclusão parcial do piloto [x]

**Objetivo:** melhorar as decisões da IA sem alterar atributos, dano, custos, limites de clones, escapes, regras de Genjutsu, cooldowns ou mecânicas de combate. As mudanças devem ser de avaliação/seleção de ações e conteúdo aprovado do piloto.

### Escopo de IA (conforme anexo `pasted_content.txt`)

- Revisar prioritariamente `js/engine/battle.js`, `js/engine/rules.js`, `js/engine/combat.js`, técnicas compartilhadas e fichas.
- Criar pontuação estratégica que considere dano esperado, imobilização, dano contínuo, vulnerabilidade, custo de CK, escapes possíveis, resistências e imunidades. Genjutsu com ATK 0 pode ter valor estratégico pelo efeito.
- Fazer a IA avaliar clones quando o oponente possui Genjutsu ou ataques multi-alvo, respeitando um teto prudente de proteção, recursos e limite individual.
- Ensinar avaliação de Genjutsu, controle, técnicas de preparação e combinações; não tentar Genjutsu contra alvos imunes/protegidos ou com escapes/resistências que o invalidem.
- Dar preferências estratégicas leves sem restringir o repertório: Naruto/clone; Sasuke/Sharingan, Genjutsu e Raiton; Itachi/Genjutsu e Mangekyō; Shisui/Genjutsu; Minato/eficiência.
- Preservar diferenças de dificuldade: Fácil simples/mais aleatória; Médio reconhece oportunidades; Difícil considera combinações, recursos e consequências. Não conceder bônus artificiais de atributos.
- Investigar e corrigir repetição improdutiva considerando a chance de escape e o valor de efeitos sem dano.

### Investigação de empates Uchiha na Difícil

- Reproduzir com seed fixa e registrar o log completo para Sasuke × Shisui, Sasuke × Itachi e Shisui × Itachi. Investigar especialmente empates em que o HP percentual termina idêntico após 40 rodadas.
- Reprodução inicial: Sasuke × Shisui, seed `20365402`, repetia “escapa com Cintilação” / “usa Dragão de Fogo” até 40 rodadas. Após tornar escapabilidade relevante à escolha de preparações, a reprodução não encontrou empate nos três pares Uchiha nos seeds base testados; a matriz maior ainda valida a taxa.
- Se logs adicionais mostrarem que a IA realmente não encontra ataque viável que passe, ensinar o uso de Taijutsu/ataque físico e a aplicação de Susanoo conforme as opções existentes na ficha e as regras atuais. Não presumir que Susanoo seja ataque se a ficha o define como defesa/modo.
- Manter atributos e valores de técnicas intactos durante a investigação.

### Validação quantitativa e demais tarefas

- Simulações seedáveis elevadas para **50 partidas por confronto e dificuldade**, com lados/slots alternados.
- Considerar empates separadamente para cada par de personagens em cada dificuldade. Com 50 jogos, **mais de 20% significa 11 ou mais empates**; nesse caso a suíte deve terminar com falha. Empates de igualdade de HP após 40 rodadas devem ser destacados como possível travamento.
- As fichas oficiais e loadout completo de ambas as fases ainda precisam de confirmação final; não presumir que os quatro efeitos abaixo esgotem Naruto País das Ondas.
- Kai genérico cadastrado para cancelar Genjutsu até Rank A pelo mesmo custo de CK; aliados não são representados no 1v1.
- Ataque Inesperado cadastrado após confirmação do usuário: exige Jutsu Sexy como distração; o defensor precisa de Reação 2 para acessar os escapes previstos (evasiva/Kawarimi), até 3 usos; cobra 800 AG mais os custos próprios do golpe selecionado; clone executor consome 1 Clone das Sombras. Combate em múltiplos atores permanece fora do modelo.
- Mega Rugido cadastrado com ATK atual +10.000, 5.000 CK, curto alcance, Manto de Zero Caudas e cooldown 1; opção de reação bloqueia projéteis de armamento. O ataque continua sujeito às reações já existentes.
- As passivas **Improviso Puro** e **Teimosia Inquebrantável** permanecem: a primeira funcional; a segunda depende de aliado e não dispara no 1v1.
- Smoke tests do motor passaram após as correções. A matriz completa seedada passou: 3.150 partidas, 50 por confronto/dificuldade, nenhum timeout e nenhum par acima de 10 empates. No piloto Naruto País das Ondas × Sasuke Academia, Difícil, foram 43 vitórias de Naruto, 0 de Sasuke e 7 empates (14%); o limite de empate passa, embora reste espaço para reduzir confrontos sem dano.
- A interpretação do escopo foi confirmada pelo usuário; nenhum atributo, valor de dano, custo aprovado, limite de clones, regra geral de escape, regra de Genjutsu ou cooldown foi alterado. O código corrigiu a aplicação do requisito de Reação 2 ao defensor no Ataque Inesperado e impediu que Kai fosse oferecido contra Izanami, que não pode ser dissipado.


### Resultado quantitativo desta rodada

- `node tests/engine-smoke.mjs`: passou.
- `node tests/simulate-battles.mjs`: passou com 3.150 partidas, 0 partidas incompletas/timeouts e nenhum confronto/dificuldade acima de 10 empates.
- A matriz completa e os placares por matchup estão em `SIMULACOES-RESULTADOS.md`.
- Não foram criados commit/push; a lista de loadout completo e funcionalidades dependentes de equipe continuam pendentes.

## Atualização posterior — IA estratégica e desempate por esgotamento (04/12/2026)

- Corrigida duplicidade de `mantoZero` no loadout `naruto-waves`; o modo continua com os mesmos custos, atributos, usos e efeitos. O teste rápido agora falha se qualquer personagem listar IDs de técnicas duplicados.
- Desempate aprovado para esgotamento mútuo: só ocorre ao final de uma rodada completa, se ambos não tiverem ataque legal e as opções ofensivas estiverem bloqueadas por falta de AG ou CK. Compara HP restante em %, depois CK%, depois AG%; se os três percentuais forem iguais, permanece empate. Não altera dano, custo, atributos nem o empate pelo limite de rodadas.
- Testes direcionados cobrem vitória por CK% quando HP% empata e empate quando todos os percentuais são iguais.
- Smoke tests passaram. Matriz seedada: 3.150 partidas, sem timeout e sem confronto/dificuldade acima de 10 empates. Ver `SIMULACOES-RESULTADOS.md`; esses resultados mais recentes substituem os números registrados acima para esta versão.
, escolher o menor custo e priorizar a ativação à oportunidade de atacar naquele turno.
- Modo Sábio tem cooldown de 2 turnos após ser desativado ou expirar. A futura exceção de clones enviados ao Monte Myōboku depende de regras de clones/dimensões e não será simulada no modo atual.
- IA deve reconhecer que ataques que ignoram DEF corporal ainda podem ser defendidos por barreiras e proteções externas disponíveis; avaliar arremesso de Kunai/armamentos conforme a DEF relevante, não como dano inevitável.
- Ilusão Demoníaca: Paralisia dos Pregos exige sensorial e velocidade nível I para fugir, e é uma imobilização suplementar combinável com outro ataque. A regra de trapaça do primeiro turno impede lançá-la se o oponente não tiver escape adequado naquele primeiro movimento. Efeitos de controle em ataques comuns (como a Bola de Fogo de Sasuke) não tornam o ataque suplementar.

## [~] Patch 01/12/2026 — expansão de técnicas compatíveis de Naruto e Sasuke

- **Naruto — Rasengan da Raposa Demoníaca:** ATK base de 100.000 representado pelo ATK atual de Naruto (base + bônus do modo), CK 10.000 e requisito de Manto de Uma Cauda. A ficha permite até 3 caudas, mas o protótipo só tem o Manto de Uma Cauda; outras gradações continuam pendentes.
- **Naruto — Garra da Nove-Caudas:** ATK 200.000 mais ATK atual, CK 11.000, AG 15.000, requer chakra de Kurama e causa dano direto ao HP sem ignorar escudos externos. Mutilação/perda de membros não é simulada.
- **Sasuke — Estilo Fogo: Técnica da Grande Bola de Fogo:** ATK 50.000, CK 3.000, até 15 alvos (representados por clones/alvo principal no modelo atual), atordoa por 2 turnos ao atingir e tem 1 turno de cooldown. Disparo pelo Susanoo e combate com 15 adversários reais não são simulados.
- Continuar adicionando técnicas das fichas somente quando atributos, custos, requisitos e efeito puderem ser representados sem inventar regras. Não presumir suporte a múltiplos combatentes.
- Ataques em área/frontal/multilateral verdadeiros, defesa para três aliados além do usuário, teleportes/dimensões, sistema completo de armamentos e ataques de valor ilimitado ficam para uma etapa de arquitetura, pois o estado atual só mantém dois combatentes e não calcula posições/direções/equipes.

## Validação deste patch

- `node tests/engine-smoke.mjs`: passou (“Todos os testes rápidos do motor passaram.”).
- `node --check` em todos os módulos JavaScript modificados e `git diff --check`: passaram.
- Não foi criado commit, push nem novo ZIP nesta etapa; as alterações locais pré-existentes foram preservadas.

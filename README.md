Naruto: Duelo Shinobi — notas da refatoração
Como jogar
Publique a pasta inteira em hospedagem estática HTTPS (GitHub Pages ou Netlify) e abra o endereço no navegador. Abrir index.html direto (file://) pode não funcionar: o navegador bloqueia módulos ES6 nesse modo. Não precisa de Node.js nem de instalação; todos os caminhos são relativos.

Arquitetura
index.html — página e CSS; carrega js/main.js com type="module".
js/main.js — interface (render, botões) e ponto de entrada.
js/engine/rules.js — estado da luta (S), utilitários, requisitos (why), trapaça no 1º turno e vitória (chk).
js/engine/effects.js — modos, custos contínuos (upkeep) e passagem de rodada (tick).
js/engine/combat.js — ataques, escapes e reações do defensor.
js/engine/battle.js — início da luta, turnos e IA.
js/data/characters.js — registro central (CH). js/data/shared/ contém modos, estados e técnicas comuns; js/characters/ mantém um arquivo por personagem.

Para adicionar um personagem: crie js/characters/novo.js e inclua-o na lista de js/data/characters.js. Na seleção, as versões de Naruto e Sasuke estão organizadas em duas etapas: personagem-base e versão/fase.

Regras e recursos nesta atualização
As versões gerais já existentes permanecem separadas das versões piloto: Naruto — País das Ondas (ATK 4.500, DEF 4.000, HP 12.000, AG 5.500, CK 28.000; 12 clones) e Sasuke — Academia (ATK 4.000, DEF 3.500, HP 7.000, AG 5.500, CK 12.000; 8 clones). O HP piloto não é dobrado. As fichas gerais de Naruto/Sasuke/Shisui/Itachi e Minato não foram escaladas por esta alteração; Minato permanece com ATK 35.000, DEF 30.000, HP 700.000, AG 450.000 e CK 350.000 e sempre começa a luta.
Limites nas fichas gerais: Naruto 10, Sasuke 8, Shisui 2, Itachi 2 e Minato 2 Clones das Sombras. Apenas clones das sombras usam esses limites. Clones de água/corvos ainda não foram implementados; deverão ter regras próprias. Criação em lote custa 500 CK por clone.
Cooldown padrão dos ataques: rank S = 1 turno, SS = 2 e SSS = 3; o valor individual da ficha prevalece. Dōjutsu e modos não recebem o padrão.
Técnicas com múltiplos alvos usam clones para representar alvos/interceptações adicionais no protótipo 1v1; isso não substitui um futuro modo de equipes.
A interface permite consultar passivas dos dois combatentes e expandir detalhes das técnicas; o log de combate mostra informação descritiva ao usar uma técnica. As versões Naruto — País das Ondas e Sasuke — Academia são selecionadas em duas etapas, separadas das fichas gerais.
Modos já ativos ou inferiores ao modo atual não são oferecidos como reação. Susanoo e modos elegíveis do Naruto podem ser reações quando evitam dano ou derrota.
CPU x CPU tem controles de pausa e velocidade (1×, 2× e 4×); pausar conserva o tempo restante do passo, e mudar velocidade também atualiza o timer em andamento.
Itachi recebeu uma primeira leva, não o inventário completo. Izanami foi incluído nesta versão; veja ITACHI-PENDENCIAS.md para as técnicas ainda pendentes.
Todos os personagens começam com Reação 1. O Sensorial Comum universal foi removido; reação não revela oponentes ocultos. Localizar alvos ocultos ainda exige sensorial próprio, dōjutsu ou outro método da ficha. Sensoriamento Auditivo de Itachi continua disponível conforme seus requisitos. Regras comuns incluem empunhar Kunai (100 AG), Taijutsu físico (1.000 AG), arremesso de Kunai (5.000 de dano direto no HP, 100 AG), bloqueio reativo de armamentos à distância com Kunai empunhada (500 AG) e Kawarimi (500 CK, até cinco usos por combate, contra ataques à distância).
Naruto e Minato têm Modo Sábio (+250.000 em cada atributo, Reação 5; Naruto dura 5 turnos e Minato 3) e Sensor Sábio separado (1.000 CK, nível 5). O sensor só pode ser ativado enquanto o modo estiver ativo e desliga junto com ele. Ambos os modos têm recarga de 2 turnos.
Clones das sombras absorvem um ataque cada e interceptam Genjutsu. Genjutsu: Sharingan comum está disponível a Itachi, Sasuke e Shisui; Sharingan: Genjutsu (Shisui) é exclusivo de Shisui.
A interface mostra níveis de velocidade/reação e gasto contínuo de CK/HP/AG por rodada dos modos ativos e do Susanoo.
Naruto — País das Ondas tem Improviso Puro (ataques surpresa exigem +1 nível de Reação para escapes/defesas reativas) e Teimosia Inquebrável (+20% aos atributos-base se lutar com aliado cuja soma de atributos-base seja menor). Teimosia está registrada, mas não dispara no modo 1v1, que não tem aliados.
A expansão parcial do piloto inclui Kai genérico (contra Genjutsu até Rank A, custo igual ao CK gasto), Jutsu Sexy para distração, Ataque Inesperado (3 usos; o defensor precisa de Reação 2 para usar os escapes previstos; 800 AG mais os custos do golpe escolhido; pode consumir clone executor) e Mega Rugido (ATK atual +10.000, 5.000 CK, curto alcance, cooldown 1, Manto de Zero Caudas; bloqueia projéteis de armamentos como reação). O catálogo completo das fases e os efeitos de movimentação/névoa do Manto ainda não estão implementados; consulte PILOTO-PENDENCIAS.md.
A IA agora desconta risco de escape e custo na avaliação de ataques, valoriza efeitos de controle/vulnerabilidade e combina distração com Ataque Inesperado quando a sequência é útil. A IA Difícil não ativa um sensor automaticamente no primeiro turno.

Limitações conhecidas
Punho Adamantino e Selo Amaldiçoado não podem ser desativados manualmente; só caem por falta de recursos. Punho Adamantino não tem o cooldown de 2 turnos ao desativar.
A versão publicada antes como artifact é mais antiga e não tem Itachi, Kai nem Previsão de Movimento.
Velocidade não informada na ficha usa nível 1; técnicas de defesa instantânea podem usar instant: true, mas nenhuma foi marcada automaticamente.
O protótipo modela algumas condições de visão, alcance, sensores e ocultação, mas não tem controle geral de posições/voo/dimensões nem combate de equipes. A regra de curto alcance de Izanami reconhece posições aéreas, gigantes, subterrâneas, domos e água como fora de alcance; isso não constitui um sistema geral de distância. Izanami está implementado: a partir do 6º turno pessoal de Itachi (interpretação de “após o 5º”), coloca o alvo humano em loop sem dano, com escape escalonado por d8 e liberação automática no limite 8; clones interceptam e Susanoo Corpo Completo pode defender, mas Kai não dissipa. O primeiro uso consome o olho esquerdo, remove Tsukuyomi, invalida Susanoo e bloqueia todas as demais técnicas Mangekyō; apenas o segundo Izanami continua possível pelo olho restante. O segundo uso consome o direito e cega Itachi. O Espelho de Yata anula ataques frontais, mas não reflete o golpe contra o atacante.
O protótipo não possui sistema de compra/desbloqueio de técnicas; constar no catálogo do personagem significa estar disponível. Em Sonho Negro, “Tsukuyomi liberado” é implícito porque a técnica consta no catálogo de Itachi; não é necessário usá-la antes.
Amaterasu: Camada Dupla exige Susanoo Corpo Completo com Armadura, mas a ficha declara ATK ilimitado e combo em dupla; no protótipo usa teto de 1.000.000, sem simular a perseguição das chamas, incineração ou segundo combatente. É aproximação provisória, não balanceamento final.
A interface foi testada no Chromium em 1344×756, 975×450, 1000×450, 844×390 landscape e 390×844 portrait. Os dois combatentes ficaram visíveis, não houve rolagem vertical em landscape, imagens quebradas nem erros JavaScript. Em portrait aparece a dica para girar o dispositivo e os painéis continuam acessíveis por rolagem.

Testes
node tests/battle-screen-smoke.mjs passou: valida os 18 IDs, caminhos locais, HUD, categorias, prévia, clones, estados, log e turno perdido por Izanami. O teste de interação no Chromium iniciou uma luta, mostrou reações reais, permitiu selecionar e confirmar Rasengan e verificou o recolhimento do log; não registrou erros JavaScript.

node tests/engine-smoke.mjs continua falhando no caso `itachi-crianca`: o teste exige a técnica comum `shadowClone`, ausente nessa ficha. Esse problema não foi alterado nesta atualização visual; nenhum arquivo de `js/engine/` foi modificado.

node tests/simulate-battles.mjs executou 22.950 partidas, com 4 incompletas/timeouts. Quatro combinações excederam o limite de 10 empates em 50 partidas: Naruto Uzumaki × Minato — Canônico (28), Naruto Uzumaki × Minato — Guerra (35), Naruto Uzumaki × Minato — Full (38) e Minato — Canônico × Minato — Full (35), todas na dificuldade Difícil. A IA não foi alterada; os resultados completos estão em [SIMULACOES-RESULTADOS.md](SIMULACOES-RESULTADOS.md). Essa matriz é um novo ponto de comparação e não permite medir uma variação estatística contra o teste antigo.


## Tela de combate e assets visuais

A tela cinematográfica está em `js/battle-screen.js` e `css/battle-screen.css`. Os assets ficam centralizados em `js/data/battle-assets.js`; caminhos relativos mantêm compatibilidade com publicação em subpastas do GitHub Pages. Retratos e sprites ausentes usam placeholders locais, sem depender de URLs externas. Consulte [GUIA-ASSETS-COMBATE.md](GUIA-ASSETS-COMBATE.md) para a tabela completa dos 18 personagens, caminhos esperados, dimensões recomendadas, associação no código e limitações de cenários/invocações.

A alteração é visual e de integração com a interface. Não muda regras, cálculos, custos, atributos/tiers, passivas/efeitos, turnos, IA, disponibilidade de técnicas ou condições de vitória/derrota; a tela lê o estado produzido pelo motor.

### Arquivos da atualização

**Modificados:** `index.html` (carrega a folha da batalha), `js/main.js` (integra o renderizador e preserva os callbacks/reação), `js/data/portraits.js` (usa o mapa central), `README.md` (documentação, testes e Pages) e `SIMULACOES-RESULTADOS.md` (matriz atual de 22.950 partidas).

**Criados:** `js/battle-screen.js` (renderizador), `css/battle-screen.css` (layout responsivo), `js/data/battle-assets.js` (mapa de assets), `imagens/cenarios/arena-padrao.svg` e `imagens/sprites/placeholder-shinobi.svg` (reservas locais), `GUIA-ASSETS-COMBATE.md` (tabela e instruções) e `tests/battle-screen-smoke.mjs` (teste visual/estrutural). Nenhum arquivo em `js/engine/` foi alterado.

### Publicar no GitHub Pages

1. Revise e integre a branch de trabalho na branch que deseja publicar. A pasta publicada deve conter `index.html`, `css/`, `js/` e `imagens/` na raiz.
2. No GitHub, abra **Settings → Pages** e em **Build and deployment** selecione **Deploy from a branch**.
3. Escolha a branch publicada (normalmente `main`) e a pasta **/(root)**; salve e aguarde a URL do GitHub Pages.
4. Abra essa URL em desktop e celular. O projeto é estático, não requer build. Use caminhos relativos para que imagens e módulos funcionem também em repositórios servidos em subpastas.

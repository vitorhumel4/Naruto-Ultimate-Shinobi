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

## [x] Reação e sistema sensorial

- Todos começam com reação 0.
- O Sensorial comum é universal, custa 1.000 CK, é uma ativação normal (nunca uma reação), concede +1 reação e permanece ativo indefinidamente até ser desativado ou a luta terminar.
- Sensoriais superiores concedem somente seus próprios níveis de reação; capacidades sensoriais não se somam entre si.
- Sensoriamento Auditivo Instintivo do Itachi concede reação nível 1; usa o nível máximo e não soma com outros sensoriais.
- Para escapar de ataque com velocidade/reação exigida, o defensor precisa ter reação suficiente. Sem percepção/localização do ataque ou do inimigo oculto, não pode reagir. Sensoriais previnem ocultação seguida de surpresa, salvo exceções explícitas da ficha; Camaleão de Nagato exige pelo menos Sensor do Modo Sábio.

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


**Versões**

- **Jōnin:** Relâmpago Amarelo e Reflexos de Campo (+1 de reação contra ataque acima da DEF dele).
- **Hokage:** Relâmpago, Herói de Konoha, Peso do Manto (+20% de ATK com Kunai empunhada) e Legado (-20% de CK em selamentos).
- **Guerra (Edo Tensei):** Relâmpago, Herói de Konoha e Corpo Reanimado / Fôlego Inesgotável, igual ao do Itachi.
- **Canônico** (é a versão `minato`): Relâmpago, Herói de Konoha e Determinação do Quarto Hokage. Com menos de 20% de HP, as técnicas dele exigem +1 de velocidade para serem escapadas.
- **Full:** Relâmpago e Herói de Konoha.

**Decisões minhas, para você conferir**

- O Herói de Konoha fica sem efeito no 1v1, porque não há aliados. O Legado também, porque o jogo ainda não tem selamentos.
- O HP do Edo Tensei é 54.400, que é 80% do HP do Hokage, seguindo sua regra de atributos 20% mais fracos.
- O Canônico não tem Força Sobre-Humana, porque a sua lista de cânone não a inclui.
- Assumi que a "Mão de Chakra" é o Braços de Chakra Ofensivo que já existia, e o "Modo Eremita" é o Modo Sábio.
- O Minato tinha outras técnicas fora das suas listas (taijutsu, itens, elementais). Mantive todas em todas as versões. Posso limpar se quiser.
- O Modo Sábio dá +250.000 de atributos, valor da escala antiga, o que desequilibra os atributos novos. Os danos dos Rasengan (50.000 e 200.000) também estão na escala antiga.

**Retratos:** suba na pasta `imagens/` os arquivos `minato-jonnin.png`, `minato-hokage.png`, `minato-guerra.png` e `minato-full.png`. O Canônico usa `minato.png`.

**Técnicas pendentes (60)**

**Implementado nesta etapa:** Técnica Sensorial (rank A, custo de 1.000 CK, detecção de chakra e reação nível 2, sem soma com Dōjutsu).

**Implementado nesta etapa:** Técnica do Clone da Sombra de Shuriken (rank A, ATK 150.000, custo de 5.000 AG e 5.000 CK, até 25 alvos, recarga de 1 turno; voo já ativo é escape específico e defesas unilaterais do motor são aceitas); Super Luz do Pé (rank A, ATK 80.000 mais ATK atual, custo de 2.000 AG, curta distância e escape Velocidade 1).

**Implementado parcialmente nesta etapa:** Sensoriamento Terrestre (rank A, 2.000 CK por pulsação; detecta alvos no solo/subsolo, não detecta alvos voando e exige que Minato toque o solo; não aumenta Reação). A detecção de armadilhas ainda não existe no duelo. Para o Clone da Sombra de Shuriken, Shinra/repulsão e lutas contra múltiplos combatentes não estão simulados; para a Super Luz do Pé, o lançamento do alvo ao ar não é simulado.

**Implementado parcialmente nesta etapa:** Preparação de Terreno (custo fixo de 1.000 AG; escolha de 1 até as kunai restantes, máximo 6) e Hiraishin defensivo (5.000 CK por fuga, sem teste de Reação, mas exige perceber o ataque; máximo combinado de 6 usos). Cada fuga devolve uma kunai ao bolso. No duelo 1v1, ataques individuais deixam as kunai no campo; apenas técnicas marcadas explicitamente como capazes de afetar todo o campo as removem. O teleporte ofensivo e as demais variantes continuam pendentes.

**Regras adicionais do PDF `ComofuncionaMinato.pdf` analisadas nesta etapa (10 técnicas):**

- **Implementado — Corte do Raijin Voador:** Rank SS, ATK da Kunai (5.000) + ATK de Minato; custa 5.000 AG e 7.000 CK, consome 1 Kunai Hiraishin, é ilimitado, de alvo único e tem recarga de 2 turnos. Evasiva e Kawarimi são oferecidas a quem tem Reação 5. Sem defesa corporal ativa no impacto, aplica hit kill, inclusive contra Edo Tensei por ser ilimitado. Se Susanoo, Cúpula de Rocha ou outra defesa corporal estiver ativa ao impacto, o hit kill é cancelado e o golpe causa apenas o dano normal; a defesa externa pode ser destruída pelo golpe, mas não é ignorada retroativamente.
- **Implementada parcialmente — Espada Relâmpago Instantânea:** Rank B, exige Kunai empunhada, curto alcance, ATK atual de Minato + 5.000, custo 500 AG/1.000 CK. Evasiva, Kawarimi e defesas reativas podem responder. Quando o ataque acerta e ainda há Kunai Hiraishin no bolso, consome uma e marca o alvo automaticamente; um defensor com Sensorial nível 2 e Reação 2 pode perceber a tentativa e evitar o ataque antes da marca. Sem Kunai Hiraishin no bolso, continua sendo um golpe comum e não marca.
- **Implementado — Selo do Deus Voador do Trovão (uso isolado):** Rank S, custo 100 AG/1.000 CK, ação curta que marca o oponente vivo, sem dano; pode ser evitada por Evasiva e a marca dura até o fim da luta. A contagem máxima de 10 alvos por usuário é registrada, embora no 1×1 só exista um adversário. A aplicação combinada genérica com outros ataques curtos/velozes e a remoção por troca/dissolução de pele não são simuladas; a marca automática da Espada é a combinação específica implementada.
- **Implementado — Deus Voador do Trovão: Segundo Passo:** Rank S, custa 100 AG/5.000 CK e consome 1 Kunai Hiraishin. A defesa só é oferecida com Reação 4 **e** Velocidade 4. Se o alvo não escapar, Minato é aproximado logicamente à posição dele e deve selecionar um ataque disponível para concluir o movimento no mesmo turno; os custos, escapes e dano desse ataque seguem suas regras normais. O movimento não cria coordenadas físicas.
- **Implementado parcialmente — Técnica geral do Deus Voador do Trovão:** custo de 5.000 CK, exige o oponente marcado e não causa dano; move Minato logicamente para a posição do alvo e habilita ataques de curto alcance mesmo se antes estivesse distante. Por enquanto, é uma ativação não ofensiva e não consome o ataque principal, então pode ser seguida de ataque no mesmo turno; o PDF não esclarece a economia de ação, e esta é uma suposição do protótipo. O motor 1×1 não modela coordenadas, passageiros, transporte de aliados nem as restrições completas de movimento/escape descritas no PDF.
- **Implementado parcialmente — Trovão Guiado:** defesa reativa Rank SSS, 25.000 CK; pode responder a golpes individuais frontais, não a Genjutsu/ataques de campo inteiro nem a golpes explicitamente não frontais. Em 1×1 o golpe é anulado contra Minato, sem DEF, pois não existe terceiro alvo para receber o redirecionamento. Disponível em Hokage, Guerra, Canônico e Full; não em Jōnin.

**Continuam pendentes/incompatíveis com o motor 1×1 atual:**

- **Formação do Trovão Voador, Hiraishin Mawashi: Posicionamento e Rotação Mútua:** continuam pendentes. O duelo não possui fluxo para redirecionar com segurança um golpe que já está em andamento nem para representar, no mesmo instante, a posição/identidade de Minato, clone e alvo como participantes distintos. A autorização para ampliar o motor foi considerada, mas essas técnicas não foram simuladas com dano ou efeitos inventados.
- **Hiraishin: Técnica da Rotação Instantânea:** permanece indisponível no duelo solo pela própria regra do PDF; exige um aliado com ataque quase pronto e não autoriza substituí-lo por clone.

**Regra anterior preservada:** o Hiraishin defensivo continua custando 5.000 CK por fuga, exige perceber o ataque, não testa Reação e tem limite combinado de 6 usos. As marcas não removem kunais que já estejam preparadas no campo; a Espada Relâmpago, especificamente, consome uma Kunai Hiraishin do bolso ao acertar.

- **Jōnin (11):** Corte do Raijin Voador, Espada Relâmpago Instantânea, Raijin Voador (técnica básica; teleporte ofensivo ainda pendente), Raijin Voador: Nível 2, Raijin Voador: Trovão Guiado, Selamento do Contrato, Formação do Trovão Voador, Rotação Mútua Instantânea do Raijin Voador, Invocação: Sapos, Kunai do Raijin Voador e Sino. O Deslocamento Instantâneo existente é Shunshin; não é Hiraishin.
- **Hokage (13):**
  - Corte de Ar Celestial Tipo Zero, Espaço-Tempo: Rajada Rasengan e Rajada Rasengan;
  - Formação dos Quatro Sóis Vermelhos, Fórmula do Selo de Oito Trigramas e Selo de Quatro Símbolos;
  - Movimento de Pinça, Técnica de Apagar Memória e Transferência de Chakra;
  - Flash Furacão do Espaço-Tempo, Super Flash Espiral, Super Rasengan Gigante e o Pedestal de Cerimônia.
- **Guerra (18):**
  - Auréola da Ventania do Estilo Calor, Barragem de Bijuu, Bomba Bijuu e Transferência de Bijuu;
  - Invocação: Técnica da Casa Caiu, Invocação: Shinigami, Selo do Ceifeiro da Morte e Trindade;
  - Milhares de Mãos de Hokage Verdadeiras, Liberação do Selo de Teletransporte de Quatro Cantos e Deslocamento Instantâneo Dourado;
  - Mestre e Aluno: Rasengan, Rasengan da Raposa Demoníaca, Rasengan do Pai com Filho, Rasengan Final Supremo e Verdadeiro: Rasengan Final Supremo;
  - Modo de Chakra do Nove-Caudas e Sensoriamento Negativo.
- **Full (18, seção RPG):** Casa Secreta de Minato, Combo da Besta com Cauda, Modo de Chakra da Besta com Cauda, Corte do Deus Voador do Trovão, Jin Jinchuuriki do Kyuubi, Balanço Destrutivo, Clones das Sombras: Distração, Clones das Sombras: Movimentação, Estilo Raio: Overdrive, Estilo Vento: Revólver de Sapo, Formação do Mecanismo de Oito Trigramas, Influência de Chakra da Besta com Cauda, Infusão de Energia Natural, Kata do Sapo: Impulso, Olhar Sábio, Selo de Quatro Símbolos (Ashina), Super Rasengan Supergigante e Transformação em Bijuu.

faltam algumas técnicas que envolvam a transformação de bijuu e outras técnicas 

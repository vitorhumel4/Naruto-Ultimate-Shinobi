# Pendências — Naruto País das Ondas × Sasuke Academia

## Conteúdo já cadastrado

- As duas versões são fichas separadas e podem ser escolhidas na interface em duas etapas: personagem-base e, em seguida, versão/fase.
- Naruto — País das Ondas: ATK 4.500, DEF 4.000, HP 12.000, AG 5.500, CK 28.000; limite de 12 Clones das Sombras; Manto de Zero Caudas com os bônus, custo, manutenção e duração aprovados.
- Sasuke — Academia: ATK 4.000, DEF 3.500, HP 7.000, AG 5.500, CK 12.000; limite de 8 Clones das Sombras; passivas Orgulho do Prodígio e Irmão do Gênio; Grande Bola de Fogo. Combo do Leão e Rajada de Leões não estão nesta fase.
- As versões do piloto não tiveram seus HPs dobrados.
- Passivas confirmadas: **Improviso Puro** exige +1 nível de Reação para escapes/defesas reativas contra ataques surpresa de Naruto; **Teimosia Inquebrável** aumenta em 20% os atributos-base quando há um aliado com soma de atributos-base inferior à de Naruto.

## Regras gerais incluídas neste patch

- Reação inicial 1 para todos; sem Sensorial Comum universal e sem identificação automática de alvos ocultos por Reação.
- Correção geral da trapaça de primeiro turno para técnicas de controle, validando os escapes disponíveis naquele momento.
- `elements` explícitos e comparação das naturezas/ imunidades em ataques e defesas conforme as regras aprovadas.
- Auditoria de defesas corporais e externas; checagens de testes cobrem Grande Bola de Fogo, Paralisia dos Pregos, Kunai e escapes aplicáveis.

## Técnicas/regras do piloto

1. **Kai genérico — cadastrado:** disponível como reação contra Genjutsu até Rank A; cancela pagando exatamente o CK usado pelo oponente. Proteção de aliados ainda não pode ser exercida no protótipo 1v1.
2. **Ataque Inesperado — cadastrado:** usa Jutsu Sexy como distração, tem limite de 3 usos e exige que o defensor tenha Reação 2 para acessar os escapes de evasão/Kawarimi; a Reação 2 é limiar de escape, não restrição para o atacante iniciar o golpe. O jogador escolhe um golpe elegível, que conserva custo/dano e recarga próprios, somados aos 800 AG do Ataque Inesperado; pode usar um clone como executor, consumindo 1 clone. Só o usuário/agente e um alvo existem no motor atual.
3. **Mega Rugido — cadastrado:** ATK atual +10.000, 5.000 CK, curto alcance, cooldown de 1 turno e requisito de Manto de Zero Caudas. Como reação, bloqueia projéteis de armamentos; defesa contra outros ataques mantém as opções já existentes.
4. **Movimentação da Besta com Cauda e cancelamento de névoa:** o piloto registra o benefício do Manto, mas não há técnica de movimentação ou sistema de névoa implementado para ativar/resolver esses efeitos.
5. **Loadout completo por fase:** a lista resumida consultada no Drive inclui várias outras técnicas de Naruto País das Ondas ainda fora desta ficha piloto, por exemplo Mil Anos de Dor, Transformação, Capa da Invisibilidade, Correr em Obstáculos, Entrada Dinâmica, Formação Uzumaki, Rajada Uzumaki, Intenção Assassina e Shuriken das Sombras. O catálogo completo deve ser transcrito e confirmado antes de tratar o loadout como final.
6. **Teimosia Inquebrantável no 1v1:** seu gatilho requer um aliado. Como o protótipo não tem equipes/aliados, a passiva está descrita, mas não dispara e o bônus não é aplicado.

Os itens remanescentes estão explicitamente pendentes para evitar que o texto do Manto prometa efeitos que o motor ainda não executa e para não apresentar o catálogo atual como loadout completo. A lista não altera decisões já aprovadas nem cria números novos.


## Resultado dos testes da etapa atual

- Smoke tests do motor: aprovados.
- Matriz seedada: 3.150 partidas, 50 por confronto/dificuldade, 0 timeouts e nenhum confronto acima de 10 empates.
- Piloto Naruto País das Ondas × Sasuke Academia na Difícil: Naruto venceu 43, Sasuke 0, houve 7 empates (14%). Não houve mudança de atributos nem dos valores de dano/custo para obter esse resultado.
- A leitura de Reação 2 no Ataque Inesperado foi corrigida para significar o mínimo que o defensor precisa ter para usar escapes; o ataque permanece disponível contra defensores com reação inferior, sem evasão correspondente.

## Atualização de validação — 04/12/2026

- Corrigida uma duplicação de `mantoZero` no catálogo de Naruto País das Ondas; nenhuma propriedade do Manto foi alterada. A suíte também verifica IDs únicos em todos os loadouts.
- Foi aprovada e implementada regra de desempate por esgotamento mútuo: ao fim de rodada, se ambos não possuem ataque válido por falta de AG/CK, decide HP% restante, depois CK%, depois AG%; igualdade completa segue empate. Isso é distinto de empate no limite de rodadas.
- Smoke tests: aprovados. Matriz: 3.150 partidas (50 por confronto/dificuldade), sem timeouts nem pares acima de 10 empates. No piloto Naruto País das Ondas × Sasuke Academia, Difícil: 50–0–0 sob a nova regra de desempate, conforme `SIMULACOES-RESULTADOS.md`. A documentação histórica acima pode conter resultados de execuções anteriores e não representa esta validação mais recente.

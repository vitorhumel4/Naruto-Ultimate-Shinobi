# Simulações CPU x CPU — IA estratégica e piloto

- Semente base: 20261202; 50 partidas por confronto e dificuldade.
- A matriz falha se qualquer confronto/dificuldade exceder 20% de empates (11 ou mais em 50 partidas), ou houver partidas incompletas/timeouts.
- Se ambos os combatentes ficam sem ataque válido por falta de AG/CK, desempata por HP% restante, depois CK% e AG%; igualdade nos três mantém empate. Empate por limite de rodadas é separado e continua sendo empate.
- Geradas com PRNG xorshift32 e timers virtuais; cinco partidas de cada confronto rodam com cada personagem no slot inicial, reduzindo viés de posição. Os mesmos argumentos reproduzem a matriz nesta versão do motor.
- Personagens e versões incluídos: Naruto Uzumaki, Sasuke Uchiha, Naruto — País das Ondas, Sasuke — Academia, Shisui Uchiha, Itachi Uchiha, Minato Namikaze.
- Não foram alterados atributos para perseguir resultados. O estado anterior não tinha uma matriz seedável equivalente, então este documento é o novo ponto de comparação, não um delta estatístico com baseline idêntico.
- Partidas incompletas/timeout: 1.

| Confronto | Fácil | Médio | Difícil |
|---|---:|---:|---:|
| Naruto Uzumaki × Sasuke Uchiha | 49–1–0 (50 jogos) | 26–24–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto Uzumaki × Naruto — País das Ondas | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Naruto Uzumaki × Sasuke — Academia | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Naruto Uzumaki × Shisui Uchiha | 50–0–0 (50 jogos) | 35–15–0 (50 jogos) | 1–49–0 (50 jogos) |
| Naruto Uzumaki × Itachi Uchiha | 49–1–0 (50 jogos) | 34–16–0 (50 jogos) | 1–49–0 (50 jogos) |
| Naruto Uzumaki × Minato Namikaze | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 5–3–42 (50 jogos) |
| Sasuke Uchiha × Naruto — País das Ondas | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Sasuke Uchiha × Sasuke — Academia | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Sasuke Uchiha × Shisui Uchiha | 45–5–0 (50 jogos) | 37–13–0 (50 jogos) | 39–11–0 (50 jogos) |
| Sasuke Uchiha × Itachi Uchiha | 46–4–0 (50 jogos) | 27–23–0 (50 jogos) | 50–0–0 (50 jogos) |
| Sasuke Uchiha × Minato Namikaze | 50–0–0 (50 jogos) | 44–6–0 (50 jogos) | 50–0–0 (50 jogos) |
| Naruto — País das Ondas × Sasuke — Academia | 16–34–0 (50 jogos) | 37–13–0 (50 jogos) | 50–0–0 (50 jogos) |
| Naruto — País das Ondas × Shisui Uchiha | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto — País das Ondas × Itachi Uchiha | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto — País das Ondas × Minato Namikaze | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Shisui Uchiha | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Itachi Uchiha | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Minato Namikaze | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Shisui Uchiha × Itachi Uchiha | 20–30–0 (50 jogos) | 26–24–0 (50 jogos) | 20–30–0 (50 jogos) |
| Shisui Uchiha × Minato Namikaze | 49–1–0 (50 jogos) | 43–7–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi Uchiha × Minato Namikaze | 46–4–0 (50 jogos) | 46–4–0 (50 jogos) | 47–3–0 (50 jogos) |

Resultados listados como vitórias do personagem à esquerda – vitórias do personagem à direita – empates. Versão de regras e seed acima identificam esta execução.

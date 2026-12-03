# Simulações CPU x CPU — patch piloto/reação/sensoriamento

- Semente base: 20261202; 10 partidas por confronto e dificuldade.
- Geradas com PRNG xorshift32 e timers virtuais; cinco partidas de cada confronto rodam com cada personagem no slot inicial, reduzindo viés de posição. Os mesmos argumentos reproduzem a matriz nesta versão do motor.
- Personagens e versões incluídos: Naruto Uzumaki, Sasuke Uchiha, Naruto — País das Ondas, Sasuke — Academia, Shisui Uchiha, Itachi Uchiha, Minato Namikaze.
- Não foram alterados atributos para perseguir resultados. O estado anterior não tinha uma matriz seedável equivalente, então este documento é o novo ponto de comparação, não um delta estatístico com baseline idêntico.
- Partidas incompletas/timeout: 0.

| Confronto | Fácil | Médio | Difícil |
|---|---:|---:|---:|
| Naruto Uzumaki × Sasuke Uchiha | 9–1–0 (10 jogos) | 10–0–0 (10 jogos) | 10–0–0 (10 jogos) |
| Naruto Uzumaki × Naruto — País das Ondas | 10–0–0 (10 jogos) | 10–0–0 (10 jogos) | 10–0–0 (10 jogos) |
| Naruto Uzumaki × Sasuke — Academia | 10–0–0 (10 jogos) | 10–0–0 (10 jogos) | 10–0–0 (10 jogos) |
| Naruto Uzumaki × Shisui Uchiha | 10–0–0 (10 jogos) | 10–0–0 (10 jogos) | 10–0–0 (10 jogos) |
| Naruto Uzumaki × Itachi Uchiha | 10–0–0 (10 jogos) | 8–2–0 (10 jogos) | 5–5–0 (10 jogos) |
| Naruto Uzumaki × Minato Namikaze | 10–0–0 (10 jogos) | 7–2–1 (10 jogos) | 10–0–0 (10 jogos) |
| Sasuke Uchiha × Naruto — País das Ondas | 10–0–0 (10 jogos) | 9–1–0 (10 jogos) | 10–0–0 (10 jogos) |
| Sasuke Uchiha × Sasuke — Academia | 10–0–0 (10 jogos) | 10–0–0 (10 jogos) | 10–0–0 (10 jogos) |
| Sasuke Uchiha × Shisui Uchiha | 9–1–0 (10 jogos) | 8–2–0 (10 jogos) | 0–0–10 (10 jogos) |
| Sasuke Uchiha × Itachi Uchiha | 10–0–0 (10 jogos) | 9–1–0 (10 jogos) | 0–0–10 (10 jogos) |
| Sasuke Uchiha × Minato Namikaze | 10–0–0 (10 jogos) | 5–5–0 (10 jogos) | 10–0–0 (10 jogos) |
| Naruto — País das Ondas × Sasuke — Academia | 2–8–0 (10 jogos) | 4–5–1 (10 jogos) | 0–1–9 (10 jogos) |
| Naruto — País das Ondas × Shisui Uchiha | 0–10–0 (10 jogos) | 0–10–0 (10 jogos) | 0–10–0 (10 jogos) |
| Naruto — País das Ondas × Itachi Uchiha | 0–10–0 (10 jogos) | 0–10–0 (10 jogos) | 0–10–0 (10 jogos) |
| Naruto — País das Ondas × Minato Namikaze | 0–10–0 (10 jogos) | 0–10–0 (10 jogos) | 0–10–0 (10 jogos) |
| Sasuke — Academia × Shisui Uchiha | 0–10–0 (10 jogos) | 0–10–0 (10 jogos) | 0–10–0 (10 jogos) |
| Sasuke — Academia × Itachi Uchiha | 0–10–0 (10 jogos) | 0–10–0 (10 jogos) | 0–10–0 (10 jogos) |
| Sasuke — Academia × Minato Namikaze | 0–10–0 (10 jogos) | 0–10–0 (10 jogos) | 0–10–0 (10 jogos) |
| Shisui Uchiha × Itachi Uchiha | 4–6–0 (10 jogos) | 6–4–0 (10 jogos) | 0–0–10 (10 jogos) |
| Shisui Uchiha × Minato Namikaze | 10–0–0 (10 jogos) | 4–6–0 (10 jogos) | 10–0–0 (10 jogos) |
| Itachi Uchiha × Minato Namikaze | 9–1–0 (10 jogos) | 5–5–0 (10 jogos) | 5–0–5 (10 jogos) |

Resultados listados como vitórias do personagem à esquerda – vitórias do personagem à direita – empates. Versão de regras e seed acima identificam esta execução.

# Simulações CPU x CPU — IA estratégica e piloto

- Semente base: 20261202; 50 partidas por confronto e dificuldade.
- A matriz falha se qualquer confronto/dificuldade exceder 20% de empates (11 ou mais em 50 partidas), ou houver partidas incompletas/timeouts.
- Se ambos os combatentes ficam sem ataque válido por falta de AG/CK, desempata por HP% restante, depois CK% e AG%; igualdade nos três mantém empate. Empate por limite de rodadas é separado e continua sendo empate.
- Geradas com PRNG xorshift32 e timers virtuais; cinco partidas de cada confronto rodam com cada personagem no slot inicial, reduzindo viés de posição. Os mesmos argumentos reproduzem a matriz nesta versão do motor.
- Personagens e versões incluídos: Naruto Uzumaki, Sasuke Uchiha, Naruto — País das Ondas, Sasuke — Academia, Shisui Uchiha, Itachi — Canônico, Itachi — Criança, Itachi — Anbu, Itachi — Massacre Uchiha, Itachi — Akatsuki, Itachi — Akatsuki (doente), Itachi — Guerra (Edo Tensei), Itachi — Full, Minato — Canônico, Minato — Jōnin, Minato — Hokage (antes da Kurama), Minato — Guerra (Edo Tensei), Minato — Full.
- Não foram alterados atributos para perseguir resultados. O estado anterior não tinha uma matriz seedável equivalente, então este documento é o novo ponto de comparação, não um delta estatístico com baseline idêntico.
- Partidas incompletas/timeout: 4.

| Confronto | Fácil | Médio | Difícil |
|---|---:|---:|---:|
| Naruto Uzumaki × Sasuke Uchiha | 49–1–0 (50 jogos) | 26–24–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto Uzumaki × Naruto — País das Ondas | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Naruto Uzumaki × Sasuke — Academia | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Naruto Uzumaki × Shisui Uchiha | 50–0–0 (50 jogos) | 35–15–0 (50 jogos) | 1–49–0 (50 jogos) |
| Naruto Uzumaki × Itachi — Canônico | 50–0–0 (50 jogos) | 34–16–0 (50 jogos) | 2–48–0 (50 jogos) |
| Naruto Uzumaki × Itachi — Criança | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Naruto Uzumaki × Itachi — Anbu | 50–0–0 (50 jogos) | 49–1–0 (50 jogos) | 4–46–0 (50 jogos) |
| Naruto Uzumaki × Itachi — Massacre Uchiha | 50–0–0 (50 jogos) | 38–12–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto Uzumaki × Itachi — Akatsuki | 50–0–0 (50 jogos) | 32–18–0 (50 jogos) | 1–49–0 (50 jogos) |
| Naruto Uzumaki × Itachi — Akatsuki (doente) | 50–0–0 (50 jogos) | 38–12–0 (50 jogos) | 1–49–0 (50 jogos) |
| Naruto Uzumaki × Itachi — Guerra (Edo Tensei) | 39–11–0 (50 jogos) | 11–39–0 (50 jogos) | 1–49–0 (50 jogos) |
| Naruto Uzumaki × Itachi — Full | 50–0–0 (50 jogos) | 37–13–0 (50 jogos) | 1–49–0 (50 jogos) |
| Naruto Uzumaki × Minato — Canônico | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 22–0–28 (50 jogos) |
| Naruto Uzumaki × Minato — Jōnin | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Naruto Uzumaki × Minato — Hokage (antes da Kurama) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Naruto Uzumaki × Minato — Guerra (Edo Tensei) | 48–2–0 (50 jogos) | 31–19–0 (50 jogos) | 14–1–35 (50 jogos) |
| Naruto Uzumaki × Minato — Full | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 9–3–38 (50 jogos) |
| Sasuke Uchiha × Naruto — País das Ondas | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Sasuke Uchiha × Sasuke — Academia | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Sasuke Uchiha × Shisui Uchiha | 45–5–0 (50 jogos) | 37–13–0 (50 jogos) | 39–11–0 (50 jogos) |
| Sasuke Uchiha × Itachi — Canônico | 50–0–0 (50 jogos) | 40–10–0 (50 jogos) | 50–0–0 (50 jogos) |
| Sasuke Uchiha × Itachi — Criança | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Sasuke Uchiha × Itachi — Anbu | 50–0–0 (50 jogos) | 49–1–0 (50 jogos) | 50–0–0 (50 jogos) |
| Sasuke Uchiha × Itachi — Massacre Uchiha | 50–0–0 (50 jogos) | 38–12–0 (50 jogos) | 50–0–0 (50 jogos) |
| Sasuke Uchiha × Itachi — Akatsuki | 50–0–0 (50 jogos) | 43–7–0 (50 jogos) | 50–0–0 (50 jogos) |
| Sasuke Uchiha × Itachi — Akatsuki (doente) | 50–0–0 (50 jogos) | 37–13–0 (50 jogos) | 50–0–0 (50 jogos) |
| Sasuke Uchiha × Itachi — Guerra (Edo Tensei) | 9–41–0 (50 jogos) | 2–48–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke Uchiha × Itachi — Full | 50–0–0 (50 jogos) | 43–7–0 (50 jogos) | 50–0–0 (50 jogos) |
| Sasuke Uchiha × Minato — Canônico | 50–0–0 (50 jogos) | 48–2–0 (50 jogos) | 50–0–0 (50 jogos) |
| Sasuke Uchiha × Minato — Jōnin | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Sasuke Uchiha × Minato — Hokage (antes da Kurama) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Sasuke Uchiha × Minato — Guerra (Edo Tensei) | 38–12–0 (50 jogos) | 9–41–0 (50 jogos) | 48–2–0 (50 jogos) |
| Sasuke Uchiha × Minato — Full | 50–0–0 (50 jogos) | 47–3–0 (50 jogos) | 50–0–0 (50 jogos) |
| Naruto — País das Ondas × Sasuke — Academia | 16–34–0 (50 jogos) | 37–13–0 (50 jogos) | 50–0–0 (50 jogos) |
| Naruto — País das Ondas × Shisui Uchiha | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto — País das Ondas × Itachi — Canônico | 1–49–0 (50 jogos) | 6–44–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto — País das Ondas × Itachi — Criança | 15–35–0 (50 jogos) | 33–17–0 (50 jogos) | 50–0–0 (50 jogos) |
| Naruto — País das Ondas × Itachi — Anbu | 3–47–0 (50 jogos) | 12–38–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto — País das Ondas × Itachi — Massacre Uchiha | 2–48–0 (50 jogos) | 3–47–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto — País das Ondas × Itachi — Akatsuki | 1–49–0 (50 jogos) | 2–48–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto — País das Ondas × Itachi — Akatsuki (doente) | 3–47–0 (50 jogos) | 1–49–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto — País das Ondas × Itachi — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto — País das Ondas × Itachi — Full | 0–50–0 (50 jogos) | 1–49–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto — País das Ondas × Minato — Canônico | 7–43–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto — País das Ondas × Minato — Jōnin | 9–41–0 (50 jogos) | 21–29–0 (50 jogos) | 1–49–0 (50 jogos) |
| Naruto — País das Ondas × Minato — Hokage (antes da Kurama) | 13–37–0 (50 jogos) | 4–46–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto — País das Ondas × Minato — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Naruto — País das Ondas × Minato — Full | 2–48–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Shisui Uchiha | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Itachi — Canônico | 6–44–0 (50 jogos) | 7–43–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Itachi — Criança | 15–35–0 (50 jogos) | 23–27–0 (50 jogos) | 44–6–0 (50 jogos) |
| Sasuke — Academia × Itachi — Anbu | 15–35–0 (50 jogos) | 9–41–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Itachi — Massacre Uchiha | 8–42–0 (50 jogos) | 12–38–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Itachi — Akatsuki | 6–44–0 (50 jogos) | 4–46–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Itachi — Akatsuki (doente) | 7–43–0 (50 jogos) | 4–46–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Itachi — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Itachi — Full | 4–46–0 (50 jogos) | 3–47–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Minato — Canônico | 9–41–0 (50 jogos) | 5–45–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Minato — Jōnin | 18–32–0 (50 jogos) | 13–37–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Minato — Hokage (antes da Kurama) | 8–42–0 (50 jogos) | 3–47–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Minato — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Sasuke — Academia × Minato — Full | 11–39–0 (50 jogos) | 2–48–0 (50 jogos) | 0–50–0 (50 jogos) |
| Shisui Uchiha × Itachi — Canônico | 50–0–0 (50 jogos) | 40–10–0 (50 jogos) | 49–1–0 (50 jogos) |
| Shisui Uchiha × Itachi — Criança | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Shisui Uchiha × Itachi — Anbu | 50–0–0 (50 jogos) | 46–4–0 (50 jogos) | 25–25–0 (50 jogos) |
| Shisui Uchiha × Itachi — Massacre Uchiha | 50–0–0 (50 jogos) | 40–10–0 (50 jogos) | 17–33–0 (50 jogos) |
| Shisui Uchiha × Itachi — Akatsuki | 49–1–0 (50 jogos) | 34–16–0 (50 jogos) | 10–40–0 (50 jogos) |
| Shisui Uchiha × Itachi — Akatsuki (doente) | 48–2–0 (50 jogos) | 31–19–0 (50 jogos) | 50–0–0 (50 jogos) |
| Shisui Uchiha × Itachi — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Shisui Uchiha × Itachi — Full | 48–2–0 (50 jogos) | 30–20–0 (50 jogos) | 50–0–0 (50 jogos) |
| Shisui Uchiha × Minato — Canônico | 50–0–0 (50 jogos) | 48–2–0 (50 jogos) | 50–0–0 (50 jogos) |
| Shisui Uchiha × Minato — Jōnin | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Shisui Uchiha × Minato — Hokage (antes da Kurama) | 50–0–0 (50 jogos) | 49–1–0 (50 jogos) | 50–0–0 (50 jogos) |
| Shisui Uchiha × Minato — Guerra (Edo Tensei) | 20–30–0 (50 jogos) | 0–50–0 (50 jogos) | 10–38–2 (50 jogos) |
| Shisui Uchiha × Minato — Full | 50–0–0 (50 jogos) | 46–4–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Canônico × Itachi — Criança | 40–10–0 (50 jogos) | 38–12–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Canônico × Itachi — Anbu | 37–13–0 (50 jogos) | 31–19–0 (50 jogos) | 36–14–0 (50 jogos) |
| Itachi — Canônico × Itachi — Massacre Uchiha | 27–23–0 (50 jogos) | 26–24–0 (50 jogos) | 5–45–0 (50 jogos) |
| Itachi — Canônico × Itachi — Akatsuki | 12–38–0 (50 jogos) | 18–32–0 (50 jogos) | 4–46–0 (50 jogos) |
| Itachi — Canônico × Itachi — Akatsuki (doente) | 33–17–0 (50 jogos) | 25–25–0 (50 jogos) | 48–2–0 (50 jogos) |
| Itachi — Canônico × Itachi — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Canônico × Itachi — Full | 13–37–0 (50 jogos) | 20–30–0 (50 jogos) | 4–46–0 (50 jogos) |
| Itachi — Canônico × Minato — Canônico | 29–21–0 (50 jogos) | 35–15–0 (50 jogos) | 24–26–0 (50 jogos) |
| Itachi — Canônico × Minato — Jōnin | 47–3–0 (50 jogos) | 44–6–0 (50 jogos) | 32–18–0 (50 jogos) |
| Itachi — Canônico × Minato — Hokage (antes da Kurama) | 47–3–0 (50 jogos) | 37–13–0 (50 jogos) | 37–13–0 (50 jogos) |
| Itachi — Canônico × Minato — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Canônico × Minato — Full | 39–11–0 (50 jogos) | 29–21–0 (50 jogos) | 40–10–0 (50 jogos) |
| Itachi — Criança × Itachi — Anbu | 14–36–0 (50 jogos) | 8–42–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Criança × Itachi — Massacre Uchiha | 9–41–0 (50 jogos) | 7–43–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Criança × Itachi — Akatsuki | 13–37–0 (50 jogos) | 12–38–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Criança × Itachi — Akatsuki (doente) | 9–41–0 (50 jogos) | 8–42–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Criança × Itachi — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Criança × Itachi — Full | 3–47–0 (50 jogos) | 2–48–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Criança × Minato — Canônico | 3–47–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Criança × Minato — Jōnin | 21–29–0 (50 jogos) | 16–34–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Criança × Minato — Hokage (antes da Kurama) | 8–42–0 (50 jogos) | 1–49–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Criança × Minato — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Criança × Minato — Full | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Anbu × Itachi — Massacre Uchiha | 11–39–0 (50 jogos) | 19–31–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Anbu × Itachi — Akatsuki | 12–38–0 (50 jogos) | 23–27–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Anbu × Itachi — Akatsuki (doente) | 7–43–0 (50 jogos) | 18–32–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Anbu × Itachi — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Anbu × Itachi — Full | 13–37–0 (50 jogos) | 17–33–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Anbu × Minato — Canônico | 26–24–0 (50 jogos) | 6–44–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Anbu × Minato — Jōnin | 46–4–0 (50 jogos) | 33–17–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Anbu × Minato — Hokage (antes da Kurama) | 41–9–0 (50 jogos) | 18–32–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Anbu × Minato — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Anbu × Minato — Full | 28–22–0 (50 jogos) | 12–38–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Massacre Uchiha × Itachi — Akatsuki | 19–31–0 (50 jogos) | 16–34–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Massacre Uchiha × Itachi — Akatsuki (doente) | 31–19–0 (50 jogos) | 32–18–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Massacre Uchiha × Itachi — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Massacre Uchiha × Itachi — Full | 16–34–0 (50 jogos) | 17–33–0 (50 jogos) | 1–49–0 (50 jogos) |
| Itachi — Massacre Uchiha × Minato — Canônico | 32–18–0 (50 jogos) | 28–22–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Massacre Uchiha × Minato — Jōnin | 48–2–0 (50 jogos) | 38–12–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Massacre Uchiha × Minato — Hokage (antes da Kurama) | 39–11–0 (50 jogos) | 41–9–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Massacre Uchiha × Minato — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Massacre Uchiha × Minato — Full | 36–14–0 (50 jogos) | 33–17–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Akatsuki × Itachi — Akatsuki (doente) | 33–17–0 (50 jogos) | 26–24–0 (50 jogos) | 45–5–0 (50 jogos) |
| Itachi — Akatsuki × Itachi — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Akatsuki × Itachi — Full | 17–33–0 (50 jogos) | 17–33–0 (50 jogos) | 1–49–0 (50 jogos) |
| Itachi — Akatsuki × Minato — Canônico | 37–13–0 (50 jogos) | 22–28–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Akatsuki × Minato — Jōnin | 47–3–0 (50 jogos) | 34–16–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Akatsuki × Minato — Hokage (antes da Kurama) | 46–4–0 (50 jogos) | 39–11–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Akatsuki × Minato — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Akatsuki × Minato — Full | 44–6–0 (50 jogos) | 34–16–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Akatsuki (doente) × Itachi — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Akatsuki (doente) × Itachi — Full | 13–37–0 (50 jogos) | 19–31–0 (50 jogos) | 2–48–0 (50 jogos) |
| Itachi — Akatsuki (doente) × Minato — Canônico | 33–17–0 (50 jogos) | 27–23–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Akatsuki (doente) × Minato — Jōnin | 43–7–0 (50 jogos) | 39–11–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Akatsuki (doente) × Minato — Hokage (antes da Kurama) | 47–3–0 (50 jogos) | 33–17–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Akatsuki (doente) × Minato — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 1–49–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Akatsuki (doente) × Minato — Full | 35–15–0 (50 jogos) | 35–15–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Guerra (Edo Tensei) × Itachi — Full | 50–0–0 (50 jogos) | 47–3–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Guerra (Edo Tensei) × Minato — Canônico | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 28–22–0 (50 jogos) |
| Itachi — Guerra (Edo Tensei) × Minato — Jōnin | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Guerra (Edo Tensei) × Minato — Hokage (antes da Kurama) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Guerra (Edo Tensei) × Minato — Guerra (Edo Tensei) | 39–10–1 (50 jogos) | 31–19–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Guerra (Edo Tensei) × Minato — Full | 50–0–0 (50 jogos) | 50–0–0 (50 jogos) | 32–18–0 (50 jogos) |
| Itachi — Full × Minato — Canônico | 48–2–0 (50 jogos) | 38–12–0 (50 jogos) | 14–36–0 (50 jogos) |
| Itachi — Full × Minato — Jōnin | 50–0–0 (50 jogos) | 48–2–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Full × Minato — Hokage (antes da Kurama) | 50–0–0 (50 jogos) | 48–2–0 (50 jogos) | 50–0–0 (50 jogos) |
| Itachi — Full × Minato — Guerra (Edo Tensei) | 6–44–0 (50 jogos) | 6–44–0 (50 jogos) | 0–50–0 (50 jogos) |
| Itachi — Full × Minato — Full | 48–2–0 (50 jogos) | 34–16–0 (50 jogos) | 9–41–0 (50 jogos) |
| Minato — Canônico × Minato — Jōnin | 50–0–0 (50 jogos) | 48–2–0 (50 jogos) | 50–0–0 (50 jogos) |
| Minato — Canônico × Minato — Hokage (antes da Kurama) | 29–21–0 (50 jogos) | 40–10–0 (50 jogos) | 50–0–0 (50 jogos) |
| Minato — Canônico × Minato — Guerra (Edo Tensei) | 3–43–4 (50 jogos) | 7–43–0 (50 jogos) | 0–50–0 (50 jogos) |
| Minato — Canônico × Minato — Full | 23–26–1 (50 jogos) | 37–13–0 (50 jogos) | 4–11–35 (50 jogos) |
| Minato — Jōnin × Minato — Hokage (antes da Kurama) | 2–48–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Minato — Jōnin × Minato — Guerra (Edo Tensei) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Minato — Jōnin × Minato — Full | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Minato — Hokage (antes da Kurama) × Minato — Guerra (Edo Tensei) | 0–48–2 (50 jogos) | 0–50–0 (50 jogos) | 0–50–0 (50 jogos) |
| Minato — Hokage (antes da Kurama) × Minato — Full | 20–30–0 (50 jogos) | 15–35–0 (50 jogos) | 0–50–0 (50 jogos) |
| Minato — Guerra (Edo Tensei) × Minato — Full | 42–4–4 (50 jogos) | 50–0–0 (50 jogos) | 49–0–1 (50 jogos) |

Resultados listados como vitórias do personagem à esquerda – vitórias do personagem à direita – empates. Versão de regras e seed acima identificam esta execução.

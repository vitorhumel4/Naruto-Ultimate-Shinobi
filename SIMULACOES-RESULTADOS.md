# Simulações CPU × CPU — níveis de IA

- Semente base: 20261213; 50 partidas por confronto e dificuldade.
- A matriz principal inclui Fácil, Médio, Difícil, Muito difícil e Adaptativo; partidas alternam os personagens entre os slots nos níveis fixos.
- No modo Adaptativo, P1 é o jogador simulado em Médio e P2 é a CPU adaptativa; cada confronto começa em Médio, e a progressão é preservada entre suas 50 partidas.
- Benchmark adicional pareado: P1 simulado em Médio contra P2 em Difícil e Muito difícil, com sementes, personagens e slots idênticos entre os níveis.
- O smoke falha se algum confronto exceder 20% de empates, se houver partida incompleta ou se Muito difícil não superar Difícil no benchmark contra Médio.
- PRNG xorshift32 e timers virtuais. Os mesmos argumentos reproduzem os sorteios e callbacks do motor nesta versão.
- Personagens e versões incluídos: Naruto Uzumaki, Sasuke Uchiha, Naruto — País das Ondas, Sasuke — Academia, Shisui Uchiha, Itachi — Canônico, Itachi — Criança, Itachi — Anbu, Itachi — Massacre Uchiha, Itachi — Akatsuki, Itachi — Akatsuki (doente), Itachi — Guerra (Edo Tensei), Itachi — Full, Minato — Canônico, Minato — Jōnin, Minato — Hokage (antes da Kurama), Minato — Guerra (Edo Tensei), Minato — Full.
- A IA não altera atributos, passivas, custos ou regras de combate; este relatório é uma nova linha de base, não uma comparação com matriz anterior executada sob código idêntico.
- Partidas incompletas/timeouts na matriz e benchmark: 0.

| Confronto | Fácil | Médio | Difícil | Muito difícil | Adaptativo |
|---|---:|---:|---:|---:|---:|
| Naruto Uzumaki × Sasuke Uchiha | 9–41–0 (50) | 5–45–0 (50) | 1–49–0 (50) | 0–50–0 (50) | 14–36–0 (50); início Fácil:33, Médio:10, Difícil:7 |
| Naruto Uzumaki × Naruto — País das Ondas | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 45–0–5 (50); início Médio:1, Difícil:1, Muito difícil:48 |
| Naruto Uzumaki × Sasuke — Academia | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50); início Médio:1, Difícil:1, Muito difícil:48 |
| Naruto Uzumaki × Shisui Uchiha | 48–2–0 (50) | 42–8–0 (50) | 32–18–0 (50) | 15–35–0 (50) | 46–4–0 (50); início Fácil:3, Médio:33, Difícil:8, Muito difícil:6 |
| Naruto Uzumaki × Itachi — Canônico | 41–9–0 (50) | 24–26–0 (50) | 11–39–0 (50) | 7–43–0 (50) | 38–12–0 (50); início Fácil:12, Médio:27, Difícil:11 |
| Naruto Uzumaki × Itachi — Criança | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50); início Médio:1, Difícil:1, Muito difícil:48 |
| Naruto Uzumaki × Itachi — Anbu | 45–5–0 (50) | 33–17–0 (50) | 22–28–0 (50) | 8–42–0 (50) | 43–7–0 (50); início Fácil:7, Médio:20, Difícil:16, Muito difícil:7 |
| Naruto Uzumaki × Itachi — Massacre Uchiha | 40–10–0 (50) | 29–21–0 (50) | 8–42–0 (50) | 3–47–0 (50) | 35–15–0 (50); início Fácil:15, Médio:28, Difícil:7 |
| Naruto Uzumaki × Itachi — Akatsuki | 35–15–0 (50) | 29–21–0 (50) | 28–22–0 (50) | 23–27–0 (50) | 34–16–0 (50); início Fácil:19, Médio:23, Difícil:8 |
| Naruto Uzumaki × Itachi — Akatsuki (doente) | 41–9–0 (50) | 20–30–0 (50) | 4–46–0 (50) | 3–47–0 (50) | 37–13–0 (50); início Fácil:14, Médio:28, Difícil:7, Muito difícil:1 |
| Naruto Uzumaki × Itachi — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:48, Médio:2 |
| Naruto Uzumaki × Itachi — Full | 30–20–0 (50) | 8–42–0 (50) | 19–31–0 (50) | 20–30–0 (50) | 19–31–0 (50); início Fácil:21, Médio:19, Difícil:6, Muito difícil:4 |
| Naruto Uzumaki × Minato — Canônico | 45–5–0 (50) | 47–3–0 (50) | 49–1–0 (50) | 46–1–3 (50) | 39–11–0 (50); início Fácil:10, Médio:11, Difícil:8, Muito difícil:21 |
| Naruto Uzumaki × Minato — Jōnin | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 49–1–0 (50) | 50–0–0 (50); início Médio:1, Difícil:1, Muito difícil:48 |
| Naruto Uzumaki × Minato — Hokage (antes da Kurama) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 46–4–0 (50) | 49–1–0 (50); início Médio:4, Difícil:13, Muito difícil:33 |
| Naruto Uzumaki × Minato — Guerra (Edo Tensei) | 25–25–0 (50) | 25–23–2 (50) | 23–22–5 (50) | 12–28–10 (50) | 14–33–3 (50); início Fácil:9, Médio:11, Difícil:17, Muito difícil:13 |
| Naruto Uzumaki × Minato — Full | 50–0–0 (50) | 50–0–0 (50) | 49–1–0 (50) | 45–2–3 (50) | 43–7–0 (50); início Fácil:3, Médio:22, Difícil:12, Muito difícil:13 |
| Sasuke Uchiha × Naruto — País das Ondas | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50); início Médio:1, Difícil:6, Muito difícil:43 |
| Sasuke Uchiha × Sasuke — Academia | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50); início Médio:11, Difícil:15, Muito difícil:24 |
| Sasuke Uchiha × Shisui Uchiha | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 39–11–0 (50) | 46–4–0 (50); início Fácil:3, Médio:9, Difícil:3, Muito difícil:35 |
| Sasuke Uchiha × Itachi — Canônico | 41–9–0 (50) | 38–12–0 (50) | 40–10–0 (50) | 47–3–0 (50) | 41–9–0 (50); início Fácil:9, Médio:20, Difícil:15, Muito difícil:6 |
| Sasuke Uchiha × Itachi — Criança | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50); início Médio:1, Difícil:3, Muito difícil:46 |
| Sasuke Uchiha × Itachi — Anbu | 49–1–0 (50) | 38–12–0 (50) | 43–7–0 (50) | 50–0–0 (50) | 47–3–0 (50); início Fácil:3, Médio:18, Difícil:19, Muito difícil:10 |
| Sasuke Uchiha × Itachi — Massacre Uchiha | 45–5–0 (50) | 33–17–0 (50) | 42–8–0 (50) | 49–1–0 (50) | 44–6–0 (50); início Fácil:6, Médio:19, Difícil:16, Muito difícil:9 |
| Sasuke Uchiha × Itachi — Akatsuki | 44–6–0 (50) | 38–12–0 (50) | 44–6–0 (50) | 44–6–0 (50) | 49–1–0 (50); início Médio:24, Difícil:16, Muito difícil:10 |
| Sasuke Uchiha × Itachi — Akatsuki (doente) | 49–1–0 (50) | 38–12–0 (50) | 40–10–0 (50) | 46–4–0 (50) | 40–10–0 (50); início Fácil:8, Médio:23, Difícil:15, Muito difícil:4 |
| Sasuke Uchiha × Itachi — Guerra (Edo Tensei) | 0–50–0 (50) | 1–49–0 (50) | 10–40–0 (50) | 22–28–0 (50) | 3–47–0 (50); início Fácil:39, Médio:3, Difícil:5, Muito difícil:3 |
| Sasuke Uchiha × Itachi — Full | 47–3–0 (50) | 37–13–0 (50) | 46–4–0 (50) | 46–4–0 (50) | 36–14–0 (50); início Fácil:12, Médio:15, Difícil:3, Muito difícil:20 |
| Sasuke Uchiha × Minato — Canônico | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50); início Médio:5, Difícil:2, Muito difícil:43 |
| Sasuke Uchiha × Minato — Jōnin | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50); início Médio:1, Difícil:1, Muito difícil:48 |
| Sasuke Uchiha × Minato — Hokage (antes da Kurama) | 50–0–0 (50) | 49–1–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50); início Médio:2, Muito difícil:48 |
| Sasuke Uchiha × Minato — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 35–15–0 (50) | 45–5–0 (50) | 0–50–0 (50); início Fácil:13, Médio:12, Difícil:25 |
| Sasuke Uchiha × Minato — Full | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 46–4–0 (50); início Fácil:2, Médio:9, Difícil:2, Muito difícil:37 |
| Naruto — País das Ondas × Sasuke — Academia | 12–38–0 (50) | 13–37–0 (50) | 29–20–1 (50) | 35–5–10 (50) | 33–17–0 (50); início Fácil:8, Médio:5, Difícil:8, Muito difícil:29 |
| Naruto — País das Ondas × Shisui Uchiha | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Naruto — País das Ondas × Itachi — Canônico | 0–50–0 (50) | 0–50–0 (50) | 2–48–0 (50) | 1–49–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Naruto — País das Ondas × Itachi — Criança | 1–49–0 (50) | 9–41–0 (50) | 26–23–1 (50) | 46–4–0 (50) | 4–46–0 (50); início Fácil:41, Médio:5, Difícil:4 |
| Naruto — País das Ondas × Itachi — Anbu | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 7–43–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Naruto — País das Ondas × Itachi — Massacre Uchiha | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 2–48–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Naruto — País das Ondas × Itachi — Akatsuki | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 2–48–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Naruto — País das Ondas × Itachi — Akatsuki (doente) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 2–48–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Naruto — País das Ondas × Itachi — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Naruto — País das Ondas × Itachi — Full | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Naruto — País das Ondas × Minato — Canônico | 0–50–0 (50) | 0–50–0 (50) | 1–49–0 (50) | 2–48–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Naruto — País das Ondas × Minato — Jōnin | 0–50–0 (50) | 0–50–0 (50) | 26–24–0 (50) | 12–38–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Naruto — País das Ondas × Minato — Hokage (antes da Kurama) | 0–50–0 (50) | 0–50–0 (50) | 12–38–0 (50) | 11–39–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Naruto — País das Ondas × Minato — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Naruto — País das Ondas × Minato — Full | 0–50–0 (50) | 0–50–0 (50) | 6–44–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Sasuke — Academia × Shisui Uchiha | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:33, Médio:8, Difícil:9 |
| Sasuke — Academia × Itachi — Canônico | 2–48–0 (50) | 3–47–0 (50) | 6–44–0 (50) | 2–48–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Sasuke — Academia × Itachi — Criança | 4–46–0 (50) | 13–37–0 (50) | 21–29–0 (50) | 31–19–0 (50) | 20–30–0 (50); início Fácil:24, Médio:21, Difícil:5 |
| Sasuke — Academia × Itachi — Anbu | 13–37–0 (50) | 8–42–0 (50) | 12–38–0 (50) | 6–44–0 (50) | 2–48–0 (50); início Fácil:47, Médio:3 |
| Sasuke — Academia × Itachi — Massacre Uchiha | 3–47–0 (50) | 12–38–0 (50) | 17–33–0 (50) | 5–45–0 (50) | 3–47–0 (50); início Fácil:46, Médio:4 |
| Sasuke — Academia × Itachi — Akatsuki | 5–45–0 (50) | 4–46–0 (50) | 7–43–0 (50) | 2–48–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Sasuke — Academia × Itachi — Akatsuki (doente) | 0–50–0 (50) | 7–43–0 (50) | 8–42–0 (50) | 1–49–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Sasuke — Academia × Itachi — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Sasuke — Academia × Itachi — Full | 1–49–0 (50) | 1–49–0 (50) | 5–45–0 (50) | 5–45–0 (50) | 0–50–0 (50); início Fácil:49, Médio:1 |
| Sasuke — Academia × Minato — Canônico | 11–39–0 (50) | 13–37–0 (50) | 10–40–0 (50) | 5–45–0 (50) | 14–36–0 (50); início Fácil:14, Médio:11, Difícil:12, Muito difícil:13 |
| Sasuke — Academia × Minato — Jōnin | 14–36–0 (50) | 14–36–0 (50) | 8–42–0 (50) | 4–46–0 (50) | 16–34–0 (50); início Fácil:29, Médio:15, Difícil:4, Muito difícil:2 |
| Sasuke — Academia × Minato — Hokage (antes da Kurama) | 16–34–0 (50) | 13–37–0 (50) | 10–40–0 (50) | 5–45–0 (50) | 11–39–0 (50); início Fácil:21, Médio:10, Difícil:9, Muito difícil:10 |
| Sasuke — Academia × Minato — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:21, Médio:15, Difícil:14 |
| Sasuke — Academia × Minato — Full | 1–49–0 (50) | 7–43–0 (50) | 8–42–0 (50) | 5–45–0 (50) | 14–36–0 (50); início Fácil:13, Médio:11, Difícil:12, Muito difícil:14 |
| Shisui Uchiha × Itachi — Canônico | 37–13–0 (50) | 27–23–0 (50) | 12–38–0 (50) | 39–11–0 (50) | 30–20–0 (50); início Fácil:19, Médio:21, Difícil:8, Muito difícil:2 |
| Shisui Uchiha × Itachi — Criança | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50); início Médio:1, Difícil:2, Muito difícil:47 |
| Shisui Uchiha × Itachi — Anbu | 44–6–0 (50) | 44–6–0 (50) | 25–25–0 (50) | 22–28–0 (50) | 41–9–0 (50); início Fácil:9, Médio:21, Difícil:14, Muito difícil:6 |
| Shisui Uchiha × Itachi — Massacre Uchiha | 41–9–0 (50) | 28–22–0 (50) | 12–38–0 (50) | 13–37–0 (50) | 34–16–0 (50); início Fácil:17, Médio:21, Difícil:9, Muito difícil:3 |
| Shisui Uchiha × Itachi — Akatsuki | 35–15–0 (50) | 31–19–0 (50) | 19–31–0 (50) | 24–26–0 (50) | 37–13–0 (50); início Fácil:12, Médio:25, Difícil:11, Muito difícil:2 |
| Shisui Uchiha × Itachi — Akatsuki (doente) | 37–13–0 (50) | 28–22–0 (50) | 19–31–0 (50) | 41–9–0 (50) | 39–11–0 (50); início Fácil:11, Médio:24, Difícil:12, Muito difícil:3 |
| Shisui Uchiha × Itachi — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 12–38–0 (50) | 0–50–0 (50); início Fácil:41, Médio:8, Difícil:1 |
| Shisui Uchiha × Itachi — Full | 37–13–0 (50) | 21–29–0 (50) | 9–41–0 (50) | 29–21–0 (50) | 27–23–0 (50); início Fácil:20, Médio:17, Difícil:9, Muito difícil:4 |
| Shisui Uchiha × Minato — Canônico | 50–0–0 (50) | 50–0–0 (50) | 43–7–0 (50) | 50–0–0 (50) | 49–1–0 (50); início Médio:1, Difícil:1, Muito difícil:48 |
| Shisui Uchiha × Minato — Jōnin | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50); início Médio:12, Difícil:17, Muito difícil:21 |
| Shisui Uchiha × Minato — Hokage (antes da Kurama) | 50–0–0 (50) | 46–4–0 (50) | 43–7–0 (50) | 50–0–0 (50) | 48–2–0 (50); início Médio:4, Difícil:5, Muito difícil:41 |
| Shisui Uchiha × Minato — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 14–36–0 (50) | 0–50–0 (50); início Fácil:7, Médio:14, Difícil:29 |
| Shisui Uchiha × Minato — Full | 50–0–0 (50) | 47–3–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 49–1–0 (50); início Médio:1, Difícil:2, Muito difícil:47 |
| Itachi — Canônico × Itachi — Criança | 49–1–0 (50) | 48–2–0 (50) | 24–26–0 (50) | 42–8–0 (50) | 49–1–0 (50); início Médio:1, Difícil:2, Muito difícil:47 |
| Itachi — Canônico × Itachi — Anbu | 48–2–0 (50) | 44–6–0 (50) | 30–20–0 (50) | 38–12–0 (50) | 28–22–0 (50); início Fácil:1, Médio:12, Difícil:21, Muito difícil:16 |
| Itachi — Canônico × Itachi — Massacre Uchiha | 41–9–0 (50) | 31–19–0 (50) | 31–19–0 (50) | 33–17–0 (50) | 28–22–0 (50); início Médio:9, Difícil:23, Muito difícil:18 |
| Itachi — Canônico × Itachi — Akatsuki | 8–42–0 (50) | 15–35–0 (50) | 20–30–0 (50) | 28–22–0 (50) | 4–46–0 (50); início Fácil:44, Médio:5, Difícil:1 |
| Itachi — Canônico × Itachi — Akatsuki (doente) | 36–14–0 (50) | 39–11–0 (50) | 29–21–0 (50) | 26–24–0 (50) | 25–25–0 (50); início Médio:12, Difícil:24, Muito difícil:14 |
| Itachi — Canônico × Itachi — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:42, Médio:5, Difícil:3 |
| Itachi — Canônico × Itachi — Full | 13–37–0 (50) | 12–38–0 (50) | 20–30–0 (50) | 5–45–0 (50) | 19–31–0 (50); início Fácil:22, Médio:15, Difícil:9, Muito difícil:4 |
| Itachi — Canônico × Minato — Canônico | 31–19–0 (50) | 30–20–0 (50) | 38–12–0 (50) | 47–3–0 (50) | 27–23–0 (50); início Fácil:1, Médio:7, Difícil:17, Muito difícil:25 |
| Itachi — Canônico × Minato — Jōnin | 32–18–0 (50) | 42–8–0 (50) | 34–16–0 (50) | 47–3–0 (50) | 35–15–0 (50); início Fácil:4, Médio:5, Difícil:13, Muito difícil:28 |
| Itachi — Canônico × Minato — Hokage (antes da Kurama) | 44–6–0 (50) | 43–7–0 (50) | 44–6–0 (50) | 50–0–0 (50) | 31–19–0 (50); início Fácil:3, Médio:10, Difícil:17, Muito difícil:20 |
| Itachi — Canônico × Minato — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:2, Médio:15, Difícil:33 |
| Itachi — Canônico × Minato — Full | 30–20–0 (50) | 37–13–0 (50) | 41–9–0 (50) | 48–2–0 (50) | 27–23–0 (50); início Fácil:1, Médio:9, Difícil:20, Muito difícil:20 |
| Itachi — Criança × Itachi — Anbu | 1–49–0 (50) | 4–46–0 (50) | 11–39–0 (50) | 13–37–0 (50) | 18–32–0 (50); início Fácil:26, Médio:17, Difícil:6, Muito difícil:1 |
| Itachi — Criança × Itachi — Massacre Uchiha | 5–45–0 (50) | 2–48–0 (50) | 20–30–0 (50) | 11–39–0 (50) | 6–44–0 (50); início Fácil:43, Médio:7 |
| Itachi — Criança × Itachi — Akatsuki | 5–45–0 (50) | 4–46–0 (50) | 15–35–0 (50) | 8–42–0 (50) | 20–30–0 (50); início Fácil:25, Médio:16, Difícil:6, Muito difícil:3 |
| Itachi — Criança × Itachi — Akatsuki (doente) | 1–49–0 (50) | 7–43–0 (50) | 17–33–0 (50) | 6–44–0 (50) | 6–44–0 (50); início Fácil:44, Médio:6 |
| Itachi — Criança × Itachi — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:46, Médio:4 |
| Itachi — Criança × Itachi — Full | 0–50–0 (50) | 0–50–0 (50) | 2–48–0 (50) | 0–50–0 (50) | 4–46–0 (50); início Fácil:42, Médio:4, Difícil:4 |
| Itachi — Criança × Minato — Canônico | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:39, Médio:10, Difícil:1 |
| Itachi — Criança × Minato — Jōnin | 20–30–0 (50) | 13–37–0 (50) | 18–32–0 (50) | 13–37–0 (50) | 20–30–0 (50); início Fácil:18, Médio:17, Difícil:11, Muito difícil:4 |
| Itachi — Criança × Minato — Hokage (antes da Kurama) | 1–49–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:39, Médio:10, Difícil:1 |
| Itachi — Criança × Minato — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:39, Médio:11 |
| Itachi — Criança × Minato — Full | 1–49–0 (50) | 0–50–0 (50) | 1–49–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:29, Médio:13, Difícil:8 |
| Itachi — Anbu × Itachi — Massacre Uchiha | 9–41–0 (50) | 10–40–0 (50) | 19–31–0 (50) | 23–27–0 (50) | 4–46–0 (50); início Fácil:45, Médio:5 |
| Itachi — Anbu × Itachi — Akatsuki | 2–48–0 (50) | 5–45–0 (50) | 14–36–0 (50) | 8–42–0 (50) | 6–44–0 (50); início Fácil:43, Médio:7 |
| Itachi — Anbu × Itachi — Akatsuki (doente) | 0–50–0 (50) | 3–47–0 (50) | 19–31–0 (50) | 11–39–0 (50) | 14–36–0 (50); início Fácil:29, Médio:14, Difícil:6, Muito difícil:1 |
| Itachi — Anbu × Itachi — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:37, Médio:9, Difícil:4 |
| Itachi — Anbu × Itachi — Full | 0–50–0 (50) | 6–44–0 (50) | 14–36–0 (50) | 16–34–0 (50) | 5–45–0 (50); início Fácil:43, Médio:6, Difícil:1 |
| Itachi — Anbu × Minato — Canônico | 10–40–0 (50) | 20–30–0 (50) | 21–29–0 (50) | 33–17–0 (50) | 15–35–0 (50); início Fácil:19, Médio:18, Difícil:10, Muito difícil:3 |
| Itachi — Anbu × Minato — Jōnin | 23–27–0 (50) | 26–24–0 (50) | 26–24–0 (50) | 31–19–0 (50) | 23–27–0 (50); início Fácil:10, Médio:19, Difícil:17, Muito difícil:4 |
| Itachi — Anbu × Minato — Hokage (antes da Kurama) | 13–37–0 (50) | 29–21–0 (50) | 30–20–0 (50) | 40–10–0 (50) | 16–34–0 (50); início Fácil:31, Médio:16, Difícil:3 |
| Itachi — Anbu × Minato — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:37, Médio:7, Difícil:6 |
| Itachi — Anbu × Minato — Full | 13–37–0 (50) | 14–36–0 (50) | 20–30–0 (50) | 36–14–0 (50) | 15–35–0 (50); início Fácil:15, Médio:15, Difícil:13, Muito difícil:7 |
| Itachi — Massacre Uchiha × Itachi — Akatsuki | 2–48–0 (50) | 5–45–0 (50) | 17–33–0 (50) | 18–32–0 (50) | 18–32–0 (50); início Fácil:28, Médio:19, Difícil:3 |
| Itachi — Massacre Uchiha × Itachi — Akatsuki (doente) | 42–8–0 (50) | 42–8–0 (50) | 34–16–0 (50) | 25–25–0 (50) | 25–25–0 (50); início Fácil:7, Médio:16, Difícil:17, Muito difícil:10 |
| Itachi — Massacre Uchiha × Itachi — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:38, Médio:8, Difícil:4 |
| Itachi — Massacre Uchiha × Itachi — Full | 6–44–0 (50) | 16–34–0 (50) | 23–27–0 (50) | 21–29–0 (50) | 5–45–0 (50); início Fácil:43, Médio:6, Difícil:1 |
| Itachi — Massacre Uchiha × Minato — Canônico | 29–21–0 (50) | 34–16–0 (50) | 35–15–0 (50) | 48–2–0 (50) | 22–28–0 (50); início Fácil:2, Médio:7, Difícil:15, Muito difícil:26 |
| Itachi — Massacre Uchiha × Minato — Jōnin | 38–12–0 (50) | 48–2–0 (50) | 41–9–0 (50) | 50–0–0 (50) | 37–13–0 (50); início Médio:4, Difícil:14, Muito difícil:32 |
| Itachi — Massacre Uchiha × Minato — Hokage (antes da Kurama) | 43–7–0 (50) | 42–8–0 (50) | 41–9–0 (50) | 50–0–0 (50) | 30–20–0 (50); início Médio:11, Difícil:21, Muito difícil:18 |
| Itachi — Massacre Uchiha × Minato — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:1, Médio:12, Difícil:37 |
| Itachi — Massacre Uchiha × Minato — Full | 33–17–0 (50) | 37–13–0 (50) | 30–20–0 (50) | 49–1–0 (50) | 26–24–0 (50); início Fácil:2, Médio:10, Difícil:17, Muito difícil:21 |
| Itachi — Akatsuki × Itachi — Akatsuki (doente) | 39–11–0 (50) | 37–13–0 (50) | 31–19–0 (50) | 20–30–0 (50) | 26–24–0 (50); início Fácil:6, Médio:20, Difícil:19, Muito difícil:5 |
| Itachi — Akatsuki × Itachi — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:45, Médio:5 |
| Itachi — Akatsuki × Itachi — Full | 18–32–0 (50) | 20–30–0 (50) | 18–32–0 (50) | 11–39–0 (50) | 16–34–0 (50); início Fácil:30, Médio:16, Difícil:4 |
| Itachi — Akatsuki × Minato — Canônico | 33–17–0 (50) | 35–15–0 (50) | 46–4–0 (50) | 47–3–0 (50) | 24–26–0 (50); início Médio:5, Difícil:19, Muito difícil:26 |
| Itachi — Akatsuki × Minato — Jōnin | 34–16–0 (50) | 31–19–0 (50) | 33–17–0 (50) | 43–7–0 (50) | 35–15–0 (50); início Médio:1, Difícil:17, Muito difícil:32 |
| Itachi — Akatsuki × Minato — Hokage (antes da Kurama) | 43–7–0 (50) | 45–5–0 (50) | 47–3–0 (50) | 50–0–0 (50) | 35–15–0 (50); início Médio:7, Difícil:15, Muito difícil:28 |
| Itachi — Akatsuki × Minato — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Médio:17, Difícil:33 |
| Itachi — Akatsuki × Minato — Full | 32–18–0 (50) | 31–19–0 (50) | 38–12–0 (50) | 50–0–0 (50) | 25–25–0 (50); início Fácil:3, Médio:12, Difícil:18, Muito difícil:17 |
| Itachi — Akatsuki (doente) × Itachi — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:37, Médio:8, Difícil:5 |
| Itachi — Akatsuki (doente) × Itachi — Full | 17–33–0 (50) | 20–30–0 (50) | 27–23–0 (50) | 11–39–0 (50) | 9–41–0 (50); início Fácil:41, Médio:9 |
| Itachi — Akatsuki (doente) × Minato — Canônico | 26–24–0 (50) | 33–17–0 (50) | 42–8–0 (50) | 48–2–0 (50) | 26–24–0 (50); início Fácil:2, Médio:10, Difícil:18, Muito difícil:20 |
| Itachi — Akatsuki (doente) × Minato — Jōnin | 33–17–0 (50) | 33–17–0 (50) | 37–13–0 (50) | 46–4–0 (50) | 28–22–0 (50); início Fácil:1, Médio:9, Difícil:21, Muito difícil:19 |
| Itachi — Akatsuki (doente) × Minato — Hokage (antes da Kurama) | 42–8–0 (50) | 43–7–0 (50) | 46–4–0 (50) | 50–0–0 (50) | 30–20–0 (50); início Fácil:2, Médio:10, Difícil:19, Muito difícil:19 |
| Itachi — Akatsuki (doente) × Minato — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Médio:14, Difícil:36 |
| Itachi — Akatsuki (doente) × Minato — Full | 32–18–0 (50) | 29–21–0 (50) | 41–9–0 (50) | 49–1–0 (50) | 26–24–0 (50); início Médio:10, Difícil:21, Muito difícil:19 |
| Itachi — Guerra (Edo Tensei) × Itachi — Full | 50–0–0 (50) | 50–0–0 (50) | 49–1–0 (50) | 50–0–0 (50) | 50–0–0 (50); início Médio:8, Difícil:19, Muito difícil:23 |
| Itachi — Guerra (Edo Tensei) × Minato — Canônico | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50); início Médio:1, Difícil:3, Muito difícil:46 |
| Itachi — Guerra (Edo Tensei) × Minato — Jōnin | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50); início Médio:5, Difícil:12, Muito difícil:33 |
| Itachi — Guerra (Edo Tensei) × Minato — Hokage (antes da Kurama) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50); início Médio:5, Difícil:12, Muito difícil:33 |
| Itachi — Guerra (Edo Tensei) × Minato — Guerra (Edo Tensei) | 48–2–0 (50) | 49–1–0 (50) | 33–17–0 (50) | 21–29–0 (50) | 38–12–0 (50); início Fácil:1, Médio:22, Difícil:20, Muito difícil:7 |
| Itachi — Guerra (Edo Tensei) × Minato — Full | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50); início Médio:3, Difícil:2, Muito difícil:45 |
| Itachi — Full × Minato — Canônico | 38–12–0 (50) | 44–6–0 (50) | 45–5–0 (50) | 50–0–0 (50) | 24–26–0 (50); início Fácil:5, Médio:9, Difícil:9, Muito difícil:27 |
| Itachi — Full × Minato — Jōnin | 49–1–0 (50) | 46–4–0 (50) | 47–3–0 (50) | 49–1–0 (50) | 42–8–0 (50); início Fácil:4, Médio:8, Difícil:8, Muito difícil:30 |
| Itachi — Full × Minato — Hokage (antes da Kurama) | 50–0–0 (50) | 47–3–0 (50) | 46–4–0 (50) | 49–1–0 (50) | 39–11–0 (50); início Fácil:2, Médio:6, Difícil:10, Muito difícil:32 |
| Itachi — Full × Minato — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 2–48–0 (50) | 2–48–0 (50) | 0–50–0 (50); início Fácil:2, Médio:15, Difícil:33 |
| Itachi — Full × Minato — Full | 41–9–0 (50) | 42–8–0 (50) | 48–2–0 (50) | 49–1–0 (50) | 34–16–0 (50); início Fácil:8, Médio:7, Difícil:15, Muito difícil:20 |
| Minato — Canônico × Minato — Jōnin | 48–2–0 (50) | 50–0–0 (50) | 49–1–0 (50) | 48–2–0 (50) | 49–1–0 (50); início Fácil:2, Médio:26, Difícil:19, Muito difícil:3 |
| Minato — Canônico × Minato — Hokage (antes da Kurama) | 27–23–0 (50) | 13–37–0 (50) | 12–38–0 (50) | 10–40–0 (50) | 12–38–0 (50); início Fácil:12, Médio:17, Difícil:13, Muito difícil:8 |
| Minato — Canônico × Minato — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 1–44–5 (50) | 0–50–0 (50); início Fácil:27, Médio:13, Difícil:10 |
| Minato — Canônico × Minato — Full | 29–21–0 (50) | 32–18–0 (50) | 19–31–0 (50) | 17–33–0 (50) | 21–29–0 (50); início Fácil:14, Médio:19, Difícil:12, Muito difícil:5 |
| Minato — Jōnin × Minato — Hokage (antes da Kurama) | 6–44–0 (50) | 8–42–0 (50) | 11–39–0 (50) | 7–43–0 (50) | 10–40–0 (50); início Fácil:23, Médio:14, Difícil:10, Muito difícil:3 |
| Minato — Jōnin × Minato — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:44, Médio:4, Difícil:2 |
| Minato — Jōnin × Minato — Full | 1–49–0 (50) | 0–50–0 (50) | 3–47–0 (50) | 7–43–0 (50) | 1–49–0 (50); início Fácil:31, Médio:11, Difícil:7, Muito difícil:1 |
| Minato — Hokage (antes da Kurama) × Minato — Guerra (Edo Tensei) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50) | 0–50–0 (50); início Fácil:44, Médio:6 |
| Minato — Hokage (antes da Kurama) × Minato — Full | 27–23–0 (50) | 38–12–0 (50) | 42–8–0 (50) | 31–18–1 (50) | 33–17–0 (50); início Fácil:10, Médio:15, Difícil:19, Muito difícil:6 |
| Minato — Guerra (Edo Tensei) × Minato — Full | 50–0–0 (50) | 50–0–0 (50) | 50–0–0 (50) | 46–1–3 (50) | 50–0–0 (50); início Médio:22, Difícil:16, Muito difícil:12 |

Resultados da matriz: vitórias do personagem à esquerda – vitórias do personagem à direita – empates. No modo Adaptativo, P1 à esquerda usa Médio e P2 à direita adapta; “início” indica o nível de P2 no começo de cada partida.

## Benchmark de habilidade contra Médio

| Nível do bot P2 | Vitórias | Derrotas | Empates | Aproveitamento em vitórias |
|---|---:|---:|---:|---:|
| Difícil | 4565 | 3081 | 4 | 59,7% |
| Muito difícil | 5194 | 2450 | 6 | 67,9% |

Muito difícil superou Difícil por 8,2 p.p. em vitórias do bot no benchmark pareado contra Médio.

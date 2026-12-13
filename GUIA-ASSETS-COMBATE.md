# Guia visual e assets de combate

As artes ficam registradas em `js/data/battle-assets.js`. Retratos alimentam a tela de seleção e o HUD; `sprite` alimenta a figura de corpo inteiro na arena. O jogo não procura arquivos automaticamente: depois de copiar uma imagem para `imagens/`, associe o caminho ao ID exato de `js/data/characters.js`.

## Assets já ligados

| ID da ficha | Retrato conectado | Sprite de arena conectado |
|---|---|---|
| `naruto` | `imagens/naruto-full.png` | `imagens/sprites/naruto-full-sprite.png` |
| `naruto-waves` | `imagens/naruto-waves.png` | `imagens/sprites/naruto-kid-sprites.png` |
| `sasuke` | `imagens/Sasuke.png` | `imagens/sprites/sasuke-full-sprite.png` |
| `sasuke-academy` | `imagens/sasuke-academia.png` | `imagens/sprites/sasuke-academia-sprite.png` |
| `shisui` | `imagens/shisui-full.png` | `imagens/sprites/shisui.png` |
| `itachi` | `imagens/itachi-full.png` | `imagens/sprites/itachi.png` — arte pixelada temporária |
| `itachi-crianca` | `imagens/itachi-crianca.png` | Pendente |
| `itachi-anbu` | `imagens/itachi-anbu.png` | Pendente |
| `itachi-massacre` | `imagens/itachi-massacre.png` | Pendente |
| `itachi-akatsuki` | `imagens/itachi-akatsuki.png` | Pendente |
| `itachi-akatsuki-doente` | `imagens/itachi-akatsuki-doente.png` | Pendente |
| `itachi-guerra` | `imagens/itachi-guerra.png` | Pendente |
| `itachi-full` | `imagens/itachi-full.png` | Pendente |
| `minato` | `imagens/minato.png` | Pendente |
| `minato-jonnin` | `imagens/minato-jonin.png` | Pendente |
| `minato-hokage` | `imagens/minato-hokage.png` | Pendente |
| `minato-guerra` | `imagens/minato-edo.png` | Pendente |
| `minato-full` | `imagens/Minato-full.png` | Pendente |

Os retratos de Itachi já diferenciam as versões na seleção e no HUD. As versões sem sprite ainda usam o placeholder de arena. O único sprite existente de Itachi (`imagens/sprites/itachi.png`) foi ativado temporariamente a pedido do usuário; seu estilo Minecraft/pixelado destoa das demais artes. Shisui também possui `imagens/sprites/shisui-sprite.png`, duplicado visualmente de `shisui.png`; o registro usa apenas o primeiro nome.

As imagens de Minato agora carregam usando os nomes e as maiúsculas/minúsculas que existem no repositório. A versão `minato-guerra` usa `minato-edo.png`. `minato-jonnin` é o ID histórico da ficha, embora o retrato use a grafia visual correta `minato-jonin.png`.

## O que falta fornecer

- **Itachi ANBU, Akatsuki e Guerra:** sprites de corpo inteiro próprios, no mesmo estilo das ilustrações de Naruto/Sasuke/Shisui. Caminhos sugeridos: `imagens/sprites/itachi-anbu.png`, `imagens/sprites/itachi-akatsuki.png` e `imagens/sprites/itachi-guerra.png`. Também faltam sprites para Criança, Massacre, Akatsuki doente e Full; os IDs e nomes esperados aparecem na tabela.
- **Minato:** cinco sprites de corpo inteiro, em `imagens/sprites/minato.png`, `imagens/sprites/minato-jonin.png`, `imagens/sprites/minato-hokage.png`, `imagens/sprites/minato-guerra.png` e `imagens/sprites/minato-full.png`.
- **Naruto Rikudō:** ainda não existe ficha/ID Rikudō entre as 18 versões de `CH`; por isso não há como associar uma arte a essa versão. A imagem `imagens/Naruto_Part_1_Kyubi.webp` mostra Naruto em forma Kyūbi da Parte I, não o modo Rikudō. Para adicionar Rikudō, primeiro cadastre a versão no elenco. Depois, use os caminhos sugeridos `imagens/naruto-rikudou.png` (retrato) e `imagens/sprites/naruto-rikudou.png` (corpo inteiro) e inclua o novo ID em `BATTLE_ASSETS.characters`.
- **Sprite de Itachi no estilo atual:** se quiser substituir a arte temporária, forneça um PNG transparente de corpo inteiro, preferencialmente em `imagens/sprites/itachi-anime.png`. Atualize então `sprite` para os IDs de Itachi que tenham uma pose compatível.

Os retratos de Minato Jōnin (`114×143 px`) e Hokage (`253×316 px`) são menores que o recomendado e podem perder definição em telas grandes. Retratos futuros devem ficar perto de `512×640 px`.

## Formato e enquadramento recomendados

- **Retratos:** PNG, WebP ou JPG, proporção aproximada 4:5 e resolução recomendada de `512×640 px`. Enquadre rosto e ombros com espaço ao redor; o jogo aplica corte/ajuste conforme o componente.
- **Sprites da arena:** PNG com transparência, corpo inteiro, aproximadamente `768×1024 px`. Deixe margem acima da cabeça e abaixo dos pés. Use ângulo, escala, iluminação e estilo visual coerentes entre as versões. O lado P2 é espelhado na arena para encarar P1.
- **Cenário:** o atual é provisório (`imagens/cenarios/arena-padrao.svg`). Uma arte de fundo futura pode ser `1920×1080 px`, 16:9, WebP ou JPG, sem detalhes centrais importantes atrás dos lutadores.

## Como adicionar uma imagem

1. Copie o arquivo para `imagens/` (retrato) ou `imagens/sprites/` (corpo inteiro). Use o nome exato da tabela e confira maiúsculas/minúsculas.
2. Abra `js/data/battle-assets.js` e altere a entrada do ID. Exemplo:

   ```js
   'itachi-anbu': {
     portrait: 'imagens/itachi-anbu.png',
     portraitFallback: 'imagens/itachi-full.png',
     sprite: 'imagens/sprites/itachi-anbu.png',
     spriteExpected: 'imagens/sprites/itachi-anbu.png',
   },
   ```

3. Confira a existência do caminho (`test -f imagens/sprites/itachi-anbu.png`) e execute `node tests/battle-screen-smoke.mjs`.
4. No GitHub Pages, mantenha caminhos relativos à raiz; não use caminhos iniciados por `/`.

## Animações e sons

As animações de entrada, ataque, impacto, esquiva, transformação, Genjutsu e Susanoo estão em `css/battle-screen.css`. A interface respeita `prefers-reduced-motion`. Os sons atuais são sintetizados no navegador em `js/ui/battle-audio.js`, sem arquivos externos, e podem ser desligados pelo controle **Som ligado/desligado** no rodapé da batalha.

Se quiser substituir os tons provisórios por áudio final, prepare efeitos curtos em `audio/` — `ataque.ogg`, `impacto.ogg`, `transformacao.ogg`, `genjutsu.ogg`, `susanoo.ogg`, `esquiva.ogg` e `defesa.ogg` — de preferência com duração entre 0,2 e 1,2 segundo. A troca do sintetizador para esses arquivos ainda precisará ser implementada em `js/ui/battle-audio.js`.

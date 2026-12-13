# Guia de assets da tela de combate

A tela usa arquivos locais e um registro central em `js/data/battle-assets.js`. Nenhum asset de combate depende de URL externa. Os caminhos atuais são relativos à raiz do projeto, então continuam funcionando quando o jogo é publicado em uma subpasta do GitHub Pages.

## O que já existe e o que falta

O projeto tem 13 retratos locais mapeados para personagens e versões. Cinco retratos de Minato ainda não existem. Todos os 18 personagens têm um caminho esperado de sprite, mas nenhum deles tem arte específica fornecida: o campo `sprite` permanece `null` e a batalha usa `imagens/sprites/placeholder-shinobi.svg`. Quando falta um retrato, a interface exibe um monograma ou tenta o `portraitFallback` cadastrado; não cria um elemento de imagem quebrado.

Na tabela, **EXISTE** significa que o arquivo está no projeto agora. **FALTA** indica um nome de destino a criar; o caminho em si é uma referência do registro, não uma imagem que já esteja disponível. Os `portraitFallback` são reservas visuais e não substituem a identidade correta quando o retrato específico existe.

## Retratos e sprites por personagem

| ID real (`CH`) | Personagem/versão | Retrato HUD | Sprite de corpo inteiro | Imagem a preparar |
|---|---|---|---|---|
| `naruto` | Naruto Uzumaki | `imagens/naruto-full.png` — EXISTE | `imagens/sprites/naruto.png` — FALTA | Naruto da versão geral |
| `naruto-waves` | Naruto — País das Ondas | `imagens/naruto-waves.png` — EXISTE; reserva `imagens/naruto-full.png` | `imagens/sprites/naruto-waves.png` — FALTA | Naruto do País das Ondas, com roupa dessa fase |
| `sasuke` | Sasuke Uchiha | `imagens/Sasuke.png` — EXISTE | `imagens/sprites/sasuke.png` — FALTA | Sasuke da versão geral |
| `sasuke-academy` | Sasuke — Academia | `imagens/sasuke-academia.png` — EXISTE; reserva `imagens/Sasuke.png` | `imagens/sprites/sasuke-academy.png` — FALTA | Sasuke da Academia |
| `shisui` | Shisui Uchiha | `imagens/shisui-full.png` — EXISTE | `imagens/sprites/shisui.png` — FALTA | Shisui da versão cadastrada |
| `itachi` | Itachi — Canônico | `imagens/itachi-full.png` — EXISTE | `imagens/sprites/itachi.png` — FALTA | Itachi da versão canônica |
| `itachi-crianca` | Itachi — Criança | `imagens/itachi-crianca.png` — EXISTE; reserva `imagens/itachi-full.png` | `imagens/sprites/itachi-crianca.png` — FALTA | Itachi criança |
| `itachi-anbu` | Itachi — Anbu | `imagens/itachi-anbu.png` — EXISTE; reserva `imagens/itachi-full.png` | `imagens/sprites/itachi-anbu.png` — FALTA | Itachi com uniforme ANBU |
| `itachi-massacre` | Itachi — Massacre Uchiha | `imagens/itachi-massacre.png` — EXISTE; reserva `imagens/itachi-full.png` | `imagens/sprites/itachi-massacre.png` — FALTA | Itachi na fase do massacre |
| `itachi-akatsuki` | Itachi — Akatsuki | `imagens/itachi-akatsuki.png` — EXISTE; reserva `imagens/itachi-full.png` | `imagens/sprites/itachi-akatsuki.png` — FALTA | Itachi com o manto da Akatsuki |
| `itachi-akatsuki-doente` | Itachi — Akatsuki (doente) | `imagens/itachi-akatsuki-doente.png` — EXISTE; reserva `imagens/itachi-akatsuki.png` | `imagens/sprites/itachi-akatsuki-doente.png` — FALTA | Itachi doente, com identidade visual dessa fase |
| `itachi-guerra` | Itachi — Guerra (Edo Tensei) | `imagens/itachi-guerra.png` — EXISTE; reserva `imagens/itachi-full.png` | `imagens/sprites/itachi-guerra.png` — FALTA | Itachi Edo Tensei |
| `itachi-full` | Itachi — Full | `imagens/itachi-full.png` — EXISTE | `imagens/sprites/itachi-full.png` — FALTA | Representação da ficha Full |
| `minato` | Minato — Canônico | `imagens/minato.png` — FALTA | `imagens/sprites/minato.png` — FALTA | Minato canônico |
| `minato-jonnin` | Minato — Jōnin | `imagens/minato-jonnin.png` — FALTA | `imagens/sprites/minato-jonnin.png` — FALTA | Minato Jōnin |
| `minato-hokage` | Minato — Hokage (antes da Kurama) | `imagens/minato-hokage.png` — FALTA | `imagens/sprites/minato-hokage.png` — FALTA | Minato Hokage antes da Kurama |
| `minato-guerra` | Minato — Guerra (Edo Tensei) | `imagens/minato-guerra.png` — FALTA | `imagens/sprites/minato-guerra.png` — FALTA | Minato Edo Tensei |
| `minato-full` | Minato — Full | `imagens/minato-full.png` — FALTA | `imagens/sprites/minato-full.png` — FALTA | Representação da ficha Full |

As referências acima acompanham os 18 IDs reais do catálogo `CH` em `js/data/characters.js`. Não use a mesma arte de Naruto ou Sasuke para preencher personagens diferentes.

## Outros assets da tela

| Elemento | Estado/caminho atual | O que preparar | Dimensão e formato recomendado |
|---|---|---|---|
| Arena provisória | `imagens/cenarios/arena-padrao.svg` — EXISTE; ilustração geométrica temporária | Uma arte horizontal para substituir ou uma nova imagem local | 1920×1080 (16:9), WebP; JPG também serve se não precisar de transparência. Mantenha a ação principal longe das bordas, onde ficam os combatentes e rótulos. |
| Cenários futuros | Ainda não há seleção/registro de arena | Vale do Fim, floresta, Vila da Folha, deserto e guerra são opções de arte, não arenas selecionáveis no motor atual | Use 16:9 e o mesmo enquadramento da arena padrão. Arquivos futuros podem ficar em `imagens/cenarios/`, mas precisam ser adicionados ao registro e a uma interface de escolha antes de serem selecionáveis. |
| Placeholder de lutador | `imagens/sprites/placeholder-shinobi.svg` — EXISTE | Nada para ativar: ele é usado enquanto os sprites específicos não são associados | SVG local atual; não substitui uma arte específica por personagem. |
| Ícones das categorias | Desenhados como SVG inline em `BATTLE_ASSETS.categoryIcons`, em `js/data/battle-assets.js` | Nenhum arquivo é necessário para os ícones atuais | Vetores escaláveis no código. Não há atualmente um catálogo de imagens para ícones de técnicas, estados ou efeitos. |
| Clones | Renderizam uma cópia da arte associada ao personagem e exibem o total real no HUD | O sprite individual do lutador basta para a representação atual | Os sprites visuais de clones são decorativos; a contagem e as regras continuam vindo do estado real do motor. A arena mostra no máximo três silhuetas, mesmo que o contador real seja maior. |
| Invocações e efeitos de técnicas | Não há sistema visual de invocações nem catálogo de efeitos registrados no motor | Nenhum arquivo colocado numa pasta será ativado automaticamente | Exigiria registro visual e integração adicional. A categoria “Invocações” fica vazia quando a ficha não contém uma técnica cadastrada nela. |

Use arte própria ou materiais para os quais você tenha autorização de uso. Guarde os arquivos no projeto; a interface não busca imagens aleatórias na internet.

## Padrões para preparar as imagens

- **Retratos:** proporção 4:5, idealmente 512×640 px. Use PNG ou WebP. Enquadre rosto e ombros, com espaço para o corte central usado no HUD.
- **Sprites:** proporção 3:4, idealmente 768×1024 px. Use PNG com transparência alfa. Inclua o corpo inteiro, recorte limpo e margem ao redor dos pés e da cabeça. Mantenha escala, ângulo e iluminação consistentes entre personagens; o layout posiciona a arte no pé e ajusta-a por `object-fit: contain`.
- **Cenários:** proporção 16:9, idealmente 1920×1080 px. Use WebP ou JPG otimizado. Evite detalhes importantes atrás das figuras e do texto da arena.
- **Ícones futuros:** SVG ou PNG quadrado, recomendado 64×64 px. Esse formato é uma sugestão para uma futura integração; os ícones atuais são SVG inline e não têm arquivos externos.

## Como associar uma imagem já preparada

1. Coloque cada retrato de Minato no caminho exato `imagens/minato.png`, `imagens/minato-jonnin.png`, `imagens/minato-hokage.png`, `imagens/minato-guerra.png` ou `imagens/minato-full.png`.
2. Coloque os sprites nos caminhos da tabela, dentro de `imagens/sprites/`.
3. Abra `js/data/battle-assets.js` e, no ID correspondente, troque `sprite: null` pelo caminho local, por exemplo:

   ```js
   naruto: {
     portrait: 'imagens/naruto-full.png',
     sprite: 'imagens/sprites/naruto.png',
     spriteExpected: 'imagens/sprites/naruto.png',
   },
   ```

4. Para um retrato de Minato, troque `portrait: null` pelo caminho real, por exemplo `portrait: 'imagens/minato.png'`. O campo `portraitExpected` documenta o destino pendente; ele não carrega a imagem enquanto `portrait` for `null`.
5. Salve o arquivo e abra o jogo por um servidor HTTP local. A seleção e a tela de combate usam `js/data/portraits.js` e `js/battle-screen.js` a partir do registro `BATTLE_ASSETS`; não é necessário editar esses componentes para associar o asset de um personagem já cadastrado.
6. Confira se o arquivo existe e se o ID está correto: `test -f imagens/sprites/naruto.png`. Como verificação final, carregue o personagem em combate e confirme que o placeholder específico foi substituído.

`spriteExpected` é uma referência informativa. O jogo usa `sprite`, não carrega automaticamente o caminho esperado. Portanto, apenas copiar um arquivo para a pasta ainda não o ativa. Para um personagem novo, registre os dados de jogo no mecanismo de personagens conforme o README e acrescente uma entrada para o mesmo ID em `BATTLE_ASSETS.characters`; todas as referências de imagem desse personagem ficam juntas nessa entrada.

Para trocar a arena padrão, coloque a arte no projeto e altere `BATTLE_ASSETS.backgrounds.default` para o caminho dela. No momento o motor não possui escolha de cenário: esse registro seleciona uma arena fixa. Não há registro de invocações ou de imagens por efeito; não crie esses caminhos esperando que sejam reconhecidos automaticamente.

## Publicação no GitHub Pages

O jogo é estático e não precisa de build nem de instalação. Mantenha `index.html`, `css/`, `js/` e `imagens/` juntos na raiz do repositório. Antes de publicar, confirme que os nomes e letras maiúsculas/minúsculas coincidem exatamente, pois o GitHub Pages diferencia caixa no caminho dos arquivos. Os testes locais devem usar um servidor HTTP; abrir `index.html` com `file://` pode bloquear os módulos JavaScript.

Depois de revisar e integrar a branch de trabalho na branch que você deseja publicar:

1. Abra o repositório no GitHub e selecione **Settings → Pages**.
2. Em **Build and deployment**, escolha **Deploy from a branch**.
3. Selecione a branch publicada (normalmente `main`) e a pasta **/(root)**; salve.
4. Aguarde a URL informada pelo GitHub Pages e abra-a em celular e computador.
5. Se o repositório estiver num projeto Pages em subpasta, mantenha os caminhos relativos do registro. Não transforme os caminhos dos assets em URLs absolutas começando por `/`.

Este trabalho permanece na branch `feature/tela-combate-cinematografica`. Nenhum commit ou push foi feito por esta etapa.

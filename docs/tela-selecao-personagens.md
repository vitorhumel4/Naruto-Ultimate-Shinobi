# Tela de seleção de personagens

A tela de preparação do duelo foi reorganizada para se aproximar da referência visual. A interface mostra os painéis de P1 e P2 nas laterais e o elenco no centro. Em telas menores, a grade sobe para o topo e os painéis passam para baixo.

## Como funciona

A grade é gerada a partir de `CH`, o registro central de personagens. Cada cartão seleciona uma versão/fase. Primeiro, selecione P1 ou P2 no painel correspondente; depois, escolha um cartão. P1 fica ativo na abertura.

Os painéis exibem o retrato, o nome da versão, a quantidade de técnicas, os atributos-base (ATK, DEF, HP, CK e AG) e as passivas. A seleção também mostra marcadores P1/P2 nos cartões correspondentes.

As configurações existentes foram preservadas: dificuldade da CPU, modo CPU x CPU, velocidade inicial e seleção de técnica a banir quando o personagem de P1 tem essa passiva. O botão de início continua usando o fluxo de combate existente.

## Arquivos alterados

- `index.html`: estilos da nova composição, cartões, painéis P1/P2 e breakpoints responsivos.
- `js/selection-screen.js`: módulo de renderização da tela de seleção.
- `js/main.js`: conexão do módulo ao fluxo atual e funções para trocar o lado ativo e escolher uma versão.
- `js/data/portraits.js`: correção dos nomes de arquivos de retratos que já existiam em `imagens/`.

## Retratos

A interface reutiliza os arquivos locais de Naruto, Sasuke, Shisui e Itachi. Minato ainda não tem retrato na pasta. Sem um arquivo, os cartões e o painel usam a inicial “M”.

Para adicionar uma imagem-base que sirva de reserva a todas as fases de Minato, coloque `minato.png` em `imagens/`. Também são aceitos retratos específicos com estes nomes:

- `imagens/minato-jonnin.png`
- `imagens/minato-hokage.png`
- `imagens/minato-guerra.png`
- `imagens/minato-full.png`

O mapa de retratos já aponta para esses nomes e usa `minato.png` como fallback das versões específicas.

## Validação

A sintaxe dos módulos, `git diff --check` e a geração dos 18 cartões foram validadas. No navegador, foi testada a troca para P2, a escolha de Minato e a transição para a tela de combate.

O teste `tests/engine-smoke.mjs` continua falhando numa verificação fora desta interface: ele espera que Itachi Criança tenha a técnica comum `shadowClone`. Os dados de personagens e esse teste não foram alterados nesta implementação.

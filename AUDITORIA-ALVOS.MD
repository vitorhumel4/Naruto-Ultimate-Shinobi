# Auditoria da quantidade de alvos das técnicas implementadas

## Escopo e regra aplicada

Comparei os catálogos atuais de Naruto, Sasuke, Shisui, Itachi e Minato com as fichas detalhadas disponíveis no projeto. O motor usa `maxTargets` para resolver quantos alvos e clones podem ser atingidos; quando o campo não existe, o padrão efetivo é **1 alvo**. O campo `tg` permanece intacto: no motor atual, ele participa de condições de evasão/Kawarimi e não é a quantidade de alvos.

## Alvos múltiplos ou ajustes feitos

| Personagem/técnica | Quantidade correta | Resultado da auditoria | Referência |
|---|---:|---|---|
| Naruto — Rasengan Gigante | Até 3 | Explicitado em `maxTargets` | `Fichas de Naruto Uzumaki.md`, seção “Rasengan Gigante”, linhas 450–457 |
| Naruto — Arte Eremita: Rasengan Gigante | Até 10 | Explicitado em `maxTargets` | Mesmo documento, linhas 568–581 |
| Naruto — Super Rasengan Gigante | Até 15 | Explicitado em `maxTargets` | Mesmo documento, linhas 583–596 |
| Sasuke — Grande Bola de Fogo | Até 15 | Já correto na versão própria; definido também na técnica compartilhada usada por Shisui e Itachi | `Fichas de técnicas de Sasuke Uchiha.md`, linhas 233–252 |
| Genjutsu: Sharingan | Até 3 | Já correto e mantido | Fichas de Sasuke, linhas 201–223; ficha de Itachi, linhas 266–288 |
| Shisui — Sharingan: Genjutsu (Shisui) | Até 2 | Já correto e mantido | Regra fornecida pelo usuário: alvos devem estar no mesmo grupo/nível |
| Itachi — Clone da Grande Explosão | Até 5 | Já correto e mantido | `Fichas de técnicas de Itachi Uchiha.md`, linhas 361–380 |
| Itachi — Projétil do Dragão de Água | Até 15 | Já correto e mantido | Mesmo documento, linhas 383–400 |
| Itachi — Ilusão Demoníaca: Paralisia de Pregos | Até 5 | Já correto e mantido | Mesmo documento, linhas 512–539 |
| Itachi — Amaterasu: Camada Dupla | Campo todo | Representado como `maxTargets: Infinity`, consumindo todos os clones das sombras e atingindo também o combatente principal | Mesmo documento, linhas 797–823; a ficha diz que, usada em dupla, pega o campo todo |
| Itachi — Yasaka Magatama | 1 por uso | Corrigido para 1 alvo. O limite de até 6 da ficha se refere a magatamas/projéteis, não a alvos atingidos por cada uso | Mesmo documento, linhas 967–990 |

## Padrão de 1 alvo e ressalvas

As demais técnicas ofensivas/ilusórias do catálogo sem uma quantidade explícita na ficha permanecem com o padrão efetivo de 1 alvo. Exemplos conferidos: Dragão de Fogo e Flor de Fênix nas técnicas compartilhadas, técnicas elementais básicas de Minato, golpes individuais de armas e as técnicas do Susanoo sem contagem expressa.

A ficha detalhada de Naruto não contém uma entrada correspondente, com quantidade de alvos, para o nome implementado **“Rasenshuriken: Lâmina Espiral”**. Mantive, portanto, o padrão de 1 conforme instrução do usuário; `tg:10` não foi tratado como 10 alvos porque tem outra função no motor. Se esse nome se referir a uma variante específica da ficha, a correspondência pode ser esclarecida numa revisão posterior.

A implementação ainda é de duelo 1v1: “campo todo” foi aplicado ao oponente e a todos os clones simulados; vários personagens adversários simultâneos não fazem parte do motor atual.

## Arquivos alterados nesta auditoria

- `js/data/shared/techniques.js`
- `js/characters/naruto.js`
- `js/characters/itachi.js`
- `tests/engine-smoke.mjs`

Os valores de dano, custo, atributos, recargas e demais regras não foram alterados nesta auditoria.

## Verificação

- `node --check` nos catálogos e teste alterados e nos demais catálogos existentes.
- `node tests/engine-smoke.mjs` — todos os testes rápidos passaram.
- `git diff --check` — sem erros de whitespace.

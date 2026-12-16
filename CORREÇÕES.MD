**Planejando inspeção de arquivos** 
Estou considerando como inspecionar os arquivos, começando com a obtenção de acesso root, seguido pela criação de um README e organização dos diretórios paralelamente após identificar o repositório proprietário.
Analisei o repositório público **vitorhumel4/Naruto-Ultimate-Shinobi**, que corresponde ao projeto descrito como jogo de fã em JavaScript e cuja branch padrão é `main`. [1](https://github.com/vitorhumel4/Naruto-Ultimate-Shinobi)

## Resultado

### 1. Personificação de Chakra não burla os sensores de chakra existentes

Em js/engine/rules.js, a ocultação `chakraMask` só desativa sensores marcados com:

```js
t.chakraSensor || t.commonSensor
```

Porém, os sensores de Sasuke e Minato são declarados apenas com:

```js
sensor: true,
sensorLevel: 2
```

Eles não possuem `chakraSensor: true`. Portanto, **Personificação de Chakra não os burla na prática**, apesar de sua descrição dizer que suprime a assinatura de chakra e burla sensores de chakra. (Source: GitHub MCP)(Source: GitHub MCP)(Source: GitHub MCP)(Source: GitHub MCP)

Arquivos envolvidos:

- js/engine/rules.js
- js/characters/itachi.js
- js/characters/sasuke.js
- js/characters/minato.js

Correção conceitual segura: marcar apenas os sensores realmente baseados em chakra com `chakraSensor: true`, sem mexer em atributos, custos ou passivas.

---


---


### 4. A finalização do Edo Tensei considera `maxTargets === Infinity` como condição de derrota

Em js/engine/rules.js, a condição de finalização de um personagem `reanimado` é:

```js
lt.ilimitado || lt.seal || lt.maxTargets === Infinity
```

Assim, qualquer técnica que tenha alvos infinitos pode derrotar um Edo Tensei, mesmo que não seja um selamento nem tenha ataque ilimitado. (Source: GitHub MCP)

As descrições das passivas dos Itachis e Minatos reanimados afirmam que eles só podem ser derrotados por:

- selamentos;
- ataques ilimitados. (Source: GitHub MCP)(Source: GitHub MCP)

Portanto, `maxTargets === Infinity` mistura dois conceitos diferentes:

- atingir o campo inteiro ou número ilimitado de alvos;
- possuir potência ilimitada.

Hoje essa terceira condição pode não produzir um erro visível com o catálogo atual, mas é uma brecha lógica pronta para quebrar quando surgir outra técnica de campo inteiro sem `ilimitado: true`.

---

### 5. Evasivas não geram evento visual de esquiva

Na resolução de combate, escolhas com `kind: 'escape'` impedem corretamente o acerto porque entram em um ramo próprio. Entretanto, esse ramo não define:

```js
avoided = true;
```

Ao final, o evento visual de evasão só é emitido quando `avoided` é verdadeiro:

```js
if (avoided) markVisualEvent(..., 'evade', ...)
```

Consequentemente, Evasiva, Cintilação, Kawarimi e fugas por velocidade podem funcionar no motor e aparecer no log, mas **não necessariamente produzem o evento visual de esquiva** usado pela tela de combate. (Source: GitHub MCP)

É um problema visual, não de dano.

---

### 6. O sensor auditivo promete evitar surpresa e Kawarimi, mas isso não aparece integralmente no motor

Em js/characters/itachi.js, o Sensoriamento Auditivo Instintivo diz que:

- permite lutar de olhos fechados;
- evita genjutsus visuais;
- evita surpresa;
- evita Kawarimi. (Source: GitHub MCP)

No motor, `hearing` é consultado explicitamente para evitar determinados genjutsus visuais. Porém, não encontrei tratamento equivalente que faça o estado `hearing` cancelar genericamente ataques `surprise` ou impedir o uso de Kawarimi pelo oponente. (Source: GitHub MCP)

Portanto, uma parte da descrição parece estar implementada e outra parte permanece apenas textual.

---



---

### 8. O fluxo de versões do Minato não é um filtro integral por IDs

As versões do Itachi são formadas corretamente através de:

```js
ALL_T.filter(t => kit.includes(t.id))
```

Portanto, cada versão recebe apenas os IDs listados no kit. (Source: GitHub MCP)

No Minato, porém, o filtro é:

```js
const T = [...KUNAI_COMMON, ...MINATO]
  .filter(t => !GATED.includes(t.id) || !kit || kit.includes(t.id));
```

Isso significa que os IDs presentes em `GATED` são filtrados por versão, mas **todas as técnicas que não estão em `GATED` entram automaticamente em todas as versões**. (Source: GitHub MCP)

A própria observação no arquivo diz que taijutsus, itens e elementais continuam em todas as versões, então parece intencional. Ainda assim, isso não segue literalmente sua regra de que “cada versão de personagem tem o kit filtrado por IDs de técnica no próprio arquivo”. O Itachi segue essa regra; o Minato usa um modelo híbrido.

---

### 9. Versões piloto de Naruto e Sasuke são montadas fora dos arquivos dos personagens

As versões:

- Naruto — País das Ondas;
- Sasuke — Academia;
- Sasuke — País das Ondas;

são construídas em js/data/characters.js, enquanto as versões de Itachi e Minato ficam nos respectivos arquivos de personagem. (Source: GitHub MCP)

Isso contraria a arquitetura esperada no plan.md, que atribui as fichas, técnicas e passivas a `js/characters/*.js`. (Source: GitHub MCP)

Também dificulta garantir a regra de filtragem por ID no próprio arquivo do personagem.

---

### 10. Há um sistema posterior de balanceamento que pode sobrescrever dados das fichas

Depois de registrar os personagens, js/data/characters.js aplica alterações vindas de js/data/balance.js:

```js
const overrides = {
  ...(BALANCE.sharedTechniques[t.id] || {}),
  ...(version?.techniques?.[t.id] || {})
};
```

Também pode executar:

```js
Object.assign(c, properties);
```

sobre o personagem. (Source: GitHub MCP)

Isso significa que os atributos, metadados de técnicas e propriedades definidos nos arquivos de personagem podem ser substituídos posteriormente. Dado seu requisito de não alterar atributos nem passivas definidos, esse mecanismo merece auditoria cuidadosa. Eu não afirmo que todos os overrides estejam errados, mas a arquitetura permite que a ficha final seja diferente do que está visível em `js/characters/`.

---

### 11. `chakraMask` não está marcado como técnica sensorial, ocular ou especial para o ban

A função `banEligible` impede banimento de modos, sensoriais, dōjutsus, armamentos e algumas categorias específicas. (Source: GitHub MCP)

Personificação de Chakra é uma `flag` comum sem `sensor`, `sensorLevel`, `ocular` ou `dojutsu`. Por isso, ela aparentemente pode ser banida pela passiva do Itachi, embora seja descrita como uma capacidade de ocultação de chakra. (Source: GitHub MCP)

Isso pode ser válido, mas precisa ser confrontado com a ficha original, porque o texto da passiva diz que não bane determinados grupos especiais e o catálogo não classifica explicitamente Personificação de Chakra.

---

## Prioridade recomendada

### Alta

1. Corrigir a classificação dos sensores de chakra para `chakraMask`.
2. Resolver a divergência do Fardo do Irmão e das novas passivas do Itachi.
3. Remover `maxTargets === Infinity` como finalizador automático de Edo Tensei, salvo se essa regra tiver sido autorizada.
4. Definir qual documento manda na Reação inicial: plan.md ou README.md.

### Média

5. Fazer evasivas emitirem evento visual `evade`.
6. Implementar ou corrigir a descrição dos efeitos auditivos contra surpresa e Kawarimi.
7. Decidir se o Minato deve usar filtro integral por IDs.
8. Mover as versões piloto para os respectivos arquivos de personagem.

### Baixa

10. Documentar claramente os overrides de js/data/balance.js.

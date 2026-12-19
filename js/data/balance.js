// Overrides de balanceamento por técnica/ficha. As definições-base permanecem intactas.
export const BALANCE = Object.freeze({
  sharedTechniques: Object.freeze({
    flyingRaijinCut: Object.freeze({
      t1: false
    }),
    nails: Object.freeze({
      atk: 30000,
      ck: 7000,
      controlledTurns: 1,
      cd: 2,
      nailsParalysis: true,
      commonKaiEscape: true,
      paralysisImmunityTurns: 2,
      desc: 'Pregos atingem até 5 alvos: ATK 30.000, custa 7.000 CK, imobiliza por 1 turno e tem recarga de 2 turnos. Após ser atingido, o alvo fica imune à técnica inteira (sem dano nem nova imobilização) por 2 turnos. Técnica suplementar; mantém a fuga por Sensorial + Velocidade I e também pode ser evitada com Kai comum.'
    }),
    shadowShurikenClone: Object.freeze({
      esc: Object.freeze(['air', 'cint']),
      desc: 'ATK 150.000, custa 5.000 AG e 5.000 CK, pode atingir até 25 alvos e tem 1 turno de recarga. Escapa com voo já ativo ou Cintilação; defesas reativas do motor continuam válidas. Shinra/repulsão e o combate em grupos não são simulados; o alcance curto/médio é aproximado no protótipo.'
    })
  }),
  versions: Object.freeze({
    // Shisui Criança: técnicas de escala adulta reduzidas aos atributos da fase (ATK 5.000 / HP 8.500).
    'shisui-crianca': Object.freeze({
      techniques: Object.freeze({
        gbf: Object.freeze({
          atk: 9000,
          ck: 4500,
          desc: 'Grande Bola de Fogo de Shisui Criança: ATK 9.000, custa 4.500 CK, até 15 alvos; escapa com Cintilação ou defesa equivalente.'
        }),
        kunaiThrow: Object.freeze({
          atk: 2500,
          desc: 'Arremesso de Kunai de Shisui Criança: causa 2.500 de dano direto no HP e ignora a DEF corporal; Evasiva ou Kawarimi podem evitar, e defesas externas continuam válidas.'
        }),
        tantoStrike: Object.freeze({
          atk: 6000,
          desc: 'Golpe de Tantō de Shisui Criança: 6.000 de ATK somados ao ATK base (5.000), custa 2.000 AG, um alvo e curto alcance; Evasiva evita. Exige a Tantō empunhada.'
        })
      })
    }),
    'itachi-crianca': Object.freeze({
      techniques: Object.freeze({
        gbf: Object.freeze({
          atk: 9000,
          ck: 4500,
          desc: 'Grande Bola de Fogo exclusiva de Itachi Criança: ATK 9.000, custa 4.500 CK, até 15 alvos; escapa com Cintilação ou defesa equivalente.'
        }),
        flor: Object.freeze({
          atk: 6000,
          cd: 2,
          desc: 'Flor de Fênix exclusiva de Itachi Criança: ATK 6.000, mantém o custo base de 3.000 CK, pode atingir até 5 alvos e tem recarga de 2 turnos; escape com Evasiva.'
        }),
        kunaiThrow: Object.freeze({
          atk: 2500,
          desc: 'Arremesso de Kunai de Itachi Criança: causa 2.500 de dano direto no HP e ignora a DEF corporal; Evasiva ou Kawarimi podem evitar, e defesas externas continuam válidas.'
        })
      }),
      character: Object.freeze({
        ckEff: 0.10,
        analyticSight: 0.05,
        passiveText: Object.freeze({
          'Economia de Chakra Uchiha': 'Economia de Chakra Uchiha: genjutsus, técnicas de Sharingan e técnicas do Mangekyō custam 10% menos CK.',
          'Visão Analítica': 'Visão Analítica: depois de ver uma técnica do oponente uma vez, o dano das próximas vezes que ela o acertar cai 5%.'
        })
      })
    })
  })
});

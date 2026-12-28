export {FLOAT_TECHNIQUES} from './shared/float.js';
// Registro central de personagens
import naruto,{narutoVersions,NARUTO_TECHNIQUES,NARUTO_KITS} from '../characters/naruto.js';
import sasuke,{sasukeVersions,SASUKE_TECHNIQUES,SASUKE_KITS} from '../characters/sasuke.js';
import shisui,{shisuiVersions,SHISUI_TECHNIQUES,SHISUI_KITS} from '../characters/shisui.js';
import itachi,{itachiVersions,ITACHI_TECHNIQUES,ITACHI_KITS} from '../characters/itachi.js';
import minato,{minatoVersions,MINATO_TECHNIQUES,MINATO_KITS} from '../characters/minato.js';
import {UNIVERSAL_TECHNIQUES,ROCK_DOME} from './shared/techniques.js';
import {elementsOf} from '../engine/elements.js';
import {BALANCE} from './balance.js';
export const OBSTACLE_RUN_TECHNIQUE=Object.freeze({
 id:'obstacleRun',n:'Correr em Obstáculos',rk:'C',t:'flag',ck:1500,
 up:Object.freeze({ck:500}),groundMovement:true
});
export const CH={};
export const CHARACTER_KIT_REGISTRY={
 naruto:{catalog:NARUTO_TECHNIQUES,kits:NARUTO_KITS},
 sasuke:{catalog:SASUKE_TECHNIQUES,kits:SASUKE_KITS},
 shisui:{catalog:SHISUI_TECHNIQUES,kits:SHISUI_KITS},
 itachi:{catalog:ITACHI_TECHNIQUES,kits:ITACHI_KITS},
 minato:{catalog:MINATO_TECHNIQUES,kits:MINATO_KITS}
};
for(const {key,...c} of [...narutoVersions,...sasukeVersions,shisui,...shisuiVersions,itachi,...itachiVersions,minato,...minatoVersions])CH[key]={...c,T:[...UNIVERSAL_TECHNIQUES,...c.T],gender:(['naruto','naruto-waves','sasuke','sasuke-academy','sasuke-waves','shisui','itachi','minato'].includes(key)||key.startsWith('itachi-')||key.startsWith('minato-')||key.startsWith('shisui-'))?'male':c.gender};
for(const c of Object.values(CH))if(c.T.some(t=>elementsOf(t).includes('earth'))&&!c.T.some(t=>t.id===ROCK_DOME.id))c.T.push(ROCK_DOME);
for(const [key,c] of Object.entries(CH)){
 const version=BALANCE.versions[key];
 c.T=c.T.map(t=>{
  const overrides={...(BALANCE.sharedTechniques[t.id]||{}),...(version?.techniques?.[t.id]||{})};
  if(!Object.keys(overrides).length)return t;
  const balanced={...t,...overrides};
  if(overrides.esc)balanced.esc=[...overrides.esc];
  return balanced;
 });
 if(version?.character){
  const {passiveText={},...properties}=version.character;
  Object.assign(c,properties);
  if(Object.keys(passiveText).length){
   c.passives=[...c.passives];
   for(const [marker,text] of Object.entries(passiveText)){
    const i=c.passives.findIndex(line=>line.startsWith(marker));
    if(i>=0)c.passives[i]=text;
   }
  }
 }
  if(!c.T.some(t=>t.id===OBSTACLE_RUN_TECHNIQUE.id))c.T.push({...OBSTACLE_RUN_TECHNIQUE});
  const family=key.startsWith('naruto')?'naruto':key.startsWith('itachi')?'itachi':key.startsWith('sasuke')?'sasuke':null;
  const stage2Metadata={
   naruto:{unexpected:{depth:'sub1'}},
   itachi:{'Técnica dos 1000 Corvos: Voo':{flightMax:'max',ck:1000,up:{ck:500}}},
   sasuke:{'Asas do Selo Amaldiçoado do Céu':{rk:'S',hp:1000,flightMax:'mid',maxDepth:'ground'}}
  }[family]||{};
  for(const [id,metadata] of Object.entries(stage2Metadata)){
   const technique=c.T.find(t=>t.id===id||t.n===id);
   if(technique)Object.assign(technique,metadata);
  }
}

// Descrições das técnicas que não tinham texto.
const DESCRIPTIONS={"ras":"Esfera de chakra em ataque direto.","rsh":"Versão do Rasengan para ataque mais forte.","disc":"Ataque em forma de disco, usado à distância.","flutuar":"Permite voar; exige o modo ou doujutsu correspondente.","obstacleRun":"Permite se mover em solo destruído.","sel1":"Selo Amaldiçoado: aumenta atributos, mas gasta CK e HP por turno.","chi":"Chidori: golpe de Raiton concentrado na mão.","rai":"Técnica ofensiva de Raiton.","lan":"Ataque de Raiton em forma de lança.","flor":"Katon: disparos de fogo.","drg":"Katon em forma de dragão.","susatk":"Ataque usando o Susanoo.","seg":"Chidori em corrente, atinge quem está por perto.","feixe":"Disparo de energia em linha.","tsu":"Tsukuyomi: genjutsu ocular do Mangekyō.","esm":"Ataque de esmagamento.","crowAttack":"Os corvos atacam juntos um alvo (250.000 ATK). Exige os 1000 Corvos.","crowFlight":"Voa com os corvos, fora de curto e médio alcance. Exige os 1000 Corvos.","quatroSois":"2x2: barreira que desvia ataques de vários alvos. Quem sustenta não ataca. 50.000 CK por turno.","kyuMinato":"Modo Kurama: grande bônus de atributos e libera as Bijūdamas.","bijudama":"Bola da Besta com Cauda: 1.000.000 ATK em área. Exige o Modo Kurama ativo.","casaCaiu":"O Gamabunta cai sobre o alvo (450.000 ATK) e é desinvocado. 3 usos.","choOdama":"Rasengan gigante de curto alcance (350.000 ATK).","transferencia":"2x2: passa CK ao parceiro.","apagarMemoria":"O alvo não consegue reagir ao próximo ataque. 2 usos.","transferencia_50000":"2x2: passa 50.000 CK ao parceiro.","transferencia_100000":"2x2: passa 100.000 CK ao parceiro.","transferencia_200000":"2x2: passa 200.000 CK ao parceiro.","flashDourado":"Velocidade 6 por um turno. Exige o Modo Kurama ativo.","sensorNegativo":"Sensor: localiza inimigos pelas emoções negativas.","miniBijudama":"Bijūdama pequena: 500.000 ATK, até 50 alvos. Exige o Modo Kurama ativo.","miniContinua":"Rajada de Mini Bijūdamas: 1.500.000 ATK em área. Exige o Modo Kurama ativo.","miniBranca":"Bijūdama branca: 250.000 ATK, até 50 alvos. Exige o Modo Kurama ativo.","quatroCantos":"Manda sapos inimigos de volta (hoje, o Gamabunta). Recarga de 1 turno.","superRasengan":"Rasengan supergigante: 725.000 ATK, curto alcance.","balanco":"Explosão no solo: 300.000 ATK. Exige Modo Kurama ou Corpo Incompleto.","overdrive":"Cobre o corpo de Raiton. Não dá bônus.","cabecaBiju":"Cabeça da Kurama: imunidade a Katon; libera Bijūdama e Abocanhar.","corpoBiju":"Corpo incompleto: imunidade a Katon e lava; libera Bijūdama 2M e Balanço.","modoBiju":"Avatar da Kurama: 1.000.000 de ATK e DEF.","olharSabio":"Sensor visual no Modo Sábio. 2 usos.","recuperacao":"2x2: cura 20.000 de HP e CK do parceiro.","revolverSapo":"Água e vento com o sapo: 300.000 ATK, até 30 alvos.","comboRajin":"Paralisa até 10 alvos por 1 turno. Exige o Modo Kurama ativo.","comboRasengan":"500.000 ATK em alvo imobilizado. 3 usos.","distracao1":"1 clone de isca intercepta um ataque de alvo único.","distracao2":"2 clones de isca interceptam dois ataques de alvo único.","kataSapo":"Postura: golpes curtos alcançam alvos em altura baixa. Exige Modo Sábio.","mordidaBiju":"Abocanha e imobiliza (450.000 ATK). Exige a Cabeça Bijū.","bijudama2m":"Bijūdama de 2.000.000 ATK. Exige o Corpo Incompleto.","casaSecreta":"Aparece como reação: escapa para a dimensão. 3 usos.","trigramas":"Por 2 turnos o alvo não esquiva nem ataca de curto alcance.","ashinaSeal":"Por 2 turnos o alvo não usa técnicas com CK. Voar evita.","influencia":"+250.000 ATK na próxima Mão de Chakra.","clonesMovimento":"+1 de reação até o seu próximo turno. Exige clones.","hiraishinGiri":"Teleporta e corta: usa o ATK do Minato, curto alcance.","senj_atk_5000":"+50.000 de ATK no próximo ataque. Exige Modo Sábio.","senj_def_5000":"+50.000 de DEF até o seu próximo turno. Exige Modo Sábio.","senj_atk_10000":"+100.000 de ATK no próximo ataque. Exige Modo Sábio.","senj_def_10000":"+100.000 de DEF até o seu próximo turno. Exige Modo Sábio.","senj_atk_25000":"+250.000 de ATK no próximo ataque. Exige Modo Sábio.","senj_def_25000":"+250.000 de DEF até o seu próximo turno. Exige Modo Sábio."};
for(const c of Object.values(CH))c.T=c.T.map(t=>t.desc||!DESCRIPTIONS[t.id]?t:Object.assign(Object.isFrozen(t)?{...t}:t,{desc:DESCRIPTIONS[t.id]}));

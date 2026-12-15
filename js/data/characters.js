// Registro central de personagens
import naruto from '../characters/naruto.js';
import sasuke from '../characters/sasuke.js';
import shisui from '../characters/shisui.js';
import itachi,{itachiVersions} from '../characters/itachi.js';
import minato,{minatoVersions} from '../characters/minato.js';
import {KUNAI_COMMON,SHAR,GEN_SHAR,SHARINGAN_COPY} from './shared/techniques.js';
import {ROCK_DOME} from './shared/techniques.js';
import {elementsOf} from '../engine/elements.js';
import {BALANCE} from './balance.js';
export const CH={};
const sharedIds=new Set(KUNAI_COMMON.map(t=>t.id));
const zeroTailCoat={id:'mantoZero',n:'Manto de Zero Caudas',rk:'B',t:'mode',ck:5000,grp:1,max:1,desc:'Uma vez por luta; ativa por até 3 turnos de Naruto. Concede +50.000 ATK/DEF/HP/AG/CK (HP atual e máximo aumentam); manutenção de 2.000 CK nos turnos após a ativação. Bloqueia Katon até Rank S e anula névoa até Rank B. Movimentação da Besta com Cauda e o efeito de névoa ainda não têm técnicas/sistema associado neste piloto.'};
const waterWalk={id:'sasukeWaterWalk',n:'Caminhada Aquática',rk:'S/R',t:'flag',noai:true,desc:'Técnica registrada; o protótipo 1×1 não possui movimentação aquática ou regras de campo para simulá-la.',req:()=> 'Não aplicável no combate 1×1 atual.'};
const instantMovement={id:'sasukeInstantMovement',n:'Deslocamento Instantâneo (Cintilação)',rk:'S/R',t:'flag',noai:true,desc:'Representado pela opção de fuga Cintilação já existente quando a técnica adversária permite esse escape. Não cria uma ação ou custo independente.',req:()=> 'Reutiliza a evasão Cintilação existente; não é uma ativação independente.'};
const narutoWaves={...naruto,key:'naruto-waves',n:'Naruto — País das Ondas',shadowCloneLimit:12,improvisoPuro:true,st:{atk:4500,def:4000,hp:12000,ag:5500,ck:28000},passives:['Improviso Puro: contra ataques de Naruto classificados como surpresa, o defensor precisa de +1 nível de Reação para usar escapes ou defesas reativas.','Teimosia Inquebrável: quando luta ao lado de um aliado cuja soma dos atributos-base seja inferior à de Naruto, aumenta em 20% os atributos-base de Naruto. O modo 1v1 atual não tem aliados, portanto esse efeito não dispara neste protótipo.','Limite de 12 Clones das Sombras nesta fase.'],T:[...naruto.T.filter(t=>sharedIds.has(t.id)),zeroTailCoat,{id:'sexy',n:'Jutsu Sexy',rk:'C',t:'atk',ck:800,atk:0,supplementary:true,distraction:true,maleOnly:true,max:1,vulnerableTurns:1,desc:'Distrai o alvo e cria uma oportunidade de vulnerabilidade por 1 turno; só funciona contra homens e pode ser usado uma vez por luta.'},{id:'unexpected',n:'Ataque Inesperado',rk:'B',t:'atk',atk:f=>f.mx.atk,ag:800,surprise:true,ambush:true,max:3,tg:1,speed:2,esc:['ev','kaw'],desc:'Após distrair o alvo, Naruto cava e o surpreende. A Reação 2 é exigida para o alvo escapar; pode representar Taijutsu físico. Até 3 usos; custa 800 AG além do custo próprio do ataque selecionado. Clones podem executar, consumindo um Clone das Sombras.'},{id:'megaRoar',n:'Mega Rugido',rk:'B',t:'atk',atk:f=>f.mx.atk+10000,ck:5000,shortRange:true,requiresShortRange:true,tg:1,speed:1,esc:['ev'],frontal:true,cd:1,requiresMantoZero:true,desc:'ATK atual +10.000; curto alcance, Rank B, custa 5.000 CK e só pode ser usado com Manto de Zero Caudas ativo. Pode atacar frontalmente; projéteis de armamentos podem ser bloqueados com a defesa frontal.'}]};
const sasukeAcademy={...sasuke,key:'sasuke-academy',n:'Sasuke — Academia',shadowCloneLimit:8,prideOfProdigy:true,surpriseVulnerability:true,st:{atk:4000,def:3500,hp:7000,ag:5500,ck:12000},passives:['Orgulho do Prodígio: uma vez por turno, ao acertar um ataque, 20% de chance de causar dano direto adicional ao HP equivalente a 25% do dano já causado após a mitigação normal.','Irmão do Gênio: ataques marcados como surpresa causam 25% de dano adicional a Sasuke, aplicado após a resolução da defesa.','Limite de 8 Clones das Sombras nesta fase.'],T:[...KUNAI_COMMON,sasuke.T.find(t=>t.id==='gbfSasuke')].filter(Boolean)};
const sasukeWaves={...sasukeAcademy,key:'sasuke-waves',n:'Sasuke — País das Ondas',st:{atk:6500,def:5500,hp:11000,ag:8500,ck:18000},passives:[...sasukeAcademy.passives,'Despertar do Sharingan: uma vez por luta, se um aliado cair abaixo de 20% do HP máximo, Sasuke recupera 10% do CK máximo. Registrada, mas não aplicável no modo 1×1, que não possui aliados.','Laço Inesperado: uma vez por luta, pode coordenar um ataque com um aliado como um único ataque combinado, sem turno extra nem acerto garantido. Registrada, mas não aplicável no modo 1×1, que não possui aliados.','Caminhada Aquática: registrada; não simulada porque o protótipo não possui movimentação aquática ou regras de campo.','Deslocamento Instantâneo: usa a evasão Cintilação existente quando permitida pela técnica adversária; não é uma ação independente.'],T:[...sasukeAcademy.T,SHAR,waterWalk,GEN_SHAR,instantMovement,SHARINGAN_COPY]};
for(const {key,...c} of [naruto,sasuke,narutoWaves,sasukeAcademy,sasukeWaves,shisui,itachi,...itachiVersions,minato,...minatoVersions])CH[key]={...c,gender:(['naruto','naruto-waves','sasuke','sasuke-academy','sasuke-waves','shisui','itachi','minato'].includes(key)||key.startsWith('itachi-')||key.startsWith('minato-'))?'male':c.gender};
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
}

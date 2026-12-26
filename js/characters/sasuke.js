import {FLOAT_TECHNIQUES} from '../data/shared/float.js';
import {A,needShar,SHADOW_CLONE,GENERAL_KAI,SHAR,MANG,KAI,PREV,SUST,FLOR,DRG,SUSATK,GEN_SHAR,SHARINGAN_COPY} from '../data/shared/techniques.js';
import {selectKit} from './kit-utils.js';

const sasuke={
 key:'sasuke',n:'Sasuke Uchiha',shadowCloneLimit:8,
 passives:['Maldição do Ódio: ao chegar a 30% do HP máximo, reduz todas as recargas restantes em 1 (uma vez por luta).','Limite de 8 Clones das Sombras.','A DEF aumenta em até 50.000 conforme o HP diminui, conforme a regra já existente no protótipo.'],
 st:{atk:1e5,def:4e4,hp:8e5,ag:45e4,ck:45e4},
 T:[SHADOW_CLONE,GENERAL_KAI,SHAR,MANG,KAI,PREV,...SUST,
  {id:'sel1',n:'Selo Amaldiçoado Nv.1',rk:'B',t:'mode'},
  A('chi','Chidori','A',{atk:5e4,ck:5000,elements:['lightning'],req:needShar}),
  A('rai','Raikiri','S',{atk:1e5,ck:1e4,max:6,elements:['lightning'],req:needShar}),
  A('lan','Lança Afiada de Chidori','SS',{atk:3e5,ck:1e4,elements:['lightning'],req:needShar}),FLOR,
  {id:'sensorSasuke',n:'Técnica Sensorial',rk:'A',t:'flag',ck:1000,sensor:true,sensorLevel:2,chakraSensor:true,desc:'Custa 1.000 CK; ativa a percepção de chakra para detectar e rastrear oponentes ocultos. Concede reação nível 2 (+1 sobre a reação base 1); não soma com Dōjutsu. O alcance não está definido para este protótipo. Disponível na versão Canônica.'},
  A('gbfSasuke','Estilo Fogo: Técnica da Grande Bola de Fogo','A',{atk:50000,ck:3000,tg:15,maxTargets:15,controlledTurns:2,cd:1,elements:['fire'],esc:['cint'],desc:'Ataque de Fogo de longo alcance (ATK 50.000, CK 3.000), até 15 alvos. Ao atingir, atordoa por 2 turnos; tem 1 turno de recarga. A variante disparada pelo Susanoo não é simulada.'}),
  DRG,SUSATK,GEN_SHAR
 ]
};
const sasukeOnly=[
 {id:'sasukeWaterWalk',n:'Caminhada Aquática',rk:'S/R',t:'flag',noai:true,desc:'Técnica registrada; o protótipo 1×1 não possui movimentação aquática ou regras de campo para simulá-la.',req:()=> 'Não aplicável no combate 1×1 atual.'},
 {id:'sasukeInstantMovement',n:'Deslocamento Instantâneo (Cintilação)',rk:'S/R',t:'flag',noai:true,desc:'Representado pela opção de fuga Cintilação já existente quando a técnica adversária permite esse escape. Não cria uma ação ou custo independente.',req:()=> 'Reutiliza a evasão Cintilação existente; não é uma ativação independente.'}
];
export const SASUKE_TECHNIQUES=[...sasuke.T,...sasukeOnly,SHARINGAN_COPY];
export const SASUKE_KITS={
 sasuke:['shadowClone','generalKai','shar','mang','kai','prev','sus1','sus2','sus3','sus4','sus5','sel1','chi','rai','lan','flor','sensorSasuke','gbfSasuke','drg','susatk','genShar'],
 'sasuke-academy':['shadowClone','generalKai','gbfSasuke'],
 'sasuke-waves':['shadowClone','generalKai','gbfSasuke','shar','sasukeWaterWalk','genShar','sasukeInstantMovement','sharinganCopy']
};
SASUKE_TECHNIQUES.push({...FLOAT_TECHNIQUES.sasuke});
SASUKE_KITS.sasuke.push('flutuar');
sasuke.T=selectKit(SASUKE_TECHNIQUES,SASUKE_KITS.sasuke,'sasuke');

const sasukeAcademy={...sasuke,key:'sasuke-academy',n:'Sasuke — Academia',shadowCloneLimit:8,prideOfProdigy:true,surpriseVulnerability:true,st:{atk:4000,def:3500,hp:7000,ag:5500,ck:12000},passives:['Orgulho do Prodígio: uma vez por turno, ao acertar um ataque, 20% de chance de causar dano direto adicional ao HP equivalente a 25% do dano já causado após a mitigação normal.','Irmão do Gênio: ataques marcados como surpresa causam 25% de dano adicional a Sasuke, aplicado após a resolução da defesa.','Limite de 8 Clones das Sombras nesta fase.'],T:selectKit(SASUKE_TECHNIQUES,SASUKE_KITS['sasuke-academy'],'sasuke-academy')};
const sasukeWaves={...sasukeAcademy,key:'sasuke-waves',n:'Sasuke — País das Ondas',st:{atk:6500,def:5500,hp:11000,ag:8500,ck:18000},passives:[...sasukeAcademy.passives,'Despertar do Sharingan: uma vez por luta, se um aliado cair abaixo de 20% do HP máximo, Sasuke recupera 10% do CK máximo. Registrada, mas não aplicável no modo 1×1, que não possui aliados.','Laço Inesperado: uma vez por luta, pode coordenar um ataque com um aliado como um único ataque combinado, sem turno extra nem acerto garantido. Registrada, mas não aplicável no modo 1×1, que não possui aliados.','Caminhada Aquática: registrada; não simulada porque o protótipo não possui movimentação aquática ou regras de campo.','Deslocamento Instantâneo: usa a evasão Cintilação existente quando permitida pela técnica adversária; não é uma ação independente.'],T:selectKit(SASUKE_TECHNIQUES,SASUKE_KITS['sasuke-waves'],'sasuke-waves')};

export const sasukeVersions=[sasuke,sasukeAcademy,sasukeWaves];
export default sasuke;

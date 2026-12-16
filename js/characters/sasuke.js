import {A,needShar,SHAR,MANG,KAI,PREV,SUST,FLOR,DRG,SUSATK,GEN_SHAR,KUNAI_COMMON} from '../data/shared/techniques.js';
export default {
 key:'sasuke',n:'Sasuke Uchiha',shadowCloneLimit:8,
 passives:['Maldição do Ódio: ao chegar a 30% do HP máximo, reduz todas as recargas restantes em 1 (uma vez por luta).','Limite de 8 Clones das Sombras.','A DEF aumenta em até 50.000 conforme o HP diminui, conforme a regra já existente no protótipo.'],
 st:{atk:1e5,def:4e4,hp:8e5,ag:45e4,ck:45e4},
 T:[...KUNAI_COMMON,SHAR,MANG,KAI,PREV,...SUST,
  {id:'sel1',n:'Selo Amaldiçoado Nv.1',rk:'B',t:'mode'},
  A('chi','Chidori','A',{atk:5e4,ck:5000,elements:['lightning'],req:needShar}),
  A('rai','Raikiri','S',{atk:1e5,ck:1e4,max:6,elements:['lightning'],req:needShar}),
  A('lan','Lança Afiada de Chidori','SS',{atk:3e5,ck:1e4,elements:['lightning'],req:needShar}),FLOR,
  {id:'sensorSasuke',n:'Técnica Sensorial',rk:'A',t:'flag',ck:1000,sensor:true,sensorLevel:2,chakraSensor:true,desc:'Custa 1.000 CK; ativa a percepção de chakra para detectar e rastrear oponentes ocultos. Concede reação nível 2 (+1 sobre a reação base 1); não soma com Dōjutsu. O alcance não está definido para este protótipo. Disponível na versão Canônica.'},
  A('gbfSasuke','Estilo Fogo: Técnica da Grande Bola de Fogo','A',{atk:50000,ck:3000,tg:15,maxTargets:15,controlledTurns:2,cd:1,elements:['fire'],esc:['cint'],desc:'Ataque de Fogo de longo alcance (ATK 50.000, CK 3.000), até 15 alvos. Ao atingir, atordoa por 2 turnos; tem 1 turno de recarga. A variante disparada pelo Susanoo não é simulada.'}),
  DRG,SUSATK,GEN_SHAR
 ]
};
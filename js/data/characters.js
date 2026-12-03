// Registro central de personagens
import naruto from '../characters/naruto.js';
import sasuke from '../characters/sasuke.js';
import shisui from '../characters/shisui.js';
import itachi from '../characters/itachi.js';
import minato from '../characters/minato.js';
import {KUNAI_COMMON} from './shared/techniques.js';
import {ROCK_DOME} from './shared/techniques.js';
import {elementsOf} from '../engine/elements.js';
export const CH={};
const sharedIds=new Set(KUNAI_COMMON.map(t=>t.id));
const zeroTailCoat={id:'mantoZero',n:'Manto de Zero Caudas',rk:'B',t:'mode',ck:5000,grp:1,max:1,desc:'Uma vez por luta; ativa por até 3 turnos de Naruto. Concede +50.000 ATK/DEF/HP/AG/CK (HP atual e máximo aumentam); manutenção de 2.000 CK nos turnos após a ativação. Bloqueia Katon até Rank S e anula névoa até Rank B. Movimentação da Besta com Cauda e o efeito de névoa ainda não têm técnicas/sistema associado neste piloto.'};
const narutoWaves={...naruto,key:'naruto-waves',n:'Naruto — País das Ondas',shadowCloneLimit:12,st:{atk:4500,def:4000,hp:12000,ag:5500,ck:28000},passives:['Limite de 12 Clones das Sombras nesta fase.','As passivas Improviso Puro e Teimosia Inquebrável permanecem fora desta versão até confirmação dos efeitos.'],T:[...naruto.T.filter(t=>sharedIds.has(t.id)),zeroTailCoat]};
const sasukeAcademy={...sasuke,key:'sasuke-academy',n:'Sasuke — Academia',shadowCloneLimit:8,prideOfProdigy:true,surpriseVulnerability:true,st:{atk:4000,def:3500,hp:7000,ag:5500,ck:12000},passives:['Orgulho do Prodígio: uma vez por turno, ao acertar um ataque, 20% de chance de causar dano direto adicional ao HP equivalente a 25% do dano já causado após a mitigação normal.','Irmão do Gênio: ataques marcados como surpresa causam 25% de dano adicional a Sasuke, aplicado após a resolução da defesa.','Limite de 8 Clones das Sombras nesta fase.'],T:[...KUNAI_COMMON,sasuke.T.find(t=>t.id==='gbfSasuke')].filter(Boolean)};
for(const {key,...c} of [naruto,sasuke,narutoWaves,sasukeAcademy,shisui,itachi,minato])CH[key]=c;
for(const c of Object.values(CH))if(c.T.some(t=>elementsOf(t).includes('earth'))&&!c.T.some(t=>t.id===ROCK_DOME.id))c.T.push(ROCK_DOME);

import {A,SHAR,MANG,KAI,PREV,SUST,FLOR,GBF,DRG,SUSATK,GEN_SHAR,SHISUI_GEN,SHADOW_CLONE,GENERAL_KAI} from '../data/shared/techniques.js';
import {selectKit} from './kit-utils.js';

const shisui={
 key:'shisui',n:'Shisui Uchiha',shadowCloneLimit:2,
 passives:['Corpo Cintilante: precisa de um nível de velocidade a menos para escapar de técnicas; isso não altera a velocidade dos ataques e funciona junto com Cintilação Corporal e suas variantes.','Auto Sacrifício: ao receber um golpe fatal, remove automaticamente um olho para impedir seu roubo/uso posterior. No modo 1v1 não há aliados, ressurreição ou controle de olhos; esses efeitos não são simulados.','Limite de 2 Clones das Sombras; Clones de Rastro não compartilham esse limite.','A regra do protótipo ajusta a evasão do Taijutsu físico à velocidade do usuário.'],
 st:{atk:1e5,def:3e4,hp:6e5,ag:45e4,ck:35e4},
 T:[SHADOW_CLONE,GENERAL_KAI,SHAR,MANG,KAI,PREV,...SUST,
  {id:'tanto',n:'Empunhar Tantō',rk:'S/R',t:'flag',ag:2000,armament:true,weapon:true},
  {id:'rastro',n:'Clones de Rastro (5 turnos)',rk:'S',t:'flag',ck:7500,turns:5},
  A('seg','Transversal Cintilante: 2º Passo','S',{atk:12e4,fis:1,ag:5000,ck:1e4,cd:1,esc:['v4'],req:f=>f.on.tanto?0:'Requer Tantō'}),
  FLOR,GBF,DRG,SUSATK,GEN_SHAR,SHISUI_GEN,
  {id:'koto',n:'Kotoamatsukami (1x)',rk:'SSS',t:'koto',ck:2e4,hp:1e4,max:1,t1:false,ocular:true,desc:'Dōjutsu excepcional; sua ficha permite contornar a regra de contato visual.',req:f=>f.on.mang?0:'Requer Mangekyou'},
  A('feixe','Koto: Feixe de Luz (1x)','SSS',{atk:4e5,ck:3e4,hp:2e4,max:1,esc:[],t1:false,req:(f,o)=>f.kn?'Espere o próximo turno':f.on.koto&&o.kmark?0:'Requer Koto no alvo'}),
  A('tsu','Susanoo: Tsukumo','SSS',{atk:6e5,ck:3e4,hp:2e4,tg:25,cd:2,esc:['v3'],req:f=>f.sus>=4?0:'Requer Susanoo Corpo Completo'})
 ]
};

export const SHISUI_TECHNIQUES=shisui.T;
export const SHISUI_KITS={shisui:['shadowClone','generalKai','shar','mang','kai','prev','sus1','sus2','sus3','sus4','sus5','tanto','rastro','seg','flor','gbf','drg','susatk','genShar','shisuiGen','koto','feixe','tsu']};
shisui.T=selectKit(SHISUI_TECHNIQUES,SHISUI_KITS.shisui,'shisui');

export default shisui;

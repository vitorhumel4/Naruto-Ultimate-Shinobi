import {A,SHAR,MANG,KAI,PREV,SUST,FLOR,GBF,DRG,SUSATK,GEN_SHAR,SHISUI_GEN,SHADOW_CLONE,GENERAL_KAI,SHURIKEN_VDMS} from '../data/shared/techniques.js';
import {selectKit} from './kit-utils.js';

const shisui={
 key:'shisui',n:'Shisui Uchiha',shadowCloneLimit:2,rastroUser:true,corpoCintilante:true,autoSacrificio:true,
 passives:['Corpo Cintilante: precisa de um nível de velocidade a menos para escapar de técnicas; isso não altera a velocidade dos ataques e funciona junto com Cintilação Corporal e suas variantes.','Auto Sacrifício: ao receber um golpe fatal, remove automaticamente um olho para impedir seu roubo/uso posterior. No modo 1v1 não há aliados, ressurreição ou controle de olhos; esses efeitos não são simulados.','Limite de 2 Clones das Sombras; os 15 Clones de Rastro são independentes e não podem ser dissipados.','Clones de Rastro duram 5 turnos e têm 5 turnos de recarga após expirar; seus requisitos de escape e incompatibilidade com Susanoo Esqueleto+ são descritos na técnica.','A regra do protótipo ajusta a evasão do Taijutsu físico à velocidade do usuário.'],
 st:{atk:1e5,def:3e4,hp:6e5,ag:45e4,ck:35e4},
 T:[SHADOW_CLONE,GENERAL_KAI,SHAR,MANG,KAI,PREV,...SUST,
  {id:'tanto',n:'Empunhar Tantō',rk:'S/R',t:'equip',equipFlag:'tanto',equipLabel:'a Tantō',ag:100,armament:true,weapon:true,desc:'Arma empunhável como a Kunai: só uma Tantō fica na mão e ela é ilimitada. Empunhada, habilita o Golpe de Tantō e o Transversal Cintilante.'},
  A('tantoStrike','Golpe de Tantō','S/R',{atk:30000,fis:1,ag:2000,weapon:true,esc:['ev'],req:f=>f.on.tanto?0:'Requer Tantō empunhada',desc:'Golpe de curto alcance em um alvo: 30.000 de ATK somados ao ATK base do usuário. Custa 2.000 AG; Evasiva evita. Exige a Tantō empunhada.'}),
  {id:'rastro',n:'Clones de Rastro ×15',rk:'S',t:'flag',ck:7500,turns:5,desc:'Cria 15 clones de rastro que não podem ser dissipados e não contam como Clones das Sombras. Duram 5 turnos; ao terminar, entram em recarga por 5 turnos. Enquanto ativos, os ataques e imobilizações de Shisui exigem Sensorial ativo (nível 1+), Reação 2+ e Velocidade 3+ para escapar, além das condições específicas da técnica; requisitos mais fortes da técnica prevalecem. Não pode coexistir com Susanoo Esqueleto ou formas superiores.'},
  A('seg','Transversal Cintilante: 2º Passo','S',{atk:12e4,fis:1,ag:5000,ck:1e4,cd:1,esc:['v4'],req:f=>f.on.tanto?0:'Requer Tantō'}),
  FLOR,GBF,DRG,SUSATK,GEN_SHAR,SHISUI_GEN,
  {id:'koto',n:'Kotoamatsukami (1x)',rk:'SSS',t:'koto',ck:2e4,hp:1e4,max:1,t1:false,ocular:true,desc:'Dōjutsu excepcional; sua ficha permite contornar a regra de contato visual.',req:f=>f.on.mang?0:'Requer Mangekyou'},
  A('feixe','Koto: Feixe de Luz (1x)','SSS',{atk:4e5,ck:3e4,hp:2e4,max:1,esc:[],t1:false,req:(f,o)=>f.kn?'Espere o próximo turno':f.on.koto&&o.kmark?0:'Requer Koto no alvo'}),
  A('tsu','Susanoo: Tsukumo','SSS',{atk:6e5,ck:3e4,hp:2e4,tg:25,cd:2,esc:['v3'],req:f=>f.sus>=4?0:'Requer Susanoo Corpo Completo'}),
  SHURIKEN_VDMS
 ]
};

export const SHISUI_TECHNIQUES=shisui.T;
export const SHISUI_KITS={
 'shisui-crianca':['shar','rastro','gbf','tanto','tantoStrike','shurikenVDMS'],
 shisui:['shadowClone','generalKai','shar','mang','kai','prev','sus1','sus2','sus3','sus4','sus5','tanto','tantoStrike','rastro','seg','flor','gbf','drg','susatk','genShar','shisuiGen','koto','feixe','tsu']
};
shisui.T=selectKit(SHISUI_TECHNIQUES,SHISUI_KITS.shisui,'shisui');

// Shisui — Criança (fase 1): atributos e passiva da ficha; kit com o que já existe no jogo.
// Ainda sem implementar: Correr em Obstáculos, Caminhada Aquática e Ataque Contra Pontos Fracos.
// "Deslocamento Instantâneo" é a mesma Cintilação, que já existe como escape.
const shisuiCrianca={
 key:'shisui-crianca',n:'Shisui — Criança',shadowCloneLimit:2,passosLeves:true,rastroUser:true,
 passives:['Passos Leves: Evasiva não tem custo para Shisui Criança.','Os 15 Clones de Rastro não podem ser dissipados nem usam o limite de Clones das Sombras; duram 5 turnos e têm 5 turnos de recarga após expirar.'],
 st:{atk:5000,def:4000,hp:8500,ag:8000,ck:15000},
 T:selectKit(SHISUI_TECHNIQUES,SHISUI_KITS['shisui-crianca'],'shisui-crianca')
};
export const shisuiVersions=[shisuiCrianca];

export default shisui;

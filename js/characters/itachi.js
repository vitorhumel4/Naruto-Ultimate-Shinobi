import {CROW_TECHNIQUES} from '../data/shared/crow-techniques.js';
import {A,SHAR,MANG,KAI,PREV,SUST,FLOR,GBF,DRG,SUSATK,ESM,GEN_SHAR,SHADOW_CLONE,GENERAL_KAI} from '../data/shared/techniques.js';
import {selectKit} from './kit-utils.js';
const needMang=f=>f.on.mang?0:'Requer Mangekyou';
const ITACHI=[
 A('confNeg','Sharingan: Confusão Negativa','A',{ck:3000,atk:0,tg:5,esc:[],genjutsu:true,visual:true,ocular:true,maxTargets:1,desc:'Genjutsu visual de curto alcance. Itachi ativa o Sharingan e confunde um alvo; requer Sharingan desbloqueado.',req:f=>f.on.shar?0:'Requer Sharingan'}),
 {id:'hearing',n:'Sensoriamento Auditivo Instintivo',rk:'A',t:'flag',ck:2000,sensor:true,sensorLevel:1,req:f=>f.eyesClosed?0:'Feche os olhos para usar o Sensoriamento Auditivo Instintivo',desc:'Sensor auditivo por tempo indeterminado: concede reação nível 1 (sem somar com outros níveis), permite perceber presenças mesmo de olhos fechados e evita genjutsus visuais, surpresa e Kawarimi. Abrir os olhos desativa o sensor; o intervalo de 1 turno para reativar ainda não é automatizado.'},
 {id:'chakraMask',n:'Personificação de Chakra',rk:'A',t:'flag',ck:2000,desc:'Suprime a assinatura de chakra e burla sensores de chakra. O protótipo não modela sensores específicos nem a variante de alteração de assinatura.'},
 A('greatExplodeClone','Clone da Grande Explosão','A',{atk:100000,ck:2000,max:2,maxTargets:5,directHp:true,ignoreExternal:true,tg:5,esc:['cint'],desc:'Clone explosivo de Itachi: 100.000 de dano direto no HP, ignora armadura/DEF frontal, até 5 alvos representados por oponente e clones. 2 usos por luta; foge com Cintilação Corporal ou voo.'}),
 A('waterDragon','Projétil do Dragão de Água','A',{atk:100000,ck:5000,tg:15,maxTargets:15,elements:['water'],esc:['cint'],desc:'Dragão de água de longo alcance, até 15 alvos; no 1v1, cada Clone das Sombras pode representar um alvo adicional. Escape com Cintilação, técnicas defensivas ou equivalentes.'}),
 A('efemero','Genjutsu Efêmero','S',{atk:5000,ck:10000,tg:5,esc:[],genjutsu:true,visual:true,controlledTurns:3,maxTargets:1,cd:1,mg:true,desc:'Genjutsu por fluxo de chakra apontado pelo dedo, curto/médio alcance, sem exigir contato visual. Imobiliza por 3 turnos; escapa com telepatia de besta, Kai externo ou técnica externa de liberação.',req:needMang}),
 A('nails','Ilusão Demoníaca: Paralisia de Pregos','S',{atk:50000,ck:5000,tg:10,esc:['v1'],controlledTurns:2,supplementary:true,requiresSensorForEscape:true,escapeSensorLevel:1,escapeSpeed:1,maxTargets:5,desc:'Pregos caem sobre até 5 alvos e paralisam por 2 turnos se sobreviverem. É uma imobilização suplementar, podendo combinar com outro ataque. Escape: exige Sensorial ativo e velocidade nível I. A regra de trapaça impede o uso no primeiro turno se o alvo não cumprir os requisitos de fuga.'}),
 A('tsukuyomi','Tsukuyomi','SS',{atk:0,ck:20000,hp:20000,max:3,cd:3,tg:5,esc:[],genjutsu:true,visual:true,ocular:true,eyeSide:'left',controlledTurns:5,controlDamage:10000,maxTargets:1,mg:true,desc:'Genjutsu de Mangekyou que incapacita por até 5 turnos e causa 10.000 de dano ao HP do alvo em cada turno. Custa 20.000 CK e 20.000 HP a Itachi, 3 usos; escapes especiais da ficha ainda não estão todos simulados.',req:needMang}),
 A('izanami','Izanami','SSS',{atk:0,ck:30000,max:2,cd:3,tg:5,esc:[],genjutsu:true,ocular:true,mg:true,izanami:true,requiresShortRange:true,maxTargets:1,consumesEye:'nextAvailable',humanOnly:true,immuneKeys:['kabuto','zetsu'],noDojutsuEscape:true,susanooDefense:true,req:(f,o)=>f.turns<6?'Só pode ser usado a partir do 6º turno de Itachi':!f.on.mang?'Requer Mangekyou Sharingan ativo':(o?.human===false||['kabuto','zetsu'].includes(o?.key))?'Izanami só afeta humanos; Kabuto e Zetsu são imunes':0,desc:'Genjutsu não visual de curto alcance e sem contato visual, disponível a partir do 6º turno de Itachi. Custa 30.000 CK, uma vez por olho, com recarga de 3 turnos. Clones podem interceptar; Susanoo Corpo Completo pode defender. Se atingir, o alvo perde turnos em um loop: no início de cada turno rola d8 e escapa se o resultado for ≤1, depois ≤2 e assim sucessivamente; falha perde aquele turno. Máximo de 7 turnos perdidos. O loop não causa dano, não concede proteção e não pode ser dissipado. O primeiro uso consome o olho esquerdo (remove Tsukuyomi e invalida Susanoo) e bloqueia todas as demais técnicas Mangekyō, inclusive as do olho direito; o próprio Izanami ainda pode ser usado uma segunda vez pelo olho restante. O segundo uso consome o olho direito (remove Amaterasu e causa cegueira).'}),
 A('sonhoNegro','Sonho Negro','SS',{atk:250000,ck:15000,hp:7500,tg:5,esc:[],directHp:true,visual:true,ocular:true,eyeSide:'left',mg:true,maxTargets:1,desc:'Tsukuyomi seguido de uma grande bola de fogo; 250.000 de dano direto no HP, curto alcance, alvo único. Requer Mangekyou ativo e Tsukuyomi liberado.',req:needMang}),
 A('greatFlame','Liberação de Fogo: Grande Bola de Chamas','S',{atk:100000,ck:10500,tg:15,elements:['fire'],esc:['cint'],desc:'Grande esfera de fogo de longo alcance, 100.000 de ATK. A ficha permite que jutsus defensivos e técnicas equivalentes a evitem.'}),
 A('amaterasuDouble','Amaterasu: Camada Dupla','SSS',{atk:1000000,ilimitado:true,ck:25000,hp:10000,tg:15,maxTargets:Infinity,clearsHiraishinTerrain:true,esc:['cint'],mg:true,ocular:true,eyeSide:'right',desc:'Combinação de Amaterasu e Yasaka Magatama de longo alcance; a ficha diz que em dupla atinge todo o campo. O motor representa isso como alvos ilimitados, incluindo clones, no modo de combate atual. A ficha descreve ataque ilimitado e combo em dupla; o protótipo usa 1.000.000 como teto numérico e ainda não simula as chamas que perseguem/incineram nem o segundo combatente. Requer Susanoo Corpo Completo com Armadura (nível 5), conforme a decisão para resolver a divergência da ficha.',req:f=>f.sus>=5?0:'Requer Susanoo Corpo Completo com Armadura'}),
 {id:'yata',n:'Espelho de Yata',rk:'SSS',t:'flag',ck:20000,ag:20000,max:1,mg:true,ocular:true,desc:'Escudo espiritual frontal do Susanoo, capaz de anular ataques que atinjam sua face. Custa 20.000 CK para manifestar, 20.000 AG para empunhar e 4.000 CK por turno. Requer Susanoo ativo.',req:f=>f.sus?0:'Requer Susanoo ativo'},
 A('yasaka','Yasaka Magatama','SSS',{atk:500000,ck:10000,max:6,tg:25,passDef:true,esc:['v4'],cd:2,maxTargets:1,mg:true,ocular:true,desc:'Projétil do Susanoo que passa a DEF corporal; 500.000 ATK por magatama, até 6 projéteis/ataques, 10.000 CK por magatama. A ficha não define múltiplos alvos, então cada uso atinge 1. Escapa com defesa, dimensão, velocidade nível 4, assimilação ou intangibilidade.',req:f=>f.sus?0:'Requer Susanoo ativo'})
];
const MASSACRE={id:'massacre',n:'Massacre',rk:'Passiva',t:'massacre',instant:true,max:1,desc:'Dispara várias shurikens instantaneamente e dissipa todos os Clones das Sombras do oponente se cada clone tiver DEF de até 5.000. Uma vez por luta; não destrói clones com DEF superior a 5.000.'};

// ---------- Versões do Itachi ----------
// Passivas originais mantidas: Massacre e A fraqueza do seu jutsu... Sou eu! (o Fardo do Irmão foi removido)
const TXT_MASSACRE='Massacre: dispara shurikens instantaneamente e dissipa os Clones das Sombras com DEF de até 5.000; uma vez por luta, sem destruir clones com DEF superior.';
const TXT_BAN='A fraqueza do seu jutsu... Sou eu!: antes da luta, bane uma técnica de um único oponente, uma vez por luta; não pode banir modos, sensoriais, dōjutsus ou armamentos.';
const TXT_CLONES='Limite de 2 Clones das Sombras; clones de água e corvos não compartilham esse limite.';
// Passivas novas (compensam o CK baixo e o estilo de luta do Itachi)
const pct=v=>Math.round(v*100);
const txtEco=v=>`Economia de Chakra Uchiha: genjutsus, técnicas de Sharingan e técnicas do Mangekyō custam ${pct(v)}% menos CK.`;
const txtVisao=v=>`Visão Analítica: depois de ver uma técnica do oponente uma vez, o dano das próximas vezes que ela o acertar cai ${pct(v)}%.`;
const txtFluxo=v=>`Fluxo da Ilusão: uma vez por turno, ao prender o alvo em um genjutsu, Itachi recupera ${pct(v)}% do CK máximo.`;
const TXT_CORVOS='Dispersão em Corvos: uma vez por luta, ao ser atingido por uma técnica de alvo único (não genjutsu), Itachi se desfaz em corvos e evita o dano.';
const TXT_VONTADE='Vontade de Ferro: com menos de 40% do HP, todas as técnicas custam 30% menos CK.';
const TXT_REANIMADO='Corpo Reanimado / Fôlego Inesgotável: na condição de Edo Tensei, seu HP é regenerativo (recupera 15% do HP máximo por turno e não cai de 1 por dano comum). Na prática, um Edo Tensei só pode ser derrotado por selamentos ou ataques ilimitados.';

const ALL_T=[SHADOW_CLONE,GENERAL_KAI,SHAR,MANG,KAI,PREV,...SUST,FLOR,GBF,DRG,SUSATK,ESM,GEN_SHAR,...ITACHI,MASSACRE];

// Kit de técnicas por versão (ids do jogo). Itens da lista que ainda não existem no jogo não aparecem aqui.
const KIT_CRIANCA=['generalKai','gbf','flor'];
const KIT_ANBU=[...KIT_CRIANCA,'shadowClone','shar','genShar','kai','prev','drg','confNeg','hearing','chakraMask','greatExplodeClone','waterDragon','efemero','nails'];
const KIT_MASSACRE=[...KIT_ANBU,'mang','tsukuyomi','massacre'];
const KIT_AKATSUKI=[...KIT_MASSACRE,'sonhoNegro','greatFlame','amaterasuDouble'];
const KIT_DOENTE=[...KIT_AKATSUKI,'sus1','sus2','sus3','sus4','sus5','susatk','esm','yata','yasaka'];
const KIT_GUERRA=[...KIT_DOENTE,'izanami'];
const KIT_CANONICO=['generalKai','shadowClone','shar','mang','flor','genShar','hearing','greatExplodeClone','waterDragon','kai','gbf','drg','prev','efemero','nails','tsukuyomi','greatFlame','sus1','sus2','sus3','sus4','susatk','esm','amaterasuDouble','izanami','yasaka','yata','massacre'];
const KIT_FULL=['shadowClone','generalKai','shar','mang','kai','prev','sus1','sus2','sus3','sus4','sus5','flor','gbf','drg','susatk','esm','genShar','confNeg','hearing','chakraMask','greatExplodeClone','waterDragon','efemero','nails','tsukuyomi','izanami','sonhoNegro','greatFlame','amaterasuDouble','yata','yasaka','massacre'];
export const ITACHI_TECHNIQUES=ALL_T;
export const ITACHI_KITS={
 'itachi-crianca':KIT_CRIANCA,
 'itachi-anbu':KIT_ANBU,
 'itachi-massacre':KIT_MASSACRE,
 'itachi-akatsuki':KIT_AKATSUKI,
 'itachi-akatsuki-doente':KIT_DOENTE,
 'itachi-guerra':KIT_GUERRA,
 'itachi':KIT_CANONICO,
 'itachi-full':KIT_FULL
};

// Corvos: do Massacre Uchiha em diante.
ALL_T.push(...CROW_TECHNIQUES.map(t=>({...t})));
for(const kit of new Set([KIT_MASSACRE,KIT_AKATSUKI,KIT_DOENTE,KIT_GUERRA,KIT_CANONICO,KIT_FULL]))kit.push(...CROW_TECHNIQUES.map(t=>t.id));

const versao=(key,n,st,kit,o)=>{
 const {eco=0,visao=0,fluxo=0,massacre=false,corvos=false,ban=false,ferro=false,edo=false}=o;
 const passives=[];
 if(massacre)passives.push(TXT_MASSACRE);
 if(ban)passives.push(TXT_BAN);
 if(eco)passives.push(txtEco(eco));
 if(visao)passives.push(txtVisao(visao));
 if(fluxo)passives.push(txtFluxo(fluxo));
 if(corvos)passives.push(TXT_CORVOS);
 if(ferro)passives.push(TXT_VONTADE);
 if(edo)passives.push(TXT_REANIMADO);
 passives.push(TXT_CLONES);
 const T=selectKit(ALL_T,kit,`${key} (${n})`);
 return {key,n,shadowCloneLimit:2,passives,st,T,
  banAbility:ban,crowSub:corvos,ckEff:eco,analyticSight:visao,genjutsuFlow:fluxo,ironWill:ferro?.3:0,
  regen:edo?.15:0,reanimado:edo};
};
const S_=(atk,def,hp,ag,ck)=>({atk,def,hp,ag,ck});

// Itachi Canônico é a versão-base (key 'itachi'); as demais usam o prefixo 'itachi-'.
export const itachiVersions=[
 versao('itachi-crianca','Itachi — Criança',S_(5500,3500,7500,7000,14000),KIT_CRIANCA,{eco:.15,visao:.10}),
 versao('itachi-anbu','Itachi — Anbu',S_(25000,14000,28000,36000,85000),KIT_ANBU,{eco:.20,visao:.15,fluxo:.06}),
 versao('itachi-massacre','Itachi — Massacre Uchiha',S_(30000,16000,32000,40000,100000),KIT_MASSACRE,{eco:.25,visao:.20,fluxo:.08,massacre:true,corvos:true}),
 versao('itachi-akatsuki','Itachi — Akatsuki',S_(36000,19000,38000,44000,120000),KIT_AKATSUKI,{eco:.25,visao:.20,fluxo:.10,massacre:true,corvos:true,ban:true}),
 versao('itachi-akatsuki-doente','Itachi — Akatsuki (doente)',S_(34000,15000,26000,38000,95000),KIT_DOENTE,{eco:.25,visao:.20,fluxo:.10,massacre:true,corvos:true,ban:true,ferro:true}),
 // HP "Regenerativo" e CK "Ilimitado": HP-base 30.000 é provisório; CK 1e9 é exibido como "Ilimitado".
 versao('itachi-guerra','Itachi — Guerra (Edo Tensei)',S_(27000,12000,30000,30000,1e9),KIT_GUERRA,{visao:.20,massacre:true,corvos:true,ban:true,edo:true}),
 versao('itachi-full','Itachi — Full',S_(44000,25000,70000,50000,160000),KIT_FULL,{eco:.35,visao:.25,fluxo:.12,massacre:true,corvos:true,ban:true}),
];

export default versao('itachi','Itachi — Canônico',S_(38000,18000,35000,43000,115000),KIT_CANONICO,{eco:.30,visao:.20,fluxo:.10,massacre:true,corvos:true,ban:true,ferro:true});

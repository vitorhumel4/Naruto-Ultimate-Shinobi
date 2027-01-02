import {MOD} from './modes.js';
const b=MOD.kyu.b;
MOD.kyuMinato={n:'Modo Kurama (Minato)',power:3,b,vel:6,react:6};
MOD.kyu.immuneElements=['fire'];MOD.kyuMinato.immuneElements=['fire'];
MOD.flashDourado={n:'Flash Amarelo Dourado',b:{},vel:6,t:1,cooldown:1};
const atk=(id,n,rk,extra)=>({id,n,rk,t:'atk',...extra});
const K=Object.freeze(['kyuMinato']);
export const MINATO_NEW={
 hokage:[atk('choOdama','Super Rasengan Gigante','SS',{ck:20000,atk:350000,range:'short',cd:1,max:99,esc:['v1']})],
 guerra:[
  {id:'kyuMinato',n:'Modo de Chakra do Nove-Caudas',rk:'SSS',t:'mode',grp:1},
  {id:'flashDourado',n:'Deslocamento Instantâneo Dourado',rk:'SS',t:'mode',ck:10000,requiresActive:K},
  {id:'sensorNegativo',n:'Sensoriamento Negativo',rk:'S',t:'flag',ck:5000,sensorLevel:1},
  atk('bijudama','Bola da Besta com Cauda','SSS',{ck:100000,atk:1000000,range:'long',cd:0,maxTargets:999,tg:999,esc:[],requiresActive:K}),
  atk('miniBijudama','Mini Bijūdama','SS',{ck:50000,atk:500000,range:'long',cd:0,maxTargets:50,tg:50,esc:['v4'],requiresActive:K}),
  atk('miniContinua','Mini Bijūdama Contínua','SSS',{ck:150000,atk:1500000,range:'long',cd:0,maxTargets:999,tg:999,esc:[],requiresActive:K}),
  atk('miniBranca','Mini Bijūdama Branca','S',{ck:30000,atk:250000,range:'long',cd:0,maxTargets:50,tg:50,esc:['v4'],requiresActive:K}),
  atk('casaCaiu','Técnica da Casa Caiu','SS',{ck:10000,atk:450000,range:'long',cd:0,max:3,esc:['cint'],requiresSummon:'gamabunta'}),
  {id:'shikiFujin',n:'Shiki Fūjin (Selo do Ceifeiro da Morte)',rk:'SSS',t:'reaper',ck:50000,max:1,desc:'Exige alvo imobilizado. Sela o alvo; o usuário morre em 2 turnos.'}
 ],
 full:[
  atk('superRasengan','Super Rasengan Supergigante','SS',{ck:70000,atk:725000,range:'short',maxTargets:10,tg:10,esc:['v1']}),
  atk('balanco','Balanço Destrutivo','S',{ag:20000,atk:f=>300000+f.mx.atk,range:'medium',maxTargets:15,tg:15,cd:2,esc:['v5','air'],requiresActive:K})
 ]
};
const S=['sabio'];
MOD.overdrive={n:'Overdrive',b:{},up:{ck:1000}};
const bij=(id,n,v,up)=>{MOD[id]={n,power:3,b:{},set:v,up:{ck:up}};return{id,n,rk:'SSS',t:'mode',persistentDefense:true,defenseLayer:'external',guardDef:v,ck:id==='modoBiju'?50000:15000,requiresActive:K}};
const fx=(id,n,rk,extra)=>({id,n,rk,t:'fx',fx:id,...extra});
MINATO_NEW.hokage.push(
 fx('transferencia','Transferência de Chakra (ao parceiro, 2x2)','A',{ck:10000,cd:1}),
 fx('apagarMemoria','Técnica de Apagar Memória','S',{ck:5000,cd:1,max:2}));
MINATO_NEW.guerra.push(fx('quatroCantos','Liberação do Selo de Quatro Cantos','SS',{ck:5000,cd:1}));
MINATO_NEW.full.push(
 {id:'overdrive',n:'Estilo Raio: Overdrive',rk:'B',t:'mode',ck:3000},
 bij('cabecaBiju','Cabeça: Bijū',450000,5000),
 bij('corpoBiju','Corpo Bijū Incompleto',700000,10000),
 bij('modoBiju','Modo de Chakra da Besta com Cauda',1000000,10000),
 {id:'olharSabio',n:'Olhar Sábio',rk:'SS',t:'flag',ck:2000,sensorLevel:1,max:2,requiresActive:S},
 fx('clonesDistracao','Clones das Sombras: Distração','A',{ag:1000}),
 fx('recuperacao','Recuperação de Vitalidade (parceiro, 2x2)','SSS',{ck:20000,cd:0,requiresActive:K}),
 atk('kataImpulso','Kata do Sapo: Impulso','S',{ck:5000,ag:5000,atk:f=>f.mx.atk,range:'long',cd:0,esc:['v5'],requiresActive:S}),
 atk('revolverSapo','Estilo Vento: Revólver de Sapo','SS',{ck:40000,atk:300000,range:'medium',maxTargets:30,tg:30,esc:['air'],requiresSummon:'gamabunta'}),
 atk('comboRajin','Combo da Besta: Rajin (paralisa)','SS',{ck:10000,atk:0,range:'long',maxTargets:10,tg:10,paralyze:1,esc:[],requiresActive:K}),
 atk('comboRasengan','Combo da Besta: Rasengan','SS',{ck:20000,atk:500000,range:'short',maxTargets:10,tg:10,max:3,needsImmobile:true,esc:['cint'],requiresActive:K}));

// Senjutsu: reserva de 250.000 por luta, no máximo 25.000 por turno; 1.000 = +10.000 de ATK ou DEF.
const SENJ=[5000,10000,25000].flatMap(n=>['atk','def'].map(side=>({id:`senj_${side}_${n}`,n:`Senjutsu +${(n*10).toLocaleString('pt-BR')} ${side.toUpperCase()}`,rk:'S',t:'fx',fx:'senjutsu',amount:n,side,requiresActive:S})));
MINATO_NEW.guerra.push(...SENJ);

// Ajustes pelas fichas da Cabeça/Corpo e respostas sobre clones, Kata e Transferência.
const all=list=>MINATO_NEW[list];
const set=(list,id,extra)=>Object.assign(all(list).find(t=>t.id===id),extra);
set('guerra','bijudama',{requiresActive:['kyuMinato','cabecaBiju','corpoBiju']});
set('full','balanco',{requiresActive:['kyuMinato','corpoBiju']});
const clones=all('full');clones.splice(clones.findIndex(t=>t.id==='clonesDistracao'),1);
const transfer=[50000,100000,200000].map(n=>fx('transferencia','',"A",{ck:n,cd:1,id:`transferencia_${n}`,n:`Transferência de Chakra ${n.toLocaleString('pt-BR')} (parceiro)`}));
MINATO_NEW.hokage.push(...transfer);
MINATO_NEW.full.push(
 ...[1,2].map(n=>fx('clonesDistracao',`Clones das Sombras: Distração ×${n}`,'A',{id:`distracao${n}`,ck:500*n,decoys:n})),
 {id:'kataSapo',n:'Kata do Sapo (postura)',rk:'S',t:'flag',ck:5000,requiresActive:S},
 atk('mordidaBiju','Cabeça Bijū: Abocanhar (imobiliza)','SS',{atk:450000,range:'short',paralyze:1,cd:1,esc:['cint'],requiresActive:['cabecaBiju']}),
 atk('bijudama2m','Bola da Besta com Cauda 2M','SSS',{ck:200000,atk:2000000,range:'long',cd:0,maxTargets:999,tg:999,esc:[],requiresActive:['corpoBiju']}));
const kata=all('full').findIndex(t=>t.id==='kataImpulso');all('full').splice(kata,1);

// Lote final, com as decisões sobre barreira, refúgio, selos e apoio.
MOD.quatroSois={n:'Quatro Sóis Vermelhos',b:{},up:{ck:50000},t:5,cooldown:7};
const quatroSois={id:'quatroSois',n:'Formação dos Quatro Sóis Vermelhos (2x2)',rk:'SSS',t:'mode',needsMate:true,max:2};
MINATO_NEW.hokage.push(quatroSois);
MINATO_NEW.full.push(
 {id:'casaSecreta',n:'Casa Secreta de Minato (reação)',rk:'SSS',t:'fx',fx:'casaSecreta',ck:10000,max:3},
 fx('trigramas','Formação dos Oito Trigramas','SS',{ck:20000,ag:2000,cd:2,max:2}),
 fx('ashinaSeal','Selo de Quatro Símbolos (Ashina)','SSS',{ck:20000,ag:1000,max:1}),
 fx('influencia','Influência de Chakra da Kurama','SSS',{ck:10000,requiresActive:K}),
 fx('clonesMovimento','Clones das Sombras: Movimentação','A',{ag:1000,needsClone:true}),
 atk('hiraishinGiri','Hiraishin Giri','S',{ck:10000,ag:5000,atk:f=>f.mx.atk,range:'short',lunge:true,cd:1,esc:['cint']}));

// Cada fase herda a anterior; o Canônico só recebe o que aparece no mangá.
const CANON=['quatroSois',...SENJ.map(t=>t.id),'kyuMinato','bijudama','casaCaiu','shikiFujin'];
export function addMinatoTechniques(catalog,kits){
 const {hokage,guerra,full}=MINATO_NEW,all=[...hokage,...guerra,...full];
 const elements={overdrive:['lightning'],revolverSapo:['wind']};
 catalog.push(...all.map(t=>({...t,elements:elements[t.id]||[]})));
 const ids=list=>list.map(t=>t.id);
 kits.hokage.push(...ids(hokage));
 kits.guerra.push(...ids(hokage),...ids(guerra));
 kits.full.push(...ids(all));
 kits.canon.push(...CANON);
}

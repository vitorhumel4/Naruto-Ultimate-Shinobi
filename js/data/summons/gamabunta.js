const T=(id,n,rk,extra)=>Object.freeze({id,n,rk,t:'atk',range:'short',...extra});
const KIT=Object.freeze([
 T('gbChama','Bomba de Chamas do Óleo de Sapo','SS',{atk:500000,ck:50000,ownerCk:5000,maxTargets:30,range:'long',grp:'katon',el:'katon',cool:3}),
 T('gbDecap','Decapitação da Espada do Sapo','SS',{atk:500000,ag:25000,maxTargets:3,fis:false,cool:1}),
 T('gbChicote','Chicote do Amor (sem a prisão)','SS',{atk:200000,ag:40000,bind:3,cat:'Equipamento/Controle',range:'medium'}),
 T('gbTurbulencia','Estilo Água: Turbulência de Água','S',{atk:200000,ck:25000,maxTargets:15,range:'medium',el:'suiton',flood:true,cat:'Suplementar/Utilitário',cool:2}),
 T('gbTiro','Estilo Água: Tiro da Arma','S',{atk:150000,ck:30000,shots:3,range:'long',el:'suiton'}),
 T('gbOleo','Bomba do Óleo de Sapo','S',{atk:0,ck:10000,range:'medium',oil:2,cat:'Suplementar/Utilitário',cool:2}),
 T('gbTantou','Tantō','B',{atk:40000,ag:1000,cat:'Equipamento/Controle'}),
 T('gbTaijutsu','Taijutsu: Golpe do Sapo','B',{atk:450000,ag:5000})
]);

// Escapes conforme a ficha. A Bomba de Chamas não tem evasiva comum (subsolo, teleporte ou defesa).
const ESC={gbChama:[],gbDecap:['cint','v3'],gbChicote:['v3'],gbTurbulencia:['cint','air'],gbTiro:['cint'],gbOleo:['cint'],gbTantou:['ev','cint'],gbTaijutsu:['ev','cint']};

export default {
    species: 'toad',
    key: 'gamabunta', size: 'large',
    n: 'Gamabunta',
    rank: 'SS',
    edoTensei: false,
    interceptsArea: true,
    owners: ['naruto', 'minato'],
    summonCostCk: 15000,
    st: {atk: 450000, def: 460000, hp: 430000, ag: 400000, ck: 450000},
    waterWalk: true,
    kit: KIT.map(t => Object.freeze({...t, tg: t.maxTargets || 1, esc: ESC[t.id]})),
};

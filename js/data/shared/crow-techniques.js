const T=(id,n,extra)=>Object.freeze({id,n,rk:'S',requiresActive:Object.freeze(['crows1000']),...extra});
export const CROW_TECHNIQUES=Object.freeze([
 Object.freeze({id:'crows1000',n:'Invocação dos 1000 Corvos',rk:'S',t:'flag',crow:'mode',ck:10000,desc:'Libera as outras técnicas dos corvos.'}),
 T('crowLocate','Dispersão dos 1000 Corvos',{t:'flag',crow:'mode',ck:1000,sensorLevel:1,desc:'Localiza o inimigo; vale para o próximo ataque.'}),
 T('crowAttack','Dispersão dos 1000 Corvos Ofensivos',{t:'atk',ck:5000,atk:250000,range:'long'}),
 T('crowDistract','Dispersão dos 1000 Corvos: Imobilização',{t:'flag',crow:'distract',ck:3000,desc:'O alvo não reage ao próximo ataque.'}),
 T('crowFlight','Técnica dos 1000 Corvos: Voo',{t:'flag',crow:'mode',ck:1000,up:Object.freeze({ck:500}),flightMax:'max'})
]);

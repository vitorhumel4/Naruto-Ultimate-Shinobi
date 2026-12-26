// Nos kits Full; fica bloqueada até existirem os modos exigidos.
// Naruto: um dos modos Rikudō. Sasuke (Canônico e Boruto adulto): Rinnegan ativo.
const FLOAT_BASE={id:'flutuar',n:'Capacidade de Flutuar',rk:'A',t:'flag',ck:1000,up:Object.freeze({ck:500}),flightMax:'max'};
export const FLOAT_TECHNIQUES=Object.freeze({
 naruto:Object.freeze({...FLOAT_BASE,requiresActive:Object.freeze(['rikudoSennin','sabioSeisCaminhos','rikudoKyubi'])}),
 sasuke:Object.freeze({...FLOAT_BASE,requiresActive:Object.freeze(['rinnegan'])})
});

// Transformações e modos reutilizáveis
export const MOD={
 sabio:{n:'Modo Sábio',power:2,b:{atk:25e4,def:25e4,hp:25e4,ag:25e4,ck:25e4},t:5,react:5,cooldown:2},
 manto1:{n:'Manto de Uma Cauda',power:1,b:{atk:1e5,def:1e5,hp:1e5,ag:1e5,ck:1e5},vel:2,react:2},
 mantoZero:{n:'Manto de Zero Caudas',power:1,b:{atk:50000,def:50000,hp:50000,ag:50000,ck:50000},t:3,up:{ck:2000}},
 kyu:{n:'Modo Kurama V2',power:3,b:{atk:6e5,def:6e5,hp:6e5,ag:6e5,ck:7e5},t:8,vel:6,react:6},
 adam:{n:'Punho Adamantino',b:{atk:3e5},up:{ck:5000}},
 sel1:{n:'Selo Amaldiçoado Nv.1',b:{atk:5e4,def:5e4,ag:5e4,ck:5e4},vel:1,up:{hp:1500,ck:1500}},
 forca:{n:'Força Sobre-Humana',b:{atk:5e4,def:5e4},up:{ck:1000}}};
export const SUS=[0,{n:'Costela',d:25e4,a:2e5,ck:5000,up:{hp:1000,ck:1000},immuneElements:['fire']},{n:'Esqueleto',d:45e4,a:45e4,ck:15000,up:{hp:2000,ck:2000},immuneElements:['fire']},{n:'Parcialmente Completo',d:75e4,a:75e4,ck:20000,up:{hp:5000,ck:5000},immuneElements:['fire']},{n:'Corpo Completo',d:85e4,a:85e4,ck:25000,up:{hp:7000,ck:7000},immuneElements:['fire']},{n:'Corpo Completo c/ Armadura',d:1e6,a:1e6,ck:30000,up:{hp:9000,ck:9000},immuneElements:['fire']}];

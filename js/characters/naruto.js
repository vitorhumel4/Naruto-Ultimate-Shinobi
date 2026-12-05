import {A,KUNAI_COMMON} from '../data/shared/techniques.js';
export default {
 key:'naruto',n:'Naruto Uzumaki',shadowCloneLimit:10,
 passives:['O Menino da Profecia: desbloqueia a técnica Discurso (mantém esse nome na seleção). Discurso permite tentar uma vitória por W.O. após 25 turnos, se o alvo estiver com 50% ou menos de HP; vence com resultado de 1 a 6 em um dado de 8 faces.','Limite atual de 10 Clones das Sombras (a ficha futura prevê 200).','O protótipo ainda não aplica o bônus de rank dos clones no Modo Kurama II.'],
 st:{atk:1e5,def:4e4,hp:9e5,ag:4e5,ck:45e4},
 T:[...KUNAI_COMMON,
  A('ras','Rasengan','A',{atk:5e4,ck:5000}),A('rasg','Rasengan Gigante','S',{atk:2e5,ck:1e4,tg:3,maxTargets:3,esc:['ev','cint'],desc:'Pode atingir até 3 alvos.'}),
  A('rasFox','Rasengan da Raposa Demoníaca','S/R',{atk:f=>f.mx.atk,ck:10000,esc:['ev'],req:f=>f.on.manto1?0:'Requer Manto de Uma Cauda (a ficha prevê até 3 caudas; outras gradações não existem no protótipo)',desc:'Rasengan de 100.000 ATK que soma o bônus de ATK do Manto ativo; custa 10.000 CK e segue os escapes de um Rasengan comum.'}),
  A('nineClaw','Garra da Nove-Caudas','S/R',{atk:200000,ck:11000,ag:15000,directHp:true,fis:1,requiresShortRange:true,esc:['ev'],req:f=>f.on.manto1||f.on.kyu?0:'Requer chakra de Kurama (Manto de Uma Cauda ou Modo Kurama V2)',desc:'Garras cortantes: 200.000 de ATK mais o ATK atual de Naruto (inclui transformações), 11.000 CK e 15.000 AG; atinge diretamente o HP e pode ser evitada com Evasiva. Mutilação/perda de membros não é simulada no duelo atual.'}),
  {id:'sabio',n:'Modo Sábio',rk:'SS',t:'mode',ck:0,grp:1,desc:'Aumenta ATK, DEF, HP, AG e CK em 250.000 por 5 turnos; reação nível 5.'},
  {id:'sensorSabio',n:'Sensor Sábio',rk:'S/R',t:'flag',ck:1000,sensor:true,sensorLevel:5,req:f=>f.on.sabio?0:'Requer Modo Sábio ativo',desc:'Ativação normal separada, custa 1.000 CK e concede sensoriamento nível 5 para detectar alvos ocultos. Permanece ativo enquanto o Modo Sábio estiver ativo e é encerrado junto com ele; não pode ser usado como reação.'},
  {id:'manto1',n:'Manto de Uma Cauda',rk:'B',t:'mode',grp:1,desc:'Aumenta ATK, DEF, HP, AG e CK em 100.000; velocidade e reação nível 2.'},
  {id:'kyu',n:'Modo Kurama V2',rk:'SSS',t:'mode',grp:1,desc:'Aumenta ATK, DEF, HP e AG em 600.000 e CK em 700.000; dura 8 turnos, velocidade/reação nível 6. A melhoria de rank dos clones ainda está pendente.'},
  {id:'adam',n:'Punho Adamantino',rk:'S',t:'mode',ck:5000,desc:'Aumenta ATK em 300.000 e consome 5.000 CK por turno.'},
  A('aras','Arte Eremita: Rasengan Gigante','SS',{atk:4e5,ck:2e4,tg:10,maxTargets:10,esc:['ev','cint'],req:f=>f.on.sabio?0:'Requer Modo Sábio',desc:'Pode atingir até 10 alvos.'}),
  A('sras','Super Rasengan Gigante','SS',{atk:6e5,ck:3e4,tg:15,maxTargets:15,cd:1,esc:['cint'],desc:'Pode atingir até 15 alvos; requer 1 turno de descanso após o uso.'}),
  A('rsh','Rasenshuriken: Lâmina Espiral','SS',{atk:5e5,ck:25000,hp:15000,tg:10,elements:['wind'],esc:['cint']}),
  {id:'disc',n:'Discurso (W.O. 6 em 8)',rk:'Passiva',t:'disc',req:(f,o,G)=>G.round<25?'Só após 25 turnos':o.cur.hp>o.mx.hp/2?'Alvo precisa ter ≤50% do HP':0}
 ]
};

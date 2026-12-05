import {A,KUNAI_COMMON} from '../data/shared/techniques.js';

const attack=(id,n,rk,atk,cost={})=>A(id,n,rk,{atk,...cost});
 const guard=(id,n,rk,guardDef,cost,desc)=>({id,n,rk,t:'guard',guardDef,...cost,desc,noai:true});
const restore=(id,n,restoreValues,cost,max,desc)=>({id,n,rk:'S/R',t:'restore',restore:restoreValues,...cost,max,noai:true,desc});

const MINATO=[
         {id:'forca',n:'Força Sobre-Humana',rk:'A',t:'mode',ck:3000,grp:1,desc:'Aumenta ATK e DEF em 50.000. Custa 3.000 CK para ativar e 1.000 CK por turno. Favorece o combate de curta distância.'},
     {id:'sabio',n:'Modo Sábio',rk:'SS',t:'mode',ck:0,grp:1,modeDuration:3,desc:'Aumenta ATK, DEF, HP, AG e CK em 250.000 por 3 turnos; reação nível 5 e recarga de 2 turnos, com os mesmos bônus do Modo Sábio do Naruto.'},
     {id:'sensorSabio',n:'Sensor Sábio',rk:'S/R',t:'flag',ck:1000,sensor:true,sensorLevel:5,req:f=>f.on.sabio?0:'Requer Modo Sábio ativo',desc:'Ativação normal separada, custa 1.000 CK e concede sensoriamento nível 5 para detectar alvos ocultos. Permanece ativo enquanto o Modo Sábio estiver ativo e é encerrado junto com ele; não pode ser usado como reação.'},
     attack('rasenganMinato','Rasengan','A',50000,{ck:5000,esc:['ev'],desc:'Ataque individual básico de 50.000 ATK por 5.000 CK. O contra-ataque/defesa especial da ficha não está modelado.'}),
     attack('rasgMinato','Rasengan Gigante (Ōdama Rasengan)','A',200000,{ck:10000,esc:['ev'],desc:'Ataque individual de 200.000 ATK; custa 10.000 CK e pode ser evitado com Evasiva.'}),
     attack('chakraArm','Braços de Chakra Ofensivo','A',50000,{ck:8000,esc:['ev'],desc:'Lança um braço de chakra contra um alvo: ATK 50.000. O custo de moldar (3.000 CK) e criar (5.000 CK) é cobrado junto nesta versão; alcance/escapes adicionais da ficha não são simulados.'}),
 guard('colete','Colete','S/R',10000,{ag:2000,persistentDefense:true,defenseLayer:'body',breakOnArmament:true},'Defesa corporal persistente de 10.000; custa 2.000 AG para ativar e não exige manutenção. Soma 10.000 à DEF corporal enquanto ativo; é destruído por ataque com potência maior que sua própria DEF ou por armamento que burle esta proteção.'),
 attack('katanaMinato','Katana','S/R',15000,{ag:500,esc:['ev'],desc:'Ataque individual de 15.000 ATK; custa 500 AG.'}),
 attack('chakraBlades','Lâminas de Chakra de Konoha','S/R',10000,{ag:4000,ck:10000,esc:['ev'],desc:'Ataque individual de 10.000 ATK; custa 4.000 AG e 10.000 CK.'}),
 attack('ookiiKunai','Ōkii Kunai','S/R',20000,{ag:3000,esc:['ev'],desc:'Ataque individual de 20.000 ATK; custa 3.000 AG.'}),
 attack('throwOokiiKunai','Arremesso da Ōkii Kunai','C',20000,{ag:3000,tg:15,ranged:true,weapon:true,armament:true,esc:['ev','kaw'],desc:'Arremesso de arma a distância, 20.000 ATK; custa 3.000 AG. Evasiva ou Kawarimi podem evitar.'}),
 attack('paperBomb','Papel Bomba','S/R',20000,{ag:100,esc:['ev'],desc:'Ataque individual de 20.000 ATK; custo 100 AG. Nenhum efeito explosivo adicional é presumido.'}),
 restore('bloodPill','Pílula de Aumento de Sangue',{hp:10000,ag:10000},{ag:0},3,'Restaura até 10.000 HP e 10.000 AG atuais, sem exceder os valores máximos. Até 3 usos; a ficha não define aumento de máximos.'),
 restore('foodPill','Pílula de Comida',{ck:10000,ag:10000},{ag:0},3,'Restaura até 10.000 CK e 10.000 AG atuais, sem exceder os valores máximos. Até 3 usos; a ficha não define aumento de máximos.'),
 attack('shurikenMinato','Shuriken','S/R',5000,{ag:100,tg:15,ranged:true,weapon:true,armament:true,esc:['ev'],desc:'Arremessa um projétil; ATK 5.000 e custo 100 AG. A ficha individual usada aqui não especifica quantidade ou bloqueio.'}),
 attack('shurikenVDMS','Shuriken V.D.M.S','S/R',20000,{ag:500,tg:15,ranged:true,weapon:true,armament:true,esc:['ev'],desc:'Arremessa um projétil; ATK 20.000 e custo 500 AG.'}),
 restore('spray','Spray x5',{hp:5000},{ag:100},5,'Restaura até 5.000 HP atual, sem exceder o máximo. A notação x5 é tratada como 5 usos; custo 100 AG por uso.'),
 guard('brickDoton','Doton: Técnica da Prática do Tijolo','B',5000,{ck:1000,defenseLayer:'external',elements:['earth']},'Defesa externa de Terra reativa de 5.000; custa 1.000 CK e bloqueia apenas o golpe atual.'),
 attack('explosiveKawarimi','Kawarimi Explosivo','C',20000,{ck:700,esc:['ev'],desc:'A ficha fornece ATK 20.000 e custo 700 CK. O efeito de substituição não é presumido nesta implementação.'}),
 attack('explosivePaper','Papel da Resma Explosiva','C',15000,{ag:100,esc:['ev'],desc:'Ataque individual de 15.000 ATK; custa 100 AG.'}),
 attack('directAttack','Ataque Direto','C',1000,{ag:500,esc:['ev'],desc:'Ataque individual de 1.000 ATK; custa 500 AG.'}),
 attack('headbutt','Cabeçada','B',1000,{hp:500,ag:1000,esc:['ev'],desc:'Ataque individual de 1.000 ATK; Minato perde 500 HP e gasta 1.000 AG ao usar.'}),
 attack('fallingKick','Chute Caído','B',5000,{ag:1000,esc:['ev'],desc:'Ataque individual de 5.000 ATK; custa 1.000 AG.'}),
 attack('knee','Joelhada','B',3000,{ag:1000,esc:['ev'],desc:'Ataque individual de 3.000 ATK; custa 1.000 AG.'}),
 attack('kumade','Kumade','C',3000,{ag:1000,esc:['ev'],desc:'Ataque individual de 3.000 ATK; custa 1.000 AG.'}),
 guard('taijutsuBlock','Taijutsu: Burokkingu (Bloqueio de Taijutsu)','S/R',1000,{ag:500},'Defesa reativa de 1.000; custa 500 AG e bloqueia apenas o golpe atual.'),
 attack('teisho','Teisho','C',1000,{ag:500,esc:['ev'],desc:'Ataque individual de 1.000 ATK; custa 500 AG.'}),
 attack('fireball','Katon: Técnica da Bola de Fogo','B',20000,{ck:1000,tg:15,elements:['fire'],esc:['ev','cint'],desc:'Ataque de 20.000 ATK; custa 1.000 CK.'}),
 attack('greatFireball','Katon: Técnica da Grande Bola de Fogo','A',50000,{ck:3000,tg:15,elements:['fire'],esc:['ev','cint'],desc:'Ataque de 50.000 ATK; custa 3.000 CK.'}),
 attack('fireProjectile','Katon: Técnica do Projétil de Fogo','B',10000,{ck:1000,tg:15,elements:['fire'],esc:['ev','cint'],desc:'Ataque de 10.000 ATK; custa 1.000 CK.'}),
 guard('waterWall','Suiton: Técnica da Parede de Água','A',50000,{ck:5000,defenseLayer:'external',elements:['water']},'Defesa externa de Água reativa de 50.000; custa 5.000 CK e bloqueia apenas o golpe atual. A duração/campo da parede não são simulados.'),
 attack('waterProjectile','Suiton: Técnica do Projétil de Água','B',10000,{ck:1000,tg:15,elements:['water'],esc:['ev','cint'],desc:'Ataque de 10.000 ATK; custa 1.000 CK.'}),
 attack('windPalm','Fuuton: Palma Vendaval','B',10000,{ck:1000,tg:15,elements:['wind'],esc:['ev','cint'],desc:'Ataque de 10.000 ATK; custa 1.000 CK.'}),
 attack('windProjectile','Fuuton: Técnica do Projétil de Vento','B',10000,{ck:1000,tg:15,elements:['wind'],esc:['ev','cint'],desc:'Ataque de 10.000 ATK; custa 1.000 CK.'}),
 attack('lightningProjectile','Raiton: Técnica do Projétil de Relâmpago','B',10000,{ck:1000,tg:15,elements:['lightning'],esc:['ev','cint'],desc:'Ataque de 10.000 ATK; custa 1.000 CK.'}),
 attack('earthProjectile','Doton: Técnica do Projétil de Terra','B',10000,{ck:1000,tg:15,elements:['earth'],esc:['ev','cint'],desc:'Ataque de 10.000 ATK; custa 1.000 CK.'})
];

export default {
 key:'minato',n:'Minato Namikaze',shadowCloneLimit:2,
 passives:['Relâmpago Amarelo da Folha: Minato sempre começa a luta, independentemente da AG.','O Herói de Konoha: quando um aliado está prestes a morrer, Minato o salva por Hiraishin sem custo e sem preparação, se for possível. O protótipo é 1v1 e não simula aliados, então esse salvamento não é acionado.','Limite de 2 Clones das Sombras.'],
 st:{atk:35000,def:30000,hp:700000,ag:450000,ck:350000},
 T:[...KUNAI_COMMON,...MINATO]
};

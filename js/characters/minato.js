import {addMinatoTechniques} from '../data/shared/minato-techniques.js';
import {GAMABUNTA_TECHNIQUE} from '../data/shared/summon-techniques.js';
import {A,SHADOW_CLONE,GENERAL_KAI,SHURIKEN_VDMS} from '../data/shared/techniques.js';
import {selectKit} from './kit-utils.js';

const attack=(id,n,rk,atk,cost={})=>A(id,n,rk,{atk,...cost});
 const guard=(id,n,rk,guardDef,cost,desc)=>({id,n,rk,t:'guard',guardDef,...cost,desc,noai:true});
const restore=(id,n,restoreValues,cost,max,desc)=>({id,n,rk:'S/R',t:'restore',restore:restoreValues,...cost,max,noai:true,desc});

const MINATO=[SHADOW_CLONE,GENERAL_KAI,
			 {id:'hiraishinPrep',n:'Preparação de Terreno (Hiraishin)',rk:'SS',t:'flag',ag:1000,hiraishinPrep:true,desc:'Prepara no campo as kunai especiais que ainda estão no bolso (até 6 por luta). Custa 1.000 AG. O Hiraishin defensivo custa 5.000 CK por fuga, não depende de Reação, exige que Minato perceba o ataque e pode ser usado até 6 vezes no total. Cada fuga devolve uma kunai ao bolso. Ataques individuais mantêm as kunai no campo; apenas técnicas marcadas explicitamente como capazes de limpar o campo destroem as que ainda estiverem nele.'},
			 attack('flyingRaijinCut','Corte do Raijin Voador','SS',0,{ag:5000,ck:7000,tg:10,speed:5,fis:1,kunaiBonus:5000,needsHiraishinKunai:true,consumeHiraishinKunaiOnUse:true,hitKill:true,ilimitado:true,cd:2,esc:['ev','kaw'],allowCloseKawarimi:true,desc:'Golpe hit kill ilimitado: custa 5.000 AG e 7.000 CK, consome 1 Kunai Hiraishin e tem recarga de 2 turnos. O alvo pode usar Evasiva/Kawarimi se tiver Reação 5; defesas ativas como Susanoo ou Cúpula de Rocha anulam o hit kill e deixam apenas o dano normal de Kunai (5.000) + ATK de Minato. Pode derrotar Edo Tensei como ataque ilimitado, salvo se sobreviver ao dano normal após a exceção defensiva.'}),
			 attack('instantLightningSword','Espada Relâmpago Instantânea','B',0,{ag:500,ck:1000,tg:1,requiresShortRange:true,fis:1,needsKunai:true,kunaiBonus:5000,markHiraishinOnHit:true,esc:['ev','kaw'],allowCloseKawarimi:true,desc:'Ataque curto com Kunai empunhada: ATK atual de Minato + 5.000 da Kunai, custa 500 AG e 1.000 CK. Pode ser evitado por Evasiva/Kawarimi (Reação 1). Se uma Kunai Hiraishin ainda estiver no bolso e o golpe acertar, ela é usada para marcar o alvo; o defensor com sensorial nível 2 e Reação 2 pode perceber e evitar o ataque. Sem Kunai Hiraishin no bolso, funciona como golpe comum, sem marca.'}),
			 attack('hiraishinSeal','Selo do Deus Voador do Trovão','S',0,{ag:100,ck:1000,tg:1,seal:true,hiraishinSeal:true,noai:true,esc:['ev'],desc:'Ação isolada de curto alcance para marcar o oponente vivo: custa 100 AG e 1.000 CK, e pode ser evitada com Evasiva. A marca permanece até o fim da luta. A aplicação combinada com outro ataque e sua resposta sensorial não são simuladas pelo fluxo atual; a remoção por troca de pele não existe neste duelo.'}),
			 attack('hiraishinSecondStep','Deus Voador do Trovão — Segundo Passo','S',0,{ag:100,ck:5000,tg:15,speed:4,supplementary:true,hiraishinStep:true,consumeHiraishinKunaiOnUse:true,cd:0,desc:'Ação composta: custa 100 AG e 5.000 CK, consome 1 Kunai Hiraishin e inicia o teleporte. O alvo pode impedir a aproximação com Reação 4 + Velocidade 4. Se não escapar, escolha um ataque disponível para concluir o Segundo Passo no mesmo turno; seus custos, dano e escapes continuam valendo.'}),
			 {id:'hiraishinTransport',n:'Técnica do Deus Voador do Trovão','rk':'S','t':'flag',ck:5000,hiraishinTransport:true,noai:true,desc:'Custa 5.000 CK e teletransporta Minato até o selo persistente no oponente. A aproximação fica registrada para permitir ataques de curto alcance mesmo se a posição inicial fosse distante. O motor 1×1 não representa coordenadas, transporte de passageiros nem redirecionamento de técnicas de campo inteiro.'},
			 guard('guidedThunder','Deus Voador do Trovão: Trovão Guiado','SSS',Infinity,{ck:25000,redirectsAttacks:true},'Defesa reativa frontal de Hiraishin: custa 25.000 CK, sem teste de DEF, e só funciona contra ataques individuais que atinjam Minato pela frente. No duelo 1×1, o golpe é anulado contra Minato; não há outro alvo para representar o destino do redirecionamento. Não aumenta DEF nem funciona contra técnicas de campo inteiro.'),
		 {id:'forca',n:'Força Sobre-Humana',rk:'A',t:'mode',ck:3000,grp:1,desc:'Aumenta ATK e DEF em 50.000. Custa 3.000 CK para ativar e 1.000 CK por turno. Favorece o combate de curta distância.'},
	 {id:'sabio',n:'Modo Sábio',rk:'SS',t:'mode',ck:0,grp:1,modeDuration:3,desc:'Aumenta ATK, DEF, HP, AG e CK em 250.000 por 3 turnos; reação nível 5 e recarga de 2 turnos, com os mesmos bônus do Modo Sábio do Naruto.'},
		 {id:'sensorSabio',n:'Sensor Sábio',rk:'S/R',t:'flag',ck:1000,sensor:true,sensorLevel:5,req:f=>f.on.sabio?0:'Requer Modo Sábio ativo',desc:'Ativação normal separada, custa 1.000 CK e concede sensoriamento nível 5 para detectar alvos ocultos. Permanece ativo enquanto o Modo Sábio estiver ativo e é encerrado junto com ele; não pode ser usado como reação.'},
		 {id:'sensorMinato',n:'Técnica Sensorial',rk:'A',t:'flag',ck:1000,sensor:true,sensorLevel:2,desc:'Custa 1.000 CK; ativa a percepção de chakra para detectar e rastrear oponentes ocultos. Concede reação nível 2 (+1 sobre a reação base 1 das versões Minato); não soma com Dōjutsu. O alcance e a identificação de parentesco/vila não estão definidos para este protótipo.'},
		 {id:'sensorTerrestre',n:'Sensoriamento Terrestre',rk:'A',t:'flag',ck:2000,sensor:true,sensorLevel:1,sensorGround:true,sensorPulse:true,turns:1,req:f=>f.position==='ground'?0:'Requer contato físico com o solo',desc:'Cada pulsação custa 2.000 CK e detecta alvos ocultos no solo ou subsolo, mas não quem está voando. Exige contato físico do Minato com o solo; não aumenta a Reação. O pulso dura até o fim do ciclo atual e pode ser repetido pagando o custo novamente. A detecção de armadilhas não é simulada.'},
		 attack('shadowShurikenClone','Técnica do Clone da Sombra de Shuriken','A',150000,{ag:5000,ck:5000,tg:5,maxTargets:25,cd:1,esc:['air'],desc:'ATK 150.000, custa 5.000 AG e 5.000 CK, pode atingir até 25 alvos e tem 1 turno de recarga. O voo já ativo é representado como escape apenas contra esta técnica; defesas reativas unilaterais do motor continuam válidas. Shinra/repulsão e o combate em grupos não são simulados; a faixa curta/média é aproximada no protótipo.'}),
				 attack('superLightFoot','Super Luz do Pé','A',80000,{ag:2000,tg:1,requiresShortRange:true,fis:1,esc:['v1'],desc:'Golpe de curto alcance: ATK 80.000 mais o ATK atual de Minato (soma com Taijutsu), custa 2.000 AG e pode ser escapado com Velocidade 1. O lançamento do alvo ao ar não é simulado.'}),
				 attack('rasenganMinato','Rasengan','A',50000,{ck:5000,esc:['ev'],desc:'Ataque individual básico de 50.000 ATK por 5.000 CK. O contra-ataque/defesa especial da ficha não está modelado.'}),
				 attack('rasenganSerial','Rajada Rasengan (Rasengan Serial)','S',100000,{ck:5000,tg:15,maxTargets:2,splitDamageWithClones:true,esc:['cint','v2'],desc:'Dois Rasengan, um em cada mão. Pode concentrar os dois no mesmo alvo (100.000 ATK) ou dividir entre dois alvos (50.000 ATK para cada); no duelo 1×1, clones representam o segundo alvo. Contra um clone e o alvo real, cada um recebe um Rasengan; dois clones podem interceptar os dois. Escapa com Cintilação ou Velocidade 2+.'}),
				 attack('fourSymbolsSeal','Selo de Quatro Símbolos — Card Selamento','SSS',0,{ck:20000,tg:1,sealDiscountEligible:true,requiresShortRange:true,supplementary:true,sealFourSymbolsStart:true,escapeRequiresSensor:true,escapeSensorLevel:1,escapeMinReaction:2,esc:['ev','kaw','v1'],allowCloseKawarimi:true,t1:false,req:(f,o)=>!f.key.startsWith('minato')?'Só Minato pode usar o Selo de Quatro Símbolos':!o||o.cur.hp<=0?'Requer um alvo vivo':0,desc:'Primeira ação: Minato tenta tocar o alvo e ativa a fórmula. Custa 20.000 CK (sujeito à passiva Legado); se o alvo escapar neste contato, a sequência inteira é interrompida. Evasiva, Kawarimi ou Velocidade 1 exigem Sensorial ativo e Reação 2 ou maior. Se o contato funcionar, use Card Recipiente imediatamente no mesmo turno.'}),
				 attack('fourSymbolsVessel','Selo de Quatro Símbolos — Card Recipiente','SSS',0,{ag:1000,seal:true,sealFourSymbolsFinish:true,esc:[],t1:false,req:(f,o)=>!f.key.startsWith('minato')?'Só Minato pode usar o Selo de Quatro Símbolos':!o||o.cur.hp<=0?'Requer um alvo vivo':0,desc:'Segunda ação obrigatória no mesmo turno após o Card Selamento acertar; custa 1.000 AG e sela o inimigo no recipiente. O sucesso conta como derrota, inclusive contra Edo Tensei; não há nova janela de fuga após o contato inicial.'}),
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
 SHURIKEN_VDMS,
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

// ---------- Versões do Minato ----------
const TXT_RELAMPAGO='Relâmpago Amarelo da Folha: Minato sempre começa a luta, independentemente da AG.';
const TXT_HEROI='O Herói de Konoha: quando um aliado está prestes a morrer, Minato o salva por Hiraishin sem custo e sem preparação, se for possível. O protótipo é 1v1 e não simula aliados, então esse salvamento não é acionado.';
const TXT_REFLEXOS='Reflexos de Campo: ganha +1 de reação contra ataques que ultrapassem sua DEF.';
const TXT_PESO='Peso do Manto: +20% de ATK ao usar Kunai.';
const TXT_LEGADO='Legado: -20% de CK ao usar selamentos.';
const TXT_DETERMINACAO='Determinação do Quarto Hokage: com menos de 20% do HP total, suas técnicas exigem +1 nível de velocidade (Vell) para serem escapadas.';
const TXT_REANIMADO='Corpo Reanimado / Fôlego Inesgotável: na condição de Edo Tensei, seu HP é regenerativo (recupera 15% do HP máximo por turno e não cai de 1 por dano comum). Na prática, um Edo Tensei só pode ser derrotado por selamentos ou ataques ilimitados. Corpos Edo Tensei vêm com os demais atributos 20% mais fracos que o original.';
const TXT_CLONES='Limite de 2 Clones das Sombras.';

// Cada fase declara IDs cumulativos; técnicas Minato-only sem correspondência nas listas documentadas ficam em Full.
const KIT_JONNIN=['shadowClone','generalKai','hiraishinPrep','flyingRaijinCut','instantLightningSword','hiraishinSeal','hiraishinSecondStep','hiraishinTransport','guidedThunder','rasenganMinato','shadowShurikenClone','sensorMinato','shurikenMinato'];
const KIT_HOKAGE=[...KIT_JONNIN,'forca','rasenganSerial','rasgMinato','fourSymbolsSeal','fourSymbolsVessel','superLightFoot'];
const KIT_GUERRA=[...KIT_HOKAGE,'sabio','chakraArm','sensorTerrestre'];
const KIT_CANONICO=['shadowClone','generalKai','hiraishinPrep','hiraishinSeal','hiraishinTransport','hiraishinSecondStep','guidedThunder','flyingRaijinCut','rasenganMinato','rasenganSerial','rasgMinato','fourSymbolsSeal','fourSymbolsVessel','shadowShurikenClone','sensorMinato','sabio','chakraArm','shurikenMinato'];
const KIT_FULL=['shadowClone','generalKai','hiraishinPrep','flyingRaijinCut','instantLightningSword','hiraishinSeal','hiraishinSecondStep','hiraishinTransport','guidedThunder','forca','sabio','sensorSabio','sensorMinato','sensorTerrestre','shadowShurikenClone','superLightFoot','rasenganMinato','rasenganSerial','fourSymbolsSeal','fourSymbolsVessel','rasgMinato','chakraArm','colete','katanaMinato','chakraBlades','ookiiKunai','throwOokiiKunai','paperBomb','bloodPill','foodPill','shurikenMinato','shurikenVDMS','spray','brickDoton','explosiveKawarimi','explosivePaper','directAttack','headbutt','fallingKick','knee','kumade','taijutsuBlock','teisho','fireball','greatFireball','fireProjectile','waterWall','waterProjectile','windPalm','windProjectile','lightningProjectile','earthProjectile'];
export const MINATO_TECHNIQUES=MINATO;
addMinatoTechniques(MINATO,{hokage:KIT_HOKAGE,guerra:KIT_GUERRA,full:KIT_FULL,canon:KIT_CANONICO});

export const MINATO_KITS={
 'minato-jonnin':KIT_JONNIN,
 'minato-hokage':KIT_HOKAGE,
 'minato-guerra':KIT_GUERRA,
 'minato':KIT_CANONICO,
 'minato-full':KIT_FULL
};

MINATO_TECHNIQUES.push({...GAMABUNTA_TECHNIQUE});
for(const kit of new Set(Object.values(MINATO_KITS)))kit.push(GAMABUNTA_TECHNIQUE.id);

const versao=(key,n,st,kit,o)=>{
 const {reflexos=false,heroi=false,peso=false,legado=false,det=false,edo=false}=o;
 const passives=[TXT_RELAMPAGO];
 if(reflexos)passives.push(TXT_REFLEXOS);
 if(heroi)passives.push(TXT_HEROI);
 if(peso)passives.push(TXT_PESO);
 if(legado)passives.push(TXT_LEGADO);
 if(det)passives.push(TXT_DETERMINACAO);
 if(edo)passives.push(TXT_REANIMADO);
 passives.push(TXT_CLONES);
 const T=selectKit(MINATO,kit,`${key} (${n})`);
 return {key,n,shadowCloneLimit:2,passives,st,T,
  alwaysFirst:true,fieldReflexes:reflexos,kunaiBoost:peso?.2:0,sealDiscount:legado?.2:0,lastStand:det,
  regen:edo?.15:0,reanimado:edo};
};
const S_=(atk,def,hp,ag,ck)=>({atk,def,hp,ag,ck});

// Minato Canônico é a versão-base (key 'minato'); as demais usam o prefixo 'minato-'.
export const minatoVersions=[
 versao('minato-jonnin','Minato — Jōnin',S_(22000,18000,42000,34000,95000),KIT_JONNIN,{reflexos:true}),
 versao('minato-hokage','Minato — Hokage (antes da Kurama)',S_(34000,28000,68000,46000,150000),KIT_HOKAGE,{heroi:true,peso:true,legado:true}),
 // Edo Tensei: HP "Regenerativo" (HP-base 54.400 = 80% do Hokage) e CK "Ilimitado" (exibido assim).
 versao('minato-guerra','Minato — Guerra (Edo Tensei)',S_(27000,22000,54400,37000,1e9),KIT_GUERRA,{heroi:true,edo:true}),
 versao('minato-full','Minato — Full',S_(54000,45000,125000,64000,260000),KIT_FULL,{heroi:true}),
];

export default versao('minato','Minato — Canônico',S_(48000,40000,110000,58000,240000),KIT_CANONICO,{heroi:true,det:true});

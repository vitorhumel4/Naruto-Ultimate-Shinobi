import assert from 'node:assert/strict';
globalThis.setTimeout=()=>0;
import {CH} from '../js/data/characters.js';
import {S,mk,reactionOf,why,cooldownOf,cst,canSense,canPerceive,hasVisualContact,banEligible,chk} from '../js/engine/rules.js';
import {act,setMode,tick} from '../js/engine/effects.js';
import {endTurn,start,nextTurn,schedule,aiTurn,setBattleSpeed,remainingDelay} from '../js/engine/battle.js';
import {attack,escOpts,aiEsc} from '../js/engine/combat.js';

function duel(a='naruto',b='sasuke') {
  const player=mk(a,true,0), opponent=mk(b,false,1);
  player.turns=opponent.turns=2;
  S.G={P:[player,opponent],order:[0,1],i:0,round:2,log:[],over:0,pend:null};
  S.render=()=>{};
  S.endTurn=()=>{};
  return [player,opponent];
}

for (const key of Object.keys(CH)) {
  for (const id of ['kunai','taifis','kunaiThrow','shadowClone'])
    assert(CH[key].T.some(t=>t.id===id),`${key} precisa da técnica comum ${id}`);
}
for (const key of ['sasuke','shisui','itachi'])
  assert(CH[key].T.some(t=>t.id==='genShar'),`${key} precisa do Genjutsu Sharingan comum`);
assert(CH.shisui.T.some(t=>t.id==='shisuiGen'),'Shisui precisa da versão exclusiva de longo alcance');
for (const key of ['sasuke','itachi'])assert(!CH[key].T.some(t=>t.id==='shisuiGen'),`${key} não pode usar o genjutsu exclusivo do Shisui`);

{
  const [p,o]=duel();
  act(p,CH.naruto.T.find(t=>t.id==='kunai'),o);
  assert.equal(p.cur.ag,399900);
  assert(p.on.kunai);
  const tai=CH.naruto.T.find(t=>t.id==='taifis');
  assert.equal(tai.atk(p)+p.mx.atk+tai.kunaiBonus,p.mx.atk+5000);
}
{
  const [p,o]=duel();
  act(p,CH.naruto.T.find(t=>t.id==='kunai'),o);
  S.G.order=[1,0];S.G.i=1;
  endTurn();
  assert.equal(S.G.round,3,'fim da rodada deve avançar o contador');
  assert.equal(S.G.i,0,'turno deve voltar ao início da ordem');
  assert.equal(S.G.P[S.G.order[S.G.i]],o,'o oponente/IA deve receber o próximo turno');
  assert.equal(o.turns,3,'o contador de turno da IA deve avançar');
  assert.equal(p.on.kunai,99,'Kunai empunhada deve permanecer até ser arremessada ou a luta acabar');
}
{
  const [p,o]=duel();
  act(p,CH.naruto.T.find(t=>t.id==='kunai'),o);
  const hp=o.cur.hp;
  attack(p,o,CH.naruto.T.find(t=>t.id==='kunaiThrow'));
  assert.equal(o.cur.hp,hp-5000,'Kunai deve ignorar DEF corporal');
  assert(!p.on.kunai,'arremesso deve consumir a Kunai empunhada');
  const [p2,o2]=duel();act(p2,CH.naruto.T.find(t=>t.id==='kunai'),o2);o2.sus=1;const hp2=o2.cur.hp;attack(p2,o2,CH.naruto.T.find(t=>t.id==='kunaiThrow'));assert.equal(o2.cur.hp,hp2,'defesa externa deve bloquear Kunai quando sua DEF supera o ataque');
}
{
  const [p,o]=duel();o.on.sensor=99;
  const ranged={id:'test',n:'Teste de longo alcance',t:'atk',atk:1000,tg:15,speed:1,esc:['ev']};
  const kaw=escOpts(p,o,ranged).find(x=>x.n==='Kawarimi');assert(kaw);assert.equal(kaw.cost,500);assert.equal(kaw.ag,undefined);
  o.h=true;attack(p,o,ranged);const choice=S.G.pend.opts.find(x=>x.n==='Kawarimi');const ck=o.cur.ck,ag=o.cur.ag;S.G.pend.cb(choice);assert.equal(o.cur.ck,ck-500);assert.equal(o.cur.ag,ag);assert.equal(o.use.kaw,1);
  o.use.kaw=5;
  assert(!escOpts(p,o,ranged).some(x=>x.n==='Kawarimi'));
}
{
  const [p,o]=duel();o.cloneCount=2;
  attack(p,o,{id:'hit',n:'Ataque de teste',t:'atk',atk:10000,tg:1,speed:1,esc:['ev']});
  assert.equal(o.cloneCount,1);
  assert.equal(o.cur.hp,o.mx.hp,'clone intercepta o ataque');
}
{
  const [p,o]=duel();o.on.shar=99;
  assert.equal(reactionOf(o),3);
  assert(escOpts(p,o,{id:'hit',n:'Teste',t:'atk',atk:10000,tg:1,speed:4,esc:['ev']}).every(x=>x.n!=='Evasiva'));
}
{
  const [p,o]=duel('sasuke','itachi');o.on.mang=99;
  const choices=escOpts(p,o,{id:'hit',n:'Teste',t:'atk',atk:100000,tg:1,speed:1,esc:['ev']});
  assert(choices.some(x=>x.kind==='defense'&&x.tech.t==='sus'));
  assert(!escOpts(p,o,{id:'low',n:'Golpe já bloqueado',t:'atk',atk:1000,tg:1,speed:1,esc:['ev']}).some(x=>x.kind==='defense'), 'não deve gastar defesa quando o golpe já não supera a DEF corporal');
  o.h=true;attack(p,o,{id:'hit',n:'Golpe',t:'atk',atk:100000,tg:1,speed:1,esc:['ev']});
  const sus= S.G.pend.opts.find(x=>x.kind==='defense'&&x.tech.t==='sus');
  assert(sus,'reação deve permitir escolher Susanoo');const hp=o.cur.hp;S.G.pend.cb(sus);
  assert.equal(o.sus,sus.tech.s);assert.equal(o.cur.hp,hp,'Susanoo deve barrar o golpe se sua DEF for suficiente');
}
{
  const [p,o]=duel('sasuke','naruto');o.on.sensor=99;
  const strike={id:'hit',n:'Golpe',t:'atk',atk:100000,tg:1,speed:1,esc:['ev']};
  assert(escOpts(p,o,strike).some(x=>x.kind==='defense'&&x.tech.id==='sabio'),'Modo Sábio deve aparecer se sua DEF impede o golpe');
  o.h=true;attack(p,o,strike);const mode=S.G.pend.opts.find(x=>x.kind==='defense'&&x.tech.id==='sabio');
  const hp=o.cur.hp;S.G.pend.cb(mode);assert(o.cur.hp>hp,'modo deve aumentar HP base ao ser ativado como reação');assert.equal(o.cur.hp,hp+250000);
}
{
  const [p,o]=duel('sasuke','naruto');o.on.sensor=99;o.h=true;
  const strike={id:'lethal',n:'Golpe pesado',t:'atk',atk:500000,tg:1,speed:1,esc:['ev']};
  attack(p,o,strike);const mode=S.G.pend.opts.find(x=>x.kind==='defense'&&x.tech.id==='sabio');
  assert(mode,'modo deve ser oferecido quando o HP extra evita a derrota');
  S.G.pend.cb(mode);assert(o.cur.hp>0,'HP extra deve permitir sobreviver ao golpe');
}
{
  const [p,o]=duel();
  attack(p,o,{id:'gen',n:'Genjutsu de teste',t:'atk',atk:0,ck:0,tg:15,speed:1,genjutsu:true,visual:true,esc:[]});
  assert.equal(o.on.surprised,2,'Genjutsu deve aplicar vulnerabilidade por duas rodadas');
  const hp=o.cur.hp;
  attack(p,o,{id:'low',n:'Ataque menor que a DEF',t:'atk',atk:10000,tg:1,speed:1,esc:['ev']});
  assert.equal(o.cur.hp,hp-10000,'alvo sob Genjutsu recebe dano direto no HP');
}
{
  const t=CH.itachi.T.find(x=>x.id==='genShar');
  assert.equal(t.rk,'A');assert.equal(t.ck,1000);assert.equal(t.maxTargets,3);assert.equal(t.tg,5);assert.equal(t.genjutsuBoostMax,50000);assert.equal(t.vulnerableTurns,1);
  const [p,o]=duel('sasuke','itachi');p.on.shar=99;o.on.shar=99;o.h=true;
  const boosted={...t,ck:12000};const opts=escOpts(p,o,boosted);const kai=opts.find(x=>x.kind==='genjutsu-kai');assert(kai,'Sharingan ativo deve permitir escolher Genjutsu no Kai');assert.equal(kai.cost,12001,'Kai precisa exceder o CK investido');
  const ck=o.cur.ck;o.cloneCount=1;attack(p,o,boosted);const pending=S.G.pend.opts.find(x=>x.kind==='genjutsu-kai');assert(pending);S.G.pend.cb({...pending,cost:15000});assert.equal(o.cur.ck,ck-15000);assert.equal(o.on.surprised,undefined,'Kai superior evita o genjutsu');assert.equal(o.cloneCount,0,'clone interceptado pelo Genjutsu dissipa mesmo quando o alvo principal escapa');
}
{
  const [p,o]=duel('itachi','sasuke');o.cloneCount=2;
  const t=CH.itachi.T.find(x=>x.id==='genShar');attack(p,o,{...t,ck:2000});
  assert.equal(o.cloneCount,0,'cada clone intercepta individualmente um dos alvos da técnica');assert.equal(o.on.surprised,2,'com alvo restante, efeito cobre uma oportunidade de ataque e a descrição informa duração de 1 turno');
  const [p2,o2]=duel('itachi','sasuke');o2.cloneCount=3;attack(p2,o2,{...t,ck:1000});assert.equal(o2.on.surprised,undefined,'três clones interceptam os três alvos sem atingir o personagem');
}
{
  const [p,o]=duel('itachi','sasuke'),t=CH.itachi.T.find(x=>x.id==='genShar');
  attack(p,o,{...t,ck:1000});assert.equal(o.on.surprised,2);tick();assert.equal(o.on.surprised,1,'o estado permanece até a oportunidade de ataque seguinte');
  p.atk=0;const hp=o.cur.hp;attack(p,o,{id:'follow',n:'Ataque subsequente',t:'atk',atk:10000,tg:1,esc:[]});assert.equal(o.cur.hp,hp-10000,'o alvo marcado sofre dano direto no HP durante a oportunidade');tick();assert.equal(o.on.surprised,undefined,'a vulnerabilidade termina depois da oportunidade de ataque');
}
{
  const limits={naruto:10,sasuke:8,shisui:2,itachi:2};
  for(const [key,n] of Object.entries(limits))assert.equal(mk(key,true,0).cloneLimit,n,`${key} deve ter limite próprio de clones`);
  const [p,o]=duel('itachi','naruto'),clone=CH.itachi.T.find(t=>t.t==='clone');
  assert.equal(why(p,o,{...clone,count:2}),'', 'Itachi deve poder criar seus dois clones juntos');
  act(p,{...clone,count:2},o);assert.equal(p.cloneCount,2);assert.equal(p.cur.ck,299000);
  assert.match(why(p,o,{...clone,count:1}),/Limite/,'não deve exceder o limite de clones');
  assert.equal(p.cloneLimit,2,'outros tipos de clones não aumentam nem consomem este limite');
}
{
  const [p,o]=duel();o.cloneCount=2;
  attack(p,o,{id:'area',n:'Técnica em área',t:'atk',rk:'A',atk:100000,tg:1,maxTargets:3,speed:1,esc:[]});
  assert.equal(o.cloneCount,0,'cada clone representa um dos alvos da técnica em área');
  assert.equal(o.cur.hp,o.mx.hp-100000,'além dos clones, o alvo principal também é atingido quando há alvo restante');
}
{
  const [p,o]=duel();
  for(const [rk,cd] of [['S',1],['SS',2],['SSS',3]])assert.equal(cooldownOf({rk}),cd,`cooldown padrão de rank ${rk}`);
  assert.equal(cooldownOf({rk:'SSS',cd:2}),2,'cooldown explícito prevalece sobre o padrão');
  attack(p,o,{id:'rankS',n:'Ataque S',t:'atk',rk:'S',atk:1,tg:1,esc:[]});assert.equal(p.cd.rankS,2,'1 turno de cooldown mantém a técnica indisponível até passar o próximo turno do usuário');
  attack(p,o,{id:'rankSSS',n:'Ataque SSS com ficha',t:'atk',rk:'SSS',cd:2,atk:1,tg:1,esc:[]});assert.equal(p.cd.rankSSS,3);
}
{
  const [p,o]=duel('sasuke','naruto'),strike={id:'hit',n:'Golpe',t:'atk',atk:500000,tg:1,speed:1,esc:['ev']};
  setMode(o,'manto1',1);const opts=escOpts(p,o,strike);
  assert(!opts.some(x=>x.tech?.id==='manto1'),'não oferece o modo já ativo');
  assert(!opts.some(x=>x.tech?.id==='sabio')||opts.some(x=>x.tech?.id==='kyu'),'não pode oferecer modo inferior ou repetido');
  assert(opts.some(x=>x.tech?.id==='kyu'),'modo superior pode ser reação quando salva de dano');
  setMode(o,'manto1',0);setMode(o,'sabio',1);const stronger=escOpts(p,o,strike);
  assert(!stronger.some(x=>x.tech?.id==='sabio'||x.tech?.id==='manto1'),'não oferece modo ativo nem inferior');
}
{
  const [p,o]=duel('sasuke','itachi');o.h=true;o.sus=1;o.on.sensor=99;
  const strike={id:'hit',n:'Golpe frontal',t:'atk',atk:300000,tg:1,speed:1,esc:[]};attack(p,o,strike);
  const yata=S.G.pend.opts.find(x=>x.kind==='yata-activate');assert(yata,'Yata deve poder ser ativado como reação');
  const hp=o.cur.hp;S.G.pend.cb(yata);assert.equal(o.cur.hp,hp);assert(o.on.yata);assert.equal(o.cur.ck,280000);assert.equal(o.cur.ag,330000);
}
{
  S.SEL.cpu=true;S.SEL.me='naruto';S.SEL.ai='sasuke';start();
  assert.equal(S.G.cpuMode,true);assert.equal(!!S.G.P[0].h,false);assert.equal(!!S.G.P[1].h,false,'CPU x CPU deve atribuir ambos os turnos à IA');
  assert.equal(S.G.speed,S.SEL.speed);S.G=null;S.SEL.cpu=false;
}
{
  const [p,o]=duel('itachi','naruto'),double=CH.itachi.T.find(t=>t.id==='amaterasuDouble');
  p.sus=4;assert.match(why(p,o,double),/Corpo Completo com Armadura/,'Amaterasu: Camada Dupla deve exigir a forma de armadura');
  p.sus=5;assert.equal(why(p,o,double),'','Susanoo Corpo Completo com Armadura deve satisfazer o requisito');
}
{
  const [p,o]=duel();o.mx.def=100000;
  attack(p,o,{id:'stun',n:'Paralisia de teste',t:'atk',atk:50000,tg:5,speed:1,esc:[],controlledTurns:2});
  assert.equal(o.cur.hp,o.mx.hp,'golpe abaixo da DEF não deve causar dano');
  assert.equal(o.controlled,0,'efeito de paralisia que exige acerto não se aplica se não há dano');
}
{
  const [p,o]=duel('sasuke','itachi');o.on.yata=99;o.on.sensor=99;o.diff=2;
  const opts=escOpts(p,o,{id:'front',n:'Golpe frontal',t:'atk',atk:100000,tg:1,speed:1,esc:[]});
  const yata=opts.find(x=>x.kind==='yata');assert(yata,'Yata ativo deve aparecer como reação frontal');
  assert.equal(aiEsc(o,opts,100000),yata,'a IA deve selecionar o bloqueio gratuito do Yata ativo');
}
{
  const originalSet=globalThis.setTimeout,originalClear=globalThis.clearTimeout,delays=[];
  globalThis.setTimeout=(fn,ms)=>{delays.push(ms);return delays.length};globalThis.clearTimeout=()=>{};
  S.G={speed:1,paused:false,timer:0,pendingFn:null,delay:0};schedule(()=>{},800);
  assert.equal(delays.at(-1),800);setBattleSpeed(4);
  assert(delays.at(-1)<=200&&delays.at(-1)>0,'mudar para 4× deve reagendar o timer em andamento');
  const remaining=remainingDelay(S.G);clearTimeout(S.G.timer);S.G.timer=0;S.G.paused=true;S.G.remainingMs=remaining;
  setBattleSpeed(2);S.G.paused=false;schedule(S.G.pendingFn,S.G.remainingMs);
  assert(delays.at(-1)<=remaining/2+1,'retomar em 2× deve usar o tempo restante e a velocidade nova');
  globalThis.setTimeout=originalSet;globalThis.clearTimeout=originalClear;S.G=null;
}

{
  const expected={naruto:900000,sasuke:800000,shisui:600000,itachi:500000};
  for(const [key,hp] of Object.entries(expected)){
    assert.equal(CH[key].st.hp,hp,`${key} deve ter HP base dobrado`);
    assert.equal(reactionOf(mk(key,true,0)),0,`${key} começa com reação 0`);
  }
}
{
  const [p,o]=duel(),sensor=CH.naruto.T.find(t=>t.id==='sensor');
  assert.equal(reactionOf(p),0);
  assert.equal(canSense(p),false);
  act(p,sensor,o);
  assert.equal(reactionOf(p),1,'Sensorial comum concede reação 1');
  assert.equal(canSense(p),true);
  o.hidden=true;
  assert.equal(why(p,o,{id:'hiddenHit',n:'Ataque ao oculto',t:'atk',atk:1000,speed:1,esc:['ev']}),'','Sensorial permite localizar o oponente oculto');
  act(p,sensor,o);
  assert.match(why(p,o,{id:'hiddenHit',n:'Ataque ao oculto',t:'atk',atk:1000,speed:1,esc:['ev']}),/sensorial/,'sem Sensorial não pode localizar oponente oculto');
  o.hidden=false;
  assert.equal(reactionOf(p),0,'Sensorial é desativável e volta à reação base');
  assert.equal(banEligible(sensor),false,'Sensorial não pode ser banido');
  assert.equal(banEligible(CH.naruto.T.find(t=>t.id==='kunai')),false,'armamento não pode ser banido');
  assert.equal(banEligible(CH.naruto.T.find(t=>t.id==='shadowClone')),true,'clones não são categoria proibida para o ban');
  assert.equal(banEligible(CH.itachi.T.find(t=>t.id==='hearing')),false,'Sensoriamento Auditivo não pode ser banido');
  assert.equal(banEligible(CH.shisui.T.find(t=>t.id==='tanto')),false,'Tantō é armamento e não pode ser banida');
}
{
  const [p,o]=duel(),strike={id:'hiddenAttack',n:'Ataque oculto',t:'atk',atk:1000,speed:1,esc:['ev']};
  p.hidden=true;
  assert.equal(escOpts(p,o,strike).length,0,'sem perceber/localizar o atacante oculto, não há reação');
  o.on.sensor=99;
  assert(escOpts(p,o,strike).some(x=>x.kind==='escape'),'Sensorial ativo permite reagir a um atacante oculto');
  const [u,v]=duel('shisui','naruto'),visual=CH.shisui.T.find(t=>t.id==='shisuiGen');u.position='air';
  assert.match(why(u,v,visual),/contato visual/,'voo impede genjutsu visual sem exceção explícita');
  assert.equal(hasVisualContact(u,v,{id:'koto'}),true,'Kotoamatsukami contorna o requisito de contato visual');
  u.position='ground';u.eyesClosed=true;
  assert.equal(hasVisualContact(u,v,visual),false,'olhos fechados impedem contato visual para Genjutsu');
  const [it,op]=duel('itachi','naruto'),hearing=CH.itachi.T.find(t=>t.id==='hearing');
  assert.match(why(it,op,hearing),/Feche os olhos/);
  it.eyesClosed=true;assert.equal(why(it,op,hearing),'');act(it,hearing,op);assert(canSense(it),'Sensoriamento Auditivo percebe presenças com os olhos fechados');
  assert.equal(reactionOf(it),1,'Sensoriamento Auditivo concede reação nível 1 conforme esclarecimento do jogador');it.on.shar=99;assert.equal(reactionOf(it),3,'sensor auditivo não soma com Sharingan; prevalece o nível mais alto');
}
{
  const [p,o]=duel('naruto','shisui'),strike={id:'speedHit',n:'Ataque de velocidade',t:'atk',atk:1000,speed:1,esc:['v3']};
  o.speed=2;
  assert(!escOpts(p,o,strike).some(x=>x.kind==='escape'),'sem reação suficiente, velocidade não permite reação');
  o.on.sensor=99;
  assert(escOpts(p,o,strike).some(x=>x.kind==='escape'&&x.n==='Velocidade 3'),'Corpo Cintilante reduz em 1 o nível de velocidade de fuga');
}
{
  const [p,o]=duel('itachi','naruto'),shar=CH.itachi.T.find(t=>t.id==='shar'),sensor=CH.itachi.T.find(t=>t.id==='sensor');
  act(p,sensor,o);act(p,shar,o);
  assert.equal(reactionOf(p),3,'Sensorial comum não soma com o nível do Sharingan');
  tick();assert(p.on.shar,'dōjutsu ocular permanece ativo sem duração/ manutenção explícita');
  act(p,shar,o);assert.equal(p.on.shar,undefined,'dōjutsu pode ser desativado');
  o.eyesLost=2;o.on.shar=99;
  assert.equal(reactionOf(o),0,'cegueira total remove reação ocular');
  assert.equal(canPerceive(p,o),false,'sem visão ou sensorial, o alvo cego não localiza o ataque');
  o.on.sensor=99;assert.equal(canPerceive(p,o),true,'Sensorial permite perceber ataques mesmo cego');
}
{
  const [p,o]=duel('itachi','sasuke'),mg=CH.itachi.T.find(t=>t.id==='tsukuyomi');
  assert.equal(cst(p,mg,'hp'),40000,'Fardo do Irmão dobra o HP pago ao usar técnica Mangekyō');
  assert.equal(cst(p,{hp:20000},'hp'),20000,'técnica sem marca Mangekyō não tem custo de HP dobrado');
  o.cloneCount=2;o.cloneDef=5000;
  const massacre=CH.itachi.T.find(t=>t.id==='massacre');
  assert.equal(why(p,o,massacre),'');act(p,massacre,o);
  assert.equal(o.cloneCount,0,'Massacre dissipa clones com DEF até 5.000');
  o.cloneCount=1;o.cloneDef=5001;
  assert.match(why(p,o,massacre),/acima de 5.000/,'Massacre não dissipa clones com DEF superior a 5.000');
}
{
  const [p,o]=duel('sasuke','naruto');p.cur.hp=p.mx.hp*.3;p.cd.test=1;
  assert.equal(S.G.over,0);chk();
  assert.equal(p.cd.test,0,'Maldição do Ódio reduz recarga em 1 ao atingir 30% de HP');
  assert.equal(p.hate,1);
}
{
  const [p,o]=duel('shisui','naruto');p.cur.hp=0;
  chk();
  assert.equal(p.eyesLost,1,'Auto Sacrifício remove um olho ao receber golpe fatal');
  assert.equal(p.mangEyeLost,true,'perder o olho invalida Susanoo');
  assert.equal(p.sus,0);
}
{
  const [p,o]=duel('itachi','sasuke');
  o.bannedTechniqueId='ras';
  assert.match(why(o,p,CH.naruto.T.find(t=>t.id==='ras')),/Banida/,'técnica selecionada antes do combate fica indisponível');
}
{
  const [p,o]=duel('itachi','sasuke');S.SEL.me='itachi';S.SEL.ai='naruto';S.SEL.d=1;S.SEL.cpu=false;S.SEL.banTechnique='ras';
  start();
  assert.equal(S.G.P[1].bannedTechniqueId,'ras','ban pré-luta é aplicado ao oponente selecionado');
  S.G=null;S.SEL.me='naruto';S.SEL.ai='sasuke';S.SEL.banTechnique='';
}
{
  const [p,o]=duel('itachi','sasuke');
  const gen={id:'genSupplement',n:'Genjutsu suplementar',t:'atk',atk:0,ck:0,speed:1,esc:[],genjutsu:true};
  const control={id:'bind',n:'Imobilização suplementar',t:'atk',atk:0,ck:0,speed:1,esc:[],controlledTurns:1};
  attack(p,o,gen);
  assert.equal(p.atk,0,'Genjutsu suplementar não consome o ataque principal');
  assert.equal(p.genjutsuUsed,1);
  assert.match(why(p,o,{...gen,id:'secondGen'}),/Genjutsu neste turno/,'limita a um Genjutsu por turno');
  assert.equal(why(p,o,{id:'physical',n:'Ataque',t:'atk',atk:1000,speed:1,esc:[]}), '','Genjutsu permite combinar com ataque principal');
  const [p2,o2]=duel();attack(p2,o2,control);
  assert.equal(p2.atk,0,'imobilização não genjutsu também é suplementar');
  assert.equal(o2.controlled,1);
  o2.immobilizedThisTurn=true;
  assert.match(why(o2,p2,{id:'slow',n:'Técnica com selos',t:'flag',ck:0}),/Imobilizado/);
  assert.equal(why(o2,p2,{id:'instant',n:'Instantânea',t:'flag',instant:true}), '');
}
{
  const [f,o]=duel('shisui','naruto');f.h=false;o.h=true;f.diff=2;S.G.order=[0,1];S.G.i=0;
  const random=Math.random;Math.random=()=>0;
  try{aiTurn(f,o)}finally{Math.random=random}
  assert.equal(f.on.rastro,undefined,'IA Difícil não deve ativar Clones de Rastro sem ataque físico válido/plano');
  S.G=null;
}


{
  assert.deepEqual(CH.minato.st,{atk:35000,def:30000,hp:700000,ag:450000,ck:350000});
  assert.equal(CH.minato.shadowCloneLimit,2);
  assert.equal(reactionOf(mk('minato',true,0)),0);
  const [p,o]=duel('minato','naruto');
  const strength=CH.minato.T.find(t=>t.id==='forca');act(p,strength,o);
  assert.equal(p.mx.atk,85000);assert.equal(p.mx.def,80000);assert.equal(p.cur.ck,347000);
  assert.equal(p.on.forca,99);
}
{
  S.SEL.me='naruto';S.SEL.ai='minato';S.SEL.d=1;S.SEL.cpu=false;S.SEL.banTechnique='';
  start();assert.equal(S.G.order[0],1,'Relâmpago Amarelo faz Minato começar mesmo com menos AG');
  S.G=null;S.SEL.me='naruto';S.SEL.ai='sasuke';
}
{
  const [p,o]=duel('naruto','minato');o.h=true;o.on.sensor=99;
  const strike={id:'testMinatoGuard',n:'Golpe de 35 mil',t:'atk',atk:35000,speed:1,esc:[]};
  const choices=escOpts(p,o,strike),coat=choices.find(x=>x.kind==='guard'&&x.tech.id==='colete');
  assert(coat,'Colete deve ser oferecido quando impede o golpe');
  const hp=o.cur.hp,ag=o.cur.ag;attack(p,o,strike);const pending=S.G.pend.opts.find(x=>x.kind==='guard'&&x.tech.id==='colete');
  assert(pending);S.G.pend.cb(pending);assert.equal(o.cur.hp,hp);assert.equal(o.cur.ag,ag-2000);
  const weak={id:'testWeak',n:'Golpe fraco',t:'atk',atk:20000,speed:1,esc:[]};
  assert(!escOpts(p,o,weak).some(x=>x.kind==='guard'),'não oferecer defesa quando DEF base já impede o golpe');
}
{
  const [p,o]=duel('minato','naruto'),pill=CH.minato.T.find(t=>t.id==='bloodPill');
  p.cur.hp=p.mx.hp-5000;p.cur.ag=p.mx.ag-3000;act(p,pill,o);
  assert.equal(p.cur.hp,p.mx.hp);assert.equal(p.cur.ag,p.mx.ag);
  assert.equal(p.use.bloodPill,1);
}
{
  const [p,o]=duel('minato','naruto'),head=CH.minato.T.find(t=>t.id==='headbutt');const hp=p.cur.hp,ag=p.cur.ag;attack(p,o,head);assert.equal(p.cur.hp,hp-500,'Cabeçada custa 500 HP do Minato');assert.equal(p.cur.ag,ag-1000,'Cabeçada custa 1.000 AG');
}


{
  const [p,o]=duel('itachi','naruto');p.sus=3;p.on.shar=99;
  const first={id:'eyeTestLeft',n:'Técnica de teste ocular',rk:'A',t:'atk',atk:0,speed:1,esc:[],genjutsu:true,consumesEye:true,eyeSide:'left',mg:true};
  attack(p,o,first);assert.equal(p.eyes.left,false);assert.equal(p.mangEyeLost,true);assert.equal(p.sus,0,'perder um Mangekyō invalida Susanoo');
  p.genjutsuUsed=0;
  attack(p,o,{...first,id:'eyeTestRight',eyeSide:'right'});assert.equal(p.eyesLost,2);assert(p.on.blind,'perder o segundo olho causa cegueira');
}


{
  const [itachi,target]=duel('itachi','naruto'),t=CH.itachi.T.find(x=>x.id==='izanami');
  assert(t,'Izanami deve estar no catálogo de Itachi');assert.equal(t.rk,'SSS');assert.equal(t.ck,30000);assert.equal(t.tg,5);assert.equal(t.max,2);assert.equal(t.cd,3);assert.equal(t.visual,undefined,'Izanami não exige contato visual');
  itachi.on.mang=99;itachi.turns=5;assert.match(why(itachi,target,t),/6º turno/);
  itachi.turns=6;assert.equal(why(itachi,target,t),'','Izanami pode ser usado após o 5º turno com Mangekyō ativo');target.position='air';assert.match(why(itachi,target,t),/curto alcance/);target.position='ground';
  target.key='kabuto';assert.match(why(itachi,target,t),/Kabuto e Zetsu são imunes/);target.key='naruto';target.human=false;assert.match(why(itachi,target,t),/só afeta humanos/);target.human=undefined;
}
{
  const [itachi,target]=duel('itachi','naruto'),t=CH.itachi.T.find(x=>x.id==='izanami');
  itachi.turns=6;itachi.on.mang=99;itachi.sus=5;target.on.shar=99;target.on.rinnegan=99;
  const hp=target.cur.hp;attack(itachi,target,t);
  assert.equal(itachi.eyes.left,false,'primeiro Izanami consome o olho esquerdo');assert.equal(itachi.sus,0,'perder o Mangekyō invalida Susanoo');assert(itachi.mangEyeLost);
  assert(target.izanamiTrapped,'Sharingan/Rinnegan não imunizam contra Izanami');assert.equal(target.cur.hp,hp,'Izanami não causa dano');assert.equal(target.on.surprised,undefined,'Izanami não dá proteção/vulnerabilidade genérica');
  assert.match(why(itachi,target,t),/Genjutsu neste turno/);itachi.genjutsuUsed=0;assert.match(why(itachi,target,t),/Recarga/);
  assert.match(why(itachi,target,CH.itachi.T.find(x=>x.id==='tsukuyomi')),/Olho left perdido/);
  assert.match(why(itachi,target,CH.itachi.T.find(x=>x.id==='efemero')),/demais técnicas do Mangekyō/,'bloqueia técnica Mangekyō sem lado ocular explícito');
  assert.match(why(itachi,target,CH.itachi.T.find(x=>x.id==='amaterasuDouble')),/demais técnicas do Mangekyō/,'bloqueia também a técnica ligada ao olho direito após o primeiro uso');
  assert(!escOpts(itachi,target,t).some(x=>x.kind==='genjutsu-kai'),'Kai não é escape de Izanami');
  for(let i=0;i<3;i++)tick();assert.match(why(itachi,target,t),/Recarga/,'Izanami permanece em recarga durante três turnos');tick();assert.equal(why(itachi,target,t),'','Izanami volta a ficar disponível após os três turnos de recarga');
  attack(itachi,target,t);assert.equal(itachi.eyes.right,false,'segundo Izanami consome o olho direito');assert.equal(itachi.eyesLost,2);assert(itachi.on.blind,'perder o segundo olho causa cegueira');
  assert.match(why(itachi,target,CH.itachi.T.find(x=>x.id==='amaterasuDouble')),/Cego/);
}
{
  const t=CH.itachi.T.find(x=>x.id==='izanami');
  const [itachi,target]=duel('itachi','naruto');itachi.turns=6;itachi.on.mang=99;target.cloneCount=1;
  attack(itachi,target,t);assert.equal(target.cloneCount,0);assert(!target.izanamiTrapped,'clone intercepta o Izanami');assert.equal(itachi.eyes.left,false,'o uso consome o olho mesmo quando o clone intercepta');
  const [i2,t2]=duel('itachi','naruto');i2.turns=6;i2.on.mang=99;t2.sus=4;const h=t2.cur.hp;
  attack(i2,t2,t);assert(!t2.izanamiTrapped,'Susanoo Corpo Completo ativo bloqueia Izanami');assert.equal(t2.cur.hp,h);
}
{
  const t=CH.itachi.T.find(x=>x.id==='izanami'),[itachi,target]=duel('itachi','sasuke');itachi.turns=6;itachi.on.mang=99;target.h=true;target.on.mang=99;
  const opts=escOpts(itachi,target,t);assert(opts.some(x=>x.againstIzanami&&x.tech.s===4),'Susanoo Corpo Completo pode ser ativado como reação');
  const [i2,t2]=duel('itachi','sasuke');i2.turns=6;i2.on.mang=99;t2.h=true;t2.on.mang=99;
  attack(i2,t2,t);const choice=S.G.pend.opts.find(x=>x.againstIzanami&&x.tech.s===4);assert(choice);S.G.pend.cb(choice);assert.equal(t2.sus,4);assert(!t2.izanamiTrapped,'Susanoo usado como reação bloqueia Izanami');
}
{
  const [caster,target]=duel('itachi','naruto');S.G.i=1;target.izanamiTrapped=true;target.izanamiLosses=0;target.h=true;
  const oldRandom=Math.random;Math.random=()=>0.99;
  try{nextTurn();assert(target.izanamiSkip);assert.equal(target.izanamiLosses,1);assert.match(why(target,caster,{id:'wait',n:'Ataque',t:'atk',atk:1}),/turno foi perdido/);S.G.pendingFn();assert.equal(S.G.i,0,'falha no d8 pula o turno e avança para o próximo combatente')}
  finally{Math.random=oldRandom}
  const [free]=duel();free.izanamiTrapped=true;free.izanamiLosses=1;Math.random=()=>0.125;
  try{nextTurn();assert(!free.izanamiTrapped,'rolo 2 com limite 2 liberta o alvo');assert(!free.izanamiSkip,'alvo liberto pode agir neste turno')}
  finally{Math.random=oldRandom}
  const [last]=duel();last.izanamiTrapped=true;last.izanamiLosses=6;Math.random=()=>0.99;
  try{nextTurn();assert(last.izanamiSkip);assert.equal(last.izanamiLosses,7,'falhar no sétimo teste é o máximo de turnos perdidos');S.G.i=0;nextTurn();assert(!last.izanamiTrapped,'limite 8 liberta automaticamente no turno seguinte');assert(!last.izanamiSkip)}
  finally{Math.random=oldRandom}
}

console.log('Todos os testes rápidos do motor passaram.');

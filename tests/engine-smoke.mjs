import assert from 'node:assert/strict';
globalThis.setTimeout=()=>0;
import {CH,CHARACTER_KIT_REGISTRY,OBSTACLE_RUN_TECHNIQUE} from '../js/data/characters.js';
import {UNIVERSAL_TECHNIQUES} from '../js/data/shared/techniques.js';
import {S,mk,reactionOf,why,cooldownOf,cst,canSense,canPerceive,hasVisualContact,banEligible,chk,defOf} from '../js/engine/rules.js';
import {act,setMode,tick,upkeep} from '../js/engine/effects.js';
import {endTurn,start,nextTurn,schedule,aiTurn,scoreAiAttack,rankAiAttacks,setBattleSpeed,remainingDelay,resolveExhaustionTieBreak} from '../js/engine/battle.js';
import {attack,attackPowerAgainst,escOpts,aiEsc,estimateDamage} from '../js/engine/combat.js';
import {compareElementalPower,isCompletelyImmune,nonImmuneElements,elementsOf} from '../js/engine/elements.js';
import {isCopyableElementalTechnique} from '../js/engine/sharingan-copy.js';

function duel(a='naruto',b='sasuke') {
  const player=mk(a,true,0), opponent=mk(b,false,1);
  player.turns=opponent.turns=2;
  S.G={P:[player,opponent],order:[0,1],i:0,round:2,log:[],over:0,pend:null};
  S.render=()=>{};
  S.endTurn=()=>{};
  return [player,opponent];
}

for (const key of Object.keys(CH)) {
  const ids=CH[key].T.map(t=>t.id);
  assert.equal(new Set(ids).size,ids.length,`${key} não pode listar a mesma técnica mais de uma vez`);
  for (const id of ['kunai','taifis','kunaiThrow'])
    assert(CH[key].T.some(t=>t.id===id),`${key} precisa da técnica comum ${id}`);
  assert(CH[key].T.some(t=>t.id===OBSTACLE_RUN_TECHNIQUE.id),`${key} precisa de Correr em Obstáculos universal`);
  if(!['itachi-crianca','shisui-crianca'].includes(key))assert(CH[key].T.some(t=>t.id==='shadowClone'),`${key} precisa da técnica comum shadowClone`);
}
assert(!CH['itachi-crianca'].T.some(t=>t.id==='shadowClone'),'Itachi Criança não recebe Clones das Sombras, ausentes da ficha');
assert.equal(CH['naruto-waves'].T.find(t=>t.id==='unexpected').depth,'sub1','Ataque Inesperado herda o metadado de profundidade');
{
  const [fighter,target]=duel('itachi','sasuke'),obstacleRun=CH.itachi.T.find(t=>t.id==='obstacleRun'),initialCk=fighter.cur.ck;
  assert.equal(why(fighter,target,obstacleRun),'','Correr em Obstáculos está disponível fora do kit de Naruto');
  act(fighter,obstacleRun,target);
  assert.equal(fighter.cur.ck,initialCk-1500);
  upkeep(fighter);
  assert.equal(fighter.cur.ck,initialCk-2000,'Correr em Obstáculos cobra 500 CK de manutenção');
}
{
  const universalIds=UNIVERSAL_TECHNIQUES.map(t=>t.id);
  assert.deepEqual(universalIds,['kunai','taifis','kunaiThrow'],'somente kunai, taijutsu e arremesso são compostos globalmente');
  for(const [character,{catalog,kits}] of Object.entries(CHARACTER_KIT_REGISTRY)){
    const catalogIds=catalog.map(t=>t.id);
    assert.equal(new Set(catalogIds).size,catalogIds.length,`${character}: catálogo não pode repetir IDs`);
    for(const id of universalIds)assert(!catalogIds.includes(id),`${character}: técnica universal ${id} deve ser composta pelo registro central, não copiada no catálogo`);
    const covered=new Set();
    for(const [version,ids] of Object.entries(kits)){
      assert(Array.isArray(ids),`${version}: todo kit deve ser uma lista explícita de IDs`);
      assert(CH[version],`${version}: a versão declarada no kit precisa existir no registro final`);
      assert.equal(new Set(ids).size,ids.length,`${version}: kit não pode repetir IDs`);
      for(const id of ids){assert(catalogIds.includes(id),`${version}: ID ${id} precisa existir no catálogo de ${character}`);covered.add(id)}
      const expected=[...universalIds,...catalog.filter(t=>ids.includes(t.id)).map(t=>t.id),OBSTACLE_RUN_TECHNIQUE.id];
      const actual=CH[version].T.map(t=>t.id).filter(id=>id!=='rockDome');
      assert.deepEqual(actual,expected,`${version}: a ficha final deve conter somente universais + IDs declarados no kit`);
    }
    for(const id of catalogIds)assert(covered.has(id),`${character}: técnica ${id} não pode ficar fora de todos os kits`);
  }
}
{
  const ids=key=>new Set(CH[key].T.map(t=>t.id));
  const jonnin=ids('minato-jonnin'),hokage=ids('minato-hokage'),full=ids('minato-full'),canonical=ids('minato');
  for(const id of ['ookiiKunai','explosiveKawarimi']){
    assert(!jonnin.has(id),`Minato Jōnin não deve receber ${id} sem constar na lista da fase`);
    assert(full.has(id),`Minato Full deve manter o catálogo completo, inclusive ${id}`);
  }
  for(const id of ['forca','superLightFoot','rasenganSerial','fourSymbolsSeal'])assert(hokage.has(id),`Minato Hokage herda/adiciona ${id}`);
  assert(!jonnin.has('forca')&&!jonnin.has('superLightFoot'),'Força Sobre-Humana e Super Luz do Pé começam na fase Hokage');
  assert(!canonical.has('forca'),'Força Sobre-Humana não pertence ao Minato Canônico');
  for(const technique of CHARACTER_KIT_REGISTRY.minato.catalog)assert(full.has(technique.id),`Minato Full cobre ${technique.id}`);
}
{
  const child=CH['itachi-crianca'],tech=id=>child.T.find(t=>t.id===id);
  assert.deepEqual(child.st,{atk:5500,def:3500,hp:7500,ag:7000,ck:14000},'atributos-base de Itachi Criança permanecem intactos');
  assert.deepEqual([tech('gbf').atk,tech('gbf').ck],[9000,4500]);
  assert.deepEqual([tech('flor').atk,tech('flor').cd],[6000,2]);
  assert.equal(tech('kunaiThrow').atk,2500);
  assert.equal(child.ckEff,.10);assert.equal(child.analyticSight,.05);
  assert(child.passives.some(x=>x.includes('10% menos CK')));assert(child.passives.some(x=>x.includes('cai 5%')));
  assert.equal(CH.itachi.T.find(t=>t.id==='gbf').atk,50000,'override de Grande Bola de Fogo não vaza para outras versões');
  assert.equal(CH.itachi.T.find(t=>t.id==='flor').atk,50000,'override de Flor de Fênix não vaza para outras versões');
  assert.equal(CH.itachi.T.find(t=>t.id==='kunaiThrow').atk,5000,'override de Kunai não vaza para outras versões');
}

for (const key of ['sasuke','shisui','itachi'])
  assert(CH[key].T.some(t=>t.id==='genShar'),`${key} precisa do Genjutsu Sharingan comum`);
  assert(CH.shisui.T.some(t=>t.id==='shisuiGen'),'Shisui precisa da versão exclusiva de longo alcance');
for (const key of ['sasuke','itachi'])assert(!CH[key].T.some(t=>t.id==='shisuiGen'),`${key} não pode usar o genjutsu exclusivo do Shisui`);

{
  const [n,s]=duel('naruto-waves','sasuke-academy');
  n.use.sexy=1;n.use.mantoZero=1;n.use.megaRoar=3;s.use.gbfSasuke=3;
  n.on.kunai=99;s.on.kunai=99;
  n.cur.hp=n.mx.hp;s.cur.hp=s.mx.hp;
  n.cur.ck=n.mx.ck*.6;s.cur.ck=s.mx.ck*.2;
  n.cur.ag=100;s.cur.ag=100;
  assert.equal(resolveExhaustionTieBreak(),true,'ambos sem ataque ofensivo por recursos devem acionar o desempate');
  assert.match(S.G.msg,/Naruto — País das Ondas vence por desempate de esgotamento/,'HP% igual; CK% superior decide antes de AG%');
}
{
  const [n,s]=duel('naruto-waves','sasuke-academy');
  n.use.sexy=1;n.use.mantoZero=1;n.use.megaRoar=3;s.use.gbfSasuke=3;
  n.on.kunai=99;s.on.kunai=99;
  for(const f of [n,s]){f.cur.hp=f.mx.hp*.5;f.cur.ck=f.mx.ck*.25;f.cur.ag=100}
  assert.equal(resolveExhaustionTieBreak(),true,'percentuais iguais em esgotamento encerram como empate');
  assert.match(S.G.msg,/Empate por esgotamento/);
}

{
  const get=(key,id)=>CH[key].T.find(t=>t.id===id);
  for(const [key,id,count] of [['naruto','rasg',3],['naruto','aras',10],['naruto','sras',15],['sasuke','gbfSasuke',15],['shisui','gbf',15],['itachi','greatExplodeClone',5],['itachi','waterDragon',15],['itachi','nails',5],['itachi','genShar',3],['shisui','genShar',3],['shisui','shisuiGen',2]])
    assert.equal(get(key,id).maxTargets,count,`${key}/${id} deve atingir ${count} alvo(s) segundo a ficha`);
  assert.equal(get('itachi','yasaka').maxTargets,1,'as seis Yasaka Magatamas são quantidade de projéteis/usos, não alvos');
  assert.equal(get('itachi','yasaka').max,6,'Yasaka mantém o limite de seis projéteis/usos');
  for(const [key,id] of [['shisui','drg'],['itachi','greatFlame'],['naruto','rsh'],['minato-full','greatFireball']])
    assert.equal(get(key,id).maxTargets??1,1,`${key}/${id} sem número de alvos explícito na ficha usa padrão 1`);
  assert.equal(get('itachi','amaterasuDouble').maxTargets,Infinity,'Camada Dupla em dupla atinge todo o campo');
}

{
  const [p,o]=duel('itachi','sasuke');o.cloneCount=3;
  attack(p,o,CH.itachi.T.find(t=>t.id==='amaterasuDouble'));
  assert.equal(o.cloneCount,0,'ataque de campo todo deve atingir e dissipar todos os clones');
}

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
  const hp=o.cur.hp;o.h=true;
  attack(p,o,CH.naruto.T.find(t=>t.id==='kunaiThrow'));
  assert(S.G.pend?.opts.some(x=>x.kind==='escape'),'reação 1 permite tentar evadir a Kunai');S.G.pend.cb(null);
  assert.equal(o.cur.hp,hp-5000,'Kunai deve ignorar DEF corporal se não for evitada');
  assert(!p.on.kunai,'arremesso deve consumir a Kunai empunhada');
  const [p2,o2]=duel();act(p2,CH.naruto.T.find(t=>t.id==='kunai'),o2);o2.sus=1;const hp2=o2.cur.hp;attack(p2,o2,CH.naruto.T.find(t=>t.id==='kunaiThrow'));assert.equal(o2.cur.hp,hp2,'defesa externa deve bloquear Kunai quando sua DEF supera o ataque');
}
{
  const [p,o]=duel();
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
  const [p,o]=duel('sasuke','naruto');
  const strike={id:'hit',n:'Golpe',t:'atk',atk:100000,tg:1,speed:1,esc:['ev']};
  assert(escOpts(p,o,strike).some(x=>x.kind==='defense'&&x.tech.id==='sabio'),'Modo Sábio deve aparecer se sua DEF impede o golpe');
  o.h=true;attack(p,o,strike);const mode=S.G.pend.opts.find(x=>x.kind==='defense'&&x.tech.id==='sabio');
  const hp=o.cur.hp;S.G.pend.cb(mode);assert(o.cur.hp>hp,'modo deve aumentar HP base ao ser ativado como reação');assert.equal(o.cur.hp,hp+250000);
}
{
  const [p,o]=duel('sasuke','naruto');o.h=true;
  const strike={id:'lethal',n:'Golpe pesado',t:'atk',atk:500000,tg:1,speed:1,esc:['ev']};
  attack(p,o,strike);const mode=S.G.pend.opts.find(x=>x.kind==='defense'&&x.tech.id==='sabio');
  assert(mode,'modo deve ser oferecido quando o HP extra evita a derrota');
  S.G.pend.cb(mode);assert(o.cur.hp>0,'HP extra deve permitir sobreviver ao golpe');
}
{
  const [p,o]=duel();o.cur.ck=0;
  attack(p,o,{id:'gen',n:'Genjutsu de teste',t:'atk',atk:0,ck:1,tg:15,speed:1,genjutsu:true,visual:true,esc:[]});
  assert.equal(o.on.surprised,2,'Genjutsu deve aplicar vulnerabilidade por duas rodadas');
  const [attacker,target]=duel('naruto-waves','sasuke-academy');target.on.distracted=1;const ambush=CH['naruto-waves'].T.find(t=>t.id==='unexpected');assert.equal(why(attacker,target,ambush),'','Ataque Inesperado deve estar disponível contra Reação 1; o requisito de Reação 2 limita escapes do alvo');assert(!escOpts(attacker,target,ambush).some(x=>x.kind==='escape'),'defensor com Reação 1 não pode evadir Ataque Inesperado de velocidade 2');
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
  act(p,{...clone,count:2},o);assert.equal(p.cloneCount,2);assert.equal(p.cur.ck,p.mx.ck-clone.ck*2,'o custo do clone deve seguir o valor cadastrado para a ficha');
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
  const [p,o]=duel('sasuke','itachi');o.h=true;o.sus=1;
  const strike={id:'hit',n:'Golpe frontal',t:'atk',atk:300000,tg:1,speed:1,esc:[]};attack(p,o,strike);
  const yata=S.G.pend.opts.find(x=>x.kind==='yata-activate');assert(yata,'Yata deve poder ser ativado como reação');
  const hp=o.cur.hp,ck=o.cur.ck,ag=o.cur.ag;S.G.pend.cb(yata);assert.equal(o.cur.hp,hp);assert(o.on.yata);assert.equal(o.cur.ck,ck-cst(o,yata.tech,'ck'));assert.equal(o.cur.ag,ag-cst(o,yata.tech,'ag'));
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
  const [p,o]=duel('sasuke','itachi');o.on.yata=99;o.diff=2;
  const opts=escOpts(p,o,{id:'front',n:'Golpe frontal',t:'atk',atk:100000,tg:1,speed:1,esc:[]});
  const yata=opts.find(x=>x.kind==='yata');assert(yata,'Yata ativo deve aparecer como reação frontal');
  const reactionRandom=Math.random;Math.random=()=>0;try{assert.equal(aiEsc(o,opts,100000),yata,'a IA deve selecionar o bloqueio gratuito do Yata ativo')}finally{Math.random=reactionRandom}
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
  for (const key of Object.keys(CH)) assert.equal(reactionOf(mk(key,true,0)),1,`${key} começa com reação 1`);
  for (const key of Object.keys(CH)) assert(!CH[key].T.some(t=>t.id==='sensor'),`${key} não recebe Sensorial comum universal`);
  assert.equal(canSense(mk('naruto',true,0)),false,'reação inicial não revela oponentes ocultos');
  assert.equal(banEligible({id:'sensor',sensorLevel:1}),false);
  assert.equal(banEligible(CH.naruto.T.find(t=>t.id==='kunai')),false);
  assert.equal(banEligible(CH.naruto.T.find(t=>t.id==='shadowClone')),true);
  assert.equal(banEligible(CH.itachi.T.find(t=>t.id==='hearing')),false);
  assert.equal(banEligible(CH.shisui.T.find(t=>t.id==='tanto')),false);
}
{
  assert.deepEqual(CH['naruto-waves'].st,{atk:4500,def:4000,hp:12000,ag:5500,ck:28000});
  assert.deepEqual(CH['sasuke-academy'].st,{atk:4000,def:3500,hp:7000,ag:5500,ck:12000});
  assert(CH['naruto-waves'].passives.some(x=>x.startsWith('Improviso Puro:')));
  assert(CH['naruto-waves'].passives.some(x=>x.startsWith('Teimosia Inquebrável:')));
  const [narutoAmbush,defender]=duel('naruto-waves','sasuke-academy');
  const surprise={id:'surprisePassiveTest',n:'Ataque surpresa',t:'atk',atk:5000,tg:1,speed:1,esc:['ev'],surprise:true};
  assert.equal(escOpts(narutoAmbush,defender,surprise).length,0,'Improviso Puro exige reação 2 para escapar de surpresa de Naruto País das Ondas');
  defender.baseReaction=2;assert(escOpts(narutoAmbush,defender,surprise).some(x=>x.kind==='escape'),'Reação 2 satisfaz o requisito adicional de Improviso Puro');
  defender.baseReaction=1;assert(escOpts(narutoAmbush,defender,{...surprise,surprise:false}).some(x=>x.kind==='escape'),'Improviso Puro não altera escapes de ataques não surpresa');
  assert.equal(mk('naruto-waves',true,0).cloneLimit,12);
  assert.equal(mk('sasuke-academy',true,0).cloneLimit,8);
  assert(!CH['sasuke-academy'].T.some(t=>['lionCombo','lionBarrage'].includes(t.id)),'Combo/Rajada de Leões não pertencem à Academia');
  const [naruto,sasuke]=duel('naruto-waves','sasuke-academy'),coat=CH['naruto-waves'].T.find(t=>t.id==='mantoZero');
  act(naruto,coat,sasuke);assert.deepEqual([naruto.mx.atk,naruto.mx.def,naruto.mx.hp,naruto.mx.ag,naruto.mx.ck],[54500,54000,62000,55500,78000]);
  assert.equal(naruto.cur.hp,62000,'Manto aumenta HP atual e máximo ao ativar');assert.equal(naruto.cur.ck,73000,'ativação paga 5.000 CK');
  upkeep(naruto);assert.equal(naruto.cur.ck,71000,'manutenção de 2.000 CK ocorre no turno posterior à ativação');
  assert.equal(estimateDamage(naruto,1e6,{rk:'S',elements:['fire']}),0,'Manto bloqueia fogo até Rank S');
  assert(estimateDamage(naruto,1e6,{rk:'SSS',elements:['fire']})>0,'Manto não bloqueia fogo Rank SSS');
}
{
  const [sasuke,naruto]=duel('sasuke-academy','naruto-waves');sasuke.turns=2;naruto.h=true;
  const old=Math.random;Math.random=()=>0;
  try{const hp=naruto.cur.hp;attack(sasuke,naruto,{id:'prideTest',n:'Ataque de teste',t:'atk',atk:5000,esc:[]});assert.equal(naruto.cur.hp,hp-6250,'Orgulho do Prodígio dá 25% de dano HP adicional após acerto, se a rolagem de 20% passar');}
  finally{Math.random=old}
  const [attacker,target]=duel('naruto-waves','sasuke-academy');target.h=true;const hp=target.cur.hp;
  attack(attacker,target,{id:'surpriseTest',n:'Ataque surpresa de teste',t:'atk',atk:5000,surprise:true,esc:[]});if(S.G.pend)S.G.pend.cb(null);
  assert.equal(target.cur.hp,hp-6250,'Irmão do Gênio aumenta em 25% o dano surpresa depois de superar a DEF');
}
{
  const [p,o]=duel();
  assert.equal(reactionOf(p),1);assert.equal(canSense(p),false);
  o.hidden=true;
  assert.match(why(p,o,{id:'hiddenHit',n:'Ataque ao oculto',t:'atk',atk:1000,speed:1,esc:['ev']}),/sensorial/);
}
{
  const [p,o]=duel('naruto','itachi'),strike={id:'hiddenAttack',n:'Ataque oculto',t:'atk',atk:1000,speed:1,esc:['ev']};
  p.hidden=true;
  assert.equal(escOpts(p,o,strike).length,0,'sem perceber/localizar o atacante oculto, não há reação');
  o.eyesClosed=true;o.on.hearing=99;
  assert(escOpts(p,o,strike).some(x=>x.kind==='escape'),'sensorial próprio permite reagir a um atacante oculto');
  const [u,v]=duel('shisui','naruto'),visual=CH.shisui.T.find(t=>t.id==='shisuiGen');u.position='air';
  assert.match(why(u,v,visual),/contato visual/,'voo impede genjutsu visual sem exceção explícita');
  assert.equal(hasVisualContact(u,v,{id:'koto'}),true,'Kotoamatsukami contorna o requisito de contato visual');
  u.position='ground';u.eyesClosed=true;
  assert.equal(hasVisualContact(u,v,visual),false,'olhos fechados impedem contato visual para Genjutsu');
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
  act(p,{...clone,count:2},o);assert.equal(p.cloneCount,2);assert.equal(p.cur.ck,p.mx.ck-clone.ck*2,'o custo do clone deve seguir o valor cadastrado para a ficha');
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
  const [p,o]=duel('sasuke','itachi');o.h=true;o.sus=1;
  const strike={id:'hit',n:'Golpe frontal',t:'atk',atk:300000,tg:1,speed:1,esc:[]};attack(p,o,strike);
  const yata=S.G.pend.opts.find(x=>x.kind==='yata-activate');assert(yata,'Yata deve poder ser ativado como reação');
  const hp=o.cur.hp,ck=o.cur.ck,ag=o.cur.ag;S.G.pend.cb(yata);assert.equal(o.cur.hp,hp);assert(o.on.yata);assert.equal(o.cur.ck,ck-cst(o,yata.tech,'ck'));assert.equal(o.cur.ag,ag-cst(o,yata.tech,'ag'));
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
  const [p,o]=duel('sasuke','itachi');o.on.yata=99;o.diff=2;
  const opts=escOpts(p,o,{id:'front',n:'Golpe frontal',t:'atk',atk:100000,tg:1,speed:1,esc:[]});
  const yata=opts.find(x=>x.kind==='yata');assert(yata,'Yata ativo deve aparecer como reação frontal');
  const reactionRandom=Math.random;Math.random=()=>0;try{assert.equal(aiEsc(o,opts,100000),yata,'a IA deve selecionar o bloqueio gratuito do Yata ativo')}finally{Math.random=reactionRandom}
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
  for (const key of Object.keys(CH)) assert.equal(reactionOf(mk(key,true,0)),1,`${key} começa com reação 1`);
  for (const key of Object.keys(CH)) assert(!CH[key].T.some(t=>t.id==='sensor'),`${key} não recebe Sensorial comum universal`);
  assert.equal(canSense(mk('naruto',true,0)),false,'reação inicial não revela oponentes ocultos');
  assert.equal(banEligible({id:'sensor',sensorLevel:1}),false);
  assert.equal(banEligible(CH.naruto.T.find(t=>t.id==='kunai')),false);
  assert.equal(banEligible(CH.naruto.T.find(t=>t.id==='shadowClone')),true);
  assert.equal(banEligible(CH.itachi.T.find(t=>t.id==='hearing')),false);
  assert.equal(banEligible(CH.shisui.T.find(t=>t.id==='tanto')),false);
}
{
  assert.deepEqual(CH['naruto-waves'].st,{atk:4500,def:4000,hp:12000,ag:5500,ck:28000});
  assert.deepEqual(CH['sasuke-academy'].st,{atk:4000,def:3500,hp:7000,ag:5500,ck:12000});
  assert(CH['naruto-waves'].passives.some(x=>x.startsWith('Improviso Puro:')));
  assert(CH['naruto-waves'].passives.some(x=>x.startsWith('Teimosia Inquebrável:')));
  const [narutoAmbush,defender]=duel('naruto-waves','sasuke-academy');
  const surprise={id:'surprisePassiveTest',n:'Ataque surpresa',t:'atk',atk:5000,tg:1,speed:1,esc:['ev'],surprise:true};
  assert.equal(escOpts(narutoAmbush,defender,surprise).length,0,'Improviso Puro exige reação 2 para escapar de surpresa de Naruto País das Ondas');
  defender.baseReaction=2;assert(escOpts(narutoAmbush,defender,surprise).some(x=>x.kind==='escape'),'Reação 2 satisfaz o requisito adicional de Improviso Puro');
  defender.baseReaction=1;assert(escOpts(narutoAmbush,defender,{...surprise,surprise:false}).some(x=>x.kind==='escape'),'Improviso Puro não altera escapes de ataques não surpresa');
  assert.equal(mk('naruto-waves',true,0).cloneLimit,12);
  assert.equal(mk('sasuke-academy',true,0).cloneLimit,8);
  assert(!CH['sasuke-academy'].T.some(t=>['lionCombo','lionBarrage'].includes(t.id)),'Combo/Rajada de Leões não pertencem à Academia');
  const [naruto,sasuke]=duel('naruto-waves','sasuke-academy'),coat=CH['naruto-waves'].T.find(t=>t.id==='mantoZero');
  act(naruto,coat,sasuke);assert.deepEqual([naruto.mx.atk,naruto.mx.def,naruto.mx.hp,naruto.mx.ag,naruto.mx.ck],[54500,54000,62000,55500,78000]);
  assert.equal(naruto.cur.hp,62000,'Manto aumenta HP atual e máximo ao ativar');assert.equal(naruto.cur.ck,73000,'ativação paga 5.000 CK');
  upkeep(naruto);assert.equal(naruto.cur.ck,71000,'manutenção de 2.000 CK ocorre no turno posterior à ativação');
  assert.equal(estimateDamage(naruto,1e6,{rk:'S',elements:['fire']}),0,'Manto bloqueia fogo até Rank S');
  assert(estimateDamage(naruto,1e6,{rk:'SSS',elements:['fire']})>0,'Manto não bloqueia fogo Rank SSS');
}
{
  const [sasuke,naruto]=duel('sasuke-academy','naruto-waves');sasuke.turns=2;naruto.h=true;
  const old=Math.random;Math.random=()=>0;
  try{const hp=naruto.cur.hp;attack(sasuke,naruto,{id:'prideTest',n:'Ataque de teste',t:'atk',atk:5000,esc:[]});assert.equal(naruto.cur.hp,hp-6250,'Orgulho do Prodígio dá 25% de dano HP adicional após acerto, se a rolagem de 20% passar');}
  finally{Math.random=old}
  const [attacker,target]=duel('naruto-waves','sasuke-academy');target.h=true;const hp=target.cur.hp;
  attack(attacker,target,{id:'surpriseTest',n:'Ataque surpresa de teste',t:'atk',atk:5000,surprise:true,esc:[]});if(S.G.pend)S.G.pend.cb(null);
  assert.equal(target.cur.hp,hp-6250,'Irmão do Gênio aumenta em 25% o dano surpresa depois de superar a DEF');
}
{
  const [p,o]=duel();
  assert.equal(reactionOf(p),1);assert.equal(canSense(p),false);
  o.hidden=true;
  assert.match(why(p,o,{id:'hiddenHit',n:'Ataque ao oculto',t:'atk',atk:1000,speed:1,esc:['ev']}),/sensorial/);
}
{
  const [p,o]=duel('naruto','itachi'),strike={id:'hiddenAttack',n:'Ataque oculto',t:'atk',atk:1000,speed:1,esc:['ev']};
  p.hidden=true;
  assert.equal(escOpts(p,o,strike).length,0,'sem perceber/localizar o atacante oculto, não há reação');
  o.eyesClosed=true;o.on.hearing=99;
  assert(escOpts(p,o,strike).some(x=>x.kind==='escape'),'sensorial próprio permite reagir a um atacante oculto');
  const [u,v]=duel('shisui','naruto'),visual=CH.shisui.T.find(t=>t.id==='shisuiGen');u.position='air';
  assert.match(why(u,v,visual),/contato visual/,'voo impede genjutsu visual sem exceção explícita');
  assert.equal(hasVisualContact(u,v,{id:'koto'}),true,'Kotoamatsukami contorna o requisito de contato visual');
  u.position='ground';u.eyesClosed=true;
  assert.equal(hasVisualContact(u,v,visual),false,'olhos fechados impedem contato visual para Genjutsu');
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
  act(p,{...clone,count:2},o);assert.equal(p.cloneCount,2);assert.equal(p.cur.ck,p.mx.ck-clone.ck*2,'o custo do clone deve seguir o valor cadastrado para a ficha');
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
  const [p,o]=duel('sasuke','itachi');o.h=true;o.sus=1;
  const strike={id:'hit',n:'Golpe frontal',t:'atk',atk:300000,tg:1,speed:1,esc:[]};attack(p,o,strike);
  const yata=S.G.pend.opts.find(x=>x.kind==='yata-activate');assert(yata,'Yata deve poder ser ativado como reação');
  const hp=o.cur.hp,ck=o.cur.ck,ag=o.cur.ag;S.G.pend.cb(yata);assert.equal(o.cur.hp,hp);assert(o.on.yata);assert.equal(o.cur.ck,ck-cst(o,yata.tech,'ck'));assert.equal(o.cur.ag,ag-cst(o,yata.tech,'ag'));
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
  const [p,o]=duel('sasuke','itachi');o.on.yata=99;o.diff=2;
  const opts=escOpts(p,o,{id:'front',n:'Golpe frontal',t:'atk',atk:100000,tg:1,speed:1,esc:[]});
  const yata=opts.find(x=>x.kind==='yata');assert(yata,'Yata ativo deve aparecer como reação frontal');
  const reactionRandom=Math.random;Math.random=()=>0;try{assert.equal(aiEsc(o,opts,100000),yata,'a IA deve selecionar o bloqueio gratuito do Yata ativo')}finally{Math.random=reactionRandom}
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
  for (const key of Object.keys(CH)) assert.equal(reactionOf(mk(key,true,0)),1,`${key} começa com reação 1`);
  for (const key of Object.keys(CH)) assert(!CH[key].T.some(t=>t.id==='sensor'),`${key} não recebe Sensorial comum universal`);
  assert.equal(canSense(mk('naruto',true,0)),false,'reação inicial não revela oponentes ocultos');
  assert.equal(banEligible({id:'sensor',sensorLevel:1}),false);
  assert.equal(banEligible(CH.naruto.T.find(t=>t.id==='kunai')),false);
  assert.equal(banEligible(CH.naruto.T.find(t=>t.id==='shadowClone')),true);
  assert.equal(banEligible(CH.itachi.T.find(t=>t.id==='hearing')),false);
  assert.equal(banEligible(CH.shisui.T.find(t=>t.id==='tanto')),false);
}
{
  assert.deepEqual(CH['naruto-waves'].st,{atk:4500,def:4000,hp:12000,ag:5500,ck:28000});
  assert.deepEqual(CH['sasuke-academy'].st,{atk:4000,def:3500,hp:7000,ag:5500,ck:12000});
  assert(CH['naruto-waves'].passives.some(x=>x.startsWith('Improviso Puro:')));
  assert(CH['naruto-waves'].passives.some(x=>x.startsWith('Teimosia Inquebrável:')));
  const [narutoAmbush,defender]=duel('naruto-waves','sasuke-academy');
  const surprise={id:'surprisePassiveTest',n:'Ataque surpresa',t:'atk',atk:5000,tg:1,speed:1,esc:['ev'],surprise:true};
  assert.equal(escOpts(narutoAmbush,defender,surprise).length,0,'Improviso Puro exige reação 2 para escapar de surpresa de Naruto País das Ondas');
  defender.baseReaction=2;assert(escOpts(narutoAmbush,defender,surprise).some(x=>x.kind==='escape'),'Reação 2 satisfaz o requisito adicional de Improviso Puro');
  defender.baseReaction=1;assert(escOpts(narutoAmbush,defender,{...surprise,surprise:false}).some(x=>x.kind==='escape'),'Improviso Puro não altera escapes de ataques não surpresa');
  assert.equal(mk('naruto-waves',true,0).cloneLimit,12);
  assert.equal(mk('sasuke-academy',true,0).cloneLimit,8);
  assert(!CH['sasuke-academy'].T.some(t=>['lionCombo','lionBarrage'].includes(t.id)),'Combo/Rajada de Leões não pertencem à Academia');
  const [naruto,sasuke]=duel('naruto-waves','sasuke-academy'),coat=CH['naruto-waves'].T.find(t=>t.id==='mantoZero');
  act(naruto,coat,sasuke);assert.deepEqual([naruto.mx.atk,naruto.mx.def,naruto.mx.hp,naruto.mx.ag,naruto.mx.ck],[54500,54000,62000,55500,78000]);
  assert.equal(naruto.cur.hp,62000,'Manto aumenta HP atual e máximo ao ativar');assert.equal(naruto.cur.ck,73000,'ativação paga 5.000 CK');
  upkeep(naruto);assert.equal(naruto.cur.ck,71000,'manutenção de 2.000 CK ocorre no turno posterior à ativação');
  assert.equal(estimateDamage(naruto,1e6,{rk:'S',elements:['fire']}),0,'Manto bloqueia fogo até Rank S');
  assert(estimateDamage(naruto,1e6,{rk:'SSS',elements:['fire']})>0,'Manto não bloqueia fogo Rank SSS');
}
{
  const [sasuke,naruto]=duel('sasuke-academy','naruto-waves');sasuke.turns=2;naruto.h=true;
  const old=Math.random;Math.random=()=>0;
  try{const hp=naruto.cur.hp;attack(sasuke,naruto,{id:'prideTest',n:'Ataque de teste',t:'atk',atk:5000,esc:[]});assert.equal(naruto.cur.hp,hp-6250,'Orgulho do Prodígio dá 25% de dano HP adicional após acerto, se a rolagem de 20% passar');}
  finally{Math.random=old}
  const [attacker,target]=duel('naruto-waves','sasuke-academy');target.h=true;const hp=target.cur.hp;
  attack(attacker,target,{id:'surpriseTest',n:'Ataque surpresa de teste',t:'atk',atk:5000,surprise:true,esc:[]});if(S.G.pend)S.G.pend.cb(null);
  assert.equal(target.cur.hp,hp-6250,'Irmão do Gênio aumenta em 25% o dano surpresa depois de superar a DEF');
}
{
  const [p,o]=duel();
  assert.equal(reactionOf(p),1);assert.equal(canSense(p),false);
  o.hidden=true;
  assert.match(why(p,o,{id:'hiddenHit',n:'Ataque ao oculto',t:'atk',atk:1000,speed:1,esc:['ev']}),/sensorial/);
}
{
  const [p,o]=duel('naruto','itachi'),strike={id:'hiddenAttack',n:'Ataque oculto',t:'atk',atk:1000,speed:1,esc:['ev']};
  p.hidden=true;
  assert.equal(escOpts(p,o,strike).length,0,'sem perceber/localizar o atacante oculto, não há reação');
  o.eyesClosed=true;o.on.hearing=99;
  assert(escOpts(p,o,strike).some(x=>x.kind==='escape'),'sensorial próprio permite reagir a um atacante oculto');
  const [u,v]=duel('shisui','naruto'),visual=CH.shisui.T.find(t=>t.id==='shisuiGen');u.position='air';
  assert.match(why(u,v,visual),/contato visual/,'voo impede genjutsu visual sem exceção explícita');
  assert.equal(hasVisualContact(u,v,{id:'koto'}),true,'Kotoamatsukami contorna o requisito de contato visual');
  u.position='ground';u.eyesClosed=true;
  assert.equal(hasVisualContact(u,v,visual),false,'olhos fechados impedem contato visual para Genjutsu');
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
  act(p,{...clone,count:2},o);assert.equal(p.cloneCount,2);assert.equal(p.cur.ck,p.mx.ck-clone.ck*2,'o custo do clone deve seguir o valor cadastrado para a ficha');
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
  const [p,o]=duel('sasuke','itachi');o.h=true;o.sus=1;
  const strike={id:'hit',n:'Golpe frontal',t:'atk',atk:300000,tg:1,speed:1,esc:[]};attack(p,o,strike);
  const yata=S.G.pend.opts.find(x=>x.kind==='yata-activate');assert(yata,'Yata deve poder ser ativado como reação');
  const hp=o.cur.hp,ck=o.cur.ck,ag=o.cur.ag;S.G.pend.cb(yata);assert.equal(o.cur.hp,hp);assert(o.on.yata);assert.equal(o.cur.ck,ck-cst(o,yata.tech,'ck'));assert.equal(o.cur.ag,ag-cst(o,yata.tech,'ag'));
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
  const [p,o]=duel('sasuke','itachi');o.on.yata=99;o.diff=2;
  const opts=escOpts(p,o,{id:'front',n:'Golpe frontal',t:'atk',atk:100000,tg:1,speed:1,esc:[]});
  const yata=opts.find(x=>x.kind==='yata');assert(yata,'Yata ativo deve aparecer como reação frontal');
  const reactionRandom=Math.random;Math.random=()=>0;try{assert.equal(aiEsc(o,opts,100000),yata,'a IA deve selecionar o bloqueio gratuito do Yata ativo')}finally{Math.random=reactionRandom}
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
  for (const key of Object.keys(CH)) assert.equal(reactionOf(mk(key,true,0)),1,`${key} começa com reação 1`);
  for (const key of Object.keys(CH)) assert(!CH[key].T.some(t=>t.id==='sensor'),`${key} não recebe Sensorial comum universal`);
  assert.equal(canSense(mk('naruto',true,0)),false,'reação inicial não revela oponentes ocultos');
  assert.equal(banEligible({id:'sensor',sensorLevel:1}),false);
  assert.equal(banEligible(CH.naruto.T.find(t=>t.id==='kunai')),false);
  assert.equal(banEligible(CH.naruto.T.find(t=>t.id==='shadowClone')),true);
  assert.equal(banEligible(CH.itachi.T.find(t=>t.id==='hearing')),false);
  assert.equal(banEligible(CH.shisui.T.find(t=>t.id==='tanto')),false);
}
{
  assert.deepEqual(CH['naruto-waves'].st,{atk:4500,def:4000,hp:12000,ag:5500,ck:28000});
  assert.deepEqual(CH['sasuke-academy'].st,{atk:4000,def:3500,hp:7000,ag:5500,ck:12000});
  assert(CH['naruto-waves'].passives.some(x=>x.startsWith('Improviso Puro:')));
  assert(CH['naruto-waves'].passives.some(x=>x.startsWith('Teimosia Inquebrável:')));
  const [narutoAmbush,defender]=duel('naruto-waves','sasuke-academy');
  const surprise={id:'surprisePassiveTest',n:'Ataque surpresa',t:'atk',atk:5000,tg:1,speed:1,esc:['ev'],surprise:true};
  assert.equal(escOpts(narutoAmbush,defender,surprise).length,0,'Improviso Puro exige reação 2 para escapar de surpresa de Naruto País das Ondas');
  defender.baseReaction=2;assert(escOpts(narutoAmbush,defender,surprise).some(x=>x.kind==='escape'),'Reação 2 satisfaz o requisito adicional de Improviso Puro');
  defender.baseReaction=1;assert(escOpts(narutoAmbush,defender,{...surprise,surprise:false}).some(x=>x.kind==='escape'),'Improviso Puro não altera escapes de ataques não surpresa');
  assert.equal(mk('naruto-waves',true,0).cloneLimit,12);
  assert.equal(mk('sasuke-academy',true,0).cloneLimit,8);
  assert(!CH['sasuke-academy'].T.some(t=>['lionCombo','lionBarrage'].includes(t.id)),'Combo/Rajada de Leões não pertencem à Academia');
  const [naruto,sasuke]=duel('naruto-waves','sasuke-academy'),coat=CH['naruto-waves'].T.find(t=>t.id==='mantoZero');
  act(naruto,coat,sasuke);assert.deepEqual([naruto.mx.atk,naruto.mx.def,naruto.mx.hp,naruto.mx.ag,naruto.mx.ck],[54500,54000,62000,55500,78000]);
  assert.equal(naruto.cur.hp,62000,'Manto aumenta HP atual e máximo ao ativar');assert.equal(naruto.cur.ck,73000,'ativação paga 5.000 CK');
  upkeep(naruto);assert.equal(naruto.cur.ck,71000,'manutenção de 2.000 CK ocorre no turno posterior à ativação');
  assert.equal(estimateDamage(naruto,1e6,{rk:'S',elements:['fire']}),0,'Manto bloqueia fogo até Rank S');
  assert(estimateDamage(naruto,1e6,{rk:'SSS',elements:['fire']})>0,'Manto não bloqueia fogo Rank SSS');
}
{
  const [sasuke,naruto]=duel('sasuke-academy','naruto-waves');sasuke.turns=2;naruto.h=true;
  const old=Math.random;Math.random=()=>0;
  try{const hp=naruto.cur.hp;attack(sasuke,naruto,{id:'prideTest',n:'Ataque de teste',t:'atk',atk:5000,esc:[]});assert.equal(naruto.cur.hp,hp-6250,'Orgulho do Prodígio dá 25% de dano HP adicional após acerto, se a rolagem de 20% passar');}
  finally{Math.random=old}
  const [attacker,target]=duel('naruto-waves','sasuke-academy');target.h=true;const hp=target.cur.hp;
  attack(attacker,target,{id:'surpriseTest',n:'Ataque surpresa de teste',t:'atk',atk:5000,surprise:true,esc:[]});if(S.G.pend)S.G.pend.cb(null);
  assert.equal(target.cur.hp,hp-6250,'Irmão do Gênio aumenta em 25% o dano surpresa depois de superar a DEF');
}
{
  const [p,o]=duel();
  assert.equal(reactionOf(p),1);assert.equal(canSense(p),false);
  o.hidden=true;
  assert.match(why(p,o,{id:'hiddenHit',n:'Ataque ao oculto',t:'atk',atk:1000,speed:1,esc:['ev']}),/sensorial/);
}
{
  const [p,o]=duel('naruto','itachi'),strike={id:'hiddenAttack',n:'Ataque oculto',t:'atk',atk:1000,speed:1,esc:['ev']};
  p.hidden=true;
  assert.equal(escOpts(p,o,strike).length,0,'sem perceber/localizar o atacante oculto, não há reação');
  o.eyesClosed=true;o.on.hearing=99;
  assert(escOpts(p,o,strike).some(x=>x.kind==='escape'),'sensorial próprio permite reagir a um atacante oculto');
  const [u,v]=duel('shisui','naruto'),visual=CH.shisui.T.find(t=>t.id==='shisuiGen');u.position='air';
  assert.match(why(u,v,visual),/contato visual/,'voo impede genjutsu visual sem exceção explícita');
  assert.equal(hasVisualContact(u,v,{id:'koto'}),true,'Kotoamatsukami contorna o requisito de contato visual');
  u.position='ground';u.eyesClosed=true;
  assert.equal(hasVisualContact(u,v,visual),false,'olhos fechados impedem contato visual para Genjutsu');
  const [it,op]=duel('itachi','naruto'),hearing=CH.itachi.T.find(t=>t.id==='hearing');
  assert.match(why(it,op,hearing),/Feche os olhos/);
  it.eyesClosed=true;assert.equal(why(it,op,hearing),'');act(it,hearing,op);assert(canSense(it),'Sensoriamento Auditivo percebe presenças com os olhos fechados');
  assert.equal(reactionOf(it),1,'Sensoriamento Auditivo mantém reação nível 1');it.on.shar=99;assert.equal(reactionOf(it),3,'sensor auditivo não soma com Sharingan; prevalece o nível mais alto');
}
{
  const [p,o]=duel('naruto','shisui'),strike={id:'speedHit',n:'Ataque de velocidade',t:'atk',atk:1000,speed:2,esc:['v3']};
  o.speed=2;
  assert(!escOpts(p,o,strike).some(x=>x.kind==='escape'),'sem reação suficiente, velocidade não permite reação');
  o.on.shar=99;
  assert(escOpts(p,o,strike).some(x=>x.kind==='escape'&&x.n==='Velocidade 3'),'Corpo Cintilante reduz em 1 o nível de velocidade de fuga');
}
{
  const [p,o]=duel('itachi','itachi'),shar=CH.itachi.T.find(t=>t.id==='shar');
  act(p,shar,o);
  assert.equal(reactionOf(p),3,'Sharingan concede reação própria sem somar Sensorial universal');
  tick();assert(p.on.shar,'dōjutsu ocular permanece ativo sem duração/ manutenção explícita');
  act(p,shar,o);assert.equal(p.on.shar,undefined,'dōjutsu pode ser desativado');
  o.eyesLost=2;o.on.shar=99;
  assert.equal(reactionOf(o),1,'cegueira total remove reação ocular, mas mantém a reação base 1');
  assert.equal(canPerceive(p,o),false,'sem visão ou sensorial, o alvo cego não localiza o ataque');
  o.on.hearing=99;assert.equal(canPerceive(p,o),true,'Sensorial auditivo permite perceber ataques mesmo cego');
}
{
  const [p,o]=duel('itachi','itachi'),mg=CH.itachi.T.find(t=>t.id==='tsukuyomi');
  assert.equal(cst(p,mg,'hp'),mg.hp,'a passiva Fardo do Irmão foi removida; o custo de HP segue a técnica');
  assert.equal(cst(p,{hp:20000},'hp'),20000,'técnica sem marca Mangekyō não tem custo de HP dobrado');
  assert(o.cur.ck>=mg.ck&&CH[o.key].T.some(t=>t.genjutsuKai));
  assert(!escOpts(p,o,mg).some(x=>x.kind==='genjutsu-kai-exact'),'Kai comum não cancela Tsukuyomi Rank SS');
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
  const [attacker,edo]=duel('naruto','minato-guerra');
  S.G.lastTech={maxTargets:Infinity};
  S.G.lastFrom=attacker;
  edo.cur.hp=0;
  chk();
  assert.equal(edo.cur.hp,1,'uma técnica com alvos infinitos, sem selamento ou ataque ilimitado, não derrota Edo Tensei');
  assert.equal(S.G.over,0,'Edo Tensei permanece na luta após regenerar');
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
  const control={id:'bind',n:'Imobilização suplementar',t:'atk',atk:0,ck:0,speed:1,esc:[],controlledTurns:1,supplementary:true};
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
  assert.equal(f.on.rastro,5,'IA pode ativar Clones de Rastro porque o Taijutsu físico universal é um ataque válido nesse cenário');
  S.G=null;
}
{
  const [f,o]=duel('shisui','naruto'),rastro=CH.shisui.T.find(t=>t.id==='rastro');
  f.sus=1;
  assert.equal(why(f,o,rastro),'','Susanoo Costela é compatível com Clones de Rastro');
  act(f,rastro,o);
  assert.equal(f.on.rastro,5,'Rastro inicia com duração de cinco turnos');
  assert.equal(f.cloneCount,0,'os 15 clones de Rastro não usam cloneCount dos Clones das Sombras');
  for(let remaining=4;remaining>=1;remaining--){tick();assert.equal(f.on.rastro,remaining,`Rastro permanece ativo com ${remaining} turno(s)`);assert.equal(f.cd.rastro,undefined,'não há recarga antes da expiração')}
  tick();assert.equal(f.on.rastro,undefined,'Rastro expira depois de cinco ciclos completos');assert.equal(f.cd.rastro,5,'a recarga começa após a expiração sem perder um turno');assert.match(why(f,o,rastro),/Recarga/);
  for(let remaining=4;remaining>=1;remaining--){tick();assert.equal(f.cd.rastro,remaining,'cinco turnos completos de recarga são contados após a expiração')}
  tick();assert.equal(f.cd.rastro,0);assert.equal(why(f,o,rastro),'','Rastro volta a ficar disponível ao fim da recarga');
  S.G=null;
}
{
  const [f,o]=duel('shisui','naruto'),rastro=CH.shisui.T.find(t=>t.id==='rastro'),skeleton=CH.shisui.T.find(t=>t.id==='sus2');
  f.sus=2;assert.match(why(f,o,rastro),/Susanoo Esqueleto/,'Rastro não pode ser ativado com Susanoo Esqueleto');
  f.sus=1;assert.equal(why(f,o,rastro),'','Rastro pode ser ativado com Susanoo Costela');act(f,rastro,o);
  assert.match(why(f,o,skeleton),/coexistir/,'não se pode subir para Susanoo Esqueleto enquanto Rastro está ativo');
  S.G=null;
}
{
  const [f,o]=duel('shisui','itachi'),probe={id:'rastroProbe',n:'Ataque de Rastro',t:'atk',atk:1000,speed:1,esc:[]};
  f.on.rastro=5;o.baseReaction=2;o.speed=3;
  assert.equal(escOpts(f,o,probe).filter(x=>x.kind==='escape').length,0,'sem Sensorial ativo, Velocidade/Reação não bastam para escapar de Rastro');
  o.on.hearing=99;
  assert(escOpts(f,o,probe).some(x=>x.kind==='escape'&&x.n==='Velocidade 3'),'Sensorial nível 1, Reação 2 e Velocidade 3 satisfazem o escape-base');
  const bind={...probe,id:'rastroBind',atk:100000,controlledTurns:1};f.turns=1;o.on.hearing=undefined;
  assert.match(why(f,o,bind),/alvo não possui escape válido/,'a trapaça de primeiro turno reconhece que falta o Sensorial exigido por Rastro');
  o.on.hearing=99;assert.equal(why(f,o,bind),'','a validação de primeiro turno aceita a imobilização quando o alvo cumpre o escape-base');
  S.G=null;
}
{
  const [f,o]=duel('shisui','minato');f.on.rastro=5;o.baseReaction=2;o.speed=3;
  const stronger={id:'rastroStrong',n:'Ataque com escape forte',t:'atk',atk:1000,speed:1,esc:['v4'],escapeRequiresSensor:true,escapeSensorLevel:2,escapeMinReaction:3};
  o.on.sensorMinato=99;
  assert.equal(escOpts(f,o,stronger).filter(x=>x.kind==='escape').length,0,'Sensorial 2 não substitui Reação 3 e Velocidade 4 exigidas pela técnica');
  o.baseReaction=3;assert.equal(escOpts(f,o,stronger).filter(x=>x.kind==='escape').length,0,'Reação 3 sem Velocidade 4 não satisfaz o escape específico');
  o.speed=4;assert(escOpts(f,o,stronger).some(x=>x.kind==='escape'&&x.n==='Velocidade 4'),'os requisitos mais fortes da técnica prevalecem sobre a base de Rastro');
  S.G=null;
}
{
  const [f,o]=duel('shisui','itachi');f.on.rastro=5;o.baseReaction=2;o.speed=3;o.eyesClosed=true;o.on.hearing=99;
  const visual={id:'rastroVisual',n:'Genjutsu visual',t:'atk',atk:0,ck:1000,speed:1,esc:[],genjutsu:true,specificGenjutsuEscapes:true};
  o.on.hearing=undefined;assert.equal(escOpts(f,o,visual).filter(x=>x.kind==='genjutsu-escape').length,0,'olhos fechados não bastam sem Sensorial durante Rastro');
  o.on.hearing=99;assert(escOpts(f,o,visual).some(x=>x.kind==='genjutsu-escape'),'olhos fechados continuam como propriedade específica, somados a Sensorial/Reação/Velocidade de Rastro');
  o.eyesClosed=false;assert.equal(escOpts(f,o,visual).filter(x=>x.kind==='genjutsu-escape').length,0,'a condição específica de olhos fechados continua necessária');
  o.cloneCount=1;act(f,{id:'testMassacre',n:'Massacre de teste',t:'massacre'},o);assert.equal(o.cloneCount,0);assert.equal(f.on.rastro,5,'dissipar Clones das Sombras não dissipa os 15 Clones de Rastro');
  S.G=null;
}


{
  assert.deepEqual(CH.minato.st,{atk:48000,def:40000,hp:110000,ag:58000,ck:240000});
  assert.equal(CH.minato.shadowCloneLimit,2);
  assert.equal(reactionOf(mk('minato',true,0)),1);
  const [p,o]=duel('minato-hokage','naruto');
  const strength=CH['minato-hokage'].T.find(t=>t.id==='forca');act(p,strength,o);
  assert.equal(p.mx.atk,84000);assert.equal(p.mx.def,78000);assert.equal(p.cur.ck,147000);
  assert.equal(p.on.forca,99);
}
{
  const sensor=CH.minato.T.find(t=>t.id==='sensorMinato');assert(sensor,'Minato deve possuir a Técnica Sensorial');
  assert.equal(sensor.rk,'A');assert.equal(sensor.ck,1000);assert.equal(sensor.sensorLevel,2);
  for(const key of Object.keys(CH).filter(key=>key.startsWith('minato')))assert(CH[key].T.some(t=>t.id==='sensorMinato'),`${key} deve possuir a Técnica Sensorial`);
  const [p,o]=duel('minato','naruto'),probe={id:'sensorMinatoProbe',n:'Ataque de teste',t:'atk',atk:1000,speed:1,esc:['ev']},ck=p.cur.ck;
  o.hidden=true;assert.match(why(p,o,probe),/sensorial/,'sem sensor Minato não deve localizar um alvo oculto');
  assert.equal(why(p,o,sensor),'','Técnica Sensorial deve poder ser ativada');act(p,sensor,o);
  assert.equal(p.cur.ck,ck-1000,'ativação custa 1.000 CK');assert.equal(reactionOf(p),2,'sensor concede +1 nível de reação sobre a base 1');
  assert(canSense(p,1,o),'sensor detecta o alvo oculto');assert.equal(why(p,o,probe),'','sensor permite localizar o alvo oculto para atacar');
  p.on.shar=99;assert.equal(reactionOf(p),3,'sensor e Dōjutsu não somam os níveis de reação');
  act(p,sensor,o);assert.equal(p.on.sensorMinato,undefined,'sensor pode ser desligado manualmente');assert(!canSense(p,1,o),'desligar o sensor encerra a detecção');assert.equal(reactionOf(p),3,'desligar o sensor não altera a reação do Dōjutsu ainda ativo');
  delete p.on.shar;assert.equal(reactionOf(p),1,'ao desligar o sensor, a reação volta ao nível base');
}
{
  const sensor=CH.sasuke.T.find(t=>t.id==='sensorSasuke');assert(sensor,'Sasuke Canônico deve possuir a Técnica Sensorial');
  assert.equal(sensor.rk,'A');assert.equal(sensor.ck,1000);assert.equal(sensor.sensorLevel,2);
  assert(!CH['sasuke-academy'].T.some(t=>t.id==='sensorSasuke'),'Sensorial não deve aparecer em Sasuke Academia');
  const [p,o]=duel('sasuke','naruto'),probe={id:'sensorSasukeProbe',n:'Ataque de teste',t:'atk',atk:1000,speed:1,esc:['ev']},ck=p.cur.ck;
  o.hidden=true;assert.match(why(p,o,probe),/sensorial/i,'sem sensor Sasuke não deve localizar um alvo oculto');
  assert.equal(why(p,o,sensor),'','Técnica Sensorial de Sasuke deve poder ser ativada');act(p,sensor,o);
  assert.equal(p.cur.ck,ck-1000,'ativação custa 1.000 CK');assert.equal(reactionOf(p),2,'sensor concede +1 nível de reação sobre a base 1');
  assert(canSense(p,1,o),'sensor de Sasuke detecta o alvo oculto');assert.equal(why(p,o,probe),'','sensor permite localizar o alvo oculto para atacar');
  p.on.shar=99;assert.equal(reactionOf(p),3,'Sensorial e Sharingan não somam os níveis de reação');
  act(p,sensor,o);assert.equal(p.on.sensorSasuke,undefined,'sensor pode ser desligado manualmente');assert(!canSense(p,1,o),'desligar o sensor encerra a detecção');
}
{
  const has=(key,id)=>CH[key].T.some(t=>t.id===id);
  for(const key of ['minato-jonnin','minato-hokage','minato-guerra','minato','minato-full'])assert(has(key,'shadowShurikenClone'),`${key} deve possuir o Clone da Sombra de Shuriken`);
  for(const key of ['minato-hokage','minato-guerra','minato-full'])assert(has(key,'superLightFoot'),`${key} deve possuir Super Luz do Pé`);
  for(const key of ['minato-jonnin','minato'])assert(!has(key,'superLightFoot'),`${key} não deve possuir Super Luz do Pé`);
  for(const key of ['minato-guerra','minato-full'])assert(has(key,'sensorTerrestre'),`${key} deve possuir Sensoriamento Terrestre`);
  for(const key of ['minato-jonnin','minato-hokage','minato'])assert(!has(key,'sensorTerrestre'),`${key} não deve possuir Sensoriamento Terrestre`);

  const shuriken=CH['minato-jonnin'].T.find(t=>t.id==='shadowShurikenClone');
  assert.equal(shuriken.rk,'A');assert.equal(shuriken.atk,150000);assert.equal(shuriken.ag,5000);assert.equal(shuriken.ck,5000);assert.equal(shuriken.maxTargets,25);assert.equal(shuriken.cd,1);assert.deepEqual(shuriken.esc,['air','cint']);
  const [minato,target]=duel('minato-jonnin','naruto');minato.turns=2;target.baseReaction=0;target.mx.def=1000;
  const hp=target.cur.hp,ck=minato.cur.ck,ag=minato.cur.ag;
  attack(minato,target,shuriken);
  assert.equal(target.cur.hp,hp-150000,'Clone da Sombra de Shuriken causa 150.000 de dano quando supera a DEF');
  assert.equal(minato.cur.ck,ck-5000);assert.equal(minato.cur.ag,ag-5000);assert.equal(minato.cd.shadowShurikenClone,2,'recarga interna de 2 cobre a rodada de espera configurada como 1 turno');

  const [airAttacker,airTarget]=duel('minato-jonnin','naruto');airAttacker.turns=airTarget.turns=2;airTarget.h=true;airTarget.position='air';
  assert(escOpts(airAttacker,airTarget,shuriken).some(x=>x.kind==='air-escape'),'voo já ativo deve ser oferecido como escape contra este golpe');
  const airHp=airTarget.cur.hp;attack(airAttacker,airTarget,shuriken);const flight= S.G.pend?.opts.find(x=>x.kind==='air-escape');assert(flight);S.G.pend.cb(flight);assert.equal(airTarget.cur.hp,airHp,'voo já ativo evita o Clone da Sombra de Shuriken');

  const foot=CH['minato-hokage'].T.find(t=>t.id==='superLightFoot');
  assert.equal(foot.rk,'A');assert.equal(foot.atk,80000);assert.equal(foot.ag,2000);assert.equal(foot.fis,1);assert.equal(foot.maxTargets??1,1);assert.deepEqual(foot.esc,['v1']);
  const [minatoFoot,targetFoot]=duel('minato-hokage','naruto');minatoFoot.turns=2;targetFoot.baseReaction=0;targetFoot.mx.def=1000;
  const footHp=targetFoot.cur.hp,footAg=minatoFoot.cur.ag,expected=80000+minatoFoot.mx.atk;
  assert.equal(why(minatoFoot,targetFoot,foot),'','Super Luz do Pé deve estar disponível a curta distância');
  attack(minatoFoot,targetFoot,foot);assert.equal(targetFoot.cur.hp,footHp-expected,'Super Luz do Pé soma o ATK atual de Minato aos 80.000 da ficha');assert.equal(minatoFoot.cur.ag,footAg-2000);
  const [speedAttacker,speedTarget]=duel('minato-hokage','naruto');speedAttacker.turns=speedTarget.turns=2;speedTarget.h=true;
  assert(escOpts(speedAttacker,speedTarget,foot).some(x=>x.kind==='escape'&&x.n==='Velocidade 1'),'Velocidade 1 deve ser uma opção de escape contra Super Luz do Pé');
  const speedHp=speedTarget.cur.hp;attack(speedAttacker,speedTarget,foot);const speedEscape=S.G.pend?.opts.find(x=>x.kind==='escape'&&x.n==='Velocidade 1');assert(speedEscape);S.G.pend.cb(speedEscape);assert.equal(speedTarget.cur.hp,speedHp,'Velocidade 1 evita Super Luz do Pé');
  const [closeAttacker,airOpponent]=duel('minato-hokage','naruto');closeAttacker.turns=2;airOpponent.position='air';
  assert.match(why(closeAttacker,airOpponent,foot),/curto alcance/,'Super Luz do Pé não alcança um alvo voando');
}
{
  const pulse=CH['minato-guerra'].T.find(t=>t.id==='sensorTerrestre');assert(pulse,'Minato Guerra deve ter Sensoriamento Terrestre');
  assert.equal(pulse.rk,'A');assert.equal(pulse.ck,2000);assert.equal(pulse.sensorGround,true);assert.equal(pulse.sensorPulse,true);assert.equal(pulse.sensorLevel,1);
  const [minato,target]=duel('minato-guerra','naruto'),probe={id:'groundSensorProbe',n:'Ataque oculto de teste',t:'atk',atk:1000,speed:1,esc:['ev']};target.hidden=true;
  assert.match(why(minato,target,probe),/sensorial/,'sem pulso, Minato não localiza um alvo oculto');
  assert.equal(why(minato,target,pulse),'','Minato no solo pode pulsar o sensor');
  const ck=minato.cur.ck;act(minato,pulse,target);assert.equal(minato.cur.ck,ck-2000);assert.equal(minato.on.sensorTerrestre,1);assert.equal(reactionOf(minato),1,'o sensor terrestre não concede bônus de Reação');
  assert(canSense(minato,1,target),'pulso detecta alvo oculto no solo');assert.equal(why(minato,target,probe),'','pulso permite localizar o alvo oculto no solo');
  target.position='underground';assert(canSense(minato,1,target),'pulso detecta alvo no subsolo');
  target.position='air';assert(!canSense(minato,1,target),'pulso não detecta alvo voando');assert.match(why(minato,target,probe),/sensorial/);
  target.position='ground';minato.position='air';assert(!canSense(minato,1,target),'sensor deixa de funcionar se Minato perde contato com o solo');assert.match(why(minato,target,pulse),/contato físico com o solo/);
  minato.position='ground';const ck2=minato.cur.ck;act(minato,pulse,target);assert.equal(minato.cur.ck,ck2-2000,'uma nova pulsação cobra novamente 2.000 CK');assert.equal(minato.on.sensorTerrestre,1,'renovar a pulsação não desliga o sensor');
  tick();assert.equal(minato.on.sensorTerrestre,undefined,'a pulsação expira ao fim do ciclo atual');
}
{
  const prep=CH.minato.T.find(t=>t.id==='hiraishinPrep');assert(prep,'Minato deve possuir Preparação de Terreno para o Hiraishin');
  for(const key of Object.keys(CH).filter(key=>key.startsWith('minato')))assert(CH[key].T.some(t=>t.id==='hiraishinPrep'),`${key} deve possuir a Preparação de Terreno`);
  const [p,o]=duel('minato','naruto');assert.equal(p.hiraishinPocket,6);const ag=p.cur.ag;
  p.cur.ag=1000;assert.match(why(p,o,{...prep,count:2}),/Falta AG/,'preparação exige mais que 1.000 AG restantes');p.cur.ag=ag;
  assert.equal(why(o,p,prep),'Só Minato pode preparar kunai do Hiraishin');
  assert.match(why(p,o,{...prep,count:7}),/Só há 6 kunai/,'não permitir escolher mais kunai do que as disponíveis');
  act(p,{...prep,count:2},o);assert.equal(p.cur.ag,ag-1000);assert.equal(p.hiraishinTerrain,2);assert.equal(p.hiraishinPocket,4);assert.equal(p.use.hiraishinPrep,1);
  assert.match(why(p,o,prep),/Já há kunai preparadas/,'não preparar mais enquanto ainda há kunai no campo');
  p.hiraishinTerrain=0;act(p,{...prep,count:3},o);assert.equal(p.hiraishinTerrain,3);assert.equal(p.hiraishinPocket,1,'kunai no bolso podem ser preparadas após o campo ser limpo');
}
{
  const [p,o]=duel('minato','naruto'),strike={id:'hiraishinTestStrike',n:'Ataque de teste',t:'atk',atk:100000,speed:20,esc:[]};
  assert(!escOpts(o,p,strike).some(x=>x.kind==='hiraishin'),'Hiraishin não aparece sem preparação do terreno');
  p.hiraishinTerrain=1;p.hiraishinPocket=5;p.cur.ck=10000;p.baseReaction=0;p.immobilizedThisTurn=true;
  assert(escOpts(o,p,strike).some(x=>x.kind==='hiraishin'),'Hiraishin dispensa Reação e continua utilizável sob imobilização física');
  o.hidden=true;assert(!escOpts(o,p,strike).some(x=>x.kind==='hiraishin'),'Hiraishin ainda exige perceber o ataque');o.hidden=false;
  p.immobilizedThisTurn=false;p.on.surprised=1;assert(!escOpts(o,p,strike).some(x=>x.kind==='hiraishin'),'Genjutsu que incapacita mentalmente impede Hiraishin');delete p.on.surprised;
  p.koto=1;assert(!escOpts(o,p,strike).some(x=>x.kind==='hiraishin'),'Koto impede Hiraishin');p.koto=0;
  p.izanamiTrapped=true;assert(!escOpts(o,p,strike).some(x=>x.kind==='hiraishin'),'Izanami impede Hiraishin');p.izanamiTrapped=false;
  p.mentalControlTurns=1;assert(!escOpts(o,p,strike).some(x=>x.kind==='hiraishin'),'incapacitação mental por Genjutsu impede Hiraishin');p.mentalControlTurns=0;
  p.cur.ck=5000;assert(!escOpts(o,p,strike).some(x=>x.kind==='hiraishin'),'a fuga exige CK acima do custo de 5.000');
}
{
  const [p,o]=duel('minato','naruto');p.hiraishinTerrain=6;p.hiraishinPocket=0;
  const strike={id:'hiraishinSixUseStrike',n:'Ataque de teste',t:'atk',atk:100000,speed:20,esc:[]},hp=p.cur.hp,ck=p.cur.ck;
  for(let i=1;i<=6;i++){attack(o,p,strike);const choice=S.G.pend?.opts.find(x=>x.kind==='hiraishin');assert(choice,`Hiraishin deve estar disponível para o uso ${i}`);S.G.pend.cb(choice);assert.equal(p.hiraishinUses,i)}
  assert.equal(p.hiraishinTerrain,0,'cada teleporte usa uma kunai marcada do campo');assert.equal(p.hiraishinPocket,6,'cada kunai usada retorna ao bolso');assert.equal(p.cur.ck,ck-30000,'cada um dos seis usos custa 5.000 CK');assert.equal(p.cur.hp,hp,'fuga Hiraishin evita todo o dano');
  assert(!escOpts(o,p,strike).some(x=>x.kind==='hiraishin'),'o limite total de seis usos impede uma sétima fuga');
}
{
  const [itachi,target]=duel('itachi','minato');target.hiraishinTerrain=3;target.hiraishinPocket=3;
  const single={id:'singleFieldTest',n:'Ataque individual de teste',t:'atk',atk:0,speed:1,esc:[]};
  attack(itachi,target,single);assert.equal(target.hiraishinTerrain,3,'ataques individuais não limpam o campo preparado');assert.equal(target.hiraishinUses,0,'a IA não gasta Hiraishin para evitar um golpe sem dano ou efeito');
  const global=CH.itachi.T.find(t=>t.id==='amaterasuDouble');assert(global?.clearsHiraishinTerrain,'a Camada Dupla de Amaterasu deve estar explicitamente marcada como técnica global');
  attack(itachi,target,{...global,atk:0,ck:0,hp:0});
  assert.equal(target.hiraishinTerrain,0,'técnica marcada como global remove kunai ainda no campo');assert.equal(target.hiraishinPocket,3,'a limpeza global não afeta as kunai guardadas no bolso');
}
{
  S.SEL.me='naruto';S.SEL.ai='minato';S.SEL.d=1;S.SEL.cpu=false;S.SEL.banTechnique='';
  start();assert.equal(S.G.order[0],1,'Relâmpago Amarelo faz Minato começar mesmo com menos AG');
  S.G=null;S.SEL.me='naruto';S.SEL.ai='sasuke';
}
{
  const [p,o]=duel('naruto','minato-full');o.h=true;
  const strike={id:'testMinatoGuard',n:'Golpe de 50 mil',t:'atk',atk:50000,speed:1,esc:[]};
  const choices=escOpts(p,o,strike),coat=choices.find(x=>x.kind==='guard'&&x.tech.id==='colete');
  assert(coat,'Colete deve ser oferecido quando impede o golpe');
  const hp=o.cur.hp,ag=o.cur.ag;attack(p,o,strike);const pending=S.G.pend.opts.find(x=>x.kind==='guard'&&x.tech.id==='colete');
  assert(pending);S.G.pend.cb(pending);assert.equal(o.cur.hp,hp);assert.equal(o.cur.ag,ag-2000);
  const weak={id:'testWeak',n:'Golpe fraco',t:'atk',atk:20000,speed:1,esc:[]};
  assert(!escOpts(p,o,weak).some(x=>x.kind==='guard'),'não oferecer defesa quando DEF base já impede o golpe');
}
{
  for(const key of ['minato-jonnin','minato-hokage','minato-guerra','minato-full'])assert(CH[key].T.some(t=>t.id==='instantLightningSword'),`${key} deve ter Espada Relâmpago Instantânea`);
  assert(!CH.minato.T.some(t=>t.id==='instantLightningSword'),'Canônico não inclui a Espada Relâmpago Instantânea fora da lista exaustiva da fase');
  const [p,o]=duel('minato-jonnin','naruto'),sword=CH['minato-jonnin'].T.find(t=>t.id==='instantLightningSword');p.on.kunai=99;o.mx.def=1000;o.h=true;
  assert.equal(why(p,o,sword),'','Espada deve exigir Kunai empunhada e funcionar em curto alcance');
  const opts=escOpts(p,o,sword);assert(opts.some(x=>x.n==='Evasiva'));assert(opts.some(x=>x.n==='Kawarimi'),'Kawarimi explicitamente listado deve funcionar também neste golpe curto');
  const hp=o.cur.hp;attack(p,o,sword);const kaw=S.G.pend.opts.find(x=>x.n==='Kawarimi');assert(kaw);S.G.pend.cb(kaw);assert.equal(o.cur.hp,hp);assert.equal(o.use.kaw,1);assert.equal(o.cur.ck,o.mx.ck-500);
  const [p2,o2]=duel('minato-jonnin','naruto');p2.on.kunai=99;o2.h=true;o2.mx.def=1000;const hp2=o2.cur.hp;attack(p2,o2,sword);S.G.pend.cb(null);assert.equal(o2.cur.hp,hp2-(p2.mx.atk+5000),'ATK da espada é ATK Minato + 5.000 da Kunai empunhada');
}
{
  const phases=['minato-jonnin','minato-hokage','minato-guerra','minato','minato-full'];
  for(const key of phases)assert(CH[key].T.some(t=>t.id==='guidedThunder'),`${key} deve ter Trovão Guiado`);
  const [p,o]=duel('naruto','minato-hokage');o.h=true;const strike={id:'guidedTest',n:'Ataque frontal',t:'atk',atk:100000,speed:1,esc:[]};
  const opts=escOpts(p,o,strike),guard=opts.find(x=>x.tech?.id==='guidedThunder');assert(guard,'Trovão Guiado deve surgir contra ataque frontal individual');
  assert(!escOpts(p,o,{...strike,id:'fieldwide',maxTargets:Infinity}).some(x=>x.tech?.id==='guidedThunder'),'não pode responder a técnica de campo inteiro');
  assert(!escOpts(p,o,{...strike,id:'behind',frontal:false}).some(x=>x.tech?.id==='guidedThunder'),'não pode responder a ataque não frontal');
  const hp=o.cur.hp,ck=o.cur.ck;attack(p,o,strike);const pending=S.G.pend.opts.find(x=>x.tech?.id==='guidedThunder');assert(pending);S.G.pend.cb(pending);
  assert.equal(o.cur.hp,hp,'redirecionar o ataque impede dano a Minato sem teste de DEF');assert.equal(o.cur.ck,ck-25000,'Trovão Guiado custa 25.000 CK por resposta');
}
{
  const [p,o]=duel('minato','naruto'),seal=CH.minato.T.find(t=>t.id==='hiraishinSeal');assert(seal);o.h=true;const hp=o.cur.hp,ck=p.cur.ck,ag=p.cur.ag;
  attack(p,o,seal);const ev=S.G.pend.opts.find(x=>x.n==='Evasiva');assert(ev,'Selo isolado deve poder ser evitado com Evasiva');S.G.pend.cb(ev);assert.equal(o.hiraishinMarkedBy,undefined,'Evasiva evita a aplicação da marca');
  const [p2,o2]=duel('minato','naruto'),seal2=CH.minato.T.find(t=>t.id==='hiraishinSeal');o2.h=true;const hp2=o2.cur.hp;attack(p2,o2,seal2);S.G.pend.cb(null);
  assert.deepEqual(o2.hiraishinMarkedBy,{0:true},'Selo marca o alvo vivo por usuário');assert.equal(p2.hiraishinMarkCount,1);assert.equal(o2.cur.hp,hp2,'a marca não causa dano');assert.equal(p2.cur.ck,ck-1000);assert.equal(p2.cur.ag,ag-100);tick();assert.deepEqual(o2.hiraishinMarkedBy,{0:true},'a marca permanece ativa durante a luta');
  tick();p2.atk=0;assert.match(why(p2,o2,seal2),/já está marcado/,'não permite reaplicar selo ao mesmo alvo após a recarga');
  const [hokage,target]=duel('minato-hokage','naruto');assert.equal(cst(hokage,CH['minato-hokage'].T.find(t=>t.id==='hiraishinSeal'),'ck'),800,'Legado reduz 20% do custo CK do selo');
}
{
  const phases=['minato-hokage','minato-guerra','minato','minato-full'];
  for(const key of phases)assert(CH[key].T.some(t=>t.id==='rasenganSerial'),`${key} deve ter Rajada Rasengan`);
  assert(!CH['minato-jonnin'].T.some(t=>t.id==='rasenganSerial'),'Jōnin não recebe Rajada Rasengan');
  const t=CH['minato-hokage'].T.find(x=>x.id==='rasenganSerial');
  assert.equal(t.rk,'S');assert.equal(t.atk,100000);assert.equal(t.ck,5000);assert.equal(t.maxTargets,2);assert.deepEqual(t.esc,['cint','v2']);
  const [solo,target]=duel('minato-hokage','naruto');solo.turns=2;target.h=true;target.mx.def=0;
  const soloHp=target.cur.hp,soloCk=solo.cur.ck;assert.equal(attackPowerAgainst(solo,target,t),100000);
  attack(solo,target,t);S.G.pend?.cb(null);assert.equal(target.cur.hp,soloHp-100000,'sem clone, os dois Rasengan acertam o mesmo alvo');assert.equal(solo.cur.ck,soloCk-5000);
  const [split,oneClone]=duel('minato-hokage','naruto');split.turns=2;oneClone.h=true;oneClone.mx.def=0;oneClone.cloneCount=1;
  const splitHp=oneClone.cur.hp;assert.equal(attackPowerAgainst(split,oneClone,t),50000,'um clone divide a potência ao meio entre clone e alvo real');
  attack(split,oneClone,t);S.G.pend?.cb(null);assert.equal(oneClone.cloneCount,0);assert.equal(oneClone.cur.hp,splitHp-50000,'o clone intercepta um Rasengan e o alvo real recebe o outro');
  const [both,twoClones]=duel('minato-hokage','naruto');both.turns=2;twoClones.h=true;twoClones.cloneCount=2;
  const clonesHp=twoClones.cur.hp;assert.equal(attackPowerAgainst(both,twoClones,t),0,'dois clones interceptam ambos os Rasengan');
  attack(both,twoClones,t);assert.equal(twoClones.cloneCount,0);assert.equal(twoClones.cur.hp,clonesHp,'dois clones absorvem os dois alvos sem dano ao original');
}
{
  const phases=['minato-hokage','minato-guerra','minato','minato-full'];
  for(const key of phases){assert(CH[key].T.some(t=>t.id==='fourSymbolsSeal'),`${key} deve ter Card Selamento`);assert(CH[key].T.some(t=>t.id==='fourSymbolsVessel'),`${key} deve ter Card Recipiente`)}
  assert(!CH['minato-jonnin'].T.some(t=>['fourSymbolsSeal','fourSymbolsVessel'].includes(t.id)),'Jōnin não recebe o Selo de Quatro Símbolos');
  const first=CH['minato-hokage'].T.find(t=>t.id==='fourSymbolsSeal'),finish=CH['minato-hokage'].T.find(t=>t.id==='fourSymbolsVessel');
  assert.equal(first.rk,'SSS');assert.equal(first.ck,20000);assert.equal(finish.rk,'SSS');assert.equal(finish.ag,1000);assert.equal(first.seal,undefined,'o card inicial não conta como selamento consumado contra Edo');assert.equal(cst(mk('minato-hokage',true,0),first,'ck'),16000,'Legado reduz o CK do Card Selamento em 20%');
	 const [turnOne,targetOne]=duel('minato-hokage','minato');turnOne.turns=1;assert.match(why(turnOne,targetOne,first),/Trapaça no 1º turno/,'o Card Selamento é proibido no primeiro turno');assert.match(why(turnOne,targetOne,finish),/contato bem-sucedido/,'o recipiente não pode ser usado sem contato');
	 const [alreadyAttacked,priorTarget]=duel('minato-hokage','minato');alreadyAttacked.atk=1;assert.match(why(alreadyAttacked,priorTarget,first),/Já atacou neste turno/,'não inicia o Selo depois de consumir a ação de ataque');
	 const [lowAgMinato,lowAgTarget]=duel('minato-hokage','minato');lowAgMinato.cur.ag=1000;assert.match(why(lowAgMinato,lowAgTarget,first),/AG acima de 1.000/,'não permite iniciar a sequência sem recursos para o Card Recipiente');

  const [attacker,target]=duel('minato-hokage','minato');target.baseReaction=2;
  const noSensor=escOpts(attacker,target,first);assert(!noSensor.some(x=>['Evasiva','Kawarimi','Velocidade 1'].includes(x.n)),'Reação 2 sem Sensorial não libera as fugas do Selo');
  target.on.sensorMinato=99;assert(canSense(target,1,attacker));assert.equal(reactionOf(target),2);
  const sensorEscapes=escOpts(attacker,target,first);for(const name of ['Evasiva','Kawarimi','Velocidade 1'])assert(sensorEscapes.some(x=>x.n===name),`${name} exige e aparece com Sensorial e Reação 2`);
  const originalNarutoTechniques=CH.naruto.T;const weakSensor={id:'testSensorLevel1',sensor:true,sensorLevel:1};CH.naruto.T=[...originalNarutoTechniques,weakSensor];
  try{const [lowAttacker,lowReaction]=duel('minato-hokage','naruto');lowReaction.on.testSensorLevel1=99;lowReaction.baseReaction=1;assert(canSense(lowReaction,1,lowAttacker));assert.equal(reactionOf(lowReaction),1);assert(!escOpts(lowAttacker,lowReaction,first).some(x=>['Evasiva','Kawarimi','Velocidade 1'].includes(x.n)),'Sensorial sem Reação mínima 2 não libera as fugas');}
  finally{CH.naruto.T=originalNarutoTechniques}

  const [hiraishinAttacker,hiraishinTarget]=duel('minato-hokage','minato');hiraishinTarget.h=true;hiraishinTarget.hiraishinTerrain=1;
  const teleport=escOpts(hiraishinAttacker,hiraishinTarget,first).find(x=>x.kind==='hiraishin');assert(teleport,'Hiraishin defensivo permanece como fuga adicional ao contato');
  attack(hiraishinAttacker,hiraishinTarget,first);S.G.pend.cb(teleport);assert(!hiraishinAttacker.sealFourSymbolsFollowup);assert.equal(hiraishinTarget.hiraishinUses,1,'Hiraishin evita o contato e encerra a tentativa');

  const [escapedMinato,escapedTarget]=duel('minato-hokage','minato');escapedTarget.h=true;escapedTarget.on.sensorMinato=99;const beforeEscapeHp=escapedTarget.cur.hp,beforeEscapeCk=escapedMinato.cur.ck;
  attack(escapedMinato,escapedTarget,first);const speedEscape=S.G.pend.opts.find(x=>x.n==='Velocidade 1');assert(speedEscape);S.G.pend.cb(speedEscape);
	 assert(!escapedMinato.sealFourSymbolsFollowup,'qualquer fuga cancela toda a sequência');assert.equal(escapedMinato.atk,1,'a tentativa de contato consome a ação de ataque mesmo se o alvo escapar');assert.equal(escapedTarget.cur.hp,beforeEscapeHp);assert.equal(escapedMinato.cur.ck,beforeEscapeCk-cst(escapedMinato,first,'ck'),'o custo do card inicial é pago mesmo quando o contato falha');

  const [minato,edo]=duel('minato-hokage','minato-guerra');minato.turns=2;const ck=minato.cur.ck,ag=minato.cur.ag,edoHp=edo.cur.hp;
	 assert.equal(why(minato,edo,first),'');attack(minato,edo,first);assert(minato.sealFourSymbolsFollowup,'contato bem-sucedido exige o segundo card');assert.equal(minato.atk,1,'o Card Selamento consome a ação de ataque');assert.equal(why(minato,edo,finish),'','o Card Recipiente conclui a sequência mesmo com a ação marcada como usada');assert.match(why(minato,edo,first),/Card Recipiente/,'nenhuma ação pode interromper o follow-up obrigatório');assert.equal(minato.cur.ck,ck-16000);assert.equal(edo.cur.hp,edoHp);
  attack(minato,edo,finish);assert(!minato.sealFourSymbolsFollowup);assert.equal(edo.cur.hp,0,'Card Recipiente sela e derrota o Edo');assert.equal(minato.cur.ag,ag-1000);assert.equal(S.G.lastTech,finish,'o Card Recipiente é o selo registrado para derrotar Edo');assert.equal(chk(),1);assert.match(S.G.msg,/foi selado/);

  const [cloneBreaker,cloneTarget]=duel('minato-hokage','naruto');cloneTarget.cloneCount=1;const cloneHp=cloneTarget.cur.hp;attack(cloneBreaker,cloneTarget,first);assert.equal(cloneTarget.cloneCount,0);assert.equal(cloneTarget.cur.hp,cloneHp);assert(!cloneBreaker.sealFourSymbolsFollowup,'clone intercepta o contato e impede o Card Recipiente');
}
{
  const [p,o]=duel('minato-full','naruto'),pill=CH['minato-full'].T.find(t=>t.id==='bloodPill');
  p.cur.hp=p.mx.hp-5000;p.cur.ag=p.mx.ag-3000;act(p,pill,o);
  assert.equal(p.cur.hp,p.mx.hp);assert.equal(p.cur.ag,p.mx.ag);
  assert.equal(p.use.bloodPill,1);
}
{
  const [p,o]=duel('minato-full','naruto'),head=CH['minato-full'].T.find(t=>t.id==='headbutt');const hp=p.cur.hp,ag=p.cur.ag;attack(p,o,head);assert.equal(p.cur.hp,hp-500,'Cabeçada custa 500 HP do Minato');assert.equal(p.cur.ag,ag-1000,'Cabeçada custa 1.000 AG');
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

{
  for(const [key,ch] of Object.entries(CH))for(const t of ch.T)if(elementsOf(t).length)assert(Array.isArray(t.elements)&&t.elements.length,`${key}/${t.id} precisa declarar elements explicitamente`);
  const cycle=[['fire','wind'],['wind','lightning'],['lightning','earth'],['earth','water'],['water','fire']];
  for(const [strong,weak] of cycle){assert.equal(compareElementalPower([strong],[weak]).defenseFactor,.5,`${strong} deve reduzir pela metade a DEF de ${weak}`);assert.equal(compareElementalPower([weak],[strong]).attackFactor,.5,`${weak} deve ter ATK reduzido contra ${strong}`)}
  assert.deepEqual(compareElementalPower(['fire'],[]),{attackFactor:1,defenseFactor:1,relation:'neutral'},'defesa não elemental não perde DEF');
  assert.deepEqual(nonImmuneElements(['fire','wind'],['fire']),['wind']);assert(isCompletelyImmune(['fire'],['fire']));assert(!isCompletelyImmune(['fire','wind'],['fire']));
}
{
  const [attacker,target]=duel('naruto','sasuke');target.sus=3;target.h=true;
  const fire={id:'fireOnly',n:'Ataque de Fogo',t:'atk',atk:1e6,tg:15,speed:1,esc:[],elements:['fire']};
  const hp=target.cur.hp;attack(attacker,target,fire);if(S.G.pend)S.G.pend.cb(null);assert.equal(target.cur.hp,hp,'Susanoo até Parcialmente Completo é imune ao componente Fogo');
  attacker.atk=0;const mixed={...fire,id:'mixed',n:'Fogo e Vento',atk:5e5,elements:['fire','wind']};attack(attacker,target,mixed);if(S.G.pend)S.G.pend.cb(null);assert.equal(target.cur.hp,hp,'a natureza não imune permite a técnica, mas a potência não é duplicada nem ignora a DEF do Susanoo');
  attacker.atk=0;attack(attacker,target,{...mixed,id:'mixedOverpower',atk:1e6});if(S.G.pend)S.G.pend.cb(null);assert.equal(target.cur.hp,hp-1e6,'o componente Vento permanece relevante e o ATK total original basta para superar a DEF');
}
{
  const [audible,masked]=duel('itachi','naruto');audible.eyesClosed=true;const hearing=CH.itachi.T.find(t=>t.id==='hearing');act(audible,hearing,masked);masked.on.chakraMask=99;
  assert(canSense(audible,1,masked),'Personificação de Chakra não burla sensoriamento auditivo');
  assert.equal(reactionOf(mk('naruto',true,0)),1,'reação base permanece 1');
}
{
  const [attacker,target]=duel('naruto','minato-full');target.h=true;
  const fire={id:'fireStrike',n:'Ataque de Fogo',t:'atk',atk:60000,tg:15,speed:1,esc:[],elements:['fire']};
  const options=escOpts(attacker,target,fire),wall=options.find(x=>x.tech?.id==='waterWall');assert(wall,'Parede de Água deve ser oferecida após aplicar a fraqueza Fogo contra Água');
  const hp=target.cur.hp;attack(attacker,target,fire);const selected=S.G.pend.opts.find(x=>x.tech?.id==='waterWall');assert(selected);S.G.pend.cb(selected);assert.equal(target.cur.hp,hp,'DEF de Água 50.000 supera ATK de Fogo reduzido a 30.000');
}
{
  const [attacker,target]=duel('naruto','minato-full'),coat=CH['minato-full'].T.find(t=>t.id==='colete');
  act(target,coat,attacker);assert.equal(defOf(target),55000,'Colete soma 10.000 à DEF corporal enquanto ativo');
  const shieldedHP=target.cur.hp;attack(attacker,target,{id:'hit5',n:'Golpe 5k',t:'atk',atk:5000,speed:1,esc:[]});assert.equal(target.cur.hp,shieldedHP);assert(target.on.colete,'Colete persiste se a potência não supera sua própria DEF');
  target.atk=0;attack(attacker,target,{id:'hit15',n:'Golpe 15k',t:'atk',atk:15000,speed:1,esc:[]});assert(!target.on.colete,'ataque acima da DEF própria do Colete o destrói, mesmo se a DEF base ainda impedir dano');
  const [a,b]=duel('naruto','minato-full'),c=CH['minato-full'].T.find(t=>t.id==='colete');act(b,c,a);const hp=b.cur.hp;b.h=true;attack(a,b,CH.naruto.T.find(t=>t.id==='kunaiThrow'));assert(S.G.pend);S.G.pend.cb(null);assert.equal(b.cur.hp,hp-5000,'Arremesso de Kunai atravessa Colete ao ignorar DEF corporal');assert(!b.on.colete,'Kunai especificada como penetrante destrói o Colete');
}
{
  const dome=CH['minato-full'].T.find(t=>t.id==='rockDome');assert(dome?.persistentDefense&&dome.defenseLayer==='external','Minato Full recebe Cúpula de Rocha por possuir Doton');
  const [attacker,target]=duel('naruto','minato-full'),ck=target.cur.ck;act(target,dome,attacker);const hp=target.cur.hp;assert.equal(target.cur.ck,ck-2000);tick();assert(target.on.rockDome,'Cúpula não tem manutenção e não expira no tick');
  attack(attacker,target,{id:'weakHit',n:'Golpe 8k',t:'atk',atk:8000,speed:1,esc:[]});assert.equal(target.cur.hp,hp,'Cúpula bloqueia ataques até DEF 10.000');assert(target.on.rockDome);
  target.atk=0;attack(attacker,target,{id:'breakDome',n:'Golpe 20k',t:'atk',atk:20000,speed:1,esc:[]});assert(!target.on.rockDome,'Cúpula quebra quando o ATK supera sua DEF');assert.equal(target.cur.hp,hp,'ataque que destrói a cúpula ainda pode ser contido pela DEF corporal');
  target.atk=0;act(target,dome,attacker);const hp2=target.cur.hp;target.h=true;attack(attacker,target,{id:'breakDome2',n:'Golpe 50k',t:'atk',atk:50000,speed:1,esc:[]});if(S.G.pend)S.G.pend.cb(null);assert.equal(target.cur.hp,hp2-50000,'após romper a cúpula, o golpe é comparado com a DEF corporal');
}
{
  const [p,o]=duel('minato','naruto'),cut=CH.minato.T.find(t=>t.id==='flyingRaijinCut'),clone=CH.minato.T.find(t=>t.id==='shadowShurikenClone');
  p.turns=1;
  assert.equal(why(p,o,cut),'Trapaça no 1º turno','Corte do Raijin Voador é trap e não pode ser usado no primeiro turno');
  assert.deepEqual(clone.esc,['air','cint'],'Clone da Sombra de Shuriken mantém voo e acrescenta Cintilação');
  assert(escOpts(p,o,clone).some(x=>x.kind==='escape'&&x.n==='Cintilação'),'Cintilação é oferecida como fuga do Clone da Sombra de Shuriken');
}
{
  const [p,o]=duel('itachi','itachi'),nails=CH.itachi.T.find(t=>t.id==='nails');p.turns=1;o.use.kaw=5;o.cur.ck=5000;
  assert.deepEqual([nails.atk,nails.ck,nails.controlledTurns,nails.cd],[30000,7000,1,2]);
  assert(nails.supplementary&&nails.requiresSensorForEscape&&nails.escapeSpeed===1,'mantém a fuga sensorial/velocidade e a natureza suplementar');
  assert.match(why(p,o,nails),/Trapaca|Trapaça/,'Paralisia dos Pregos não pode ser usada no primeiro turno sem fuga adequada');
  o.cur.ck=o.mx.ck;
  assert.equal(why(p,o,nails),'','Kai comum disponível conta como fuga para a regra de trap');
  assert(escOpts(p,o,nails).some(x=>x.kind==='common-kai-escape'),'Kai comum aparece como escape da Paralisia dos Pregos');
  o.cur.ck=5000;
  o.eyesClosed=true;act(o,CH.itachi.T.find(t=>t.id==='hearing'),p);assert.equal(why(p,o,nails),'','Sensorial próprio + velocidade I permitem a fuga já no primeiro turno');
  assert(escOpts(p,o,nails).some(x=>x.kind==='escape'&&x.n==='Velocidade 1'));
}
{
  const [p,o]=duel('itachi','itachi'),nails=CH.itachi.T.find(t=>t.id==='nails');p.turns=2;o.h=true;o.use.kaw=5;
  const hp=o.cur.hp,ck=o.cur.ck;
  attack(p,o,nails);
  const kai=S.G.pend?.opts.find(x=>x.kind==='common-kai-escape');assert(kai,'Kai comum pode ser escolhido como reação');
  S.G.pend.cb(kai);
  assert.equal(o.cur.hp,hp,'Kai evita o dano e a imobilização dos Pregos');
  assert.equal(o.cur.ck,ck-nails.ck,'Kai paga o CK correspondente ao custo dos Pregos');
  assert.equal(o.controlled,0);
}
{
  const [p,o]=duel('itachi','itachi'),nails=CH.itachi.T.find(t=>t.id==='nails');p.turns=2;o.use.kaw=5;o.cur.ck=6000;o.cur.hp=200000;
  attack(p,o,nails);
  assert.equal(o.controlled,1,'fora da imunidade, Pregos paralisam por um turno');
  assert.equal(o.nailsImmunityTurns,2,'acerto bem-sucedido concede dois turnos de imunidade');
  assert.equal(p.cd.nails,3,'recarga 2 usa a contagem interna do motor para dois turnos completos');
  const immuneHp=o.cur.hp,attackerCk=p.cur.ck;p.cd.nails=0;
  assert.match(why(p,o,nails),/imune à Paralisia dos Pregos/,'a imunidade bloqueia a técnica durante o período');
  attack(p,o,nails);
  assert.equal(o.cur.hp,immuneHp,'a imunidade integral evita dano e novo controle');
  assert.equal(p.cur.ck,attackerCk,'a tentativa contra alvo imune não consome CK');
  assert.equal(p.use.nails,1,'a tentativa contra alvo imune não consome uso nem recarga');
}
{
  const [p,o]=duel('itachi','itachi');S.G.order=[1,0];S.G.i=0;o.nailsImmunityTurns=2;
  endTurn();assert.equal(o.nailsImmunityTurns,1,'o primeiro turno do alvo consome uma rodada de imunidade');
  endTurn();assert.equal(o.nailsImmunityTurns,1,'a imunidade não decai no turno do atacante');
  endTurn();assert.equal(o.nailsImmunityTurns,0,'a imunidade termina após o segundo turno do alvo');
}
{
  const [p,o]=duel('naruto','sasuke'),sabio=CH.naruto.T.find(t=>t.id==='sabio');act(p,sabio,o);act(p,sabio,o);
  assert.equal(p.cd.sabio,3,'ao desligar, cooldown interno 3 compensa o tick do próprio turno');assert.match(why(p,o,sabio),/Recarga/);
  tick();assert.equal(p.cd.sabio,2);assert.match(why(p,o,sabio),/Recarga/);tick();assert.equal(p.cd.sabio,1);assert.match(why(p,o,sabio),/Recarga/);tick();assert.equal(p.cd.sabio,0);assert.equal(why(p,o,sabio),'');
  setMode(p,'sabio',1);p.on.sabio=1;tick();assert.equal(p.cd.sabio,2,'expirar pelo temporizador também inicia dois turnos completos de cooldown');
}
{
  const [attacker,target]=duel('sasuke','naruto');target.diff=2;
  const kunai=CH.sasuke.T.find(t=>t.id==='kunaiThrow'),opts=escOpts(attacker,target,kunai);
  assert.equal(estimateDamage(target,5000,kunai),5000,'IA deve estimar dano direto no HP sem comparar com DEF corporal');
  const reactionRandom=Math.random;Math.random=()=>0;
  try{assert(opts.includes(aiEsc(target,opts,5000,kunai)),'IA deve escolher uma reação legal à Kunai, sem presumir que evasão é sempre a melhor opção')}
  finally{Math.random=reactionRandom}
  const [a,b]=duel('sasuke','minato-full');b.on.rockDome=99;assert.equal(estimateDamage(b,5000,kunai),0,'proteção externa bloqueia Kunai se sua DEF supera o arremesso');
}
{
  const [f,o]=duel('naruto','sasuke');f.h=false;f.diff=2;f.turns=1;S.G.order=[0,1];S.G.i=0;
  const expensive={id:'sensorHighCost',n:'Sensor avançado caro',t:'flag',sensor:true,sensorLevel:5,ck:5000},cheap={id:'sensorHighCheap',n:'Sensor avançado barato',t:'flag',sensor:true,sensorLevel:5,ck:1000};CH.naruto.T.push(expensive,cheap);
  try{aiTurn(f,o);assert(!f.on.sensorHighCheap,'IA não deve ativar um sensor como ação forçada no primeiro turno');assert(!f.on.sensorHighCost)}finally{CH.naruto.T.splice(CH.naruto.T.indexOf(expensive),2);S.G=null}
}

{
  const [naruto,target]=duel('naruto','sasuke');
  const fox=CH.naruto.T.find(t=>t.id==='rasFox'),claw=CH.naruto.T.find(t=>t.id==='nineClaw');
  assert.match(why(naruto,target,fox),/Requer Manto/,'Rasengan da Raposa Demoníaca exige transformação de Kurama');
  assert.match(why(naruto,target,claw),/Requer chakra de Kurama/,'Garra exige chakra de Kurama');
  act(naruto,CH.naruto.T.find(t=>t.id==='manto1'),target);
  assert.equal(fox.atk(naruto),200000,'Rasengan da Raposa soma o bônus do Manto sem duplicar o ATK-base');
  assert.equal(claw.atk+naruto.mx.atk,400000,'Garra soma seu ATK fixo ao ATK atual/transformado');
  const hp=target.cur.hp;target.h=true;attack(naruto,target,claw);S.G.pend.cb(null);
  assert.equal(naruto.cur.ck,55e4-11000,'Garra cobra 11.000 CK após o Manto elevar a reserva em 100.000');
  assert.equal(naruto.cur.ag,5e5-15000,'Garra cobra 15.000 AG após o Manto elevar a reserva em 100.000');
  assert.equal(target.cur.hp,hp-400000,'Garra atinge HP direto, sem ignorar escudos externos');
  assert.match(why(naruto,target,CH.naruto.T.find(t=>t.id==='rasFox')),/Já atacou/,'Garra consome a ação principal');
}
{
  const [sasuke,target]=duel('sasuke','naruto');
  const fire=CH.sasuke.T.find(t=>t.id==='gbfSasuke');
  assert(fire);assert.equal(fire.rk,'A');assert.equal(fire.atk,50000);assert.equal(fire.ck,3000);assert.equal(fire.maxTargets,15);assert.equal(fire.controlledTurns,2);assert.equal(cooldownOf(fire),1);
  target.h=true;const hp=target.cur.hp;attack(sasuke,target,fire);assert.equal(sasuke.cd.gbfSasuke,2,'recarga rank A de 1 turno é iniciada ao atacar');S.G.pend.cb(null);
  assert.equal(target.cur.hp,hp-50000,'Bola de Fogo causa dano quando supera a DEF corporal');assert.equal(target.controlled,2,'Bola de Fogo atordoa por dois turnos ao atingir');assert.equal(sasuke.atk,1,'Bola de Fogo consome a ação principal por ser ataque com efeito de atordoamento');
  assert.match(why(sasuke,target,{id:'secondAttack',n:'Segundo ataque',t:'atk',atk:50000,speed:1,esc:[]}),/Já atacou/,'Sasuke não pode emendar outro ataque no mesmo turno');
}

{
  const [naruto,target]=duel('naruto-waves','sasuke-academy');
  const kai=CH['naruto-waves'].T.find(t=>t.id==='generalKai');assert(kai,'Kai comum precisa estar disponível no piloto');
  const gen={id:'genericA',n:'Genjutsu A',rk:'A',t:'atk',atk:0,ck:800,genjutsu:true,esc:[]};
  target.h=true;const ck=target.cur.ck;attack(naruto,target,gen);const opt=S.G.pend.opts.find(x=>x.kind==='genjutsu-kai-exact');assert(opt,'Kai comum deve ser uma opção contra Genjutsu até Rank A');assert.equal(opt.cost,800);S.G.pend.cb(opt);assert.equal(target.cur.ck,ck-800);assert.equal(target.on.surprised,undefined,'Kai cancela sem aplicar o Genjutsu');
  const t=CH['naruto-waves'].T.find(x=>x.id==='sexy');assert.equal(t.max,1);naruto.genjutsuUsed=0;assert.equal(why(naruto,{...target,key:'sasuke-academy'},t),'');CH.femaleTest={...CH.naruto,gender:'female'};assert.match(why(naruto,{...target,key:'femaleTest'},t),/masculinos/);delete CH.femaleTest;
  const [user,op]=duel('naruto-waves','sasuke-academy');user.turns=2;op.baseReaction=2;attack(user,op,t);assert(op.on.distracted,'Jutsu Sexy acerta e marca distração');const ambush=CH['naruto-waves'].T.find(x=>x.id==='unexpected');assert.equal(why(user,op,ambush),'','Ataque Inesperado pode seguir a distração se o alvo tem Reação 2');assert.equal(ambush.max,3);op.on.distracted=undefined;assert.match(why(user,op,ambush),/distraído/);
  const roar=CH['naruto-waves'].T.find(x=>x.id==='megaRoar');assert.match(why(user,op,roar),/Manto/);act(user,CH['naruto-waves'].T.find(x=>x.id==='mantoZero'),op);assert.equal(why(user,op,roar),'');assert.equal(roar.atk(user),user.mx.atk+10000);
  const projectile={id:'testProjectile',n:'Projétil',t:'atk',atk:5000,tg:15,speed:1,armament:true,ranged:true,esc:[]};assert(escOpts(op,user,projectile).some(x=>x.kind==='mega-roar-block'),'Mega Rugido pode bloquear projétil de armamento');
}

{
  const oldItachi=CH.itachi.T,oldSasuke=CH.sasuke.T,random=Math.random;
  const gen=oldItachi.find(t=>t.id==='genShar');
  try{
    CH.itachi.T=[gen];CH.sasuke.T=oldSasuke.filter(t=>!t.genjutsuKai);
    const [f,o]=duel('itachi','sasuke');f.diff=2;f.h=false;f.on.shar=1;o.h=true;Math.random=()=>0;
    assert.equal(rankAiAttacks(f,o,[gen])[0]?.[0],gen,'IA deve considerar Genjutsu com ATK 0 quando há efeito útil');
    aiTurn(f,o);assert(S.G.pendingFn);S.G.pendingFn();assert(o.on.surprised,'a IA Difícil deve conseguir usar o Genjutsu selecionado');
    o.on.twoRinnegan=99;assert.equal(rankAiAttacks(f,o,[gen]).length,0,'IA não tenta Genjutsu contra escape/imunidade disponível');
    o.on.twoRinnegan=undefined;o.cloneCount=gen.maxTargets;assert.equal(rankAiAttacks(f,o,[gen]).length,0,'IA não desperdiça Genjutsu quando clones interceptam todos os alvos');
    const generic={id:'testVisualGen',n:'Genjutsu visual genérico',t:'atk',atk:0,genjutsu:true,visual:true,esc:[]};o.cloneCount=0;o.on.shar=1;
    assert.equal(scoreAiAttack(f,o,generic),0,'IA evita Genjutsu automaticamente anulado pelo dōjutsu do alvo');
  }finally{Math.random=random;CH.itachi.T=oldItachi;CH.sasuke.T=oldSasuke;S.G=null}
}

{
  const original=CH.naruto.T,clone=original.find(t=>t.id==='shadowClone'),random=Math.random;
  try{
    CH.naruto.T=[clone];Math.random=()=>0;
    for(const difficulty of [0,1,2]){
      const [f,o]=duel('naruto','sasuke');f.diff=difficulty;f.h=false;
      aiTurn(f,o);assert.equal(f.cloneCount,1,`IA deve conseguir criar clone na dificuldade ${difficulty}`);S.G=null;
    }
    const [poor]=duel('naruto','sasuke');poor.diff=2;poor.cur.ck=400;aiTurn(poor,S.G.P[1]);assert.equal(poor.cloneCount,0,'IA não cria clone sem CK suficiente');S.G=null;
    const [full]=duel('naruto','sasuke');full.diff=2;full.cloneCount=full.cloneLimit;aiTurn(full,S.G.P[1]);assert.equal(full.cloneCount,full.cloneLimit,'IA respeita o limite individual de clones');S.G=null;
  }finally{Math.random=random;CH.naruto.T=original;S.G=null}
}

{
  const [f,o]=duel('sasuke','naruto');f.diff=2;o.mx.def=100000;
  const low={id:'testLowCost',n:'Golpe barato',t:'atk',atk:150000,ck:1000,esc:[]},high={id:'testHighCost',n:'Golpe caro',t:'atk',atk:150000,ck:20000,esc:[]};
  const ranked=rankAiAttacks(f,o,[high,low]);assert.equal(ranked[0]?.[0],low,'entre golpes equivalentes, a IA prefere gastar menos CK');
  o.mx.def=1000000;o.on.surprised=1;
  const punish={id:'testPunish',n:'Golpe contra alvo vulnerável',t:'atk',atk:50000,esc:[]};
  assert.equal(estimateDamage(o,50000,punish),0,'sem vulnerabilidade, a DEF impediria o dano');
  assert(scoreAiAttack(f,o,punish)>0,'IA reconhece que um alvo vulnerável pode receber dano direto no HP');
}

{
  const cut=CH.minato.T.find(t=>t.id==='flyingRaijinCut');assert(cut,'Corte do Raijin Voador deve estar no catálogo');
  const [minato,target]=duel('minato','naruto');minato.on.kunai=99;const ck=minato.cur.ck,ag=minato.cur.ag,pocket=minato.hiraishinPocket;
  assert.equal(why(minato,target,cut),'');attack(minato,target,cut);assert.equal(minato.cur.ck,ck-7000,'Corte cobra 7.000 CK conforme o PDF');assert.equal(minato.cur.ag,ag-5000,'Corte cobra 5.000 AG conforme o PDF');assert.equal(minato.hiraishinPocket,pocket-1,'Corte consome uma Kunai Hiraishin');assert.equal(minato.cd.flyingRaijinCut,3,'Corte inicia recarga');
  assert.equal(target.cur.hp,0,'Corte causa hit kill sem defesa corporal ativa');
  const [a,b]=duel('minato','naruto');a.on.kunai=99;b.baseReaction=5;b.h=true;const opts=escOpts(a,b,cut);assert(opts.some(x=>x.n==='Evasiva'),'Reação 5 oferece Evasiva contra Corte');assert(opts.some(x=>x.n==='Kawarimi'),'Reação 5 oferece Kawarimi contra Corte');
  const [a2,b2]=duel('minato','naruto');a2.on.kunai=99;b2.sus=1;b2.h=true;const hp=b2.cur.hp;attack(a2,b2,cut);assert.equal(b2.cur.hp,hp,'Susanoo ativo impede o hit kill e permite resolução normal');assert.equal(b2.sus,1,'a defesa corporal ativa não é removida pelo hit kill');
  const [a3,b3]=duel('minato','minato-full');a3.on.kunai=99;act(b3,CH['minato-full'].T.find(t=>t.id==='rockDome'),a3);const domeHp=b3.cur.hp;attack(a3,b3,cut);assert.equal(domeHp-b3.cur.hp,53000,'Cúpula de Rocha ativa cancela o hit kill; após quebrá-la, dano alternativo é ATK Minato + Kunai (5.000)');assert(b3.cur.hp>0);
  const [a4,b4]=duel('minato','minato-guerra');a4.on.kunai=99;attack(a4,b4,cut);assert.equal(b4.cur.hp,0,'Corte ilimitado pode derrotar Edo Tensei');chk();assert.equal(S.G.over,1,'Edo Tensei derrotado por hit kill não regenera');
}
{
  const sword=CH['minato-jonnin'].T.find(t=>t.id==='instantLightningSword');assert(sword,'Espada Relâmpago Instantânea deve estar no catálogo Jōnin');
  const [minato,target]=duel('minato-jonnin','naruto');minato.on.kunai=99;target.mx.def=1;const pocket=minato.hiraishinPocket;target.h=true;attack(minato,target,sword);assert(S.G.pend);S.G.pend.cb(null);assert.equal(minato.hiraishinPocket,pocket-1,'Espada usa a Kunai Hiraishin necessária');assert(target.hiraishinMarkedBy?.[0],'ataque confirmado marca o alvo');
  const [m2,t2]=duel('minato-jonnin','naruto');m2.on.kunai=99;t2.h=true;const pocket2=m2.hiraishinPocket,hp=t2.cur.hp;attack(m2,t2,sword);const dodge=S.G.pend.opts.find(x=>x.n==='Evasiva');assert(dodge,'alvo pode escapar da Espada');S.G.pend.cb(dodge);assert.equal(m2.hiraishinPocket,pocket2,'escape impede consumo da Kunai para marcação');assert(!t2.hiraishinMarkedBy?.[0],'escape impede aplicar a marca');assert.equal(t2.cur.hp,hp,'escape impede o dano');
  const [m3,t3]=duel('minato-jonnin','minato-jonnin');m3.on.kunai=99;t3.h=true;act(t3,CH['minato-jonnin'].T.find(x=>x.id==='sensorMinato'),m3);t3.baseReaction=1;const sensorOpts=escOpts(m3,t3,sword);assert(sensorOpts.some(x=>x.kind==='hiraishin-sense-escape'),'sensorial nível 2 oferece opção especial com Reação mínima 2');
}
{
  const step=CH.minato.T.find(t=>t.id==='hiraishinSecondStep');assert(step,'Segundo Passo deve estar no catálogo');
  const [minato,target]=duel('minato-hokage','naruto');target.position='air';target.h=true;const ck=minato.cur.ck,ag=minato.cur.ag,pocket=minato.hiraishinPocket;attack(minato,target,step);assert.equal(minato.cur.ck,ck-5000,'Segundo Passo cobra 5.000 CK');assert.equal(minato.cur.ag,ag-100,'Segundo Passo cobra 100 AG');assert.equal(minato.hiraishinPocket,pocket-1,'Segundo Passo consome uma Kunai Hiraishin');assert(minato.hiraishinFollowup,'Segundo Passo deixa ataque complementar obrigatório');assert.equal(minato.position,'air','teleporte aproxima Minato da posição aérea do alvo');assert(minato.hiraishinRangeAdvantage,'teleporte registra vantagem de alcance');assert.match(why(minato,target,CH['minato-hokage'].T.find(t=>t.id==='hiraishinPrep')),/concluir o Segundo Passo/i,'não se pode encerrar com uma ação não ofensiva');
  const shortAttack=CH['minato-hokage'].T.find(t=>t.id==='superLightFoot');target.mx.def=1;assert.equal(why(minato,target,shortAttack),'','teleporte permite ataque curto contra alvo alto no mesmo turno');const hp=target.cur.hp;attack(minato,target,shortAttack);if(S.G.pend)S.G.pend.cb(null);assert(!minato.hiraishinFollowup,'ataque complementar consome a obrigação');assert(target.cur.hp<hp,'ataque complementar é resolvido no mesmo turno');
  const [m2,t2]=duel('minato','naruto');t2.h=true;t2.baseReaction=4;t2.speed=4;const opts=escOpts(m2,t2,step);assert(opts.some(x=>x.kind==='hiraishin-step-escape'),'Reação 4 e Velocidade 4 oferecem defesa ao Segundo Passo');t2.speed=3;assert(!escOpts(m2,t2,step).some(x=>x.kind==='hiraishin-step-escape'),'sem Velocidade 4, a defesa não é oferecida');t2.speed=4;t2.baseReaction=3;assert(!escOpts(m2,t2,step).some(x=>x.kind==='hiraishin-step-escape'),'sem Reação 4, a defesa não é oferecida');
}
{
  const version=CH['sasuke-waves'],copyCard=version.T.find(t=>t.id==='sharinganCopy');
  assert.deepEqual(version.st,{atk:6500,def:5500,hp:11000,ag:8500,ck:18000});
  assert.equal(mk('sasuke-waves',true,0).cloneLimit,mk('sasuke-academy',true,0).cloneLimit,'a nova fase herda os limites da Academia');
  for(const old of CH['sasuke-academy'].T)assert(version.T.some(t=>t.id===old.id),`Sasuke País das Ondas herda ${old.n} da Academia`);
  for(const id of ['shar','sasukeWaterWalk','genShar','sasukeInstantMovement','sharinganCopy'])assert(version.T.some(t=>t.id===id),`Sasuke País das Ondas recebe ${id}`);
  assert(version.T.find(t=>t.id==='sasukeWaterWalk').noai,'Caminhada Aquática fica registrada, mas não simulada');
  assert(version.passives.some(text=>text.startsWith('Despertar do Sharingan:'))&&version.passives.some(text=>text.startsWith('Laço Inesperado:')),'passivas de equipe ficam registradas sem simulação em 1×1');
  assert(version.passives.find(text=>text.startsWith('Despertar do Sharingan:')).includes('20%')&&version.passives.find(text=>text.startsWith('Despertar do Sharingan:')).includes('10% do CK máximo'),'Despertar do Sharingan registra exatamente os limiares e a recuperação informados');
  assert(version.passives.find(text=>text.startsWith('Laço Inesperado:')).includes('sem turno extra nem acerto garantido'),'Laço Inesperado registra as limitações confirmadas');
  assert.equal(copyCard.rk,'S');assert.equal(copyCard.ck,3000);
  const elemental={id:'testKaton',n:'Katon: Bola de Fogo de Teste',rk:'S',t:'atk',ck:2500,atk:1000,elements:['fire'],tg:15,speed:1,esc:[]};
  assert.equal(isCopyableElementalTechnique(elemental),true,'técnica elemental até Rank S pode ser copiada');
  assert.equal(isCopyableElementalTechnique({...elemental,rk:'D'}),true,'Rank D também é inferior a Rank S e pode ser copiado');
  for(const blocked of [
    {...elemental,elements:[]},
    {...elemental,hiden:true},
    {...elemental,isHiden:true},
    {...elemental,kekkeiGenkai:true},
    {...elemental,bloodlineTechnique:true},
    {...elemental,genjutsu:true},
    {...elemental,rk:'SS'},
    {...elemental,rk:'SSS'},
    {...elemental,t:'flag'},
  ])assert.equal(isCopyableElementalTechnique(blocked),false,`${blocked.n} deve ser inelegível para cópia`);

  const [sasuke,opponent]=duel('sasuke-waves','naruto');
  assert.match(why(sasuke,opponent,copyCard),/Sharingan ativo/,'cópia exige Sharingan ativo');
  sasuke.on.shar=99;
  attack(opponent,sasuke,elemental);
  assert.equal(sasuke.observedElementalTechnique?.technique.id,elemental.id,'Sasuke observa o mesmo jutsu elemental acabado de usar');
  assert.equal(sasuke.observedElementalTechnique?.ckPaid,2500,'o registro guarda o CK efetivamente gasto pelo adversário');
  assert.equal(why(sasuke,opponent,copyCard),'','Sharingan Copiar fica disponível após observar jutsu elegível');
  const beforeCopy=sasuke.cur.ck;act(sasuke,copyCard,opponent);
  assert.equal(sasuke.cur.ck,beforeCopy-5500,'ativação cobra 3.000 CK + 2.500 CK usados pelo oponente');
  const copied=sasuke.copiedTechniques[0];
  assert.equal(copied.copiedFromId,elemental.id);assert.equal(copied.ck,elemental.ck);assert.equal(copied.max,undefined,'cópia não herda limite de usos do dono original');
  assert.equal(why(sasuke,opponent,copyCard),'Já copiou uma técnica neste turno','só pode copiar uma técnica por turno');
  const beforeUse=sasuke.cur.ck;attack(sasuke,opponent,copied);
  assert.equal(sasuke.cur.ck,beforeUse-2500,'cada uso da técnica copiada paga o custo normal da própria técnica');
  assert.equal(sasuke.cd[copied.id],2,'cópia respeita o cooldown normal de Rank S');
  sasuke.turns++;sasuke.atk=0;
  sasuke.observedElementalTechnique={sourceKey:'itachi',sourceName:'Itachi',ckPaid:1000,technique:{...elemental,id:'testSuiton',n:'Suiton: Teste',elements:['water']}};
  assert.equal(why(sasuke,opponent,copyCard),'','uma nova técnica pode ser copiada em um turno posterior');
  assert.equal(sasuke.copiedTechniques.length,1,'a cópia permanece no repertório até o fim da luta');
  assert(escOpts(opponent,sasuke,{...elemental,id:'blinkTest',esc:['cint']}).some(x=>x.n==='Cintilação'),'Deslocamento Instantâneo reutiliza a evasão Cintilação já existente');
}
{
  const [sasuke,opponent]=duel('sasuke-waves','naruto');sasuke.on.shar=99;
  const earthGuard={id:'testEarthGuard',n:'Doton: Barreira de Teste',rk:'B',t:'guard',guardDef:10000,ck:2000,persistentDefense:true,defenseLayer:'external',elements:['earth']};
  act(opponent,earthGuard,sasuke);
  const before=sasuke.cur.ck;act(sasuke,CH['sasuke-waves'].T.find(t=>t.copyTechnique),opponent);
  assert.equal(sasuke.cur.ck,before-5000,'copiar a defesa cobra 3.000 CK + os 2.000 CK usados no Doton');
  const copiedGuard=sasuke.copiedTechniques[0];assert.equal(copiedGuard.requiresNature,undefined,'a cópia remove o requisito de natureza do usuário original');
  assert(escOpts(opponent,sasuke,{id:'copiedDefenseProbe',n:'Katon: Ataque de Teste',rk:'B',t:'atk',atk:9000,elements:['fire'],tg:15,speed:1,esc:[]}).some(option=>option.kind==='guard'&&option.tech.id===copiedGuard.id),'defesa elemental copiada aparece como reação quando pode bloquear o golpe');
  act(sasuke,copiedGuard,opponent);
  assert(sasuke.on[copiedGuard.id],'a técnica elemental defensiva copiada pode ser ativada');
  assert.equal(estimateDamage(sasuke,9000,{id:'fireTest',rk:'B',elements:['fire']}),0,'escudo persistente copiado participa do cálculo de dano');
}
{
  const transport=CH.minato.T.find(t=>t.id==='hiraishinTransport');assert(transport,'transporte geral do Deus Voador do Trovão deve estar disponível');
  const [minato,target]=duel('minato-hokage','naruto');assert.match(why(minato,target,transport),/marcado pelo Hiraishin/i,'transporte exige alvo marcado');target.hiraishinMarkedBy={0:true};target.position='air';const ck=minato.cur.ck;assert.equal(why(minato,target,transport),'');act(minato,transport,target);assert.equal(minato.cur.ck,ck-5000,'transporte cobra 5.000 CK');assert.equal(minato.position,'air','transporte permite aproximar-se logicamente da posição do alvo');assert(minato.hiraishinRangeAdvantage,'transporte habilita a vantagem de aproximação');assert.equal(why(minato,target,CH['minato-hokage'].T.find(t=>t.id==='superLightFoot')),'','aproximação permite iniciar ataque curto contra alvo no ar');
}

{ // Shisui Criança: ficha, Tantō empunhável, Shuriken V.D.M.S e Passos Leves
  const child=CH['shisui-crianca'],ids=child.T.map(t=>t.id);
  assert.deepEqual(child.st,{atk:5000,def:4000,hp:8500,ag:8000,ck:15000},'atributos-base de Shisui Criança');
  assert.deepEqual(ids,['kunai','taifis','kunaiThrow','shar','tanto','tantoStrike','rastro','gbf','shurikenVDMS','obstacleRun'],'kit de Shisui Criança');
  assert(!ids.includes('shadowClone'),'Shisui Criança não recebe Clones das Sombras, ausentes da ficha');
  assert(child.passives.some(x=>x.startsWith('Passos Leves')),'passiva Passos Leves');
  const vdms=id=>CH[id].T.find(t=>t.id==='shurikenVDMS');
  for(const field of ['atk','ag','tg','rk','ranged','weapon','armament'])assert.equal(vdms('shisui-crianca')[field],vdms('minato-full')[field],`V.D.M.S de Shisui e Minato compartilham ${field}`);
  assert(!CH.shisui.T.some(t=>t.id==='shurikenVDMS'),'V.D.M.S só entra no Shisui Criança');
  const [a,b]=duel('shisui-crianca','naruto'),tanto=child.T.find(t=>t.id==='tanto'),strike=child.T.find(t=>t.id==='tantoStrike');
  assert.equal(tanto.t,'equip','Tantō é uma arma empunhável, como a Kunai');
  assert(why(a,b,strike),'Golpe de Tantō exige a Tantō empunhada');
  act(a,tanto,b);
  assert(a.on.tanto&&!a.on.kunai,'empunhar a Tantō liga só a flag da Tantō');
  assert(!why(a,b,strike),'com a Tantō empunhada o golpe fica disponível');
  assert.equal(attackPowerAgainst(a,b,strike),strike.atk+a.mx.atk,'o Golpe de Tantō soma o ATK base do usuário');
  assert.equal(CH.shisui.T.find(t=>t.id==='tantoStrike').atk,30000,'ficha-base da Tantō: 30.000 de ATK');
  const free=duel('naruto','shisui-crianca'),kunaiThrow=CH.naruto.T.find(t=>t.id==='kunaiThrow');
  const evasion=escOpts(free[0],free[1],kunaiThrow).find(x=>x.n==='Evasiva');
  assert(evasion&&evasion.ag===0,'Passos Leves: Evasiva de Shisui Criança não custa AG');
  const paid=duel('naruto','naruto-waves'),evasionPaid=escOpts(paid[0],paid[1],kunaiThrow).find(x=>x.n==='Evasiva');
  assert(evasionPaid&&evasionPaid.ag>0,'outros personagens continuam pagando AG pela Evasiva');
}

console.log('Todos os testes rápidos do motor passaram.');

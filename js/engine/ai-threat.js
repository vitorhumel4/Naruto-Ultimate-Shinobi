import {CH} from '../data/characters.js';
import {MOD,SUS} from '../data/shared/modes.js';
import {aiLevelFor} from '../data/ai-levels.js';
import {S,val,why,defOf,kunaiMult} from './rules.js';
import {estimateDamage,escOpts} from './combat.js';

const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,n));
const pct=(fighter,key)=>fighter?.mx?.[key]>0?clamp(fighter.cur[key]/fighter.mx[key],0,1):0;
const bandFor=score=>score<25?'Baixa':score<50?'Média':score<75?'Alta':'Crítica';

function attackPower(attacker,technique) {
  const base=(Number(val(technique.atk,attacker))||0)+(technique.fis?attacker.mx.atk:0)+
    (technique.kunaiBonus&&attacker.on.kunai?technique.kunaiBonus:0);
  return Math.round(base*kunaiMult(attacker,technique));
}

function availableThreats(attacker,defender,quality) {
  const techniques=CH[attacker.key].T.filter(t=>
    (t.t==='atk'||t.t==='disc')&&!why({...attacker,atk:0,genjutsuUsed:0},defender,t));
  const threats=[];
  for(const technique of techniques) {
    const power=attackPower(attacker,technique);
    const rawDamage=estimateDamage(defender,power,technique);
    const escapes=escOpts(attacker,defender,technique);
    const responseKinds=new Set(['escape','defense','guard','block','yata','yata-activate','mega-roar-block','genjutsu-escape','genjutsu-kai','genjutsu-kai-exact']);
    const usable=escapes.filter(option=>responseKinds.has(option.kind));
    const avoidChance=usable.length?Math.min(0.82,(0.22+0.15*(usable.length-1))*quality):0;
    const controlValue=technique.genjutsu
      ? Math.min(defender.mx.hp*0.45,(technique.controlDamage||0)*(technique.controlledTurns||0)+
        defender.mx.hp*((technique.controlledTurns||0)?0.18:(technique.vulnerableTurns?0.15:0.08)))
      : 0;
    const damage=Math.max(rawDamage,controlValue)*(1-avoidChance);
    threats.push({damage,rawDamage,escapes:usable.length,id:technique.id});
  }
  return threats.sort((a,b)=>b.damage-a.damage);
}

export function assessThreat(bot,opponent,level=aiLevelFor(bot)) {
  if(!bot||!opponent||!CH[bot.key]||!CH[opponent.key])
    return {score:0,band:'Baixa',damageInOneTurn:0,damageInTwoTurns:0,escapeOptions:0};

  const candidates=availableThreats(opponent,bot,level.escapeQuality);
  const damageInOneTurn=candidates[0]?.damage||0;
  const damageInTwoTurns=damageInOneTurn+(candidates[1]?.damage||damageInOneTurn);
  const currentHp=Math.max(1,bot.cur.hp);
  const oneTurnRisk=clamp(damageInOneTurn/currentHp*55);
  const twoTurnRisk=clamp(damageInTwoTurns/currentHp*35);
  const botHp=pct(bot,'hp'),opponentHp=pct(opponent,'hp');
  const botCk=pct(bot,'ck'),botAg=pct(bot,'ag');
  const attackEdge=clamp(((opponent.mx.atk||0)-defOf(bot))/Math.max(1,defOf(bot),opponent.mx.atk||0)*16);
  const activeModes=Object.keys(opponent.on||{}).filter(id=>opponent.on[id]&&MOD[id]).length;
  const activeEyes=Object.keys(opponent.on||{}).filter(id=>opponent.on[id]&&
    (CH[opponent.key].T.find(t=>t.id===id)?.ocular||CH[opponent.key].T.find(t=>t.id===id)?.dojutsu)).length;
  const statePressure=Math.min(12,activeModes*2+activeEyes*1.5+(opponent.sus?4:0));
  const cloneCoverPressure=Math.min(48,Math.max(0,opponent.cloneCount||0)*24);
  const desperate=(1-botHp)*15+Math.max(0,opponentHp-botHp)*15;
  const resourcePressure=(1-Math.min(botCk,botAg))*9;
  const deathRisk=damageInOneTurn>=currentHp?22:damageInTwoTurns>=currentHp?14:0;

  const rawScore=clamp(oneTurnRisk*0.38+twoTurnRisk*0.30+attackEdge+statePressure+cloneCoverPressure+desperate+resourcePressure+deathRisk);
  const accuracy=Math.max(0,Math.min(1,level.threatAccuracy));
  const spread=(1-accuracy)*30;
  const estimate=rawScore+(Math.random()*2-1)*spread;
  const score=Math.round(clamp(level.neverUnderestimateThreat?Math.max(rawScore,estimate):estimate));
  return {
    score,band:bandFor(score),damageInOneTurn:Math.round(damageInOneTurn),
    damageInTwoTurns:Math.round(damageInTwoTurns),escapeOptions:candidates[0]?.escapes||0,
    components:{oneTurnRisk:Math.round(oneTurnRisk),twoTurnRisk:Math.round(twoTurnRisk),
      attackEdge:Math.round(attackEdge),statePressure:Math.round(statePressure),cloneCoverPressure:Math.round(cloneCoverPressure),
      desperate:Math.round(desperate),resourcePressure:Math.round(resourcePressure),deathRisk},
    round:S.G?.round||0
  };
}

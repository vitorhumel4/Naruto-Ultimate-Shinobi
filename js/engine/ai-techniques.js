import {CH} from '../data/characters.js';
import {DEFAULT_AI_PROFILE, AI_PROFILES, TECHNIQUE_CLASS_OVERRIDES} from '../data/ai-profiles.js';
import {MOD, SUS} from '../data/shared/modes.js';
import {val} from './rules.js';

const RANK={D:0,C:1,B:2,A:3,S:4,SS:5,SSS:6};
const BASE_THRESHOLD={basica:0,padrao:20,avancada:42,trunfo:65};
const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,n));

export function aiProfileFor(fighterOrKey) {
  const key=typeof fighterOrKey==='string'?fighterOrKey:fighterOrKey?.key;
  return {...DEFAULT_AI_PROFILE,...(AI_PROFILES[key]||{}),
    preferencias:{...DEFAULT_AI_PROFILE.preferencias,...(AI_PROFILES[key]?.preferencias||{})},
    tecnicaBias:{...(AI_PROFILES[key]?.tecnicaBias||{})}};
}

export function classifyTechnique(fighter,technique) {
  const manual=TECHNIQUE_CLASS_OVERRIDES[fighter.key]?.[technique.id];
  if(['basica','padrao','avancada','trunfo'].includes(manual))return manual;

  const base=CH[fighter.key]?.st||fighter.mx||{};
  const rank=RANK[technique.rk]??0;
  const ckRatio=(technique.ck||0)/Math.max(1,base.ck||1);
  const hpRatio=(technique.hp||0)/Math.max(1,base.hp||1);
  const agRatio=(technique.ag||0)/Math.max(1,base.ag||1);
  let power=0;
  try { power=Number(val(technique.atk,fighter))||0; } catch { power=0; }
  if(technique.fis)power+=base.atk||fighter.mx?.atk||0;
  const damageRatio=power/Math.max(1,base.hp||fighter.mx?.hp||1);
  const targetCount=technique.maxTargets===Infinity?5:Math.max(1,Number(technique.maxTargets)||1);
  const mode=MOD[technique.id],sus=technique.t==='sus'?SUS[technique.s]:null;
  const modeImpact=Math.max(mode?.power||0,mode?.b?.atk||0,mode?.b?.def||0,sus?.d||0)/Math.max(1,base.hp||1);

  if(technique.ilimitado||technique.t==='disc'||technique.maxTargets===Infinity||
    rank>=6||ckRatio>=0.62||hpRatio>=0.22||agRatio>=0.72||damageRatio>=0.72||modeImpact>=0.7)
    return 'trunfo';
  if(rank>=5||ckRatio>=0.35||hpRatio>=0.10||agRatio>=0.45||damageRatio>=0.42||
    targetCount>=3||technique.mg||technique.seal||modeImpact>=0.4||
    (technique.controlledTurns||0)>=2)
    return 'avancada';
  if(rank>=2||ckRatio>=0.12||hpRatio>=0.04||agRatio>=0.18||damageRatio>=0.14||
    (technique.controlledTurns||0)>0||technique.vulnerableTurns||technique.distraction)
    return 'padrao';
  return 'basica';
}

export function minimumThreatFor(fighter,technique) {
  const profile=aiProfileFor(fighter);
  if(profile.signature?.includes(technique.id))return 0;
  const category=classifyTechnique(fighter,technique);
  const restraint=(Number(profile.contencao)||0.5)-0.5;
  const threshold=category==='trunfo'
    ? Number(profile.limiteTrunfo??BASE_THRESHOLD.trunfo)+restraint*14
    : BASE_THRESHOLD[category]+restraint*16;
  return clamp(Math.round(threshold),0,95);
}

export function techniqueAllowedByThreat(fighter,technique,threat) {
  if(profileSignature(fighter,technique))return true;
  return threat.score>=minimumThreatFor(fighter,technique);
}

function profileSignature(fighter,technique) {
  return !!aiProfileFor(fighter).signature?.includes(technique.id);
}

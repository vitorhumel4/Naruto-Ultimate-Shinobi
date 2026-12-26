export {FLOAT_TECHNIQUES} from './shared/float.js';
// Registro central de personagens
import naruto,{narutoVersions,NARUTO_TECHNIQUES,NARUTO_KITS} from '../characters/naruto.js';
import sasuke,{sasukeVersions,SASUKE_TECHNIQUES,SASUKE_KITS} from '../characters/sasuke.js';
import shisui,{shisuiVersions,SHISUI_TECHNIQUES,SHISUI_KITS} from '../characters/shisui.js';
import itachi,{itachiVersions,ITACHI_TECHNIQUES,ITACHI_KITS} from '../characters/itachi.js';
import minato,{minatoVersions,MINATO_TECHNIQUES,MINATO_KITS} from '../characters/minato.js';
import {UNIVERSAL_TECHNIQUES,ROCK_DOME} from './shared/techniques.js';
import {elementsOf} from '../engine/elements.js';
import {BALANCE} from './balance.js';
export const OBSTACLE_RUN_TECHNIQUE=Object.freeze({
 id:'obstacleRun',n:'Correr em Obstáculos',rk:'C',t:'flag',ck:1500,
 up:Object.freeze({ck:500}),groundMovement:true
});
export const CH={};
export const CHARACTER_KIT_REGISTRY={
 naruto:{catalog:NARUTO_TECHNIQUES,kits:NARUTO_KITS},
 sasuke:{catalog:SASUKE_TECHNIQUES,kits:SASUKE_KITS},
 shisui:{catalog:SHISUI_TECHNIQUES,kits:SHISUI_KITS},
 itachi:{catalog:ITACHI_TECHNIQUES,kits:ITACHI_KITS},
 minato:{catalog:MINATO_TECHNIQUES,kits:MINATO_KITS}
};
for(const {key,...c} of [...narutoVersions,...sasukeVersions,shisui,...shisuiVersions,itachi,...itachiVersions,minato,...minatoVersions])CH[key]={...c,T:[...UNIVERSAL_TECHNIQUES,...c.T],gender:(['naruto','naruto-waves','sasuke','sasuke-academy','sasuke-waves','shisui','itachi','minato'].includes(key)||key.startsWith('itachi-')||key.startsWith('minato-')||key.startsWith('shisui-'))?'male':c.gender};
for(const c of Object.values(CH))if(c.T.some(t=>elementsOf(t).includes('earth'))&&!c.T.some(t=>t.id===ROCK_DOME.id))c.T.push(ROCK_DOME);
for(const [key,c] of Object.entries(CH)){
 const version=BALANCE.versions[key];
 c.T=c.T.map(t=>{
  const overrides={...(BALANCE.sharedTechniques[t.id]||{}),...(version?.techniques?.[t.id]||{})};
  if(!Object.keys(overrides).length)return t;
  const balanced={...t,...overrides};
  if(overrides.esc)balanced.esc=[...overrides.esc];
  return balanced;
 });
 if(version?.character){
  const {passiveText={},...properties}=version.character;
  Object.assign(c,properties);
  if(Object.keys(passiveText).length){
   c.passives=[...c.passives];
   for(const [marker,text] of Object.entries(passiveText)){
    const i=c.passives.findIndex(line=>line.startsWith(marker));
    if(i>=0)c.passives[i]=text;
   }
  }
 }
  if(!c.T.some(t=>t.id===OBSTACLE_RUN_TECHNIQUE.id))c.T.push({...OBSTACLE_RUN_TECHNIQUE});
  const family=key.startsWith('naruto')?'naruto':key.startsWith('itachi')?'itachi':key.startsWith('sasuke')?'sasuke':null;
  const stage2Metadata={
   naruto:{unexpected:{depth:'sub1'}},
   itachi:{'Técnica dos 1000 Corvos: Voo':{flightMax:'max',ck:1000,up:{ck:500}}},
   sasuke:{'Asas do Selo Amaldiçoado do Céu':{rk:'S',hp:1000,flightMax:'mid',maxDepth:'ground'}}
  }[family]||{};
  for(const [id,metadata] of Object.entries(stage2Metadata)){
   const technique=c.T.find(t=>t.id===id||t.n===id);
   if(technique)Object.assign(technique,metadata);
  }
}

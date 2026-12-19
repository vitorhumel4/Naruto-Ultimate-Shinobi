// Registro central de personagens
import naruto,{narutoVersions,NARUTO_TECHNIQUES,NARUTO_KITS} from '../characters/naruto.js';
import sasuke,{sasukeVersions,SASUKE_TECHNIQUES,SASUKE_KITS} from '../characters/sasuke.js';
import shisui,{shisuiVersions,SHISUI_TECHNIQUES,SHISUI_KITS} from '../characters/shisui.js';
import itachi,{itachiVersions,ITACHI_TECHNIQUES,ITACHI_KITS} from '../characters/itachi.js';
import minato,{minatoVersions,MINATO_TECHNIQUES,MINATO_KITS} from '../characters/minato.js';
import {UNIVERSAL_TECHNIQUES,ROCK_DOME} from './shared/techniques.js';
import {elementsOf} from '../engine/elements.js';
import {BALANCE} from './balance.js';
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
}

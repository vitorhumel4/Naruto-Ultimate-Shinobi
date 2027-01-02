import assert from 'node:assert/strict';
globalThis.setTimeout=()=>0;
import {S,mk} from '../js/engine/rules.js';
import {setMode,off} from '../js/engine/effects.js';
import {attack} from '../js/engine/combat.js';
import {createArenaState} from '../js/engine/arena.js';
import {createBattleSides} from '../js/engine/units.js';
import {MOD,SUS} from '../js/data/shared/modes.js';
import {CH} from '../js/data/characters.js';
const m=mk('minato',false,1),base={...m.mx};
setMode(m,'kyuMinato',1);setMode(m,'modoBiju',1);
assert.equal(m.mx.atk,1e6);assert.equal(m.mx.def,1e6);
setMode(m,'corpoBiju',1);assert.equal(m.mx.atk,7e5);assert(!m.on.modoBiju);
off(m,'kyuMinato');assert.deepEqual(m.mx,base);
assert(SUS.slice(1).every(s=>s.immuneElements.includes('fire')));
assert(MOD.kyuMinato.immuneElements.includes('fire'));
// Abocanhar: imobiliza ao acertar
const key=Object.keys(CH).find(k=>CH[k].T.some(t=>t.id==='mordidaBiju'));
assert(key,'ficha com Abocanhar');
const t=CH[key].T.find(t=>t.id==='mordidaBiju');
function game(dodge){const P=[mk(key,true,1),mk('sasuke',true,1)];S.G={P,i:0,turn:1,log:[],over:0,arena:createArenaState('test-neutral'),...createBattleSides(P)};
 S.SEL={};S.render=()=>{};S.schedule=()=>{};S.endTurn=()=>{};
 S.ask=S.choose=(...a)=>{};return P}
const [f,o]=game();setMode(f,'kyuMinato',1);o.cur.ag=0;o.cur.ck=0;o.cur.hp=o.mx.hp=9e7;
attack(f,o,t);assert(o.controlled>0,'acerto imobiliza');
console.log('lote1 ok');

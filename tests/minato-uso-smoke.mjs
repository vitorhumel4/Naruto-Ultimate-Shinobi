import assert from 'node:assert/strict';
globalThis.setTimeout = () => 0;
import {SUMMONS} from '../js/data/summons.js';
import {S, mk} from '../js/engine/rules.js';
import {createArenaState} from '../js/engine/arena.js';
import {moveFighter} from '../js/engine/movement.js';
import {endTurn} from '../js/engine/battle.js';
import {attack, summonTurnAction} from '../js/engine/combat.js';
import {addSummon, createBattleSides, dismissSummonWithCooldown} from '../js/engine/units.js';

function createGame(ownerKey = 'naruto', opponentKey = 'sasuke') {
  const P = [mk(ownerKey, false, 1), mk(opponentKey, false, 1)];
  const G = S.G = {
    P, order: [0, 1], i: 0, round: 1, log: [], over: 0, pend: null,
    sides: createBattleSides(P), arena: createArenaState(undefined, P.length),
  };
  S.render = () => {};
  return G;
}
const {CH}=await import('../js/data/characters.js');const {act}=await import('../js/engine/effects.js');const {why}=await import('../js/engine/rules.js');const cb=await import('../js/engine/combat.js');
const G=createGame('minato-full');const [f,o]=G.P;f.h=o.h=false;f.turns=o.turns=3;G.round=3;f.cur.ck=f.mx.ck=1e6;o.cur.hp=o.mx.hp=9e6;o.cur.ck=o.cur.ag=1;
const T=id=>CH['minato-full'].T.find(t=>t.id===id);
assert.ok(why(f,o,T('casaCaiu')),'exige o sapo');
act(f,T('summonGamabunta'),o);assert.equal(why(f,o,T('casaCaiu'))||'','');
cb.attack(f,o,T('casaCaiu'));assert.equal(G.sides[0].summons.length,0,'desinvoca');assert.ok(o.cur.hp<9e6,'causa dano');
assert.ok(why(f,o,T('shikiFujin')),'exige imobilizado');o.controlled=1;act(f,T('shikiFujin'),o);assert.equal(o.cur.hp,0);assert.equal(f.reaper,3);
{const {defOf}=await import('../js/engine/rules.js');const G=createGame('minato-full');const [f,o]=G.P;f.on.sabio=99;const d=defOf(f);
const T=id=>CH['minato-full'].T.find(t=>t.id===id);
act(f,T('senj_def_10000'),o);assert.equal(defOf(f),d+100000);
const p=cb.attackPowerAgainst(f,o,{id:'x',t:'atk',atk:1000});act(f,T('senj_atk_10000'),o);assert.equal(cb.attackPowerAgainst(f,o,{id:'x',t:'atk',atk:1000}),p+100000);
assert.ok(why(f,o,T('senj_atk_10000')),'limite de 25.000 por turno');assert.equal(f.senjutsu,230000);
f.senjTurn=0;assert.equal(why(f,o,T('senj_atk_10000'))||'','','libera no turno seguinte')}
{const G=createGame('minato-full');const [f,o]=G.P;f.h=o.h=false;f.cur.ck=f.mx.ck=1e6;const T=id=>CH['minato-full'].T.find(t=>t.id===id);
act(f,T('distracao2'),o);assert.equal(f.decoys,2);const hp=f.cur.hp;cb.attack(o,f,{id:'x',n:'golpe',t:'atk',atk:9e6,range:'long'});assert.equal(f.cur.hp,hp);assert.equal(f.decoys,1);
assert.ok(T('transferencia_200000'));assert.ok(!T('clonesDistracao')&&!T('kataImpulso'));f.on.cabecaBiju=99;assert.ok(!why(f,o,T('mordidaBiju')))}
{const G=createGame('minato-full');const [f,o]=G.P;f.h=o.h=false;f.turns=o.turns=3;G.round=3;f.cur.ck=f.mx.ck=1e6;const T=id=>CH['minato-full'].T.find(t=>t.id===id);
assert.ok(why(f,o,T('quatroSois')),'só no 2x2');
act(f,T('trigramas'),o);assert.equal(o.trapped,2);assert.ok(why(o,f,{id:'x',t:'atk',range:'short'}));
act(f,T('ashinaSeal'),o);assert.ok(why(o,f,{id:'y',t:'atk',range:'long',ck:100}));
const hp=f.cur.hp;cb.attack(o,f,{id:'z',n:'golpe',t:'atk',atk:9e6,range:'long',esc:[]});assert.ok(cb.attackPowerAgainst(f,o,T('hiraishinGiri'))>0)}
console.log('uso ok');process.exit(0);

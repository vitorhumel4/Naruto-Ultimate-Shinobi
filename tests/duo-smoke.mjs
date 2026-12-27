import assert from 'node:assert/strict';
import {S,chk} from '../js/engine/rules.js';
import {start,endTurn} from '../js/engine/battle.js';
S.render=()=>{};
const {addSummon}=await import('../js/engine/units.js');const {SUMMONS}=await import('../js/data/summons.js');
const {alliesOf,selectableTargets,sideIndexOf}=await import('../js/engine/units.js');
Object.assign(S.SEL,{me:'naruto',ai:'sasuke',cpu:false,d:2,duo:['naruto','minato','sasuke','itachi']});
start();S.schedule=()=>{};
const G=S.G,seen=new Set([G.duo.actor]);
assert.equal(G.duo.units.length,4);
assert.ok(G.duo.order.every((u,i,a)=>!i||a[i-1].mx.ag>=u.mx.ag||a[i-1].key.startsWith('minato')));
for(let i=0;i<3;i++){endTurn();seen.add(G.duo.actor)}
assert.equal(seen.size,4,'cada um tem o próprio turno');
const [a,b,c,d]=G.duo.units;
assert.equal(G.sides.length,2);assert.deepEqual(G.sides.map(s=>s.members.length),[2,2]);
assert.ok(alliesOf(G,a).includes(b));assert.equal(selectableTargets(G,a).length,2);
assert.equal(sideIndexOf(G,d),1);
b.cur.ck=0;assert.ok(!chk(),'um exausto não encerra');assert.ok(b.out);
for(let i=0;i<4;i++){endTurn();assert.notEqual(G.duo.actor,b)}
c.cur.ag=0;d.cur.hp=0;assert.ok(chk());assert.equal(G.winnerSlot,0);
const fresh=()=>{S.G=null;start();const g=S.G,[a,b,c,d]=g.duo.units;g.duo.order=[a,b,c,d];g.duo.turn=0;g.duo.actor=a;g.P[0]=a;g.P[1]=c;g.i=0;return g};
S.schedule=()=>{};
{const g=fresh(),[a,b,c,d]=g.duo.units;a.cd.x=3;b.cd.x=2;c.cd.x=1;d.cd.x=4;b.on.zz=2;d.on.zz=1;
 for(let i=0;i<3;i++){endTurn();assert.equal(g.round,1);assert.equal(a.cd.x,3)}
 endTurn();assert.equal(g.round,2);assert.deepEqual([a,b,c,d].map(u=>u.cd.x),[2,1,0,3]);assert.equal(b.on.zz,1);assert.ok(!d.on.zz);
 for(let i=0;i<4;i++)endTurn();assert.equal(g.round,3);assert.ok(!b.on.zz);assert.equal(d.cd.x,2)}
{const g=fresh(),[a,b,c,d]=g.duo.units;b.cur.hp=0;endTurn();assert.equal(g.duo.actor,c,'pula o derrotado');
 d.cur.hp=0;endTurn();assert.equal(g.round,2,'último caiu: a rodada fecha uma vez');assert.equal(g.duo.actor,a);
 endTurn();assert.equal(g.round,2);endTurn();assert.equal(g.round,3)}
{const g=fresh(),[a,b,c,d]=g.duo.units;g.duo.order=[a,b,c,d];endTurn();assert.equal(g.duo.actor,b,'mesma equipe em sequência');assert.equal(g.round,1);
 for(let i=0;i<3;i++)endTurn();assert.equal(g.round,2);
 addSummon(g,c,SUMMONS.gamabunta);assert.equal(g.sides[1].summons[0].owner,c);assert.equal(g.sides[0].summons.length,0);
 c.cd.x=2;for(let i=0;i<4;i++){endTurn();while(g.pend)g.pend.cb(null)}assert.equal(c.cd.x,1);
 c.cur.hp=0;d.cur.hp=0;endTurn();assert.ok(g.over);assert.equal(g.winnerSlot,0)}
console.log('duo-smoke ok');process.exit(0);

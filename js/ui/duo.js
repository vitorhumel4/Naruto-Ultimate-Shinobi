import {S} from '../engine/rules.js';
import {CH} from '../data/characters.js';
import {chooseTarget} from '../engine/duo.js';

const el=(tag,style,text)=>{const n=document.createElement(tag);n.style.cssText=style||'';if(text)n.textContent=text;return n};
// Painel das duplas na batalha; no menu, montagem das equipes.
export function renderDuo(app,start,render){
  const G=S.G,SEL=S.SEL;
  if(!G){
    const box=el('details','margin:12px;padding:8px;border:1px solid');box.append(el('summary','','Modo 2x2 (duplas)'));
    const picks=['Jogador 1 · A','Jogador 1 · B','Jogador 2 (CPU) · C','Jogador 2 (CPU) · D'].map((label,i)=>{
      const row=el('label','display:block;margin:6px 0',label+' '),select=el('select','max-width:100%');
      for(const key in CH)select.add(new Option(CH[key].n,key));
      select.selectedIndex=i;row.append(select);box.append(row);return select});
    const go=el('button','padding:8px 16px','Iniciar 2x2');
    go.onclick=()=>{SEL.duo=picks.map(p=>p.value);start();SEL.duo=null};
    box.append(go);app.append(box);return;
  }
  if(!G.duo)return;
  const grid=el('div','display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;font-size:12px');
  for(const u of [0,2,1,3].map(i=>G.duo.units[i])){
    const dead=u.cur.hp<=0,acting=u===G.duo.actor,aimed=!acting&&G.P.includes(u);
    const card=el('button',`text-align:left;padding:4px;border:2px solid ${u.duoTeam?'#d9534f':'#3b82f6'};opacity:${dead?.4:1}`);
    card.append(el('div','font-weight:bold',`${acting?'▶ ':aimed?'🎯 ':''}${u.n}${dead?' (derrotado)':''}`),
      el('div','',`HP ${Math.max(0,u.cur.hp)} · CK ${u.cur.ck} · AG ${u.cur.ag}`));
    card.onclick=()=>{if(chooseTarget(G,u))render()};
    grid.append(card);
  }
  grid.append(el('div','grid-column:1/-1',`Iniciativa: ${G.duo.order.filter(u=>u.cur.hp>0).map(u=>u.n).join(' → ')}`));
  app.prepend(grid);
}

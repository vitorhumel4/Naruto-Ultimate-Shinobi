import {S} from '../engine/rules.js';
import {CH} from '../data/characters.js';
import {chooseTarget} from '../engine/duo.js';

const el=(tag,style,text)=>{const n=document.createElement(tag);n.style.cssText=style||'';if(text)n.textContent=text;return n};
// Painel das duplas na batalha; no menu, montagem das equipes.
export function renderDuo(app,start,render){
  const G=S.G,SEL=S.SEL;
  if(!G){
    const box=el('details',CARD+'margin:12px;padding:14px');box.append(el('summary','','Modo 2x2 (duplas)'));
    const picks=['Jogador 1 · A','Jogador 1 · B','Jogador 2 (CPU) · C','Jogador 2 (CPU) · D'].map((label,i)=>{
      const row=el('label','display:block;margin:6px 0',label+' '),select=el('select',CARD+'display:block;width:100%;padding:10px;margin-top:4px');
      for(const key in CH)select.add(new Option(CH[key].n,key));
      select.selectedIndex=i;row.append(select);box.append(row);return select});
    const go=el('button','display:block;width:100%;padding:14px;margin-top:10px;border:0;border-radius:12px;background:#f0a04b;color:#1b1206;font-weight:bold','Iniciar 2x2');
    go.onclick=()=>{SEL.duo=picks.map(p=>p.value);start();SEL.duo=null};
    box.append(go);app.append(box);return;
  }
  if(!G.duo)return;
  const grid=el('div','display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;font-size:12px');
  for(const u of [0,2,1,3].map(i=>G.duo.units[i])){
    const dead=u.cur.hp<=0,acting=u===G.duo.actor,aimed=!acting&&G.P.includes(u);
    const card=el('button',CARD+`text-align:left;padding:8px;border:2px solid ${u.duoTeam?'#d9534f':'#3b82f6'};opacity:${dead?.4:1}`);
    card.append(el('div','font-weight:bold',`${acting?'▶ ':aimed?'🎯 ':''}${u.n}${dead?' (derrotado)':''}`),
      el('div','',`HP ${Math.max(0,u.cur.hp)} · CK ${u.cur.ck} · AG ${u.cur.ag}`));
    card.onclick=()=>{if(chooseTarget(G,u))render()};
    grid.append(card);
  }
  grid.append(el('div','grid-column:1/-1',`Iniciativa: ${G.duo.order.filter(u=>u.cur.hp>0).map(u=>u.n).join(' → ')}`));
  app.prepend(grid);
}

// Painel do jogo (sem caixas do navegador) para alvo e turno da invocação.
const CARD='background:#141d2e;color:#e8eefc;border:1px solid #2b3a55;border-radius:12px;';
export function renderPanel(app){
  const p=S.G?.pend;if(!p?.panel)return;
  const veil=el('div','position:fixed;inset:0;z-index:999;background:#050912d9;display:flex;align-items:flex-end;justify-content:center');
  const box=el('div',CARD+'width:100%;max-width:560px;max-height:80%;overflow:auto;padding:14px');
  box.append(el('div','font-size:20px;font-weight:bold;color:#f2c14e',p.title),el('div','margin:6px 0;color:#9fb0cc',p.info));
  for(const o of p.options){const b=el('button',CARD+'display:block;width:100%;text-align:left;padding:12px;margin-top:8px;font-size:15px',o.label);b.onclick=o.run;box.append(b)}
  veil.append(box);app.append(veil);
}

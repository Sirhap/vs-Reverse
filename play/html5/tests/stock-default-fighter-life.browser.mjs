// Unmodified homepage, genuine OPTION, refresh, select and attack; observe actual HUD canvas transforms.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
const rate=Number(process.env.BVN_LIFE??2),levels=[.5,1,2,3,5],hp=rate*1000;
assert(levels.includes(rate));
await withDefaultCpuFight(async({p,live,errors})=>{
  assert.deepEqual(live.fight.hp,[hp,hp]);
  let axis="",sample;
  for(let i=0;i<280&&!sample;i++){
    const o=await p.evaluate(()=>{
      const rows=window.bvnLocalDuelEvidence.rows,r=rows.at(-1);
      const snap=window.lifeDraws,arr=snap.slice(-4).filter((_,i)=>i%2===1).map(Math.abs);
      return {dx:r.p2.x-r.p1.x,h:[r.p1.hp,r.p2.hp],s:arr};
    });
    if(o.s.some((s,i)=>o.h[i]<hp&&Math.abs(s-o.h[i]/hp)<.0001)){sample=o;break;}
    const next=Math.abs(o.dx)>37?(o.dx>0?"d":"a"):"";
    if(next!==axis){if(axis)await p.keyboard.up(axis);if(next)await p.keyboard.down(next);axis=next;}
    if(!next&&i%4===0)await p.keyboard.press("j");
    await p.clock.runFor(50);
  }
  if(axis)await p.keyboard.up(axis);
  assert(sample,"No real HUD fill matched wounded fighter's hp / configured maximum");assert.deepEqual(errors,[]);
  console.log(JSON.stringify({rate,opening:live.fight.hp,afterHit:sample}));
},{expectedHp:hp,beforeSelection:async({p,menuRow,tap,middle,until})=>{
  const sec=()=>p.evaluate(()=>window.bvnStockTitleEvidence.settings);
  const open=async()=>{await menuRow("option");await p.clock.runFor(220);await menuRow("option");await p.clock.runFor(1150);};
  const press=async(k,n=1)=>{for(let i=0;i<n;i++)await p.keyboard.press(k);};
  const reload=async()=>{await p.reload({waitUntil:"domcontentloaded"});
    const boot=await until(s=>s.menu?.boot?.button&&s.menu.frame===50&&Math.abs(s.menu.boot.panelY-100)<.01,"refreshed UPDATE");
    await middle(boot.menu.boot.button);await until(s=>s.menu.titleInput,"refreshed title");await tap(390,300);await until(s=>s.menu.menuInput,"refreshed menu");};
  const last=async()=>{const events=(await sec()).events.filter(e=>e.key==="fighterHP"&&e.type==="settings-value");return events.at(-1)?.value;};
  await open();await press("s",4);
  const all=[];for(let i=0;i<5;i++){await press("d");all.push(await last());}
  assert.deepEqual(all,[2,3,5,.5,1]);
  await press("d");await reload(); // no APPLY: change is discarded on a new document
  await open();await press("s",4);await press("a");assert.equal(await last(),.5);
  await press("d",levels.indexOf(rate));await press("s",5);await press("j");
  await until(s=>s.menu?.titleInput,"LIFE APPLY");
  await p.addInitScript(()=>{const live=window.lifeDraws=[];const real=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(image,...r){
      const res=Reflect.apply(real,this,[image,...r]);if(this.canvas.id==="duel"&&image.width===260&&image.height===15&&r[4]===-260){
        live.push(this.getTransform().a);if(live.length>100)live.splice(0,96);}
      return res;};});
  await reload();await open();await press("s",4);await press("d");
  assert.equal(await last(),levels[(levels.indexOf(rate)+1)%5]);await press("a");assert.equal(await last(),rate);
  await press("s",5);await press("j");await until(s=>s.menu?.titleInput,"persisted OPTION");
  await tap(390,300);await until(s=>s.menu.menuInput,"return menu");
}});

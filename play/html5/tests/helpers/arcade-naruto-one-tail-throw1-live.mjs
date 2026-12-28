import assert from "node:assert/strict";
export async function trialOneTailThrow1Live(p,{read,run,cdp}){
 let r=await read();
 const far0=r,farKey=r.vx>=r.x?"a":"d";await p.keyboard.down(farKey);await p.keyboard.down("j");let ordinary=false;
 for(let n=0;n<150;n++){r=await run(8);if(r.phase==="naruto-yw-j"||r.phase==="naruto-yw-chain"){ordinary=true;await p.keyboard.up("j");await p.keyboard.up(farKey);}assert(r.phase!=="naruto-yw-throw1","far grab must not start");if(ordinary&&r.phase==="naruto-yw-move"&&r.frame===1)break;}
 await p.keyboard.up("j");await p.keyboard.up(farKey);assert(ordinary&&r.vhp===far0.vhp&&r.qi===far0.qi,JSON.stringify(r));
 for(const kind of ["keyboard","touch"]){
  let key=r.vx>=r.x?"d":"a";await p.keyboard.down(key);for(let n=0;n<300&&Math.abs(r.vx-r.x)>30;n++)r=await run(8);
  const start=r.vhp,qi=r.qi,vqi=r.vqi,hp=r.hp,tick=r.tick,cues=await p.evaluate(()=>window.bleachSound.length),baseline=await p.evaluate(()=>({draw:window.wankaiDraw.oneThrow1,catchDraw:window.bleachCatchDraw,magicDraw:window.bleachMagicDraw})),frames=new Set(),hits=new Map(),ys=[],freeze=new Set();let seen=false,flash=false,shake=false;
  if(kind==="keyboard")await p.keyboard.down("j");else{await p.keyboard.up(key);const pts=[];for(const [i,k] of [key==="d"?"KeyD":"KeyA","KeyJ"].entries()){const b=await p.locator('#local-duel-controls .p1 [data-key="'+k+'"]').boundingBox();assert(b);pts.push({id:81+i,x:b.x+b.width/2,y:b.y+b.height/2});}await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});}
  for(let n=0;n<500;n++){r=await run(8);if(r.phase==="naruto-yw-throw1"){frames.add(r.frame);if(!seen){seen=true;await p.keyboard.up("j");await p.keyboard.up(key);if(kind==="touch")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}}if(r.vair)ys.push([r.vvy,r.vyPos]);flash||=r.slashFx.shine>0;shake||=r.slashFx.shakeY!==0;freeze.add(r.freeze);
   for(const h of r.contacts)if(h.tick>tick&&h.attacker==="p1")hits.set(h.tick,h);
   if(seen&&r.phase==="naruto-yw-move"&&r.vpose==="idle")break;
  }
  await p.keyboard.up("j");await p.keyboard.up(key);
  const pcm=await p.evaluate(n=>window.bleachSound.slice(n).map(v=>v[0]),cues),art=await p.evaluate(()=>({draw:window.wankaiDraw.oneThrow1,catchDraw:window.bleachCatchDraw,magicDraw:window.bleachMagicDraw})),data={kind,r,start,qi,vqi,hp,frames:[...frames],hits:[...hits.values()],ys,freeze:[...freeze],flash,shake,pcm,art,baseline};console.log(JSON.stringify(data));
  assert(seen&&r.hp===hp&&r.vhp===start-50&&Math.abs(r.qi-qi-18.5)<1e-7&&Math.abs(r.vqi-vqi-4)<1e-7&&hits.size===2&&[...hits.values()].map(h=>h.frame).join()==="439,445"&&[...hits.values()].map(h=>h.hitType).join()==="11,6"&&flash&&shake&&freeze.has(24)&&pcm.includes(5344)&&pcm.includes(9024)&&art.draw-baseline.draw>10&&art.catchDraw-baseline.catchDraw>2&&art.magicDraw===baseline.magicDraw&&ys.length&&Math.min(...ys.map(v=>v[1]))<r.y-20&&r.phase==="naruto-yw-move"&&r.frame===1,JSON.stringify(data));
 }
}

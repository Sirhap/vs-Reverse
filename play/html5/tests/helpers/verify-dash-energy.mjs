import assert from "node:assert/strict";

// Observe which original caption bitmap was actually drawn on the playable canvas.
// The offscreen reader only compares pixels; no actor, clock or HUD state is assigned.
async function observeOriginalCaption(page){
  await page.evaluate(async()=>{
    const canvas=document.querySelector("#duel"),proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
    const known=await Promise.all([1,2].map(async frame=>{
      const url=new URL("assets/battle-gauge-companion/energy-bleach-"+frame+".png",location.href);
      return createImageBitmap(await (await fetch(url)).blob());
    }));
    const pixels=im=>{
      const ctx=new OffscreenCanvas(im.width,im.height).getContext("2d");
      ctx.drawImage(im,0,0);return ctx.getImageData(0,0,im.width,im.height).data;
    };
    const sources=known.map(im=>({w:im.width,h:im.height,rgba:pixels(im)}));
    known.forEach(im=>im.close());
    let last;const cache=new WeakMap();
    proto.drawImage=function(im,...args){
      const result=Reflect.apply(draw,this,[im,...args]);
      if(this.canvas===canvas&&im instanceof ImageBitmap){
        if(!cache.has(im)){
          let match=0;
          for(const [i,s] of sources.entries()){
            if(im.width!==s.w||im.height!==s.h)continue;
            if(pixels(im).every((v,k)=>v===s.rgba[k])){match=i+1;break;}
          }
          cache.set(im,match);
        }
        if(cache.get(im))last=cache.get(im);
      }
      return result;
    };
    Object.defineProperty(window,"__bvnDashEnergyCaption",{get:()=>last});
  });
}
export async function verifyDashEnergy(page,waitFight){
  await observeOriginalCaption(page);
  const caption=()=>page.evaluate(()=>window.__bvnDashEnergyCaption);
  const after=[];
  for(let i=0;i<6;i++){
    const direction=i%2?"a":"d";
    await page.keyboard.down(direction);await page.keyboard.down("l");
    const entered=await waitFight(r=>r?.dash?.events.some(e=>e.type==="dash-enter"),"Missing physical dash "+(i+1));
    const a=entered.last.p1;
    after.push([a.energy,a.energyOverLoad]);assert.deepEqual(after.at(-1),[Math.max(0,80-i*20),i===5]);
    await page.keyboard.up("l");await page.keyboard.up(direction);
    await waitFight(r=>r?.tick>entered.last.tick&&r.dash?.events.some(e=>e.type==="dash-idle"),"Missing genuine F49");
  }
  const overloaded=await waitFight((r,e)=>r?.p1.energyOverLoad&&e.hud?.energy?.[0].energyOverLoad,"Overload did not reach the HUD");
  assert.equal(await caption(),2,"Wrong original painted overload caption");
  await page.keyboard.down("l");
  await waitFight(r=>r?.tick>overloaded.last.tick&&r.p1.dashHeld&&!r.dash.events.length&&r.p1.frame===1,"Expected under-20 denial");
  await page.keyboard.up("l");
  await waitFight((r,e)=>r?.p1.energy>30&&!r.p1.energyOverLoad&&e.hud?.energy?.[0].energyOverLoad===false,"Overload recovery never passed 30");
  assert.equal(await caption(),1,"Original normal caption did not return");
  const rows=await page.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
  const cleared=rows.findIndex((r,i)=>i>0&&rows[i-1].p1.energyOverLoad&&!r.p1.energyOverLoad);
  assert(cleared>0&&rows[cleared-1].p1.energy<=30&&rows[cleared].p1.energy>30);
  const first=rows.findIndex((r,i)=>i>0&&r.p1.energyOverLoad&&r.p1.energy>0&&rows[i-1].p1.energy===0);
  assert(first>0&&rows[first-1].p1.energyCooldown===0&&rows[first].p1.energy===.6);
  assert.equal(await page.evaluate(()=>window.__bvnTitleAudioProof.filter(a=>a.join(",")==="start,dash-air,running").length),6);
  console.log(JSON.stringify({mode:40,input:"six distinct keyboard L presses",after,deniedUnder20:true,
    firstRecovery:.6,cleared:[rows[cleared-1].p1.energy,rows[cleared].p1.energy],paintedCaptions:[2,1],launchSounds:6}));
}

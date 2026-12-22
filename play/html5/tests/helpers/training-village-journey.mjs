import assert from "node:assert/strict";

// Called in page context before boot. Only profile frames containing the actual
// 1000×327 village bitmap; assert its Shape is painted over the two actors.
export function observeVillagePaint(){
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
  let world=null;
  proto.drawImage=function(image,...args){
    if(this.canvas.id==="duel"){
      if(image.width===1000&&image.height===327){
        const t=this.getTransform();
        world={camera:[t.a,t.e,t.f],actorDraws:0};
      }else if(world&&image.width===1653&&image.height===65){
        window.__villagePaint={...world,alpha:this.globalAlpha};world=null;
      }else if(world&&args.length===8)world.actorDraws++;
    }
    return Reflect.apply(draw,this,[image,...args]);
  };
}

export async function verifyVillageJourney({p,live,waitFight,touchOption,until,generation}){
  assert.equal(live.mapId,"liuhunjie");assert.equal(live.mapMusic,"village");
  const paint=()=>p.evaluate(()=>window.__villagePaint);
  const a=await paint();assert(a?.actorDraws>=2&&a.alpha===1);
  await p.keyboard.down("d");
  await waitFight(r=>r?.p1.x>=550,"P1 could not reach the village roof");
  await p.keyboard.up("d");await p.clock.runFor(50);await p.keyboard.down("k");
  await waitFight(r=>r?.p1.y<550,"Player failed to jump");await p.keyboard.up("k");
  await waitFight(r=>r?.p1.y===471.05&&r.p1.frame===1,"Player never landed on the original village roof");
  if(process.env.BVN_VILLAGE_SHOT)await p.screenshot({path:process.env.BVN_VILLAGE_SHOT});
  await p.keyboard.down("a");await p.keyboard.down("ArrowLeft");
  await waitFight(r=>r?.p1.x<=10&&r.p1.y===570,"Left wall/ground not reached");
  await p.keyboard.up("a");await p.keyboard.up("ArrowLeft");await p.clock.runFor(100);
  const left=await paint();assert.notDeepEqual(left.camera,a.camera);
  await p.keyboard.down("d");await p.keyboard.down("ArrowRight");
  await waitFight(r=>r?.p2.x>=990&&r.p2.y===570,"Right wall/ground not reached");
  await p.keyboard.up("d");await p.keyboard.up("ArrowRight");await p.clock.runFor(100);
  const right=await paint();assert.notDeepEqual(left.camera,right.camera);
  assert.equal(right.alpha,1);
  await p.keyboard.down("Escape");
  const m=await waitFight((r,e)=>e.pause?.open,"Village pause did not open");
  await p.keyboard.up("Escape");
  const title=e=>e.pause.paint.rows.find(r=>r.key==="game-title");
  await touchOption(title(m),55);
  const f=await waitFight((r,e)=>e.pause?.paint?.focus==="game-title","Did not focus title");
  await touchOption(title(f),56);
  const q=await waitFight((r,e)=>e.pause?.titleConfirm?.tweenProgress===1,"Title dialog did not open");
  const yes=e=>e.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
  await touchOption(yes(q),57);
  const y=await waitFight((r,e)=>e.pause?.titleConfirm?.paint?.focus==="yes","YES did not focus");
  await touchOption(yes(y),58);
  await until(w=>w.title?.generation===generation+1&&!w.battle,"Village did not return to title");
  assert(await p.locator("#local-duel-controls").isHidden());
}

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
  if(process.env.BVN_VILLAGE_ROUTE==="east"){
    // East route is independent of P1's central roof: start at the native spawns,
    // move P2 to the double roof at x > 849.6, then leave into the x=800 gap.
    const key=p.keyboard;
    await key.down("d");await key.down("ArrowRight");
    await waitFight(r=>r?.p2.x>=900&&r.p2.y===570,"P2 did not reach the east roof from its spawn");
    await key.up("d");await key.up("ArrowRight");await p.clock.runFor(100);
    async function jumpLand(from,y){
      await key.down("Numpad2");await waitFight(r=>r?.p2.y<from-8,"No real P2 jump");await key.up("Numpad2");
      return waitFight(r=>r?.p2.y===y&&r.p2.frame===1,"P2 did not land at authored y="+y);
    }
    const lower=await jumpLand(570,494.35),upper=await jumpLand(494.35,422.75);
    const roof=await paint();assert(roof.actorDraws>=2&&roof.alpha===1);assert.notDeepEqual(a.camera,roof.camera);
    await key.down("ArrowLeft");await waitFight(r=>r?.p2.x<=805,"P2 could not leave upper roof");
    await key.up("ArrowLeft");const ground=await waitFight(r=>r?.p2.y===570,"P2 did not fall through the gap to the floor");
    assert(ground.last.p2.x>764.081&&ground.last.p2.x<842.1);
    await key.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<=34,"P2 failed to reach P1");
    await key.up("ArrowLeft");await p.clock.runFor(60);await key.down("Numpad1");
    const hit=await waitFight(r=>r?.p1.hp===980,"Native Naruto J did not land on village floor");await key.up("Numpad1");
    assert.equal(hit.last.p2.hp,1000);
    await waitFight(r=>r?.p1.hp===1000&&r.p1.frame===1&&r.p2.frame===1,"Native hurt/hitstop did not finish before requesting pause");
    console.log(JSON.stringify({villageRoute:"P2-east",lower:lower.last.p2.y,upper:upper.last.p2.y,
      gapGround:[ground.last.p2.x,ground.last.p2.y],hit:hit.last.p1.hp,alpha:roof.alpha,nativeCamera:[a.camera,roof.camera]}));
  }else{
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
  }
  await returnMapToTitle({p,waitFight,touchOption,until,generation});
}
export async function returnMapToTitle({p,waitFight,touchOption,until,generation}){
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

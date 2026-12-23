import assert from "node:assert/strict";
import {returnMapToTitle} from "./training-village-journey.mjs";
export function observeJianchang(){
  // Wind and city have identical decoded rate/channel/count. Match bytes before decode.
  const buffers=window.__windBuffers=new WeakSet(),decode=BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData=function(bytes,...args){
    if(bytes.byteLength!==124234)return Reflect.apply(decode,this,[bytes,...args]);
    const hash=crypto.subtle.digest("SHA-256",bytes);
    const result=Reflect.apply(decode,this,[bytes,...args]);
    return Promise.all([result,hash]).then(([a,h])=>{
      if([...new Uint8Array(h)].map(v=>v.toString(16).padStart(2,"0")).join("")==="608b165a453d429d3a9542411ad81e5954032cc1b0137eb537e5d7af7e31866c")buffers.add(a);
      return a;
    });
  };
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;let world;
  proto.drawImage=function(im,...args){
    if(this.canvas.id==="duel"){
      if(im.width===2048&&im.height===216){const t=this.getTransform();world={camera:[t.a,t.e,t.f],actorDraws:0};}
      else if(world&&im.width===3051&&im.height===64){window.__jianPaint={...world,alpha:this.globalAlpha,frontX:args[0]};world=null;}
      else if(world&&args.length===8)world.actorDraws++;
    }return Reflect.apply(draw,this,[im,...args]);
  };
}
export async function verifyJianchangJourney({p,live,waitFight,touchOption,until,generation,route}){
  assert(["west","east"].includes(route));assert.equal(live.mapId,"jianchang");assert.equal(live.mapMusic,"wind");
  assert.equal(live.last.p1.x,874.1);assert.equal(live.last.p2.x,1137.1);
  const east=route==="east",seat=east?"p2":"p1",enemy=east?"p1":"p2",both=east?["d","ArrowRight"]:["a","ArrowLeft"];
  const jump=east?"Numpad2":"k",closer=east?"ArrowLeft":"d",j=east?"Numpad1":"j";
  const paint=()=>p.evaluate(()=>window.__jianPaint);
  const initial=await paint();assert(initial.actorDraws>=2&&initial.alpha===1);
  await p.keyboard.down(jump);await waitFight(r=>r[seat].y<540,"Genuine jump missing");await p.keyboard.up(jump);
  await waitFight(r=>r[seat].frame===1&&r[seat].y===554,"Main floor, not an invented platform");
  for(const key of both)await p.keyboard.down(key);
  const atWall=east?2037:10;
  await waitFight(r=>east?r[seat].x>=atWall:r[seat].x<=atWall,"Authored wall not reached");
  for(const key of both)await p.keyboard.up(key);
  const wall=await waitFight(r=>r[seat].x===atWall&&r[seat].frame===1,"Source wall clamp");
  const moved=await paint();assert(moved.actorDraws>=2&&moved.alpha===1);assert.notDeepEqual(moved.camera,initial.camera);assert.notEqual(moved.frontX,initial.frontX);
  await p.keyboard.down(closer);await waitFight(r=>Math.abs(r.p1.x-r.p2.x)<=32,"Could not approach opponent");await p.keyboard.up(closer);
  await p.clock.runFor(145);await p.keyboard.down(j);const hit=await waitFight(r=>r[enemy].hp===(east?980:960),"No native ground J hit");await p.keyboard.up(j);
  await waitFight(r=>r[enemy].hp===1000&&r.p1.frame===1&&r.p2.frame===1,"Training recovery");
  console.log(JSON.stringify({jianchang:route,wall:wall.last[seat].x,floor:wall.last[seat].y,hp:hit.last[enemy].hp,camera:moved.camera,front:moved.frontX}));
  await returnMapToTitle({p,waitFight,touchOption,until,generation});
}

import assert from "node:assert/strict";
export function observeIchigoAirK(){
  const sounds=[],draws=[],proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,start=AudioBufferSourceNode.prototype.start;
  proto.drawImage=function(im,...args){
    const r=Reflect.apply(draw,this,[im,...args]);
    if(this.canvas.id==="duel"&&args.length===8){
      const id=({"72/881":"ichigo","342/22":"launch","333/17":"land","111/101":"air"})[im.width+"/"+im.height];
      if(id)draws.push([id,args[1],this.globalCompositeOperation]);
    }
    return r;
  };
  AudioBufferSourceNode.prototype.start=function(...args){
    const r=Reflect.apply(start,this,args),b=this.buffer;
    if(!this.loop&&b?.numberOfChannels===1&&this.context.state==="running"){
      if(b.sampleRate===11025&&b.length===8064)sounds.push(7);
      if(b.sampleRate===22050&&b.length===3990)sounds.push(17);
    }
    return r;
  };
  Object.defineProperty(window,"__ichigoAirK",{get:()=>({draws:draws.slice(),sounds:sounds.slice()})});
}
export async function verifyIchigoAirK({p,cdp,waitFight}){
  const w=async(f,label)=>(await waitFight(f,label)).last;
  const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const media=()=>p.evaluate(()=>__ichigoAirK);
  const jump=await p.locator('#local-duel-controls [data-key="KeyK"]').boundingBox();assert(jump?.height>0);
  const point={id:17,x:jump.x+jump.width/2,y:jump.y+jump.height/2};
  async function proof(base,before,expected,{floor=570,apex,air=false}={}){
    const trace=(await read()).filter(r=>r.world>base.world);
    const cues=trace.filter(r=>["launch","air-launch","land"].includes(r.ichigoJump?.event));
    assert.deepEqual(cues.map(r=>r.ichigoJump.event),expected);
    if(apex!==undefined)assert(floor-Math.min(...trace.map(r=>r.p1.y))>=apex);
    assert(trace.every(r=>r.p1.hp===1000&&r.p2.hp===1000));
    assert(!trace.some(r=>["launch","air-launch","land"].includes(r.narutoJump?.event)));
    const after=await media(),drawn=after.draws.slice(before.draws.length);
    const sounds=expected.map(e=>e==="land"?17:7);
    assert.deepEqual(after.sounds.slice(before.sounds.length),sounds);
    if(expected.includes("launch")){
      assert(drawn.some(r=>r[0]==="ichigo"&&r[1]===111),"Original #642 F59 child frame missing");
      assert(drawn.some(r=>r[0]==="ichigo"&&r[1]===331),"Original #642 F64 static cel missing");
      assert(drawn.some(r=>r[0]==="launch"));
    }
    assert(drawn.some(r=>r[0]==="ichigo"&&[661,771].includes(r[1])),"Original #642 landing cell missing");
    assert(drawn.some(r=>r[0]==="land"));
    assert.equal(drawn.some(r=>r[0]==="air"&&r[2]==="lighter"),air);
    console.log(JSON.stringify({ichigoAirK:expected,apex:Math.min(...trace.map(r=>r.p1.y)),sounds,landing:trace.at(-1).p1.y}));
    return trace;
  }
  // Actual single K, then reverse the horizontal input while airborne.
  let base=await w(r=>r.p1.frame===1&&r.p1.y===570,"Neutral Ichigo spawn"),before=await media();
  await p.keyboard.down("k");const up=await w(r=>r.p1.k&&r.p1.y<550,"Native Ichigo K");
  await p.keyboard.up("k");await p.keyboard.down("d");
  const right=await w(r=>r.p1.x>=up.p1.x+15&&r.p1.right,"Native air-right");
  await p.keyboard.up("d");await p.keyboard.down("a");
  const left=await w(r=>r.p1.x<=right.p1.x-15&&r.p1.left,"Native air-left");await p.keyboard.up("a");
  assert.equal(right.p1.facing,up.p1.facing);assert.equal(left.p1.facing,up.p1.facing);
  await w(r=>r.p1.y===570&&r.p1.frame===1,"Single original landing");
  const single=await proof(base,before,["launch","land"],{apex:116.24});
  assert(Math.abs(570-Math.min(...single.map(r=>r.p1.y))-116.25)<.01);
  // Held touch K spends both original jumps and cannot invent a third in air.
  // Classic input is level-triggered: F79 returns the ground jump grant.
  base=await w(r=>r.p1.frame===1&&r.p1.y===570,"Single neutral end");before=await media();
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[point]});
  await w(r=>r.ichigoJump?.event==="air-launch"&&r.ichigoJump.jumpTimes===0&&r.p1.frame===59,"Second F59 exact grant");
  await w(r=>r.p1.y<350,"Second source apex");
  const landed=await w(r=>r.p1.y===570&&r.p1.frame===1,"Double original landing");
  const repeated=await w(r=>r.world>landed.world&&r.ichigoJump?.event==="launch"&&r.p1.k,"Held touch K restarts on ground");
  assert.equal(repeated.ichigoJump.jumpTimes,1);
  const admit=(await read()).find(r=>r.world===landed.world+1&&r.ichigoJump?.event==="admit");
  assert(admit?.p1.k&&admit.p1.frame===54,"Held touch K must be accepted in the first eligible ground world");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await w(r=>r.p1.y===570&&r.p1.frame===1&&!r.p1.k,"Touch release and final landing");
  await proof(base,before,["launch","air-launch","land","launch","land"],{apex:220,air:true});
  // Neutral J in air vetoes the second ordinary K grant; no unsupported
  // aerial slash is substituted.
  base=await w(r=>r.p1.frame===1&&r.p1.y===570,"Double neutral end");before=await media();
  await p.keyboard.down("k");await w(r=>r.p1.y<550,"K before J veto");await p.keyboard.down("j");
  await w(r=>r.p1.frame===1&&r.p1.y===570,"K+J veto returns to ground");
  await p.keyboard.up("j");await p.keyboard.up("k");await w(r=>r.p1.frame===1&&!r.p1.k&&!r.p1.j,"Release veto inputs");
  const veto=await proof(base,before,["launch","land"],{apex:116.24});assert(!veto.some(r=>r.p1.admitted));
  // Real two-stage jump and horizontal steer onto Xianshi's authored left roof.
  const roofY=493.20000000000005;
  base=await w(r=>r.p1.frame===1&&r.p1.y===570,"Neutral before roof");before=await media();
  await p.keyboard.down("k");await w(r=>r.p1.y<550,"Roof takeoff");
  await p.keyboard.down("a");
  await w(r=>r.ichigoJump?.event==="air-launch"&&r.ichigoJump.jumpTimes===0,"Roof second launch");
  await p.keyboard.up("k");await w(r=>r.p1.x<260,"Air steer over original left roof");await p.keyboard.up("a");
  const roof=await w(r=>r.p1.frame===1&&r.p1.y===roofY,"Double jump did not land on source roof");
  await proof(base,before,["launch","air-launch","land"],{apex:220,air:true});
  // The source S+K drops through platform at F69, without a launch effect.
  before=await media();await p.keyboard.down("s");await p.keyboard.down("k");
  const drop=await w(r=>r.ichigoJump?.event==="drop"&&r.p1.frame===69,"Source roof drop");
  assert.equal(drop.ichigoJump.jumpTimes,0);
  await p.keyboard.up("k");await p.keyboard.up("s");
  await w(r=>r.p1.y===570&&r.p1.frame===1,"Real landing from roof");
  const trace=await proof(roof,before,["land"]);
  assert(trace.filter(r=>r.p1.frame===69).every(r=>r.p1.y>=roofY));
  assert.equal(new Set(trace.filter(r=>r.p1.frame===69).map(r=>r.ichigoJump.childFrame)).size,4);
  before=await media();await p.keyboard.down("s");await p.keyboard.down("k");await p.clock.runFor(300);
  await p.keyboard.up("k");await p.keyboard.up("s");
  await w(r=>r.p1.frame===1&&r.p1.y===570,"Grounded S+K not a jump");
  assert.deepEqual((await media()).sounds.slice(before.sounds.length),[]);
  console.log(JSON.stringify({ichigoRoofDrop:true,y:[roof.p1.y,570],noGroundDrop:true,horizontalRetainsFacing:true}));
}

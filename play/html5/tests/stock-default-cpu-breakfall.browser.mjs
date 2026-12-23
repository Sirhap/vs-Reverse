// Normal factory menu → CPU, authentic CPU actions; observations never feed the game model.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
const kind=process.argv[2]??"timely",touch=process.argv[3]==="touch";
assert(["early","timely","late"].includes(kind));
await withDefaultCpuFight(async({p,errors})=>{
  const button=p.getByRole("button",{name:"一号受身"});assert(await button.isVisible());
  const cdp=touch?await p.context().newCDPSession(p):null,rect=touch?await button.boundingBox():null;
  const press=()=>touch?cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:rect.x+rect.width/2,y:rect.y+rect.height/2}]}):p.keyboard.down("l");
  const release=()=>touch?cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]}):p.keyboard.up("l");
  await p.evaluate(()=>{
    window.breakfallLog={draw:0,audio:[]};
    const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
    CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
      if(image.width===137&&image.height===766)window.breakfallLog.draw++;
      return draw.call(this,image,...args);
    };
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer)window.breakfallLog.audio.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);
      return start.apply(this,args);
    };
  });
  let after=-1,latest,move=null,endHit=null,pressTick=null,up=false,done=false,obs=null;
  const frames=new Set(),floor=new Set(),windowAfterDown=[];
  for(let n=0;n<2300&&!done;n++){
    const rows=await p.evaluate(t=>window.bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t)
      .map(r=>({t:r.tick,a:r.p1,b:r.p2,c:r.contacts,human:r.p2HumanInput,fx:r.effects?.zhao3Floor?.effects??[]})),after);
    for(const r of rows){
      after=r.t;latest=r;assert.equal(r.human,false);
      if(!endHit&&r.c.some(c=>c.id==="zh32"&&c.kind==="hit"&&c.sourceAction==="naruto-zhao3")){
        endHit=r.c.find(c=>c.id==="zh32");assert(endHit.hpAfter>0&&[504,505].includes(endHit.sourceFrame));}
      if(!endHit)continue;
      for(const e of r.fx)floor.add(e.source);
      frames.add(r.a.frame);const w=r.a.breakfall;
      if(w?.sourceFrame===814&&!windowAfterDown.includes(w.counter))windowAfterDown.push(w.counter);
      if(pressTick!==null&&r.t>pressTick&&r.a.l&&w?.requested&&!obs)obs={...w,energyAfter:r.a.energy,frame:r.a.frame};
      if(pressTick!==null&&obs&&r.a.actionState===0&&r.a.pose==="idle"){done=true;break;}
    }
    if(done)break;
    const a=latest?.a,w=a?.breakfall;
    if(endHit&&!pressTick&&((kind==="early"&&a.frame===790)||(kind==="timely"&&a.frame===814&&w?.counter===18)||
       (kind==="late"&&a.frame===814&&w?.counter===19))){
      await press();pressTick=after;
    }
    if(pressTick!==null&&!up&&obs){await release();up=true;}
    let key=null;if(!endHit&&a?.actionState===0){
      const dx=latest.b.x-a.x,range=latest.b.pose==="zhao3"?24:70;
      if(Math.abs(dx)>range)key=dx>0?"d":"a";
    }
    if(move!==key){if(move)await p.keyboard.up(move);if(key)await p.keyboard.down(key);move=key;}
    await p.clock.runFor(endHit?16:64);assert.deepEqual(errors,[]);
  }
  if(move)await p.keyboard.up(move);if(!up&&pressTick!==null)await release();
  const media=await p.evaluate(()=>window.breakfallLog);
  console.log(JSON.stringify({kind,touch,done,hit:endHit&&[endHit.sourceFrame,endHit.hpBefore,endHit.hpAfter],
    obs,frames:[...frames],floor:[...floor],windowAfterDown,draw:media.draw,voices:media.audio.filter(s=>s[2]===2&&[4700,8064].includes(s[0]))}));
  assert(done&&obs);assert.deepEqual([obs.counter,obs.admitted],kind==="timely"?[19,true]:kind==="late"?[20,false]:[0,false]);
  for(const f of [790,795,805,814])assert(frames.has(f));
  for(const f of [543,261])assert(floor.has(f));
  if(kind==="timely"){
    assert.equal(obs.energyBefore-obs.energyAfter,30);assert(Number.isFinite(obs.damage)&&obs.damage>=60&&obs.damage<=240);
    for(const f of [843,846,850,851])assert(frames.has(f));
    assert(!frames.has(823)&&media.draw>0);for(const [n,hz] of [[8064,11025],[4700,22050]])
      assert(media.audio.some(s=>s[0]===n&&s[1]===hz&&s[2]===2));
  }else{
    assert.equal(obs.energyAfter,obs.energyBefore);assert(frames.has(823)&&frames.has(831));
    assert.equal(media.draw,0);assert(!media.audio.some(s=>s[0]===4700&&s[2]===2));
  }
});

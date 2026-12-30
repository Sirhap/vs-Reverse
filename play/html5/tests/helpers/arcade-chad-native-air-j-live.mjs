import assert from "node:assert/strict";
export async function trialChadNativeAirJLive(p,{read,run},one=false){
 let r=await read();const floor=r.y,stem=one?"naruto-yw":"naruto-sw",root=one?801:940,source=one?"naruto-one-tail-chad-air-counter":"naruto-four-tail-chad-air-counter";
 await p.evaluate(()=>window.fourPull=true);await p.keyboard.down("a");for(let n=0;n<420&&r.x>1200;n++)r=await run(17);await p.keyboard.up("a");
 for(let n=0;n<420&&(r.vwall||Math.abs(r.vx-r.x)>75||r.pose!=="idle");n++)r=await run(17);await p.evaluate(()=>window.fourPull=false);
 const toward=r.vx>=r.x?"d":"a";await p.keyboard.down(toward);for(let n=0;n<170&&Math.abs(r.vx-r.x)>41;n++)r=await run(8);await p.keyboard.up(toward);r=await run(35);
 const start=r,snd=await p.evaluate(()=>window.bleachSound.length),hurtArt=await p.evaluate(()=>window.wankaiDraw.oneHurt??0),frames=new Set(),hurt=new Set(),jumps=new Map(),hits=new Map(),freezes=new Set(),draws=new Map();let second=false,first=false,bAirReturn=false,victY=[],cpuY=[];
 const inspect=()=>p.evaluate(()=>{const g=window.bvnStockBleachFirstIntro.ground,v=g.p2;return {active:v.active,frame:v.frame,y:v.y,air:v.inAir,qi:v.qi,vecY:v.vecY,jump:v.nativeJump?.jumpTimes,event:v.move?.evidence?.event,decisions:g.decisions,draw:window.nativeAirDraw};});
 await p.evaluate(()=>window.cpuNativeAir=true);await p.keyboard.down("k");
 for(let n=0;n<750;n++){
  r=await run(8);const v=await inspect();if(r.je==="launch"&&!first){first=true;await p.keyboard.up("k");}
  if(first&&!second&&r.air&&r.jumpGrant&&r.jumpTimes===1){second=true;await p.keyboard.down("k");}
  if(second&&r.je==="air-launch")await p.keyboard.up("k");
  if(v.event)jumps.set(r.tick,[v.event,v.frame,v.jump,v.y]);
  for(const d of v.decisions)if(d.action==="attackAIR"||d.action==="jump")draws.set(d.tick,d);
  if(v.active==="native-air-j"){frames.add(v.frame);cpuY.push(v.y);}
  if(frames.size&&v.active==="native-jump")bAirReturn=true;
  for(const h of r.contacts)if(h.tick>start.tick&&h.attacker==="p2")hits.set(h.tick,h);if(hits.size)await p.evaluate(()=>window.cpuNativeAir=false);
  if(r.phase===stem+"-hurt"){hurt.add(r.frame);victY.push(r.y);freezes.add(r.freeze);}
  if(hits.size&&r.phase===stem+"-move"&&r.frame===1&&r.vpose==="idle")break;
 }
 await p.keyboard.up("k");await p.evaluate(()=>window.cpuNativeAir=false);
 const v=await inspect(),pcm=await p.evaluate(n=>window.bleachSound.slice(n),snd),h=[...hits.values()],oneHurtDraw=(await p.evaluate(()=>window.wankaiDraw.oneHurt??0))-hurtArt,data={start,r,v,first,second,oneHurtDraw,frames:[...frames],hurt:[...hurt],jumps:[...jumps.values()],draws:[...draws.values()],h,freezes:[...freezes],victY,cpuY,bAirReturn,pcm};console.log(JSON.stringify(data));
 assert(first&&second&&bAirReturn&&h.length===1&&h[0].sourceAction===source&&h[0].hitVO.power===70&&h[0].hurtVelocity.y===3&&h[0].victimYBefore<floor-120&&r.hp===start.hp-70&&r.vhp===start.vhp&&Math.abs(r.qi-start.qi-5.6)<1e-7&&Math.abs(r.vqi-start.vqi-16.9)<1e-7&&hurt.has(root)&&hurt.has(root+7)&&frames.has(84)&&frames.has(86)&&frames.has(97)&&freezes.has(24)&&v.draw>20&&[...draws.values()].some(d=>d.action==="attackAIR"&&d.attackDraw?.threshold===.5&&d.attackDraw.pass&&d.inRange&&d.cpuY<d.targetY)&&pcm.some(x=>x[0]===8064&&x[2]===44100)&&pcm.some(x=>x[0]===8261)&&pcm.some(x=>x[0]===10944)&&pcm.filter(x=>x[0]===3990).length===1&&[...jumps.values()].some(x=>x[0]==="chad-air-return"&&x[1]===67)&&r.y===floor&&v.y===floor&&(!one||oneHurtDraw>8),JSON.stringify(data));
}

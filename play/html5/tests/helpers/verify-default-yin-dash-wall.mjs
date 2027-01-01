// Existing signed default Yin Mode40 driver provides actual input and public
// receipts. Add a route branch before "motion"; never set actor/camera state.
import assert from "node:assert/strict";
export async function verifyDefaultYinDashWall({p,read,wait,ready,press,rows,scenario}){
  assert(["map","camera"].includes(scenario));
  const mapWall=scenario==="map";
  const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+" != "+b);
  const launch=z=>z.f.p2.active==="dash"&&z.f.p2.frame===31;
  async function walk(seat,key,pred){
    await press([key],z=>pred(z.f[seat].x));await wait(ready,"walk to idle "+seat);
  }
  if(mapWall){
    // Keep both close enough for physical map wall, not the zoom=1 camera wall.
    await walk("p1","d",x=>x>=550);
    await press(["d","ArrowRight"],z=>z.f.p2.x>=930);await wait(ready,"right map approach");
    if((await read()).f.p1.x<850)await walk("p1","d",x=>x>=850);
  }else{
    // Separate the seats, then approach the untweened camera right boundary.
    await walk("p1","a",x=>x<=85);
    await walk("p2","ArrowRight",x=>x>=755);
  }
  const pre=(await wait(ready,"actual wall idle")).f;
  const m0=await p.evaluate(()=>({actor:yinObserved.actor,sounds:yinObserved.formats.length}));
  const first=(await press(["ArrowRight","Numpad3"],launch)).f;
  assert.deepEqual([first.p2.yinDash.raw,first.p2.yinDash.damping,first.p2.yinDash.cross,first.p2.yinDash.allowed,first.p2.energy],
    [20,0,true,false,pre.p2.energy-20]);
  const end=(await wait(z=>ready(z)&&z.f.p2.yinDash?.receipt?.frame===45,"original wall F45 idle",4)).f;
  const trace=(await rows(first.tick)).filter(z=>z.worldRan&&z.tick<=end.tick);
  assert(trace.length>5);
  let constrained=0,staticUnsnapped=0;const evidence=[];
  for(let i=1;i<trace.length;i++){
    const prev=trace[i-1],now=trace[i],s=now.p2.yinDash?.receipt?.wallStep;
    if(!s)continue;
    const raw=prev.p2.yinDash.raw;
    // GameLogic fixes bounds before old vector displacement. Camera clamp
    // applies only to moving fighters at minimum zoom (1), not static fighters.
    const camera=s.zoom===1&&raw!==0;
    const limit=camera?Math.min(990,s.viewLeft+s.viewWidth):990;
    const lower=camera?Math.max(10,s.viewLeft+10):10;
    near(s.clampedX,Math.max(lower,Math.min(prev.p2.x,limit)));
    near(now.p2.x,s.clampedX+raw*.5);
    if(s.touched&&Math.abs(s.clampedX-limit)<1e-6&&now.p2.x>limit){
      assert(mapWall?s.zoom>1:s.zoom===1&&limit<990);
      constrained++;
    }
    if(!mapWall&&raw===0&&prev.p2.frame>=42&&now.p2.frame<45){
      near(now.p2.x,prev.p2.x);assert.equal(s.touched,false);staticUnsnapped++;
    }
    evidence.push({tick:now.tick,x:now.p2.x,clampedX:s.clampedX,limit,raw,zoom:s.zoom,touched:s.touched});
  }
  assert(constrained>0,"did not exercise selected wall");
  assert(trace.every(z=>!z.contacts.length&&z.p1.hp===1000&&z.p2.hp===1000));
  const brake=trace.find(z=>z.p2.yinDash?.receipt?.frame===42),last=end.p2;
  assert(brake);assert.deepEqual([brake.p2.yinDash.damping,brake.p2.yinDash.cross,brake.p2.yinDash.allowed],[10,false,true]);
  assert.deepEqual([last.frame,last.yinDash.receipt.frame,last.y],[1,45,570]);
  if(mapWall){
    near(last.x,990);assert(trace.some(z=>z.p2.x===1000)&&trace.some(z=>z.p2.x===995));
  }else{
    assert(staticUnsnapped>0,"no zero-velocity camera-wall counterexample observed");assert(last.x<990);
  }
  const m1=await p.evaluate(n=>({actor:yinObserved.actor-n.actor,pcm:yinObserved.formats.slice(n.sounds)}),m0);
  assert(m1.actor>0&&m1.pcm.filter(x=>x.join()==="17952,22050,1").length===1);
  console.log(JSON.stringify({scenario,p1:pre.p1.x,p2:pre.p2.x,peak:Math.max(...trace.map(z=>z.p2.x)),final:last.x,constrained,staticUnsnapped,brake:42,idle:45,rows:evidence}));

  // Genuine reverse after release. Move opponent away first if necessary.
  if(mapWall&&last.x-(await read()).f.p1.x<290)await walk("p1","a",x=>x<=690);
  const reversePre=(await wait(ready,"released wall dash idle")).f;
  const reverseMedia=await p.evaluate(()=>yinObserved.formats.length);
  const reversed=(await press(["ArrowLeft","Numpad3"],launch)).f;
  assert.deepEqual([reversed.p2.yinDash.raw,reversed.p2.facing],[-20,-1]);
  const inward=(await wait(z=>z.f.p2.active==="dash"&&z.f.p2.x<reversed.p2.x,"actual inward travel",4)).f;
  assert(inward.p2.x<reversePre.p2.x);
  const reversedEnd=(await wait(z=>ready(z)&&z.f.p2.yinDash?.receipt?.frame===45,"reversed dash recovery",4)).f;
  assert(reversedEnd.p2.x<reversePre.p2.x);
  assert((await rows(reversePre.tick)).every(z=>!z.contacts.length&&z.p1.hp===1000&&z.p2.hp===1000));
  assert.equal(await p.evaluate(n=>yinObserved.formats.slice(n).filter(x=>x.join()==="17952,22050,1").length,reverseMedia),1);
  console.log(JSON.stringify({scenario,reverse:true,from:reversePre.p2.x,launch:reversed.p2.x,to:reversedEnd.p2.x}));
}

import assert from "node:assert/strict";
// Each switch is observed on adjacent live world ticks, with no idle or
// unrelated attack between the signed source grant and consumed input.
export async function trialOneTailSuperGrants(p,{read,run}){
 let r=await read();const proof=[];
 for(const [cut,frame,end,which] of [[1,138,146,"i"],[2,159,167,"i"],[3,181,191,"i"],[4,210,220,"wi"],[3,181,191,"si"],[0,780,781,"si"]]){
  const price=which==="si"?300:100;
  await p.keyboard.down("s");await p.keyboard.down("u");for(let n=0;n<1200&&r.qi<price;n++)r=await run(110);
  await p.keyboard.up("s");await p.keyboard.up("u");for(let n=0;n<280&&(r.phase!=="naruto-yw-move"||r.vpose!=="idle");n++)r=await run(15);assert(r.qi>=price&&r.phase==="naruto-yw-move");
  // Turn away deliberately; held J selects the source's own J1→J4 chain;
  // release on the first allowed prior frame before the alternative chord.
  const turn=r.vx>r.x?"a":"d";await p.keyboard.down(turn);r=await run(35);await p.keyboard.up(turn);r=await run(45);
  const source=cut===0?"naruto-yw-guard":cut===1?"naruto-yw-j":"naruto-yw-chain",key=cut===0?"s":"j";
  await p.keyboard.down(key);for(let n=0;n<520&&!(r.phase===source&&r.frame>=frame&&r.frame<end);n++)r=await run(7);
  assert(r.phase===source&&r.frame>=frame&&r.frame<end,JSON.stringify({cut,which,r}));const start=r.frame,q=r.qi,t=r.tick;
  if(cut!==0)await p.keyboard.up(key);if(which==="wi")await p.keyboard.down("w");if(which==="si"&&cut!==0)await p.keyboard.down("s");await p.keyboard.down("i");
  let cast=false,face=false;for(let n=0;n<950;n++){r=await run(9);
   if(r.phase==="naruto-yw-"+which&&!cast){assert(r.qi===q-price&&r.tick-t<=3&&!r.guard);cast=true;await p.keyboard.up("i");if(which==="si")await p.keyboard.up("s");if(which==="wi")await p.keyboard.up("w");proof.push({cut,which,start,entered:r.frame,fromQi:q,now:r.qi});}
   if(!cast)assert(r.phase===source&&r.frame<end,JSON.stringify({cut,which,start,r}));
   if(cast){face||=r.face>=2;if(r.phase==="naruto-yw-move"&&r.vpose==="idle")break;}
  }
  assert(cast&&face&&r.phase==="naruto-yw-move"&&r.frame===1,JSON.stringify({cut,which,r}));console.log(JSON.stringify(proof.at(-1)));
 }
 assert.equal(proof.length,6);
}

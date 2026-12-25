import assert from "node:assert/strict";
export function recordGigaiFallGrants(){
 const starts=[],draws={airJ:0,airU:0,airBisha:0,airShadow:0},draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"){const key={"165/1953":"airJ","179/2385":"airU","268/2467":"airBisha","165/1850":"airShadow"}[im.width+"/"+im.height];if(key)draws[key]++;}return Reflect.apply(draw,this,[im,...a]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)starts.push(this.buffer.sampleRate+"/"+this.buffer.numberOfChannels+"/"+this.buffer.length);return Reflect.apply(start,this,a);};
 window.__gigaiFallGrants={starts,draws};
}
export async function verifyGigaiFallGrants({p,c,until,down,up,touchCombat}){
 const route=process.env.BVN_GIGAI_FALL_GRANTS,[origin,move]=route.split("-"),last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),after=w=>p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w),w),media=()=>p.evaluate(()=>__gigaiFallGrants),
 wait=(fn,label,step=5)=>until(fn,label,{step,n:1500}),idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze&&w.g.r.p1.frame===1&&w.g.r.p2.frame===1;
 async function roof(){
  await down("k");await wait(w=>w.g.r.p1.inAir&&w.g.r.p1.y<550,"actual K to roof");await up("k");await down("a");await wait(w=>w.g.r.p1.x<285,"native steer west");await up("a");
  await wait(w=>idle(w)&&Math.abs(w.g.r.p1.y-493.2)<.1,"actual roof reached");
 }
 const cd=touchCombat?await c.newCDPSession(p):null;
 async function chord(keys,on){if(cd){const bs=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(bs.every(Boolean));await cd.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?bs.map((b,i)=>({id:i+1,x:b.x+b.width/2,y:b.y+b.height/2})):[]});}else{for(const key of keys)await p.keyboard[on?"down":"up"](key);}}
 let expectedFrom,expectedGrant=63;
 if(origin==="dash"){
  await down("k");await wait(w=>w.g.r.p1.inAir&&w.g.r.p1.y<551,"real native K");await up("k");
  await down("l");await wait(w=>w.g.r.p1Mode==="air-dash","physical air dash");await up("l");
  await wait(w=>w.g.r.p1Mode==="air-dash"&&w.g.r.p1.frame===63&&w.g.r.p1.phase==="fall","F63 actual after dash");
  expectedFrom="air-dash-fall";
 }else if(origin==="ledge"){
  await roof();await down("d");await wait(w=>w.g.r.p1Mode==="platform-fall"&&w.g.r.p1.frame===63,"actual F63 beyond roof");await up("d");expectedFrom="platform-fall";
 }else if(origin==="drop"){
  await roof();await chord(["s","k"],true);await wait(w=>w.g.r.p1Mode==="jump"&&w.g.r.p1.frame===63&&w.g.r.held.k&&w.g.r.held.s,"original S+K down F63");await chord(["s","k"],false);expectedFrom="drop";
 }else if(origin==="upper"){
  await chord(["w","j"],true);await wait(w=>w.g.r.p1Mode==="up-j"&&w.g.r.p1.frame>=302,"actual W+J");await chord(["w","j"],false);
  await wait(w=>w.g.r.p1Mode==="up-j"&&w.g.r.p1.frame===63&&w.g.r.p1.phase==="fall","actual F329 end→F63");expectedFrom="up-j-fall";
 }else if(origin==="high"){
  await roof();
  await down("k");await wait(w=>w.g.r.p1Mode==="jump"&&w.g.r.p1.frame===58&&w.g.r.p1.y<390,"first original rooftop jump");await up("k");
  await down("k");await wait(w=>w.g.r.p1.frame===53&&w.g.r.p1.y<400,"second rooftop K");await up("k");
  await down("d");await wait(w=>w.g.r.p1.x>340&&w.g.r.p1.y<299,"genuine high air beyond roof");await up("d");expectedFrom="jump";expectedGrant=null;
 }
 const before=await last(),m0=await media();
 if(move==="negative"){
  await down("k");await wait(w=>w.g.r.held.k,"actual spent jump sampled");await up("k");
  await down("l");await wait(w=>w.g.r.held.l,"actual second dash sampled");await up("l");
  await down("j");await wait(w=>w.g.r.p1Mode==="air-j","still allows original unspent slash");await up("j");
 }else{
  const key={j:"j",u:"u",i:"i",k:"k",l:"l"}[move];assert(key);
  await down(key);const mode={j:"air-j",u:"air-u",i:"air-bisha",k:"jump",l:"air-dash"}[move];
  await wait(w=>w.g.r.p1Mode===mode,"actual source F63→"+move);await up(key);
 }
 await wait(w=>idle(w)&&w.g.r.p2.hp===1000,"same actor natural return",10);
 const rows=await after(before.world),events=rows.flatMap(r=>r.events),m=await media(),heard=m.starts.slice(m0.starts.length),req=events.find(e=>["air-j-request","air-u-request","air-bisha-request","fall-air-k","air-dash-enter"].includes(e.type));
 console.log(JSON.stringify({route,input:touchCombat?"touch":"key",before:[before.p1Mode,before.p1.frame,before.p1.x,before.p1.y,before.p1.energy],req,loops:events.filter(e=>e.type==="air-j-loop"),draws:m.draws,sounds:heard,restore:rows.at(-1).p1.energy}));
 assert(req);if(move==="k"){assert.equal(req.from,"platform-fall");assert(events.some(e=>e.type==="air-launch"&&e.frame===53));assert(heard.includes("11025/1/8064"));}
 else {assert.equal(req.from,expectedFrom);if(expectedGrant!==null)assert.equal(req.grantFrame,expectedGrant);}
 if(move==="j"||move==="negative"){
  assert(m.draws.airJ>m0.draws.airJ&&heard.includes("44100/2/13824")&&heard.includes("44100/1/5286"));
  if(move==="negative")assert(!events.some(e=>e.type==="air-launch"||e.type==="air-dash-enter"));
 }else if(move==="u")assert(m.draws.airU>m0.draws.airU&&heard.includes("44100/2/25344")&&heard.includes("22050/1/12691"));
 else if(move==="i")assert(m.draws.airBisha>m0.draws.airBisha&&events.some(e=>e.type==="air-bisha-start")&&events.some(e=>e.type==="air-bisha-end"));
 else if(move==="l")assert.equal(req.energyBefore-req.energyAfter,30);
 if(origin==="high")assert(events.some(e=>e.type==="air-j-loop"&&e.frame===92&&e.callbackFrame===100)&&m.draws.airShadow>m0.draws.airShadow);
}

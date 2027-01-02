import assert from "node:assert/strict";
export async function verifyKonanLandingJ({p,cdp,wait,read}){
 const K="Numpad2",J="Numpad1",U="Numpad4",L="Numpad3";
 const point=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const touch=async keys=>{const pts=await Promise.all(keys.map(async(key,i)=>({id:i+9,...await point(key)})));await cdp.send("Input.dispatchTouchEvent",{type:keys.length?"touchStart":"touchEnd",touchPoints:pts});};
 const rowsSince=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),idle=()=>wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000,"both idle",4);
 const walk=async(key,pred)=>{await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&pred(w.f),"actual stage movement",12);await p.keyboard.up(key);await idle();};
 const press=async(keys,t)=>{if(t)await touch(keys);else for(const key of keys)await p.keyboard.down(key);},release=async(keys,t)=>{if(t)await touch([]);else for(const key of keys)await p.keyboard.up(key);};
 await p.evaluate(async()=>{
  const E=await import("./core/original-stock-konan.mjs"),F=await import("./core/original-naruto-j1-fx.mjs"),G=await import("./core/original-stock-ground-jump-fx.mjs");
  const [j,f,g]=await Promise.all([E.loadOriginalKonanFirstJ(),F.loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"}),G.loadOriginalStockGroundJumpFx({air:true})]);
  if(!E.isOriginalKonanFirstJ(j)||!F.isVerifiedOriginalNarutoJ1Fx(f)||!g)throw Error("missing actual signed landing J media");
  const sounds=[[113,j.sound(163)],[3,f.audio.hit],[7,g.audio[7]],[17,g.audio[17]]].map(([n,b])=>[n,b.sampleRate,b.getChannelData(0).slice()]);
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  window.konanLandingMedia={j:0,signs:[],fist:0,land:0,sounds:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){
   if(image.width===512&&image.height===109){konanLandingMedia.j++;konanLandingMedia.signs.push(Math.sign(this.getTransform().a));}
   if(image.width===59&&image.height===184&&this.globalCompositeOperation==="lighter")konanLandingMedia.fist++;
   if(image.width===333&&image.height===17)konanLandingMedia.land++;
  }return draw.call(this,image,...args);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [n,hz,pcm] of sounds)if(b.sampleRate===hz&&b.length===pcm.length&&b.numberOfChannels===1&&b.getChannelData(0).every((x,i)=>x===pcm[i]))konanLandingMedia.sounds.push(n);return start.apply(this,args);};
  j.dispose();f.dispose();g.dispose();
 });
 const snap=()=>p.evaluate(()=>({...konanLandingMedia,signs:konanLandingMedia.signs.length,sounds:konanLandingMedia.sounds.length,allPCM:rooftopObserved.formats.length})),delta=m=>p.evaluate(m=>{const {signs,sounds,...r}=konanLandingMedia;return {...Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v-m[k]])),signs:[...new Set(signs.slice(m.signs))],sounds:sounds.slice(m.sounds),allPCM:rooftopObserved.formats.slice(m.allPCM)};},m);
 const route=async(name,t,target,{keys=[J],allow=true,near=false,air=null,proof=[]}={})=>{
  const old=(await read()).f,m=await snap(),tick=old.tick;
  await press([K],t);await wait(w=>w.f.p2.frame===58,"original K",4);await release([K],t);
  if(air){await press([air],t);await wait(w=>air===J?[90,91].includes(w.f.p2.frame):[122,123].includes(w.f.p2.frame),"original independent air action",4);await release([air],t);}
  const source=(await wait(w=>target===1?w.f.p2.pose==="idle"&&w.f.p2.frame===1:w.f.p2.frame===target&&w.f.p2.konanLanding,"true source landing F"+target,4)).f;
  await press(keys,t);
  if(allow){await wait(w=>[161,162].includes(w.f.p2.frame)&&w.f.p2.active==="candidate-j","real original J1 starts",4);await release(keys,t);}
  else{await wait(w=>w.f.p2.konanLanding&&proof.every(k=>w.f.p2.konanLanding.input[k]),"actual rejected input sampled at F"+target,4);await release(keys,t);}
  await idle();const rows=await rowsSince(tick),media=await delta(m),attacks=rows.filter(r=>r.p2.active==="candidate-j"),first=attacks[0],hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"),land=rows.find(r=>r.narutoJump?.event==="land"),observed=rows.filter(r=>r.p2.konanLanding).map(r=>[r.p2.frame,r.p2.konanLanding.grant,r.p2.konanLanding.input]);
  console.log(JSON.stringify({route:name,facing:old.p2.facing,source:source.p2.konanLanding,first:first?.p2,frames:[...new Set(attacks.map(r=>r.p2.frame))],land:land?.p2,observed:observed.filter(r=>Object.values(r[2]).some(Boolean)),hits,media,end:[rows.at(-1).p2.x,rows.at(-1).p2.y,rows.at(-1).p2.qi,rows.at(-1).p2.energy]}));
  assert(land&&land.narutoJump.jumpTimes===2&&media.land>0);assert.equal(rows.at(-1).p2.qi,old.p2.qi);assert.equal(rows.at(-1).p2.energy,old.p2.energy);
  if(allow){assert(attacks.length>20&&attacks.some(r=>r.p2.frame===177));assert.equal(first.p2.konanLandingJ?.from,target===1?undefined:target);assert(media.j>0&&media.signs.includes(old.p2.facing));assert.equal(media.sounds.filter(x=>x===113).length,1);if(near){assert.deepEqual(hits.map(h=>[h.id,h.hpBefore,h.hpAfter,h.hitType]),[["k1",1000,980,2]]);assert(media.fist>0&&media.sounds.includes(3));}else assert(!hits.length&&!media.fist&&!media.sounds.includes(3));}
  else{assert(!attacks.length&&!media.j&&!hits.length&&!media.sounds.includes(113));assert(rows.some((r,i)=>r.p2.konanLanding&&proof.every(k=>r.p2.konanLanding.input[k])&&(r.p2.frame===target||rows[i-1]?.p2.frame===target)),"actual input is sampled from the requested source frame, even when animation advances that callback");}
 };
 await route("near-F75-keyboard",false,75,{near:true});
 await walk("ArrowRight",f=>f.p2.x-f.p1.x>175);
 await route("reverse-F77-touch-whiff",true,77);
 await route("early-F73",false,73,{allow:false,proof:["attack"]});
 await route("early-F74",false,74,{allow:false,proof:["attack"]});
 await route("W+J-veto",false,75,{keys:["ArrowUp",J],allow:false,proof:["up","attack"]});
 await route("S+J-veto",false,75,{keys:["ArrowDown",J],allow:false,proof:["down","attack"]});
 await route("K+J-veto",false,75,{keys:[K,J],allow:false,proof:["jump","attack"]});
 await route("U-alone-not-granted",false,75,{keys:[U],allow:false,proof:["skill"]});
 await route("L-alone-not-granted",false,75,{keys:[L],allow:false,proof:["dash"]});
 await route("only-J-with-U-L-horizontal",true,75,{keys:[J,U,L,"ArrowLeft"]});
 await route("fresh-neutral-J-after-F78",false,1);
 await route("after-air-J-real-landing",false,75,{air:J});
 await route("after-air-U-real-landing",true,75,{air:U});
 await walk("ArrowLeft",f=>f.p2.x-f.p1.x<31&&f.p2.y===570);
 const before=(await read()).f.tick;await p.keyboard.down(J);await wait(w=>[161,162].includes(w.f.p2.frame),"old stand J1 start",4);await p.keyboard.up(J);await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"ordinary J1 contacts");await idle();
}

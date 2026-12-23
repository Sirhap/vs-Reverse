import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const atlas=JSON.parse(readFileSync(new URL("../../assets/stock-rukia-super-effects/manifest.json",import.meta.url)));
import {reachRukiaLowHp} from "./reach-rukia-low-hp.mjs";
export function recordSuperBisha(){
 const seen=new WeakSet(),draws=new Set(),voices=[],original=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...rect){
   const result=Reflect.apply(original,this,[im,...rect]);
   if(this.canvas.id==="duel"){
     const id=({"991/1851":"caster","941/1166":"fx","800/669":"strip","169/120":"face"})[[im.width,im.height].join("/")];
     if(im instanceof OffscreenCanvas&&!seen.has(im)){
       seen.add(im);
       const px=im.getContext("2d").getImageData(0,0,im.width,im.height).data;
       let n=0,blue=true,yellow=true;
       for(let i=0;i<px.length;i+=4)if(px[i+3]>=192){n++;blue&&=px[i+2]===255;yellow&&=px[i]===255&&px[i+1]===255&&px[i+2]===0;}
       if(n>5&&yellow)draws.add("yellow-glow");
       // Signed F1033 is 50×52, F1046 children 99×71. Unrelated white
       // overlays (including tinted face #926) also have all blue bytes 255.
       if(n>5&&blue&&rect.length===8&&(im.width===50&&im.height===52||im.width===99&&im.height===71))draws.add("blue-offset");
     }
     if(id)draws.add([id,this.globalCompositeOperation,...rect.slice(0,2)].join("/"));
   }return result;
 };
 AudioBufferSourceNode.prototype.start=function(...args){
   const result=Reflect.apply(start,this,args),b=this.buffer;
   if(!this.loop&&b?.sampleRate===22050&&b.numberOfChannels===1&&[107893,29952,32128,14842].includes(b.length))voices.push([b.length,...args]);return result;
 };
 Object.defineProperties(window,{__superDraws:{get:()=>[...draws]},__superVoices:{get:()=>voices.slice()}});
}
export async function verifyRukiaSuperBisha({p,until,down,up,approach}){
 const guard=process.env.BVN_RUKIA_SUPER_SCENE==="guard",low=process.env.BVN_RUKIA_SUPER_SCENE==="low",link=process.env.BVN_RUKIA_SUPER_SCENE==="link";
 const idle=w=>w.g.r.p1Mode==="walk"&&w.g.r.p2.frame===1&&!w.g.r.freeze;
 const rows=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
 const ready=()=>until(w=>idle(w)&&w.g.r.p2.hp===1000&&w.g.r.restore.seats.p1.qi===300,"practice recovered");
 async function cast(kind){
   const before=(await rows()).at(-1).world,va=await p.evaluate(()=>__superVoices.length);
   if(kind==="link"){await p.keyboard.down("j");await until(w=>w.g.r.p1Mode==="j3"&&w.g.r.p1.frame>=220,"real J3 grant",{step:8});}
   await p.keyboard.down("s");await down("i");
   await until(w=>w.g.r.p1Mode==="super-bisha"&&w.g.r.held.i&&w.g.r.held.s,"trusted S+I cast",{step:8});
   await up("i");await p.keyboard.up("s");if(kind==="link")await p.keyboard.up("j");
   await until(w=>w.g.r.superScreen.face?.frame===71,"original #926 terminal black");
   const rgba=await p.evaluate(()=>[...document.querySelector("#duel").getContext("2d").getImageData(10,510,1,1).data]);assert.deepEqual(rgba,[0,0,0,255]);
   await until(w=>w.g.r.p1Mode==="walk","super idle callback",{step:45});
   const r=(await rows()).filter(v=>v.world>before),h=r.filter(v=>v.superContact).map(v=>v.superContact),ev=r.flatMap(v=>v.events),req=ev.find(e=>e.type==="super-bisha-request");
   assert.equal(req.qiBefore,300);assert.equal(req.qiAfter,0);if(kind==="link"){assert.equal(req.from,"j3");assert(req.grantFrame>=220&&req.grantFrame<=235);}
   const focus=r.filter(v=>v.superScreen?.face);assert(focus.length>=75);assert(focus.every(v=>v.cameraZoom===3.5&&v.p1.frame>=729&&v.p1.frame<=766));assert(focus.at(-1).cameraScale>3.49);assert(r.some(v=>v.superSteel&&v.p1.frame===767));assert(!r.find(v=>v.p1.frame===777).superSteel);
   const log=await p.evaluate(i=>__superVoices.slice(i),va);
   assert.deepEqual(log.slice(0,3),[[107893,0,0,126253/44100],[29952,0,0,29952/22050],[107893,0,132289/44100,83497/44100]]);
   if(kind==="far"||kind==="link"){assert.equal(h.length,0);}
   else{
     assert.deepEqual(h.map(c=>c.sourceFrame),[769,773,777,781,785,789,793]);assert.deepEqual(h.map(c=>c.hitType),[4,4,4,4,4,4,8]);
     const broken=kind==="break";
     assert.deepEqual(h.map(c=>c.kind),broken?[...Array(6).fill("block"),"break"]:Array(7).fill(guard?"block":"hit"));
     if(broken){assert.equal(h.at(-1).hpLost,67.5);assert.equal(h.at(-1).energyAfter,0);assert(r.some(v=>v.freeze===30&&v.superScreen.effects.some(e=>e.source===679)));}
     else{assert.equal(h[0].hpBefore,low?10:1000);assert.equal(h.at(-1).hpAfter,low?0:guard?971.5:430);}
     assert.equal(log.at(-1)[0],guard?14842:32128);assert.equal(r.some(v=>!!v.superScreen.ice),!guard);
     if(!guard){assert(r.some(v=>v.p2Mode==="super-bisha-fly"&&v.p2.frame===1046));assert(r.some(v=>v.superScreen.ice&&!v.superScreen.ice.finished));}
     else{if(!broken)assert.equal(h.at(-1).energyAfter,26);assert(r.some(v=>v.superScreen.effects.some(e=>e.source===754)));}
   }
   const draws=await p.evaluate(()=>__superDraws);
   assert(draws.some(x=>x.startsWith("fx/lighter/")));assert(draws.some(x=>x.startsWith("caster/source-over/")));assert(draws.some(x=>x.startsWith("strip/source-over/")));
   const saw=id=>atlas.effects[id].frames.filter(x=>x!=null).some(index=>{const c=atlas.cells[index];return draws.includes("fx/lighter/"+c.sx+"/"+c.sy);});
   assert(saw(841));assert(draws.includes("yellow-glow"));
   if(h.length){assert(saw(guard?754:765));assert.equal(saw(48),!guard);assert.equal(draws.includes("blue-offset"),!guard);}
   assert(r.some(v=>v.superShines.some(x=>x.frame===791&&x.color==="#"+(11598072).toString(16))));assert(r.some(v=>v.superShines.some(x=>x.frame===806&&x.color==="#ffffff")));
   console.log(JSON.stringify({kind,grant:req.from,frames:h.map(c=>c.sourceFrame),hp:h.at(-1)?.hpAfter??1000,focus:focus.length,scale:focus.at(-1).cameraScale,voices:log,draws:draws.length}));
 }
 if(!guard&&!low){await cast(link?"link":"far");await ready();}
 await approach();
 if(low){await reachRukiaLowHp(p);await until(w=>idle(w)&&w.g.r.p2.hp===10,"actual ten HP");}
 if(guard){await p.keyboard.down("ArrowDown");await until(w=>w.g.r.p2.defenseActive,"true front guard");}
 await cast(guard?"guard":low?"low":"hit");if(guard&&process.env.BVN_RUKIA_SUPER_BREAK==="1")await cast("break");if(guard)await p.keyboard.up("ArrowDown");await ready();
}

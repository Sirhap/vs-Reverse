import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/original-stock-kenpachi.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async()=>{
  const m=await import("./original-stock-kenpachi.mjs"),out=[];
  for(const [group,start,end] of [["neutral-bisha",584,638],["upper-bisha",645,751]]){
   const g=await m.loadOriginalKenpachiBisha(group);if(!m.isOriginalKenpachiBisha(g,group)||m.isOriginalKenpachiAirJ(g))throw Error("source "+group);
   const c=new OffscreenCanvas(600,500).getContext("2d",{willReadFrequently:true}),hits={},blank=[],sounds=[],face=g.face("bisha");if(face.width!==170||face.height!==120)throw Error("cut-in face");
   for(let f=start;f<=end;f++){c.clearRect(0,0,600,500);if(!g.draw(c,f,300,330,1,Math.max(0,f-673)))throw Error("pose");const d=c.getImageData(0,0,600,500).data;let count=0;for(let i=3;i<d.length;i+=4)count+=Number(d[i]>0);if(!count)blank.push(f);
    const k=g.attackLabel(f),a=g.attackArea(f,300,330,1);if(a){const mir=g.attackArea(f,300,330,-1);if(!k||Math.abs(a.x+mir.x+a.width-600)>1e-6)throw Error("geometry");(hits[k]??=[]).push(f);}
    for(const cue of g.soundCues(f)){const q=g.sound(cue);if(!q||!q.getChannelData(0).some(x=>x!==0))throw Error("PCM");sounds.push([f,q.length,q.sampleRate]);}
   }
   g.dispose();out.push({group,hits,blank,sounds});
  }return out;
 });
 const seq=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);
 assert.deepEqual(r[0].hits,{bs1atm:seq(610,615),bsatm:seq(616,619)});assert.deepEqual(r[0].blank,[]);assert.deepEqual(r[0].sounds,[[608,12960,11025],[608,11466,11025]]);
 assert.deepEqual(r[1].hits,{sbs1atm:seq(673,718),sbsatm:seq(727,732)});assert.deepEqual(r[1].blank,[667,668,669]);assert.deepEqual(r[1].sounds,[[727,12096,11025],[727,14023,11025]]);
 for(const [group,paths] of [["neutral-bisha",["stock-kenpachi-neutral-bisha/actor.png","stock-kenpachi-neutral-bisha/face.png","stock-kenpachi-u/sound-232.wav"]],["upper-bisha",["stock-kenpachi-upper-bisha/manifest.json","stock-kenpachi-upper-bisha/actor.png","stock-kenpachi-neutral-bisha/face.png","stock-kenpachi-throw2/sound-278.wav"]]])for(const path of paths){const pat="**/"+path;let n=0;await p.route(pat,x=>{n++;return x.abort()});assert.equal(await p.evaluate(async g=>await(await import("./original-stock-kenpachi.mjs")).loadOriginalKenpachiBisha(g),group),null);assert(n);await p.unroute(pat);}
 console.log(JSON.stringify(r));
}finally{await b.close()}

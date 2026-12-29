import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-kenpachi.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async()=>{
  const m=await import("./original-stock-kenpachi.mjs"),out=[];
  for(const [n,start,end] of [[1,490,503],[2,512,572]]){
   const g=await m.loadOriginalKenpachiThrow(n),c=new OffscreenCanvas(360,560).getContext("2d",{willReadFrequently:true});if(!m.isOriginalKenpachiThrow(g,n)||m.isOriginalKenpachiThrow(g,3-n))throw Error("wrong actor");
   const ink=(f,t)=>{c.clearRect(0,0,360,560);if(!g.draw(c,f,180,350,1,t))throw Error("frame");const d=c.getImageData(0,0,360,560).data;let h=0,count=0;for(let i=0;i<d.length;i++){h=(Math.imul(h,31)+d[i])>>>0;if(i%4===3&&d[i])count++;}if(count<30)throw Error("empty "+f);return h;};
   const hits=[],sounds=[];for(let f=start;f<=end;f++){ink(f,Math.max(0,f-532));const a=g.attackArea(f,170,180,1);if(a){const mir=g.attackArea(f,170,180,-1);if(Math.abs(a.x+mir.x+a.width-340)>1e-7)throw Error("mirror");hits.push([f,g.attackLabel(f)]);}const s=g.sound(f);if(s)sounds.push([f,s.length]);}
   const childStop=n===2?ink(533,30)===ink(533,77)&&ink(533,30)!==ink(533,0):null;
   g.dispose();out.push({n,hits,sounds,childStop});
  }return out;
 });
 assert.deepEqual(r[0].hits,[[491,"sh1atm"],[492,"sh1atm"],[496,"sh12atm"],[497,"sh12atm"]]);assert.deepEqual(r[1].hits,[[513,"sh2atm"],[514,"sh2atm"],...[519,520,524,525].map(f=>[f,"sh22atm"]),...[535,536,537,538].map(f=>[f,"sh23atm"])]);
 assert.deepEqual(r[0].sounds,[[495,6912]]);assert.deepEqual(r[1].sounds,[[517,12096],[519,4130],[524,4130],[545,14023]]);assert(r[1].childStop);
 for(const [n,names] of [[1,["manifest.json","actor.png","sound-68.wav"]],[2,["manifest.json","actor.png","sound-183.wav","sound-71.wav","sound-278.wav"]]])for(const path of names){const pat="**/stock-kenpachi-throw"+n+"/"+path;let calls=0;await p.route(pat,x=>{calls++;return x.abort()});assert.equal(await p.evaluate(async n=>await (await import("./original-stock-kenpachi.mjs")).loadOriginalKenpachiThrow(n),n),null);assert(calls);await p.unroute(pat);}
 console.log(JSON.stringify(r));
}finally{await b.close()}

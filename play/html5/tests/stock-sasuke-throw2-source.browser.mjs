import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname)&&!root.search);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=async()=>{const q=await b.newPage({serviceWorkers:"block"});await q.goto(new URL("core/original-stock-sasuke-throw2.mjs",root).href);return q;};
 const p=await page();
 const result=await p.evaluate(async()=>{
  const {loadOriginalSasukeThrow2:load,isOriginalSasukeThrow2:is}=await import(location.href);
  const j=await(await import("./original-stock-sasuke-third-j.mjs")).loadOriginalSasukeThirdJ();
  const first=await(await import("./original-stock-sasuke-throw1.mjs")).loadOriginalSasukeThrow1(j);
  const up=await(await import("./original-stock-sasuke-up-j.mjs")).loadOriginalSasukeUpJ();
  const down=await(await import("./original-stock-sasuke-down-j.mjs")).loadOriginalSasukeDownJ(),s=await load(first,down,up);
  if(!is(s)||await load({},down,up)||await load(first,{},up)||await load(first,down,{}))throw Error("source identity");
  const cv=()=>{const c=new OffscreenCanvas(360,230),q=c.getContext("2d",{willReadFrequently:true});q.imageSmoothingEnabled=false;return q;};
  const a=cv(),r=cv(),t=cv(),get=x=>x.getImageData(0,0,360,230).data,reset=x=>x.clearRect(0,0,360,230);
  let paints=0,ink=0;const hits=[],sounds=[];
  for(const d of [-1,1])for(let f=507;f<534;f++){
   reset(a);reset(r);s.draw(a,f,180,130,d);
   const ref=f<512?487:f<514?277:f<516?279:f<518?281:f<520?283:f<533?285:298;
   if(ref===487)first.draw(r,487,180,130,d);else down.draw(r,ref,180+d,130+.25*65582/65536,d);
   const raw=get(a),other=get(r);if(!raw.some((x,i)=>i%4===3&&x>0)||!raw.every((x,i)=>x===other[i]))throw Error("frame offset "+f);
   paints++;
   if(f===516){reset(t);s.draw(t,f,180,130,d,{shadow:true});const rgb=get(t);
    for(let i=0;i<raw.length;i+=4)if(raw[i+3]===255){if(rgb[i]!==Math.min(255,raw[i]+110)||rgb[i+1]!==Math.max(0,raw[i+1]-50)||rgb[i+2]!==255||rgb[i+3]!==255)throw Error("wrong throw shadow");ink++;}}
   if(!s.area(f,180,130,d,"bdmn"))throw Error("missing body");
   for(const nm of ["sh2atm","sh22atm"])if(s.area(f,180,130,d,nm))hits.push([f,d,nm,s.area(f,180,130,d,nm)]);
   const cue=s.soundAt(f);if(cue)sounds.push([f,cue.length,cue===up.sound(f===512?115:118),cue.getChannelData(0).some(v=>v!==0)]);
  }
  for(const f of [506,534])if(s.draw(a,f,0,0,1)||s.area(f,0,0,1,"bdmn")||s.soundAt(f))throw Error("wrong source extent");
  s.dispose();if(is(s)||!down.sound(115))throw Error("ownership");
  const next=await load(first,down,up);j.dispose();if(is(next)||next.draw(a,507,0,0,1)||next.soundAt(512))throw Error("borrowed lifetime");next.dispose();first.dispose();down.dispose();up.dispose();
  return {paints,ink,hits,sounds};
 });
 assert.equal(result.paints,54);assert(result.ink>100);assert.deepEqual(result.sounds,Array(2).fill([[512,23040,true,true],[514,8261,true,true]]).flat());
 assert.deepEqual(result.hits.map(x=>x[0]),[508,509,515,516,517,508,509,515,516,517]);
 for(let i=0;i<5;i++){const [f,,name,l]=result.hits[i],[,,,r]=result.hits[i+5];
  assert.equal(name,f<=509?"sh2atm":"sh22atm");assert(Math.abs(l.x+r.x+r.width-360)<1e-9);
  assert(Math.abs(r.width-(f<=509?43951:98551)*1319/65536/20)<1e-9);}
 for(const path of ["stock-sasuke-throw2/manifest.json","stock-sasuke-throw1/capture.png","stock-sasuke-down-j/down-j.png","stock-sasuke-up-j/sound-115.wav"]){
  const q=await page();await q.route("**/"+path,r=>r.abort());assert.equal(await q.evaluate(async()=>{
   const j=await(await import("./original-stock-sasuke-third-j.mjs")).loadOriginalSasukeThirdJ(),first=await(await import("./original-stock-sasuke-throw1.mjs")).loadOriginalSasukeThrow1(j);
   return (await import(location.href)).loadOriginalSasukeThrow2(first,await(await import("./original-stock-sasuke-down-j.mjs")).loadOriginalSasukeDownJ(),await(await import("./original-stock-sasuke-up-j.mjs")).loadOriginalSasukeUpJ());
  }),null,path);await q.close();
 }
 console.log(JSON.stringify(result));
}finally{await b.close();}

import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--disable-gpu","--disable-dev-shm-usage"]});
try{const p=await b.newPage();await p.goto(new URL("index.html",url).href);const result=await p.evaluate(async()=>{
 const art=await import("./core/original-stock-ichigo-wanjie.mjs"),A=await import("./core/stock-ichigo-wanjie-first-j.mjs"),B=await import("./core/stock-ichigo-wanjie-second-j.mjs"),one=await art.loadOriginalIchigoWanjieFirstJ(),two=await art.loadOriginalIchigoWanjieSecondJ();
 if(!one||!two)throw Error("source load");const T={attack:true},c=new OffscreenCanvas(420,200).getContext("2d",{willReadFrequently:true}),stats=[],h=f=>f&&[f.x,f.y,f.width,f.height],bounds=[],cues=[],grants=[];
 let denies=true;
 for(const facing of [-1,1]){
  let j=A.enterIchigoWanjieFirstJ({id:"ichigo_wanjie",actorSymbol:1168,x:210,y:160,facing,vecX:0,vecY:0,pose:"idle",frame:1},T,{alive:true,grounded:true});
  for(let i=145;i<151;i++){denies&&=B.enterIchigoWanjieSecondJ(one,two,j,T)===null;j=A.stepIchigoWanjieFirstJ(j,{animation:true});}
  denies&&=B.enterIchigoWanjieSecondJ(one,two,{...j},T)===null&&B.enterIchigoWanjieSecondJ(one,{...two},j,T)===null&&B.enterIchigoWanjieSecondJ(one,two,j,{attack:true,up:true})===null&&B.enterIchigoWanjieSecondJ(one,two,j,T,{enabled:false})===null;
  let s=B.enterIchigoWanjieSecondJ(one,two,j,T),wall=0;const rows={};
  while(s.pose!=="idle"&&wall++<42){
   if(B.stepIchigoWanjieSecondJ(two,s,{worldRan:false,animation:true})!==s)throw Error("paused clock");
   if(wall%2===1){
    c.clearRect(0,0,420,200);if(!two.draw(c,s.frame,s.x,s.y,s.facing,0))throw Error("missing original");const rgb=c.getImageData(0,0,420,200).data;let ink=0;for(let i=3;i<rgb.length;i+=4)if(rgb[i])ink++;stats.push(ink);
    if(facing===1){rows[s.frame]=[s.x,s.vecX,s.dampingX,s.actionState];const rect=two.attackArea(s.frame,0,0,facing),v=B.readIchigoWanjieSecondJHitVO(two,s);if(rect)bounds.push([s.frame,h(rect),v?.hurtTime,v?.power]);if(s.grants)grants.push([s.frame,s.grants]);}
   }
   if(s.soundFrame)cues.push([s.soundFrame,two.sound(s.soundFrame).length,two.sound(s.soundFrame).sampleRate]);
   s=B.stepIchigoWanjieSecondJ(two,s,{animation:wall%2===0});
  }
  if(facing===1){if(Math.abs(rows[163][1]-3.6)>1e-9||Math.abs(rows[168][2]-.36)>1e-9||rows[177][3]!==40)throw Error("authored velocity/grants");}
 }
 const no=!(await B.enterIchigoWanjieSecondJ(one,two,null,T));one.dispose();two.dispose();return {count:stats.length,min:Math.min(...stats),bounds,cues,grants:grants.map(([f])=>f),no,denies};
 });assert(result.no&&result.denies);assert.equal(result.count,36);assert(result.min>0);assert.deepEqual(result.bounds.map(([f,,t,p])=>[f,t,p]),[[166,400,30],[167,400,30],[168,400,30],[169,400,30]]);assert.notDeepEqual(result.bounds[0][1],result.bounds[2][1]);assert.deepEqual(result.cues,[[166,8064,44100],[166,8064,44100]]);assert.deepEqual(result.grants,[170,171,172,173,174,175,176]);
 let bad=0;for(const path of ["stock-ichigo-wanjie-j2/actor.png","stock-ichigo-wanjie-j2/manifest.json","stock-ichigo-wanjie-j1/sound-703.wav"])for(const corrupt of [false,true]){
  const pat="**/"+path;await p.route(pat,async r=>{if(!corrupt)return r.abort();const res=await r.fetch(),buf=Buffer.from(await res.body());buf[Math.floor(buf.length/2)]^=1;await r.fulfill({response:res,body:buf});});
  assert(await p.evaluate(async()=>!(await(await import("./core/original-stock-ichigo-wanjie.mjs")).loadOriginalIchigoWanjieSecondJ())));await p.unroute(pat);bad++;
 }console.log(JSON.stringify({...result,bad}));
}finally{await b.close();}

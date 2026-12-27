import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),root=new URL("core/",url).href;
assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage();await p.goto(new URL("core/",url).href);
 const result=await p.evaluate(async root=>{
  const api=await import(root+"stock-renji-bisha-media.mjs"),pack=await api.loadRenjiBishaMedia();
  if(!pack)return null;
  const view=api.createRenjiBishaPlayback(pack),state=await import(root+"stock-renji-ground-bisha.mjs"),actor={id:"renji",actorSymbol:696,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",frame:1,vecX:0,vecY:0,x:600,y:570,facing:-1,qi:300};
  let s=state.enterRenjiGroundBisha(pack.action,actor,{super:true}),b={x:400,y:570,frame:1,hp:1000},wall={p1:b,p2:{...actor,...s,active:"renji-ground-bisha",renjiBisha:s},tick:2,outerTick:2,contacts:[]};
  for(let i=0;i<2;i++)s=state.stepRenjiGroundBisha(pack.action,s,{animation:true});
  wall={...wall,p2:{...wall.p2,...s,renjiBisha:s}};
  view.advance(true,wall.p2,b,{zoom:1});const ctx=new OffscreenCanvas(800,600).getContext("2d");
  if(!view.drawBack(ctx))return null;view.drawFlash(ctx);
  let index=0;while(wall.p2.renjiBisha.casterOnly){wall=api.stepRenjiCasterOnly(pack,wall,{animation:++index%2===0});if(wall.tick!==2||wall.p1!==b)throw Error("caster-only advanced another actor");view.advance(index%2===0,wall.p2,b,{zoom:1});}
  const res={index,frame:wall.p2.frame,view:view.read(),visible:!view.hidden(),slot:wall.p2.facing};
  view.dispose();pack.dispose();return res;
 },root);
 assert.deepEqual(result,{index:68,frame:511,view:{face:null,slot:null,flash:null,starts:[8,481]},visible:true,slot:-1});
 const cases=["stock-renji-super-bisha/manifest.json","stock-renji-super-bisha/actor.png","stock-renji-super-bisha/sound-445.wav","stock-renji-super-bisha/sound-498.wav","stock-renji-bisha-faces/bsface3.png","stock-rukia-super-bisha-audio/super.wav","stock-renji-upper-bisha/manifest.json","stock-renji-upper-bisha/actor.png","stock-renji-bisha-faces/bsface2.png","stock-renji-ground-bisha/manifest.json","stock-renji-ground-bisha/actor.png","stock-renji-ground-bisha/sound-331.wav","stock-renji-bisha-faces/bsface1.png","stock-bisha-cut-in/strip.png","kon-effects/flash.png","kon-audio/kon-bisha.wav"];
 for(const path of cases){const b=await browser.newPage();await b.route("**/assets/"+path,r=>r.fulfill({status:404,body:"missing"}));await b.goto(new URL("core/",url).href);assert.equal(await b.evaluate(async root=>!!await (await import(root+"stock-renji-bisha-media.mjs")).loadRenjiBishaMedia(),root),false,path);await b.close();}
 console.log(JSON.stringify({result,missing:cases.length}));
}finally{await browser.close();}

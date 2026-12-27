import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 for(const mode of ["normal","missing","tampered"]){
  const p=await b.newPage({serviceWorkers:"block"});
  if(mode!=="normal")await p.route("**/assets/naruto-down-bisha/contact.json",async r=>{if(mode==="missing")return r.abort();const q=await r.fetch();await r.fulfill({response:q,body:(await q.text()).replace("-54859","-54858")});});
  await p.goto(new URL("core/original-naruto-down-bisha-contact.mjs",base).href);
  const r=await p.evaluate(async()=>{
   const {loadOriginalNarutoDownBishaContact,isOriginalNarutoDownBishaContact}=await import("./original-naruto-down-bisha-contact.mjs"),pack=await loadOriginalNarutoDownBishaContact();if(!pack)return null;
   // Pixel landmarks from #8's original 1319×810-twip rectangle; all five placements have a=d=0.
   const landmarks=[[-75.600,-53.226,156.786,55.244],[-45.400,-81.165,91.445,71.926],[-23.400,-37.900,53.013,59.982],[26.850,-19.563,202.830,195.663],[26.850,-19.563,202.830,195.663]];
   const spec=[[737,922,925,"cbs1",10,1],[737,938,942,"cbs2",10,6],[737,963,988,"cbs3",30,4],[581,1,31,"cbs4",50,4],[581,32,35,"cbs",100,5]];
   const probes=[];for(const [i,[sym,lo,hi,id,power,type]] of spec.entries()){
    const [x,y,w,h]=landmarks[i],ref=pack.hit(sym,lo);if(!ref||ref.vo.id!==id||ref.vo.power!==power||ref.vo.hitType!==type||ref.vo.isBreakDef!==(i===2))throw Error("original action");
    const v=ref.rect;if(![v.x-x,v.y-y,v.width-w,v.height-h].every(n=>Math.abs(n)<.001))throw Error("registration");
    for(let n=lo;n<=hi;n++)if(pack.hit(sym,n)!==ref)throw Error("original interval");
    for(const facing of [1,-1]){
     const a={x:400,y:250,facing},left=400+(facing===1?x:-x-w),right=left+w,top=250+y,bottom=top+h;
     for(const px of [left+.5,right-.5])for(const py of [top+.5,bottom-.5]){
      if(!pack.contact(sym,hi,a,{left:px,top:py,right:px+.2,bottom:py+.2}))throw Error("missed original corner");probes.push(true);
     }
     if(pack.contact(sym,lo,a,{left:right+.5,top:top+10,right:right+5,bottom:bottom-10}))throw Error("false edge");
    }
   }
   const spans=[737,581].map(id=>Array.from({length:id===737?168:40},(_,i)=>pack.hit(id,id===737?841+i:1+i)).filter(Boolean).length);
   const rect=pack.body(841);if(!rect||!pack.body(842)||Array.from({length:166},(_,i)=>843+i).some(n=>pack.body(n)))throw Error("exact original caster body window");
   const ownership=isOriginalNarutoDownBishaContact(pack)&&!isOriginalNarutoDownBishaContact({...pack});
   pack.dispose();return {spans,probes:probes.length,qi:pack.qi,removes:pack.autoRemove,ownership,disposed:!pack.hit(581,1)};
  });
  if(mode==="normal")assert.deepEqual(r,{spans:[35,35],probes:40,qi:300,removes:39,ownership:true,disposed:true});else assert.equal(r,null);
  console.log(mode,r);await p.close();
 }
}finally{await b.close();}

import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const get=async()=>{const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-up-bisha.mjs",root).href);return page;};
 const page=await get(),result=await page.evaluate(async()=>{
  const {loadOriginalSasukeUpBisha:load,isOriginalSasukeUpBisha:is}=await import(location.href),{enterSasukeUpBisha:enter,stepSasukeUpBisha:step,sampleSasukeUpBisha:hit}=await import("./core/stock-sasuke-up-bisha.mjs".replace("./core",".")),p=await load();if(!is(p))throw Error("source");
  const m=await(await fetch("../assets/stock-sasuke-up-bisha/manifest.json")).json(),img=await createImageBitmap(await(await fetch("../assets/stock-sasuke-up-bisha/actor.png")).blob()),mk=()=>new OffscreenCanvas(420,300).getContext("2d",{willReadFrequently:true}),a=mk(),ref=mk();
  let paints=0;const out=[];
  for(const dir of [-1,1]){
   a.imageSmoothingEnabled=ref.imageSmoothingEnabled=false;
   for(let f=611;f<=650;f++){
    const c=m.cells[m.frames[f-611]];a.clearRect(0,0,420,300);ref.clearRect(0,0,420,300);
    p.draw(a,f,210,180,dir);ref.save();ref.translate(210,180);ref.scale(dir,1);ref.translate(c.x-c.width,c.y);ref.scale(-1,1);ref.drawImage(img,...c.crop,-c.width,0,c.width,c.height);ref.restore();
    const actual=a.getImageData(0,0,420,300).data,expected=ref.getImageData(0,0,420,300).data;if(!actual.some((v,i)=>i%4===3&&v)||!actual.every((v,i)=>v===expected[i]))throw Error("reflected actor "+f);paints++;
   }
   const actor={id:"sasuke",alive:true,grounded:true,active:"move",actionState:0,pose:"idle",qi:100,x:210,y:180,facing:dir};let s=enter(p,actor,{super:true,up:true});if(!s||s.qi!==0||enter(p,{...actor,qi:99},{super:true,up:true})||enter(p,actor,{super:true}))throw Error("grant");
   const frozen=[],hits=[],body=[],cues=[];
   for(let i=0;i<90&&s.pose!=="idle";i++){
    if(s.casterOnly)frozen.push(s.frame);
    const ar=p.area(s.frame,s.x,s.y,s.facing,"bdmn");if(ar)body.push(s.frame);
    const r=p.area(s.frame,s.x,s.y,s.facing,"sbs2atm")??p.area(s.frame,s.x,s.y,s.facing,"sbsatm");
    if(r){const v=hit(p,s,r),pts=[[0,0],[1319,0],[0,810],[1319,810]].map(([u,v])=>[210+dir*(1319+(690*u-217179*v)/65536)/20,180+(-454+(-1505+(132538*u+1135*v)/65536)*65582/65536)/20]);
     if(Math.abs(r.width-(Math.max(...pts.map(x=>x[0]))-Math.min(...pts.map(x=>x[0]))))>1e-8||Math.abs(r.x-Math.min(...pts.map(x=>x[0])))>1e-8||Math.abs(r.y-Math.min(...pts.map(x=>x[1])))>1e-8||hit(p,s,{x:r.x+999,y:r.y,width:1,height:1}))throw Error("actual corners "+s.frame);
     hits.push([s.frame,v.hitVO.id,v.hitVO.isBreakDef,v.hitVO.power,v.hitVO.hity]);}
    if(s.cues.length)cues.push([s.frame,...s.cues]);
    if(step(p,s,{worldRan:false,paused:true})!==s)throw Error("pause");
    s=step(p,s,{animation:true,worldRan:!s.casterOnly});
   }
   out.push({frozen,hits,body,cues,end:s.frame});
  }
  const pcm=[625,626].map(f=>{const q=p.soundAt(f);return [q.length,q.sampleRate,q.numberOfChannels,q.getChannelData(0).some(x=>x!==0)];});p.dispose();if(is(p)||p.draw(a,611,210,180,1))throw Error("disposed");img.close();return {paints,out,pcm};
 });
 assert.equal(result.paints,80);assert.deepEqual(result.pcm,[[8261,22050,2,true],[13759,11025,1,true]]);
 for(const o of result.out){assert.equal(o.end,1);assert.equal(o.frozen.length,12);assert.deepEqual(o.cues,[[613,8],[625,118],[626,312]]);assert.equal(o.hits.length,16);assert(o.hits.every(([f,id,br,pow,y])=>id===(f<=628?"sbs2":"sbs")&&br===(f<=628)&&pow===250&&y===-10));assert.equal(o.body.length,17);}
 for(const path of ["manifest.json","actor.png","sound-312.wav","../stock-sasuke-third-j/sound-118.wav"]){const q=await get();await q.route(new URL("assets/stock-sasuke-up-bisha/"+path,root).href,r=>r.abort());assert.equal(await q.evaluate(async()=>(await import(location.href)).loadOriginalSasukeUpBisha()),null,path);await q.close();}
 console.log(JSON.stringify(result));
}finally{await b.close();}

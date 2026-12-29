import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert.equal(url.hostname,"127.0.0.1");
const br=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const page=await br.newPage();await page.goto(new URL("core/stock-sasuke-zy-super-bisha.mjs",url).href);
 const r=await page.evaluate(async()=>{
  const l=await import("./original-stock-sasuke-zy.mjs"),p=await l.loadOriginalSasukeZySuperBisha(),entry={zySuperBisha:p};
  const {enterSasukeZySuperBisha:enter,stepSasukeZySuperBisha:step,spawnSasukeZyKirin:spawn,stepSasukeZyKirin:advance,sampleSasukeZyKirin:sample,ownsSasukeZyKirin:owns}=await import(location.href),rows=[];
  for(const facing of [-1,1]){
   const a={id:"sasuke_zy",actorSymbol:966,slot:"p2",alive:true,grounded:true,pose:"idle",actionState:0,active:"move",x:500,y:570,qi:300,facing,vecX:0,vecY:0},b={id:"ichigo",slot:"p1",alive:true,grounded:true,x:250,y:570,frame:1,cachedBodyFrame:1,hitGap:0},i={super:true,down:true,up:true,jump:true};
   let s=enter(entry,a,i),child=null,frames=[],events=[],cues=[],cut=0,markers=[];
   if(s.qi!==0||enter(entry,{...a,qi:299.99},i)||enter(entry,{...a,actorSymbol:548},i)||enter(entry,{...a,grounded:false},i)||enter({zySuperBisha:{...p}},a,i))throw Error("source admission");
   while(s.pose!=="idle"||child){
    if(s.pose!=="idle"){
     if(step(p,s,{animation:true,paused:true})!==s)throw Error("paused");
     s=step(p,s,{animation:true,worldRan:!s.casterOnly});if(s.casterOnly)cut++;
     if(s.bishaEvent||s.spawn||s.shine||s.cues.length)events.push([s.frame,s.bishaEvent,s.spawn,s.shine,[...s.cues]]);
    }
    if(s.spawn){child=spawn(p,s,{...a,...s},b,729);if(!child||spawn(p,s,{...a,...s},b,729))throw Error("spawn twice");frames.push(child.frame);continue;}
    if(child){if(advance(p,child,{worldRan:false,animation:true})!==child)throw Error("frozen");child=advance(p,child,{animation:true});if(!child)break;frames.push(child.frame);if(child.cue)cues.push(child.frame);
     const m=p.bulletArea(child.frame,child.x,child.y,facing);if(m){const h=sample(p,child,b,m,{animation:true});if(!h||sample(p,{...child},b,m,{animation:true})||sample(p,child,b,{...m,x:m.x+m.width},{animation:true}))throw Error("marker admission");markers.push([child.frame,h.hitVO.id,h.hitVO.power,h.hitVO.hitType,h.ownerQiGain,child.x,child.y,h.hitVO.isBreakDef]);}
    }
   }rows.push({facing,frames,events,cues,cut,markers});
  }return rows;
 });
 for(const x of r){assert.equal(x.cut,31);assert.deepEqual(x.frames,Array.from({length:35},(_,i)=>i+1));assert.deepEqual(x.cues,[10]);assert.deepEqual(x.events.flatMap(v=>v[4]),[4,701,711]);assert(x.events.some(e=>e[0]===729&&e[2]));assert.deepEqual(x.markers,[...Array.from({length:3},(_,i)=>[10+i,"cbs1",200,9,26,250,573.25,true]),...Array.from({length:3},(_,i)=>[20+i,"cbs",300,5,39,250,573.25,true])]);}
 console.log(JSON.stringify(r));
}finally{await br.close();}

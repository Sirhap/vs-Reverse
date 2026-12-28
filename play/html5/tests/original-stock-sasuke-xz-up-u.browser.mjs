import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),U=await import("./stock-sasuke-xz-up-u.mjs"),p=await S.loadOriginalSasukeXzUpU();
  if(!S.isOriginalSasukeXzUpU(p)||S.isOriginalSasukeXzUpU({...p}))throw Error("unsigned #602");
  const cv=new OffscreenCanvas(800,650),ctx=cv.getContext("2d"),draw=ctx.drawImage.bind(ctx);let count=0;ctx.drawImage=function(...args){count++;return draw(...args);};
  const paint=[];for(let f=700;f<=732;f++){count=0;ctx.clearRect(0,0,800,650);if(!p.draw(ctx,f,400,450,1))throw Error("actor source");paint.push([f,count,ctx.getImageData(0,0,800,650).data.some((v,i)=>i%4===3&&v>0)]);}
  const child=[];for(let f=1;f<=23;f++){count=0;ctx.clearRect(0,0,800,650);if(!p.drawDetached(ctx,f,400,450,1))throw Error("child source");child.push([f,count]);}
  const pcm=[];for(const f of [702,707]){const v=p.sound(f),o=new OfflineAudioContext(1,v.length,v.sampleRate),n=o.createBufferSource();n.buffer=v;n.connect(o.destination);n.start();const r=await o.startRendering();pcm.push([f,r.sampleRate,r.length,r.getChannelData(0).some(n=>n!==0)]);}
  const actor={id:"sasuke_xz",actorSymbol:602,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,x:400,y:570,vecX:0},target={id:"ichigo",alive:true,canBeHit:true,isAllowBeHit:true,hitGap:0};
  function run(facing){
   let a=U.enterSasukeXzUpU(p,{...actor,facing},{up:true,skill:true}),shot=null,rows=[],hits=[];
   for(let t=0;t<34;t++){
    if(a.phase==="idle")break;
    if(shot){shot=U.stepSasukeXzUpUChild(p,shot,{animation:true});
     if(shot){const key=shot.frame<10?"zh31atm":"zh3atm",r=p.detachedAttackArea(shot.frame,shot.x,shot.y,shot.facing,key);
      if(r){const body={x:r.x+r.width-.125,y:r.y+r.height-.125,width:1,height:1},h=U.sampleSasukeXzUpUChild(p,shot,target,body,{animation:true}),miss=U.sampleSasukeXzUpUChild(p,shot,target,{...body,x:r.x+r.width+.001},{animation:true});if(miss)throw Error("phantom hit");hits.push([shot.frame,h.hitVO.id,h.hitVO.power,h.rect]);}}
    }
    if(a.spawn)shot=U.spawnSasukeXzUpUChild(p,a,t);
    rows.push({frame:a.frame,qi:a.qiDelta,grants:a.grants,shot:shot?{...shot}:null});a=U.stepSasukeXzUpU(p,a,{animation:true,x:actor.x+t});
   }
   return {rows,hits,end:a.frame};
  }
  const left=run(-1),right=run(1);return {paint,child,pcm,left,right};
 });
 assert.equal(result.paint.length,33);assert(result.paint.every(x=>x[1]===1&&x[2]));assert.deepEqual(result.child.map(x=>x[1]),[...Array(21).fill(1),0,0]);assert.deepEqual(result.pcm,[[702,11025,14288,true],[707,11025,16632,true]]);
 for(const r of [result.left,result.right]){assert.deepEqual(r.hits.map(x=>x.slice(0,3)),[...Array.from({length:7},(_,i)=>[i+3,"zh31",30]),...Array.from({length:3},(_,i)=>[i+10,"zh3",60])]);assert(r.hits.every(x=>Math.abs(x[3].width-.125)<1e-9));assert.equal(r.rows.reduce((sum,x)=>sum+x.qi,0),5);assert.equal(r.rows[0].frame,701);assert.equal(r.end,1);
 const born=r.rows.find(x=>x.frame===707).shot,last=r.rows.filter(x=>x.shot).at(-1).shot;assert.equal(born.frame,2);assert.equal(last.frame,23);assert.equal(last.x,born.x);assert.equal(last.y,born.y);assert(!born.isApplyG);assert.deepEqual(r.rows.find(x=>x.frame===719).grants,["砍技2","上必杀1"]);assert.deepEqual(r.rows.find(x=>x.frame===724).grants,[]);}
 for(const missing of ["stock-sasuke-xz-up-u/actor.png","stock-sasuke-xz-up-u/sound-290.wav"]){const c=await b.newContext({serviceWorkers:"block"}),p=await c.newPage();let blocked=0;await c.route("**/assets/"+missing,r=>{blocked++;return r.abort();});await p.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-xz.mjs")).loadOriginalSasukeXzUpU()))&&blocked>0);await c.close();}
 console.log(JSON.stringify({draw:result.paint.length,child:result.child,pcm:result.pcm,left:result.left.hits,right:result.right.hits,missing:2}));
}finally{await b.close();}

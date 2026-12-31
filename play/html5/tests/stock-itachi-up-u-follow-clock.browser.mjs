// #566 original W+U follow-up clock and native fall.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright'),url=new URL(process.env.BVN_PREVIEW_URL);
assert(['localhost','127.0.0.1'].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:'block'});await page.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());await page.goto(new URL('core/original-stock-itachi.mjs',url).href);
 const r=await page.evaluate(async()=>{
  const M=await import('./original-stock-itachi.mjs'),U=await import('./stock-itachi-up-u.mjs'),J=await import('./jump-preview-state.mjs');
  const [p,f]=await Promise.all([M.loadOriginalItachiUpUFollow(),M.loadOriginalItachiUpU()]),input={up:true,skill:true},out=[];
  for(const d of [-1,1])for(const parity of [0,1]){
   const a={id:'itachi',actorSymbol:566,active:'move',pose:'idle',frame:1,actionState:0,alive:true,grounded:true,x:500,y:570,facing:d,vecX:0,vecY:0};
   let first=U.enterItachiUpU(f,a,input),s=null;
   for(let i=300;i<=319;i++){
    const entered=U.enterItachiUpUFollow(p,f,first,input);
    if(!!entered!==(i>=310&&i<319))throw Error("grant "+i);
    if(i===310){
     s=entered;
     if(U.enterItachiUpUFollow(p,f,{...first},input)||U.enterItachiUpUFollow({...p},f,first,input)||
        U.enterItachiUpUFollow(p,f,first,{skill:true})||U.enterItachiUpUFollow(p,f,first,input,{enabled:false}))throw Error("grant forgery");
    }
    first=U.stepItachiUpU(f,first,{animation:true});
   }
   if(s.frame!==330||s.vecX!==5*d||s.vecY!==-13||U.stepItachiUpUFollow(p,s,{worldRan:false})!==s||U.stepItachiUpUFollow(p,{...s},{}))throw Error("entry");
   let tick=0,peak=570;const cues=[],active=[],landing=[];
   while(!s.move&&tick<50){
    const animation=(++tick%2)===parity;
    s=U.stepItachiUpUFollow(p,s,{tick,animation});peak=Math.min(peak,s.y);
    if(s.soundFrame)cues.push(s.soundFrame);
    const mark=p.attackArea(s.frame,s.x,s.y,d);
    if(animation&&mark){
     const touch=dx=>U.sampleItachiUpUFollow(p,s,s.x,s.y,{...mark,x:mark.x+mark.width+dx});
     const h=touch(-.001);if(touch(0)||touch(.001)||!h||U.sampleItachiUpUFollow(p,{...s},s.x,s.y,mark))throw Error("edge");
     active.push([s.frame,h.hitVO.id,h.hitVO.power,h.hitVO.hitType,h.hitVO.hurtType,h.hitVO.hitx,h.hitVO.hity]);
    }
   }
   let move=s.move;
   for(let i=1;i<=35&&move.actor.pose!=="idle";i++){
    move=J.stepJumpPreview(move,{}, {world:tick+i,animation:(tick+i)%2===parity});
    if(!landing.includes(move.actor.frame))landing.push(move.actor.frame);
   }
   out.push({d,parity,tick,peak,x:s.x,y:s.y,frame:s.frame,cues,active,landing});
  }
  p.dispose();f.dispose();return out;
 });
 console.log(JSON.stringify(r));
 for(const s of r){
  assert.equal(s.tick,s.parity?45:46);assert.equal(s.frame,56);assert.equal(s.y,s.parity?539.25:545.25);
  assert(Math.abs(s.x-(500+22.1*s.d))<1e-6);assert.equal(s.peak,482.25);
  assert.deepEqual(s.cues,[331,337]);assert.deepEqual(s.active,[339,340,341,342].map(f=>[f,'zh32',60,7,1,10,10]));
  // At y545.25 landing and nextFrame share a callback. The first paint is F62.
  assert.deepEqual(s.landing,s.parity?[56,61,62,63,64,65,1]:[56,62,63,64,65,1]);
 }
}finally{await browser.close();}

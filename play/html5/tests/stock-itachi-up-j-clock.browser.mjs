// #566 original standing W+J grant and counter.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright'),url=new URL(process.env.BVN_PREVIEW_URL);
assert(['localhost','127.0.0.1'].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:'block'});await page.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());await page.goto(new URL('core/original-stock-itachi.mjs',url).href);
 const r=await page.evaluate(async()=>{
  const M=await import('./original-stock-itachi.mjs'),U=await import('./stock-itachi-up-j.mjs'),J=await import('./stock-first-j.mjs');
  const p=await M.loadOriginalItachiUpJ(),input={up:true,attack:true},out=[],hit=J.readStockFirstJHitVO('ichigo');
  for(const d of [-1,1]){
   const actor={id:'itachi',actorSymbol:566,active:'move',pose:'idle',frame:1,actionState:0,alive:true,grounded:true,x:500,y:570,facing:d,vecX:0,vecY:0};
   let s=U.enterItachiUpJ(p,actor,input),grant=[],cue=[],gain=0,first,last;
   if(!s||U.enterItachiUpJ({...p},actor,input)||U.enterItachiUpJ(p,{...actor,inAir:true},input)||U.enterItachiUpJ(p,actor,{attack:true})||U.stepItachiUpJ(p,{...s}))throw Error('entry');
   for(let f=412;f<440;f++){
    if(s.actionState!==(f<414?11:f<437?16:40)||f!==s.frame||U.stepItachiUpJ(p,s,{worldRan:false,animation:true})!==s)throw Error('clock');
    const a={...actor,...s,itachiUpJ:s,active:'itachi-up-j'},t=U.triggerItachiCounter(p,a,hit);
    if(U.triggerItachiCounter(p,a,{...hit})||U.triggerItachiCounter(p,{...a,itachiUpJ:{...s}},hit))throw Error('grant');
    if(t){grant.push(f);first??=t;last=t;}
    gain+=s.qiDelta;if(s.soundFrame)cue.push(s.soundFrame);
    s=U.stepItachiUpJ(p,s,{animation:true});
   }
   if(s.frame!==1||s.actionState!==0||gain!==10||cue.join()!=='414'||grant.length!==23||grant[0]!==414||grant.at(-1)!==436)throw Error('end');
   for(const [start,triggerFrame] of [[first,414],[last,436]]){
    let t=start;
    const hits=[],sounds=[];
    for(let f=451;f<=472;f++){
     if(t.frame!==f||t.facing!==d||t.counterGrant||t.slowCue!==(f===451)||t.x!==(f<457?500:500+d*57)||t.y!==(f<457?570:551))throw Error('phase '+f);
     if(t.soundFrame)sounds.push(t.soundFrame);
     const area=p.attackArea(f,t.x,t.y,d);
     if(area){
      const sample=gap=>U.sampleItachiCounter(p,t,t.x,t.y,{...area,x:area.x+area.width+gap});
      if(sample(0)||sample(.001)||!sample(-.001))throw Error('edge');
      hits.push([f,sample(-.001).hitVO]);
     }
     const hold=U.stepItachiUpJ(p,t,{target:{x:0,y:0}});
     if(hold.soundFrame||hold.slowCue||hold.x!==t.x||hold.y!==t.y)throw Error('repeat');
     t=U.stepItachiUpJ(p,hold,{animation:true,target:{x:500+d*(f-399),y:551}});
    }
    if(t.frame!==1||t.actionState!==0||U.isItachiUpJClock(p,t))throw Error('idle');
    out.push({d,hits,sounds,triggerFrame,grant:[grant[0],grant.at(-1)]});
   }
  }
  p.dispose();return out;
 });
 console.log(JSON.stringify(r));assert.equal(r.length,4);
 for(const row of r){
  assert.deepEqual(row.sounds,row.triggerFrame===414?[414,452,453,465]:[452,453,465]);
  assert.deepEqual(row.hits,[462,463,464].map(f=>[f,{id:'kj2',power:120,hitType:6,hitx:0,hity:10,hurtTime:0,hurtType:1,isBreakDef:true}]));
 }
}finally{await browser.close();}

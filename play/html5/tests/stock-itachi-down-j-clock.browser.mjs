// Signed S+J root and detached checker/attack clocks, without a fabricated battle.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:'block'}),url=new URL(process.env.BVN_PREVIEW_URL);assert(['localhost','127.0.0.1'].includes(url.hostname));
 await p.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());await p.goto(new URL('core/original-stock-itachi.mjs',url).href);
 const r=await p.evaluate(async()=>{
  const M=await import('./original-stock-itachi.mjs'),J=await import('./stock-itachi-first-j.mjs'),C=await import('./stock-itachi-down-j.mjs');
  const [pack,first,chain]=await Promise.all([M.loadOriginalItachiDownJ(),M.loadOriginalItachiFirstJ(),M.loadOriginalItachiChain()]);
  if(!M.isOriginalItachiDownJ(pack)||!M.isOriginalItachiFirstJ(first)||!M.isOriginalItachiChain(chain))throw Error('signed source');
  const input={down:true,attack:true},opts={firstPack:first,chainPack:chain},stage={left:0,right:1000,playerBottom:570,bottom:600,floors:[]},out=[];
  for(const d of [1,-1]){
   const a={id:'itachi',actorSymbol:566,active:'move',pose:'idle',frame:1,actionState:0,alive:true,grounded:true,x:300,y:570,facing:d,vecX:0,vecY:0};
   let s=C.enterItachiDownJ(pack,a,input,opts),child=null,gain=0,cues=[],root=[],clone=[],born=null,launched=null,hit=null,edge=false;
   if(!s||C.enterItachiDownJ(pack,{...a,pose:'walk',frame:13,vecX:10*d},input,opts)||C.enterItachiDownJ(pack,a,{attack:true},opts)||C.enterItachiDownJ(pack,{...a,grounded:false},input,opts)||C.enterItachiDownJ({...pack},a,input,opts)||C.stepItachiDownJ(pack,s,{worldRan:false})!==s)throw Error('root admission');
   const links=[];let j=J.enterItachiFirstJ(a,{attack:true},{alive:true,grounded:true});
   for(const [grant,k] of [[144,'k1'],[161,'k2'],[185,'k3']]){
    while(j.frame<grant-1)j=J.stepItachiFirstJ(j,{animation:true,chainPack:chain});
    const early={...a,...j,active:'candidate-j',candidateJ:j};if(C.enterItachiDownJ(pack,early,input,opts))throw Error('premature grant');
    j=J.stepItachiFirstJ(j,{animation:true,chainPack:chain});const linked={...a,...j,active:'candidate-j',candidateJ:j};
    const n=C.enterItachiDownJ(pack,linked,input,opts);if(n?.from!==k||C.enterItachiDownJ(pack,{...linked,candidateJ:{...j}},input,opts))throw Error('signed grant');links.push([grant,n.from,n.frame]);
    j=J.stepItachiFirstJ(j,{input:{attack:true},chainPack:chain});
   }
   for(let tick=1;tick<140;tick++){
    const c={tick,stage,animation:tick%2===0};
    if(s.pose==='attack'){
     s=C.stepItachiDownJ(pack,s,c);gain+=s.qiDelta;if(s.soundFrame)cues.push(s.soundFrame);
     if(s.spawn){born=C.spawnItachiClone(pack,s,tick);if(!born||C.spawnItachiClone(pack,{...s},tick))throw Error('spawn ownership');child=born;}
     if(c.animation)root.push([s.frame,s.actionState]);
    }
    if(child){
     const before=child;child=C.stepItachiClone(pack,child,null,c);if(child){if(child.frame===3&&before.frame===2)launched=[child.frame,child.vecX,child.y];if(c.animation)clone.push(child.frame);}
    }
   }
   if(!born||child||C.stepItachiClone(pack,{...born},null,{stage})||C.stepItachiClone(pack,born,null,{worldRan:false})!==born)throw Error('child ownership/empty retire');
   // Component-only target geometry at exact checker boundary; transition consumes no HP and does not check invulnerability.
   let q=born;for(let i=0;i<4&&q.frame<3;i++)q=C.stepItachiClone(pack,q,null,{stage,animation:true});
   const advanced=C.stepItachiClone(pack,q,null,{stage,animation:false}),check=pack.cloneArea(q.frame,advanced.x,advanced.y,d,'zh30atm');
   const body=dx=>({x:check.x+check.width+dx,y:check.y,width:1,height:check.height});
   if(C.stepItachiClone(pack,q,body(0),{stage,animation:false}).frame!==3||C.stepItachiClone(pack,q,body(.001),{stage,animation:false}).frame!==3)throw Error('checker touching');
   const tr=C.stepItachiClone(pack,q,body(-.001),{stage,animation:false});if(tr.frame!==52||tr.triggerFrame!==3||tr.cachedHitFrame!==null)throw Error('checker transition');
   const v={id:'ichigo',alive:true,canBeHit:true,isAllowBeHit:true,hitGap:0},box=pack.cloneArea(52,tr.x,tr.y,d,'kj1atm');
   if(C.sampleItachiClone(pack,tr,v,box,{animation:true}))throw Error('uncached hit');
   const warmed=C.stepItachiClone(pack,tr,null,{stage,animation:true}),attack=pack.cloneArea(warmed.frame,warmed.x,warmed.y,d,'kj1atm');
   const h=C.sampleItachiClone(pack,warmed,v,attack,{animation:true}),touch={x:attack.x+attack.width,y:attack.y,width:1,height:attack.height};
   if(!h||C.sampleItachiClone(pack,warmed,v,touch,{animation:true})||C.sampleItachiClone(pack,warmed,{...v,hitGap:1},attack,{animation:true})||C.sampleItachiClone(pack,{...warmed},v,attack,{animation:true}))throw Error('attack gate');
   let tail=warmed,frames=[];for(let i=0;i<20&&tail;i++){frames.push(tail.frame);tail=C.stepItachiClone(pack,tail,null,{stage,animation:true});}
   hit=[tr.frame,warmed.frame,warmed.dampingX,h.hit.hitVO,h.gain,frames,tail===null];
   out.push({d,gain,cues,root,clone,born:[born.x,born.y],launched,hit,links});
  }
  pack.dispose();first.dispose();chain.dispose();return out;
 });
 for(const a of r){assert.equal(a.gain,5);assert.deepEqual(a.cues,[248,251]);assert.deepEqual(a.links,[[144,'k1',247],[161,'k2',247],[185,'k3',247]]);assert.deepEqual(a.root.at(-1),[1,0]);assert(a.root.some(x=>x.join()==='257,40'));assert.deepEqual(a.clone,Array.from({length:49},(_,i)=>i+2));assert(Math.abs(a.born[0]-(300+a.d*1.55+.4))<1e-8);assert.equal(a.born[1],569.25);assert.deepEqual(a.launched,[3,3*a.d,570]);assert.deepEqual(a.hit,[52,53,4,{id:'kj1',power:130,hitType:7,hitx:10,hity:-2,hurtTime:0,hurtType:1,isBreakDef:false},130*.13,Array.from({length:13},(_,i)=>i+53),true]);}
 console.log(JSON.stringify(r));
}finally{await b.close();}

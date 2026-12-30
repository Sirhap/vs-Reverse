// Original #566 down-U/#285 clock, signed component only.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:'block'}),url=new URL(process.env.BVN_PREVIEW_URL);assert(['localhost','127.0.0.1'].includes(url.hostname));
 await page.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());await page.goto(new URL('core/original-stock-itachi.mjs',url).href);
 const r=await page.evaluate(async()=>{
  const M=await import('./original-stock-itachi.mjs'),J=await import('./stock-itachi-first-j.mjs'),C=await import('./stock-itachi-down-u.mjs');
  const [p,first,chain]=await Promise.all([M.loadOriginalItachiDownU(),M.loadOriginalItachiFirstJ(),M.loadOriginalItachiChain()]);if(!M.isOriginalItachiDownU(p))throw Error('signed source');
  const input={down:true,skill:true},opts={firstPack:first,chainPack:chain},stage={left:0,right:1000,bottom:600,playerBottom:570,floors:[]},out=[];
  for(const d of [1,-1]){
   const a={id:'itachi',actorSymbol:566,active:'move',pose:'idle',frame:1,actionState:0,alive:true,grounded:true,x:300,y:570,facing:d,vecX:0,vecY:0};
   let s=C.enterItachiDownU(p,a,input,opts),child=null,born=null,move=null,root=[],travel=[],rootCues=[],grants=[],dispatch=[];
   if(!s||C.enterItachiDownU(p,{...a,pose:'walk',frame:13,vecX:10*d},input,opts)||C.enterItachiDownU(p,a,{skill:true},opts)||C.enterItachiDownU({...p},a,input,opts)||C.stepItachiDownU(p,s,{worldRan:false})!==s)throw Error('admission');
   let j=J.enterItachiFirstJ(a,{attack:true},{alive:true,grounded:true});const links=[];
   for(const [f,id,allowed] of [[144,'k1',true],[161,'k2',false],[185,'k3',true]]){
    while(j.frame<f-1)j=J.stepItachiFirstJ(j,{animation:true,chainPack:chain});if(C.enterItachiDownU(p,{...a,...j,active:'candidate-j',candidateJ:j},input,opts))throw Error('premature');
    j=J.stepItachiFirstJ(j,{animation:true,chainPack:chain});const x={...a,...j,active:'candidate-j',candidateJ:j},n=C.enterItachiDownU(p,x,input,opts);
    if(!!n!==allowed||n&&n.from!==id||C.enterItachiDownU(p,{...x,candidateJ:{...j}},input,opts))throw Error('grant');links.push([f,n?.from??null]);j=J.stepItachiFirstJ(j,{input:{attack:true},chainPack:chain});
   }
   for(let tick=1;tick<120;tick++){
    const c={tick,stage,animation:tick%2===0};
    if(s.pose==='attack'){
     s=C.stepItachiDownU(p,s,c);if(s.soundFrame)rootCues.push(s.soundFrame);if(s.spawn){born=C.spawnItachiDownUClone(p,s,tick);child=born;if(!child||C.spawnItachiDownUClone(p,{...s},tick))throw Error('spawn ownership');}
     if(c.animation){root.push([s.frame,s.actionState]);const permitted=['up-bisha','ground-bisha','up-u','down-j'].filter(k=>C.hasItachiDownUGrant(p,s,k));if(permitted.length)grants.push([s.frame,permitted]);}
    }
    if(child){const prior=child;child=C.stepItachiDownUClone(p,child,null,c);if(child&&c.animation){travel.push(child.frame);if(prior.frame===2&&child.frame===3)move=[child.frame,child.vecX,child.y];}}
   }
   if(child||!born||C.stepItachiDownUClone(p,{...born},null,{stage})||C.stepItachiDownUClone(p,born,null,{worldRan:false})!==born)throw Error('empty retirement');
   let q=born;while(q.frame<3)q=C.stepItachiDownUClone(p,q,null,{stage,animation:true});
   const next=C.stepItachiDownUClone(p,q,null,{stage,animation:false}),check=p.cloneArea(q.frame,next.x,next.y,d,'zh30atm'),body=dx=>({x:check.x+check.width+dx,y:check.y,width:1,height:check.height});
   if(C.stepItachiDownUClone(p,q,body(0),{stage,animation:false}).frame!==3||C.stepItachiDownUClone(p,q,body(.001),{stage,animation:false}).frame!==3)throw Error('checker edge');
   q=C.stepItachiDownUClone(p,q,body(-.001),{stage,animation:false});const trigger=[q.frame,q.triggerFrame,q.vecX,q.vecY,q.dampingX,q.dampingY,q.x,q.y];
   const hits=[],states=[],v={id:'ichigo',alive:true,canBeHit:true,isAllowBeHit:true,hitGap:0};
   while(q){states.push([q.frame,q.x,q.y,q.vecX,q.vecY]);if(q.cueFrame)dispatch.push([q.cueFrame,p.cloneCueIds(q.cueFrame)]);
    const name=q.frame===28?'zh2atm':q.frame===38?'zh21atm':null;
    if(name){const rect=p.cloneArea(q.frame,q.x,q.y,d,name),h=C.sampleItachiDownUClone(p,q,v,rect,{animation:true});
     if(!h||C.sampleItachiDownUClone(p,q,{...v,hitGap:1},rect,{animation:true})||C.sampleItachiDownUClone(p,q,v,{...rect,x:rect.x+rect.width},{animation:true})||C.sampleItachiDownUClone(p,{...q},v,rect,{animation:true}))throw Error('hit gate '+q.frame);hits.push([q.frame,h.hit.hitVO,h.gain]);}
    q=C.stepItachiDownUClone(p,q,null,{stage,animation:true});
   }
   out.push({d,root,travel,move,born:[born.x,born.y],rootCues,links,grants,dispatch,trigger,states,hits});
  }
  p.dispose();first.dispose();chain.dispose();return out;
 });
 for(const q of r){assert.deepEqual(q.links,[[144,'k1'],[161,null],[185,'k3']]);assert.deepEqual(q.rootCues,[480]);assert(q.root.some(x=>x.join()==='496,40'));assert.deepEqual(q.root.at(-1),[1,0]);assert.deepEqual(q.grants,Array.from({length:7},(_,i)=>[489+i,['up-bisha','ground-bisha','up-u']]));assert.deepEqual(q.travel,Array.from({length:23},(_,i)=>i+2));assert.deepEqual(q.move,[3,15*q.d,570]);assert(Math.abs(q.born[0]-(300-4.5*q.d+.4))<1e-8);assert(Math.abs(q.born[1]-568.7)<1e-8);assert.deepEqual(q.trigger.slice(0,6),[26,3,5*q.d,-10,1,.5]);assert.deepEqual(q.dispatch,[[28,[128,113]],[37,[276,113]]]);assert.equal(q.states.at(-1)[0],46);assert(q.states.some(s=>s[2]<540));assert.deepEqual(q.hits,[[28,{id:'zh2',power:30,hitType:1,hitx:3,hity:-5,hurtTime:500,hurtType:0,isBreakDef:false},30*.13],[38,{id:'zh21',power:50,hitType:3,hitx:2,hity:-5,hurtTime:500,hurtType:0,isBreakDef:false},50*.13]]);}
 console.log(JSON.stringify(r));
}finally{await b.close();}

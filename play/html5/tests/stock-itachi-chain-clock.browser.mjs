// Signed #566 chain clock component, not a substitute for the default host.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:'block'}),url=new URL(process.env.BVN_PREVIEW_URL);
 assert(['127.0.0.1','localhost'].includes(url.hostname));
 await page.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await page.goto(new URL('core/stock-itachi-first-j.mjs',url).href);
 const result=await page.evaluate(async()=>{
  const [M,J]=await Promise.all([import('./original-stock-itachi.mjs'),import('./stock-itachi-first-j.mjs')]);
  const [pack,first]=await Promise.all([M.loadOriginalItachiChain(),M.loadOriginalItachiFirstJ()]);
  if(!M.isOriginalItachiChain(pack)||!M.isOriginalItachiFirstJ(first))throw Error('source');
  const all=[];
  for(const face of [1,-1]){
   let state=J.enterItachiFirstJ({id:'itachi',actorSymbol:566,frame:1,pose:'idle',x:300,y:570,vecX:0,vecY:0,facing:face},{attack:true},{alive:true,grounded:true});
   const entries=[],grants=[],moves=[],hits=[],sounds=[],ended=[];
   const step=(animation,input={})=>{state=J.stepItachiFirstJ(state,{animation,input,chainPack:pack});return state;};
   for(const [start,grant,end,idle,hitFrames] of [[136,144,148,152,[139,140]],[155,161,168,171,[159,160]],[175,185,192,197,[181,182,183]],[203,0,225,234,[211,212]]]){
    entries.push([state.frame,state.x,state.actionLabel]);
    let wrong=J.stepItachiFirstJ(state,{animation:false,chainPack:pack,input:{attack:true}});if(wrong.actionLabel!==state.actionLabel)throw Error('early link');
    while(state.frame<(grant||idle)&&state.pose!=='idle'){
     const old=state.frame;step(false);step(true);
     if(state.pose==='idle')break;
     if(state.frame===old)throw Error('clock stuck');
     if([139,157,178].includes(state.frame))moves.push([state.frame,state.vecX,state.dampingX]);
     if(hitFrames.includes(state.frame)){
      const p=start===136?first:pack,vo=start===136?J.readItachiFirstJHitVO(p,state):J.readItachiChainHitVO(p,state);
      if(!p.attackArea(state.frame,state.x,state.y,face)||!vo)throw Error('marker provenance');hits.push([state.frame,vo]);
     }
     if(state.soundFrame)sounds.push(state.soundFrame);
     if(state.frame===end)ended.push([state.frame,state.actionState]);
    }
    if(!grant)break;
    grants.push([state.frame,state.actionLabel]);
    const directional=J.stepItachiFirstJ(state,{animation:false,chainPack:pack,input:{attack:true,up:true}});
    if(directional.actionLabel!==state.actionLabel)throw Error('wrong direction links neutral');
    const frozen=J.stepItachiFirstJ(state,{worldRan:false,animation:true,input:{attack:true},chainPack:pack});if(frozen!==state)throw Error('frozen advances');
    step(false,{attack:true});
    if(start!==136){if(J.readItachiFirstJHitVO(first,state))throw Error('borrowed J1');}
    let denied=false;try{J.stepItachiFirstJ(state,{chainPack:first});}catch{denied=true;}if(!denied||J.readItachiChainHitVO(first,state))throw Error('untrusted pack accepted');
   }
   all.push({face,entries,grants,moves,hits,sounds,ended,idle:[state.frame,state.pose,state.actionState,state.vecX]});
  }
  pack.dispose();first.dispose();return all;
 });
 for(const r of result){assert.deepEqual(r.entries.map(x=>x[0]),[136,155,175,203]);assert.deepEqual(r.grants.map(x=>x[0]),[144,161,185]);assert.deepEqual(r.moves,[[139,7*r.face,4],[157,15*r.face,1],[178,10*r.face,1]]);assert.deepEqual(r.sounds,[140,157,180,181,206,209]);assert.deepEqual(r.hits.map(([f,v])=>[f,v.id,v.power,v.hitType,v.hitx,v.hity,v.hurtTime,v.hurtType]),[[139,'k1',30,1,1,0,300,0],[140,'k1',30,1,1,0,300,0],[159,'k2',40,2,3,0,400,0],[160,'k2',40,2,3,0,400,0],[181,'k3',80,3,3,0,400,0],[182,'k3',80,3,3,0,400,0],[183,'k3',80,3,3,0,400,0],[211,'k4',100,6,-1,-7,500,0],[212,'k4',100,6,-1,-7,500,0]]);assert.deepEqual(r.ended,[[225,40]]);assert.deepEqual(r.idle,[1,'idle',0,0]);}
 for(let i=0;i<4;i++)assert(Math.abs(result[0].entries[i][1]+result[1].entries[i][1]-600)<1e-9);
 console.log(JSON.stringify(result));
}finally{await b.close();}

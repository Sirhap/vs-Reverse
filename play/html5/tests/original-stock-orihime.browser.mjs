// Independent source oracle for each form's signed cells, mirrored collision edges and sample playback.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
async function check(id,cls,actor,{active,sound,intro,fly}) {
 const {chromium}=createRequire(import.meta.url)('playwright');
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({serviceWorkers:'block'}),base=new URL(process.env.BVN_PREVIEW_URL);
 assert(['localhost','127.0.0.1'].includes(base.hostname));
 await p.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
 await p.goto(new URL('core/original-stock-'+id+'.mjs',base).href);
 const result=await p.evaluate(async({id,cls,actor,active,sound,intro,fly})=>{
  const mod=await import('./original-stock-'+id+'.mjs'),jmod=await import('./stock-'+id+'-first-j.mjs');
  const [m,j,d,r]=await Promise.all(['Motion','FirstJ','Dash','Reactions'].map(g=>mod['loadOriginal'+cls+g]()));
  if(![m,j,d,r].every(Boolean))throw Error('unsigned packs '+[m,j,d,r].map(Boolean));
  const el=document.createElement('canvas');el.width=600;el.height=320;document.body.replaceChildren(el);
  const ctx=el.getContext('2d',{willReadFrequently:true});
  for(const [pack,f,x,y,dir,t] of [[m,1,100,110,1,1],[m,intro,300,180,-1,2],[r,fly,530,110,1,4],[j,active[0],200,300,1,0],[d,35,400,300,-1,2]])if(!pack.draw(ctx,f,x,y,dir,t))throw Error('no source pose');
  const area=j.attackArea(active[0],0,0,1),flip=j.attackArea(active[0],0,0,-1);
  const {readStockFirstJFrame}=await import("./stock-first-j.mjs"),{stockSecondJWorldRect}=await import("./stock-second-j.mjs");
  const target={id:"naruto",actorSymbol:737,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true,facing:1,y:570};
  const probe=(dir,delta)=>{
   let a=jmod.enterOrihimeFirstJ({id:"orihime",actorSymbol:503,frame:1,pose:"idle",x:300,y:570,vecX:0,vecY:0,facing:dir},{attack:true},{alive:true,grounded:true});
   while(a.frame<371)a=jmod.stepOrihimeFirstJ(a,{animation:true});
   const box=j.attackArea(371,a.x,a.y,dir),body=stockSecondJWorldRect(readStockFirstJFrame("naruto",1).body,{...target,x:0,facing:dir});
   const x=dir===1?box.x+box.width-body.left+delta:box.x-body.right-delta;
   return jmod.sampleOrihimeFirstJContact(j,a,{...target,x,facing:dir},{animationTick:true,opposingPair:true});
  };
  const boundaries=[probe(1,-.125),probe(-1,-.125),probe(1,.001),probe(-1,.001)];

  const pixels=ctx.getImageData(0,0,600,320).data.filter((v,i)=>i%4===3&&v>0).length;
  const qs=[j.sound(sound),m.sound(intro),r.voice('hurt'),r.voice('fly'),r.voice('die')];
  const pcm=await Promise.all(qs.map(async src=>{const ctx=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),n=ctx.createBufferSource();n.buffer=src;n.connect(ctx.destination);n.start();const out=await ctx.startRendering();return [out.length,Array.from({length:out.numberOfChannels},(_,c)=>out.getChannelData(c).some(v=>Math.abs(v)>.005)).every(Boolean),out.numberOfChannels];}));
  let s=jmod['enter'+cls+'FirstJ']({id:id.replaceAll('-','_'),actorSymbol:actor,x:100,y:300,facing:-1,pose:'idle',frame:1,vecX:0,vecY:0},{attack:true},{grounded:true,alive:true});
  while(s.frame<active[0])s=jmod['step'+cls+'FirstJ'](s,{animation:true});
  const hitVO=jmod['read'+cls+'FirstJHitVO'](j,s);
  const frames=Array.from({length:active.length+2},(_,i)=>!!j.attackArea(active[0]-1+i,0,0,1));
  const faces=['small','big','bar','win'].map(k=>[m.face(k).width,m.face(k).height]);
  const separate=r.voice('hurt')!==r.voice('fly')&&r.voice('fly')!==r.voice('die');
  [m,j,d,r].forEach(v=>v.dispose());return {pixels,pcm,area,flip,hitVO,frames,faces,separate,boundaries,disposed:!mod['isOriginal'+cls+'FirstJ'](j)};
 },{id,cls,actor,active,sound,intro,fly});
 assert(result.pixels>900&&result.disposed&&result.separate);assert(result.pcm.every(([len,yes])=>len>0&&yes));assert.deepEqual(result.pcm.map(x=>x[2]),[1,2,2,2,2]);
 assert.deepEqual(result.pcm.map(x=>x[0]),[8064,23060,13740,9280,54628]);
 assert.deepEqual(result.faces,[[50,48],[245,62],[102,64],[300,250]]);
 assert(result.boundaries.slice(0,2).every(v=>Math.abs(v.rect.width-.125)<1e-7));assert.deepEqual(result.boundaries.slice(2),[null,null]);
 assert.equal(result.hitVO.hitType,2);assert.deepEqual(result.frames,[false,...active.map(()=>true),false]);assert(Math.abs(result.area.x+result.area.width+result.flip.x)<1e-8);
 assert.deepEqual([result.hitVO.power,result.hitVO.hitx,result.hitVO.hurtTime],[20,2,300]);
 for(const [g,sub,file] of [['Motion','motion','actor.png'],['FirstJ','j1','sound-111.wav'],['Dash','dash','shadow.png'],['Reactions','reactions','sound-2.wav'],['Reactions','reactions','sound-3.wav'],['Reactions','reactions','sound-1.wav'],['Motion','motion','orihime-m.png']]){
  const pattern='**/stock-'+id+'-'+sub+'/'+file;await p.route(pattern,r=>r.abort());
  assert(await p.evaluate(async({id,cls,g})=>!(await(await import('./original-stock-'+id+'.mjs'))['loadOriginal'+cls+g]()),{id,cls,g}));await p.unroute(pattern);
 }console.log(JSON.stringify(result));}finally{await b.close();}
}

await check('orihime','Orihime',503,{active:[371,372],sound:371,intro:189,fly:116});

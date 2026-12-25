// True Canvas and OfflineAudioContext gate for signed Aizen F2 #638 packs.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:'block'}),url=new URL(process.env.BVN_PREVIEW_URL);
 assert(['localhost','127.0.0.1'].includes(url.hostname));
 const outside=[];await p.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue():(outside.push(r.request().url()),r.abort()));
 await p.goto(new URL('core/original-stock-aizen.mjs',url).href);
 const evidence=await p.evaluate(async()=>{
  const M=await import('./original-stock-aizen.mjs'),J=await import('./stock-aizen-first-j.mjs'),F=await import('./stock-first-j.mjs'),H=await import('./stock-second-j.mjs');
  const [motion,first,reactions,dash]=await Promise.all([M.loadOriginalAizenMotion(),M.loadOriginalAizenFirstJ(),M.loadOriginalAizenReactions(),M.loadOriginalAizenDash()]);
  if(!(M.isOriginalAizenMotion(motion)&&M.isOriginalAizenFirstJ(first)&&M.isOriginalAizenReactions(reactions)&&M.isOriginalAizenDash(dash)))throw Error('missing signed pack');
  const canvas=document.createElement('canvas');canvas.width=840;canvas.height=330;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),q=new OffscreenCanvas(320,240).getContext('2d',{willReadFrequently:true});
  let clips=0,multiply=0,draws=0;const d=q.drawImage.bind(q),c=q.clip.bind(q);q.drawImage=function(...a){draws++;if(this.globalCompositeOperation==='multiply')multiply++;return d(...a);};q.clip=function(...a){clips++;return c(...a);};
  const sample=(pack,f,tick=0,dir=1)=>{
   q.clearRect(0,0,320,240);q.fillStyle='#d3cbb2';q.fillRect(0,0,320,240);
   const prev=[clips,multiply,draws];if(!pack.draw(q,f,160,150,dir,tick))throw Error('bad pose '+f);
   const v=q.getImageData(0,0,320,240).data;let ink=0,hash=0;
   for(let i=0;i<v.length;i+=4){if(v[i]!==211||v[i+1]!==203||v[i+2]!==178){ink++;hash=(hash*31+v[i]+v[i+1]+v[i+2])>>>0;}}
   return [f,ink,hash,clips-prev[0],multiply-prev[1],draws-prev[2]];
  };
  const idle=Array.from({length:9},(_,i)=>sample(motion,1,i)),walk=Array.from({length:17},(_,i)=>sample(motion,10+i));
  const start=[53,55,58,63,68,73].map(f=>sample(motion,f)),j=[177,178,180,181,182,185,195].map(f=>sample(first,f));
  const rest=[1446,1452,1464,1477,1482,1492,1501,1510,1526,1536,1627,1631,1632,1633,1672,1690,1716].map(f=>sample(reactions,f));
  const dashes=Array.from({length:9},(_,i)=>sample(dash,39+i));
  const intro=[1550,1553,1566,1573,1607].map(f=>sample(motion,f));
  const frames=[[motion,1],[motion,10],[motion,55],[motion,58],[first,180],[first,181],[reactions,1446],[reactions,1464],[reactions,1510],[reactions,1631],[reactions,1690],[motion,1566]];
  for(let i=0;i<frames.length;i++){const [pack,f]=frames[i];ctx.save();ctx.translate(75+(i%6)*135,125+Math.floor(i/6)*165);pack.draw(ctx,f,0,0,i%2?-1:1,i);ctx.restore();}
  let a=J.enterAizenFirstJ({id:'aizen',actorSymbol:638,x:300,y:570,facing:1,frame:1,pose:'idle',vecX:0,vecY:0},{attack:true},{alive:true,grounded:true});
  while(a.frame<180)a=J.stepAizenFirstJ(a,{animation:true});
  const t={id:'naruto',actorSymbol:737,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true,facing:1,y:570};
  const area=first.attackArea(180,0,0,1),target=H.stockSecondJWorldRect(F.readStockFirstJFrame('naruto',1).body,{...t,x:0});
  const right=a.x+area.x+area.width-target.left;
  const probe=(s,x,dir=1)=>J.sampleAizenFirstJContact(first,s,{...t,x,facing:dir},{animationTick:true,opposingPair:true});
  let r=J.enterAizenFirstJ({id:'aizen',actorSymbol:638,x:300,y:570,facing:-1,frame:1,pose:'idle',vecX:0,vecY:0},{attack:true},{alive:true,grounded:true});
  while(r.frame<180)r=J.stepAizenFirstJ(r,{animation:true});
  const mirrored=first.attackArea(180,0,0,-1),rt=H.stockSecondJWorldRect(F.readStockFirstJFrame('naruto',1).body,{...t,x:0,facing:-1});
  const left=r.x+mirrored.x-rt.right;
  const pcm=await Promise.all([first.sound(180),motion.sound(1553),motion.sound(1566),reactions.sound(1526),reactions.sound(1536),reactions.sound(1630),reactions.voice('hurt')].map(async src=>{
   const audio=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),node=audio.createBufferSource();node.buffer=src;node.connect(audio.destination);node.start();
   const out=await audio.startRendering();return [out.length,out.sampleRate,out.numberOfChannels,Array.from({length:out.numberOfChannels},(_,i)=>out.getChannelData(i).some(v=>Math.abs(v)>.005)).every(Boolean)];
  }));
  const out={idle,walk,start,j,rest,intro,dashes,area,mirrored,hit:probe(a,right-.125),miss:probe(a,right+.001),rev:probe(r,left+.125,-1),revMiss:probe(r,left-.001,-1),pcm,faces:['small','big','bar','win'].map(x=>[motion.face(x).width,motion.face(x).height]),noHit:[179,182].every(f=>!first.attackArea(f,0,0,1)),bodyDash:Array.from({length:9},(_,i)=>!!dash.bodyArea(39+i,0,0,1))};
  for(const pack of [motion,first,reactions,dash])pack.dispose();return {...out,released:!M.isOriginalAizenFirstJ(first)&&!first.attackArea(180,0,0,1)};
 });
 console.log(JSON.stringify(evidence));
 assert.deepEqual(evidence.faces,[[50,48],[245,62],[102,64],[300,250]]);
 assert.deepEqual(evidence.pcm,[[8064,44100,1,true],[23040,22050,1,true],[24012,22050,1,true],[8064,11025,2,true],[4700,22050,2,true],[24910,22050,1,true],[6944,22050,1,true]]);
 assert(evidence.released&&evidence.noHit);assert.equal(evidence.hit.hitVO.power,30);
 assert(Math.abs(evidence.hit.rect.width-.125)<1e-8&&Math.abs(evidence.rev.rect.width-.125)<1e-8);assert.equal(evidence.miss,null);assert.equal(evidence.revMiss,null);
 assert.equal(new Set(evidence.idle.map(r=>r[2])).size,3);assert(evidence.walk.every(r=>r[1]>100));
 assert(evidence.start.some(r=>r[3]>=2));assert(evidence.j.every(r=>r[1]>100&&r[3]>=1));assert(evidence.rest.some(r=>r[4]>0));assert(evidence.intro[0][1]>0&&evidence.intro.slice(1).every(r=>r[1]>100));
 assert.deepEqual(evidence.bodyDash,[false,false,false,false,false,false,true,true,true]);assert.deepEqual(evidence.dashes.slice(2,5).map(r=>r[1]),[0,0,0]);
 if(process.env.BVN_AIZEN_SHOT)await p.screenshot({path:process.env.BVN_AIZEN_SHOT});
 for(const [name,file] of [['Motion','motion/actor.png'],['Motion','motion/aizen-m.png'],['FirstJ','j1/sound-97.wav'],['Reactions','reactions/sound-1.wav'],['Reactions','reactions/sound-454.wav'],['Dash','dash/manifest.json']]){
  const [dir,path]=file.split('/'),match='**/assets/stock-aizen-'+dir+'/'+path;await p.route(match,r=>r.abort());
  assert(await p.evaluate(async name=>!(await(await import('./original-stock-aizen.mjs'))['loadOriginalAizen'+name]()),name));await p.unroute(match);
 }
 assert.deepEqual(outside,[]);
}finally{await b.close();}

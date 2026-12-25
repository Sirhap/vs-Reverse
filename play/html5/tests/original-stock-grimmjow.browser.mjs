import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright'),b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try {
 const p=await b.newPage({serviceWorkers:'block'}),url=new URL(process.env.BVN_PREVIEW_URL),outside=[];
 await p.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue():(outside.push(r.request().url()),r.abort()));
 await p.goto(new URL('core/original-stock-grimmjow.mjs',url).href);
 const evidence=await p.evaluate(async()=>{
  const M=await import('./original-stock-grimmjow.mjs'),J=await import('./stock-grimmjow-first-j.mjs'),F=await import('./stock-first-j.mjs'),H=await import('./stock-second-j.mjs');
  const [m,j,r,d]=await Promise.all([M.loadOriginalGrimmjowMotion(),M.loadOriginalGrimmjowFirstJ(),M.loadOriginalGrimmjowReactions(),M.loadOriginalGrimmjowDash()]);
  if(!(M.isOriginalGrimmjowMotion(m)&&M.isOriginalGrimmjowFirstJ(j)&&M.isOriginalGrimmjowReactions(r)&&M.isOriginalGrimmjowDash(d)))throw Error('signed packs');
  const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=340;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),q=new OffscreenCanvas(260,260).getContext('2d',{willReadFrequently:true});
  let additive=0;const render=q.drawImage.bind(q);q.drawImage=function(...v){if(this.globalCompositeOperation==="lighter"&&Math.abs(this.globalAlpha-205/256)<1e-8)additive++;return render(...v);};
  const sample=(pack,f,tick=0,face=1)=>{
   q.clearRect(0,0,260,260);if(!pack.draw(q,f,130,180,face,tick))throw Error('missing '+f);
   const v=q.getImageData(0,0,260,260).data;let ink=0,white=0,hash=0;
   for(let i=0;i<v.length;i+=4)if(v[i+3]){ink++;if(v[i]===255&&v[i+1]===255&&v[i+2]===255)white++;hash=(hash*31+v[i]+v[i+1]+v[i+2]+v[i+3])>>>0;}
   return [f,ink,hash,white];
  };
  const idle=Array.from({length:12},(_,i)=>sample(m,1,i)),walk=Array.from({length:8},(_,i)=>sample(m,10+i));
  const intro=[921,922,940,960,981].map(f=>sample(m,f)),jump=[52,57,62,67,72,76].map(f=>sample(m,f,f-45));
  const react=[813,819,837,850,855,865,874,883,901,911,1001,1002,1003,1052,1060,1061,1080].map(f=>sample(r,f));
  const dash=Array.from({length:13},(_,i)=>sample(d,34+i));
  const frames=[[m,1],[m,10],[m,57],[j,136],[j,137],[r,837],[r,850],[d,35],[r,901],[m,922],[r,1001],[r,1061]];
  for(let i=0;i<frames.length;i++){const [pack,f]=frames[i];pack.draw(ctx,f,80+(i%6)*155,125+Math.floor(i/6)*170,i%2===0?1:-1,i);}
  const base={id:'grimmjow',actorSymbol:515,frame:1,pose:'idle',x:300,y:570,vecX:0,vecY:0,facing:1},options={alive:true,grounded:true};
  let a=J.enterGrimmjowFirstJ(base,{attack:true},options),rev=J.enterGrimmjowFirstJ({...base,facing:-1},{attack:true},options);
  while(a.frame<136){a=J.stepGrimmjowFirstJ(a,{animation:true});rev=J.stepGrimmjowFirstJ(rev,{animation:true});}
  const t={id:'naruto',actorSymbol:737,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true,y:570};
  const area=j.attackArea(136,0,0,1),mirror=j.attackArea(136,0,0,-1);
  const target=H.stockSecondJWorldRect(F.readStockFirstJFrame('naruto',1).body,{...t,x:0,facing:1}),targetRev=H.stockSecondJWorldRect(F.readStockFirstJFrame('naruto',1).body,{...t,x:0,facing:-1});
  const right=a.x+area.x+area.width-target.left,left=rev.x+mirror.x-targetRev.right;
  const probe=(s,x,facing)=>J.sampleGrimmjowFirstJContact(j,s,{...t,x,facing},{animationTick:true,opposingPair:true});
  const pcm=await Promise.all([j.sound(138),m.sound(922),r.sound(901),r.sound(911),...r.sounds(1002),r.voice("hurt",{random:()=>0}),r.voice("hurt",{random:()=>.9}),r.voice("hurtFly",{random:()=>0}),r.voice("hurtFly",{random:()=>.9}),r.voice("die")].map(async src=>{
   const audio=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),node=audio.createBufferSource();node.buffer=src;node.connect(audio.destination);node.start();
   const out=await audio.startRendering();return [out.length,out.sampleRate,out.numberOfChannels,Array.from({length:out.numberOfChannels},(_,i)=>out.getChannelData(i).some(v=>Math.abs(v)>.005)).every(Boolean)];
  }));
  const out={additive,idle,walk,intro,jump,react,dash,area,mirror,hit:probe(a,right-.125,1),miss:probe(a,right+.001,1),reverse:probe(rev,left+.125,-1),reverseMiss:probe(rev,left-.001,-1),pcm,bodyDash:Array.from({length:13},(_,i)=>!!d.bodyArea(34+i,0,0,1)),faces:['small','big','bar','win'].map(k=>[m.face(k).width,m.face(k).height]),noHit:[135,138].map(f=>j.attackArea(f,0,0,1))};
  for(const pack of [m,j,r,d])pack.dispose();return {...out,released:!M.isOriginalGrimmjowFirstJ(j)&&!j.attackArea(136,0,0,1)};
 });
 console.log(JSON.stringify(evidence));
 assert.deepEqual(evidence.faces,[[50,48],[245,62],[102,64],[300,250]]);
 assert.equal(evidence.hit.hitVO.power,30);assert.equal(evidence.hit.hitVO.hitType,2);assert.equal(evidence.hit.frame,136);assert(evidence.released);
 assert(Math.abs(evidence.hit.rect.width-.125)<1e-8&&Math.abs(evidence.reverse.rect.width-.125)<1e-8);assert.equal(evidence.miss,null);assert.equal(evidence.reverseMiss,null);assert.deepEqual(evidence.noHit,[null,null]);
 assert.deepEqual(evidence.pcm,[[8064,44100,1,true],[69696,22050,1,true],[8064,11025,2,true],[4700,22050,2,true],[68544,22050,1,true],[36256,22050,1,true],[10944,22050,1,true],[11520,22050,1,true],[32832,22050,1,true],[26496,22050,1,true],[84096,22050,1,true]]);
 assert(new Set(evidence.idle.map(r=>r[2])).size>=3);assert(new Set(evidence.walk.map(r=>r[2])).size===8);assert(evidence.intro.every(r=>r[1]>0));assert(evidence.jump.every(r=>r[1]>0));
 assert.deepEqual(evidence.dash.filter(r=>!r[1]).map(r=>r[0]),[37,38,39,40,41]);
 assert.deepEqual(evidence.bodyDash,[true,false,false,false,false,false,false,false,false,false,true,true,true]);
 assert(evidence.additive>=5,"source additive victory / first loss frame");
 if(process.env.BVN_GRIMM_SOURCE_SHOT)await p.screenshot({path:process.env.BVN_GRIMM_SOURCE_SHOT});
 for(const [name,group,file] of [['Motion','motion','actor.png'],['Motion','motion','grimmjow-m.png'],['Motion','motion','sound-503.wav'],['FirstJ','j1','sound-86.wav'],['Reactions','reactions','sound-1.wav'],['Reactions','reactions','sound-514.wav'],['Dash','dash','actor.png']]){
  const match='**/assets/stock-grimmjow-'+group+'/'+file;await p.route(match,r=>r.abort());assert(await p.evaluate(async n=>!(await(await import('./original-stock-grimmjow.mjs'))['loadOriginalGrimmjow'+n]()),name));await p.unroute(match);
 }
 assert.deepEqual(outside,[]);
}finally{await b.close();}

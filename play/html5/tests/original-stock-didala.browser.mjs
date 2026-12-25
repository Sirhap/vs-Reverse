import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright'),b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try {
 const p=await b.newPage({serviceWorkers:'block'}),url=new URL(process.env.BVN_PREVIEW_URL),outside=[];
 await p.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue():(outside.push(r.request().url()),r.abort()));
 await p.goto(new URL('core/original-stock-didala.mjs',url).href);
 const evidence=await p.evaluate(async()=>{
  const M=await import('./original-stock-didala.mjs'),J=await import('./stock-didala-first-j.mjs'),F=await import('./stock-first-j.mjs'),H=await import('./stock-second-j.mjs');
  const [m,j,r,d]=await Promise.all([M.loadOriginalDidalaMotion(),M.loadOriginalDidalaFirstJ(),M.loadOriginalDidalaReactions(),M.loadOriginalDidalaDash()]);
  if(!(M.isOriginalDidalaMotion(m)&&M.isOriginalDidalaFirstJ(j)&&M.isOriginalDidalaReactions(r)&&M.isOriginalDidalaDash(d)))throw Error('signed packs');
  const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=340;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),q=new OffscreenCanvas(260,260).getContext('2d',{willReadFrequently:true});
  const sample=(pack,f,tick=0,face=1)=>{
   q.clearRect(0,0,260,260);if(!pack.draw(q,f,130,180,face,tick))throw Error('missing '+f);
   const v=q.getImageData(0,0,260,260).data;let ink=0,white=0,hash=0;
   for(let i=0;i<v.length;i+=4)if(v[i+3]){ink++;if(v[i]===255&&v[i+1]===255&&v[i+2]===255)white++;hash=(hash*31+v[i]+v[i+1]+v[i+2]+v[i+3])>>>0;}
   return [f,ink,hash,white];
  };
  const idle=Array.from({length:12},(_,i)=>sample(m,1,i)),walk=Array.from({length:17},(_,i)=>sample(m,10+i));
  const intro=[989,993,994,1004,1057,1061,1073].map(f=>sample(m,f)),jump=[45,50,55,60,65,66,69].map(f=>sample(m,f,f-45));
  const react=[883,890,907,920,927,936,943,951,969,970,971,972,973,974,975,976,977,978,979,981,1090,1095,1115,1120,1143].map(f=>sample(r,f));
  const dash=Array.from({length:15},(_,i)=>sample(d,29+i));
  const frames=[[m,1],[m,10],[m,55],[j,127],[j,128],[r,907],[r,920],[d,30],[d,32],[m,1004],[r,1095],[r,1120]];
  for(let i=0;i<frames.length;i++){const [pack,f]=frames[i];pack.draw(ctx,f,80+(i%6)*155,125+Math.floor(i/6)*170,i%2===0?1:-1,i);}
  const base={id:'didala',actorSymbol:524,frame:1,pose:'idle',x:300,y:570,vecX:0,vecY:0,facing:1},options={alive:true,grounded:true};
  let a=J.enterDidalaFirstJ(base,{attack:true},options),rev=J.enterDidalaFirstJ({...base,facing:-1},{attack:true},options);
  while(a.frame<127){a=J.stepDidalaFirstJ(a,{animation:true});rev=J.stepDidalaFirstJ(rev,{animation:true});}
  const t={id:'naruto',actorSymbol:737,frame:1,cachedBodyFrame:1,actionState:0,grounded:true,alive:true,y:570};
  const area=j.attackArea(127,0,0,1),mirror=j.attackArea(127,0,0,-1);
  const target=H.stockSecondJWorldRect(F.readStockFirstJFrame('naruto',1).body,{...t,x:0,facing:1}),targetRev=H.stockSecondJWorldRect(F.readStockFirstJFrame('naruto',1).body,{...t,x:0,facing:-1});
  const right=a.x+area.x+area.width-target.left,left=rev.x+mirror.x-targetRev.right;
  const probe=(s,x,facing)=>J.sampleDidalaFirstJContact(j,s,{...t,x,facing},{animationTick:true,opposingPair:true});
  const pcm=await Promise.all([j.sound(128),m.sound(993),m.sound(1004),m.sound(1057),r.sound(971),r.sound(1095),r.voice('hurt'),d.sound(30)].map(async src=>{
   const audio=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),node=audio.createBufferSource();node.buffer=src;node.connect(audio.destination);node.start();
   const out=await audio.startRendering();return [out.length,out.sampleRate,out.numberOfChannels,Array.from({length:out.numberOfChannels},(_,i)=>out.getChannelData(i).some(v=>Math.abs(v)>.005)).every(Boolean)];
  }));
  const out={idle,walk,intro,jump,react,dash,area,mirror,hit:probe(a,right-.125,1),miss:probe(a,right+.001,1),reverse:probe(rev,left+.125,-1),reverseMiss:probe(rev,left-.001,-1),pcm,bodyDash:Array.from({length:15},(_,i)=>!!d.bodyArea(29+i,0,0,1)),faces:['small','big','bar','win'].map(k=>[m.face(k).width,m.face(k).height]),noHit:[126,129].map(f=>j.attackArea(f,0,0,1))};
  for(const pack of [m,j,r,d])pack.dispose();return {...out,released:!M.isOriginalDidalaFirstJ(j)&&!j.attackArea(127,0,0,1)};
 });
 console.log(JSON.stringify(evidence));
 assert.deepEqual(evidence.faces,[[50,48],[245,62],[102,64],[300,250]]);
 assert.equal(evidence.hit.hitVO.power,20);assert.equal(evidence.hit.hitVO.hitType,2);assert.equal(evidence.hit.frame,127);assert(evidence.released);
 assert(Math.abs(evidence.hit.rect.width-.125)<1e-8&&Math.abs(evidence.reverse.rect.width-.125)<1e-8);assert.equal(evidence.miss,null);assert.equal(evidence.reverseMiss,null);assert.deepEqual(evidence.noHit,[null,null]);
 assert.deepEqual(evidence.pcm,[[8064,44100,1,true],[4496,11025,2,true],[19310,11025,1,true],[4496,11025,2,true],[7933,11025,1,true],[30039,11025,1,true],[3289,11025,1,true],[7933,11025,1,true]]);
 assert(new Set(evidence.idle.map(r=>r[2])).size>=3);assert(new Set(evidence.walk.map(r=>r[2])).size>=6);assert(evidence.intro.every(r=>r[1]>0));assert(evidence.jump.every(r=>r[1]>0));
 assert.deepEqual(evidence.dash.slice(4,7).map(r=>r[1]),[0,0,0]);assert(evidence.dash.filter(r=>[32,36].includes(r[0])).every(r=>r[1]===r[3]&&r[1]>0));
 assert.deepEqual(evidence.bodyDash,[false,false,false,false,false,false,false,false,false,false,true,true,true,true,true]);
 assert(evidence.react.filter(r=>[972,976].includes(r[0])).every(r=>r[1]===r[3]&&r[1]>0));
 if(process.env.BVN_DIDALA_SHOT)await p.screenshot({path:process.env.BVN_DIDALA_SHOT});
 for(const [name,group,file] of [['Motion','motion','actor.png'],['Motion','motion','didala-m.png'],['Motion','motion','sound-358.wav'],['FirstJ','j1','sound-46.wav'],['Reactions','reactions','sound-1.wav'],['Dash','dash','actor.png']]){
  const match='**/assets/stock-didala-'+group+'/'+file;await p.route(match,r=>r.abort());assert(await p.evaluate(async n=>!(await(await import('./original-stock-didala.mjs'))['loadOriginalDidala'+n]()),name));await p.unroute(match);
 }
 assert.deepEqual(outside,[]);
}finally{await b.close();}

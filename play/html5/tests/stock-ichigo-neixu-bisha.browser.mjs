import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),url=new URL(process.env.BVN_PREVIEW_URL);
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-ichigo-neixu.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const R=await import("./original-stock-ichigo-neixu.mjs"),s=await R.loadOriginalIchigoNeixuBisha(),c=new OffscreenCanvas(600,480).getContext("2d");
  if(!R.isOriginalIchigoNeixuBisha(s))throw Error("missing original #729 bisha");
  function ink(){const d=c.getImageData(0,0,600,480).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n;}
  const bodies=[],renders=[],children=[];
  for(const f of [...Array.from({length:59},(_,i)=>695+i),...Array.from({length:48},(_,i)=>777+i)]){
   if(s.attackArea(f,300,350,1))throw Error("detached attack must not be owner attack");
   if(s.bodyArea(f,300,350,1))bodies.push(f);
   for(const d of [-1,1]){c.clearRect(0,0,600,480);if(!s.draw(c,f,300,350,d))throw Error("actor row");renders.push(ink());}
  }
  for(const [symbol,end] of [[496,26],[518,14]]){const hits=[],draws=[];for(let f=1;f<=end;f++){
   const a=s.attackerArea(symbol,f,300,300,-1),z=s.attackerArea(symbol,f,300,300,1);if(a){if(!z||Math.abs(a.x+a.width+z.x-600)>1e-7||Math.abs(a.y-z.y)>1e-9)throw Error("mirror");hits.push(f);}
   for(const d of [-1,1]){c.clearRect(0,0,600,480);const visible=s.drawAttacker(c,symbol,f,300,300,d),n=ink();if(f===end?visible||n:!visible||n<=0)throw Error("child frame "+f);draws.push(n);}
  }children.push({symbol,placement:s.attackerPlacement(symbol),hits,draws:draws.length,min:Math.min(...draws.slice(0,-2))});}
  const pcm=[713,716,796,799].map(f=>{const a=s.sound(f);return[a.sampleRate,a.length,a.numberOfChannels];});const faces=["neutral","upper"].map(k=>[s.face(k).width,s.face(k).height]);s.dispose();return {bodies,draws:renders.length,min:Math.min(...renders),children,pcm,faces,retired:!R.isOriginalIchigoNeixuBisha(s)};
 });
 console.log(JSON.stringify(r));assert(r.retired&&r.draws===214&&r.min>0);assert.deepEqual(r.pcm,[[11025,24768,1],[22050,27703,1],[11025,23218,1],[22050,27703,1]]);assert.deepEqual(r.faces,[[169,120],[169,120]]);
 assert.deepEqual(r.children.map(c=>c.hits.length),[19,7]);assert(r.children.every(c=>c.min>0));assert(!r.bodies.includes(697)&&r.bodies.includes(717)&&!r.bodies.includes(779)&&r.bodies.includes(797));assert.deepEqual(r.children.map(c=>c.placement),[{x:8.9,y:-109.55,ownerOffset:1},{x:.9,y:-40.8,ownerOffset:1}]);
 for(const f of ["manifest.json","actor.png","face-10.png","face-11.png","sound-484-in0.wav","sound-484-in6200.wav","sound-168-in0.wav"]){const q="**/assets/stock-ichigo-neixu-bisha/"+f;await p.route(q,r=>r.abort());assert(await p.evaluate(async()=>await(await import("./original-stock-ichigo-neixu.mjs")).loadOriginalIchigoNeixuBisha()===null),f);await p.unroute(q);}console.log(JSON.stringify({missing:7}));
}finally{await b.close();}

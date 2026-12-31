// Ordinary #566 招32 F330–352 signed source.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright'),url=new URL(process.env.BVN_PREVIEW_URL);
assert(['localhost','127.0.0.1'].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:'block'}),external=[];
 await page.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue(): (external.push(r.request().url()),r.abort()));
 await page.goto(new URL('core/original-stock-itachi.mjs',url).href);
 const r=await page.evaluate(async()=>{
  const M=await import('./original-stock-itachi.mjs'),q=await M.loadOriginalItachiUpUFollow();
  if(!M.isOriginalItachiUpUFollow(q)||M.isOriginalItachiUpU(q)||M.isOriginalItachiUpUFollow({...q}))throw Error('source');
  const c=document.createElement('canvas');c.width=1200;c.height=600;document.body.replaceChildren(c);const g=c.getContext('2d',{willReadFrequently:true}),draw=g.drawImage.bind(g),seen=[];
  g.drawImage=function(im,...args){const m=this.getTransform();seen.push([this.filter,m.a,m.d,args[1],args[2],im.width,im.height]);return draw(im,...args);};
  const layers=[],markers=[];
  for(let f=330;f<=352;f++){
   seen.length=0;
   if(!q.draw(g,f,105+((f-330)%6)*190,85+Math.floor((f-330)/6)*135,f%2?1:-1)||!q.bodyArea(f,0,0,1))throw Error("root "+f);
   layers.push(seen.length);
   const h=q.attackArea(f,0,0,1);if(h)markers.push([f,h,q.attackArea(f,0,0,-1)]);
  }
  const pcm=q.sound(331),clip=q.segment(331),ctx=new OfflineAudioContext(1,16416,11025),node=ctx.createBufferSource();
  node.buffer=pcm;node.connect(ctx.destination);node.start(0,clip.offset,clip.duration);
  const data=(await ctx.startRendering()).getChannelData(0),source=pcm.getChannelData(0);
  const match=source.subarray(1625,16308).every((v,i)=>data[i]===v);
  const samples=[pcm.length,q.sound(337).length],visible=g.getImageData(0,0,c.width,c.height).data.filter((x,i)=>i%4===3&&x).length;
  if(q.draw(g,353,0,0,1)||q.segment(337))throw Error("range");
  q.dispose();return {layers,markers,clip,samples,visible,match,tail:data.slice(14683).every(v=>v===0),retired:!q.segment(331)&&!q.sound(337)&&!q.draw(g,339,0,0,1)};
 });
 console.log(JSON.stringify(r));
 assert.deepEqual(r.layers,Array.from({length:23},(_,i)=>i<7?1:2));
 assert.deepEqual(r.markers.map(x=>x[0]),[339,340,341,342]);
 const k=65628/65536,near=(x,y)=>assert(Math.abs(x-y)<1e-7);
 for(const [f,h,m] of r.markers){
  near(h.x,(f<341?388:688)/20*k+.4);near(h.y,(f<341?-184:146)/20*k-23.25);
  near(h.width,65.95*113486/65536*k);near(h.height,40.5*193618/65536*k);near(m.x,-h.x-h.width);near(m.y,h.y);
 }
 assert.deepEqual(r.samples,[16416,4130]);assert.deepEqual(r.clip,{offset:6500/44100,duration:58730/44100});
 assert(r.match&&r.tail&&r.visible>10000&&r.retired);
 for(const file of ["manifest.json","actor.png","sound-113.wav","sound-183.wav"]){
  const match=`**/assets/stock-itachi-up-u-follow/${file}`;
  await page.route(match,async r=>{const response=await r.fetch(),body=await response.body();body[10]^=1;await r.fulfill({response,body});});
  assert(await page.evaluate(async()=>!(await (await import("./original-stock-itachi.mjs")).loadOriginalItachiUpUFollow())),file);
  await page.unroute(match);
 }
 assert.deepEqual(external,[]);
}finally{await b.close();}

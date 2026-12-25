import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:'block'}),url=new URL(process.env.BVN_PREVIEW_URL);
 await p.goto(new URL('core/original-arcade-candidate-dash.mjs',url).href);
 const r=await p.evaluate(async()=>{
  const D=await import('./original-arcade-candidate-dash.mjs'),A=await import('./original-stock-grimmjow.mjs');
  const d=await D.loadOriginalArcadeCandidateDash({id:'grimmjow'}),src=await A.loadOriginalGrimmjowDash();
  if(!D.isOriginalArcadeCandidateDash(d,'grimmjow')||D.isOriginalArcadeCandidateDash({...d},'grimmjow'))throw Error('signed pack');
  const ctx=new OffscreenCanvas(220,180).getContext('2d',{willReadFrequently:true}),rows=[];
  const draw=(fn)=>{ctx.clearRect(0,0,220,180);const ok=fn();return [ok,ctx.getImageData(0,0,220,180).data];};
  for(let frame=34;frame<47;frame++){
   const [ok,pixels]=draw(()=>d.draw(ctx,{frame,x:110,y:130,facing:1}));
   const [,ref]=draw(()=>src.draw(ctx,frame,110,130,1)),[mirrored,reverse]=draw(()=>d.draw(ctx,{frame,x:110,y:130,facing:-1}));
   const [shadow]=draw(()=>d.draw(ctx,{frame,x:110,y:130,facing:1},true));
   let visible=0,max=0;for(let i=3;i<pixels.length;i+=4){if(pixels[i])visible++;max=Math.max(max,pixels[i]);}
   rows.push({frame,ok,visible,max,same:pixels.every((v,i)=>v===ref[i]),shadow,mirrored,different:pixels.some((v,i)=>v!==reverse[i]),body:d.body({frame,x:110,y:130,facing:1}),reverseBody:d.body({frame,x:110,y:130,facing:-1})});
  }
  const a=d.audio,c=new OfflineAudioContext(a.numberOfChannels,a.length,a.sampleRate),s=c.createBufferSource();s.buffer=a;s.connect(c.destination);s.start();
  const pcm=await c.startRendering(),out={timing:[d.first,d.launch,d.brake,d.idle,d.rawSpeed],offset:d.offset,rows,dust:!!d.dust(1)?.cell,sound:[pcm.length,pcm.sampleRate,pcm.getChannelData(0).some(v=>Math.abs(v)>.005)]};
  d.dispose();src.dispose();return {...out,disposed:!D.isOriginalArcadeCandidateDash(d)&&!d.dust(1)&&!d.draw(ctx,{frame:34,x:110,y:130,facing:1})};
 });
 assert.deepEqual(r.timing,[34,35,43,47,30]);assert.equal(r.offset,null);assert(r.disposed&&r.dust);assert.deepEqual(r.sound,[17952,22050,true]);
 assert(r.rows.every(v=>v.ok&&v.mirrored&&v.same&&!v.shadow));
 assert.deepEqual(r.rows.filter(v=>v.visible===0).map(v=>v.frame),[37,38,39,40,41]);
 assert(r.rows.filter(v=>v.visible).every(v=>v.max===255));assert(r.rows.filter(v=>v.visible).every(v=>v.different));
 assert.deepEqual(r.rows.filter(v=>v.body).map(v=>v.frame),[34,44,45,46]);assert(r.rows.filter(v=>v.body).every(v=>Math.abs(v.body.x+v.reverseBody.x+v.body.width-220)<1e-7));
 for(const missing of ['stock-grimmjow-dash/actor.png','stock-grimmjow-dash/manifest.json','stock-ground-dash-fx/dash.wav']){
  const match='**/assets/'+missing;await p.route(match,x=>x.abort());assert(await p.evaluate(async()=>!(await(await import('./original-arcade-candidate-dash.mjs')).loadOriginalArcadeCandidateDash({id:'grimmjow'}))));await p.unroute(match);
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}

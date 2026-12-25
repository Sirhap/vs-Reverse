import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright'),b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:'block'});await p.goto(new URL('core/original-arcade-candidate-dash.mjs',process.env.BVN_PREVIEW_URL).href);
 // Common dust/effect files intentionally absent: source actor-owned #32 must not fetch them.
 let borrowed=0;await p.route('**/assets/stock-ground-dash-fx/**',q=>{borrowed++;return q.abort();});
 const out=await p.evaluate(async()=>{
  const M=await import('./original-arcade-candidate-dash.mjs'),S=await import('./stock-didala-dash.mjs'),A=await import('./original-stock-didala.mjs');
  const d=await M.loadOriginalArcadeCandidateDash({id:'didala'}),src=await A.loadOriginalDidalaDash();
  if(!M.isOriginalArcadeCandidateDash(d,'didala')||M.isOriginalArcadeCandidateDash({...d},'didala'))throw Error('signed dash');
  const ctx=new OffscreenCanvas(240,220).getContext('2d',{willReadFrequently:true});
  function draw(fn){ctx.clearRect(0,0,240,220);const ok=fn(),px=ctx.getImageData(0,0,240,220).data;let ink=0,white=0;for(let i=0;i<px.length;i+=4)if(px[i+3]){ink++;if(px[i]===255&&px[i+1]===255&&px[i+2]===255)white++;}return {ok,px,ink,white};}
  const rows=Array.from({length:15},(_,i)=>{
   const frame=29+i,a=draw(()=>d.draw(ctx,{frame,x:120,y:170,facing:1})),orig=draw(()=>src.draw(ctx,frame,120,170,1)),rev=draw(()=>d.draw(ctx,{frame,x:120,y:170,facing:-1})),shadow=draw(()=>d.draw(ctx,{frame,x:120,y:170,facing:1},true)),body=d.body({frame,x:120,y:170,facing:1}),mirror=d.body({frame,x:120,y:170,facing:-1});
   return {frame,paint:a.ok,source:a.px.every((v,i)=>v===orig.px[i]),ink:a.ink,white:a.white,shadow:shadow.ok,mirrorInk:rev.ink,body,mirror};
  });
  const trace=dir=>{
   let a=S.enterDidalaDash(d,{id:'didala',actorSymbol:524,pose:'idle',actionState:0,energy:100,x:100,y:570,facing:dir},{dash:true},{alive:true,grounded:true}),rows=[a];
   while(a.frame!==1){a=S.stepDidalaDash(a,{animation:true});rows.push(a);}
   return rows.map(a=>[a.frame,a.x,a.vecX,a.actionState,a.isAllowBeHit,a.isCross,a.isApplyG,a.energy,a.soundFrame]);
  };
  const a=d.audio,c=new OfflineAudioContext(a.numberOfChannels,a.length,a.sampleRate),n=c.createBufferSource();n.buffer=a;n.connect(c.destination);n.start();const pcm=await c.startRendering();
  const result={timing:[d.first,d.cue,d.launch,d.brake,d.idle,d.rawSpeed],sourceMoveOnly:d.sourceMoveOnly,rows,t1:trace(1),t2:trace(-1),noDust:d.dust(1)===null,sound:[pcm.length,pcm.sampleRate,pcm.numberOfChannels,pcm.getChannelData(0).some(v=>Math.abs(v)>.005)]};d.dispose();src.dispose();return {...result,released:!M.isOriginalArcadeCandidateDash(d)&&!d.draw(ctx,{frame:29,x:120,y:170,facing:1})};
 });
 assert.deepEqual(out.timing,[29,30,33,36,44,60]);assert(out.sourceMoveOnly&&out.released&&out.noDust&&!borrowed);
 assert(out.rows.every(r=>r.paint&&r.source&&!r.shadow));assert.deepEqual(out.rows.filter(r=>!r.ink).map(r=>r.frame),[33,34,35]);
 assert(out.rows.filter(r=>[32,36].includes(r.frame)).every(r=>r.ink===r.white&&r.ink>0));
 assert(out.rows.filter(r=>r.body).every(r=>Math.abs(r.body.x+r.mirror.x+r.body.width-240)<1e-8));
 for(const [rows,dir] of [[out.t1,1],[out.t2,-1]]){
  assert.deepEqual(rows.filter(r=>r[2]!==0).map(r=>r[0]),[33,34,35]);assert.equal(rows.find(r=>r[0]===33)[2],dir*60);
  assert.equal(rows.find(r=>r[0]===36)[1],100+dir*90);assert.equal(rows.at(-1)[1],100+dir*90);
  assert(rows.slice(0,-1).every(r=>r[3]===15&&!r[4]&&!r[5]&&!r[6]&&r[7]===80));assert.deepEqual(rows.at(-1).slice(3,8),[0,true,false,true,80]);
  assert.deepEqual(rows.filter(r=>r[8]!==null).map(r=>r[8]),[30]);
 }
 assert.deepEqual(out.sound,[7933,11025,1,true]);
 for(const file of ['manifest.json','actor.png','sound-32.wav']){
  const match='**/assets/stock-didala-dash/'+file;await p.route(match,r=>r.abort());assert(await p.evaluate(async()=>!(await(await import('./original-arcade-candidate-dash.mjs')).loadOriginalArcadeCandidateDash({id:'didala'}))));await p.unroute(match);
 }
 console.log(JSON.stringify(out));
}finally{await b.close();}

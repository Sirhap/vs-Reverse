import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-zy.mjs",root).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalSasukeZySuperBisha:load,isOriginalSasukeZySuperBisha:is}=await import(location.href),s=await load();
  if(!is(s)||is({...s})||s.bullet().symbol!==883||s.bullet().stop!==37||s.bullet().soundFrame!==10)throw Error("Kirin source admission");
  const ctx=new OffscreenCanvas(900,850).getContext("2d",{willReadFrequently:true}),ink=()=>ctx.getImageData(0,0,900,850).data.some((v,i)=>i%4===3&&v>0);
  const r={root:0,kirin:0,body:[],marks:[],pcm:[],spawn:s.bullet().spawn};
  for(let f=692;f<760;f++){
   for(const d of [-1,1]){ctx.clearRect(0,0,900,850);if(!s.draw(ctx,f,450,700,d,f-692)||!ink())throw Error("invisible actor "+f);r.root++;}
   if(s.bodyArea(f,450,700,1))r.body.push(f);if(s.attackArea(f,450,700,1))throw Error("detached hit misattributed to caster");
  }
  for(let f=1;f<=37;f++){
   for(const d of [-1,1]){ctx.clearRect(0,0,900,850);if(!s.drawBullet(ctx,f,450,700,d)||!ink())throw Error("missing Kirin paint "+f);r.kirin++;}
   const a=s.bulletArea(f,450,700,1),b=s.bulletArea(f,450,700,-1);
   if(a){if(!b||Math.abs(a.x+b.x+a.width-900)>1e-8||a.y!==b.y||a.width!==b.width||a.height!==b.height)throw Error("marker mirror");
    if(Math.abs(a.width-133926/65536*1319/20)>1e-8||Math.abs(a.height-483335/65536*810/20)>1e-8)throw Error("native #6 rect");r.marks.push([f,a.label]);}
  }
  if(s.drawBullet(ctx,38,450,700,1)||s.bulletArea(38,450,700,1))throw Error("invented frame after stop");
  const face=s.face("bisha");ctx.clearRect(0,0,900,850);ctx.drawImage(face,0,0);r.opaque=ctx.getImageData(0,0,169,120).data.filter((v,i)=>i%4===3&&v===255).length;
  for(const [f,n,a] of [[701,74198,s.sound(701)],[711,14452,s.sound(711)],["kirin10",91196,s.voice("kirin")]]){
   if(a.length!==n||a.numberOfChannels!==1||a.sampleRate!==22050)throw Error("wrong source PCM");const ac=new OfflineAudioContext(1,n,22050),v=ac.createBufferSource();v.buffer=a;v.connect(ac.destination);v.start();const pcm=(await ac.startRendering()).getChannelData(0);if(!pcm.some(z=>Math.abs(z)>.01))throw Error("silent cue");r.pcm.push([f,n]);
  }
  s.dispose();if(is(s)||s.bullet()||s.bulletArea(10,450,700,1)||s.drawBullet(ctx,20,450,700,1))throw Error("disposed");return r;
 });
 assert.equal(out.root,136);assert.equal(out.kirin,74);assert.equal(out.opaque,17313);assert.deepEqual(out.spawn,[65536,0,0,65536,4998,524]);assert.deepEqual(out.body,Array.from({length:31},(_,i)=>729+i));assert.deepEqual(out.marks,[[10,"cbs1atm"],[11,"cbs1atm"],[12,"cbs1atm"],[20,"cbsatm"],[21,"cbsatm"],[22,"cbsatm"]]);
 for(const path of ["stock-sasuke-zy-super-bisha/manifest.json","stock-sasuke-zy-super-bisha/actor.png","stock-sasuke-zy-ground-bisha/face.png",...["842","847","864"].map(n=>"stock-sasuke-zy-super-bisha/sound-"+n+".wav")]){let n=0;const pat="**/assets/"+path;await p.route(pat,r=>{n++;return r.abort()});assert(await p.evaluate(async()=>!(await(await import(location.href)).loadOriginalSasukeZySuperBisha())));assert(n);await p.unroute(pat);}
 console.log(JSON.stringify({...out,refusals:6}));
}finally{await b.close();}

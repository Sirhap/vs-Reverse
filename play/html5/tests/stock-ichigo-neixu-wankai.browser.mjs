import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),url=new URL(process.env.BVN_PREVIEW_URL);
try{const p=await b.newPage();await p.goto(new URL("core/original-stock-ichigo-neixu-transform.mjs",url).href);const result=await p.evaluate(async()=>{
 const R=await import("./original-stock-ichigo-neixu-transform.mjs"),s=await R.loadOriginalNeixuWanKai(),c=new OffscreenCanvas(800,600).getContext("2d");if(!R.isOriginalNeixuWanKai(s))throw Error("source not verified");
 const rows=[[729,Array.from({length:99},(_,i)=>1261+i)],[1055,[1,...Array.from({length:9},(_,i)=>10+i),...Array.from({length:25},(_,i)=>38+i),...Array.from({length:58},(_,i)=>989+i)]]],n=[];let blend=0;
 const old=c.drawImage;c.drawImage=function(...a){if(this.globalCompositeOperation==="screen")blend++;return old.apply(this,a);};
 for(const [id,frames] of rows)for(const f of frames)for(const d of [-1,1]){
  c.clearRect(0,0,800,600);if(!s.draw(c,id,f,400,420,d,f%12))throw Error("source cel");let n0=0;const data=c.getImageData(0,0,800,600).data;for(let i=3;i<data.length;i+=4)if(data[i])n0++;n.push(n0);
 }
 const r=s.bodyArea(1055,1,400,420,1),l=s.bodyArea(1055,1,400,420,-1),pcm=[1263,1305,1309,991,993].map(f=>{const a=s.sound(f);return [a.sampleRate,a.length,a.numberOfChannels]});if(s.bodyArea(729,1261,400,420,1)||s.bodyArea(1055,989,400,420,1)||Math.abs(l.x+l.width+r.x-800)>1e-6)throw Error("source body");
 s.dispose();return {draws:n.length,min:Math.min(...n),blend,pcm,body:r,retired:!R.isOriginalNeixuWanKai(s)};
 });console.log(JSON.stringify(result));assert(result.retired&&result.draws===384&&result.min>0&&result.blend===88);assert.deepEqual(result.pcm,[[22050,32512,1],[22050,8261,1],[22050,68497,1],[22050,29372,1],[11025,17280,1]]);
 for(const f of ["stock-ichigo-neixu-wankai/manifest.json","stock-ichigo-neixu-wankai/actor.png","stock-ichigo-zero-transform/air.png","stock-ichigo-neixu-motion/sound-130.wav","stock-ichigo-neixu-motion/sound-710.wav","stock-ichigo-neixu-wankai/sound-725.wav","stock-ichigo-neixu-wankai/sound-728.wav","stock-ichigo-neixu-wankai/sound-6.wav"]){const q="**/assets/"+f;await p.route(q,r=>r.abort());assert(await p.evaluate(async()=>await(await import("./original-stock-ichigo-neixu-transform.mjs")).loadOriginalNeixuWanKai()===null),f);await p.unroute(q);}console.log(JSON.stringify({missing:8}));
}finally{await b.close();}

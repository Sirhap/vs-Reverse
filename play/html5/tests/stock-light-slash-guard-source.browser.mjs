import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert.equal(url.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
const p=await b.newPage();await p.goto(new URL("core/original-stock-light-slash-guard.mjs",url).href);
const q=await p.evaluate(async()=>{const {loadOriginalStockLightSlashGuard:l,isOriginalStockLightSlashGuard:is}=await import(location.href),a=await l();if(!is(a)||is({...a}))throw Error("source");
 const g=new OffscreenCanvas(400,400).getContext("2d"),r=[];for(let f=1;f<=14;f++){g.clearRect(0,0,400,400);const {image,cell:c}=a.read(f);g.drawImage(image,c.sx,c.sy,c.sw,c.sh,200+c.x,200+c.y,c.sw,c.sh);let n=0,h=0;const d=g.getImageData(0,0,400,400).data;for(let i=3;i<d.length;i+=4){n+=d[i]>0;h=(Math.imul(h,31)^(d[i]|d[i-1]<<8|d[i-2]<<16|d[i-3]<<24))>>>0;}if(!n)throw Error("missing Fx pixels");r.push(h);}
 const o={r,pcm:a.audio.length,rate:a.audio.sampleRate,end:a.read(15)};a.dispose();if(is(a)||a.read(1))throw Error("disposed");return o;});
 assert.equal(q.end,null);assert.equal(q.pcm,13750);assert.equal(q.rate,22050);for(let i=0;i<q.r.length;i+=2)assert.equal(q.r[i],q.r[i+1]);assert.equal(new Set(q.r).size,7);
 for(const f of ["guard-603.png","sound-2.wav","manifest.json"]){await p.route("**/assets/zhao3-contact-fx/"+f,r=>r.abort());assert.equal(await p.evaluate(async()=>await(await import(location.href)).loadOriginalStockLightSlashGuard()),null);await p.unroute("**/assets/zhao3-contact-fx/"+f);}
 console.log(JSON.stringify(q));
}finally{await b.close();}

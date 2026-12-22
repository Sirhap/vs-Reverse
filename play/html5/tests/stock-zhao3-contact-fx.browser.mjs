// Asset/renderer seam; match admission is covered by the Mode22 input replay.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
  const p=await browser.newPage();
  await p.goto(new URL("offline-shell.txt",url).href);
  await p.mouse.click(5,5);
const result=await p.evaluate(async base=>{const m=await import(new URL("core/original-zhao3-contact-fx.mjs",base)),fx=await import(new URL("core/stock-zhao3-contact-fx.mjs",base));
const pack=await m.loadOriginalZhao3ContactFx();if(!pack)throw Error("load failed");const rows=[];
for(const [effectClass,kind,hitType] of [["XG_kan2","hit",1],["XG_qdjx","hit",3],["XG_fykan","block",1],["XG_fyqx","block",3]]){
const played=[];const sound=new AudioContext();await sound.resume();
const x=fx.createZhao3ContactFx(pack,{random:()=>.5,playSound(id){const src=sound.createBufferSource();src.buffer=pack.audio[id];src.connect(sound.destination);src.start();played.push(id);}});
const c={attacker:"p2",target:"p1",kind,hitType,effectClass,hitCenter:{x:250,y:250},effectFacing:-1};if(!x.begin(c)||x.begin(c))throw Error("admission");
const canvas=document.createElement("canvas");canvas.width=500;canvas.height=500;const ctx=canvas.getContext("2d",{willReadFrequently:true});
const first=x.read()[0],shine=x.shine(),pixels=[];let shake;
for(let i=0;x.read().length;i++){if(i>30)throw Error("lifetime");ctx.clearRect(0,0,500,500);x.draw(ctx);pixels.push(ctx.getImageData(0,0,500,500).data.some((v,i)=>i%4===3&&v>0));x.advance(true);if(i===0)shake=x.shiftY();}
await sound.close();rows.push([first.symbol,played[0],shine,shake,first.rotation,first.facing,pixels.length,pixels.filter(Boolean).length]);}
const extra=pack.audio[31].length;pack.dispose();return {rows,extra};},url.href);
console.log(JSON.stringify(result));assert.deepEqual(result.rows,[[519,27,0,0,180,1,9,9],[651,9,.2,6,180,1,16,16],[603,2,0,0,0,-1,14,14],[554,26,.1,6,0,-1,19,11]]);assert.equal(result.extra,30848);
}finally{await browser.close();}

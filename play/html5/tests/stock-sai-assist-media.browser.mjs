import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("assets/stock-sai-assist/timeline.json",url).href);
 const result=await p.evaluate(async base=>{
  const {loadStockSaiMedia}=await import(new URL("core/original-stock-sai-assist.mjs",base)),pack=await loadStockSaiMedia();if(!pack)throw Error("Missing Sai pack");
  const cv=document.createElement("canvas");cv.width=520;cv.height=1200;const ctx=cv.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(pack.atlas,0,0);const rgba=[];
  for(const [id,d] of Object.entries(pack.cells)){
   const [x,y,w,h]=d.rect,bytes=ctx.getImageData(x,y,w,h).data;for(let i=0;i<bytes.length;i+=4)if(bytes[i+3]!==255)bytes.fill(0,i,i+3);const sum=await crypto.subtle.digest("SHA-256",bytes);
   rgba.push([+id,Array.from(new Uint8Array(sum),n=>n.toString(16).padStart(2,"0")).join(""),d.rgba]);
  }
  const a=new AudioContext({sampleRate:11025});const clip=await a.decodeAudioData(pack.audio[30].slice(0));
  const src=a.createBufferSource();src.buffer=clip;src.connect(a.destination);src.start();
  const result={rgba,clip:[clip.length,clip.numberOfChannels,clip.sampleRate],range:pack.frames.ink.filter(x=>x?.marker).length,blank:pack.frames.ink.slice(22)};
  pack.dispose();await a.close();return result;
 },url.href);
 assert.deepEqual(result.clip,[16632,1,11025]);assert.equal(result.range,16);assert.deepEqual(result.blank,Array(4).fill(null));
 assert.equal(result.rgba.length,13);// Canvas may round straight-alpha RGB when unpremultiplying. Pin all alpha and all opaque RGB.
 const expected={"2":"3fd826e5f066dd4eb6cdf48e70d3c4915cf62f8356794b5815c129e3e25a1f0b","4":"82de121fb0b127e910498c4896d308f440ef44104f08294db36771da75644f4e","6":"559a15cc65ee0d0ac0f3992121f804dccbbe7b0ef36f270506b0d412dec7dfc1","8":"5710196d7707d91bbfc91d6b3bd0824997f87a24eb286e2179325c3bc812dd42","10":"ebf1772088b9db839f1314c779485c3e8aab8c2f75b7396307ea41088d0156b1","14":"742ebd745acb4ffdf4a72e5c7b89f696b8d00b2559ac9b5d5b866a7a17bb5a18","16":"68779a269195529e3438f8cae2ad39c0b38d24454a7d1054c95463ee8abefffc","18":"b80dc9894be9d8eabf423ac6c1ad276db8027b7768770f3ecbb24493bae9e217","20":"77e7bafef615563a28e523af09e7b5e7cac356c082ded62a6e68c440eab9b207","22":"ad24759631eee353006ad998a195bbeb9133d16ab41525ec28cc353ace783878","24":"63c3c828c14b93e0ae71df3df43bfde542956533429ae06b9e12b2b4ee62eefd","26":"467aa066bb589b0619297854c892cc161ad90ecdf9a0cd787979c3c13a224829","28":"1855c70f2dcd79a0d076e3cf2bf95ae512a2438046427a2a69b3195228e4a58a"};for(const [id,r] of result.rgba)assert.equal(r,expected[id],"Original shape #"+id);
 console.log(JSON.stringify({leaves:13,inkMarkerFrames:16,samples:result.clip}));
}finally{await b.close();}

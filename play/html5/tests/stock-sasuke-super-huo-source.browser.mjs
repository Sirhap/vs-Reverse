import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const get=async()=>{const q=await b.newPage({serviceWorkers:"block"});await q.goto(new URL("core/original-stock-sasuke-super-huo.mjs",root).href);return q;},p=await get();
 const r=await p.evaluate(async()=>{
  const {loadOriginalSasukeSuperHuo:load,isOriginalSasukeSuperHuo:is}=await import(location.href),s=await load();if(!is(s))throw Error("source");
  const m=await(await fetch("../assets/stock-sasuke-super-huo/manifest.json")).json(),img=await createImageBitmap(await(await fetch("../assets/stock-sasuke-super-huo/huo.png")).blob()),mk=()=>new OffscreenCanvas(1000,800).getContext("2d",{willReadFrequently:true}),a=mk(),b=mk();
  let paints=0;const hits=[];
  for(const d of [-1,1])for(let f=1;f<=35;f++){
   a.clearRect(0,0,1000,800);b.clearRect(0,0,1000,800);a.imageSmoothingEnabled=b.imageSmoothingEnabled=false;
   const drawn=s.draw(a,f,500,550,d);if(f>=31){if(drawn)throw Error("source absent child");continue;}
   const c=m.cells[m.frames[f-1]],[sx,sk0,sk1,sy,x,y]=m.matrix;
   b.save();b.translate(500,550);b.scale(d,1);b.transform(sx/65536,sk0/65536,sk1/65536,sy/65536,x/20,y/20);b.drawImage(img,...c.crop,c.x,c.y,c.width,c.height);b.restore();
   const px=a.getImageData(0,0,1000,800).data,ref=b.getImageData(0,0,1000,800).data;if(!drawn||!px.some((v,i)=>i%4===3&&v)||!px.every((v,i)=>v===ref[i]))throw Error("layer rotation "+f);paints++;
   const ar=s.area(f,500,550,d);if(ar){const w=173160*1319/65536/20;if(Math.abs(ar.x-(500+(d===1?251/20:-251/20-w)))>1e-9||Math.abs(ar.width-w)>1e-9||Math.abs(ar.height-256787*810/65536/20)>1e-9)throw Error("source matrix");if(d===1)hits.push(f);}
  }
  if(s.area(14,500,550,1)||s.draw(a,36,500,550,1))throw Error("child boundary");s.dispose();if(is(s)||s.draw(a,1,500,550,1))throw Error("dispose");img.close();return {paints,hits};
 });
 assert.deepEqual(r,{paints:60,hits:[3,4,5,6,7,8]});
 for(const path of ["manifest.json","huo.png"]){const q=await get();await q.route(new URL("assets/stock-sasuke-super-huo/"+path,root).href,r=>r.abort());assert.equal(await q.evaluate(async()=>(await import(location.href)).loadOriginalSasukeSuperHuo()),null,path);await q.close();}
 console.log(JSON.stringify(r));
}finally{await b.close();}

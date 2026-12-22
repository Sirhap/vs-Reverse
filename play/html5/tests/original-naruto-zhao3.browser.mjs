import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(base.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  for(const reject of [null,"naruto.png","sound-115.wav"]){
    const ctx=await browser.newContext({serviceWorkers:"block"}),p=await ctx.newPage();
    if(reject)await ctx.route("**/naruto-zhao3/"+reject,r=>r.fulfill({status:200,body:"wrong content",
      contentType:reject.endsWith(".png")?"image/png":"audio/wav"}));
    assert((await p.goto(new URL("index.html",base).href)).ok());
    const result=await p.evaluate(async()=>{
      const api=await import("./core/original-naruto-zhao3.mjs"),pack=await api.loadOriginalNarutoZhao3();
      if(!pack)return null;
      const c=document.createElement("canvas");c.width=80;c.height=100;const g=c.getContext("2d");
      const visible=[];
      for(let n=490;n<=510;n++){
        const r=pack.frame(n);
        g.clearRect(0,0,c.width,c.height);
        g.drawImage(pack.image,r.sx,r.sy,r.sw,r.sh,35+r.x,89+r.y,r.width,r.height);
        visible.push(g.getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0));
      }
      const a=[494,495,503,505].map(n=>{const k=pack.frame(n).soundId,b=pack.sound(k);
        return [k,b.length,b.sampleRate,b.numberOfChannels,b.getChannelData(0).some(v=>v!==0)];});
      const hits=[495,496,498,499,503,504,505,506].map(n=>pack.frame(n).hit?.power??0);
      pack.dispose();return {painted:visible.filter(Boolean).length,hits,a,disposed:!api.isOriginalNarutoZhao3(pack)&&pack.frame(490)===null};
    });
    if(reject)assert.equal(result,null);
    else{
      assert.deepEqual(result,{painted:21,hits:[0,30,30,0,0,60,60,0],
        a:[[84,8064,22050,2,true],[58,8064,44100,1,true],[84,8064,22050,2,true],[115,8261,22050,1,true]],disposed:true});
      console.log(JSON.stringify(result));
    }
    await ctx.close();
  }
}finally{await browser.close();}

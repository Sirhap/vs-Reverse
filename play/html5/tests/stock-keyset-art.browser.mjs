// Media seam only, not key remapping behavior.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const page=await browser.newPage();
  await page.goto(new URL("offline-shell.txt",url).href);
  const result=await page.evaluate(async base=>{
    const {loadOriginalStockKeyset,isVerifiedOriginalStockKeyset}=await import(new URL("core/original-stock-keyset.mjs",base));
    const p=await loadOriginalStockKeyset();if(!isVerifiedOriginalStockKeyset(p))throw Error("original resource unavailable");
    const cv=document.createElement("canvas");cv.width=800;cv.height=600;const ctx=cv.getContext("2d",{willReadFrequently:true});
    const row=a=>[a.x,a.y,a.image.width,a.image.height];
    const a=p.keyset,d=p.dialog;ctx.drawImage(a.image,a.x,a.y);const at=(x,y)=>[...ctx.getImageData(x,y,1,1).data];
    const outside=at(15,100);const placed=ctx.getImageData(0,213,800,387).data.some((v,i)=>i%4===3&&v);
    ctx.drawImage(d.image,d.x,d.y);const backdrop=at(15,100);
    const man=[];
    for(const frame of [1,15,25,35]){
      ctx.clearRect(0,0,800,600);if(!p.paintMan(ctx,frame))throw Error("missing original man frame");
      const pix=ctx.getImageData(0,0,800,600).data;man.push(pix.some((v,i)=>i%4===3&&v>0));
    }
    const k=Object.keys(p.codes);let pixels=0;
    for(const key of k){
      const name=p.codes[key],c=p.word(name,{key:true});ctx.clearRect(0,0,800,600);
      if(!p.drawWord(ctx,name,0,0,{key:true}))throw Error("missing original key "+name);
      const rgba=ctx.getImageData(0,0,c.width,c.height).data;let visible=0;
      for(let n=0;n<rgba.length;n+=4){
        if(rgba[n+3]){visible++;if(rgba[n]!==rgba[n+1]||rgba[n]!==rgba[n+2])throw Error("key lost original grayscale");}
      }
      if(!visible)throw Error("empty key "+name);pixels+=visible;
    }
    const labels=Object.keys(p.words);const colors=labels.map(word=>{
      ctx.clearRect(0,0,800,600);p.drawWord(ctx,word,0,0);
      const r=ctx.getImageData(0,0,p.word(word).width,44).data;
      return r.some((v,i)=>i%4===0&&v!==r[i+2]&&r[i+3]>0);
    });
    const report={man,keyset:row(a),dialog:row(d),outside,placed,backdrop,k:k.length,words:labels.length,
      distinct:Object.keys(p.keyNames).length,allColor:colors.every(Boolean),n0:p.codes[48],o:p.codes[79],space:p.codes[32]??null,pixels,
      gate:p.word("__proto__")===null,anchors:p.anchors.keys.map(q=>[q.x,q.y])};
    p.dispose();if(p.word("UP")||isVerifiedOriginalStockKeyset(p))throw Error("stale keyset pack");
    return report;
  },url.href);
  assert.deepEqual(result.man,[false,true,true,true]);assert.deepEqual(result.keyset,[0,213,800,387]);assert.deepEqual(result.dialog,[0,0,800,600]);
  assert.deepEqual(result.outside,[0,0,0,0]);assert(result.placed&&result.backdrop[3]>0);
  assert.equal(result.k,56);assert.equal(result.distinct,55);assert.equal(result.words,15);assert(result.allColor);
  assert(result.pixels>15000&&result.gate);assert.deepEqual([result.n0,result.o,result.space],["O","O",null]);
  assert.deepEqual(result.anchors,[[164.6,335],[167.1,558.55],[51.05,445.55],[279.1,443.05],[509.65,524.1],
    [614.1,493.15],[720.3,465.55],[443.1,419.55],[548.2,389],[651.2,360.55]]);
  console.log(JSON.stringify(result));
}finally{await browser.close();}

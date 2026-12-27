import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(root.hostname,"127.0.0.1");const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-guard.mjs",root).href);
 const r=await p.evaluate(async()=>{
  const {loadOriginalStockSasukeGuard:l,isOriginalStockSasukeGuard:is}=await import(location.href),pack=await l();if(!is(pack)||is({...pack}))throw Error("signed guard pack");
  const ctx=new OffscreenCanvas(300,300).getContext("2d",{willReadFrequently:true}),result=[];
  for(const d of [-1,1]){const seen=[];for(let f=780;f<=797;f++){ctx.clearRect(0,0,300,300);if(!pack.draw(ctx,f,150,200,d))throw Error("missing source frame");
    const data=ctx.getImageData(0,0,300,300).data,rect=pack.body(f);let pixels=0,hash=0;for(let i=0;i<data.length;i+=4){if(data[i+3])pixels++;hash=(Math.imul(hash,33)^((data[i]<<24)|(data[i+1]<<16)|(data[i+2]<<8)|data[i+3]))>>>0;}
    if(!pixels||Math.abs(rect.width-21.665001678466798)>1e-7)throw Error("native BDMN");
    seen.push([f,pixels,hash]);}
   if(pack.draw(ctx,798,0,0,d)||pack.draw(ctx,779,0,0,d)||pack.draw(ctx,780,0,0,0)||pack.body(798))throw Error("overscope");
   result.push({d,seen});
  }
  pack.dispose();if(is(pack)||pack.body(780))throw Error("disposed signature");return result;
 });for(const row of r){assert.equal(row.seen.length,18);assert.equal(row.seen[0][2],row.seen[1][2]);assert.notEqual(row.seen[0][2],row.seen[2][2]);assert.equal(row.seen[2][2],row.seen[5][2]);assert.equal(row.seen[0][2],row.seen[17][2]);}
 for(const file of ["manifest.json","guard.png"]){await p.route("**/assets/stock-sasuke-guard/"+file,x=>x.abort());assert.equal(await p.evaluate(async()=>await(await import(location.href)).loadOriginalStockSasukeGuard()),null);await p.unroute("**/assets/stock-sasuke-guard/"+file);}
 console.log(JSON.stringify(r.map(({d,seen})=>({d,cells:[seen[0],seen[2]],frames:seen.length}))));
}finally{await b.close();}

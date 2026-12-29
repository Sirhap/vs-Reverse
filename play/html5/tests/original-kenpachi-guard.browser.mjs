import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/original-stock-kenpachi.mjs",process.env.BVN_PREVIEW_URL).href);
 const record=await p.evaluate(async()=>{const m=await import("./original-stock-kenpachi.mjs"),g=await m.loadOriginalKenpachiGuard();if(!m.isOriginalKenpachiGuard(g)||m.isOriginalKenpachiGuard({...g}))throw Error("identity");
 const c=new OffscreenCanvas(300,240).getContext("2d",{willReadFrequently:true}),classes=[],unique=[];
 for(let f=1036;f<1060;f++){c.clearRect(0,0,300,240);if(!g.draw(c,f,150,180,1)||g.attackLabel(f)!==null||g.sound(f)!==null)throw Error("authored silent defence "+f);
 const v=c.getImageData(0,0,300,240).data;if(!v.some((n,i)=>i%4===3&&n>0))throw Error("blank defence");let k=unique.findIndex(p=>p.every((n,i)=>n===v[i]));if(k<0){k=unique.length;unique.push(v);}classes.push(k);
 for(const d of [-1,1]){const r=g.bodyArea(f,150,180,d),x0=-13/20-281/20,x1=x0+(1319/20)*(26443/65536),y0=-478/20+(-797/20)*(65582/65536),y1=y0+(810/20)*(101731/65536)*(65582/65536);
 const exp=[150+Math.min(x0*d,x1*d),180+y0,x1-x0,y1-y0];if([r.x,r.y,r.width,r.height].some((v,i)=>Math.abs(v-exp[i])>1e-8))throw Error("BDMN "+f);}}
 g.dispose();if(m.isOriginalKenpachiGuard(g))throw Error("not disposed");return {classes,unique:unique.length};});
 assert.equal(record.unique,2);assert.equal(record.classes[0],0);assert.equal(record.classes[3],1);assert.equal(record.classes[7],0);
 for(const tail of ["manifest.json","actor.png"]){let count=0;const pat="**/stock-kenpachi-guard/"+tail;await p.route(pat,r=>{count++;return r.abort();});assert.equal(await p.evaluate(async()=>await(await import("./original-stock-kenpachi.mjs")).loadOriginalKenpachiGuard()),null);assert(count);await p.unroute(pat);}console.log(JSON.stringify(record));
}finally{await b.close();}

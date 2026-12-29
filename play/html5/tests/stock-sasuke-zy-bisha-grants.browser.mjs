import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert.equal(url.hostname,"127.0.0.1");
const br=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const page=await br.newPage();await page.goto(new URL("core/stock-sasuke-zy-bisha.mjs",url).href);
 const r=await page.evaluate(async()=>{
  const l=await import("./original-stock-sasuke-zy.mjs"),{enterSasukeZyBisha:enter}=await import(location.href),{enterSasukeZyFirstJ:j,stepSasukeZyFirstJ:js}=await import("./stock-sasuke-zy-first-j.mjs");
  const {enterSasukeZyGroundU:u,stepSasukeZyGroundU:us}=await import("./stock-sasuke-zy-ground-u.mjs"),{enterSasukeZyUpJ:wj,stepSasukeZyUpJ:wjs}=await import("./stock-sasuke-zy-up-j.mjs"),{enterSasukeZyDownJ:sj,stepSasukeZyDownJ:sjs}=await import("./stock-sasuke-zy-down-j.mjs"),{enterSasukeZyUpU:wu,stepSasukeZyUpU:wus}=await import("./stock-sasuke-zy-up-u.mjs");
  const entry={firstJ:await l.loadOriginalSasukeZyFirstJ()};for(const n of ["GroundBisha","UpperBisha","Chain","GroundU","UpJ","DownJ","UpU"])entry["zy"+n]=await l["loadOriginalSasukeZy"+n]();
  const a={id:"sasuke_zy",actorSymbol:966,slot:"p2",alive:true,grounded:true,pose:"idle",active:"move",actionState:0,frame:1,x:700,y:570,qi:300,facing:-1,vecX:0,vecY:0},opt={alive:true,grounded:true,animation:true,chainPack:entry.zyChain},results=[];
  const measure=(s,active,key,fn,lo,hi,expect)=>{for(let f=s.frame;f<=hi;f++){
   if(s.frame===lo-1||s.frame>=lo){const host={...a,...s,active,[key]:s};const check=i=>!!enter(entry,host,i);const found=[check({super:true}),check({super:true,up:true}),check({super:true,down:true})];
    const clone={...host,[key]:{...s}};if(enter(entry,clone,{super:true})||enter(entry,clone,{super:true,up:true}))throw Error("unowned grant");
    results.push([key,s.frame,found]);}
   s=fn(s);
  }return s;};
  const j1=j(a,{attack:true},opt),j2=measure(j1,"candidate-j","candidateJ",s=>js(s,{...opt,input:s.frame===140?{attack:true}:{}}),139,140);
  const j3=measure(j2,"candidate-j","candidateJ",s=>js(s,{...opt,input:s.frame===161?{attack:true}:{}}),160,161);
  measure(j3,"candidate-j","candidateJ",s=>js(s,{...opt,input:{}}),193,201);
  for(const [name,pack,make,step,payload,lo,hi] of [
    ["UpJ",entry.zyUpJ,wj,wjs,{attack:true,up:true},230,239],["DownJ",entry.zyDownJ,sj,sjs,{attack:true,down:true},266,271],["GroundU",entry.zyGroundU,u,us,{skill:true},327,342],["UpU",entry.zyUpU,wu,wus,{skill:true,up:true},439,452]]){
   const k="zy"+name,active="zy-"+name.replace(/([A-Z])/g,(_,c)=>"-"+c.toLowerCase()).slice(1);
   measure(make(pack,a,payload,opt),active,k,s=>step(pack,s,opt),lo,hi);
  }
  return results;
 });
 assert(r.length>60);for(const [key,f,got] of r){let n=false,u=false;if(key==="candidateJ"){n=f>=139&&f<=140||f>=160&&f<=161;u=f>=193&&f<201;}if(key==="zyGroundU")n=f>=327;if(key==="zyUpJ")u=f>=230&&f<239;if(key==="zyDownJ")u=f>=266&&f<271;if(key==="zyUpU"){n=f>=439;u=f>=443;}assert.deepEqual(got,[n,u,false],key+f);}
 console.log(JSON.stringify({checks:r.length,admitted:r.filter(x=>x[2].some(Boolean)).length}));
}finally{await br.close();}

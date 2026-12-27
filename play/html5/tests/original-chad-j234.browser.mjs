import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage(),external=[],errors=[];p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await p.goto(new URL("core/original-stock-chad.mjs",url).href);
 const res=await p.evaluate(async()=>{const M=await import("./original-stock-chad.mjs"),g=await M.loadOriginalChadJ234();if(!M.isOriginalChadJ234(g)||M.isOriginalChadJ234({...g}))throw Error("identity");
  const c=document.createElement("canvas");c.width=800;c.height=600;const x=c.getContext("2d",{willReadFrequently:true});
  const samples=[],areas=[],pictures=[];for(const f of [181,182,201,202,226,227]){const a=g.attackArea(f,400,350,1),z=g.attackArea(f,400,350,-1);areas.push([f,a.width,a.height,a.x+z.x+a.width]);}
  const alpha=()=>x.getImageData(0,0,800,600).data.filter((_,i)=>i%4===3);
  for(const f of [181,193,201,225,226,227]){x.clearRect(0,0,800,600);if(!g.draw(x,f,400,350,1))throw Error("frame");const a=alpha();x.clearRect(0,0,800,600);g.draw(x,f,400,350,-1);const z=alpha();let diff=0,n=0;for(let i=0;i<a.length;i++){if(a[i])n++;if(a[i]!==z[i+799-2*(i%800)])diff++;}pictures.push([f,n,diff]);}
  for(const f of [181,201,225,2251]){let a=g.sound(f);samples.push([f,a.length,a.sampleRate,a.numberOfChannels]);}
  const absent=[178,183,203,228].map(f=>g.attackArea(f,400,350,1));g.dispose();if(M.isOriginalChadJ234(g)||g.sound(181))throw Error("not revoked");return {samples,areas,pictures,absent};
 });
 assert.deepEqual(res.samples,[[181,8064,44100,1],[201,8064,44100,1],[225,8064,44100,1],[2251,8261,22050,2]]);
 assert(res.areas.every(r=>r[1]>0&&r[2]>0&&Math.abs(r[3]-800)<1e-8));assert(res.pictures.every(r=>r[1]>100&&r[2]===0));assert(res.absent.every(v=>v===null));
 for(const asset of ["manifest.json","actor.png","sound-114.wav","sound-56.wav","sound-57.wav"]){const route="**/assets/stock-chad-j234/"+asset;let n=0;await p.route(route,r=>{n++;return r.abort();});assert(await p.evaluate(async()=>!(await(await import("./original-stock-chad.mjs")).loadOriginalChadJ234())),asset);assert(n);await p.unroute(route);}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify(res));
}finally{await b.close();}

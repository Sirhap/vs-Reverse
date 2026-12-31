// Ordinary #566 砍技2 / 砍技21 signed source.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright'),url=new URL(process.env.BVN_PREVIEW_URL);
assert(['localhost','127.0.0.1'].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:'block'}),external=[];
 await page.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue(): (external.push(r.request().url()),r.abort()));
 await page.goto(new URL('core/original-stock-itachi.mjs',url).href);
 const r=await page.evaluate(async()=>{
  const M=await import('./original-stock-itachi.mjs'),q=await M.loadOriginalItachiUpJ();
  if(!M.isOriginalItachiUpJ(q)||M.isOriginalItachiUpU(q)||M.isOriginalItachiUpJ({...q}))throw Error('source');
  const c=document.createElement('canvas');c.width=480;c.height=420;const g=c.getContext('2d',{willReadFrequently:true});
  const draw=g.drawImage.bind(g),clip=g.clip.bind(g),markers=[],pixels=[],layers=[],clips=[],shades=[];
  g.drawImage=function(...args){layers[layers.length-1]++;shades.push(this.filter);draw(...args);};
  g.clip=function(...args){clips[clips.length-1]++;clip(...args);};
  for(let f=412;f<=472;f++){
   if(f>=440&&f<451){if(q.draw(g,f,240,245,1))throw Error('gap');continue;}
   g.clearRect(0,0,c.width,c.height);layers.push(0);clips.push(0);
   if(!q.draw(g,f,240,245,f%2?1:-1)||!!q.bodyArea(f,0,0,1)!==(f<440))throw Error('root '+f);
   const h=q.attackArea(f,0,0,1);if(h)markers.push([f,h,q.attackArea(f,0,0,-1)]);
   const data=g.getImageData(0,0,c.width,c.height).data;
   pixels.push(data.filter((v,i)=>i%4===3&&v).length);
   if(f>=457&&f<=466&&data.some((v,i)=>i%4!==3&&v))throw Error('black');
  }
  const samples=[414,452,453,465].map(f=>{const a=q.sound(f);return [a.length,a.numberOfChannels,a.sampleRate];});
  q.dispose();return {layers,clips,markers,pixels,samples,dim:shades.filter(s=>s==='brightness(0.5)').length,retired:!q.draw(g,414,0,0,1)&&!q.sound(414)&&!M.isOriginalItachiUpJ(q)};
 });
 console.log(JSON.stringify(r));
 assert.equal(r.layers.length,50);assert.equal(r.dim,23);
 assert.deepEqual(r.clips,r.layers.map((v,i)=>i>=34&&i<44?7:0));
 assert.deepEqual(r.layers,r.clips.map(v=>v||1));
 assert.deepEqual(r.markers.map(x=>x[0]),[462,463,464]);
 const k=65628/65536,near=(x,y)=>assert(Math.abs(x-y)<1e-7);
 for(const [,h,m] of r.markers){
  near(h.x,-1207/20*k+.4);near(h.y,-1698/20*k-23.25);
  near(h.width,65.95*124544/65536*k);near(h.height,40.5*222724/65536*k);near(m.x,-h.x-h.width);near(m.y,h.y);
 }
 assert.deepEqual(r.samples,[12672,6086,16632,3544].map(n=>[n,1,11025]));
 assert(r.retired&&r.pixels[39]>0&&r.pixels.slice(0,34).every(Boolean)&&r.pixels.slice(44).every(Boolean));
 for(const file of ["manifest.json","actor.png","sound-243.wav","sound-72.wav","sound-142.wav","sound-263.wav"]){
  const match=`**/assets/stock-itachi-up-j/${file}`;
  await page.route(match,async r=>{const response=await r.fetch(),body=await response.body();body[10]^=1;await r.fulfill({response,body});});
  assert(await page.evaluate(async()=>!(await (await import("./original-stock-itachi.mjs")).loadOriginalItachiUpJ())),file);
  await page.unroute(match);
 }
 assert.deepEqual(external,[]);
}finally{await b.close();}

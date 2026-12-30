// Ordinary #566 招3 F300–323, independent #178 projectile signed source.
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
  const M=await import('./original-stock-itachi.mjs'),q=await M.loadOriginalItachiUpU();
  if(!M.isOriginalItachiUpU(q)||M.isOriginalItachiNeutralU(q)||M.isOriginalItachiUpU({...q}))throw Error('source');
  const c=document.createElement('canvas');c.width=1200;c.height=600;document.body.replaceChildren(c);const g=c.getContext('2d',{willReadFrequently:true}),draw=g.drawImage.bind(g),seen=[];
  g.drawImage=function(im,...args){const m=this.getTransform();seen.push([this.filter,m.a,m.d,args[1],args[2],im.width,im.height]);return draw(im,...args);};
  const roots=[],children=[],markers=[];
  for(let f=300;f<=323;f++){
   const x=72+(f-300)%8*135,y=100+Math.floor((f-300)/8)*100,dir=f%2?1:-1;seen.length=0;
   if(!q.draw(g,f,x,y,dir)||seen.length!==1||q.attackArea(f,x,y,dir))throw Error('root '+f);
   roots.push([f,seen[0],q.bodyArea(f,x,y,dir)]);
  }
  for(let f=1;f<=12;f++){
   const x=80+(f-1)%6*175,y=425+Math.floor((f-1)/6)*95,dir=f%2?1:-1;seen.length=0;
   if(!q.drawFire(g,f,x,y,dir)||seen.length>1)throw Error('child '+f);
   children.push([f,seen[0]??null]);const m=q.fireMarker(f);if(m)markers.push([f,m]);
  }
  const pcm=[];for(const [f,id] of [[301,128],[303,113]]){const s=q.sound(f),ref=await new OfflineAudioContext(1,1,11025).decodeAudioData(await (await fetch('../assets/stock-itachi-chain/sound-'+id+'.wav')).arrayBuffer());let error=0;for(let i=0;i<s.length;i++)error=Math.max(error,Math.abs(s.getChannelData(0)[i]-ref.getChannelData(0)[i]));const ac=new OfflineAudioContext(1,s.length,s.sampleRate),n=ac.createBufferSource();n.buffer=s;n.connect(ac.destination);n.start();const o=await ac.startRendering();pcm.push([f,o.length,o.sampleRate,o.numberOfChannels,error,o.getChannelData(0).some(x=>Math.abs(x)>.005)]);}
  let visible=0;for(let i=3,px=g.getImageData(0,0,c.width,c.height).data;i<px.length;i+=4)if(px[i])visible++;
  q.dispose();return {roots,children,markers,pcm,visible,retired:!M.isOriginalItachiUpU(q)&&!q.drawFire(g,1,0,0,1)&&!q.fireMarker(1)&&!q.sound(301)};
 });
 const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' vs '+b);assert(r.retired&&r.visible>8000&&r.roots.length===24);for(const [f,a,body] of r.roots){assert(body&&a[0]==='none'&&a[5]===82&&a[6]===332);near(Math.abs(a[1]),65628/65536);near(a[2],65628/65536);}
 assert.deepEqual(r.children.filter(x=>x[1]===null).map(x=>x[0]),[8,10,12]);assert.deepEqual(r.markers.map(x=>x[0]),[1,2]);for(const [f,m] of r.markers){near(m.localX,-2.6);near(m.localY,-41.5);near(m.outerX,.4);near(m.outerY,-23.25);near(m.rect.x,-2.6*65628/65536+2.6);near(m.rect.y,-41.5*65628/65536+41.5);near(m.rect.width,46*65628/65536);near(m.rect.height,45*65628/65536);}
 assert.deepEqual(r.pcm,[[301,7200,11025,1,0,true],[303,4130,11025,1,0,true]]);
 for(const file of ['manifest.json','actor.png','sound-128.wav','sound-113.wav']){const route='**/assets/stock-itachi-up-u/'+file;await page.route(route,async r=>{const response=await r.fetch(),body=await response.body();body[10]^=1;await r.fulfill({response,body});});assert(await page.evaluate(async()=>!(await (await import('./original-stock-itachi.mjs')).loadOriginalItachiUpU())),file);await page.unroute(route);}
 assert.deepEqual(external,[]);console.log(JSON.stringify({roots:r.roots.length,visible:r.visible,empty:r.children.filter(x=>x[1]===null).map(x=>x[0]),markers:r.markers,pcm:r.pcm}));
}finally{await b.close();}

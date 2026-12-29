import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-sasuke-xz.mjs"),U=await import("./stock-sasuke-xz-throws.mjs"),p=await S.loadOriginalSasukeXzThrow2();if(!S.isOriginalSasukeXzThrow2(p)||S.isOriginalSasukeXzThrow2({...p}))throw Error("unsigned #602");
  const cv=new OffscreenCanvas(800,650),ctx=cv.getContext("2d"),draw=ctx.drawImage.bind(ctx);let count=0;ctx.drawImage=(...args)=>{count++;return draw(...args);};
  const root=[];for(let f=778;f<=813;f++){count=0;ctx.clearRect(0,0,800,650);if(!p.draw(ctx,f,400,570,1,f-778))throw Error("source draw");root.push([f,count,!!p.bodyArea(f,400,570,1)]);}
  const v=p.sound(787),o=new OfflineAudioContext(v.numberOfChannels,v.length,v.sampleRate),n=o.createBufferSource();n.buffer=v;n.connect(o.destination);n.start();const rendered=await o.startRendering();
  const raw=await (await fetch(new URL("../assets/stock-sasuke-xz-down-j-end/sound-185.wav",location.href))).arrayBuffer(),dec=await new OfflineAudioContext(1,1,11025).decodeAudioData(raw);
  const m=new OfflineAudioContext(1,53525,44100),mn=m.createBufferSource();mn.buffer=dec;mn.connect(m.destination);mn.start();const mono=(await m.startRendering()).getChannelData(0);
  const points=[[0,32768,32768],[32603,32272,32768],[32703,32272,32768],[53920,0,0]],err=[0,0],samples=[];
  for(let c=0;c<2;c++){const got=rendered.getChannelData(c);for(let i=0;i<got.length;i++){let j=1;while(points[j][0]<i)j++;const [a,l,r]=points[j-1],[b,L,R]=points[j],x=(i-a)/(b-a),gain=((c?r:l)*(1-x)+(c?R:L)*x)/32768;err[c]=Math.max(err[c],Math.abs(got[i]-mono[i]*gain));}
   for(const k of [32000,32603,32703,40000,53000])samples.push([c,k,got[k],mono[k]]);}
  const a={id:"sasuke_xz",actorSymbol:602,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,x:400,y:570,vecX:0,vecY:0,facing:1,qi:0},target={id:"ichigo",alive:true,x:420,y:570,actionState:0};
  function run(facing){const attackerBody={x:390,y:525,width:20,height:45},targetBody={x:facing===1?411:369,y:525,width:20,height:45},opts={catchBuffered:true,target,attackerBody,targetBody};
   let s=U.enterSasukeXzThrow2(p,{...a,facing},{left:facing===-1,right:facing===1},opts),rows=[],hits=[];
   while(s.phase==="throw2"){rows.push(s);const m=p.throwArea(s.frame,s.x,s.y,s.facing,s.frame<797?"catch":"finish");if(m&&s.bodyWarm){const h=U.sampleSasukeXzThrow2(p,s,{x:m.x+m.width-.125,y:m.y+m.height-.125,width:1,height:1});if(U.sampleSasukeXzThrow2(p,s,{x:m.x+m.width+.001,y:m.y,width:1,height:1}))throw Error("phantom throw");hits.push(h);}s=U.stepSasukeXzThrow2(p,s,{animation:true});}
   return {rows,hits,refused:U.enterSasukeXzThrow2(p,{...a,facing},{left:true},{...opts,catchBuffered:false}),air:U.enterSasukeXzThrow2(p,{...a,facing},{left:true},{...opts,target:{...target,y:569}}),wrong:U.enterSasukeXzThrow2(p,{...a,facing:-facing},{left:true},opts)};
  }
  return {root,pcm:[rendered.sampleRate,rendered.numberOfChannels,rendered.length,err,samples],right:run(1),left:run(-1)};
 });
 assert.equal(result.root.length,36);assert(result.root.every(r=>r[1]>0&&r[2]));assert.deepEqual(result.pcm.slice(0,3),[44100,2,53525]);assert(result.pcm[3].every(e=>e<.001),JSON.stringify(result.pcm));
 for(const d of [result.right,result.left]){assert.equal(d.rows.find(s=>s.frame===779).qi,20);assert.deepEqual(d.hits.map(h=>[h.sourceFrame,h.hitVO.id,h.hitVO.power,h.hitVO.hitType]),[[779,"sh2",0,11],[780,"sh2",0,11],[797,"sh22",150,7],[798,"sh22",150,7]]);assert(d.hits.every(h=>Math.abs(h.rect.width-.125)<1e-8));assert(d.rows.every(s=>s.x===400));assert.equal(d.refused,null);assert.equal(d.air,null);assert.equal(d.wrong,null);}
 for(const path of ["stock-sasuke-xz-throw2/actor.png","stock-sasuke-xz-down-j-end/sound-185.wav"]){const c=await b.newContext({serviceWorkers:"block"}),p=await c.newPage();let blocked=0;await c.route("**/assets/"+path,r=>{blocked++;return r.abort();});await p.goto(new URL("core/original-stock-sasuke-xz.mjs",url).href);assert(await p.evaluate(async()=>!(await (await import("./original-stock-sasuke-xz.mjs")).loadOriginalSasukeXzThrow2()))&&blocked>0);await c.close();}
 console.log(JSON.stringify({root:result.root.length,pcm:result.pcm,hits:result.right.hits,missing:2}));
}finally{await b.close();}

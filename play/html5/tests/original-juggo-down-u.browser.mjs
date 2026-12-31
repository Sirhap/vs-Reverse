import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(base.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"}),external=[],errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/*",r=>new URL(r.request().url()).origin===base.origin?r.continue():(external.push(r.request().url()),r.abort()));await page.goto(new URL("core/original-stock-juggo.mjs",base).href);
 const evidence=await page.evaluate(async()=>{
  const m=await import("./original-stock-juggo.mjs"),p=await m.loadOriginalJuggoDownU(),u=await m.loadOriginalJuggoNeutralU();if(!m.isOriginalJuggoDownU(p)||m.isOriginalJuggoDownU(u)||m.isOriginalJuggoNeutralU(p))throw Error("wrong group/slot");
  const can=document.createElement("canvas");can.width=600;can.height=500;const ctx=can.getContext("2d",{willReadFrequently:true});document.body.replaceChildren(can);
  const draw=ctx.drawImage;let cells=[];ctx.drawImage=function(...a){const t=this.getTransform();cells.push([a[1],a[2],a[3],a[4],t.a,t.d,t.e,t.f]);return draw.apply(this,a);};
  const count=()=>{let n=0,px=ctx.getImageData(0,0,600,500).data;for(let k=3;k<px.length;k+=4)if(px[k])n++;return n;};
  const root=[],tu=[],kuwu=[],held=[];for(let f=355;f<=464;f++){
   if(f>=408&&f<=414){if(p.draw(ctx,f,300,300,1)||p.bodyArea(f,300,300,1))throw Error("fabricated actor gap");continue;}
   for(const dir of [1,-1]){cells=[];ctx.clearRect(0,0,600,500);if(!p.draw(ctx,f,300,300,dir)||cells.length!==1||p.attackArea(f,300,300,dir)||!p.bodyArea(f,300,300,dir))throw Error("fabricated root hit/attacker draw");root.push(count());}
  }
  for(const [sym,end,list] of [[213,79,tu],[220,19,kuwu]])for(let f=1;f<=end;f++)for(const dir of [1,-1]){
   ctx.clearRect(0,0,600,500);cells=[];if(!p.drawAttacker(ctx,sym,f,300,300,dir,f-1))throw Error("real child refused");
   list.push({f,dir,c:cells,n:count(),mark:p.attackerMark(sym,f,300,300,dir)});
  }
  for(let t=0;t<8;t++){cells=[];p.drawAttacker(ctx,220,5,300,300,-1,t);held.push(cells);}
  const mounts=[378,425,379,426].map(f=>p.attackerMount(f)),audio=[];
  const raw=await (await fetch("../assets/stock-juggo-down-u/sound-187.wav")).arrayBuffer(),original=await new OfflineAudioContext(1,1,11025).decodeAudioData(raw),data=original.getChannelData(0);
  for(const [f,n,chs] of [[365,3975,2],[375,10131,1],[378,9520,1],[424,6345,1],[160,11520,1]]){
   const b=p.sound(f);if(b.length!==n||b.sampleRate!==11025||b.numberOfChannels!==chs)throw Error("bad original cue "+f);
   const ac=new OfflineAudioContext(chs,n,11025),s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start();const r=await ac.startRendering();
   if(f===365){let asym=0;for(let i=0;i<n;i++)for(const ch of [0,1]){
    const expected=data[i]*(i>=3850?0:ch===1||i<=3775?1:(3850-i)/75),v=r.getChannelData(ch)[i];if(Math.abs(v-expected)>2e-7)throw Error("source stereo envelope "+i+"/"+ch);
    if(ch===0&&Math.abs(v-r.getChannelData(1)[i])>.00001)asym++;
   }if(!asym)throw Error("missing stereo ramp");}
   if(f===160||f===424){const shared=u.sound(f===160?160:172).getChannelData(0);if(!b.getChannelData(0).every((v,i)=>v===shared[i]))throw Error("wrong reused sound");}
   audio.push([f,n,chs,r.getChannelData(0).some(v=>Math.abs(v)>.003)]);
  }
  const deny=[!p.drawAttacker(ctx,219,1,300,300,1,0),!p.drawAttacker(ctx,213,80,300,300,1),!p.drawAttacker(ctx,220,0,300,300,1),!p.drawAttacker(ctx,220,5,300,300,-1,-1)];
  p.dispose();u.dispose();return {root,tu,kuwu,held,mounts,audio,deny:[...deny,!m.isOriginalJuggoDownU(p),!p.attackerMount(378),!p.attackerMark(213,1,300,300,1),!p.drawAttacker(ctx,213,1,300,300,1)]};
 });
 const {root,tu,kuwu,held,mounts,audio,deny}=evidence;assert.equal(root.length,206);assert(root.every(x=>x>0));assert.deepEqual(mounts,[{symbol:213,x:98.4,y:22.5},{symbol:220,x:45.45,y:-52.7},null,null]);
 const near=(a,b,eps=1e-7)=>assert(Math.abs(a-b)<eps,`expected ${a} within ${eps} of ${b}`);
 for(const {f,c,n,mark} of tu){assert.equal(c.length,f>=56&&f<70||f===79?0:1);assert.equal(n>0,c.length>0);assert.equal(mark?.name??null,f<=9?"zh21atm":f>=13&&f<=15?"zh2atm":null);}
 for(const {f,c,n,mark,dir} of kuwu){assert.equal(c.length,f<=5?5:f<=16?3:0);assert.equal(n>0,c.length>0);assert.equal(mark?.name??null,f<=5?"hitmc":f<=8?"zh22atm":null);
  if(f===1){near(c[0][4],dir*56483/65536);near(c[0][6],300+dir*(-1212/20),3e-5);near(c[0][7],300+178/20,3e-5);near(mark.width,33850/65536*1319/20);}
 }
 for(const a of [0,1,4,5])assert.deepEqual(held[a],held[0]);for(const a of [2,3,6,7])assert.deepEqual(held[a],held[2]);assert.notDeepEqual(held[0],held[2]);
 for(const arr of [tu,kuwu])for(let i=0;i<arr.length;i+=2)if(arr[i].mark){const a=arr[i].mark,b=arr[i+1].mark;near(a.x+b.x+a.width,600);near(a.y,b.y);}
 assert(audio.every(a=>a[3]));assert(deny.every(Boolean));
 for(const path of ["stock-juggo-down-u/manifest.json","stock-juggo-down-u/actor.png","stock-juggo-down-u/sound-187.wav","stock-juggo-down-u/sound-188.wav","stock-juggo-down-u/sound-214.wav","stock-juggo-neutral-u/actor.png","stock-juggo-neutral-u/sound-172.wav","stock-juggo-neutral-u/sound-160.wav"]){
  const glob="**/assets/"+path;let count=0;await page.route(glob,r=>{count++;return r.abort();});assert(await page.evaluate(async()=>!(await (await import("./original-stock-juggo.mjs")).loadOriginalJuggoDownU()))&&count,path);await page.unroute(glob);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({root:root.length,tu:tu.length,kuwu:kuwu.length,held:held.length,audio,refusal:8}));
}finally{await browser.close();}

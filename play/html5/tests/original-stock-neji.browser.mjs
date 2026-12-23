import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(root.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/original-stock-neji.mjs",root).href);
 const results=await page.evaluate(async()=>{
  const {loadOriginalNejiMotion,loadOriginalNejiFirstJ,isOriginalNejiMotion,isOriginalNejiFirstJ,loadOriginalNejiReactions,isOriginalNejiReactions}=await import(location.href),out=[];
  const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),x=>x.toString(16).padStart(2,"0")).join("");
  document.body.innerHTML='<canvas width="800" height="600"></canvas>';const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});
  const temp=document.createElement("canvas");temp.width=400;temp.height=300;const read=temp.getContext("2d",{willReadFrequently:true});
  const opaque=p=>new Uint8Array([...p].filter((v,i)=>i%4<3&&p[(i&~3)+3]===255));
  let args,affine;const draw=ctx.drawImage.bind(ctx);ctx.drawImage=(...a)=>{args=a;affine=ctx.getTransform();return draw(...a);};
  for(const [lane,load,owns,wrong] of [["motion",loadOriginalNejiMotion,isOriginalNejiMotion,isOriginalNejiFirstJ],["j1",loadOriginalNejiFirstJ,isOriginalNejiFirstJ,isOriginalNejiMotion],["reactions",loadOriginalNejiReactions,isOriginalNejiReactions,isOriginalNejiMotion]]){
   const p=await load(),m=await(await fetch("../assets/stock-neji-"+lane+"/manifest.json")).json(),cells=new Set();
   if(!owns(p)||wrong(p)||owns({...p}))throw Error("identity");
   for(const [f,r] of Object.entries(m.rows)){
    for(let t=0;t<r[4].length;t++){
     ctx.clearRect(0,0,800,600);
     if(!p.draw(ctx,+f,300,400,+f%2?1:-1,r[4].length===1?0:t+1)||!ctx.getImageData(200,250,200,250).data.some((v,i)=>i%4===3&&v))throw Error("blank frame "+f);
     const [ox,oy]=m.outer.slice(4),face=+f%2?1:-1;
     if(Math.abs(affine.e-(300+face*(ox/20+r[2]*m.outer[0]/65536)))>1e-4||
        Math.abs(affine.f-(400+oy/20+r[3]*m.outer[3]/65536))>1e-4)throw Error("registration "+f);
     const id=r[4][t];if(cells.has(id))continue;
     const [im,sx,sy,w,h]=args;read.clearRect(0,0,400,300);read.drawImage(im,sx,sy,w,h,0,0,w,h);
     const px=read.getImageData(0,0,w,h).data;if(await hash(opaque(px))!==m.cells[id][7]||await hash(px.filter((_,i)=>i%4===3))!==m.cells[id][6])throw Error("source pixel mismatch "+id);
     cells.add(id);
    }
   }
   for(const [role,v] of Object.entries(m.faces)){
    const im=p.face(role);read.clearRect(0,0,400,300);read.drawImage(im,0,0);
    const px=read.getImageData(0,0,im.width,im.height).data;if(await hash(opaque(px))!==v.opaque||await hash(px.filter((_,i)=>i%4===3))!==v.alpha)throw Error("wrong portrait "+role);
   }
   const cues=[];
   for(const f of Object.keys(m.cues))for(const s of p.sounds(+f)){
    const audio=new OfflineAudioContext(1,s.length,s.sampleRate),source=audio.createBufferSource();source.buffer=s;source.connect(audio.destination);source.start();
    const rendered=await audio.startRendering();if(!rendered.getChannelData(0).some(v=>Math.abs(v)>.02))throw Error("inaudible");cues.push([+f,s.length,s.sampleRate]);
   }
   const key=lane==="motion"?1:lane==="j1"?124:962,b=p.bodyArea(key,0,0,1),a=p.bodyArea(key,0,0,-1);
   if(Math.abs(a.x+b.x+b.width)>1e-7||b.width<=0||!b||p.draw(ctx,1139,10,20,1))throw Error("body bounds");
   if(lane==="j1"&&[122,123,124,125,126,136].map(f=>Number(!!p.attackArea(f,0,0,1))).join("")!=="001100")throw Error("active frames");
   if(lane==="motion"){
    for(let i=0;i<130;i++){const {frame,child}=p.introPose(i);if(!p.draw(ctx,frame,250,340,-1,child))throw Error("intro cel "+i);}
    const ends=[p.introPose(57),p.introPose(88),p.introPose(89),p.introPose(105)];
    if(JSON.stringify(ends)!==JSON.stringify([{frame:1107,child:2},{frame:1138,child:15},{frame:1,child:3},{frame:1,child:1}]))throw Error("intra-intro child to idle");
    if(p.bodyArea(1107,0,0,1))throw Error("body absent until controller goes idle");
   }
   if(lane==="reactions"){
    const expect=(value,msg)=>{if(!value)throw Error("Neji reactions: "+msg);};
    for(const [role,lengths] of Object.entries({hurt:[6384,4732,7924],hurtFly:[9408,10892],die:[16632,14868]})){
      for(let i=0;i<lengths.length;i++){let calls=0;const b=p.voice(role,{rate:.5,random:()=>calls++?i/lengths.length:.5});
        expect(calls===2&&b.length===lengths[i]&&b.sampleRate===22050&&b.numberOfChannels===1,"registered voice "+role+i);
        const ac=new OfflineAudioContext(1,b.length,b.sampleRate),src=ac.createBufferSource();src.buffer=b;src.connect(ac.destination);src.start();
        expect((await ac.startRendering()).getChannelData(0).some(v=>Math.abs(v)>.02),"voice audio");}
      let calls=0;expect(!p.voice(role,{busy:true,random:()=>++calls})&&calls===0,"overlap draws RNG");
      expect(!p.voice(role,{rate:.5,random:()=>{calls++;return .501;}})&&calls===1,"threshold");
    }
    for(const [frame,id,rate,n,gl,gr] of [[1031,508,11025,8064,13284,12989],[1040,513,22050,4700,21255,21845]]){
      const ac=new OfflineAudioContext(2,n,rate),raw=await ac.decodeAudioData(await(await fetch("../assets/stock-neji-reactions/sound-"+id+".wav")).arrayBuffer());
      const b=p.sounds(frame)[0],src=ac.createBufferSource();src.buffer=b;src.connect(ac.destination);src.start();const rendered=await ac.startRendering();
      expect(b.numberOfChannels===2&&b.length===n&&(frame!==1040||raw.length===6336),"source clip outpoint");
      for(const [ch,g] of [gl,gr].entries()){const got=rendered.getChannelData(ch),input=raw.getChannelData(0);
        for(let i=0;i<n;i++)expect(Math.abs(got[i]-input[i]*g/32768)<1e-6,"stereo envelope");}
    }
    const motion=await loadOriginalNejiMotion();
    for(const [act,age,f,c] of [["hit",0,962,0],["hit",30,969,0],["fly",29,975,0],["fall",2,982,0],["bounce",8,990,0],
       ["down",200,999,0],["rise",7,1015,0],["rise",8,1,3],["getup",10,1040,0],["getup",11,1,3],
       ["win",0,1158,0],["win",14,1172,2],["win",20,1172,8],["win",21,1172,1],["lose",20,1208,0],["lose",99,1208,0]]){
      const pose=p.pose(act,age);expect(pose.frame===f&&pose.child===c&&(f===1?motion:p).draw(ctx,f,300,400,-1,c),"source pose "+act);
    }
    expect(!p.pose("fall",10)&&!p.pose("dead-getup",1),"no fake postcallback");
    const expected={x:100+(-10-225*56320/65536)/20,y:200+(-409-638*56359/65536)/20,width:56320*20561*1319/65536**2/20,height:56359*90287*810/65536**2/20};
    for(const f of Object.keys(m.rows)){const b=p.bodyArea(+f,100,200,1);
      expect(f>=962&&f<=969?Object.keys(expected).every(k=>Math.abs(expected[k]-b[k])<1e-9):b===null,"source bdmn "+f);}
    motion.dispose();
   }
   out.push([Object.keys(m.rows).length,cells.size,Object.keys(m.faces).length,cues]);p.dispose();
   if(owns(p)||p.sounds(1052).length||p.bodyArea(key,0,0,1)||p.draw(ctx,key,40,80,1))throw Error("stale pack");
  }return out;
 });
 assert.deepEqual(results,[[128,21,4,[[1052,64204,22050]]],[15,4,0,[[124,3304,22050],[124,8064,44100]]],[76,17,0,[[1031,8064,11025],[1040,4700,22050],[1161,16212,22050]]]]);
 await page.route("**/stock-neji-motion/neji-m.png",r=>r.fulfill({status:200,contentType:"image/png",body:"wrong"}));
 await page.route("**/stock-neji-j1/sound-61.wav",r=>r.fulfill({status:404}));
 assert(await page.evaluate(async()=>{const m=await import(location.href);return !(await m.loadOriginalNejiMotion())&&!(await m.loadOriginalNejiFirstJ());}));
 await page.route("**/stock-neji-reactions/sound-6.wav",r=>r.fulfill({status:404}));
 assert(await page.evaluate(async()=>!(await(await import(location.href)).loadOriginalNejiReactions())));
 console.log("Neji F2/#539: original motion/J1, reaction/win/loss, 7 ordered voices and blocked media",results);
}finally{await browser.close();}

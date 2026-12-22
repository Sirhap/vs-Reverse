// Media/presentation proof; combat admission, UI timer and result ownership are separate.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost","[::1]"].includes(root.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const p=await browser.newPage();await p.goto(new URL("offline-shell.txt",root).href);await p.mouse.click(5,5);
  const out=await p.evaluate(async root=>{
    const module=n=>import(new URL("core/"+n+".mjs",root));
    const [{createZhao3KoFx},{loadOriginalZhao3ContactFx},{loadOriginalGroundKoFx},{loadNarutoZhao3FloorMedia}]=await Promise.all([
      module("stock-zhao3-ko-fx"),module("original-zhao3-contact-fx"),module("original-ground-ko-fx"),module("stock-naruto-zhao3-floor")]);
    const [art,ko,floor]=await Promise.all([loadOriginalZhao3ContactFx(),loadOriginalGroundKoFx(),loadNarutoZhao3FloorMedia()]);
    const voice=new AudioContext();await voice.resume();
    function canvas(){const c=document.createElement("canvas");c.width=800;c.height=600;return c.getContext("2d",{willReadFrequently:true});}
    const signed=new WeakSet(),loser={slot:"p1",id:"ichigo",x:287,y:293},c={sourceAction:"naruto-zhao3",kind:"ko",id:"zh32",
      sourceFrame:505,hpAfter:0,attacker:"p2",target:"p1",hitType:3,hitCenter:{x:342,y:229}};
    signed.add(c);let clear=true,busy=null,order=[],rng=0;
    function play(buffers){return id=>{const src=voice.createBufferSource();src.buffer=buffers[id];src.connect(voice.destination);src.start();order.push(id);};}
    const f=createZhao3KoFx({contactPack:art,koPack:ko,floorPack:floor,ownsFatal:h=>signed.has(h),
      isEffectLaneClear:()=>clear,isIchigoVoiceBusy:()=>busy,playEffect:play(art.audio),playKo:play(ko.audio),
      playFloor:play(floor.audio),random(){return [0.99,.25][rng++%2];}});
    if(f.isReady(loser)||f.begin(c,loser))throw Error("unknown voice allowed");
    busy=false;clear=false;if(f.isReady(loser)||f.begin(c,loser))throw Error("replaced a live effects list");
    clear=true;if(!f.isReady(loser)||f.begin({...c},loser)||order.length||!f.begin(c,loser)||f.begin(c,loser))throw Error("signature/once");
    const a=canvas(),b=canvas();f.drawWorld(a);
    function paint(ctx,img,cell,x,y,rotation,mode){
      const w=cell.sw??cell.width,h=cell.sh??cell.height;
      ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=mode;
      ctx.translate(x,y);ctx.rotate(rotation*Math.PI/180);ctx.drawImage(img,cell.sx,cell.sy,w,h,cell.x,cell.y,cell.width??w,cell.height??h);ctx.restore();
    }
    paint(b,art.images[651],art.frames[651][0],342,229,90,"lighter");
    const l=ko.layouts["ko-impact"];paint(b,ko.images["ko-impact"],l.cells[l.frameCells[0]],287,293,0,"source-over");
    const pixels=ctx=>ctx.getImageData(0,0,800,600).data;
    const full=pixels(a),ref=pixels(b);if(!full.some(v=>v)||!full.every((v,i)=>v===ref[i]))throw Error("KO and hit: original layering/coordinates");
    const shine=()=>{const ctx=canvas();f.drawShine(ctx);return [...ctx.getImageData(20,20,1,1).data];};
    const white=shine(),samples=[ko.audio[4].length,art.audio[9].length,ko.audio[2218].length],first=f.witness().effects;
    f.advance(false);const second=shine();
    const frames=[];for(let i=1;i<=24;i++){f.advance(true);
      if(f.shiftX()||f.shiftY())throw Error("KO 1ms retiming did not clear shaking axes");
      if([1,15,16,23,24].includes(i))frames.push(f.witness().effects.map(r=>[r.source,r.frame]));}
    const normal={type:"floor-impact",symbolId:543,soundId:16,x:351,y:520,shakeY:6},low={...normal,symbolId:261,soundId:22,shakeY:2};
    if(f.floor(low)||!f.floor(normal)||f.floor(normal))throw Error("normal/lower floor order");
    f.advance(true);const floorShake=f.shiftY();
    if(!f.floor(low)||f.floor(low))throw Error("low floor repeated");
    const both=order.slice();f.reset();if(f.begin(c,loser))throw Error("spent receipt replayed");
    const another={...c};signed.add(another);busy=true;rng=0;order=[];
    if(!f.isReady(loser)||!f.begin(another,loser)||rng!==1)throw Error("gated occupied voice must not take RNG");
    await voice.close();floor.dispose();art.dispose();
    return {both,busy:order,samples,first,white,second,frames,floorShake};
  },root.href);
  assert.deepEqual(out.both,[4,9,2218,16,22]);assert.deepEqual(out.busy,[9,2218]);
  assert.deepEqual(out.first.map(m=>[m.source,m.rotation]),[[651,90],[217,0]]);
  assert.deepEqual(out.samples,[70905,8064,57152]);assert.equal(out.floorShake,6);
  assert(out.white[3]>=178&&out.white[3]<=180);assert(out.second[3]>=167&&out.second[3]<=169);
  assert.deepEqual(out.frames,[[[651,1],[217,1]],[[651,15],[217,15]],[[217,15]],[[217,22]],[]]);
  console.log(JSON.stringify(out));
}finally{await browser.close();}

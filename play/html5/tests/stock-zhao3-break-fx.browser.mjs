// The gameplay replay covers physical admission. This seam pins the two authored films,
// real decoded cues, independent clocks and stage offsets for both surviving break cases.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const root=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(root.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
  const p=await browser.newPage();
  await p.goto(new URL("offline-shell.txt",root).href);await p.mouse.click(5,5);
  const rows=await p.evaluate(async root=>{
    const {loadOriginalZhao3ContactFx}=await import(new URL("core/original-zhao3-contact-fx.mjs",root));
    const {createZhao3ContactFx}=await import(new URL("core/stock-zhao3-contact-fx.mjs",root));
    const pack=await loadOriginalZhao3ContactFx();if(!pack)throw Error("missing verified media");
    const audio=new AudioContext();await audio.resume();
    const canvas=()=>{const c=document.createElement("canvas");c.width=c.height=500;return c.getContext("2d",{willReadFrequently:true});};
    const answer=[];
    for(const [i,type] of [1,3].entries()){
      const guard=[603,554][i],played=[];
      const c={kind:"break",attacker:"p2",target:"p1",hitType:type,effectClass:["XG_fykan","XG_fyqx"][i],
        hitCenter:{x:250,y:250},effectFacing:-1,breakFx:{facing:1,symbolId:679,soundId:6,shakeX:6,shakeMs:400}};
      const fx=createZhao3ContactFx(pack,{random(){throw Error("break must not rotate");},playSound(id){
        const s=audio.createBufferSource();s.buffer=pack.audio[id];s.connect(audio.destination);s.start();played.push(id);}});
      if(fx.begin({...c,breakFx:{...c.breakFx,soundId:31}})||!fx.begin(c)||fx.begin(c))throw Error("invalid break admission");
      const actual=canvas(),expected=canvas();fx.draw(actual);
      for(const id of [guard,679]){
        const b=pack.frames[id][0];
        expected.save();expected.translate(250,250);expected.scale(id===guard?-1:1,1);expected.globalCompositeOperation="lighter";
        expected.imageSmoothingEnabled=false;expected.drawImage(pack.images[id],b.sx,b.sy,b.sw,b.sh,b.x,b.y,b.sw,b.sh);expected.restore();
      }
      const a=actual.getImageData(0,0,500,500).data,b=expected.getImageData(0,0,500,500).data;
      if(!a.some((v,i)=>i%4===3&&v)||!a.every((v,i)=>v===b[i]))throw Error("break film registration/composite");
      const first=fx.read().map(v=>[v.symbol,v.facing,v.rotation]),xs=[],ys=[],white=[fx.shine()];
      let age14,age16;
      for(let i=1;i<=20;i++){
        const old=fx.read().map(v=>v.age).join();fx.advance(false);
        if(old!==fx.read().map(v=>v.age).join())throw Error("animation advanced twice");
        if(i===1)white.push(fx.shine());
        fx.advance(true);xs.push(fx.shiftX());ys.push(fx.shiftY());
        if(i===14)age14=fx.read().map(v=>[v.symbol,v.age]);
        if(i===16)age16=fx.read().map(v=>[v.symbol,v.age]);
      }
      answer.push({first,xs,ys,white,played,age14,age16,left:fx.read().length,samples:pack.audio[6].length});
    }
    await audio.close();pack.dispose();return answer;
  },root.href);
  for(const [i,r] of rows.entries()){
    const id=[603,554][i],shake=[6,-5,5,-4,4,-3,3,-2,2,-1,...Array(10).fill(0)];
    assert.deepEqual(r.first,[[id,-1,0],[679,1,0]]);assert.deepEqual(r.played,[[2,26][i],6]);
    assert.deepEqual(r.xs,shake);assert.deepEqual(r.ys,i?shake:Array(20).fill(0));assert.deepEqual(r.white,i?[.1,.08]:[0,0]);
    // EffectCtrl's forward splice skips the immediately following #679 on #603 expiry.
    assert.deepEqual(r.age14,i?[[554,14],[679,14]]:[[679,13]]);
    assert.deepEqual(r.age16,i?[[554,16]]:[[679,15]]);assert.equal(r.left,0);assert.equal(r.samples,9216);
  }
  console.log("Both break composites, cues, shake/shine and film clocks verified.");
}finally{await browser.close();}

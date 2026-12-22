// Actual no-query homepage, live local assets. No stage injection or browser font claims.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {stockCreditLines} from "../core/stock-credits.mjs";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:"block"}),p=await c.newPage();
  const errors=[],external=[],requests=new Set();p.on("pageerror",e=>errors.push(e.message));
  await c.route("**/*",r=>{const u=new URL(r.request().url());if(u.origin!==url.origin){external.push(u.href);return r.abort();}
    requests.add(u.pathname);return r.continue();});
  await c.addInitScript(()=>{
    const d=window.creditsObserved={words:[],arrows:[],music:[],covers:0};let painting=false;
    const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,fill=proto.fillText;
    proto.drawImage=function(img,...args){const v=draw.call(this,img,...args);
      if(this.canvas.id==="duel"){
        if(img.width===804&&img.height===604&&args.length===2){painting=true;d.covers++;d.words=[];d.coverAt=args;}
        else if(painting&&img.width===103&&img.height===44){d.backAt=args;d.backTransform=[this.getTransform().a,this.getTransform().f];}
      }return v;};
    proto.fillText=function(text,...args){const v=fill.call(this,text,...args);
      if(painting&&this.canvas.id==="duel"){
        if(this.fillStyle==="#ffff00")d.words.push({text,x:args[0],y:args[1],font:this.font});
        if(text==="返回")painting=false;
      }return v;};
    const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){const v=start.apply(this,a);if(this.loop&&this.buffer)d.music.push([this.buffer.length,this.buffer.sampleRate]);return v;};
  });
  const time=Date.UTC(2026,0,1);await p.clock.install({time});await p.clock.pauseAt(time+1000);assert((await p.goto(url.href)).ok());
  const state=()=>p.evaluate(()=>window.bvnStockTitleEvidence);
  async function until(pred,label){for(let i=0;i<800;i++){const s=await state();assert.deepEqual(errors,[]);if(s&&pred(s))return s;await p.clock.runFor(23);await sleep(6);}throw Error(label);}
  const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
  const mid=r=>tap(r.x+r.width/2,r.y+r.height/2);
  const boot=await until(t=>t.boot?.button&&Math.abs(t.boot.panelY-100)<.01,"UPDATE");await mid(boot.boot.button);await until(t=>t.titleInput,"title");
  await tap(395,300);await until(t=>t.menuInput,"menu");
  async function enter(viaKeyboard){
    if(viaKeyboard){await p.keyboard.press("w");await p.keyboard.press("w");assert.equal((await state()).focus,5);await p.keyboard.press("j");}
    else{
      const item=async key=>(await state()).rows.find(r=>r.key===key),visible=r=>{assert(r.y>=0&&r.y<600);return tap(r.x+r.width/2,(r.y+Math.min(r.y+r.height,600))/2);};
      assert((await item("credits")).y>=600);await visible((await state()).rows.find(r=>r.index===4));
      assert.equal((await state()).focus,4);await p.clock.runFor(230);await visible(await item("credits"));
      assert.equal((await state()).focus,5);assert(!(await state()).credits);await p.clock.runFor(230);await visible(await item("credits"));
    }
    assert.equal((await state()).phase,"confirm");await p.clock.runFor(850);assert(!(await state()).credits);
    await until(t=>t.phase==="credits"&&t.credits?.back,"CREDITS actual canvas");
    const read=()=>p.evaluate(()=>window.creditsObserved),v=await read();assert.deepEqual(v.words.map(z=>z.text),stockCreditLines);
    assert.deepEqual(v.coverAt,[0,0]);assert.deepEqual(v.backAt,[100,50]);assert(Math.abs(v.backTransform[0]-1.1)<.001);
    assert(v.words.every((r,i)=>r.x===52&&r.y>=32&&r.font.includes("20px")&&(!i||r.y>v.words[i-1].y+30)));
    const start=(await state()).credits.back.arrowFrame;await p.clock.runFor(105);assert.notEqual((await state()).credits.back.arrowFrame,start);
    assert(v.music.length>=2);return v;
  }
  const first=await enter(false);await p.keyboard.press("Escape");assert((await state()).credits);await p.keyboard.down("j");
  assert.equal((await state()).phase,"title");await p.clock.runFor(800);await p.keyboard.down("j");
  assert.equal((await state()).phase,"title","Held BACK press reopened the title menu");await p.keyboard.up("j");
  await p.keyboard.press("j");await until(t=>t.menuInput,"keyboard reopened menu");assert.equal((await state()).focus,null);
  await enter(true);await tap(430,300);assert((await state()).credits,"Off-button tap consumed BACK");
  const bb=(await state()).credits.back;await mid(bb);assert.equal((await state()).phase,"title");
  await p.clock.runFor(750);assert.equal((await state()).phase,"title","Old touch opened a neighboring menu");
  await tap(395,300);await until(t=>t.menuInput,"touch reopened");assert.equal((await state()).focus,null);
  await p.keyboard.press("s");assert.equal((await state()).focus,0);
  const music=await p.evaluate(()=>window.creditsObserved.music);
  assert.deepEqual(music.slice(-5),[music.at(-5),music.at(-4),music.at(-5),music.at(-4),music.at(-5)]);assert.notDeepEqual(music.at(-1),music.at(-2));
  assert(requests.has("/html5/assets/stock-credits/cover.png"));assert(requests.has("/html5/assets/stock-practice-move-list/back.png"));
  assert(![...requests].some(x=>x.endsWith(".swf")));assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({rows:first.words.length,back:bb,allLocal:true,webLayer:"5dplay/GreenHD",touchFreshFocus:null,keyboardDownFromFresh:0,music:music.slice(-5)}));
}finally{await b.close();}

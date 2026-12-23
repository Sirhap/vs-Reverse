import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const page=await browser.newPage({serviceWorkers:"block"});
  await page.goto(new URL("core/original-arcade-winner.mjs",process.env.BVN_PREVIEW_URL).href);
  const r=await page.evaluate(async()=>{
    const {loadOriginalArcadeWinner,isOriginalArcadeWinner}=await import("./original-arcade-winner.mjs");
    const pack=await loadOriginalArcadeWinner();if(!isOriginalArcadeWinner(pack))throw Error("no verified WinnerState");
    const c=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true});
    const hash=async b=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",b))].map(x=>x.toString(16).padStart(2,"0")).join("");
    const crop=(x,y,w,h)=>hash(c.getImageData(x,y,w,h).data);
    const pixel=(x,y)=>[...c.getImageData(x,y,1,1).data];
    const paint=(age,options={})=>pack.paint(c,{frame:Math.min(age+1,92),age,score:5487,quote:pack.quotes[0],...options});
    for(let age=0;age<125;age++)if(!paint(age))throw Error("missing frame "+age);
    paint(91);
    const refs=[[780,220,pixel(780,220)],[447,40,pixel(447,40)],[330,252,pixel(330,252)]];
    const one=await crop(0,0,800,600);paint(92);const two=await crop(0,0,800,600);
    const hits=[[50,556],[745,566],[398,550],[200,540],[535,565]].map(([x,y])=>pack.hitTest(x,y,92,91));
    const fs=[];
    // Same background phase 30 ticks apart. First capture child F2, then F10;
    // the third must change the quote but not the score or face.
    paint(91);fs.push(await crop(98,47,608,140));paint(121);fs.push(await crop(98,47,608,140));
    const fixed=await crop(245,174,300,249),score=await crop(290,442,230,66);paint(121,{quote:pack.quotes[2]});fs.push(await crop(98,47,608,140));
    if(fixed!==await crop(245,174,300,249)||score!==await crop(290,442,230,66))throw Error("quote changed fighter/score");
    paint(121,{score:5431});if(score===await crop(290,442,230,66))throw Error("score glyphs static");
    paint(91,{hover:"continue"});const over=await crop(285,517,233,80);
    paint(91,{hover:"continue",down:"continue"});const down=await crop(285,517,233,80);
    const bad=[paint(90,{frame:92}),paint(91,{quote:"not source"}),paint(91,{score:-1}),pack.hitTest(398,550,91,90)];
    const audio={};for(const k of ["win","winloop"]){
      const b=pack.sound(k),ac=new OfflineAudioContext(2,16000,16000),s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start();
      const o=await ac.startRendering();audio[k]=[b.sampleRate,b.numberOfChannels,b.length,o.getChannelData(0).some(x=>Math.abs(x)>.005)];
    }
    const quotes=pack.quotes;pack.dispose();return {refs,one,two,hits,fs,over,down,bad,quotes,audio,disposed:!paint(91)&&!pack.sound("win")};
  });console.log(r);
  assert(r.disposed);assert.notEqual(r.one,r.two);assert.equal(new Set(r.fs).size,3);assert.notEqual(r.over,r.down);
  assert.deepEqual(r.hits,["more","exit","continue",null,null]);assert.deepEqual(r.bad,[false,false,false,null]);
  // Independent FFDec #70 F92 composite at +740.95/+208; last point independently read
  // from original ichigo_w.png (251,226,160) with FFDec border #41 (212,212,85,12) above it.
  for(const [i,rgb] of [[0,[32,4,0]],[1,[255,143,2]],[2,[249,225,156]]]){
    const p=r.refs[i][2];assert.equal(p[3],255);assert(rgb.every((v,j)=>Math.abs(v-p[j])<=3),JSON.stringify(r.refs[i]));
  }
  assert.deepEqual(r.audio,{win:[16000,2,107712,true],winloop:[16000,2,459072,true]});
  assert.equal(r.quotes[2],"正因为我们看不见，那才可怕。");
  for(const name of ["manifest.json","layers.png","background.png","win.mp3","winloop.mp3"]){
    const pattern="**/stock-arcade-winner/"+name;
    await page.route(pattern,r=>r.fulfill({status:404,body:"missing"}));
    assert(await page.evaluate(async()=>!(await (await import("./original-arcade-winner.mjs")).loadOriginalArcadeWinner())));await page.unroute(pattern);
  }
}finally{await browser.close();}

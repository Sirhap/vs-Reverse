// Original cold-start proof using trusted Chromium touch, without a Flash runtime.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";

const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const defaultEntry=process.env.BVN_DEFAULT_ENTRY==="1";
if(defaultEntry)assert.equal(url.search,"","Test the same unmodified URL the player opens");
else {url.searchParams.set("mode","cpu-cold");url.searchParams.set("touch-menu","original");}
const portrait=process.env.BVN_COLD_PORTRAIT==="1";
const viewport=portrait?{width:390,height:844}:{width:844,height:390};
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const context=await browser.newContext({viewport,isMobile:true,
    hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  const flash=[];
  await context.route("**/*",route=>{
    const request=new URL(route.request().url());
    if(/\.swf$/i.test(request.pathname)) {flash.push(request.pathname);return route.abort();}
    return request.origin===url.origin?route.continue():route.abort();
  });
  const page=await context.newPage(), errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const now=Date.UTC(2026,0,1);
  await page.clock.install({time:now});await page.clock.pauseAt(now+1000);
  assert((await page.goto(url.href)).ok());
  const cdp=await context.newCDPSession(page);
  const read=()=>page.evaluate(()=>window.bvnStockTitleEvidence);
  const until=async(predicate,label)=>{
    for(let n=0;n<500;n++){
      if(errors.length)throw new Error(errors.join("; "));
      const state=await read();
      if(state&&predicate(state))return state;
      await page.clock.runFor(8);await sleep(8);
    }
    throw new Error(label+" "+JSON.stringify(await read()));
  };
  const tap=async(x,y,id)=>{
    const r=await page.locator("#duel").boundingBox();assert(r?.height>0);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id,x:Math.round(r.x+x*r.width/800),y:Math.round(r.y+y*r.height/600),
    }]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  };
  const atLogo=await until(s=>s.boot?.logoFrame>=2&&s.boot.logoFrame<=20,"Logo did not start");
  await tap(400,300,1);
  await page.keyboard.press("j");
  assert.equal((await read()).boot.phase,atLogo.boot.phase,"Startup input skipped Logo");
  const hold=await until(s=>s.boot?.logoFrame>=24&&s.boot.logoFrame<=44&&s.boot.logoDrawn,
    "Logo did not paint its middle hold");
  const logoShot=process.env.BVN_COLD_LOGO_SCREENSHOT?await page.screenshot():null;
  assert(hold.boot.logoFrame<65);
  await until(s=>s.boot?.logoFrame===65,"Logo did not reach last authored visible frame");
  const notice=await until(s=>s.boot?.button&&Number.isFinite(s.boot.panelY)&&s.boot.panelY>100,
    "UPDATE never began sliding on title");
  assert(Number.isFinite(notice.boot.titleAt),"Title clock missing on UPDATE transition");
  const shown=await until(s=>s.boot?.button&&Math.abs(s.boot.panelY-100)<0.01&&
    s.rootFrame===50&&s.drawn?.stage==="title-hold","UPDATE never settled over the original title hold");
  await tap(5,5,2);
  await page.keyboard.press("Escape");
  assert.equal((await read()).boot.phase,shown.boot.phase,"An outside tap or Escape dismissed UPDATE");
  const noticeShot=process.env.BVN_COLD_UPDATE_SCREENSHOT?await page.screenshot():null;
  const {button}=shown.boot;
  const w=button.width??button.w,h=button.height??button.h;
  assert([button.x,button.y,w,h].every(Number.isFinite)&&w>0&&h>0,"No actionable UPDATE button bounds");
  const keyboard=process.env.BVN_COLD_KEYBOARD==="1"||(!defaultEntry&&portrait);
  if(keyboard)await page.keyboard.press("j");
  else await tap(button.x+w/2,button.y+h/2,3);
  const acknowledged=await until(s=>s.titleInput&&s.rootFrame===50&&s.boot?.phase!==shown.boot.phase,
    "Trusted button tap did not dismiss UPDATE without opening the menu");
  assert.equal(acknowledged.drawn?.stage,"title-hold");
  if(keyboard)await page.keyboard.press("j");else await tap(400,300,4);
  await until(s=>s.phase==="menu-opening"&&s.rootFrame===65,
    "Fresh touch after acknowledgement did not open original title menu");
  const menu=await until(s=>s.menuInput&&s.rootFrame===75&&s.drawn?.stage==="menu-hold",
    "Menu did not become usable on the default entry");
  assert.equal(menu.phase,"ready");assert(menu.rows.some(r=>r.key==="training"));
  assert.equal(page.url(),url.href,"Startup must stay on the user entry");
  assert.deepEqual(flash,[]);
  assert.deepEqual(errors,[]);
  if(logoShot)await writeFile(process.env.BVN_COLD_LOGO_SCREENSHOT,logoShot,{flag:"wx"});
  if(noticeShot)await writeFile(process.env.BVN_COLD_UPDATE_SCREENSHOT,noticeShot,{flag:"wx"});
  console.log(JSON.stringify({scope:"original first-run Logo and UPDATE",
    viewport:portrait?"390x844 Chromium simulated portrait":"844x390 Chromium simulated landscape touch",
    defaultEntry,acknowledgement:keyboard?"trusted-keyboard":"trusted-touch",logoLastFrame:65,
    outsideTapBlocked:true,noticeAcknowledged:true,freshTitleInput:true,flashRequests:0}));
}finally{await browser.close();}

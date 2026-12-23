// Component receipt: genuine keyboard/touch → shared eligible world → source Sakura art and body.
// This intentionally does not claim a working normal selection or Arcade match.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
  for(const method of ["keyboard","touch"]){
    const page=await browser.newPage({hasTouch:method==="touch",viewport:{width:800,height:600}});
    await page.goto(new URL("core/original-stock-sakura-base.mjs",base).href);
    await page.evaluate(async()=>{
      const [{loadOriginalStockSakuraBase},{createStockWalk},{createJumpPreviewState,stepJumpPreview},{bindWalkInput},{bindSampledTouchControls}]=await Promise.all([
        import("./original-stock-sakura-base.mjs"),import("./stock-walk.mjs"),import("./jump-preview-state.mjs"),import("./walk-input.mjs"),import("./touch-controls.mjs")]);
      const pack=await loadOriginalStockSakuraBase();if(!pack)throw Error("No verified actor");
      document.body.innerHTML='<canvas width="800" height="600"></canvas><nav style="position:fixed;top:0;left:0"><button data-key="KeyA">A</button><button data-key="KeyD">D</button><button data-key="KeyK">K</button></nav>';
      const touch=bindSampledTouchControls(document.querySelector("nav"),{bufferTaps:false}),input=bindWalkInput(window,{touch,allowJump:true});
      const ctx=document.querySelector("canvas").getContext("2d");
      let state=createJumpPreviewState(createStockWalk("sakura",{x:450,y:570,facing:1})),idle=1;
      window.ticks=n=>Array.from({length:n},()=>{
        const tick=state.evidence.tick+1,animation=tick%2===0;
        state=stepJumpPreview(state,input.sample(),{animation,world:tick});
        const r=state.evidence;idle=r.frame===1?(animation?idle%16+1:idle):1;
        const pose={frame:r.frame,child:r.frame===1?idle:r.childFrame,x:r.x,y:r.y,facing:r.facing};
        ctx.clearRect(0,0,800,600);if(!pack.draw(ctx,pose))throw Error("Unpainted real frame "+r.frame);
        const body=pack.body(pose);if(!body||Math.abs(body.y-r.y+44.014599609375)>1e-8)throw Error("Detached source body");
        return [r.frame,r.x,r.y,r.vecX,r.vecY,r.event,r.pose,state.actor.footstepFrame,body.x];
      });
    });
    const cdp=await page.context().newCDPSession(page);
    async function press(key){
      if(method==="keyboard")return page.keyboard.down(key);
      const box=await page.locator('[data-key="Key'+key.toUpperCase()+'"]').boundingBox();
      await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
    }
    async function release(key){
      if(method==="keyboard")return page.keyboard.up(key);
      await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    }
    const ticks=n=>page.evaluate(n=>window.ticks(n),n);
    await press("d");const walk=await ticks(28);await release("d");const stand=(await ticks(1))[0];
    assert.equal(walk[0][0],10);assert.equal(walk[0][1],450);assert.equal(walk[0][3],6);
    assert.deepEqual(walk.filter(r=>r[7]).map(r=>r[7]),[14,22]);
    assert.equal(walk.at(-1)[0],10);assert.deepEqual(stand.slice(0,4),[1,534,570,0]);
    await press("a");const turn=(await ticks(1))[0];await release("a");const still=(await ticks(1))[0];
    assert.equal(turn[3],-6);assert(Math.abs(turn[8]-(534-10.315001678466798))<1e-8);assert.equal(still[1],531);
    await press("k");const wind=(await ticks(1))[0];await release("k");const jump=await ticks(105);
    assert.equal(wind[0],48);const launch=jump.find(r=>r[5]==="launch"),land=jump.find(r=>r[5]==="land"),back=jump.find(r=>r[5]==="idle");
    assert.equal(launch[0],53);assert.equal(launch[4],-15);assert(jump.some(r=>r[0]===58));assert(land[0]===68||land[0]===69);
    assert.equal(land[2],570);assert.equal(back[0],1);assert.equal(back[2],570);assert(jump.every(r=>r[1]===531));
    assert(!jump.some(r=>r[0]===74));console.log(JSON.stringify({method,walkLoop:[10,23,10],footsteps:[14,22],paidX:still[1],launch:launch[0],apex:Math.min(...jump.map(r=>r[2])),land:land.slice(0,3),idle:back[0]}));
    await page.close();
  }
}finally{await browser.close();}

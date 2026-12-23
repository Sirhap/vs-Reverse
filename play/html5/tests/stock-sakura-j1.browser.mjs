// Real held J / U, original annotated action pack; no default game route or HP mutation.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
  for(const kind of ["keyboard","touch"]){
    const page=await browser.newPage({hasTouch:kind==="touch"});
    await page.goto(new URL("core/stock-sakura-j1.mjs",process.env.BVN_PREVIEW_URL).href);
    await page.evaluate(async()=>{
      const [{loadOriginalStockSakuraJ1},{loadOriginalStockSakuraBase},{enterStockSakuraJ1,stepStockSakuraJ1,readStockSakuraJ1Hit},
        {bindLocalDuelInput},{bindSampledTouchControls},{createStockWalk}]=await Promise.all([import("./original-stock-sakura-j1.mjs"),
        import("./original-stock-sakura-base.mjs"),import("./stock-sakura-j1.mjs"),import("./local-duel-input.mjs"),
        import("./touch-controls.mjs"),import("./stock-walk.mjs")]);
      const [j1,base]=await Promise.all([loadOriginalStockSakuraJ1(),loadOriginalStockSakuraBase()]);
      if(!base||!j1)throw Error("no media");
      document.body.innerHTML='<canvas width="360" height="180"></canvas><nav><button data-key="KeyJ">J</button><button data-key="KeyU">U</button></nav>';
      const ctx=document.querySelector("canvas").getContext("2d"),touch=bindSampledTouchControls(document.querySelector("nav"),{bufferTaps:false});
      const input=bindLocalDuelInput(window,{touch,allowP2:false,p1Skill:true});
      let s,age,facing,contacted;
      window.reset=d=>{facing=d;s=null;age=0;contacted=false;};
      window.tick=()=>{
        const held=input.sample()[0],animation=age%2===1;age++;
        if(!s)s=enterStockSakuraJ1(createStockWalk("sakura",{x:150,y:120,facing}),held,{enabled:true,grounded:true,alive:true,preempted:false});
        else s=stepStockSakuraJ1(s,held,{animation});
        if(!s)return null;
        ctx.clearRect(0,0,360,180);
        const victim={frame:1,child:1,x:150+facing*35,y:120,facing:-facing},body=base.body(victim);
        if(!base.draw(ctx,victim))throw Error("no genuine target");
        if(s.pose==="j1"&&!j1.draw(ctx,s))throw Error("missing J1 pose");
        if(s.pose==="idle"&&!base.draw(ctx,{...s,child:1}))throw Error("missing F1");
        const c=readStockSakuraJ1Hit(s,body,{animationTick:animation,opposed:true,hitGap:0,previousContact:contacted});
        if(c){
          const a=j1.attack(s),left=Math.max(a.left,body.x),right=Math.min(a.right,body.x+body.width);
          if(Math.abs((right-left)-c.rect.width)>1e-10||Math.abs(left-c.rect.x)>1e-10)throw Error("media/physics mismatch");
          contacted=true;
        }
        if(s.cue!==null&&j1.swing(s.frame)?.length!==8064)throw Error("missing authored sound");
        return [s.frame,s.pose,s.x,s.cue,c?.frame??null,s.cancelOpen];
      };
    });
    const cdp=await page.context().newCDPSession(page);
    async function press(key){
      if(kind==="keyboard")return page.keyboard.down(key);
      const b=await page.locator('[data-key="Key'+key.toUpperCase()+'"]').boundingBox();
      await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
    }
    async function release(key){if(kind==="keyboard")return page.keyboard.up(key);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
    const ticks=n=>page.evaluate(n=>Array.from({length:n},()=>window.tick()),n);
    for(const [dir,next] of [[1,null],[-1,"j"],[1,"u"]]){
      await page.evaluate(d=>window.reset(d),dir);await press("j");assert.equal((await ticks(1))[0][0],158);await release("j");
      const result=await ticks(12);
      assert.equal(result.at(-1)[0],164);assert(result.at(-1)[5]);
      assert.deepEqual(result.filter(v=>v[3]).map(v=>v[0]),[160]);
      assert.deepEqual(result.filter(v=>v[4]).map(v=>v[0]),[162]);assert.equal(Math.sign(result.at(-1)[2]-150),dir);
      let out;
      if(next){await press(next);out=(await ticks(1))[0];await release(next);assert.deepEqual(out.slice(0,2),[next==="j"?182:358,"handoff"]);}
      else{out=(await ticks(17)).at(-1);assert.deepEqual(out.slice(0,2),[1,"idle"]);}
      console.log({kind,dir,next,final:out.slice(0,3),contact:162});
    }
    await page.close();
  }
}finally{await browser.close();}

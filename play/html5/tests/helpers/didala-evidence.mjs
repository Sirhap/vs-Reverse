import {writeFile} from "node:fs/promises";
import {join} from "node:path";

// Observe the same inputs the game receives, without driving the game clock.
export async function recordDidalaInputs(page){
 await page.addInitScript(()=>{
  const inputs=window.didalaInputs=[];
  for(const type of ["keydown","keyup","pointerdown","pointerup","pointercancel"]){
   addEventListener(type,e=>{
    const row=window.bvnStockTrainingFightEvidence?.rows?.at(-1);
    inputs.push({type,time:performance.now(),tick:row?.tick,key:e.code??e.target.dataset?.key,
     pointer:e.pointerId,x:e.clientX,y:e.clientY});
   },true);
  }
 });
}

export async function saveDidalaFailure(page,dir,requests){
 const state=await page.evaluate(()=>({
  inputs:window.didalaInputs,media:window.didalaObserved,
  notice:document.querySelector("#asset-status")?.textContent,
  selection:window.bvnCharacterSelectEvidence?.stage,
  rows:window.bvnStockTrainingFightEvidence?.rows?.slice(-600)
 })).catch(error=>({error:String(error)}));
 await writeFile(join(dir,"failure.json"),JSON.stringify({...state,requests},null,2));
 await page.screenshot({path:join(dir,"failure.png"),timeout:5000});
}

// Chrome can stall creating an isolated context before any page exists.
// Restart once only for this timeout. Never replay an interaction or assertion.
export async function startDidalaContext(launch,options,timeout=15000){
 for(let attempt=1;;attempt++){
  console.log("launching Chromium",attempt);
  const browser=await launch();
  const stalled=Error("Chrome context creation timed out");
  let timer;
  try{
   console.log("creating context");
   const context=await Promise.race([
    browser.newContext(options),
    new Promise((_,reject)=>{timer=setTimeout(()=>reject(stalled),timeout);})
   ]);
   return {browser,context};
  }catch(error){
   await browser.close();
   if(error!==stalled||attempt>1)throw error;
   console.warn("Chrome context creation timed out before navigation, restarting once");
  }finally{clearTimeout(timer);}
 }
}

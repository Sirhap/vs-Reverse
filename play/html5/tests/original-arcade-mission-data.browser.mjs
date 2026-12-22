// Signed source data loader probe only. Does not start or claim an implemented arcade scene.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const url=new URL(process.env.BVN_PREVIEW_URL);assert(['localhost','127.0.0.1','[::1]'].includes(url.hostname)&&!url.search);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage();assert((await page.goto(new URL('offline-shell.txt',url).href)).ok());
 const load=()=>page.evaluate(async()=>{const m=await import('/html5/core/stock-arcade-mission.mjs');const d=await m.loadOriginalArcadeMission();return d&&{designs:d.designs.length,stages:d.designs.reduce((n,x)=>n+x.stages.length,0),first:m.originalArcadeDesign(d,0,1).stages[0]};});
 assert.deepEqual(await load(),{designs:4,stages:32,first:{fighters:['naruto','sakura','sasuke'],assister:'sai',map:'muyecun',attackRate:1,hpRate:1}});
 await page.route('**/stock-arcade/mission.json',r=>r.fulfill({contentType:'application/json',body:'{}'}));assert.equal(await load(),null);
 console.log(JSON.stringify({originalMissionDesigns:4,originalStages:32,firstStage:'muyecun',corruptionRejected:true,scope:'source-data-only'}));
}finally{await browser.close();}

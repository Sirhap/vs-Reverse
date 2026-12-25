// Only verify the seven original fighter.xml BGM requests, not fighter admission.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(base.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-fight-bgm.mjs",base).href);
 const data=await p.evaluate(async()=>{
  const M=await import("./original-stock-fight-bgm.mjs"),url="assets/bgm/bleachboss.mp3",valid=[];
  for(const id of ["mayuri","ulquiorra","ulquiorra_guiren","aizen","ichigo_neixu_wanjie","kenshin","kenshin_bdz"]){
   const pack=await M.loadOriginalFightBgmTrack({id,url,rate:1}),buf=M.getOriginalFightBgmBuffer(pack);
   if(!M.isVerifiedOriginalFightBgmTrack(pack)||buf?.length!==893952||buf.numberOfChannels!==2||buf.sampleRate!==16000||!buf.getChannelData(0).some(x=>Math.abs(x)>.005))throw Error(id);
   pack.dispose();valid.push(id);
  }
  const invalid=[];for(const [id,path,rate] of [["mayuri",url,.9],["mayuri","assets/bgm/bleach.mp3",1],["byakuya",url,1],["map",url,1]])invalid.push((await M.loadOriginalFightBgmTrack({id,url:path,rate})).state);
  return {valid,invalid};
 });
 assert.equal(data.valid.length,7);assert(data.invalid.every(x=>x==="unavailable"));
 for(const behavior of ["missing","tamper"]){
  const pattern="**/fight-bgm/bleachboss.mp3";await p.route(pattern,async route=>{
   if(behavior==="missing")return route.abort();const r=await route.fetch(),body=Buffer.from(await r.body());body[body.length-1]^=1;return route.fulfill({response:r,body});
  });assert.equal(await p.evaluate(async()=>(await(await import("./original-stock-fight-bgm.mjs")).loadOriginalFightBgmTrack({id:"mayuri",url:"assets/bgm/bleachboss.mp3",rate:1})).state),"unavailable");await p.unroute(pattern);
 }
 console.log(JSON.stringify(data));
}finally{await b.close();}

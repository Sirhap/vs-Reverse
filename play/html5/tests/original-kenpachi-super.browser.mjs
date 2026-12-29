import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/original-stock-kenpachi.mjs",process.env.BVN_PREVIEW_URL).href);
 const records=await p.evaluate(async()=>{
  const m=await import("./original-stock-kenpachi.mjs"),out=[],c=new OffscreenCanvas(700,480).getContext("2d",{willReadFrequently:true});
  for(const [group,lo,hi] of [["super-opening",758,827],["super-hit",830,1017]]){
   const p=await m.loadOriginalKenpachiSuper(group);if(!m.isOriginalKenpachiSuper(p,group)||m.isOriginalKenpachiBisha(p,"neutral-bisha")||m.isOriginalKenpachiSuper({...p},group))throw Error("identity "+group);const hits={},sounds={},ink=[],face=p.face("bisha");if(face.width!==170||face.height!==120)throw Error("portrait");
   const px=(f,t)=>{c.clearRect(0,0,700,480);if(!p.draw(c,f,350,360,1,t))throw Error("source frame "+f);return c.getImageData(0,0,700,480).data;};
   for(let f=lo;f<=hi;f++){const data=px(f,f>=984?f-984:f>=915?f-915:0);if(data.some((n,i)=>i%4===3&&n))ink.push(f);const a=p.attackArea(f,300,300,1),z=p.attackArea(f,300,300,-1);if(a){if(Math.abs(a.x+z.x+a.width-600)>1e-6)throw Error("mirror");(hits[p.attackLabel(f)]??=[]).push(f);}
    for(const cue of p.soundCues(f)){const x=p.sound(cue);if(!x?.getChannelData(0).some(v=>v!==0))throw Error("PCM "+cue);(sounds[f]??=[]).push([x.length,x.sampleRate,x.numberOfChannels]);}}
   if(group==="super-hit"){const a=px(984,27),b=px(984,28),d=px(984,200);if(a.some((n,i)=>n!==b[i])||a.some((n,i)=>n!==d[i]))throw Error("original #461 frame28 stop");const first=px(915,0),next=px(915,1);if(!first.some((n,i)=>n!==next[i]))throw Error("animated #401");}
   p.dispose();if(m.isOriginalKenpachiSuper(p,group))throw Error("dispose");out.push({group,ink:ink.length,hits,sounds});
  }return out;
 });
 const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
 assert.deepEqual(records[0].hits,{cbs1atm:range(808,810)});assert.deepEqual(records[1].hits,{cbs2atm:[833,834,840,841,848,849,855,856,864,865],cbs1atm:range(881,883),cbs3atm:range(898,900),cbs4atm:range(915,979),cbs5atm:range(984,989),cbsatm:range(992,996)});
 assert(records[0].ink>40&&records[1].ink>140);assert.deepEqual(records[0].sounds,{769:[[13536,11025,1]],807:[[6624,11025,1]],808:[[4130,11025,2]]});assert.deepEqual(records[1].sounds[897],[[6912,11025,1],[4130,11025,2]]);assert.deepEqual(records[1].sounds[984],[[12960,11025,1],[18228,11025,1]]);assert.equal(Object.values(records[1].sounds).flat().length,12);
 for(const [g,list] of [["super-opening",["stock-kenpachi-super-opening/manifest.json","stock-kenpachi-super-opening/actor.png","stock-kenpachi-super-opening/face.png","stock-kenpachi-super-opening/sound-428.wav"]],["super-hit",["stock-kenpachi-super-hit/actor.png","stock-kenpachi-super-opening/face.png","stock-kenpachi-super-hit/sound-462.wav"]]])for(const tail of list){const pat="**/"+tail;let blocked=0;await p.route(pat,r=>{blocked++;return r.abort();});assert.equal(await p.evaluate(async g=>await(await import("./original-stock-kenpachi.mjs")).loadOriginalKenpachiSuper(g),g),null);assert(blocked);await p.unroute(pat);}
 console.log(JSON.stringify(records.map(({group,ink,hits,sounds})=>({group,ink,markers:Object.keys(hits),cues:sounds}))));
}finally{await b.close();}

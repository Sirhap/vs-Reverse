import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/stock-toushirou-defense.mjs",url).href);
 const rows=await page.evaluate(async()=>{
  const O=await import("./original-stock-toushirou.mjs"),W=await import("./original-stock-toushirou-wanjie.mjs"),F=await import("./original-stock-light-slash-guard.mjs"),
    G=await import("./stock-guard.mjs"),D=await import("./stock-toushirou-defense.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs");
  const [reactions,wrong,fx]=await Promise.all([O.loadOriginalToushirouReactions(),W.loadOriginalToushirouWanjieReactions(),F.loadOriginalStockLightSlashGuard()]);
  const entry={id:"toushirou",reactions,toushirouGuardFx:fx},ctx={animation:true,mode:40,stage:S.XIANSHI_STAGE,actionEnabled:true,speedPlus:.5},p=G.TOUSHIROU_GUARD_PROFILE;
  if(!D.isToushirouDefenseEntry(entry)||[ {...entry,reactions:wrong},{...entry,id:"toushirou_wanjie"},{...entry,reactions:{...reactions}},{...entry,toushirouGuardFx:null}].some(D.isToushirouDefenseEntry))throw Error("guard identity");
  const canvas=new OffscreenCanvas(400,300).getContext("2d",{willReadFrequently:true}),results=[];
  for(const facing of [-1,1]){
   for(const f of [849,850,851,852,855]){
    const source=reactions.bodyArea(f,200,250,facing),r=G.readStockGuardBody(f,p),x=200+facing*r.x-(facing<0?r.width:0);
    if([source.x-x,source.y-250-r.y,source.width-r.width,source.height-r.height].some(d=>Math.abs(d)>1e-8))throw Error("signed guard geometry "+f);
    canvas.clearRect(0,0,400,300);
    if(!reactions.draw(canvas,f,200,250,facing)||!canvas.getImageData(0,0,400,300).data.some(v=>v))throw Error("draw "+f);
   }
   if(G.readStockGuardBody(854,p))throw Error("uncontrolled timeline frame");
   for(const energy of [100,7]){
    const base={...A.createLocalStockActor("toushirou",{slot:"p2",x:500,y:570,facing}),actorSymbol:612,hp:1000,hpMax:1000,energy,energyMax:100,energyCooldown:energy===7?24:0,qi:0};
    const clear=a=>({...a,active:"move",pose:"idle",frame:1}),step=(a,input={},c=ctx)=>D.toushirouDefense.step(entry,a,input,c,a,clear);
    let a=base;const frames=[];
    for(let i=0;i<8;i++){a=step(a,{down:true});if(!a)throw Error("hold");frames.push(a.frame);}
    if(!D.hasToushirouDefenseGrant(a)||a.frame!==852||!a.defenseActive||D.hasToushirouDefenseGrant({...a,toushirouDefenseGrant:{...a.toushirouDefenseGrant}}))throw Error("native grant");
    const attacker={...A.createLocalStockActor("ichigo",{slot:"p1",x:500+20*facing,y:570,facing:-facing}),active:"attack",frame:131,cachedBodyFrame:131,actionLabel:"砍1"};
    const sample=D.toushirouDefense.sample(entry,attacker,a),hit=D.toushirouDefense.resolve(entry,sample,attacker,a);
    if(!hit||D.toushirouDefense.resolve(entry,{...sample,rect:{...sample.rect,x:sample.rect.x+1}},attacker,a)||D.toushirouDefense.sample(entry,{...attacker,cachedBodyFrame:null},a)||D.toushirouDefense.sample(entry,attacker,{...a,toushirouDefenseGrant:{...a.toushirouDefenseGrant}}))throw Error("contact authority");
    const rear={...attacker,x:500-20*facing,facing:facing},rearHit=D.toushirouDefense.sample(entry,rear,a);
    if(!rearHit||D.toushirouDefense.resolve(entry,rearHit,rear,a))throw Error("rear did not bypass");
    for(const [key,grant] of [[{down:true,attack:true},"down-j"],[{down:true,skill:true},"down-u"]])if(step(a,key)?.grant!==grant)throw Error("native guard grant "+grant);
    if(step({...a,qi:300},{down:true,super:true})?.grant!=="super-bisha")throw Error("native guard super grant");
    let release=a;for(let i=0;i<12&&release.active!=="move";i++){release=step(release,{});frames.push(release.frame);}
    a=hit.actor;const after=[];for(let i=0;i<70&&a.active!=="move";i++){a=step(a,{});if(!a)throw Error("recovery");after.push(a.frame);}
    results.push({facing,energy,frames,after,kind:hit.contact.kind,hp:hit.contact.hpAfter,cost:hit.contact.energyCost,remaining:hit.contact.energyAfter,qi:hit.actor.qi,fx:hit.contact.effectType,final:a.frame});
   }
  }
  reactions.dispose();wrong.dispose();fx.dispose();
  if(D.isToushirouDefenseEntry(entry))throw Error("retired");
  return results;
 });
 for(const v of rows){assert(v.frames.includes(852)&&v.frames.includes(855));assert.equal(v.kind,v.energy===7?"break":"block");assert.equal(v.hp,v.energy===7?994:998);assert.equal(v.cost,8);assert.equal(v.remaining,v.energy===7?0:92);assert.equal(v.qi,3.2);assert.equal(v.fx,1);assert.equal(v.final,1);if(v.energy===7)assert(v.after.includes(874)&&v.after.includes(880));}
 console.log(JSON.stringify(rows));
}finally{await browser.close();}

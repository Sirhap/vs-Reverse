import assert from "node:assert/strict";import{createRequire}from"node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),base=new URL("core/",url).href;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage();await p.goto(base);
 const evidence=await p.evaluate(async root=>{
  const R=await import(root+"original-stock-renji.mjs"),G=await import(root+"stock-renji-guard.mjs"),J=await import(root+"stock-first-j.mjs"),S=await import(root+"stock-second-j.mjs");
  const reactions=await R.loadOriginalRenjiReactions(),pack=await G.loadRenjiGuard(reactions);if(!pack)return null;
  const owner={id:"ichigo",slot:"p1",x:210,y:570,facing:1,active:"attack",actionLabel:"砍1",frame:131,cachedBodyFrame:131};
  const a={id:"renji",actorSymbol:696,slot:"p2",x:230,y:570,facing:-1,vecX:0,vecY:0,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",frame:1,hp:1000,hpMax:1000,qi:0,energy:100};
  const ctx={mode:40,animation:true,actionEnabled:true},press={down:true},vo=J.readStockFirstJHitVO("ichigo");
  const guard=(actor,extra={})=>G.stepRenjiGuard(pack,actor,press,{...ctx,...extra},actor);
  const seed=guard(a,{animation:false});let g=seed;const order=[g.frame];for(let i=0;i<6;i++){g=guard(g);order.push(g.frame);}
  const victim=energy=>({...g,energy}),rect=energy=>{const v=victim(energy),r=reactions.bodyArea(v.frame,v.x,v.y,v.facing);return S.stockSecondJIntersection(S.stockSecondJWorldRect(J.readStockFirstJFrame("ichigo",131).attack,owner),{left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});};
  const hit={hitVO:vo,rect:rect(8)},front=G.resolveRenjiGuard(pack,hit,owner,victim(8)),br=G.resolveRenjiGuard(pack,hit,owner,victim(7.999)),fake=G.resolveRenjiGuard(pack,{...hit,hitVO:{...vo}},owner,g);
  const stale=G.resolveRenjiGuard(pack,hit,owner,{...g,cachedBodyFrame:1017}),wrong=G.resolveRenjiGuard(pack,{...hit,rect:{...hit.rect,x:hit.rect.x+1}},owner,g);
  const rear=G.resolveRenjiGuard(pack,hit,owner,{...g,facing:1}),early=G.resolveRenjiGuard(pack,hit,owner,seed);
  const forged=G.hasRenjiGuardActionGrant({...g,renjiGuard:{frame:g.frame}}),real=G.hasRenjiGuardActionGrant(g);
  const graphics=new OffscreenCanvas(350,350).getContext("2d",{willReadFrequently:true}),ink=[];
  for(const face of [-1,1])for(const f of [1017,1018,1019,1020,1023]){graphics.clearRect(0,0,350,350);reactions.draw(graphics,f,175,220,face);ink.push(graphics.getImageData(0,0,350,350).data.filter((v,i)=>i%4===3&&v).length);}
  return {order,fake:!fake,stale:!stale,wrong:!wrong,rear:!rear,early:!early,forged,real,ink,front:front.contact,br:br.contact,gap:br.actor.hitGap,hold:br.actor.hurtHold,cues:[pack.audio.length,pack.sample(0).cell.sw,pack.sample(14)===null],air:guard({...a,grounded:false})===null,wrongMode:guard(a,{mode:12})===null,deps:!await G.loadRenjiGuard({})};
 },base);
 assert(evidence);assert.deepEqual(evidence.order,[1017,1018,1019,1020,1020,1020,1020]);for(const k of ["fake","stale","wrong","rear","early","real","air","wrongMode","deps"])assert(evidence[k],k);assert(!evidence.forged);
 assert.equal(evidence.front.kind,"block");assert.equal(evidence.front.hpAfter,998);assert.equal(evidence.front.energyAfter,0);assert.equal(evidence.br.kind,"break");assert.equal(evidence.br.hpAfter,994);assert.equal(evidence.br.energyAfter,0);assert.equal(evidence.hold,42);assert.equal(evidence.gap,4);assert(evidence.ink.every(n=>n>100));assert.equal(evidence.cues[0],13750);assert(evidence.cues[2]);
 const paths=["stock-renji-reactions/actor.png","zhao3-contact-fx/manifest.json","zhao3-contact-fx/guard-603.png","zhao3-contact-fx/sound-2.wav"];
 for(const path of paths){const b=await browser.newPage();await b.route("**/assets/"+path,r=>r.fulfill({status:404,body:"missing"}));await b.goto(base);assert.equal(await b.evaluate(async root=>!!await(await import(root+"stock-renji-guard.mjs")).loadRenjiGuard(await(await import(root+"original-stock-renji.mjs")).loadOriginalRenjiReactions()),base),false,path);await b.close();}
 console.log(JSON.stringify({evidence,missing:paths.length}));
}finally{await browser.close();}

// Real signed original source assets + the common Sakura fly clock. This is
// an independent component, not a normal Mode20 fight or a minted receipt.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/stock-ichigo-down-j.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const load=n=>import("./"+n+".mjs"),[a,s,h,m,j,f,g,q]=await Promise.all(["original-stock-ichigo-down-j","original-sakura-arcade-actor","original-stock-heavy-hit","original-mode40-muyecun-resources","stock-ichigo-down-j","stock-arcade-ground-u-fly","stock-second-j","stock-hit-effect-freeze"].map(load));
  const [actor,sakura,heavy,map]=await Promise.all([a.loadOriginalIchigoDownJ(),s.loadOriginalSakuraArcadeActor({includeReactions:true}),h.loadOriginalStockHeavyContact(),m.loadOriginalMode40MuyecunPack({id:"muyecun"})]);
  const ok=(v,label)=>{if(!v)throw Error(label)};
  try{
   ok(a.isOriginalIchigoDownJ(actor)&&s.isOriginalSakuraArcadeActor(sakura)&&sakura.reactions&&h.isOriginalStockHeavyContact(heavy)&&m.isVerifiedOriginalMode40MuyecunPack(map),"all original signed packs");
   const stage=map.stage,camera={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}},ctx=new OffscreenCanvas(1000,600).getContext("2d",{willReadFrequently:true}),y=stage.playerBottom;
   const cases=[];
   for(const [facing,gap,expected] of [[1,20,197],[-1,55,201]]){
    let x=facing===1?400:600,own=j.enterIchigoDownJ({id:"ichigo",actorSymbol:642,slot:"p1",alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,frame:1,x,y,facing,qi:0},{down:true,attack:true},{enabled:true});
    let v={id:"sakura",actorSymbol:629,slot:"p2",alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,active:"move",pose:"idle",actionState:0,frame:1,cachedBodyFrame:1,child:3,x:x+facing*gap,y,facing:-facing,hp:1000,qi:0,hitGap:0,isAllowBeHit:true,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0};
    const frames=new Set(),hurtFrames=new Set(),events=[],sounds=[],states=new Set(),hitRows=[];let actorDraws=0,hurtDraws=0,impactDraws=0,empty=false,minY=y;
    for(let t=1;t<220;t++){
     const animation=t%2===0;let struck=false;
     if(own.active==="ichigo-down-j"){
      ctx.clearRect(0,0,1000,600);ok(actor.draw(ctx,own),"real S+J draw");actorDraws++;frames.add(own.frame);
      if(own.downJCue)sounds.push([own.downJCue,actor.audio[own.downJCue].length,actor.audio[own.downJCue].sampleRate,actor.audio[own.downJCue].numberOfChannels]);
      const marker=j.readIchigoDownJSourceMarker(own);
      if(marker&&animation&&v.active==="move"&&!hitRows.length){
       const body=sakura.base.body(v);ok(body,"original Sakura body");
       const rect=g.stockSecondJIntersection(g.stockSecondJWorldRect(marker.attack,own),{left:body.x,right:body.x+body.width,top:body.y,bottom:body.y+body.height});
       if(rect){
        const hit={sourceAction:"ichigo-down-j",attacker:"ichigo",target:"sakura",frame:own.frame,power:80,pushX:8*facing,hpBefore:1000,hpAfter:920,wall:false,recoil:null,hitVO:marker.hitVO};
        v=f.startStockArcadeIchigoDownJFly(v,hit);ok(v,"Sakura exact Type3 hurtType1 source admission");
        struck=true;hitRows.push({frame:hit.frame,hp:v.hp,qi:v.qi,vec:[v.vecX,v.vecY],type:hit.hitVO.hitType,hurtType:hit.hitVO.hurtType,freeze:q.stockHitEffectFreezeFrames(hit.hitVO.hitType),rect});
        const c=heavy.frames[0];ctx.save();ctx.globalCompositeOperation="lighter";ctx.drawImage(heavy.image,c.sx,c.sy,c.width,c.height,Math.floor(rect.x+c.x),Math.floor(rect.y+c.y),c.width,c.height);ctx.restore();impactDraws++;
       }
       else if(own.frame===197)empty=true;
      }
      own=j.advanceIchigoDownJ(own,{animation});
     }
     if(v.active==="ground-u-fly"){
      ok(sakura.reactions.draw(ctx,v),"real Sakura source reaction draw "+JSON.stringify([v.frame,v.child]));hurtDraws++;
      hurtFrames.add(v.frame);states.add(v.actionState);minY=Math.min(minY,v.y);
      if(!struck)v=f.advanceArcadeGroundUFly(v,{camera,animation},stage,(symbol,who,sound)=>events.push([symbol,sound,who.frame]));
     }else if(hitRows.length&&own.active==="move"){hurtFrames.add(v.frame);states.add(v.actionState);break;}
    }
    ok(hitRows.length===1&&hitRows[0].frame===expected&&v.hp===920&&v.active==="move"&&v.frame===1,"real source recovery");
    for(const n of [932,945,952,961,968,976,1])ok(hurtFrames.has(n),"missing source frame "+n);
    cases.push({facing,gap,empty,hitRows,frames:[...frames],hurtFrames:[...hurtFrames],states:[...states],events,sounds,actorDraws,hurtDraws,impactDraws,minY,impactPCM:[heavy.audio[9].length,heavy.audio[9].sampleRate,heavy.audio[9].numberOfChannels]});
   }
   return cases;
  }finally{actor?.dispose();sakura?.dispose();heavy?.dispose();map?.dispose();}
 });
 assert.equal(result.length,2);for(const r of result){
  assert.equal(r.hitRows[0].hp,920);assert.deepEqual(r.hitRows[0].vec,[8*r.facing,0]);assert.deepEqual([r.hitRows[0].type,r.hitRows[0].hurtType,r.hitRows[0].freeze],[3,1,24]);
  assert.deepEqual(r.sounds,[[84,12750,22050,1],[172,9216,11025,2]]);
  assert.deepEqual(r.impactPCM,[8064,11025,1]);assert.deepEqual(r.events.map(e=>e.slice(0,2)),[[543,16],[261,22]]);
  assert(r.actorDraws>40&&r.hurtDraws>40&&r.impactDraws===1&&r.minY<570);
 }
 assert.equal(result[1].empty,true);
 console.log(JSON.stringify(result));
}finally{await browser.close();}

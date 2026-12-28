import test from "node:test";
import assert from "node:assert/strict";
import {stepBankaiBurstPlayer,resolveBankaiBurstContact,isBankaiBurstFlyHit,resolveBankaiBurstSteel} from "../core/stock-ichigo-bankai-burst.mjs";
const p={burst:{}},b={id:"naruto",alive:true,grounded:true},a={id:"ichigo_wanjie",actorSymbol:1168,active:"bankai-hurt",actionState:21,
 alive:true,grounded:true,energy:100,qi:300,bankaiBurstHurt:{attacker:"p2",target:"p1",hitType:2,hitVO:{power:20,id:"k1"}}};
test("a constructed or copied hurt receipt or fabricated burst cannot authorize Bankai hurt-break",()=>{
 const sentinel={ordinary:true},next=()=>sentinel;
 assert.equal(stepBankaiBurstPlayer(p,a,b,{assist:true},{animation:true},next),sentinel);
 const fake={...a,energyBurst:{hold:0,hitFrames:7,steelFrames:60,area:{x:0,y:0,width:200,height:210}}};
 assert.equal(stepBankaiBurstPlayer(p,fake,b,{assist:true},{animation:true},next),sentinel);
 assert.equal(resolveBankaiBurstContact(p,fake,b,{animation:true}),null);
 assert.equal(resolveBankaiBurstSteel(p,fake,b,a.bankaiBurstHurt),null);
 assert.equal(isBankaiBurstFlyHit({type:"bankai-burst"},b),false);
});

import assert from "node:assert/strict";
import test from "node:test";
import {narutoChainEntry,hasOtherNarutoChainGrant,stepNarutoJChain} from "../core/stock-arcade-naruto-j-chain.mjs";
const j1={id:"naruto",frame:134,active:"attack",actionLabel:"砍1",actionState:10,alive:true,grounded:true,inAir:false,facing:1,actionGrants:{attack:"砍2",zhao1:"招1",bisha:"必杀"},qi:0};
test("source J1 and J2 grant timing, alternate actions respect source priority",()=>{
 assert.equal(narutoChainEntry(j1,{attack:true},true),145);
 assert.equal(narutoChainEntry({...j1,frame:133},{attack:true},true),null);
 assert.equal(narutoChainEntry({...j1,frame:140},{attack:true},true),null);
 assert.equal(narutoChainEntry(j1,{attack:true},false),null);
 assert.equal(narutoChainEntry(j1,{attack:true,up:true},true),null);
 assert.equal(narutoChainEntry(j1,{attack:true,left:true},true),145);
 assert(!hasOtherNarutoChainGrant(j1,{attack:true,skill:true},145)); // attack is before zhao1.
 assert(hasOtherNarutoChainGrant(j1,{skill:true},null));
 assert(!hasOtherNarutoChainGrant(j1,{attack:true,super:true},145));
 assert(hasOtherNarutoChainGrant({...j1,qi:100},{attack:true,super:true},145));
 let a=stepNarutoJChain(j1,{entry:145,animation:false});
 for(let n=146;n<=154;n++)a=stepNarutoJChain(a,{animation:true});
 assert.equal(narutoChainEntry(a,{attack:true},true),165);
 assert(hasOtherNarutoChainGrant(a,{attack:true,up:true},null));
 assert(!hasOtherNarutoChainGrant(a,{attack:true,down:true},null)); // no skill1 yet.
 let b=stepNarutoJChain(a,{entry:165,animation:false});
 for(let n=166;n<=178;n++)b=stepNarutoJChain(b,{animation:true});
 assert.equal(narutoChainEntry(b,{attack:true},true),194);assert(!hasOtherNarutoChainGrant(b,{attack:true},194));
 assert(hasOtherNarutoChainGrant(b,{attack:true,down:true},null));
 assert(!hasOtherNarutoChainGrant({...b,qi:299},{super:true,down:true},null));
 assert(hasOtherNarutoChainGrant({...b,qi:300},{super:true,down:true},null));
});
test("exact F155 stop and F185 endAct/192 idle callback",()=>{
 let a=stepNarutoJChain({...j1,facing:-1},{entry:145,animation:false}),b=stepNarutoJChain(j1,{entry:165,animation:false});
 for(let n=146;n<=163;n++){a=stepNarutoJChain(a,{animation:true});if(n===148)assert.equal(a.vecX,-4);if(n===155)assert.equal(a.vecX,0);}
 assert.deepEqual([a.frame,a.actionState,a.pose],[1,0,"idle"]);
 for(let n=166;n<=192;n++){b=stepNarutoJChain(b,{animation:true});if(n===169)assert.deepEqual([b.vecX,b.dampingX],[10.4,.8]);if(n===185)assert.deepEqual([b.actionState,b.actionGrants],[40,{}]);}
 assert.deepEqual([b.frame,b.actionState,b.pose],[1,0,"idle"]);
});

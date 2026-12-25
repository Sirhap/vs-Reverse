// First-form #737 source chain; the gameplay host alone owns actor, stage and collision.
const f=Object.freeze,none=f({}),j2=f({attack:"砍3",zhao1:"招1",bisha:"必杀",bishaQi:100,skill2:"砍技2"}),j3=f({attack:"砍4",bishaSuper:"超必杀",bishaSuperQi:300,skill1:"砍技1",zhao2:"招2"}),j4=f({bishaUp:"上必杀",bishaUpQi:100,zhao3:"招3",dash:"瞬步"});
export function narutoChainEntry(a,input,enabled){
 if(!enabled||!a.alive||!a.grounded||a.inAir||a.actionState!==10||!input.attack||input.up||input.down||input.jump)return null;
 if(a.actionLabel==="砍1"&&a.active==="attack"&&a.actionGrants?.attack==="砍2"&&a.frame>=134&&a.frame<=139)return 145;
 if(a.actionLabel==="砍2"&&a.active==="naruto-j-chain"&&a.actionGrants?.attack==="砍3"&&a.frame>=154&&a.frame<=162)return 165;
 if(a.actionLabel==="砍3"&&a.active==="naruto-j-chain"&&a.actionGrants?.attack==="砍4"&&a.frame>=178&&a.frame<=184)return 194;
 return null;
}
export function hasOtherNarutoChainGrant(a,input,entry){
 const g=a.actionGrants??none;
 return !!(g.bishaSuper&&a.qi>=300&&input.super&&input.down||g.bisha&&a.qi>=100&&input.super&&!input.up&&!input.down||
 g.skill2&&input.up&&input.attack||g.skill1&&input.down&&input.attack||g.zhao2&&input.skill&&input.down||
 g.attack==="砍4"&&!entry&&input.attack&&!input.up&&!input.down&&!input.jump||g.bishaUp&&a.qi>=100&&input.super&&input.up||g.zhao3&&input.skill&&input.up||g.dash&&input.dash||!entry&&g.zhao1&&input.skill&&!input.up&&!input.down);
}
export function stepNarutoJChain(actor,{entry,animation=false}){
 let a=actor;
 if(entry){if(![145,165,194].includes(entry))throw Error("Invalid source chain entry");a={...a,active:"naruto-j-chain",pose:"naruto-j-chain",frame:entry,actionLabel:entry===145?"砍2":entry===165?"砍3":"砍4",actionState:10,actionGrants:none,vecX:0,vecY:0,dampingX:0,dampingY:0};}
 if(!animation)return {...a,chainCue:null};
 const frame=a.frame+1;
 if([163,192,217].includes(frame))return {...a,active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",actionGrants:none,vecX:0,vecY:0,dampingX:0,dampingY:0,chainCue:null};
 const events={148:{vecX:4*a.facing,dampingX:0},154:{actionGrants:j2},155:{vecX:0,vecY:0,dampingX:0,dampingY:0},169:{vecX:10.4*a.facing,dampingX:.8},178:{actionGrants:j3},185:{actionGrants:none,actionState:40},196:{vecX:8*a.facing,dampingX:0},204:{vecX:0,vecY:0,dampingX:0,dampingY:0,actionGrants:j4},212:{actionGrants:none,actionState:40}};
 return {...a,...events[frame],frame,chainCue:frame===149||frame===167||frame===200?frame:null};
}

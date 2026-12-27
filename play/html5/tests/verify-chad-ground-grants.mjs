// No synthetic state setup: call only from the real default training scene
// after its original title, selections, resources, and out-of-range setup.
import assert from "node:assert/strict";
export async function verifyChadGroundGrants({p,read,wait,idle,trace}){
 const start=(await read()).f.tick;
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===165,"Chad J1 start");await p.keyboard.up("Numpad1");
 await wait(w=>w.f.p2.frame===169,"first neutral U grant");await p.keyboard.down("Numpad4");
 await wait(w=>w.f.p2.active==="chad-ground-u"&&w.f.p2.frame>=315,"J1 to U");await p.keyboard.up("Numpad4");await wait(idle,"first U complete");
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j"&&w.f.p2.frame===201,"Chad J3");await p.keyboard.up("Numpad1");
 await wait(w=>w.f.p2.frame===205,"upper J grant");await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");
 await wait(w=>w.f.p2.active==="chad-up-j"&&w.f.p2.frame>=405,"J3 to W+J");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");await wait(idle,"upper J landing");
 const rows=(await trace()).filter(r=>r.tick>start),actions=rows.map(r=>r.p2);
 assert(actions.some(a=>a.active==="chad-ground-u"&&a.frame===321));assert(actions.some(a=>a.active==="chad-up-j"&&a.frame===406));assert(actions.some(a=>a.frame===72));
 assert(!rows.some(r=>r.contacts?.length));console.log(JSON.stringify({chadRealGrants:["J1→U","J3→W+J"],miss:true,land:true}));
}

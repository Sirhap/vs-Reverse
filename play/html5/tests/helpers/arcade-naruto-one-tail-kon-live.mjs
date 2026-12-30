import assert from "node:assert/strict";
export async function trialOneTailKon(p,{read,run}){
 let r=await read();const data=()=>p.evaluate(()=>{const g=window.bvnStockBleachFirstIntro.ground;return {kon:g.oneKon.kon,buff:g.oneKon.buff,events:g.oneKon.events,fzqi:g.p1.fzqi,rate:g.p1.attackRate,x:g.p1.x,vx:g.p2.x,vhp:g.p2.hp,tick:g.tick,guard:g.p1.defenseActive,frame:g.p1.frame};});
 const near=async()=>{const k=r.vx>r.x?"d":"a";await p.keyboard.down(k);for(let n=0;n<500&&Math.abs(r.vx-r.x)>36;n++)r=await run(8);await p.keyboard.up(k);r=await run(35);};
 await near();await p.keyboard.down("s");for(let i=0;i<70&&!(r.guard&&r.frame===780);i++)r=await run(7);assert(r.guard);
 const before=await data();assert.equal(before.fzqi,100);const sound=await p.evaluate(()=>window.bleachSound.length),draw=await p.evaluate(()=>window.oneKonDraw??0),hits=new Map(),frames=new Set(),freeze=new Set();
 await p.keyboard.down("o");let summon=false,grant=false,frozenGuard=false,finish=false,last;
 for(let i=0;i<850;i++){r=await run(8);const s=await data(),k=s.kon;last=s;if(k){frames.add(k.frame);if(!summon){summon=true;assert(s.fzqi<1&&s.guard&&k.ownerId==="p1"&&Math.abs(k.x-before.x+30*r.dir)<8);}
 if(k.cinematic){frozenGuard||=s.guard;freeze.add([s.tick,s.x,s.vx,s.vhp].join(":"));}
 if(s.buff?.remaining===300){grant=true;assert.equal(s.rate,1.3);}if(k.frame===101){finish=true;await p.keyboard.up("o");await p.keyboard.up("s");break;}}
 for(const c of r.contacts)if(c.attacker==="kon")hits.set(c.tick,c);
 }
 for(const button of ["o","s"])await p.keyboard.up(button);const pcm=await p.evaluate(n=>window.bleachSound.slice(n),sound),art=await p.evaluate(n=>(window.oneKonDraw??0)-n,draw),hs=[...hits.values()];
 console.log(JSON.stringify({summon,grant,frozenGuard,finish,frames:[...frames],freeze:[...freeze],hits:hs,before,last,pcm,art}));
 assert(summon&&grant&&frozenGuard&&finish&&freeze.size===1&&frames.has(2)&&frames.has(15)&&frames.has(30)&&frames.has(69)&&frames.has(101)&&hs.length>0&&last.vhp===before.vhp-10*hs.length&&last.rate===1.3&&art>30&&last.events.filter(e=>e.type==="kon-summon").length===1&&pcm.filter(x=>x[0]===17952).length===2&&[13248,4130,35210].every(n=>pcm.filter(x=>x[0]===n).length===1));
 for(let i=0;i<400&&(r.pose!=="idle"||r.vpose!=="idle");i++)r=await run(10);await near();const hp=r.vhp,tick=r.tick;await p.keyboard.down("j");let jHit=null;
 for(let i=0;i<150;i++){r=await run(8);if(r.phase==="naruto-yw-j")await p.keyboard.up("j");jHit??=r.contacts.find(c=>c.tick>tick&&c.attacker==="p1");if(jHit)break;}
 await p.keyboard.up("j");assert(jHit&&jHit.frame===135&&jHit.hpAfter===hp-26);let s=await data();for(let i=0;i<1600&&s.rate!==1;i++){r=await run(12);s=await data();}
 assert.equal(s.rate,1);console.log(JSON.stringify({buffHit:jHit,normalRestored:s.rate,fzqi:s.fzqi}));
}

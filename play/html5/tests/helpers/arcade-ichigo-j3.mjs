import assert from "node:assert/strict";
// Real no-query Arcade menu route, trusted J and authored source grants.
// CPU samples are controlled in the parent fixture; the world, inputs, art,
// contact, damage, clocks and PCM are the real host.
export async function verifyArcadeIchigoJ3(page,owner){
 const route=process.env.BVN_ICHIGO_J3_ROUTE??"floor";assert(["floor","platform"].includes(route));
 const read=()=>page.evaluate(id=>window[id].ground,owner),key=page.keyboard,start=await read(),rows=[];
 assert.equal(start.id,"sakura");
 await page.evaluate(()=>{const draw=CanvasRenderingContext2D.prototype.drawImage,play=AudioBufferSourceNode.prototype.start;
   window.j3Media={actor:0,hurt:0,impact:0,pcm:[]};
   CanvasRenderingContext2D.prototype.drawImage=function(im,...r){if(this.canvas.id==="duel"){
     if(im.width===127&&im.height===801)window.j3Media.actor++;
     if(im.width===122&&im.height===3249)window.j3Media.hurt++;
     if(im.width===283&&im.height===2547)window.j3Media.impact++;
   }return draw.call(this,im,...r);};
   AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(!this.loop&&[8064,8261,9024].includes(b?.length))window.j3Media.pcm.push([b.length,b.sampleRate,b.numberOfChannels]);return play.apply(this,args);};
 });
 const until=async(test,label)=>{let g;for(let i=0;i<600;i++){g=await read();if(rows.at(-1)?.tick!==g.tick||rows.at(-1)?.freeze!==g.freeze)rows.push({tick:g.tick,freeze:g.freeze,p1:g.p1,p2:g.p2,fx:g.ichigoJ3Fx,score:g.score});if(g.reason)throw Error(label+JSON.stringify({reason:g.reason,p1:g.p1,p2:g.p2,decisions:g.decisions,contacts:g.contacts}));if(test(g))return g;await page.clock.runFor(10);}throw Error(label+JSON.stringify(g));};
 if(route==="floor")await until(g=>g.p2.x-g.p1.x<67,"CPU source walk to unobstructed floor");
 await key.down("d");await until(g=>g.p2.x-g.p1.x<39,"approach J");await key.up("d");
 await key.down("j");await until(g=>g.contacts.length===1,"J1 hit");
 const grant2=await until(g=>g.p1.frame===144||g.p1.frame===145,"J2 entry");await key.up("j");
 const second=await until(g=>g.contacts.length===2,"J2 hit");
 await key.down("j");const grant3=await until(g=>g.p1.frame===164||g.p1.frame===165,"J3 entry");await key.up("j");
 const third=await until(g=>g.contacts.length===3,"J3 hit");
 const done=await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p2.hittable,"both original recover and restore hit gate");
 const media=await page.evaluate(()=>window.j3Media);console.log(JSON.stringify({ichigoJ3:{route,grant2:grant2.p1.frame,grant3:grant3.p1.frame,second:second.contacts[1],third:third.contacts[2],done:{p1:done.p1,p2:done.p2,score:done.score},media,rows}}));
 assert.deepEqual(done.contacts.map(h=>[h.attacker,h.hitType,h.hpAfter]),[["p1",1,start.p2.hp-40],["p1",1,start.p2.hp-90],["p1",6,start.p2.hp-160]]);
 assert([167,168,169].includes(third.contacts[2].frame));assert.equal(third.p2.frame,932);assert.equal(third.p2.vecY,-13);assert.equal(third.p2.hurtHold,21);assert.equal(third.p2.hitGap,4);assert.equal(third.freeze,24);
 assert.equal(done.p2.hp,start.p2.hp-160);assert.equal(done.score-start.score,128);
 assert(Math.abs(done.p1.qi-27.2)<1e-8&&Math.abs(done.p2.qi-12.8)<1e-8);
 const frames=new Set(rows.map(r=>r.p2.frame));assert([932,939,1].every(f=>frames.has(f)),[...frames]);if(route==="floor"){assert([63,68,73].every(f=>frames.has(f)),[...frames]);assert.equal(done.p2.y,570);}else{assert(!frames.has(63)&&!frames.has(68));assert(Math.abs(done.p2.y-477.95)<.001);assert(rows.some(r=>r.p2.active==="ichigo-j3-lift"&&r.p2.grounded&&r.p2.hurtAge<21));}assert(rows.some(r=>r.fx?.cues.includes(29)));
 assert(media.actor>0&&media.hurt>0&&media.impact>0);
 assert.equal(media.pcm.filter(r=>r.join()==="8064,44100,1").length,2);assert.equal(media.pcm.filter(r=>r.join()==="8261,22050,2").length,1);assert.equal(media.pcm.filter(r=>r.join()==="9024,22050,1").length,1);
}

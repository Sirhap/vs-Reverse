import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
const configurePage=async({p})=>p.addInitScript(()=>{
 const calls=[],cues=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 const tick=()=>window.bvnLocalDuelEvidence?.rows?.at(-1)?.tick??-1;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"&&([169,400,800,59].includes(im.width)||im.width===512&&im.height===924))calls.push({tick:tick(),width:im.width,height:im.height,cell:a.slice(0,4)});return draw.call(this,im,...a);};
 AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)cues.push({tick:tick(),n:this.buffer.length,rate:this.buffer.sampleRate,ch:this.buffer.numberOfChannels,running:this.context.state==="running"});return start.apply(this,a);};
 window.__bishaMedia={calls,cues};
});
await withDefaultCpuFight(async({p,live,until,errors})=>{
 let last=-1,r=null,held=null,roundEnded=false,started=null,returned=null,completed=null,cast=null;const rows=[],grants=[],contacts=[];
 async function axis(k){if(k===held)return;if(held)await p.keyboard.up(held);held=k;if(k)await p.keyboard.down(k);}
 for(let i=0;i<3200;i++){
  await p.clock.runFor(33);
  const fresh=await p.evaluate(t=>bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),last);
  for(const x of fresh){
   last=x.tick;r=x;if(x.round!==1){roundEnded=true;break;}
   const d=x.cpu?.lastDecision?.tick===x.tick?x.cpu.lastDecision:null;
   if(d?.supers)grants.push({tick:x.tick,qi:x.p2.qi,hp:x.p1.hp,dx:Math.abs(x.p1.x-x.p2.x),draws:d.supers,command:d.commands,boundary:d.boundary});
   if(d?.commands?.bisha)cast??=x;
   if(x.p2.frame>=612&&x.p2.frame<=704)started??=x;
   if(started)rows.push(x);
   for(const h of x.contacts)if(h.sourceAction==="naruto-ground-bisha")contacts.push({...h,tick:x.tick});
   if(started&&x.p2.frame===1&&!returned)returned=x;
   if(returned&&x.p1.actionState===0&&x.p1.frame===1){completed=x;break;}
  }
  assert.deepEqual(errors,[]);
  if(roundEnded||completed)break;
  if(started){await axis(null);continue;}
  if(r){
   const dx=r.p2.x-r.p1.x,neutral=[r.p1,r.p2].every(a=>a.actionState===0&&["idle","walk"].includes(a.pose));
   const desired=r.p2.qi>=100?65:55;
   await axis(neutral&&(Math.abs(dx)>(held?desired:desired+25)||r.p1.facing!==Math.sign(dx)&&Math.abs(dx)>55)?dx>0?"d":"a":null);
  }
 }
 await axis(null);
 const media=await p.evaluate(t=>({calls:__bishaMedia.calls.filter(c=>c.tick>=t),cues:__bishaMedia.cues.filter(c=>c.tick>=t)}),started?.tick??1e9);
 const frozen=rows.filter(x=>x.narutoBisha?.casterOnly);
 console.log(JSON.stringify({grants:grants.slice(-40),cast:cast&&{tick:cast.tick,p1:cast.p1,p2:cast.p2},started:started&&{tick:started.tick,p1:started.p1,p2:started.p2},returned:returned?.tick,completed:completed?.tick,last:r&&{tick:r.tick,p1:r.p1,p2:r.p2},frozen:frozen.map(x=>[x.tick,x.p2.frame,x.p1.x,x.p1.frame,x.clockTime]),contacts,media:{calls:media.calls.length,sourceCells:media.calls.filter(c=>c.width===512&&c.height===924).length,portrait:media.calls.filter(c=>c.width===169&&c.height===120).length,light:media.calls.filter(c=>c.width===59&&c.height===185).length,cues:media.cues},roundEnded}));
 assert(started&&cast&&returned&&completed,"natural source Bisha and recovery required");
 assert.equal(started.p2.qi,cast.p2.qi-100);
 assert(frozen.length>=23&&new Set(frozen.map(x=>x.p1.x+":"+x.p1.frame+":"+x.p1.energy+":"+x.clockTime)).size===1);
 assert(contacts.some(h=>h.id==="bs1")&&contacts.some(h=>h.id==="bs"),"true early and terminal hit required");
 assert(media.calls.some(c=>c.width===512&&c.height===924),"actual source atlas");
 assert(media.calls.some(c=>c.width===169&&c.height===120),"actual source portrait");
 assert(media.calls.some(c=>c.width===59&&c.height===185),"actual Type4 source impact");
 for(const [n,rate,ch] of [[13248,11025,1],[18432,22050,2],[15866,22050,1],[12096,11025,2],[12691,22050,1],[9995,11025,1],[9792,11025,2],[16128,22050,1],[9216,11025,1]])
   assert(media.cues.some(c=>c.n===n&&c.rate===rate&&c.ch===ch&&c.running),String(n));
 assert(rows.some(x=>x.p1.actionState===22)&&rows.some(x=>x.p1.frame===814),"actual flying and down phases");
 assert.equal(contacts.at(-1).hpAfter,completed.p1.hp);
 assert.equal(completed.p2.qi,started.p2.qi);
 assert(rows.every(x=>!x.p2HumanInput));
},{configurePage});

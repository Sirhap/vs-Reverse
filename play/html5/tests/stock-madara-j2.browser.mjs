// Actual signed actor source pack, no replacement fighter or unowned handoff.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage({serviceWorkers:"block"}),external=[];await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort()});
await p.goto(new URL("core/original-stock-madara.mjs",url).href);
const r=await p.evaluate(async()=>{
 const M=await import(location.href),J=await import("./stock-madara-first-j.mjs"),j1=await M.loadOriginalMadaraFirstJ(),j2=await M.loadOriginalMadaraJ2();
 if(!M.isOriginalMadaraFirstJ(j1)||!M.isOriginalMadaraJ2(j2))throw Error("Source pack missing");
 const enter=facing=>J.enterMadaraFirstJ({id:"madara",actorSymbol:906,x:200,y:570,facing,pose:"idle",frame:1,vecX:0,vecY:0},{attack:true},{alive:true,grounded:true});
 const take=(s,opt={})=>J.stepMadaraFirstJ(s,{animation:true,chainPack:j2,...opt});
 const advance=(a,f)=>{while(a.frame<f)a=take(a);return a;};
 const before=advance(enter(1),120),early=take(before,{input:{attack:true}}),veto=take(early,{input:{attack:true,up:true}}),late=take(advance(enter(1),126)),fake=J.stepMadaraFirstJ(early,{input:{attack:true},chainPack:{...j2}}),
 both=[1,-1].map(face=>{let s=advance(enter(face),121);s=take(s,{animation:false,input:{attack:true}});const first=s,proof=[s];while(s.frame!==1){s=take(s);proof.push(s)}return {first:[first.frame,first.pose,first.vecX,first.actionState],signed:J.isMadaraJ2Clock(j2,first),fake:J.isMadaraJ2Clock(j2,{...first}),wrong:J.readMadaraFirstJHitVO(j1,first),hit:J.readMadaraFirstJHitVO(j2,first),frames:proof.filter(x=>[132,133,134,135,136,146,147,149,1].includes(x.frame)).map(x=>[x.frame,x.actionState,x.vecX,x.dampingX,x.soundFrame,x.x]),frozen:take(first,{worldRan:false})===first}});
 const canvas=new OffscreenCanvas(200,150),ctx=canvas.getContext("2d",{willReadFrequently:true}),art=[];
 for(const face of [1,-1])for(const f of [132,134,135,137,140]){ctx.clearRect(0,0,200,150);const ok=j2.draw(ctx,f,100,120,face),px=ctx.getImageData(0,0,200,150).data;let nonzero=0,h=0;for(let i=3;i<px.length;i+=4){if(px[i])nonzero++;h=(h*31+px[i-3]+px[i-2]+px[i-1]+px[i])>>>0;}art.push([face,f,ok,nonzero,h]);}
 const pcm=j1.sound(116),ac=new OfflineAudioContext(1,pcm.length,pcm.sampleRate),node=ac.createBufferSource();node.buffer=pcm;node.connect(ac.destination);node.start();const rendered=await ac.startRendering();
 const area=j2.attackArea(135,0,0,1),mirror=j2.attackArea(136,0,0,-1),report={before:before.frame,early:early.frame,veto:veto.frame,fake:fake.frame,late:late.frame,both,art,area,mirror,other:[132,134,137,149,150].map(f=>j2.attackArea(f,0,0,1)),pcm:[rendered.sampleRate,rendered.numberOfChannels,rendered.length,rendered.getChannelData(0).some(x=>Math.abs(x)>.005)],duplicated:j2.sound(134)};
 j2.dispose();j1.dispose();return {...report,disposed:!M.isOriginalMadaraJ2(j2)&&!j2.draw(ctx,135,100,120,1)};
});
assert.deepEqual([r.before,r.early,r.veto,r.fake,r.late],[120,121,122,121,1]);assert.deepEqual(r.pcm,[44100,1,8064,true]);assert.equal(r.duplicated,null);assert(r.disposed);assert(r.other.every(x=>x===null));assert(Math.abs(r.mirror.x+r.area.x+r.area.width)<1e-8&&r.area.width===r.mirror.width);assert.deepEqual(r.both.map(x=>x.first),[[132,"attack",7,10],[132,"attack",-7,10]]);
for(const x of r.both){assert(x.signed&&x.frozen&&!x.fake&&!x.wrong);assert.deepEqual(x.hit,{id:"k2",power:30,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});assert.equal(x.frames.find(q=>q[0]===134)[4],134);assert.equal(x.frames.find(q=>q[0]===135)[3],.7);assert.equal(x.frames.find(q=>q[0]===147)[1],40);assert.deepEqual(x.frames.at(-1).slice(0,5),[1,0,0,0,null]);}
for(const face of [1,-1]){const art=r.art.filter(x=>x[0]===face);assert(art.every(x=>x[2]&&x[3]>200));assert.equal(new Set(art.map(x=>x[4])).size,5);}
// Forged/absent new atlas does not disable previously signed first J.
const missing="**/assets/stock-madara-j2/actor.png";await p.route(missing,x=>x.abort());assert(await p.evaluate(async()=>{const M=await import(location.href),j1=await M.loadOriginalMadaraFirstJ(),extras=await M.loadMadaraTrainingExtras(undefined,j1),ok=extras.ready&&!extras.fields.madaraJ2&&M.isOriginalMadaraFirstJ(j1);extras.dispose();j1.dispose();return ok}));
assert.deepEqual(external,[]);console.log(JSON.stringify(r));}finally{await b.close()}

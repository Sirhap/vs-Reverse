// #566 original W+U first-stage clock and shared ballistic bullet.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright'),url=new URL(process.env.BVN_PREVIEW_URL);
assert(['localhost','127.0.0.1'].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:'block'});await page.route('**/*',r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());await page.goto(new URL('core/original-stock-itachi.mjs',url).href);
 const r=await page.evaluate(async()=>{
  const M=await import('./original-stock-itachi.mjs'),J=await import('./stock-itachi-first-j.mjs'),D=await import('./stock-itachi-down-u.mjs'),U=await import('./stock-itachi-up-u.mjs');
  const [pack,first,chain,down]=await Promise.all([M.loadOriginalItachiUpU(),M.loadOriginalItachiFirstJ(),M.loadOriginalItachiChain(),M.loadOriginalItachiDownU()]);
  if(!M.isOriginalItachiUpU(pack))throw Error('source');
  const stage={left:-1000,right:2000,bottom:600,playerBottom:570,floors:[]},input={up:true,skill:true},opt={chainPack:chain,downUPack:down},out=[];
  for(const dir of [1,-1]){
   const a={id:'itachi',actorSymbol:566,slot:'p2',active:'move',pose:'idle',frame:1,actionState:0,alive:true,grounded:true,x:300,y:570,facing:dir,vecX:0,vecY:0};
   let s=U.enterItachiUpU(pack,a,input,opt);if(!s||U.enterItachiUpU(pack,{...a,frame:13,pose:'walk',vecX:10*dir},input,opt)?.x!==300+5*dir||U.enterItachiUpU(pack,{...a,frame:23,pose:'walk',vecX:10*dir},input,opt)||U.enterItachiUpU(pack,a,{skill:true},opt)||U.enterItachiUpU({...pack},a,input,opt)||U.stepItachiUpU(pack,s,{worldRan:false})!==s)throw Error('admission');
   const jGates=[],j0=J.enterItachiFirstJ(a,{attack:true},{alive:true,grounded:true});let j=j0;
   for(const [f,allow] of [[144,false],[161,false],[185,false],[217,true]]){
    while(j.frame<f-1)j=J.stepItachiFirstJ(j,{animation:true,chainPack:chain});const x={...a,...j,active:'candidate-j',candidateJ:j};if(U.enterItachiUpU(pack,x,input,opt))throw Error('early gate');
    j=J.stepItachiFirstJ(j,{animation:true,chainPack:chain});const n=U.enterItachiUpU(pack,{...a,...j,active:'candidate-j',candidateJ:j},input,opt);if(!!n!==allow)throw Error('J gate');jGates.push([f,n?.from??null]);
    if(f!==217)j=J.stepItachiFirstJ(j,{input:{attack:true},chainPack:chain});
   }
   let d=D.enterItachiDownU(down,a,{down:true,skill:true},{firstPack:first,chainPack:chain});while(d.frame<488)d=D.stepItachiDownU(down,d,{animation:true});
   let state={...a,...d,active:'itachi-down-u',itachiDownU:d};if(U.enterItachiUpU(pack,state,input,opt))throw Error('early down-u');
   d=D.stepItachiDownU(down,d,{animation:true});state={...a,...d,active:'itachi-down-u',itachiDownU:d};const link=U.enterItachiUpU(pack,state,input,opt);if(link?.from!=='down-u'||U.enterItachiUpU(pack,{...state,itachiDownU:{...d}},input,opt))throw Error('down-u source');
   let born,shots=[],roots=[],moves=[],grants=[],cues=[],gains=[];
   for(let tick=1;tick<120;tick++){
    const c={tick,stage,animation:tick%2===0};
    if(s.pose==='attack'){s=U.stepItachiUpU(pack,s,c);if(c.animation){roots.push([s.frame,s.actionState]);if(U.hasItachiUpUGrant(pack,s,'follow-up-u'))grants.push(s.frame);}if(s.qiDelta)gains.push([s.frame,s.qiDelta]);if(s.soundFrame)cues.push(s.soundFrame);}
    shots=U.advanceItachiUpUShots(pack,shots,s,c);if(shots.length){const q=shots[0];born??=q;moves.push([q.frame,q.x,q.y,q.velocity,q.velocityY,q.ttl,q.phase]);}
   }
   if(!born||shots.length||U.advanceItachiUpUShots(pack,[born],null,{stage,worldRan:false})[0]!==born)throw Error('retirement');
   const rect=born.profile.rect,x=born.x+(dir===1?rect.x:-rect.x-rect.width),y=born.y+rect.y,target={slot:'p1',canBeHit:true};
   const hit=dx=>U.collideItachiUpUShot(pack,born,{...target,body:{left:x+rect.width+dx,right:x+rect.width+dx+1,top:y,bottom:y+rect.height}},{animation:true});
   if(hit(0)||hit(.001)||U.collideItachiUpUShot(pack,{...born},target,{animation:true}))throw Error('edge or copied bullet');const h=hit(-.001);if(!h)throw Error('true overlap');
   let q=h.shot,tail=[];while(q){tail.push(q.frame);q=U.advanceItachiUpUShots(pack,[q],null,{stage,animation:true})[0];}
   out.push({dir,jGates,down:link.from,roots,moves,grants,cues,gains,hit:[h.hit.hitVO,h.gain,h.hit.detachedSymbol],tail});
  }
  for(const p of [pack,first,chain,down])p.dispose();return out;
 });
 const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' vs '+b);
 for(const q of r){assert.deepEqual(q.jGates,[[144,null],[161,null],[185,null],[217,'k4']]);assert.equal(q.down,'down-u');assert.deepEqual(q.gains,[[301,10]]);assert.deepEqual(q.cues,[301,303]);assert.deepEqual(q.grants,Array.from({length:9},(_,i)=>i+310));assert(q.roots.some(x=>x.join()==='319,40'));assert.deepEqual(q.roots.at(-1),[1,0]);
  const first=q.moves[0];near(first[1],300-2.6*q.dir+.4+10*q.dir);near(first[2],570-41.5-23.25-10);near(first[3],19.2*q.dir);near(first[4],-19.2);assert.equal(first[5],53);assert.equal(q.moves.at(-1)[5],1);assert(q.moves.every(v=>v[0]===1||v[0]===2));assert(q.moves.some(v=>v[4]>0));
  assert.deepEqual(q.hit,[{id:'zh3',power:60,hitType:6,hitx:3,hity:-3,hurtTime:500,hurtType:0,isBreakDef:false},6,178]);assert.deepEqual(q.tail,[7,8,9,10]);}
 console.log(JSON.stringify(r));
}finally{await browser.close();}

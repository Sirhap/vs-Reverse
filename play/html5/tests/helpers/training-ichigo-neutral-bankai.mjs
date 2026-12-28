import assert from "node:assert/strict";
export function observe(){
 const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 let burstArt=0,burstGold=0,source=0,form=0,effect=0,secondArt=0,half=0,halfForm=0,red=0,thirdArt=0,black=0,downArt=0,purple=0,upperArt=0,upperDark=0,airArt=0,diveArt=0,diveShadow=0,downUArt=0,downUShadow=0,groundUArt=0,groundUShadow=0,upUArt=0,upUShadow=0,jumpArt=0,jumpAirArt=0,jumpLandArt=0,bankaiBishaArt=0,bankaiBishaShadow=0,bankaiFace=0,throwArt=0,throwShadow=0,riseArt=0,riseShadow=0,ultimateArt=0,ultimateAlpha=0,fullOld=0,fullMotion=0,fullJ=0,fullHurt=0,noFaceBack=0,bankaiDashArt=0,bankaiDashGray=0,bankaiDashDust=0,ownGuardArt=0,ownGuardFx=0,ownBreakFx=0,ownBreakAudio=0,bankaiAirDust=0,airHurtFx=0;const sounds=[],airHurtPcm=[];
 const fill=CanvasRenderingContext2D.prototype.fillRect;CanvasRenderingContext2D.prototype.fillRect=function(...args){if(this.canvas.id==="duel"&&this.fillStyle==="#000000"&&this.globalCompositeOperation==="source-over"&&args[2]===800&&args[3]===600)noFaceBack++;if(this.canvas.id==="duel"&&this.fillStyle==="#0a0a8f"&&this.globalCompositeOperation==="darken")upperDark++;if(this.canvas.id==="duel"&&this.fillStyle==="#120d26"&&this.globalCompositeOperation==="darken")purple++;if(this.canvas.id==="duel"&&this.fillStyle==="#000000"&&this.globalCompositeOperation==="darken")black++;if(this.canvas.id==="duel"&&this.fillStyle==="#ff0000"&&this.globalCompositeOperation==="lighter")red++;return Reflect.apply(fill,this,args);};
 CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(this.canvas.id==="duel"&&img.width===966&&img.height===2433)burstArt++;if(this.canvas.id==="duel"&&img instanceof OffscreenCanvas){const g=img.getContext("2d"),data=g.getImageData(0,0,img.width,img.height).data;for(let i=0;i<data.length;i+=4)if(data[i]===255&&data[i+1]===255&&data[i+2]===0&&data[i+3]>0)burstGold++;}if(this.canvas.id==="duel"&&img.width===59&&img.height===184)airHurtFx++;if(this.canvas.id==="duel"&&img.width===69&&img.height===1028)bankaiAirDust++;if(this.canvas.id==="duel"&&img.width===756&&img.height===756)ownBreakFx++;if(this.canvas.id==="duel"&&img.width===137&&img.height===5024)ownGuardArt++;if(this.canvas.id==="duel"&&img.width===52&&img.height===462)ownGuardFx++;if(this.canvas.id==="duel"&&img.width===60&&img.height===523){bankaiDashArt++;if(this.globalAlpha<1)bankaiDashGray++;}if(this.canvas.id==="duel"&&img.width===110&&img.height===538)bankaiDashDust++;if(this.canvas.id==="duel"&&img.width===152&&img.height===530)fullOld++;if(this.canvas.id==="duel"&&img.width===466&&img.height===2445)fullMotion++;if(this.canvas.id==="duel"&&img.width===95&&img.height===340)fullJ++;if(this.canvas.id==="duel"&&img.width===329&&img.height===2509)fullHurt++;if(this.canvas.id==="duel"&&img.width===227&&img.height===3332){ultimateArt++;if(this.globalAlpha<1)ultimateAlpha++;}if(this.canvas.id==="duel"&&img.width===252&&img.height===7561){riseArt++;if(this.globalAlpha<1)riseShadow++;}if(this.canvas.id==="duel"&&img.width===252&&img.height===1029){throwArt++;if(this.globalAlpha<1)throwShadow++;}if(this.canvas.id==="duel"&&img.width===352&&img.height===1611){bankaiBishaArt++;if(this.globalAlpha<1)bankaiBishaShadow++;}if(this.canvas.id==="duel"&&img.width===169&&img.height===120)bankaiFace++;if(this.canvas.id==="duel"&&img.width===342&&img.height===22)jumpArt++;if(this.canvas.id==="duel"&&img.width===111&&img.height===101&&this.globalCompositeOperation==="lighter")jumpAirArt++;if(this.canvas.id==="duel"&&img.width===333&&img.height===17)jumpLandArt++;if(this.canvas.id==="duel"&&img.width===270&&img.height===2721){upUArt++;if(this.globalAlpha<1)upUShadow++;}if(this.canvas.id==="duel"&&img.width===202&&img.height===838){groundUArt++;if(this.globalAlpha<1)groundUShadow++;}if(this.canvas.id==="duel"&&img.width===252&&img.height===1001){downUArt++;if(this.globalAlpha<1)downUShadow++;}if(this.canvas.id==="duel"&&img.width===132&&img.height===1161){diveArt++;if(this.globalAlpha<1)diveShadow++;}if(this.canvas.id==="duel"&&img.width===137&&img.height===787)airArt++;if(this.canvas.id==="duel"&&img.width===305&&img.height===1422)upperArt++;if(this.canvas.id==="duel"&&img.width===152&&img.height===1276)downArt++;if(this.canvas.id==="duel"&&img.width===270&&img.height===1750)thirdArt++;if(this.canvas.id==="duel"&&img.width===323&&img.height===3781)half++;if(this.canvas.id==="duel"&&img.width===263&&img.height===11118)halfForm++;if(this.canvas.id==="duel"&&img.width===132&&img.height===499)secondArt++;if(this.canvas.id==="duel"&&img.width===306&&img.height===397)source++;if(this.canvas.id==="duel"&&img.width===941&&img.height===1166&&this.globalCompositeOperation==="lighter")effect++;if(this.canvas.id==="duel"&&img.width===306&&img.height===3641)form++;return Reflect.apply(draw,this,[img,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop)airHurtPcm.push(b.length);const id=b&&!this.loop&&({"22050/13824":14,"22050/27445":1028,"22050/31505":1031,"22050/12647":320,"11025/13248":8,"22050/21909":924,"22050/31744":817,"11025/9216":791,"22050/12750":794,"22050/20000":761,"22050/8261":319,"22050/29952":4,"22050/81489":601,"22050/29372":613,"22050/34919":1134,"11025/8064":7,"22050/3990":17,"22050/15868":79401,"22050/19584":882,"22050/21946":867,"22050/17952":18,"11025/9792":716,"22050/4700":721,"22050/17518":728,"44100/5286":960703,"44100/8064":703})[[b.sampleRate,b.length].join("/")];if(id===791&&b.numberOfChannels===1)ownBreakAudio++;if(id&&(id!==791||b.numberOfChannels===2))sounds.push(id);return Reflect.apply(start,this,args);};
 Object.defineProperty(window,"__bankaiProof",{get:()=>({burstArt,burstGold,source,form,effect,secondArt,thirdArt,black,downArt,purple,upperArt,upperDark,airArt,diveArt,diveShadow,downUArt,downUShadow,groundUArt,groundUShadow,upUArt,upUShadow,jumpArt,jumpAirArt,jumpLandArt,bankaiBishaArt,bankaiBishaShadow,bankaiFace,throwArt,throwShadow,riseArt,riseShadow,ultimateArt,ultimateAlpha,fullOld,fullMotion,fullJ,fullHurt,noFaceBack,bankaiDashArt,bankaiDashGray,bankaiDashDust,ownGuardArt,ownGuardFx,ownBreakFx,ownBreakAudio,bankaiAirDust,airHurtFx,airHurtPcm:airHurtPcm.slice(),half,halfForm,red,sounds:sounds.slice()})});
}
export async function verify({p,cdp,waitFight,born,missing=false,second=false,missingJ2=false,third=false,missingJ3=false,down=false,downMissing=false,upper=false,air=false,dive=false,groundDownU=false,groundNeutralU=false,groundUpU=false,neutralUFollow=false,upperToAirU=false,thirdToUpperU=false,secondToUpperJ=false,bankaiDoubleJump=false,bankaiRoofDrop=false,bankaiGroundBisha=false,bankaiThrow=false,bankaiThrowGuard=false,bankaiUpperBisha=false,bankaiSuperBisha=false,bankaiFullTransform=false,bankaiBishaCancels=false,bankaiBishaGuard=false,bankaiDash=false,bankaiOwnGuard=false,bankaiLivingZero=false,bankaiJ3Dash=false,bankaiRoofGuardDrop=false,bankaiOwnBreak=false,bankaiAirDash=false,bankaiAirDashReverse=false,bankaiAirDashChain=false,bankaiNeutralAirHurt=false,bankaiBurst=false,bankaiBurstLow=false,bankaiGroundReverse=false,bankaiWalkGates=false,bankaiAirBrake=false}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),form=r=>r.groundBisha?.form;
 if(missing){await p.keyboard.down("j");await p.keyboard.down("k");await p.clock.runFor(300);await p.keyboard.up("j");await p.keyboard.up("k");assert(!(await rows()).some(r=>form(r)));await waitFight(r=>r.p1.frame===1,"basic timeline released");await p.keyboard.down("i");await waitFight(r=>r.p1.admitted===486,"ordinary I still plays");await p.keyboard.up("i");return;}
 await p.keyboard.down("j");await p.keyboard.down("k");const enter=await waitFight(r=>r.groundBisha?.form?.[0]===2,"original neutral JK #642");await p.keyboard.up("k");await p.keyboard.up("j");assert.equal(enter.last.p1.qi,0);
 await waitFight(r=>r.groundBisha?.form?.[1]===1168&&r.p1.frame===912,"next shape opening, not idle");await waitFight(r=>r.groundBisha?.form?.[5]==="ichigo_wanjie"&&r.p1.frame===1,"real new #1168 standing");
 const all=await rows(),old=all.filter(r=>r.groundBisha?.form?.[3]),opening=all.find(r=>r.groundBisha?.form?.[1]===1168);
 assert(old.length>=260);assert.equal(new Set(old.map(r=>r.world)).size,1);assert.equal(opening.p1.frame,912);assert.equal(opening.p1.hp,born.p1.hp);assert(old.every(r=>r.groundBisha.zoom===3.5));
 await p.keyboard.down("d");await waitFight(r=>r.groundBisha?.form?.[5]==="ichigo_wanjie"&&r.p2.x-r.p1.x<55&&r.p1.facing===1,"move toward real opponent after transformation");await p.keyboard.up("d");await waitFight(r=>r.p1.frame===1,"new form returns to stand");
 if(bankaiAirBrake){
  await p.keyboard.down("ArrowRight");await waitFight(r=>r.p2.x>890,"actual P2 positions at air-dash endpoint");await p.keyboard.up("ArrowRight");
  await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1,"P2 faces incoming actor");await p.keyboard.up("ArrowLeft");await waitFight(r=>r.p2.frame===1,"P2 stand");
  const warmStart=(await rows()).at(-1).tick;
  const button=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(button);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:97,x:Math.round(button.x+button.width/2),y:Math.round(button.y+button.height/2)}]});
  await waitFight(r=>r.p2.frame===132||r.p2.frame===133,"real distant warm touch fist");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await waitFight(r=>r.p2.frame===1,"distant original fist restores");assert(!(await rows()).some(r=>r.tick>warmStart&&r.contacts.length));
  const before=await p.evaluate(()=>__bankaiProof);
  await p.keyboard.down("k");await waitFight(r=>r.p1.frame===62,"native jump");await p.keyboard.up("k");await waitFight(r=>r.p1.frame===70,"native midair");
  const low=(await waitFight(r=>r.p1.y>=539&&r.p1.y<558&&r.p1.frame!==1,"actual low descent for air dash")).last;
  await p.keyboard.down("l");const launch=(await waitFight(r=>r.groundBisha.bankaiDash?.frame===36,"original air dash launches low")).last;await p.keyboard.up("l");assert.equal(launch.p1.energy,70);
  await waitFight(r=>r.groundBisha.bankaiDash?.frame===41,"before original brake");
  await p.keyboard.down("Numpad1");await waitFight(r=>r.p2.frame>=128&&r.p2.frame<132,"real opposing fist starts");await p.keyboard.up("Numpad1");
  const strike=(await waitFight(r=>r.contacts.some(h=>h.attacker==="p2"),"actual first fist during vulnerable airborne brake")).last;
  const h=strike.contacts.find(h=>h.attacker==="p2");assert.deepEqual([h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y],[980,-2,-3]);assert.equal(strike.p1.active,"bankai-hurt");assert.equal(strike.p1.frame,826);assert(!strike.groundBisha.bankaiDash);
  const trace=(await rows()).filter(r=>r.tick>=launch.tick&&r.tick<=strike.tick);assert.equal(h.victimFrame,45);assert.equal(h.victimAction,"bankai-dash");assert(trace.some(r=>r.groundBisha.bankaiDash?.frame===44&&!r.groundBisha.bankaiDash.allowBeHit));assert(trace.filter(r=>r.groundBisha.bankaiDash?.frame<45).every(r=>!r.contacts.length));
  await waitFight(r=>r.p1.frame===833,"original hurt last frame");await waitFight(r=>r.p1.frame===1&&r.p1.hp===1000,"native recovery");
  let pf=await p.evaluate(()=>__bankaiProof);for(let i=0;i<100&&!pf.airHurtPcm.slice(before.airHurtPcm.length).includes(16128);i++){await new Promise(r=>setTimeout(r,20));await p.clock.runFor(20);pf=await p.evaluate(()=>__bankaiProof);}const pcm=pf.airHurtPcm.slice(before.airHurtPcm.length);assert(pf.bankaiAirDust>0&&pf.bankaiDashGray>0&&pf.airHurtFx>0&&pcm.includes(8064)&&pcm.includes(16128),JSON.stringify({dashArt:pf.bankaiDashArt,airDust:pf.bankaiAirDust,gray:pf.bankaiDashGray,fx:pf.airHurtFx,pcm,sounds:pf.sounds}));
  console.log(JSON.stringify({low:[low.p1.x,low.p1.y],launch:[launch.p1.x,launch.p1.y],strike:[strike.p1.x,strike.p1.y,h.hpAfter,h.hurtVelocity],brake:h.victimFrame,airDust:pf.bankaiAirDust,gray:pf.bankaiDashGray,fx:pf.airHurtFx,pcm}));return;
 }
 if(bankaiWalkGates){
  const warmFromWalk=async(key,frame)=>{
   await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p1.frame>=10&&r.p1.frame<18&&r.p2.x-r.p1.x>145,"true reverse walking");
   const begin=(await rows()).at(-1).tick;await p.keyboard.down("s");await p.keyboard.down(key);
   const guard=(await waitFight(r=>r.p1.active==="bankai-guard"&&r.p1.frame>=802&&r.p1.frame<=805,"walking down chord enters defense first")).last;
   await p.keyboard.up(key);await p.keyboard.up("a");const gate=(await waitFight(r=>r.p1.active==="bankai-guard"&&r.p1.frame===805,"native warm defense")).last;
   assert(!(await rows()).some(r=>r.tick>begin&&r.tick<=gate.tick&&r.p1.admitted===frame));
   await p.keyboard.down(key);const entry=(await waitFight(r=>r.p1.admitted===frame,"fresh true warm-guard grant")).last;await p.keyboard.up(key);await p.keyboard.up("s");
   await waitFight(r=>r.p1.frame===1&&r.p1.active==="move","native action returns standing");return [guard.p1.frame,gate.p1.frame,entry.p1.frame];
  };
  const j=await warmFromWalk("j",204),u=await warmFromWalk("u",347);
  const proof=await p.evaluate(()=>__bankaiProof);assert(proof.ownGuardArt>0&&proof.downArt>0&&proof.downUArt>0&&!((await rows()).some(r=>r.contacts.length)));
  assert.deepEqual(proof.sounds.filter(v=>[791,794,761,867,18].includes(v)),[791,794,761,867,18]);
  console.log(JSON.stringify({j,u,guard:proof.ownGuardArt,jArt:proof.downArt,uArt:proof.downUArt,sounds:proof.sounds}));return;
 }
 if(bankaiGroundReverse){
  await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p2.x-r.p1.x>160,"true retreat opposite target");await p.keyboard.up("a");await waitFight(r=>r.p1.frame===1,"reverse standing");
  const begin=(await rows()).at(-1).tick;
  await p.keyboard.down("j");const first=(await waitFight(r=>r.p1.frame===145&&r.p1.active==="bankai-j","original reverse J1")).last;await p.keyboard.up("j");assert.equal(first.p1.facing,-1);
  await waitFight(r=>r.p1.frame===151,"original J2 grant");await p.keyboard.down("j");const second=(await waitFight(r=>r.p1.frame===162&&r.p1.active==="bankai-j2","original reverse J2")).last;await p.keyboard.up("j");assert.equal(second.p1.facing,-1);
  await waitFight(r=>r.p1.frame===170,"original J3 grant");await p.keyboard.down("j");const third=(await waitFight(r=>r.p1.frame===182&&r.p1.active==="bankai-j3","original reverse J3")).last;await p.keyboard.up("j");assert.equal(third.p1.facing,-1);
  await waitFight(r=>r.p1.frame===191,"complete reverse source J3");await waitFight(r=>r.p1.frame===1,"original reverse J3 recovery");
  const tail1=(await rows()).filter(r=>r.tick>begin);assert(!tail1.some(r=>r.contacts.length));
  const d=(await rows()).at(-1);if(d.p1.facing!==-1){await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1,"reverse direction");await p.keyboard.up("a");await waitFight(r=>r.p1.frame===1,"reverse stand");}
  await p.keyboard.down("w");await p.keyboard.down("j");const upper=(await waitFight(r=>r.p1.frame===238&&r.p1.active==="bankai-up-j","true reverse upper J")).last;await p.keyboard.up("j");await p.keyboard.up("w");assert.equal(upper.p1.facing,-1);
  await waitFight(r=>r.p1.frame===255,"native upper aerial grant");await waitFight(r=>r.p1.active==="move"&&r.p1.frame===76,"native gravity resumes");await waitFight(r=>r.p1.frame===1,"native landing");
  const after=(await rows()).filter(r=>r.tick>begin);assert(!after.some(r=>r.contacts.length));assert(after.every(r=>r.p2.hp===1000));
  const pf=await p.evaluate(()=>__bankaiProof);assert(pf.secondArt&&pf.thirdArt&&pf.upperArt&&pf.black&&pf.upperDark);
  assert.deepEqual(pf.sounds.filter(v=>[703,761,319,817].includes(v)),[703,703,761,319,817,319]);
  console.log(JSON.stringify({frames:[first.p1.frame,second.p1.frame,third.p1.frame,upper.p1.frame],reverse:[first.p1.facing,second.p1.facing,third.p1.facing,upper.p1.facing],draw:[pf.secondArt,pf.thirdArt,pf.upperArt],hp:after.at(-1).p2.hp,sounds:pf.sounds}));return;
 }
 if(bankaiBurst){
  await waitFight(r=>r.p1.qi===300&&r.p1.frame===1,"training restore full qi");
  const before=(await rows()).at(-1).tick;
  await p.keyboard.down("o");await p.clock.runFor(100);await p.keyboard.up("o");assert(!(await rows()).some(r=>r.tick>before&&r.p1.burst));
  if(bankaiBurstLow){
   const energies=[];
   for(const d of ["a","d","a","d"]){await p.keyboard.down(d);await p.keyboard.down("l");await waitFight(r=>r.groundBisha.bankaiDash?.frame===36,"real stamina-paid dash");await p.keyboard.up("l");await p.keyboard.up(d);const stop=(await waitFight(r=>r.p1.frame===1&&!r.groundBisha.bankaiDash,"dash stand")).last;energies.push(stop.p1.energy);await p.clock.runFor(40);}
   assert.deepEqual(energies,[80,60,40,20]);
  }
  await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.x-r.p1.x<45,"real opponent facing and fist range");await p.keyboard.up("ArrowLeft");
  await p.keyboard.down("Numpad1");const hit=(await waitFight(r=>r.contacts.some(h=>h.attacker==="p2"),"real received first J")).last;await p.keyboard.up("Numpad1");assert.equal(hit.p1.hp,980);assert.equal(hit.p1.frame,826);
  const startBefore=await p.evaluate(()=>__bankaiProof);
  if(bankaiBurstLow){
   assert.equal(hit.p1.energy,20);await p.keyboard.down("o");await waitFight(r=>r.p1.frame===1,"hurt recovery without burst");await p.keyboard.up("o");
   const later=(await rows()).filter(r=>r.tick>hit.tick);assert(!later.some(r=>r.p1.burst));assert.equal(later.at(-1).p1.qi,300);
   const proof=await p.evaluate(()=>__bankaiProof);assert.equal(proof.burstArt,0);assert(!proof.airHurtPcm.slice(startBefore.airHurtPcm.length).includes(21572));console.log(JSON.stringify({energy:hit.p1.energy,qi:later.at(-1).p1.qi,burst:false,art:proof.burstArt}));return;
  }
  await p.keyboard.down("o");const start=(await waitFight(r=>r.p1.burst?.hold===42,"actual hurt-break O")).last;await p.keyboard.up("o");assert.equal(start.p1.qi,200);assert.equal(start.p1.energy,0);
  const resume=(await waitFight(r=>r.p1.burst?.hold===0&&r.p1.burst?.fx===911,"real burst resumes")).last;
  const holdRows=(await rows()).filter(r=>r.tick>=start.tick&&r.tick<=resume.tick);assert.equal(new Set(holdRows.map(r=>r.world)).size,1);assert(holdRows.length>=42);
  const strike=(await waitFight(r=>r.contacts.some(h=>h.type==="bankai-burst"),"fixed original burst rectangle hits")).last;
  assert.equal(strike.p2.hp,950);assert.equal(strike.p1.frame,1);
  await waitFight(r=>r.p2.frame===1051,"real burst heavy floor");
  const end=(await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&!r.p1.burst,"real burst recovery")).last;
  const pf=await p.evaluate(()=>__bankaiProof),pcm=pf.airHurtPcm.slice(startBefore.airHurtPcm.length);assert(pf.burstArt>=40&&pf.burstGold>0&&pcm.filter(n=>n===21572).length===1&&pcm.filter(n=>n===31505).length===1,JSON.stringify({burstArt:pf.burstArt,burstGold:pf.burstGold,pcm}));
  console.log(JSON.stringify({start:[start.p1.frame,start.p1.qi,start.p1.energy],hold:holdRows.length,hit:[strike.p1.frame,strike.p2.hp],end:[end.p1.hp,end.p2.hp],art:pf.burstArt,gold:pf.burstGold,pcm}));return;
 }
 if(bankaiNeutralAirHurt){
  const jump=async()=>{
   await p.keyboard.down("k");await waitFight(r=>r.p1.frame===62,"native jump");await p.keyboard.up("k");
   await waitFight(r=>r.p1.frame===70,"native midair");
  }
  await jump();
  const high=(await waitFight(r=>r.p1.y>=462.75&&r.p1.y<485&&r.p1.frame!==1,"true high descent")).last,highMedia=await p.evaluate(()=>__bankaiProof);
  await p.keyboard.down("s");await p.keyboard.down("Numpad1");await waitFight(r=>[132,133].includes(r.p2.frame),"real high fist");await p.keyboard.up("Numpad1");await p.keyboard.up("s");
  await waitFight(r=>r.p1.frame===1&&r.p2.frame===1,"high clean landing");assert(!(await rows()).some(r=>r.tick>high.tick&&r.contacts.length));const highAfter=await p.evaluate(()=>__bankaiProof);assert(highAfter.airHurtPcm.slice(highMedia.airHurtPcm.length).includes(3990));
  await jump();
  const low=(await waitFight(r=>r.p1.y>=499.65&&r.p1.y<520&&r.p1.frame!==1,"true low descent")).last,lowMedia=await p.evaluate(()=>__bankaiProof);
  await p.keyboard.down("s");await p.keyboard.down("Numpad1");
  const hit=(await waitFight(r=>r.contacts.some(h=>h.attacker==="p2"),"actual airborne fist")).last;await p.keyboard.up("Numpad1");await p.keyboard.up("s");
  const h=hit.contacts.find(h=>h.attacker==="p2");assert.deepEqual([h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y],[980,-2,-3]);assert.equal(hit.p1.active,"bankai-hurt");assert.equal(hit.p1.frame,826);assert(!hit.p1.guarding);
  await waitFight(r=>r.p1.frame===833,"native last hurt frame");
  await waitFight(r=>r.p1.frame===1&&r.p1.hp===1000,"actual recovery");
  const trace=(await rows()).filter(r=>r.tick>hit.tick&&r.p1.active==="bankai-hurt");assert(trace.some(r=>r.p1.y===570));assert(Math.min(...trace.map(r=>r.p1.y))<hit.p1.y);
  const proof=await p.evaluate(()=>__bankaiProof);const pcm=proof.airHurtPcm.slice(lowMedia.airHurtPcm.length);assert(proof.ownGuardArt>0&&!proof.ownGuardFx&&proof.airHurtFx>lowMedia.airHurtFx&&pcm.includes(8064)&&pcm.includes(16128)&&!pcm.includes(3990));console.log(JSON.stringify({pcm,hitFx:proof.airHurtFx-lowMedia.airHurtFx,high:high.p1.y,low:low.p1.y,hit:[hit.p1.y,h.hpAfter,h.hurtVelocity],min:Math.min(...trace.map(r=>r.p1.y)),hurtArt:proof.ownGuardArt,sounds:proof.sounds}));return;
 }
 if(bankaiAirDash){
  if(bankaiAirDashReverse){await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p1.x<550,"real left walk");}
  await p.keyboard.down("k");await waitFight(r=>r.p1.frame===62,"native jump");await p.keyboard.up("k");if(bankaiAirDashReverse)await p.keyboard.up("a");
  await waitFight(r=>r.p1.frame===70,"native air grant");
  const before=await p.evaluate(()=>__bankaiProof);
  if(bankaiAirDashReverse)await p.keyboard.down("d");
  await p.keyboard.down("l");const entry=(await waitFight(r=>r.groundBisha.bankaiDash?.frame===35,"real air dash entry")).last;await p.keyboard.up("l");if(bankaiAirDashReverse)await p.keyboard.up("d");
  assert.equal(entry.p1.energy,70);if(bankaiAirDashReverse)assert.equal(entry.p1.facing,-1);
  const launch=(await waitFight(r=>r.groundBisha.bankaiDash?.frame===36,"real air launch")).last;assert(Math.abs(launch.p1.vecX-27.6*launch.p1.facing)<1e-9);
  const stop=(await waitFight(r=>r.groundBisha.bankaiDash?.frame===45,"real air stop")).last;assert.equal(stop.p1.y,entry.p1.y);
  const fall=(await waitFight(r=>!r.groundBisha.bankaiDash&&r.p1.frame===76,"true air dash F50 fall")).last;assert.equal(fall.ichigoJump.jumpTimes,0);assert(Math.abs(fall.p1.x-entry.p1.x-269.1*entry.p1.facing)<1e-6);assert.equal(fall.p1.y,entry.p1.y);
  if(bankaiAirDashChain){
   await p.keyboard.down("j");await waitFight(r=>r.p1.frame===94&&r.p1.active==="bankai-air-j","air dash preserves original air J");await p.keyboard.up("j");
   await waitFight(r=>r.p1.frame===101&&r.p1.active==="bankai-air-j","real air J grant U");await p.keyboard.down("u");await waitFight(r=>r.p1.frame===110&&r.p1.active==="bankai-air-u","real air J to U");await p.keyboard.up("u");
   const land=(await waitFight(r=>r.p1.frame===123&&r.p1.active==="bankai-air-u","real main-floor dive contact")).last;
   await waitFight(r=>r.p1.frame===1,"actual chain recover");const proof=await p.evaluate(()=>__bankaiProof);assert(proof.airArt>0&&proof.diveArt>0&&proof.diveShadow>0&&proof.bankaiAirDust>0);assert.deepEqual(proof.sounds.filter(v=>[18,960703,716,721,728,319].includes(v)),[18,960703,716,721,728,319]);assert(!(await rows()).some(r=>r.contacts.length));console.log(JSON.stringify({fall:[fall.p1.x,fall.p1.y,fall.ichigoJump.jumpTimes],landing:land.p1.y,airArt:proof.airArt,diveArt:proof.diveArt,shadow:proof.diveShadow,sounds:proof.sounds}));return;
  }
  await p.keyboard.down("l");await p.keyboard.down("k");await p.clock.runFor(80);await p.keyboard.up("k");await p.keyboard.up("l");assert(!(await rows()).some(r=>r.tick>fall.tick&&r.groundBisha.bankaiDash));
  const land=(await waitFight(r=>r.p1.frame===1&&r.ichigoJump.jumpTimes===2,"real landing replenishes")).last;
  const proof=await p.evaluate(()=>__bankaiProof);assert(proof.bankaiAirDust>0&&proof.bankaiDashGray>before.bankaiDashGray);assert.equal(proof.bankaiDashDust,before.bankaiDashDust);assert.equal(proof.sounds.filter(v=>v===18).length,1);
  console.log(JSON.stringify({entry:[entry.p1.x,entry.p1.y,entry.p1.energy],fall:[fall.p1.x,fall.p1.y,fall.ichigoJump.jumpTimes],land:[land.p1.y,land.ichigoJump.jumpTimes],airDust:proof.bankaiAirDust,draw:proof.bankaiDashArt,gray:proof.bankaiDashGray,sounds:proof.sounds}));return;
 }
 if(bankaiOwnBreak){
  const energy=[];
  const dash=async dir=>{
   await p.keyboard.down(dir);await p.keyboard.down("l");await waitFight(r=>r.groundBisha.bankaiDash?.frame===36,"real dash launch");await p.keyboard.up("l");await p.keyboard.up(dir);
   const end=(await waitFight(r=>r.p1.frame===1&&!r.groundBisha.bankaiDash,"real dash stand")).last;energy.push(end.p1.energy);await p.clock.runFor(45);return end;
  };
  for(const dir of ["a","d","a","d"])await dash(dir);
  const cur=(await rows()).at(-1),sign=Math.sign(cur.p2.x-cur.p1.x),targetX=cur.p1.x+sign*(269.1+34);
  const dir=cur.p2.x>targetX?"ArrowLeft":"ArrowRight";
  await p.keyboard.down(dir);await waitFight(r=>Math.abs(r.p2.x-targetX)<6,"position original opponent before final dash");await p.keyboard.up(dir);await waitFight(r=>r.p2.frame===1,"opponent standing");
  const end=await dash(sign===1?"d":"a");assert.deepEqual(energy,[80,60,40,20,0]);console.log(JSON.stringify({cur:[cur.p1.x,cur.p2.x],targetX,sign,end:[end.p1.x,end.p2.x]}));
  assert(Math.sign(end.p2.x-end.p1.x)===end.p1.facing&&Math.abs(end.p2.x-end.p1.x)<55,"fifth dash not in melee range");
  const toward=sign===1?"ArrowLeft":"ArrowRight";
  await p.keyboard.down(toward);await waitFight(r=>r.p2.facing===-sign&&Math.abs(r.p1.x-r.p2.x)<40,"opponent face original guard");await p.keyboard.up(toward);
  await p.keyboard.down("s");await waitFight(r=>r.p1.frame===805&&r.p1.guarding,"low stamina guard");await p.keyboard.down("Numpad1");
  const row=(await waitFight(r=>r.contacts.some(h=>h.kind==="break"&&h.attacker==="p2"),"real zero stamina break")).last;await p.keyboard.up("Numpad1");await p.keyboard.up("s");
  const h=row.contacts.find(h=>h.kind==="break");assert.equal(h.hpBefore-h.hpAfter,3);assert.equal(h.energyAfter,0);assert.equal(h.holdAnimation,42);assert.equal(h.breakFx.symbolId,679);
  await waitFight(r=>r.p1.frame===833,"real hurt range");await waitFight(r=>r.p1.frame===1&&r.p1.hp===1000,"original recover");
  const proof=await p.evaluate(()=>__bankaiProof);assert(proof.ownGuardFx>0&&proof.ownBreakFx>0&&proof.sounds.includes(14)&&proof.ownBreakAudio===1,JSON.stringify(proof));
  console.log(JSON.stringify({energy,end:[end.p1.x,end.p2.x],hit:[h.hpBefore,h.hpAfter,h.energyBefore,h.energyAfter,h.holdAnimation],guard:proof.ownGuardFx,break:proof.ownBreakFx,breakAudio:proof.ownBreakAudio,sounds:proof.sounds}));return;
 }
 if(bankaiJ3Dash){
  await p.keyboard.down("j");await waitFight(r=>r.p1.active==="bankai-j","J1");await p.keyboard.up("j");
  await waitFight(r=>r.p1.frame===151,"J2 grant");await p.keyboard.down("j");await waitFight(r=>r.p1.active==="bankai-j2","J2");await p.keyboard.up("j");
  await waitFight(r=>r.p1.frame===170,"J3 grant");await p.keyboard.down("j");await waitFight(r=>r.p1.active==="bankai-j3","J3");await p.keyboard.up("j");
  await waitFight(r=>r.contacts.some(h=>h.id==="k3"&&h.hpAfter===900),"real J3 impact");
  await waitFight(r=>r.p1.frame===188,"pre grant");
  await p.keyboard.down("l");await p.clock.runFor(24);await p.keyboard.up("l");assert.equal((await rows()).at(-1).p1.active,"bankai-j3");
  const grant=(await waitFight(r=>r.p1.frame===191,"real dash grant")).last;
  await p.keyboard.down("a");await p.keyboard.down("l");
  const enter=(await waitFight(r=>r.groundBisha.bankaiDash?.frame===35,"real dash enter")).last;
  await p.keyboard.up("l");await p.keyboard.up("a");assert.equal(enter.p1.energy,grant.p1.energy-20);
  const launch=(await waitFight(r=>r.p1.frame===36&&r.groundBisha.bankaiDash,"launch")).last;
  assert(Math.abs(launch.p1.vecX+27.6)<1e-9);const brake=(await waitFight(r=>r.p1.frame===45&&r.groundBisha.bankaiDash,"brake")).last;
  assert.deepEqual(brake.groundBisha.bankaiDash.grants,[false,false,false]);
  const end=(await waitFight(r=>r.p1.frame===1&&!r.groundBisha.bankaiDash,"dash recovery")).last;
  assert(Math.abs(enter.p1.x-end.p1.x-269.1)<1e-6);
  const proof=await p.evaluate(()=>__bankaiProof);assert(proof.thirdArt>0&&proof.bankaiDashArt>20&&proof.bankaiDashGray>0&&proof.bankaiDashDust>0);
  assert(!(await rows()).some(r=>r.tick>enter.tick&&r.p1.active==="bankai-j3"));
  console.log(JSON.stringify({frame:grant.p1.frame,energy:[grant.p1.energy,enter.p1.energy],movement:[enter.p1.x,end.p1.x],art:proof.bankaiDashArt,gray:proof.bankaiDashGray,dust:proof.bankaiDashDust,sounds:proof.sounds}));return;
 }
 if(bankaiLivingZero){
  await waitFight(r=>r.p1.frame===1&&r.p1.qi===300,"training qi");
  for(let n=0;n<10;n++){
   await p.keyboard.down("d");await waitFight(r=>r.p2.x-r.p1.x<50,"approach");await p.keyboard.up("d");await waitFight(r=>r.p1.frame===1,"stand");
   await p.keyboard.down("j");await waitFight(r=>r.p1.active==="bankai-j","J1");await p.keyboard.up("j");
   await waitFight(r=>r.p1.frame===151,"J2 grant");
   await p.keyboard.down("j");await waitFight(r=>r.p1.active==="bankai-j2","J2");await p.keyboard.up("j");
   const grant=(await waitFight(r=>r.p1.frame===170,"super grant")).last;
   if(grant.p2.hp>600){await waitFight(r=>r.p1.frame===1,"recover J2");continue;}
   await p.keyboard.down("s");await p.keyboard.down("i");await waitFight(r=>r.p1.frame===696,"actual super cancel");await p.keyboard.up("s");await p.keyboard.up("i");
   const row=(await waitFight(r=>r.contacts.some(h=>h.id==="cbs"&&h.hpAfter===0),"living zero contact")).last;
   const h=row.contacts.find(h=>h.id==="cbs");assert.equal(h.rawDamage,600);assert.equal(row.p2.hp,0);
   await waitFight(r=>r.p2.frame===1051,"living zero floor");await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"living zero training recovery");
   const proof=await p.evaluate(()=>__bankaiProof);assert(proof.ultimateArt>100);console.log(JSON.stringify({livingZero:[h.hpBefore,h.hpAfter],art:proof.ultimateArt}));return;
  }throw Error("could not reach living-zero HP with actual chain");
 }
 if(bankaiOwnGuard){
  const guard=async()=>{
   await p.keyboard.down("s");await waitFight(r=>r.p1.active==="bankai-guard","real #1168 F802 guard");
   return (await waitFight(r=>r.p1.frame===805&&r.p1.guarding,"native guard hold")).last;
  };
  await waitFight(r=>r.p1.frame===1&&r.p1.qi===300,"original qi ready");
  await guard();await p.keyboard.up("s");await waitFight(r=>r.p1.frame===809&&r.p1.active==="bankai-guard","native F809 recovery");await waitFight(r=>r.p1.frame===1&&r.p1.active==="move","native idle");
  await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.x-r.p1.x<45,"true original P2 fist range");await p.keyboard.up("ArrowLeft");await waitFight(r=>r.p2.frame===1,"P2 ready");
  const initial=await guard(),before=await p.evaluate(()=>__bankaiProof);
  await p.keyboard.down("Numpad1");const block=(await waitFight(r=>r.contacts.some(h=>h.attacker==="p2"&&h.kind==="block"),"Naruto real fist against bankai guard")).last;await p.keyboard.up("Numpad1");
  const h=block.contacts.find(h=>h.attacker==="p2");assert.deepEqual([h.hpBefore,h.hpAfter,h.energyCost,h.energyBefore,h.energyAfter,h.vectorX,h.hitGap,h.holdAnimation],[1000,999,4,100,96,-2,4,5]);
  await p.keyboard.down("i");await p.clock.runFor(10);await p.keyboard.up("i");assert((await rows()).at(-1).p1.active==="bankai-guard");
  await waitFight(r=>r.groundBisha.bankaiOwnGuard?.hiting===false,"original defense-hit hold releases");
  await p.keyboard.down("i");const superEntry=(await waitFight(r=>r.p1.active==="bankai-super-bisha"&&r.p1.frame===696,"guard original S+I grant")).last;await p.keyboard.up("i");await p.keyboard.up("s");assert(!superEntry.p1.guarding&&superEntry.p1.qi===0);
  const cbs=(await waitFight(r=>r.contacts.some(h=>h.id==="cbs"&&h.hpAfter===400),"real guarded cancel ultimate hit")).last.contacts.find(h=>h.id==="cbs");assert.equal(cbs.rawDamage,600);
  await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.hp===1000&&r.p2.hp===1000&&r.p1.qi===300,"real recovery");
  const approach=async()=>{
   await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.x-r.p1.x<45,"P2 actual near again");await p.keyboard.up("ArrowLeft");await waitFight(r=>r.p1.frame===1&&r.p2.frame===1,"both idle");
  };
  await approach();await guard();await p.keyboard.down("j");const down=(await waitFight(r=>r.p1.active==="bankai-down-j"&&r.p1.frame===204,"original guard S+J")).last;await p.keyboard.up("j");await p.keyboard.up("s");assert(!down.p1.guarding);
  const kj=(await waitFight(r=>r.contacts.some(h=>h.id==="kj1"&&h.hpAfter===920),"real original down J")).last.contacts.find(h=>h.id==="kj1");assert.equal(kj.rawDamage,80);
  await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"original normal recovery");
  await approach();await guard();await p.keyboard.down("u");const skill=(await waitFight(r=>r.p1.active==="bankai-down-u"&&r.p1.frame===347,"original guard S+U")).last;await p.keyboard.up("u");await p.keyboard.up("s");assert(!skill.p1.guarding);
  const u=(await waitFight(r=>r.contacts.some(h=>h.id==="zh2"&&h.hpAfter===920),"real original down U")).last.contacts.find(h=>h.id==="zh2");assert.equal(u.rawDamage,80);
  await waitFight(r=>r.p2.frame===1051,"original heavy landing");await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"original recovery");
  const pf=await p.evaluate(()=>__bankaiProof);assert(pf.ownGuardArt>0&&pf.ownGuardFx>0&&pf.sounds.includes(14),JSON.stringify({ownGuardArt:pf.ownGuardArt,ownGuardFx:pf.ownGuardFx,sounds:pf.sounds}));console.log(JSON.stringify({guard:initial.p1.frame,block:[h.hpBefore,h.hpAfter,h.energyAfter,h.holdAnimation],earlyDenied:true,super:[cbs.sourceFrame,cbs.hpAfter],down:[kj.sourceFrame,kj.hpAfter],skill:[u.sourceFrame,u.hpAfter],art:pf.ownGuardArt,fx:pf.ownGuardFx,sounds:pf.sounds.slice(before.sounds.length)}));return;
 }
 if(bankaiDash){
  await waitFight(r=>r.p1.frame===1&&r.p1.qi===300,"original training restore");
  const before=(await rows()).at(-1);assert(before.p1.x>300);
  await p.keyboard.down("a");await p.keyboard.down("l");
  const open=(await waitFight(r=>r.p1.active==="bankai-dash","true transformed ground dash")).last;await p.keyboard.up("a");await p.keyboard.up("l");
  const launch=(await waitFight(r=>r.groundBisha.bankaiDash?.frame===36,"original F36 raw dash")).last;
  assert.deepEqual([launch.groundBisha.bankaiDash.cross,launch.groundBisha.bankaiDash.allowBeHit,launch.groundBisha.bankaiDash.grants],[true,false,[true,true,true]]);
  assert(Math.abs(launch.p1.vecX+27.6)<1e-8);assert.equal(open.p1.energy,before.p1.energy-20);
  const brake=(await waitFight(r=>r.groundBisha.bankaiDash?.frame===45,"original F45 brake")).last;assert.deepEqual([brake.groundBisha.bankaiDash.cross,brake.groundBisha.bankaiDash.allowBeHit,brake.groundBisha.bankaiDash.grants],[false,true,[false,false,false]]);
  const end=(await waitFight(r=>r.p1.frame===1&&r.p1.active==="move","F50 idle")).last;assert(Math.abs(end.p1.x-open.p1.x+269.1)<1e-7);
  await waitFight(r=>!r.groundBisha.bankaiDashShadow.retained,"original shadow fade");
  // Loaded ground dash must not be substituted for missing 鬼步, or grant walking 超必杀.
  const negative=(await rows()).at(-1).tick;await p.keyboard.down("s");await p.keyboard.down("l");await p.clock.runFor(90);await p.keyboard.up("l");await p.keyboard.up("s");assert(!(await rows()).some(r=>r.tick>negative&&r.p1.active==="bankai-dash"));
  await p.keyboard.down("d");await waitFight(r=>r.p1.frame>=10&&r.p1.frame<18,"real walk before super");
  const walking=(await rows()).at(-1).tick;await p.keyboard.down("s");await p.keyboard.down("i");await p.clock.runFor(90);await p.keyboard.up("i");await p.keyboard.up("s");await p.keyboard.up("d");assert(!(await rows()).some(r=>r.tick>walking&&r.p1.active==="bankai-super-bisha"));
  await waitFight(r=>r.p1.frame===1,"original standing");
  const results=[];
  const cast=async(kind)=>{
   await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&r.p1.qi===300,"original both recover");
   const idle=(await rows()).at(-1),sign=Math.sign(idle.p2.x-idle.p1.x),gap=Math.abs(idle.p2.x-idle.p1.x);
   if(gap>90||gap<60){const toward=gap>90,move=(sign===1)===toward?"ArrowLeft":"ArrowRight";await p.keyboard.down(move);await waitFight(r=>toward?Math.abs(r.p2.x-r.p1.x)<85:Math.abs(r.p2.x-r.p1.x)>75,"original P2 gap");await p.keyboard.up(move);}
   await waitFight(r=>r.p2.frame===1&&r.p1.frame===1&&r.p1.facing===sign,"real direction and stance");
   const initial=(await rows()).at(-1);
   await p.keyboard.down("l");const admitted=(await waitFight(r=>r.groundBisha.bankaiDash?.frame===36,"actual F36 bisha grants")).last;assert.equal(admitted.p1.energy,initial.p1.energy-20);
   const dir=kind==="upper"?"w":kind==="super"?"s":null;if(dir)await p.keyboard.down(dir);await p.keyboard.down("i");
   const chosen=(await waitFight(r=>r.p1.active==="bankai-"+kind+"-bisha","actual dash cancellation")).last;
   await p.keyboard.up("i");if(dir)await p.keyboard.up(dir);await p.keyboard.up("l");
   assert.equal(chosen.groundBisha.bankaiDash,null);assert(!chosen.groundBisha.bankaiDashShadow.active);assert.equal(chosen.p1.qi,kind==="super"?0:200);
   assert(Math.abs(chosen.p1.x-admitted.p1.x)>0);
   const id=kind==="ground"?"bs":kind==="upper"?"sbs":"cbs";
   const hit=(await waitFight(r=>r.contacts.some(h=>h.id===id),"actual signed cancelled super damage")).last.contacts.find(h=>h.id===id);
   assert.equal(hit.rawDamage,kind==="ground"?300:kind==="super"?600:20);
   if(kind==="upper")await waitFight(r=>r.contacts.some(h=>h.id==="sbs2"),"upper final real hurtType1");
   await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"native cancelled super recovery");
   results.push([kind,admitted.p1.frame,chosen.p1.frame,hit.sourceFrame,hit.hpAfter,chosen.p1.x-admitted.p1.x]);
  };
  await cast("ground");await cast("upper");await cast("super");
  const pf=await p.evaluate(()=>__bankaiProof);assert(pf.bankaiDashArt>25&&pf.bankaiDashGray>0&&pf.bankaiDashDust>0);assert.equal(pf.sounds.filter(v=>v===18).length,4);
  console.log(JSON.stringify({normal:[open.p1.x,end.p1.x,launch.p1.vecX],results,ghostDenied:true,walkSuperDenied:true,art:pf.bankaiDashArt,gray:pf.bankaiDashGray,dust:pf.bankaiDashDust,sounds:pf.sounds.filter(v=>v===18)}));return;
 }
 if(bankaiBishaGuard){
  const reach=async()=>{
   await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.qi===300&&r.p2.hp===1000&&r.p2.energy>=100,"original full recovery");
   await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.x-r.p1.x<45,"real P2 approaches");await p.keyboard.up("ArrowLeft");await waitFight(r=>r.p2.frame===1,"P2 stand");
   await p.keyboard.down("ArrowDown");await waitFight(r=>r.p2.active==="guard"&&r.p2.guarding,"real front guard");
  };
  const cast=async(kind="ground",result="block")=>{
   const dir=kind==="super"?"s":kind==="up"?"w":null;if(dir)await p.keyboard.down(dir);await p.keyboard.down("i");
   await waitFight(r=>r.p1.active==="bankai-"+(kind==="up"?"upper":kind)+"-bisha","real " + kind + " super");
   await p.keyboard.up("i");if(dir)await p.keyboard.up(dir);
   const id=kind==="super"?"cbs":kind==="up"?"sbs":"bs",row=(await waitFight(r=>r.contacts.some(h=>h.id===id&&h.kind===result),"original " + kind + " guard result")).last,h=row.contacts.find(h=>h.id===id);
   return {h,row};
  };
  const release=async()=>{await p.keyboard.up("ArrowDown");await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"native guarded recovery");};
  await reach();let {h,row}=await cast();assert.deepEqual([h.rawDamage,h.hpLost,h.energyCost,h.hitGap,h.holdAnimation,h.vectorX],[300,15,50,8,10,25]);assert.equal(h.energyBefore-h.energyAfter,50);const ground=h;await release();
  await reach();await p.keyboard.down("s");await p.keyboard.down("j");await waitFight(r=>r.p1.active==="bankai-down-j","actual original S+J guard drain");await p.keyboard.up("j");await p.keyboard.up("s");await waitFight(r=>r.contacts.some(h=>h.id==="kj1"&&h.kind==="block"&&h.energyAfter<50),"actual S+J spends90");
  await waitFight(r=>r.p1.frame===1,"actual S+J ends");({h,row}=await cast("ground","break"));assert.deepEqual([h.hpLost,h.energyCost,h.energyAfter,h.hitGap,h.holdAnimation,h.vectorX],[45,50,0,10,42,10]);assert(h.energyBefore<50);const broken=h;await p.keyboard.up("ArrowDown");await waitFight(r=>r.p2.frame===1033||r.p2.frame===1034,"original break ordinary hurt");await release();
  await reach();({h,row}=await cast("super"));assert.deepEqual([h.rawDamage,h.hpLost,h.energyCost,h.hitGap,h.holdAnimation,h.vectorX],[600,30,50,8,10,30]);const ultimate=h;await release();
  await reach();({h,row}=await cast("up"));const start=row.tick;assert.deepEqual([h.rawDamage,h.hpLost,h.energyCost,h.hitGap,h.holdAnimation,h.vectorX],[20,1,4,4,5,0]);
  const last=(await waitFight(r=>r.contacts.some(h=>h.id==="sbs2"&&h.kind==="block"),"final true upper guard")).last;
  const hits=(await rows()).filter(r=>r.tick>=start&&r.tick<=last.tick).flatMap(r=>r.contacts).filter(h=>["sbs","sbs2"].includes(h.id));assert(hits.length>=8&&hits.every(h=>h.kind==="block"&&h.hpLost===1&&h.energyCost===4));assert.equal(hits.at(-1).hitGap,8);assert.equal(hits.at(-1).holdAnimation,10);await release();
  console.log(JSON.stringify({ground:[ground.energyBefore,ground.energyAfter,ground.hpAfter],broken:[broken.energyBefore,broken.energyAfter,broken.hpAfter,broken.hitGap],ultimate:[ultimate.energyBefore,ultimate.energyAfter,ultimate.hpAfter],upper:hits.map(h=>[h.sourceFrame,h.id,h.hpAfter,h.energyAfter])}));return;
 }
 if(bankaiBishaCancels){
  const jab=async(id,after,active,grant)=>{
   await p.keyboard.down("j");await waitFight(r=>r.p1.active===active,"real "+id+" entry");await p.keyboard.up("j");
   await waitFight(r=>r.contacts.some(h=>h.id===id&&h.hpAfter===after),"real "+id+" contact");
   return (await waitFight(r=>r.p1.frame===grant,"original "+id+" grant")).last;
  };
  await waitFight(r=>r.p1.frame===1&&r.p1.qi===300,"native training qi restoration");
  const j1=await jab("k1",970,"bankai-j",151);await p.keyboard.down("i");const low=(await waitFight(r=>r.p1.frame===532&&r.p1.active==="bankai-ground-bisha","actual F151 J1→I")).last;await p.keyboard.up("i");assert(low.tick>j1.tick&&low.p1.qi===200);
  const first=(await waitFight(r=>r.contacts.some(h=>h.id==="bs"),"original ground Bisha after cancel")).last.contacts.find(h=>h.id==="bs");assert.deepEqual([first.hpBefore,first.hpAfter,first.rawDamage],[970,670,300]);
  await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&r.p1.qi===300,"original restoration");
  await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.x-r.p1.x<45,"real target approach");await p.keyboard.up("ArrowLeft");await waitFight(r=>r.p2.frame===1,"ready");
  await jab("k1",970,"bankai-j",151);await jab("k2",940,"bankai-j2",170);
  await p.keyboard.down("j");await waitFight(r=>r.p1.active==="bankai-j3","real J3");await p.keyboard.up("j");
  await waitFight(r=>r.contacts.some(h=>h.id==="k3"&&h.hpAfter===900),"real J3 damage");
  await waitFight(r=>r.p1.frame===188,"early before upper grant");await p.keyboard.down("w");await p.keyboard.down("i");await p.clock.runFor(10);await p.keyboard.up("i");await p.keyboard.up("w");assert((await rows()).at(-1).p1.active==="bankai-j3");
  const grant=(await waitFight(r=>r.p1.frame===191,"true W+I grant")).last;
  await p.keyboard.down("w");await p.keyboard.down("i");const high=(await waitFight(r=>r.p1.frame===601&&r.p1.active==="bankai-upper-bisha","true F191 J3→W+I")).last;await p.keyboard.up("i");await p.keyboard.up("w");assert(high.tick>grant.tick&&high.p1.qi===200);
  await waitFight(r=>r.contacts.some(h=>h.id==="sbs"),"real upper Bisha contact after J3");
  await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"both original recover");
  const trace=(await rows()).filter(r=>r.tick>=high.tick),hits=trace.flatMap(r=>r.contacts).filter(h=>["sbs","sbs2"].includes(h.id));assert(hits.length>4);assert(hits.every(h=>h.rawDamage===20&&h.sourceFrame>=622&&h.sourceFrame<=671));assert.equal(hits[0].hpBefore,900);assert(!trace.some(r=>r.p1.active==="bankai-j3"));
  const pf=await p.evaluate(()=>__bankaiProof);assert(pf.bankaiBishaArt&&pf.riseArt&&pf.riseShadow);
  console.log(JSON.stringify({j1Grant:j1.p1.frame,first:[first.sourceFrame,first.hpAfter],j3Grant:grant.p1.frame,earlyDenied:true,upper:hits.map(h=>[h.sourceFrame,h.id,h.hpAfter])}));return;
 }
 if(bankaiFullTransform){
  const start=(await rows()).at(-1);assert(start.p1.qi<300);
  await p.keyboard.down("j");await p.keyboard.down("k");await p.clock.runFor(90);await p.keyboard.up("k");await p.keyboard.up("j");
  assert(!(await rows()).some(r=>r.tick>start.tick&&r.p1.active==="bankai-full-transform"));
  await waitFight(r=>r.p1.frame===1&&r.p1.qi===300,"original recover to 300");
  await p.keyboard.down("s");await p.keyboard.down("j");await p.keyboard.down("k");await p.clock.runFor(90);await p.keyboard.up("k");await p.keyboard.up("j");await p.keyboard.up("s");
  assert(!(await rows()).some(r=>r.tick>start.tick&&r.p1.active==="bankai-full-transform"));
  await waitFight(r=>r.p1.frame===1,"missing 万解S label normal stance");
  await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.x-r.p1.x<47,"original Naruto approach");await p.keyboard.up("ArrowLeft");await waitFight(r=>r.p2.frame===1,"P2 ready");await p.keyboard.down("Numpad1");
  await waitFight(r=>r.p1.hp===980&&r.p1.frame===826,"real first-form Bankai hurt before transfer");await p.keyboard.up("Numpad1");
  const before=(await waitFight(r=>r.p1.frame===1&&r.p1.hp===980&&r.p1.qi===300,"hurt completed, HP not yet reset")).last,media=await p.evaluate(()=>__bankaiProof);
  const pts=await Promise.all(["KeyJ","KeyK"].map(async(k,i)=>{const q=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(q);return{id:79+i,x:Math.round(q.x+q.width/2),y:Math.round(q.y+q.height/2)};}));
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});
  const transfer=(await waitFight(r=>r.p1.active==="bankai-full-transform"&&r.groundBisha.form[0]===3,"native #1168 second transform")).last;
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});assert.equal(transfer.p1.qi,0);
  await waitFight(r=>r.p1.frame===1063&&r.groundBisha.noFace&&r.groundBisha.face===null,"actual unregistered face absent");
  const opening=(await waitFight(r=>r.groundBisha.form[1]===2310&&r.p1.frame===982,"signed F5 re-init opening")).last;assert.deepEqual([opening.p1.hp,opening.p1.qi],[980,0]);
  await waitFight(r=>r.p1.frame===1008&&!r.groundBisha.casterOnly&&!r.groundBisha.noFace,"original full opening releases");
  await waitFight(r=>r.p1.frame===1&&r.p1.id==="ichigo_xuhua"&&r.groundBisha.form[0]===5,"genuine full-hollow stand");
  const trace=(await rows()).filter(r=>r.tick>=transfer.tick),frozen=trace.filter(r=>r.groundBisha.casterOnly);
  assert(frozen.length>=78);assert(frozen.every(r=>r.groundBisha.face===null&&r.groundBisha.noFace&&r.groundBisha.zoom===3.5));assert.equal(new Set(frozen.map(r=>r.world)).size,1);
  const current=await p.evaluate(()=>__bankaiProof);assert(current.fullOld>0&&current.fullMotion>0&&current.noFaceBack>media.noFaceBack);assert.equal(current.bankaiFace,media.bankaiFace);
  assert.deepEqual(current.sounds.slice(media.sounds.length).filter(v=>[4,1028,1031].includes(v)),[4,1028,1031]);
  assert(trace.some(r=>r.groundBisha.cues.includes(2213)&&r.groundBisha.cues.includes(1028)));
  await p.keyboard.down("a");const walk=(await waitFight(r=>r.p1.id==="ichigo_xuhua"&&r.p1.vecX===-14,"full native walk speed")).last;
  await p.clock.runFor(60);let after=(await rows()).at(-1);assert(after.p1.x<walk.p1.x);await p.keyboard.up("a");await waitFight(r=>r.p1.frame===1,"walk stops");
  await p.keyboard.down("k");await waitFight(r=>r.p1.frame===49,"full original jump launch");await p.keyboard.up("k");await waitFight(r=>r.p1.y<550,"native full air");await waitFight(r=>r.p1.frame===1&&r.p1.y===570&&r.p1.hp===1000,"full landing and recovery");
  await p.keyboard.down("d");await waitFight(r=>r.p1.facing===1&&r.p2.x-r.p1.x<45,"approach true opponent");await p.keyboard.up("d");await waitFight(r=>r.p1.frame===1,"stand near");
  await p.keyboard.down("j");const first=(await waitFight(r=>r.p1.active==="bankai-j","real #2310 J1")).last;await p.keyboard.up("j");assert(first.p1.frame===126||first.p1.frame===127);
  const hit=(await waitFight(r=>r.contacts.some(h=>h.id==="k1"&&h.hpAfter===970),"full J1 actual hit")).last.contacts.find(h=>h.id==="k1");assert.deepEqual([hit.rawDamage,hit.hurtVelocity,hit.hitVO.hurtTime],[30,{x:5,y:0},250]);
  await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"both original recover");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.x-r.p1.x<45,"true P2 return");await p.keyboard.up("ArrowLeft");await waitFight(r=>r.p2.frame===1,"true P2 stands");await p.keyboard.down("Numpad1");
  await waitFight(r=>r.p1.hp===980&&r.p1.frame===897,"full original hurt frame");await p.keyboard.up("Numpad1");await waitFight(r=>r.p1.frame===1&&r.p1.hp===1000,"full original hurt recovery");
  const pf=await p.evaluate(()=>__bankaiProof);assert(pf.fullJ>0&&pf.fullHurt>0);
  console.log(JSON.stringify({entry:[transfer.p1.frame,transfer.p1.qi],handoff:[opening.p1.frame,opening.p1.hp,opening.p1.qi],private:frozen.length,noFace:true,old:pf.fullOld,full:pf.fullMotion,j1:pf.fullJ,hurt:pf.fullHurt,walk:walk.p1.vecX,hit:[hit.sourceFrame,hit.hpAfter],sounds:pf.sounds.slice(media.sounds.length)}));return;
 }
 if(bankaiSuperBisha){
  const idle=(await rows()).at(-1);assert(idle.p1.qi<300);
  await p.keyboard.down("s");await p.keyboard.down("i");await p.clock.runFor(90);await p.keyboard.up("i");await p.keyboard.up("s");assert(!(await rows()).some(r=>r.tick>idle.tick&&r.p1.active==="bankai-super-bisha"));
  await waitFight(r=>r.p1.frame===1&&r.p1.qi===300,"original restore to 300");
  const before=await p.evaluate(()=>__bankaiProof),accepted=[];
  const cast=async(touch=false,from=1000)=>{
   if(touch){const pts=await Promise.all(["KeyS","KeyI"].map(async(k,i)=>{const q=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(q);return{id:70+i,x:Math.round(q.x+q.width/2),y:Math.round(q.y+q.height/2)};}));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});}else{await p.keyboard.down("s");await p.keyboard.down("i");}
   const enter=(await waitFight(r=>r.p1.active==="bankai-super-bisha"&&r.p1.frame===696,"authentic #1168 super entry")).last;assert.equal(enter.p1.qi,0);
   if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up("i");await p.keyboard.up("s");}
   await waitFight(r=>r.p1.frame===699&&r.groundBisha.casterOnly,"original super private focus");
   await waitFight(r=>r.p1.frame===720&&!r.groundBisha.casterOnly,"original super resumes");
   const h=(await waitFight(r=>r.contacts.some(h=>h.id==="cbs"),"real 600-damage marker")).last.contacts.find(h=>h.id==="cbs");
   assert.deepEqual([h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity,h.hitVO.hurtType],[722,from,from-600,{x:30,y:0},1]);
   await waitFight(r=>r.p2.frame===1051,"authentic heavy landing");await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&r.p1.qi===300,"full original recovery");
   const tr=(await rows()).filter(r=>r.tick>=enter.tick),frozen=tr.filter(r=>r.groundBisha.casterOnly);assert(frozen.length>=40);assert.equal(new Set(frozen.map(r=>r.world)).size,1);assert(frozen.every(r=>r.groundBisha.zoom===3.5));assert(!tr.some(r=>r.groundBisha.shots.length));accepted.push([h.hpBefore,h.hpAfter,frozen.length]);
  };
  // Genuine J1->J2 in the signed #1168 clock, then the actual F170 grant.
  await p.keyboard.down("j");await waitFight(r=>r.p1.active==="bankai-j","real J1");await p.keyboard.up("j");
  await waitFight(r=>r.contacts.some(h=>h.id==="k1"&&h.hpAfter===970),"J1 real 30");await waitFight(r=>r.p1.frame===151,"real J2 grant");
  await p.keyboard.down("j");await waitFight(r=>r.p1.active==="bankai-j2","real J2");await p.keyboard.up("j");
  await waitFight(r=>r.contacts.some(h=>h.id==="k2"&&h.hpAfter===940),"J2 real 30");
  await waitFight(r=>r.p1.frame===170,"authored J2 super cancel grant");
  await cast(false,940);
  await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.x-r.p1.x<50,"approach from knockback using original P2 input");await p.keyboard.up("ArrowLeft");await waitFight(r=>r.p2.frame===1&&r.p1.frame===1,"both stand");
  await cast(true,1000);
  const after=await p.evaluate(()=>__bankaiProof),sounds=after.sounds.slice(before.sounds.length);assert(after.ultimateArt>150&&after.ultimateAlpha>0);assert.deepEqual(sounds.filter(v=>[4,1028,1031].includes(v)),[4,1028,1031,4,1028,1031]);
  console.log(JSON.stringify({lowQiDenied:true,j2Cancel:true,touch:true,accepted,art:after.ultimateArt,alpha:after.ultimateAlpha,sounds}));return;
 }
 if(bankaiUpperBisha){
  await waitFight(r=>r.p1.frame===1&&r.p1.qi===300,"original training qi restore");
  const initial=(await rows()).at(-1);
  await p.keyboard.down("w");await p.keyboard.down("i");const start=(await waitFight(r=>r.p1.frame===601,"original #1168 upper Bisha")).last;
  await p.keyboard.up("i");await p.keyboard.up("w");assert.equal(start.p1.qi,200);
  await waitFight(r=>r.p1.frame===603&&r.groundBisha.casterOnly,"private starting face");
  await waitFight(r=>r.p1.frame===612&&!r.groundBisha.casterOnly,"private resume");
  const rising=(await waitFight(r=>r.p1.frame===621&&r.p1.y<initial.p1.y-90,"authentic rise and stop")).last;
  let landed=await waitFight(r=>r.contacts.some(h=>h.id==="sbs"),"upper bisha original spatial hit");
  assert.equal(landed.last.contacts.find(h=>h.id==="sbs").rawDamage,20);
  await waitFight(r=>r.contacts.some(h=>h.id==="sbs2"),"original late hurtType1");
  await waitFight(r=>r.p2.frame===1051,"original landing frame");
  await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"true both land and recover");
  const tr=(await rows()).filter(r=>r.tick>=start.tick),frozen=tr.filter(r=>r.groundBisha.casterOnly),hits=tr.flatMap(r=>r.contacts).filter(h=>h.id==="sbs"||h.id==="sbs2");
  assert(frozen.length>=16);assert.equal(new Set(frozen.map(r=>r.world)).size,1);
  assert(hits.length>5);assert.equal(hits.at(-1).hitVO.hurtType,1);assert.deepEqual(hits.map(h=>h.sourceFrame),Array.from({length:13},(_,i)=>622+4*i));
  assert.equal(hits.at(-1).hpAfter,740);assert(!tr.some(r=>r.groundBisha.shots.length));
  const pf=await p.evaluate(()=>__bankaiProof);assert(pf.riseArt>100&&pf.riseShadow>0&&pf.bankaiFace>0);assert.deepEqual(pf.sounds.filter(id=>[8,320,716].includes(id)),[8,320,...Array(11).fill(716)]);
  console.log(JSON.stringify({rise:[rising.p1.x-initial.p1.x,rising.p1.y-initial.p1.y],private:frozen.length,hits:hits.map(h=>[h.sourceFrame,h.id,h.hpAfter,h.hurtVelocity]),art:pf.riseArt,shadow:pf.riseShadow,face:pf.bankaiFace,sounds:pf.sounds}));return;
 }
 if(bankaiThrow){
  const guard=async()=>{if(!bankaiThrowGuard)return;await p.keyboard.down("ArrowDown");await waitFight(r=>r.p2.active==="guard"&&r.p2.guarding,"real guard before throw");};
  const approach=async()=>{
   await p.keyboard.down("d");const n=(await waitFight(r=>r.p1.facing===1&&r.p2.x-r.p1.x<32&&(bankaiThrowGuard?r.p2.guarding:r.p2.frame===1),"real original body-gap approach")).last;
   assert(n.p2.x>n.p1.x);return n;
  };
  await guard();await approach();
  await p.keyboard.down("j");const first=(await waitFight(r=>r.groundBisha.form?.[4]==="bankai-throw"&&r.p1.frame>=460&&r.p1.frame<=462,"original #1168 摔1")).last;
  await p.keyboard.up("j");await p.keyboard.up("d");
  let open=(await waitFight(r=>r.contacts.some(h=>h.id==="sh1"),"Type11 contact")).last;
  if(bankaiThrowGuard){assert.equal(open.contacts.find(h=>h.id==="sh1").bypassedGuard,true);await p.keyboard.up("ArrowDown");}
  let fin=(await waitFight(r=>r.contacts.some(h=>h.id==="sh12"),"real 50 hurt")).last;
  assert.deepEqual([open.p2.frame,open.p2.hp,fin.p2.hp,fin.contacts.find(h=>h.id==="sh12").hurtVelocity],[1033,1000,950,{x:5,y:0}]);
  await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"ordinary restore");
  await guard();await approach();
  const q=await p.locator('#local-duel-controls [data-key="KeyU"]').boundingBox();assert(q);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:88,x:Math.round(q.x+q.width/2),y:Math.round(q.y+q.height/2)}]});
  const second=(await waitFight(r=>r.groundBisha.form?.[4]==="bankai-throw"&&r.p1.frame>=489&&r.p1.frame<=491,"original #1168 摔2")).last;
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await p.keyboard.up("d");
  open=(await waitFight(r=>r.contacts.some(h=>h.id==="sh2"),"Type11 contact")).last;
  if(bankaiThrowGuard){assert.equal(open.contacts.find(h=>h.id==="sh2").bypassedGuard,true);await p.keyboard.up("ArrowDown");}
  fin=(await waitFight(r=>r.contacts.some(h=>h.id==="sh22"),"real 150 fly")).last;
  assert.deepEqual([open.p2.frame,open.p2.hp,fin.p2.hp,fin.contacts.find(h=>h.id==="sh22").hurtVelocity],[1033,1000,850,{x:3,y:0}]);
  await waitFight(r=>r.p2.frame===1051,"native heavy landing");await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"native down and recovery");
  const pf=await p.evaluate(()=>__bankaiProof);assert(pf.throwArt>80&&pf.throwShadow>0);
  assert.deepEqual(pf.sounds.filter(n=>[794,319,761,867].includes(n)),[794,319,761,867]);
  console.log(JSON.stringify({first:[first.p1.frame,50],second:[second.p1.frame,150],contact:[open.p2.frame,fin.p2.hp],art:pf.throwArt,shadow:pf.throwShadow,sounds:pf.sounds,touch:true}));return;
 }
 if(bankaiGroundBisha){
  const hitNow=async(touch=false)=>{
   const before=(await rows()).at(-1);assert.equal(before.p1.qi,300);
   if(touch){const q=await p.locator('#local-duel-controls [data-key="KeyI"]').boundingBox();assert(q);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:92,x:Math.round(q.x+q.width/2),y:Math.round(q.y+q.height/2)}]});}else await p.keyboard.down("i");
   const entry=(await waitFight(r=>r.p1.frame===532&&r.groundBisha?.form?.[4]==="bankai-ground-bisha","authentic ground bisha")).last;
   if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("i");
   assert.equal(entry.p1.qi,200);
   await waitFight(r=>r.p1.frame===535&&r.groundBisha.casterOnly,"private cut-in");
   await waitFight(r=>r.p1.frame===548&&!r.groundBisha.casterOnly,"source resume");
   return entry;
  };
  // Wait genuine Mode40 restoration before turning away. Idle auto-faces its target.
  await waitFight(r=>r.p1.frame===1&&r.p1.qi===300,"original training qi restoration");
  await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p2.x-r.p1.x>160,"retreat reverse");const miss=await hitNow();await p.keyboard.up("a");assert.equal(miss.p1.facing,-1);
  await waitFight(r=>r.p1.frame===581||r.p1.frame===1,"reverse attack ends");
  await waitFight(r=>r.p1.frame===1&&r.p1.qi===300,"original qi restoration");
  let all=(await rows()).filter(r=>r.tick>=miss.tick);assert(!all.some(r=>r.contacts.length||r.groundBisha.shots.length),JSON.stringify({miss:[miss.p1.x,miss.p1.facing,miss.p2.x],hit:all.filter(r=>r.contacts.length||r.groundBisha.shots.length).map(r=>[r.p1.frame,r.p1.x,r.p1.facing,r.p2.x,r.contacts,r.groundBisha.shots])}));const frozen=all.filter(r=>r.groundBisha.casterOnly);assert(frozen.length>=24);assert.equal(new Set(frozen.map(r=>r.world)).size,1);
  await p.keyboard.down("d");await waitFight(r=>r.p1.facing===1&&r.p2.x-r.p1.x<85,"true approach");await p.keyboard.up("d");await waitFight(r=>r.p1.frame===1,"stance");
  const positive=await hitNow(true);
  const h=(await waitFight(r=>r.contacts.some(h=>h.id==="bs"&&h.hpAfter===700),"real body bisha contact")).last.contacts.find(h=>h.id==="bs");assert.deepEqual([h.sourceFrame,h.rawDamage,h.hurtVelocity.x,h.hurtVelocity.y,h.hitVO.hurtType],[551,300,25,0,1]);
  await waitFight(r=>r.p2.frame===1051,"true fly landing");await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"recover");
  all=(await rows()).filter(r=>r.tick>=positive.tick);assert(!all.some(r=>r.groundBisha.shots.length));const pf=await p.evaluate(()=>__bankaiProof);assert(pf.bankaiBishaArt>100&&pf.bankaiBishaShadow>0&&pf.bankaiFace>0&&pf.purple>0);assert.deepEqual(pf.sounds.filter(v=>[8,794,924].includes(v)),[8,794,924,8,794,924]);
  console.log(JSON.stringify({damage:[h.sourceFrame,h.hpAfter,h.hurtVelocity],private:frozen.length,art:pf.bankaiBishaArt,shadow:pf.bankaiBishaShadow,face:pf.bankaiFace,dark:pf.purple,sounds:pf.sounds,reverse:true,touch:true}));return;
 }
 if(bankaiRoofDrop||bankaiRoofGuardDrop){
  const base=(await rows()).at(-1),before=await p.evaluate(()=>__bankaiProof);
  await p.keyboard.down("k");await waitFight(r=>r.ichigoJump?.event==="launch"&&r.p1.frame===62,"native launch");await p.keyboard.down("a");
  await waitFight(r=>r.ichigoJump?.event==="air-launch"&&r.ichigoJump.jumpTimes===0,"true second launch");await p.keyboard.up("k");
  await waitFight(r=>r.p1.x<260,"steer over actual left roof");await p.keyboard.up("a");
  const roof=(await waitFight(r=>r.p1.frame===1&&Math.abs(r.p1.y-493.2)<.01,"stand on actual roof")).last;assert(roof.p1.facing===base.p1.facing);
  if(bankaiRoofGuardDrop){await p.keyboard.down("s");await waitFight(r=>r.p1.frame===805&&r.p1.guarding,"true roof guard");}
  await p.keyboard.down("s");await p.keyboard.down("k");const drop=(await waitFight(r=>r.ichigoJump?.event==="drop"&&r.p1.frame===76,"true F76 platform drop")).last;await p.keyboard.up("k");await p.keyboard.up("s");assert.equal(drop.ichigoJump.jumpTimes,0);if(bankaiRoofGuardDrop)assert.equal(drop.p1.actionState,20);
  const ground=(await waitFight(r=>r.p1.frame===1&&r.p1.y===570,"main-floor actual landing")).last;assert.equal(ground.ichigoJump.jumpTimes,2);
  const trace=(await rows()).filter(r=>r.tick>base.tick);assert.deepEqual(trace.filter(r=>["launch","air-launch","land","drop"].includes(r.ichigoJump?.event)).map(r=>r.ichigoJump.event),["launch","air-launch","land","drop","land"]);assert(!trace.some(r=>r.contacts.length));
  const after=await p.evaluate(()=>__bankaiProof);const media=after.sounds.slice(before.sounds.length).filter(v=>v===7||v===17);assert.deepEqual(media,[7,7,17,17]);console.log(JSON.stringify({roof:[roof.p1.x,roof.p1.y],drop:[drop.p1.frame,drop.ichigoJump.jumpTimes],floor:ground.p1.y,audio:media}));return;
 }
 if(bankaiDoubleJump){
  const start=(await rows()).at(-1),before=await p.evaluate(()=>__bankaiProof);
  const box=await p.locator('#local-duel-controls [data-key="KeyK"]').boundingBox();assert(box);const point={id:91,x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2)};
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[point]});
  const first=(await waitFight(r=>r.ichigoJump?.event==="launch"&&r.p1.frame===62,"first native launch")).last;
  const second=(await waitFight(r=>r.ichigoJump?.event==="air-launch"&&r.p1.frame===62&&r.ichigoJump.jumpTimes===0,"second original air launch")).last;
  assert(second.p1.y<first.p1.y-50);
  const neutral=(await waitFight(r=>r.p1.frame===1&&r.ichigoJump?.jumpTimes===2,"original landing")).last;
  await p.clock.runFor(200);assert.equal((await rows()).at(-1).p1.frame,1);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const trace=(await rows()).filter(r=>r.tick>start.tick);assert.deepEqual(trace.filter(r=>["launch","air-launch","land"].includes(r.ichigoJump?.event)).map(r=>r.ichigoJump.event),["launch","air-launch","land"]);assert(!trace.some(r=>r.contacts.length));
  assert(trace.some(r=>r.ichigoJump.fx.some(f=>f.key==="air")));const after=await p.evaluate(()=>__bankaiProof);assert(after.jumpArt>before.jumpArt&&after.jumpAirArt>before.jumpAirArt&&after.jumpLandArt>before.jumpLandArt);assert.deepEqual(after.sounds.slice(before.sounds.length).filter(v=>v===7||v===17),[7,7,17]);console.log(JSON.stringify({audio:[7,7,17],draw:[after.jumpArt-before.jumpArt,after.jumpAirArt-before.jumpAirArt,after.jumpLandArt-before.jumpLandArt],launch:[first.p1.y,second.p1.y],minY:Math.min(...trace.map(r=>r.p1.y)),landing:neutral.p1.y,capacity:neutral.ichigoJump.jumpTimes,release:true}));return;
 }
 if(upperToAirU){
  // Reverse first so a true W+J launches clear of the opponent. No fake input
  // or fabricated air state; F257 is the only native transition under test.
  await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p2.x-r.p1.x>160,"true retreat");await p.keyboard.up("a");await waitFight(r=>r.p1.frame===1,"stand away");
  await p.keyboard.down("w");await p.keyboard.down("j");await waitFight(r=>r.p1.frame===238&&r.groundBisha?.form?.[4]==="bankai-up-j","real upper J");await p.keyboard.up("j");await p.keyboard.up("w");
  await waitFight(r=>r.p1.frame===254,"not yet grant");await p.keyboard.down("u");await p.clock.runFor(24);await p.keyboard.up("u");assert((await rows()).at(-1).p1.active==="bankai-up-j","early U refused");
  const grant=(await waitFight(r=>r.p1.frame===257,"upper J true air-U authorization")).last;await p.keyboard.down("u");const dive=(await waitFight(r=>r.p1.frame===110&&r.groundBisha?.form?.[4]==="bankai-air-u","true W+J→U")).last;await p.keyboard.up("u");assert(dive.tick>grant.tick&&dive.p1.y<born.p1.y);
  const floor=(await waitFight(r=>r.p1.frame===123,"actual landing impact")).last;await waitFight(r=>r.p1.frame===127,"actual strike aperture");await waitFight(r=>r.p1.frame===1,"actual return");
  const all=await rows();assert(!all.some(r=>r.tick>grant.tick&&r.contacts.length));const pf=await p.evaluate(()=>__bankaiProof);assert(pf.upperArt>10&&pf.diveArt>10&&pf.diveShadow>0);assert.deepEqual(pf.sounds.filter(v=>[817,319,716,721,728].includes(v)),[817,319,716,721,728,319]);console.log(JSON.stringify({floor:floor.p1.y,upperDraw:pf.upperArt,diveDraw:pf.diveArt,shadow:pf.diveShadow,sounds:pf.sounds,empty:true}));return;
 }
 if(neutralUFollow){
  async function strike(){await p.keyboard.down("u");await waitFight(r=>r.p1.frame===274&&r.groundBisha?.form?.[4]==="bankai-ground-u","neutral U");await p.keyboard.up("u");}
  async function confirmFollow(frame,earlier){
   await waitFight(r=>r.p1.frame===earlier,"before original attack grant");await p.keyboard.down("j");await p.clock.runFor(24);await p.keyboard.up("j");assert(!(await rows()).at(-1).p1.active.includes("bankai-j"),"early J refused");
   const grant=(await waitFight(r=>r.p1.frame===frame,"original ground-U J grant")).last;await p.keyboard.down("j");const next=(await waitFight(r=>r.p1.admitted===145&&r.p1.active==="bankai-j","true U→J1")).last;await p.keyboard.up("j");assert(next.tick>grant.tick);
   await waitFight(r=>r.p1.frame===1&&r.p2.hp===1000&&r.p2.frame===1,"recover");return [frame,next.p1.frame,next.p1.x-grant.p1.x];
  }
  await strike();await waitFight(r=>r.p1.frame===318,"true hitTarget label");await waitFight(r=>r.contacts.some(h=>h.id==="zh1"&&h.hpAfter===950),"original first hit");
  const hit=await confirmFollow(329,326);
  const now=(await rows()).at(-1),away=now.p1.x<now.p2.x?-1:1,key=away===-1?"a":"d";await p.keyboard.down(key);await waitFight(r=>r.p1.facing===away&&Math.abs(r.p1.x-r.p2.x)>180,"true retreat");await p.keyboard.up(key);await waitFight(r=>r.p1.frame===1,"stand away");
  await strike();const miss=(await waitFight(r=>r.p1.frame===289,"authored non-contact path")).last;const empty=await confirmFollow(300,297);
  const all=await rows();assert(!(all.some(r=>r.tick>miss.tick&&r.contacts.length)));const pf=await p.evaluate(()=>__bankaiProof);assert.deepEqual(pf.sounds.filter(v=>[716,79401,319,703].includes(v)),[716,79401,319,703,716,79401,319,703]);console.log(JSON.stringify({hit,empty,originalSounds:pf.sounds}));return;
 }
 if(groundUpU){
  async function strike(){await p.keyboard.down("w");await p.keyboard.down("u");const enter=(await waitFight(r=>r.p1.frame===427&&r.groundBisha?.form?.[4]==="bankai-up-u","real ground up U")).last;await p.keyboard.up("u");await p.keyboard.up("w");return enter;}
  const first=await strike();const h=(await waitFight(r=>r.contacts.some(h=>h.id==="zh3"&&h.hitType===6),"signed up U aperture")).last.contacts.find(h=>h.id==="zh3");assert.deepEqual([h.sourceFrame,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y,h.hitVO.hurtType],[434,920,4,-10,1]);
  const mid=(await waitFight(r=>r.p1.frame===445,"air attack grant")).last;assert(mid.p1.y<born.p1.y-100);
  await waitFight(r=>r.p1.active==="move"&&r.p1.frame===76,"source idle restored gravity and original fall");await waitFight(r=>r.p1.frame===1&&r.p2.hp===1000&&r.p2.frame===1,"full recovery");assert((await rows()).some(r=>r.tick>first.tick&&r.p1.frame>=82&&r.p1.frame<86&&r.ichigoJump?.event==="land"),"actual roof/floor landing callback");
  const now=(await rows()).at(-1),away=now.p1.x<now.p2.x?-1:1,key=away===-1?"a":"d";await p.keyboard.down(key);await waitFight(r=>r.p1.facing===away&&Math.abs(r.p1.x-r.p2.x)>160,"true away");await p.keyboard.up(key);await waitFight(r=>r.p1.frame===1,"stand away");
  const second=await strike();await waitFight(r=>r.p1.frame===445,"real F445 air J grant");await p.keyboard.down("j");await waitFight(r=>r.p1.frame===94&&r.groundBisha?.form?.[4]==="bankai-air-j","real W+U->air J");await p.keyboard.up("j");await waitFight(r=>r.p1.active==="move"&&r.p1.frame===76,"air J hands to true fall");await waitFight(r=>r.p1.frame===1,"ground recover");
  const all=await rows();assert(!all.some(r=>r.tick>second.tick&&r.contacts.length));const pf=await p.evaluate(()=>__bankaiProof);assert(pf.upUArt>30&&pf.upUShadow>0&&pf.airArt>0&&pf.black>0);assert.deepEqual(pf.sounds.filter(v=>[761,882,960703].includes(v)),[761,882,761,882,960703]);const moves=all.filter(r=>r.tick>=first.tick&&r.p1.active==="bankai-up-u");assert(moves.some((r,i)=>i>0&&r.p1.x-moves[i-1].p1.x===9&&r.p1.y-moves[i-1].p1.y===-9));console.log(JSON.stringify({...pf,hit:[h.sourceFrame,h.hpAfter,h.hurtVelocity],minY:Math.min(...moves.map(r=>r.p1.y)),reverseChain:true}));return;
 }
 if(groundNeutralU){
  async function strike(){await p.keyboard.down("u");const enter=(await waitFight(r=>r.p1.frame===274&&r.groundBisha?.form?.[4]==="bankai-ground-u","ordinary neutral U")).last;await p.keyboard.up("u");return enter;}
  const first=await strike();const branch=(await waitFight(r=>r.p1.frame===318,"live undamaging checker chooses 招13")).last;assert(branch.p1.x>branch.p2.x);assert.equal(branch.p2.hp,1000);
  const flip=(await waitFight(r=>r.p1.frame===319,"source return facing")).last;assert.equal(flip.p1.facing,-1);
  const h=(await waitFight(r=>r.contacts.some(h=>h.id==="zh1"&&h.hitType===6),"source slash after checker")).last.contacts.find(h=>h.id==="zh1");assert.deepEqual([h.sourceFrame,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y,h.hitVO.hurtType],[323,950,-2,0,0]);
  await waitFight(r=>r.p1.frame===1&&r.p2.hp===1000&&r.p2.frame===1,"ordinary hurt recovery");
  const now=(await rows()).at(-1),away=now.p1.x<now.p2.x?-1:1,key=away===-1?"a":"d";await p.keyboard.down(key);await waitFight(r=>r.p1.facing===away&&Math.abs(r.p1.x-r.p2.x)>180,"true retreat");await p.keyboard.up(key);await waitFight(r=>r.p1.frame===1,"stand reverse");
  const second=await strike();await waitFight(r=>r.p1.frame===289,"real miss branch");await waitFight(r=>r.p1.frame===294,"source miss slash");await waitFight(r=>r.p1.frame===1,"miss returns");const all=await rows();assert(!all.some(r=>r.tick>second.tick&&(r.p1.frame===318||r.contacts.length)));const pf=await p.evaluate(()=>__bankaiProof);
  assert(pf.groundUArt>40&&pf.groundUShadow>0);assert.deepEqual(pf.sounds.filter(v=>[716,79401,319].includes(v)),[716,79401,319,716,79401,319]);console.log(JSON.stringify({...pf,crossed:[branch.p1.x,branch.p2.x],hit:[h.sourceFrame,h.hpAfter,h.hurtVelocity],reverse:true}));return;
 }
 if(groundDownU){
  async function strike(){await p.keyboard.down("s");await p.keyboard.down("u");const enter=(await waitFight(r=>r.p1.frame===347&&r.groundBisha?.form?.[4]==="bankai-down-u","ground down U")).last;await p.keyboard.up("u");await p.keyboard.up("s");await waitFight(r=>r.p1.frame===353,"original launch");return enter;}
  const first=await strike();const h=(await waitFight(r=>r.contacts.some(h=>h.id==="zh2"&&h.hitType===6),"signed S+U hit")).last.contacts.find(h=>h.id==="zh2");assert.deepEqual([h.sourceFrame,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y,h.hitVO.hurtType],[354,920,5,0,1]);
  await waitFight(r=>r.p2.frame===1051,"source fly landing");await waitFight(r=>r.p1.frame===1&&r.p2.hp===1000&&r.p2.frame===1,"full recovery");
  const now=(await rows()).at(-1),away=now.p1.x<now.p2.x?-1:1,key=away===-1?"a":"d";await p.keyboard.down(key);await waitFight(r=>r.p1.facing===away&&Math.abs(r.p1.x-r.p2.x)>130,"turn away with actual world separation");await p.keyboard.up(key);await waitFight(r=>r.p1.frame===1,"stand facing away");
  const second=await strike();await waitFight(r=>r.p1.frame===1,"reverse ends");const all=await rows();assert(!(all.some(r=>r.tick>second.tick&&r.contacts.some(h=>h.id==="zh2"))));const pf=await p.evaluate(()=>__bankaiProof);assert(pf.downUArt>30&&pf.downUShadow>0);assert.deepEqual(pf.sounds.filter(v=>[761,867,18].includes(v)),[761,867,18,761,867,18]);
  const moves=all.filter(r=>r.tick>=first.tick&&r.p1.active==="bankai-down-u");assert(moves.some((r,i)=>i>0&&r.p1.x-moves[i-1].p1.x===39));console.log(JSON.stringify({...pf,hit:[h.sourceFrame,h.hpAfter,h.hurtVelocity],reverse:true}));return;
 }
 if(dive){
  async function launch(chain){
   await p.keyboard.down("k");await waitFight(r=>r.p1.frame===62,"launch");await p.keyboard.up("k");
   await waitFight(r=>r.p1.frame===70&&r.p1.y<born.p1.y-45,"high midair");
   if(chain){await p.keyboard.down("j");await waitFight(r=>r.p1.frame===94,"air J");await p.keyboard.up("j");await waitFight(r=>r.p1.frame===101,"signed air U grant");}
   await p.keyboard.down("u");const enter=(await waitFight(r=>r.p1.frame===110&&r.groundBisha?.form?.[4]==="bankai-air-u","true dive")).last;await p.keyboard.up("u");
   const land=(await waitFight(r=>r.p1.frame===123,"actual floor callback")).last;assert(enter.p1.y<born.p1.y);assert.equal(land.p1.y,578);
   return enter.tick;
  }
  await launch(false);const h=(await waitFight(r=>r.contacts.some(h=>h.id==="tz"&&h.hitType===6),"ground impact")).last.contacts.find(h=>h.id==="tz");assert.deepEqual([h.sourceFrame,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y,h.hitVO.hurtType],[127,890,10,0,1]);
  await waitFight(r=>r.p2.frame===1051,"source ordinary hit fly floor");await waitFight(r=>r.p1.frame===1&&r.p2.hp===1000&&r.p2.frame===1,"source recovery");
  await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p2.x-r.p1.x>150,"reverse retreat");await p.keyboard.up("a");await waitFight(r=>r.p1.frame===1,"grounded");
  const tick=await launch(true);await waitFight(r=>r.p1.frame===1,"reverse chain exits");assert(!(await rows()).some(r=>r.tick>=tick&&r.contacts.some(h=>h.id==="tz")));
  const pf=await p.evaluate(()=>__bankaiProof);assert(pf.diveArt>30&&pf.diveShadow>0);assert.deepEqual(pf.sounds.filter(v=>[716,721,728,319].includes(v)),[716,721,728,319,716,721,728,319]);
  console.log(JSON.stringify({...pf,hit:[h.sourceFrame,h.hpAfter,h.hurtVelocity],reverseChain:true}));return;
 }
 if(air){
  async function jumpStrike(reverse){
   await p.keyboard.down("k");await waitFight(r=>r.p1.frame===62,"real bankai launch");await p.keyboard.up("k");
   await waitFight(r=>r.p1.frame===70&&r.p1.y<born.p1.y-38,"natural midair pose");
   if(!reverse)await waitFight(r=>r.p1.frame===70&&r.p1.y>born.p1.y-48,"ordinary descent still shows F70");
   await p.keyboard.down("j");await waitFight(r=>r.groundBisha?.form?.[4]==="bankai-air-j"&&r.p1.frame===94,"real air J");await p.keyboard.up("j");
   if(!reverse){const hit=(await waitFight(r=>r.contacts.some(h=>h.id==="tk"),"original air marker intersects")).last.contacts.find(h=>h.id==="tk");assert.deepEqual([hit.sourceFrame,hit.hpAfter,hit.hurtVelocity.x,hit.hurtVelocity.y],[97,960,2,6]);}
   if(reverse){const fall=(await waitFight(r=>r.p1.active==="move"&&r.p1.frame===76,"post-slash signed fall")).last;await p.keyboard.down("j");await p.clock.runFor(35);await p.keyboard.up("j");assert(!(await rows()).some(r=>r.tick>fall.tick&&r.p1.admitted===94));}
   await waitFight(r=>r.p1.frame===1&&r.p2.hp===1000,"recover after landing");
  }
  await jumpStrike(false);await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p2.x-r.p1.x>130,"turn away");await p.keyboard.up("a");await waitFight(r=>r.p1.frame===1,"standing before second jump");const t=(await rows()).at(-1).tick;
  await jumpStrike(true);assert(!(await rows()).some(r=>r.tick>t&&r.contacts.some(h=>h.id==="tk")));const pf=await p.evaluate(()=>__bankaiProof);assert(pf.airArt>10);assert.deepEqual(pf.sounds.filter(id=>id===960703),[960703,960703]);console.log(JSON.stringify({airArt:pf.airArt,hit:960,cutPCM:5286,reverse:true}));return;
 }
 if(upper){
  await p.keyboard.down("w");await p.keyboard.down("j");await waitFight(r=>r.p1.frame===238&&r.groundBisha?.form?.[4]==="bankai-up-j","true upper J entry");await p.keyboard.up("j");await p.keyboard.up("w");
  const h1=(await waitFight(r=>r.contacts.some(h=>h.id==="kj21"&&h.hitType===4),"original first upward aperture")).last;const first=h1.contacts.find(c=>c.id==="kj21");
  const h2=(await waitFight(r=>r.contacts.some(h=>h.id==="kj2"&&h.hitType===6),"original second downward stroke")).last;const second=h2.contacts.find(c=>c.id==="kj2");
  assert.equal(first.rawDamage,20);assert.equal(first.hurtVelocity.y,-20);assert.equal(second.rawDamage,70);assert.equal(second.hurtVelocity.y,15);assert.equal(second.hitVO.hurtType,0);
  await waitFight(r=>r.p1.frame===255,"source aerial movement grant");await p.keyboard.down("a");await p.clock.runFor(48);await p.keyboard.up("a");await waitFight(r=>r.p1.active==="move"&&r.p1.frame===76,"upper ends above ground on own fall, not standing");await waitFight(r=>r.p1.frame===82,"real source landing");await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"normal recover");
  const all=await rows(),air=all.filter(r=>r.groundBisha?.form?.[4]==="bankai-up-j"),pf=await p.evaluate(()=>__bankaiProof);assert(pf.upperArt&&pf.upperDark);assert.deepEqual(pf.sounds.filter(id=>id===817||id===319),[817,319]);assert(Math.min(...air.map(r=>r.p1.y))<born.p1.y-50);assert(air.some(r=>r.groundBisha.effects.some(e=>e.source===690))&&air.some(r=>r.groundBisha.effects.some(e=>e.source===507)));assert(!all.some(r=>r.p2.active?.includes("fly")||r.p2.active?.includes("down")));
  console.log(JSON.stringify({...pf,minY:Math.min(...air.map(r=>r.p1.y)),contacts:all.flatMap(r=>r.contacts).map(h=>[h.sourceFrame,h.id,h.hpAfter,h.hurtVelocity.y]),fall:true}));return;
 }
 if(down){
  async function strike(){await p.keyboard.down("s");await p.keyboard.down("j");if(downMissing){await p.clock.runFor(150);await p.keyboard.up("j");await p.keyboard.up("s");return;}await waitFight(r=>r.p1.frame===204&&r.groundBisha?.form?.[4]==="bankai-down-j","original down J");await p.keyboard.up("j");await p.keyboard.up("s");}
  await strike();if(downMissing){assert(!(await rows()).some(r=>r.groundBisha?.form?.[4]==="bankai-down-j"));await waitFight(r=>r.p1.frame===1,"missing down releases");await p.keyboard.down("j");await waitFight(r=>r.p1.frame===146,"independent J1 retained");await p.keyboard.up("j");console.log("missing directional slash preserves original Bankai J1");return;}
  const h=(await waitFight(r=>r.contacts.some(h=>h.id==="kj1"&&h.kind==="hit"&&h.hitType===5),"original heavy magic down J strikes")).last.contacts[0];
  assert.deepEqual([h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y,h.hitVO.hurtTime,h.hitVO.hurtType],[920,-2,0,600,0]);
  await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"ordinary unlaunched damage recovers");
  await p.keyboard.down("ArrowDown");await waitFight(r=>r.p2.active==="guard","P2 guard");await strike();const block=(await waitFight(r=>r.contacts.some(h=>h.id==="kj1"&&h.kind==="block"),"front guard spends 90")).last.contacts[0];
  assert.deepEqual([block.hpBefore-block.hpAfter,block.energyCost,block.hitGap,block.holdAnimation,block.vectorX],[4,90,4,7,-2]);await waitFight(r=>r.p1.frame===1,"again from idle");await strike();const br=(await waitFight(r=>r.contacts.some(h=>h.id==="kj1"&&h.kind==="break"),"second cast breaks")).last.contacts[0];
  assert.deepEqual([br.hpBefore-br.hpAfter,br.energyAfter,br.vectorX,br.hitGap,br.holdAnimation],[12,0,5,4,42]);await p.keyboard.up("ArrowDown");await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"exit real break recovery");
  const before=(await rows()).at(-1).tick;await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p2.x-r.p1.x>125,"actual reverse retreat");await p.keyboard.up("a");await waitFight(r=>r.p1.frame===1,"reverse stance");await strike();await waitFight(r=>r.p1.frame===1,"reverse completes");
  const pf=await p.evaluate(()=>__bankaiProof);assert(pf.downArt&&pf.purple);assert.deepEqual(pf.sounds.filter(id=>id===791||id===794),[791,794,791,794,791,794,791,794]);assert(!(await rows()).some(r=>r.tick>before&&r.contacts.some(h=>h.id==="kj1")));console.log(JSON.stringify({...pf,hit:[h.sourceFrame,h.hpAfter,h.hurtVelocity.x],block:[block.energyAfter,block.holdAnimation],broken:[br.vectorX,br.hitGap,br.holdAnimation],reverse:true}));return;
 }
 const key=p.locator('#local-duel-controls [data-key="KeyJ"]'),box=await key.boundingBox();assert(box);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:53,x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2)}]});await waitFight(r=>r.groundBisha?.form?.[4]==="bankai-j","trusted touch original new form attack");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 const hit=await waitFight(r=>r.contacts.some(h=>h.attacker==="p1"&&h.rawDamage===30),"new F145 normal 30 damage");if(second){
  await waitFight(r=>r.p1.frame===151,"authored grant in new form");await p.keyboard.down("j");
  if(missingJ2){await p.clock.runFor(200);await p.keyboard.up("j");assert(!(await rows()).some(r=>r.groundBisha?.form?.[4]==="bankai-j2"));assert((await rows()).some(r=>r.contacts.some(h=>h.id==="k1"&&h.hpAfter===970)));console.log("missing Bankai J2 preserves real transform and new J1");return;}
  await waitFight(r=>r.groundBisha?.form?.[4]==="bankai-j2","genuine J1 → J2");await p.keyboard.up("j");
  const h2=await waitFight(r=>r.contacts.some(h=>h.id==="k2"&&h.target==="p2"),"second genuine SWF box contact");let k=h2.last.contacts.find(h=>h.id==="k2");assert.deepEqual([k.hpBefore,k.hpAfter,k.hitVO.hurtTime],[970,940,400]);assert(k.sourceFrame>=166&&k.sourceFrame<=169);
  if(secondToUpperJ){
    await waitFight(r=>r.p1.frame===168,"before original W+J grant");await p.keyboard.down("w");await p.keyboard.down("j");await p.clock.runFor(15);await p.keyboard.up("j");await p.keyboard.up("w");assert((await rows()).at(-1).p1.active==="bankai-j2","early W+J refused");
    const grant=(await waitFight(r=>r.p1.frame===170,"actual original upper-J grant")).last;await p.keyboard.down("w");await p.keyboard.down("j");const s=(await waitFight(r=>r.p1.frame===238&&r.groundBisha?.form?.[4]==="bankai-up-j","true J2→W+J")).last;await p.keyboard.up("j");await p.keyboard.up("w");assert(s.tick>grant.tick);
    await waitFight(r=>r.p1.frame===255,"native upper J air movement");await waitFight(r=>r.p1.active==="move"&&r.p1.frame===76,"source actual fall");await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"real full recovery");
    const pf=await p.evaluate(()=>__bankaiProof);assert(pf.secondArt&&pf.upperArt&&pf.upperDark);assert.deepEqual(pf.sounds.filter(v=>[703,817,319].includes(v)),[703,703,817,319]);console.log(JSON.stringify({grant:grant.p1.frame,entry:s.p1.frame,secondDamage:k.hpAfter,upperArt:pf.upperArt,sounds:pf.sounds}));return;
  }
  if(third){
   await waitFight(r=>r.p1.frame===170,"authored J2 grant");await p.keyboard.down("j");
   if(missingJ3){await p.clock.runFor(300);await p.keyboard.up("j");assert(!(await rows()).some(r=>r.groundBisha?.form?.[4]==="bankai-j3"));await waitFight(r=>r.p1.frame===1,"J2 full recovery");console.log("missing J3 preserves real J1→J2 contacts");return;}
   await waitFight(r=>r.p1.frame===182&&r.groundBisha?.form?.[4]==="bankai-j3","genuine second grant to third");await p.keyboard.up("j");
   const jab=(await waitFight(r=>r.contacts.some(h=>h.id==="k3"&&h.attacker==="p1"),"real six-frame third marker")).last,h3=jab.contacts.find(h=>h.id==="k3");
   assert.deepEqual([h3.hpBefore,h3.hpAfter,h3.hitVO.hurtTime,h3.hurtVelocity.x,h3.hurtVelocity.y],[940,900,500,7,-13]);assert(h3.sourceFrame>=184&&h3.sourceFrame<=189);assert.equal(jab.p2.frame,1033);
   if(thirdToUpperU){
    await waitFight(r=>r.p1.frame===188,"before original upper U grant");await p.keyboard.down("w");await p.keyboard.down("u");await p.clock.runFor(24);await p.keyboard.up("u");await p.keyboard.up("w");assert((await rows()).at(-1).p1.active==="bankai-j3","early upper U refused");
    const grant=(await waitFight(r=>r.p1.frame===191,"true upper-U authorization")).last;await p.keyboard.down("w");await p.keyboard.down("u");const s=(await waitFight(r=>r.p1.frame===427&&r.groundBisha?.form?.[4]==="bankai-up-u","true J3→W+U")).last;await p.keyboard.up("u");await p.keyboard.up("w");assert(s.tick>grant.tick);
    await waitFight(r=>r.p1.frame===445,"upper U authored air grant");await waitFight(r=>r.p1.active==="move"&&r.p1.frame===76,"true upper U fall");await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"both recover");
    const pf=await p.evaluate(()=>__bankaiProof);assert(pf.thirdArt&&pf.black&&pf.upUArt&&pf.upUShadow);assert.deepEqual(pf.sounds.filter(v=>[703,761,319,882].includes(v)),[703,703,761,319,761,882]);console.log(JSON.stringify({grant:grant.p1.frame,entry:s.p1.frame,thirdDamage:h3.hpAfter,upperArt:pf.upUArt,sounds:pf.sounds}));return;
   }
   await waitFight(r=>r.p2.active==="ichigo-j3-hurt"&&r.p2.y<jab.p2.y,"ordinary hurt lifts");await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"third original normal recovery");
   const hist=(await rows()).filter(r=>r.tick>=jab.tick);assert(!hist.some(r=>r.p2.active?.includes("fly")||r.p2.active?.includes("down")));
   const pf=await p.evaluate(()=>__bankaiProof);assert(pf.thirdArt&&pf.black);assert.deepEqual(pf.sounds.filter(id=>id===761||id===319),[761,319]);console.log(JSON.stringify({...pf,hp:[970,940,900],source:h3.sourceFrame,lift:jab.p2.y-Math.min(...hist.map(r=>r.p2.y)),noKnockdown:true}));return;
  }
  await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"after original second recovery");
  await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p2.x-r.p1.x>85,"turn away after new form");await p.keyboard.up("a");await waitFight(r=>r.p1.frame===1,"ready reversed");const last=(await rows()).at(-1).tick;
  await p.keyboard.down("j");await waitFight(r=>r.p1.frame===146,"reverse J1");await p.keyboard.up("j");await waitFight(r=>r.p1.frame===151,"reverse J1 grant");await p.keyboard.down("j");await waitFight(r=>r.p1.frame===162,"reverse J2");await p.keyboard.up("j");await waitFight(r=>r.p1.frame===1,"reverse J2 ends");
  const tail=(await rows()).filter(r=>r.tick>last),proof=await p.evaluate(()=>__bankaiProof);assert(!tail.some(r=>r.contacts.length));assert(proof.secondArt>0);assert.equal(proof.sounds.filter(v=>v===703).length,4);console.log(JSON.stringify({...proof,chain:[hit.last.contacts[0].hpAfter,k.hpAfter],frame:k.sourceFrame,hurt:k.hitVO.hurtTime,reverseMiss:true}));return;
 }
 await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"both return to original training");
 await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.x-r.p1.x<47,"approach new form with actual P2");await p.keyboard.up("ArrowLeft");await waitFight(r=>r.p2.frame===1,"P2 standing");await p.keyboard.down("Numpad1");
 const counter=await waitFight(r=>r.contacts.some(h=>h.attacker==="p2"&&h.rawDamage===20),"original P2 hits transformed body");await p.keyboard.up("Numpad1");assert.equal(counter.last.p1.hp,980);assert.equal(counter.last.p1.frame,826);await waitFight(r=>r.p1.frame===1&&r.p1.hp===1000,"form-specific hurt recovery");
 const proof=await p.evaluate(()=>__bankaiProof);assert(proof.source>0&&proof.form>0&&proof.effect>0);assert(proof.sounds.includes(4)&&proof.sounds.includes(601)&&proof.sounds.includes(1134)&&proof.sounds.includes(703));
 console.log(JSON.stringify({...proof,freeze:old.length,entry:enter.last.p1.frame,hit:hit.last.contacts,counter:[counter.last.p1.hp,counter.last.p1.frame],opening:opening.p1.frame}));
}
export async function verifyHalf({p,cdp,waitFight,born,halfMissing=false}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const buttons=await Promise.all(["KeyS","KeyJ","KeyK"].map(async(k,i)=>{const b=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(b);return{id:51+i,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};}));
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:buttons});
 if(halfMissing){await p.clock.runFor(300);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});assert(!(await rows()).some(r=>r.groundBisha?.form));await waitFight(r=>r.p1.frame===1,"floor action released");await p.keyboard.down("j");await p.keyboard.down("k");await waitFight(r=>r.groundBisha?.form?.[2]===1001,"independent neutral JK remains");await p.keyboard.up("j");await p.keyboard.up("k");console.log("missing half actor refuses down-JK; neutral JK preserved");return;}
 const entered=await waitFight(r=>r.p1.frame===1101&&r.groundBisha?.form?.[0]===2,"touch down-JK F1101");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});assert.equal(entered.last.p1.qi,0);
 const opening=await waitFight(r=>r.p1.frame===1048&&r.groundBisha?.form?.[1]===1855,"direct half hollow opening");
 await waitFight(r=>r.p1.frame===1&&r.groundBisha?.form?.[5]==="ichigo_xuhua_half","new half hollow released");const history=await rows(),freeze=history.filter(r=>r.groundBisha?.form?.[3]);assert.equal(freeze.length,100);assert.equal(new Set(freeze.map(r=>r.world)).size,1);assert(!history.some(r=>r.groundBisha?.form?.[0]===3));assert.equal(opening.last.p1.hp,born.p1.hp);
 await p.keyboard.down("d");await waitFight(r=>r.p2.x-r.p1.x<47,"genuine half hollow walk");await p.keyboard.up("d");await waitFight(r=>r.p1.frame===1,"half standing");await p.keyboard.down("j");await waitFight(r=>r.p1.frame===149&&r.groundBisha?.form?.[4]==="bankai-j","half first slash");await p.keyboard.up("j");const h=await waitFight(r=>r.contacts.some(h=>h.attacker==="p1"&&h.rawDamage===30),"half hollow J actual hit");
 const hit=h.last.contacts[0];assert.equal(hit.hpAfter,970);assert.equal(hit.hurtVelocity.x,3);await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"half form/target recover");
 const afterSlash=await p.evaluate(()=>__bankaiProof.sounds);await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.x-r.p1.x<47,"opponent closes on half");await p.keyboard.up("ArrowLeft");await waitFight(r=>r.p2.frame===1,"P2 settled");await p.keyboard.down("Numpad1");const counter=await waitFight(r=>r.p1.hp===980&&r.p1.frame===964,"half real hurt");await p.keyboard.up("Numpad1");await waitFight(r=>r.p1.frame===1&&r.p1.hp===1000,"original half hurt recovery");
 const proof=await p.evaluate(()=>__bankaiProof);assert(proof.half&&proof.halfForm&&proof.red&&proof.effect);assert.deepEqual(afterSlash,[4,613,613,703]);assert.deepEqual(proof.sounds,[...afterSlash,703]);console.log(JSON.stringify({...proof,afterSlash,freeze:freeze.length,opening:opening.last.p1.frame,hit:[hit.sourceFrame,hit.hpAfter,hit.hurtVelocity.x],counter:[counter.last.p1.frame,counter.last.p1.hp]}));
}

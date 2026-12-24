// True source Uryuu owner healing, after caller consumes six signed Naruto J contacts.
export async function trialArcadeBleachOrihimeHeal({load,grant,receipts,mission,playerApi,p1,p2,camera,stage,ok}){
    const [ori,mediaApi,clockApi]=await Promise.all(["stock-arcade-orihime-host","stock-arcade-orihime-presentation","stock-orihime-assist-clock"].map(load));
    const host=ori.createArcadeOrihimeHost({resources:grant,receipts:receipts}),show=mediaApi.createArcadeOrihimePresentation(grant.enemyOrihime);
    ok(host&&show&&!ori.createArcadeOrihimeHost({resources:{...grant},receipts:receipts}),"signed Orihime owner");
    ok(p2.cachedBodyFrame===p2.frame,"warm actual Uryuu owner after six hits "+JSON.stringify(p2));
    const neutral=host.sample(p1,0);
    for(let i=0;i<12&&p1.actionState!==20;i++)p1=playerApi.stepArcadeNarutoPlayer(p1,mission,p2,{down:true},{animation:true,stage,camera,tick:1001+i,mode:20,actionEnabled:true}).actor;
    ok(p1.actionState===20,"actual Naruto guard "+JSON.stringify(p1));
    const no=host.sample(p1,.05),yes=host.sample(p1,.0499);
    ok(!neutral.assist&&!no.assist&&yes.assist,"source AI neutral/threshold/defense");
    const proofCanvas=document.createElement("canvas");proofCanvas.id="orihime-proof";proofCanvas.width=800;proofCanvas.height=600;document.body.replaceChildren(proofCanvas);
    const proofCtx=proofCanvas.getContext("2d",{willReadFrequently:true}),audio=[],old=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer)audio.push(this.buffer.length);return old.apply(this,args);};
    proofCanvas.addEventListener("pointerdown",show.unlock,{once:true});await globalThis.tapOrihimeOriginal();
    const xOrigin=p2.x-400,draws=[],oldDraw=proofCtx.drawImage.bind(proofCtx);
    proofCtx.drawImage=function(i,...a){if(i.width===102&&i.height===1599)draws.push(this.globalAlpha);return oldDraw(i,...a);};
    let events=[],heals=[],pauseWalls=0,paint=0,freezeTick=0,actorPath=[];
    for(let i=0;i<320;i++){
     const wall=host.beginWall({controlsEnabled:true,effectAnimation:i%2===1});
     if(wall.pauseWorld)pauseWalls++;
     else{const animation=i%2===1;p2=wall.afterOwner(wall.beforeOwner(p2),animation);wall.beforeContacts({p1,p2},{animation,camera,stage});p2=wall.applyOwnerHeal(p2);freezeTick++;}
     const ev=wall.finish();events.push(...ev.events);heals.push(...ev.events.filter(e=>e.type==="heal"));show.consume(ev);
     if(actorPath.at(-1)!==ev.actor?.frame)actorPath.push(ev.actor?.frame??null);
     proofCtx.clearRect(0,0,800,600);proofCtx.save();proofCtx.translate(-xOrigin,0);show.draw(proofCtx,ev);proofCtx.restore();
     if(proofCtx.getImageData(330,440,140,140).data.some((v,i)=>i%4===3&&v))paint++;
    }
    ok(heals.map(h=>h.frame).join()==="50,52,54,56,58,60,62,64,66,68"&&heals[0].hpBefore===880&&heals.at(-1).hpAfter===980&&p1.hp===1000&&p2.hp===980,"actual Orihime source +100 after six claims "+JSON.stringify({heals,p2}));
    ok(events.filter(e=>e.type==="call").length===1&&events.some(e=>e.type==="retire"&&e.frame===77)&&!host.read().state.actor&&host.read().state.effects.length===0,"low gauge and retirement");
    ok(pauseWalls>=45&&paint>100&&draws.filter(a=>a>0&&a<1).length>20&&[17952,13248,4130,51264].every(n=>audio.includes(n)),"actual source pause and presentation "+JSON.stringify({pauseWalls,paint,audio}));
    // Probe signed original standing body exactly, not a generic Ichigo box.
    const ownerBody=grant.p2.stageTwo.body(p2),marker=grant.enemyOrihime.actor.heal(50),assist={kind:"orihime",frame:50,direct:1,x:p2.x,y:p2.y};
    const edge=ownerBody.x-(marker.x+marker.width),near=clockApi.sampleArcadeOrihimeHeal(grant.enemyOrihime,{...assist,x:edge+.125},p2,{animation:true,map:grant.map,entry:grant.p2.stageTwo}),far=clockApi.sampleArcadeOrihimeHeal(grant.enemyOrihime,{...assist,x:edge-.001},p2,{animation:true,map:grant.map,entry:grant.p2.stageTwo});
    ok(near&&Math.abs(near.hitRect.width-.125)<1e-6&&!far&&!clockApi.sampleArcadeOrihimeHeal(grant.enemyOrihime,assist,{...p2,slot:"p1"},{animation:true,map:grant.map,entry:grant.p2.stageTwo}),"actual Uryuu body edge and owner");
    const result={heals,events,pauseWalls,paint,draws:draws.length,fieldPaint:draws.filter(a=>a>0&&a<1).length,audio,hp:[p1.hp,p2.hp],fz:p2.fzqi,neutral,no,yes,ownerBody,near,far,actorPath,freezeTick};
    AudioBufferSourceNode.prototype.start=old;host.dispose();show.dispose();return result;
}

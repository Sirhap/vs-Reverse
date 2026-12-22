// Native homepage Mode22, genuine Math.random + pointer + physical keyboard.
// The observer records source atlas rectangles and actual captions on the live canvas.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
const json=path=>JSON.parse(readFileSync(new URL("../assets/"+path,import.meta.url)));
const grids={fighter:json("character-select/grid.json").slots,assist:json("assist-select/grid.json").slots};
const portraits=json("selection-portraits/manifest.json").layout,report=[];
await withDefaultCpuFight(async({live,errors})=>{
  assert.equal(live.fight.mode,22);assert(live.fight.cpu);assert.deepEqual(errors,[]);console.log(JSON.stringify({fighterAssist:report,freshCpu:true}));
},{
  beforeSelection:async({p})=>p.evaluate(()=>{
    const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,label=proto.fillText;
    const out=window.randomPanelDraw={};
    proto.drawImage=function(src,...args){const v=draw.call(this,src,...args);
      if(this.canvas.id==="duel"&&src.width===1969&&src.height===568&&args.length===8)out.crop=args.slice(0,4);
      return v;
    };
    proto.fillText=function(text,...args){const v=label.call(this,text,...args);
      if(this.canvas.id==="duel"&&this.font.startsWith("14px"))out.name=text;
      return v;
    };
  }),
  confirmSeat:async({p,tap,stage,seat})=>{
    const g=grids[stage],all=seat===1&&stage==="fighter",randomSlot=(stage==="fighter"?63:53)+(all?1:seat===1?0:2);
    const expected=stage==="fighter"?(seat===1?"ichigo":"naruto"):(seat===1?"kon":"garra");
    const expectedCount=stage==="fighter"?(all?48:24):(seat===1?18:16);
    const rc=()=>p.evaluate(()=>({b:window.bvnCharacterSelectEvidence,draw:window.randomPanelDraw}));
    const who=async()=>{const {b}=await rc();return b.seats[seat-1];};
    const touch=async t=>tap(t.x+22,t.y+22);
    const empty=g.find(t=>!t.id),before=await who();await touch(empty);assert.deepEqual(await who(),before);
    if(seat===2){await p.keyboard.down("Numpad1");await p.clock.runFor(74);await p.keyboard.up("Numpad1");assert.equal((await who()).id,null);}
    // No member of this proper original comic category is available to this seat.
    const none=(stage==="fighter"?63:53)+(seat===1?2:0);
    await touch(g[none]);await touch(g[none]);const blocked=(await rc()).b.events.findLast(e=>e.type==="selection-boundary");
    assert.equal(blocked.randomTile,g[none].id);assert.equal(blocked.poolHasSupported,false);
    assert.equal((await who()).id,null);assert.match(await p.locator("#asset-status").textContent(),/这个随机分类没有可入场的/);
    await touch(g[randomSlot]);let s=await who();assert.equal(s.slot,randomSlot);assert.equal(s.random.pool,expectedCount);
    const seen=new Set();
    async function view(){
      const {b,draw}=await rc(),r=b.seats[seat-1].random,t=g[r.slot];
      assert.equal(r.candidate,t.id);assert(t.id&&!t.random);if(!all)assert.equal(g[randomSlot].comicType,t.comicType);
      const crop=portraits.portraits.big[t.panel];assert.deepEqual(draw.crop,[crop.sx,crop.sy,crop.sw,crop.sh]);
      assert.equal(draw.name,t.name);seen.add(t.id);return r;
    }
    let a=await view();await p.clock.runFor(1000);let b=await view();
    assert(Math.abs((b.draws-a.draws)-15)<=1,"Not immediate then every second 30Hz selector callback");
    for(let i=0;i<650&&b.candidate===expected;i++){await p.clock.runFor(66);b=await view();}
    assert.notEqual(b.candidate,expected);
    await touch(g[randomSlot]);let o=await rc();assert.equal(o.b.seats[seat-1].id,null);
    const rejected=o.b.events.findLast(e=>e.type==="selection-boundary");
    assert.deepEqual([rejected.seat,rejected.id,rejected.randomTile],[seat,b.candidate,g[randomSlot].id]);
    for(let i=0;i<650&&(b.candidate!==expected||seen.size<3);i++){await p.clock.runFor(66);b=await view();}
    assert.equal(b.candidate,expected,"Never saw a real registered eligible random candidate "+expected);
    await touch(g[randomSlot]);o=await rc();const chosen=o.b.seats[seat-1],e=o.b.events.findLast(e=>e.type==="menu-confirm");
    assert.deepEqual([chosen.id,chosen.frame,e.id,e.randomTile],[expected,5,expected,g[randomSlot].id]);
    report.push({stage,seat,category:g[randomSlot].id,pool:expectedCount,draws:b.draws,variety:seen.size,rejected:rejected.id,accepted:expected});
  }
});

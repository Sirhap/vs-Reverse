import test from "node:test";
import assert from "node:assert/strict";
import { createLocalDuelHud } from "../core/local-duel-hud.mjs";

const digits = Array.from({length:10},(_, i)=>"digit-"+i);
const ids = ["hp-track","hp-live","hp-trailing","hp-border","timer-wing","timer-back","timer-infinite",...digits];

test("top HUD draws only registered source crops; timer uses actual digit images for each seat", () => {
  const clips = [];
  const ctx = { save(){}, restore(){}, translate(){}, scale(){},
    drawImage(image, ...crop) { clips.push({ id:image.id,crop }); } };
  const pack = {
    state: "verified",
    manifest: {
      assets: ids.map(id=>({id,width:20,height:16,origin:{x:0,y:0}})),
      layout: { screen:{width:800,height:600}, stableHpbarFrame:25, portraits:{anchors:[]},
        health: { anchors:[{x:1,y:1},{x:5,y:1,scaleX:-1}],fillOffset:{x:6,y:7},
          liveFallBlend:.4,liveRiseBlend:.04,trailingFallBlend:.1,trailingRiseBlend:.02,snapThreshold:.01 },
        timer:{anchor:{x:10,y:10},back:"timer-back",wings:[{x:4,y:3},{x:9,y:3,scaleX:-1}],digits,
          firstDigit:{x:11,y:12},advance:20,minDigits:2,infiniteOffset:{x:4,y:5}} },
    },
    images: Object.fromEntries(ids.map(id=>[id,{id}])),
  };
  const render = createLocalDuelHud(pack);
  const base = { tick:1, p1:{hp:1000}, p2:{hp:960}, clock:{snapshot:()=>({displayTime:59})} };
  const result = render(ctx,base);
  assert.deepEqual(clips.slice(-2).map(row=>row.id),["digit-5","digit-9"]);
  assert.equal(clips.filter(row=>row.id==="hp-live").length,2);
  assert.deepEqual(result.draws.at(-1),{id:"digit-9",atlasWidth:20,atlasHeight:16,sx:0,sy:0,sw:20,sh:16});
  assert.ok(Object.isFrozen(result.draws) && Object.isFrozen(result.draws[0]));
  assert.equal(result.p2Hp,960);
  assert.throws(()=>createLocalDuelHud({...pack,state:"unavailable"}),/authenticated/);
});

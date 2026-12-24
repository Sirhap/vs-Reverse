import {isTrainingCandidateEntry} from "./stock-training-candidate-lane.mjs";
// Stable source BVN 3.3 top HP/timer and bottom Qi. The caller owns UI
// callback cadence, root screen-space shake, and final stage/shine layering.
import {isVerifiedOriginalBattleHud,ORIGINAL_BATTLE_HUD_MANIFEST_SHA256} from "./original-battle-hud.mjs";
import {isVerifiedOriginalStockRukiaHudPortrait} from "./original-stock-rukia-hud-portrait.mjs";
import {isStockPracticeHudState} from "./stock-practice-hud-state.mjs";

const rukiaRoles=Object.freeze(["rukia","naruto"]),shikaiRoles=Object.freeze(["rukia_shijie","naruto"]);
const mode40Roles=Object.freeze(["ichigo","naruto"]);
const ichigoPortraitSha="6a986a05ec373ee7352abf820af18aeecf60065859189f9e904eab8b7ad8736c";
const seats=Object.freeze(["p1","p2"]);
const color=Object.freeze({front:"source-over",mask:"destination-in"});
const portraitShift=3;
const omitted=Object.freeze(["assists","wins","energy","qi-full-overlay"]);
// Close this painter over the authenticated release even though the general
// battle pack loader also accepts caller-supplied manifest pins.
const sourceImages=Object.freeze({
  "hp-track":"b0662360a1b7161364bc468f5d290f8de4f5ed517a23e76609a99d7583d8e336",
  "hp-border":"9c1cef2c3cf0c47f93450f718e68a4cb8ca94b686858df7d0347dd0cb00d4c89",
  "portrait-mask":"6410d431c297adcf78a225ee75331b863c230b8e8ce8a45cfe5f16ec5d12c864",
  "portrait-back":"0378456bb0d149c20729bc0a72a83f6283d9fa460e63a090f1a1d4100d8bb426",
  "portrait-edge":"6d3d0b239bac13f6baccdd24eb8aaee35edd0bd6bd2f0aa58436e57df79cbda9",
  "timer-wing":"e5a9249e4da9a1bc229cd19dd300be17aed6eba7d325dfb8b3a3bdfecaac52f6",
  "timer-back":"cc7209facf278d096c7f68d20c3fdca06f1d8ed7560ddcebec4c50e8bd4e1580",
  "qi-track":"54e5bfcf929019376fb781f117d2e3456faca185085ec96c9e7bfbf6e9eb6205",
  "qi-border":"48b6c9df1f9ad1fa22b1d8bdeb7c92208067f90e467a62ac2a010c517d551816",
  "hp-trailing":"a2706ee05360906013c0e7e2a9125013b1d535042cd8ad7a22ae244d74f427ba",
  "hp-live":"8a535a097743a512f41c99c11e97507c179689a1da3cd64d0f13822dbb9da09f",
  "timer-infinite":"95ec806457eeaa5b378a1554202c0c893bde5131ac35b4758422204534f3556e",
  "qi-segment-1":"837cc550306a9416bfc21d52ed0a6381dbde97ba928cd0c0a56c1e624f5732db",
  "qi-segment-2":"9236e07fc0fc25278b70fd6f4aba1d29b1df4a3005baf1e244a73aae2d1564bb",
  "qi-segment-3":"41c26901da44ec8b2b81cff0de07c98b9650dc5167001f111a595f82f2ae91e9",
  "qi-label-1":"b3c0cf704d3420dc07a4d2c67c69aab2c7f7c5cc6f42ea0929807329a5638558",
  "qi-label-2":"e582d8b7f7b688206e61b4ba86bc9fe1562d11b42ace76af7f8e54335a6d0110",
  "qi-label-3":"b6d075f991d4c6678fa136fa77e6c7d146d7fe40541d1615d6687ee2eda4d047",
  "qi-label-4":"3d857ca393e49ef1c7d12513fec95b2170892253600a16ba71c6ca3fb40cf5e7",
  "portrait-naruto":"e9af6ef3b0c51fc65b70d38f6358763a3cb35f547188a36b5a27365f87d9a532",
});
const transform=(x=0,y=0,scaleX=1)=>({x,y,scaleX});
const compose=(a,b)=>transform(a.x+a.scaleX*b.x,a.y+b.y,a.scaleX*(b.scaleX??1));

/**
 * Paint between world foreground and GameState shine, after exiting the
 * camera's transform. Any caller-owned root shake remains in effect.
 * Null rejects unverified/stale media or an unsupported portrait compositor.
 */
export function createStockPracticeHudPainter(base,portrait){
  if(!isVerifiedOriginalStockRukiaHudPortrait(portrait))return null;
  return createHudPainter(base,portrait,portrait.fighterId==="rukia_shijie"?shikaiRoles:rukiaRoles);
}

// Native Mode40 fixture only: both authentic portraits are already in base.
export function createStockMode40HudPainter(base,assists=null,candidate=null){
  if(candidate&&!isTrainingCandidateEntry(candidate))return null;
  return createHudPainter(base,null,mode40Roles,assists,candidate);
}

function createHudPainter(base,portrait,roles,assists=null,candidate=null){
  if(!isVerifiedOriginalBattleHud(base)||typeof globalThis.OffscreenCanvas!=="function")return null;
  const mode40=roles===mode40Roles;
  if(candidate)roles=["ichigo",candidate.id];
  const {layout}=base.manifest,{health,portraits,timer,qi}=layout;
  const byId=new Map(base.manifest.assets.map(asset=>[asset.id,asset]));
  const available=()=>isVerifiedOriginalBattleHud(base)&&(mode40||isVerifiedOriginalStockRukiaHudPortrait(portrait))&&(!candidate||isTrainingCandidateEntry(candidate));
  const preferred=byId.get("portrait-naruto"),ichigo=byId.get("portrait-ichigo");
  if(layout.screen.width!==800||layout.screen.height!==600||layout.stableHpbarFrame!==25||
    qi.stableFrame!==15||preferred?.width!==102||preferred?.height!==64||
    (mode40?(ichigo?.sha256!==ichigoPortraitSha||ichigo.width!==102||ichigo.height!==64):
      (portrait.image.width!==102||portrait.image.height!==64))||
    Object.entries(sourceImages).some(([id,sha])=>byId.get(id)?.sha256!==sha))return null;

  const portraitsByRole=new Map();
  try{
    for(const role of roles){
      const canvas=new OffscreenCanvas(110,70),ctx=canvas.getContext("2d");
      if(!ctx)return null;
      ctx.imageSmoothingEnabled=false;
      const back=byId.get("portrait-back"),mask=byId.get("portrait-mask");
      ctx.drawImage(base.images["portrait-back"],back.origin.x+portraitShift,back.origin.y+portraitShift);
      ctx.drawImage(role===candidate?.id?candidate.face("bar"):role===portrait?.fighterId?portrait.image:base.images["portrait-"+role],portraitShift,portraitShift);
      ctx.globalCompositeOperation=color.mask;
      ctx.drawImage(base.images["portrait-mask"],mask.origin.x+portraitShift,mask.origin.y+portraitShift);
      portraitsByRole.set(role,canvas);
    }
  }catch{return null;}

  return (ctx,state)=>{
    if(!available()||!isStockPracticeHudState(state)||!ctx)return null;
    const ledger=[];
    const draw=(id,p,seat)=>{
      const asset=byId.get(id);
      const im=base.images[id];
      if(!asset||!im)throw new Error("Missing verified practice HUD image: "+id);
      if(p.scaleX===0)return;
      ctx.save();
      try{
        ctx.translate(p.x,p.y);ctx.scale(p.scaleX,1);
        ctx.drawImage(im,0,0,asset.width,asset.height,asset.origin.x,asset.origin.y,asset.width,asset.height);
      }finally{ctx.restore();}
      const x=p.x+p.scaleX*asset.origin.x;
      ledger.push(Object.freeze({id,seat,symbol:asset.symbol,frame:asset.frame,
        x:Math.min(x,x+p.scaleX*asset.width),y:p.y+asset.origin.y,width:Math.abs(p.scaleX)*asset.width,
        height:asset.height,scaleX:p.scaleX,srcWidth:asset.width,srcHeight:asset.height}));
    };
    ctx.save();
    try{
      ctx.globalAlpha=1;
      ctx.globalCompositeOperation=color.front;
      for(const [i,seat] of seats.entries()){
        const anchor=health.anchors[i],g=state[seat];
        draw("hp-track",anchor,seat);
        draw("hp-trailing",compose(anchor,{...health.fillOffset,scaleX:g.hpTrailing}),seat);
        draw("hp-live",compose(anchor,{...health.fillOffset,scaleX:g.hpLive}),seat);
        draw("hp-border",anchor,seat);
      }
      for(const [i,role] of roles.entries()){
        const anchor=portraits.anchors[i],seat=seats[i],canvas=portraitsByRole.get(role);
        ctx.save();
        try{
          ctx.translate(anchor.x,anchor.y);ctx.scale(anchor.scaleX,1);
          ctx.drawImage(canvas,-portraitShift,-portraitShift);
        }finally{ctx.restore();}
        ledger.push(Object.freeze({id:"portrait-"+role,seat,mask:"portrait-mask",maskSymbol:113,
          layers:Object.freeze(["portrait-back","portrait-"+role,"portrait-mask"]),
          x:anchor.x-(anchor.scaleX<0?102:0),y:anchor.y,width:102,height:64,scaleX:anchor.scaleX}));
        draw(portraits.unmaskedTopLayer,anchor,seat);
      }
      for(const wing of timer.wings)draw("timer-wing",wing,null);
      draw(timer.back,transform(timer.anchor.x,timer.anchor.y),null);
      draw("timer-infinite",compose(transform(timer.anchor.x,timer.anchor.y),timer.infiniteOffset),null);
      for(const [i,seat] of seats.entries()){
        const anchor=compose(qi.anchors[i],qi.barOffset),g=state[seat];
        draw("qi-track",anchor,seat);
        for(const [j,fraction] of g.qiSegments.entries()){
          if(fraction>0)draw(`qi-segment-${j+1}`,compose(anchor,{...qi.fillOffset,scaleX:fraction}),seat);
        }
        draw(`qi-label-${g.qiCaptionFrame}`,compose(anchor,{...qi.captionOffset,scaleX:i===0?1:-1}),seat);
        draw("qi-border",compose(anchor,qi.barBorderOffset),seat);
        if(mode40)assists?.drawSeat(ctx,i);
      }
    }finally{ctx.restore();}
    const hudSeats=Object.freeze(seats.map(seat=>{
      const g=state[seat];
      return Object.freeze({seat,hp:g.hp,hpMax:g.hpMax,hpRate:g.hpRate,hpLive:g.hpLive,hpTrailing:g.hpTrailing,
        hpTrailingDelay:g.hpTrailingDelay,qi:g.qi,qiRate:g.qiRate,qiProcess:g.qiProcess,qiCaptionFrame:g.qiCaptionFrame,
        qiFull:g.qiFull});
    }));
    return Object.freeze({verified:true,scope:mode40?"stable-original-mode40-hud":"stable-original-practice-hud",
      ...(mode40?{mode:40}:{}),template:layout.uiSymbol,hpbarFrame:25,qiFrame:15,
      manifest:ORIGINAL_BATTLE_HUD_MANIFEST_SHA256,
      portraitManifest:mode40?ORIGINAL_BATTLE_HUD_MANIFEST_SHA256:portrait.manifest,tick:state.tick,
      timer:"infinity",omitted:mode40&&assists?Object.freeze(omitted.filter(x=>x!=="assists")):omitted,
      ...(mode40&&assists?{assists:assists.read()}:{}),seats:hudSeats,draws:Object.freeze(ledger)});
  };
}

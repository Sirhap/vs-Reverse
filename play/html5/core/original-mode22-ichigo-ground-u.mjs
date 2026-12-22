const admitted=new WeakSet();
const BUDGET_MS=2500;
export const isVerifiedOriginalMode22IchigoGroundU=pack=>admitted.has(pack);

// Optional presentation must give up on a stalled fetch/decode without
// withholding any required fighter. Late outputs release their own media.
export async function loadOptionalMode22IchigoGroundU(signal,{contact=false}={}){
  if(signal?.aborted)return null;
  const controller=new AbortController(), stop=()=>controller.abort();
  signal?.addEventListener("abort",stop,{once:true});
  const timer=setTimeout(stop,BUDGET_MS);
  const abandon=new Promise(resolve=>controller.signal.addEventListener("abort",()=>resolve(null),{once:true}));
  const ownedMedia=new Set();
  const load=Promise.all([
    import("./original-stock-ichigo-ground-u.mjs"),
    import("./original-stock-naruto-air-u-hurt.mjs"),
    import("./original-stock-naruto-ground-u-extra.mjs"),
    contact?import("./original-ichigo-ground-u-floor-media.mjs"):null,
  ]).then(([actor,hurt,extra,floor])=>[
    [actor.loadOriginalStockIchigoGroundU,actor.isVerifiedOriginalStockIchigoGroundU],
    [hurt.loadOriginalStockNarutoAirUHurt,hurt.isVerifiedOriginalStockNarutoAirUHurt],
    [extra.loadOriginalStockNarutoGroundUExtra,extra.isVerifiedOriginalStockNarutoGroundUExtra],
    ...(floor?[[options=>floor.loadOriginalIchigoGroundUFloorMedia({...options,guard:true}),
      floor.isVerifiedOriginalIchigoGroundUFloorMedia]]:[]),
  ]).then(loaders=>Promise.all(loaders.map(async ([getter,verify])=>{
    let pack;
    try{pack=await getter({signal:controller.signal});}catch{}
    if(!verify(pack)){stop();return null;}
    if(controller.signal.aborted){pack.dispose();return null;}
    ownedMedia.add(pack);return pack;
  }))).then(packs=>{
    if(controller.signal.aborted)return null;
    const [action,hurt,extra,floor]=packs;
    const pack=Object.freeze({action,hurt,extra,floor,dispose(){
      if(!admitted.delete(pack))return;
      for(const media of ownedMedia)media.dispose();
      ownedMedia.clear();
    }});
    admitted.add(pack);return pack;
  }).catch(()=>{stop();return null;});
  try{return await Promise.race([load,abandon]);}
  finally{
    clearTimeout(timer);
    signal?.removeEventListener("abort",stop);
    if(controller.signal.aborted){
      for(const pack of ownedMedia)pack.dispose();
      ownedMedia.clear();
    }
  }
}

// Bounded shared Mode21 Kon/Garra scheduling, not source overlap parity.
// EffectCtrl drains both independent 30 Hz prepasses before deciding whether
// the current 60 Hz GameCtrl wall may run. Only summon input is gated here;
// an admitted actor, child, existing sound or animation is never discarded.
const freeze=Object.freeze;
const owned=new WeakSet();
const busy=witness=>witness?.active===true||witness?.visible===true||witness?.cinematic===true||
  witness?.paused===true||witness?.child?.active===true;

/** Capture eligibility BEFORE the current world/effect clock calls. */
export function createStockSharedAssistWall({kon=null,garra=null}={}){
  const wall=freeze({shared:!!(kon&&garra),konBusy:busy(kon),garraBusy:busy(garra)});
  owned.add(wall);
  return wall;
}

/** Read-only pause aggregation; never use ||/?? to call the underlying lanes. */
export function stockSharedAssistPauseRegistry({konPaused=false,garraPaused=false}={}){
  const registered=freeze([...(konPaused===true?[1]:[]),...(garraPaused===true?[2]:[])]);
  return freeze({registered,pauseWorld:registered.length!==0,mapVisible:registered.length===0});
}

/**
 * One host-facing prepass. Invokes both available lane callbacks exactly once
 * in stock seat order before ORing their post-effect results. A release on
 * the last registering actor's F30 (Kon) / F38 (Garra) can resume the current
 * world wall; do not defer that wall or synthesize its 30 Hz animation bit.
 */
export function pollStockSharedAssistBeforeWorld({konRuntime=null,garraRuntime=null}={},world,state){
  const wall=createStockSharedAssistWall({kon:konRuntime?.witness(),garra:garraRuntime?.witness()});
  const konPaused=konRuntime?konRuntime.beforeWorld(world,state)===true:false;
  const garraPaused=garraRuntime?garraRuntime.beforeWorld(world,state)===true:false;
  return freeze({wall,...stockSharedAssistPauseRegistry({konPaused,garraPaused})});
}

/**
 * Mask only a new assist input in the current shared scope. A peer present
 * at wall entry remains a conflicting reservation even if its terminal
 * callback removes it later this wall. After P1 has run, the P2 call should
 * feed Kon's latest actual witness so successful same-wall P1 admission
 * wins; an ineligible P1 request alone does not block P2. The lane still
 * applies its own grounded/state/gauge/action admission rules.
 */
export function gateStockSharedAssistInput(wall,{seat,input,peerNow=null}={}){
  if(!owned.has(wall))throw new TypeError("Original shared-assist wall snapshot required");
  if(seat!==1&&seat!==2)throw new RangeError("Only the two stock assist seats are supported");
  if(!wall.shared||input?.assist!==true)return input;
  if((seat===1?wall.garraBusy:wall.konBusy)||busy(peerNow))return freeze({...input,assist:false});
  return input;
}

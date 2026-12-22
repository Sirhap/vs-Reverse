// The local round/series media must not block the title, CPU or practice.
// Only an actual 2P confirmation can consume a freshly prepared selector.
export function createHomeLocalRoute({prepare,reserve,alive,onNotice,open}){
  let route=null,loading=false,confirmed=false,pending=null,context=null,dead=false;
  const cancel=()=>{confirmed=false;pending=null;if(context){void context.close()?.catch?.(()=>{});context=null;}};
  function enter(cb){
    if(!route||dead||!alive())return false;
    try{if(open(route,cb,context)){context=null;return true;}}catch{}
    cancel();onNotice("unavailable");return false;
  }
  function finish(r){
    loading=false;if(dead||!alive()){r?.dispose();return;}
    route=r;if(!pending)return;
    const cb=pending;pending=null;
    if(!r){cancel();onNotice("unavailable");return;}
    enter(cb);
  }
  return {
    confirm(){
      if(dead||!alive())return;
      cancel();confirmed=true;
      if(route){route.unlock();return;}
      context=reserve();
      if(!loading){loading=true;Promise.resolve(prepare()).then(finish,()=>finish(null));}
    },
    open(cb){
      if(!confirmed||dead||!alive())return false;
      confirmed=false;
      if(loading){pending=cb;onNotice("preparing");return false;}
      if(!route){cancel();onNotice("unavailable");return false;}
      return enter(cb);
    },
    cancel,
    dispose(){dead=true;cancel();route?.dispose();route=null;},
  };
}

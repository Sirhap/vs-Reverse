// Independent native Xianshi loading job admission and actual Canvas plane order.
import assert from "node:assert/strict";
import {createRequire} from "node:module";

const {chromium}=createRequire(import.meta.url)("playwright");
const target=new URL(process.env.BVN_PREVIEW_URL);
assert(target.protocol==="http:"&&target.hostname==="127.0.0.1"&&target.pathname==="/html5/"&&
  !target.username&&!target.password);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]});
try{
  const page=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const direct=new URL("core/original-mode21-xianshi-resources.mjs",target).href;
  await page.goto(direct);
  const resources=[];
  page.on("request",r=>{
    const url=new URL(r.url());
    if(url.pathname.includes("original-assets"))resources.push(url.pathname);
  });
  const stage=async(command={})=>page.evaluate(async({direct,command})=>{
    const m=await import(direct);
    if(command.cancel){
      const c=new AbortController();
      c.abort();
      return m.loadOriginalMode21XianshiPack({id:"xianshi",signal:c.signal});
    }
    const pack=await m.loadOriginalMode21XianshiPack({id:command.id??"xianshi"});
    if(!pack)return null;
    const owned=m.isVerifiedOriginalMode21XianshiPack(pack);
    const result={scene:pack.scene,owned,forgery:m.isVerifiedOriginalMode21XianshiPack({...pack}),
      images:Object.entries(pack.images).map(([id,im])=>[id,im.width,im.height]),
      layerIds:pack.layers.map(x=>x.id),floorRects:pack.stage.floors,
      boundaries:[pack.stage.left,pack.stage.right,pack.stage.bottom,pack.stage.playerBottom],
      starts:[pack.stage.p1pos,pack.stage.p2pos],
      map:pack.layers[1],
      frozen:[pack,pack.stage,pack.layout,pack.layers,pack.layers[2].opticalBounds,pack.images].every(Object.isFrozen),
    };
    pack.dispose();
    return {...result,disposed:!m.isVerifiedOriginalMode21XianshiPack(pack)};
  },{direct,command});

  const receipt=await stage();
  assert(receipt?.owned&&receipt.frozen&&receipt.disposed&&!receipt.forgery);
  assert.equal(receipt.scene,"xianshi");
  assert.deepEqual(receipt.images,[["stage-bg",800,600],["stage-map",1000,397],["stage-front-post",30,229],
    ["stage-front-panel",79,48]]);
  assert.deepEqual(receipt.layerIds,["bg","map",...Array.from({length:12},(_,i)=>"front-"+String(2*i+1).padStart(2,"0"))]);
  assert.deepEqual(receipt.boundaries,[0,1000,600,570]);
  assert.deepEqual(receipt.starts,[{x:374.1,y:569.85},{x:637.1,y:569.85}]);
  assert.deepEqual(receipt.floorRects,[{xFrom:.25,xTo:297.4393310546875,y:493.20000000000005},
    {xFrom:712.5,xTo:1009.6893310546875,y:492.20000000000005}]);
  assert.deepEqual(receipt.map,{id:"map",plane:"map",space:"world",assetId:"stage-map",x:0,y:203.65000000000003,
    width:1000.0457763671875,height:397});
  assert.deepEqual(resources,["stage.json","bg.png","map.png","front-post.png","front-panel.png"].map(f=>
    "/html5/original-assets/xianshi/"+f));
  resources.length=0;
  assert.equal(await stage({id:"liuhunjie"}),null);
  assert.equal(await stage({cancel:true}),null);
  assert.deepEqual(resources,[]);

  // Observe real requests already in flight, then cancel before a payload
  // can decode. The stage adapter must not fetch the remaining two layers.
  const mapRequest="**/original-assets/xianshi/map.png";
  let reachedMap;
  let releaseMap;
  const intercepted=new Promise(resolve=>{reachedMap=resolve;});
  const holdMap=new Promise(resolve=>{releaseMap=resolve;});
  await page.route(mapRequest,async route=>{
    reachedMap();
    await holdMap;
    try{await route.abort();}catch{} // Native fetch may already have aborted it.
  });
  const cancelling=page.evaluate(async direct=>{
    const m=await import(direct);
    const controller=new AbortController();
    globalThis.cancelTestXianshi=()=>controller.abort();
    return m.loadOriginalMode21XianshiPack({id:"xianshi",signal:controller.signal});
  },direct);
  await intercepted;
  await page.evaluate(()=>globalThis.cancelTestXianshi());
  assert.equal(await cancelling,null);
  releaseMap();
  await page.unroute(mapRequest);
  assert.deepEqual(resources,["stage.json","bg.png","map.png"].map(f=>"/html5/original-assets/xianshi/"+f));

  const painting=await page.evaluate(async direct=>{
    const api=await import(direct);
    const [fresh,oldApi,planes]=await Promise.all([api.loadOriginalMode21XianshiPack({id:"xianshi"}),
      import(new URL("original-pack.mjs",direct)),import(new URL("stage-paint.mjs",direct))]);
    const old=await oldApi.loadOriginalAssetPack({
      expectedManifestSha256:"7c175d921ff468a5b1c7d403319c85b2ad30dec6bd878ac70f27afda5ea4ca79",
    });
    if(!api.isVerifiedOriginalMode21XianshiPack(fresh)||!oldApi.isVerifiedOriginalPack(old))return null;
    try{
      const camera={applied:true,rect:{x:100,y:0,width:800,height:600},scale:1};
      const camera2={applied:true,rect:{x:80,y:120,width:615.3846153846,height:461.5384615384},scale:1.3};
      function render(pack,camera,hide=false){
        const ctx=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true});
        ctx.imageSmoothingEnabled=false;
        const layerNames=new Map(Object.entries(pack.images).map(([id,current])=>[current,id]));
        for(const role of ["ichigo","naruto"])layerNames.set(old.images[role],role);
        const trace=[];
        const native=ctx.drawImage.bind(ctx);
        ctx.drawImage=(im,...args)=>{trace.push(layerNames.get(im));return native(im,...args);};
        const actors=pack.stage??fresh.stage;
        const plan=planes.paintStagePlanes(ctx,{camera,layers:pack.layout.stage,images:pack.images,mapBottom:600,mapVisible:!hide,
          actorAreas:[{x:150,y:440,width:16,height:30}],
          drawActors(target){
            for(const [role,position] of [["ichigo",actors.p1pos],["naruto",actors.p2pos]]){
              const f=old.layout.fighters[role];
              target.drawImage(old.images[role],position.x+f.x,actors.playerBottom+f.y,f.width,f.height);
            }
          }});
        return {trace,shift:[plan.shiftX,plan.shiftY],
          optical:plan.planes.front.map(x=>x.alpha),pixels:ctx.getImageData(0,0,800,600).data};
      }
      function changed(a,b){let d=0;for(let i=0;i<a.length;i++)d+=a[i]!==b[i];return d;}
      const base=render(fresh,camera),legacy=render(old,camera);
      const moved=render(fresh,camera2),legacyMoved=render(old,camera2);
      const hidden=render(fresh,camera,true);
      return {firstPixelsDifferent:changed(base.pixels,legacy.pixels),scaledPixelsDifferent:changed(moved.pixels,legacyMoved.pixels),
        camerasDistinct:changed(base.pixels,moved.pixels),freshBitmapObjects:Object.keys(fresh.images).every(k=>fresh.images[k]!==old.images[k]),
        trace:base.trace,hidden: hidden.trace,shift:base.shift,optical:base.optical};
    }finally{fresh.dispose();old.dispose();}
  },direct);
  assert(painting&&painting.freshBitmapObjects&&painting.camerasDistinct>100000);
  assert.deepEqual([painting.firstPixelsDifferent,painting.scaledPixelsDifferent],[0,0]);
  assert.deepEqual(painting.trace,["stage-bg","stage-map","ichigo","naruto","stage-front-post","stage-front-post",
    ...Array(10).fill("stage-front-panel")]);
  assert.deepEqual(painting.hidden,["ichigo","naruto"]);
  assert.deepEqual(painting.shift,[-10,60]);
  assert.equal(painting.optical[0],0.5);

  const map="**/original-assets/xianshi/map.png",stageManifest="**/original-assets/xianshi/stage.json";
  await page.route(map,async route=>{
    const response=await route.fetch(),data=await response.body();
    data[data.length-1]^=1;await route.fulfill({response,body:data});
  });
  assert.equal(await stage(),null);await page.unroute(map);
  await page.route(stageManifest,async route=>{
    const response=await route.fetch();const m=await response.json();
    m.layers[1].y+=1;await route.fulfill({response,json:m});
  });
  assert.equal(await stage(),null);await page.unroute(stageManifest);
  await page.route("**/original-assets/xianshi/front-panel.png",route=>route.fulfill({status:404,body:"missing"}));
  assert.equal(await stage(),null);
  console.log(JSON.stringify({receipt,painting,rejected:["other-map","pre-aborted","aborted-active-map","altered-map","changed-plane-placement","missing-front"]}));
}finally{await b.close();}

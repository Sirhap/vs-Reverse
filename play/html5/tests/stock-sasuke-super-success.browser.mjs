import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-sasuke-super-success.mjs",root).href);
 const r=await page.evaluate(async()=>{
  const {loadOriginalSasukeSuperSuccess:load,isOriginalSasukeSuperSuccess:is}=await import(location.href),p=await load();if(!is(p)||is({...p}))throw Error("signed source");
  const ctx=new OffscreenCanvas(400,370).getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;const rows=[],scan=[],points=[];
  for(const d of [-1,1])for(let f=684;f<=753;f++){
   ctx.clearRect(0,0,400,370);const art=p.draw(ctx,f,200,210,d),img=ctx.getImageData(0,0,400,370).data;
   let ink=0,blur=0,l=400,r=0;for(let n=0;n<img.length;n+=4){if(!img[n+3])continue;ink++;if(img[n+3]<246)blur++;l=Math.min(l,n/4%400);r=Math.max(r,n/4%400);}
   if((f!==686&&f!==687)!==art||art!==Boolean(ink))throw Error("authored blank "+f);
   if(f===684||f===688)rows.push([d,f,ink,blur,l,r]);
   if(f===688){
    ctx.clearRect(0,0,400,370);assertShadow(p.draw(ctx,f,200,210,d,{shadow:true}),img,ctx.getImageData(0,0,400,370).data);
   }
   function assertShadow(drawn,orig,shade){
    if(!drawn)throw Error("Missing native blue shadow");let raised=0;
    for(let i=0;i<orig.length;i+=4){if(orig[i+3]!==shade[i+3])throw Error("Shadow changed source opacity");if(shade[i+3]>120&&shade[i+2]>orig[i+2]+20)raised++;}
    if(raised<100)throw Error("Missing blue RGB offset");
   }
   const a=p.area(f,200,210,d,"cbs2atm"),z=p.area(f,200,210,d,"cbs3atm");
   if(!!p.area(f,200,210,d,"bdmn")!==(f>=691)||!!a!==[691,692,693,700,701,702,709,710,711,718,719,720].includes(f)||!!z!==(f===725||f===726)||(p.childAt(f)===401)!==(f>=739&&f<=743))throw Error("source depth "+f);
   if(f===691||f===700||f===725)points.push([f,d,(a??z).x,(a??z).width]);
   if(d===1&&p.soundsAt(f).length)scan.push([f,p.soundsAt(f).map(s=>[s.length,s.numberOfChannels])]);
  }
  const samples=p.soundsAt(708),env=p.soundsAt(690);if(samples[1].numberOfChannels!==1||env[1].numberOfChannels!==2)throw Error("different envelope");
  p.dispose();if(is(p)||p.draw(ctx,684,0,0,1)||p.soundsAt(690).length||p.childAt(739)||p.area(691,0,0,1,"bdmn"))throw Error("unowned display");return {rows,scan,points};
 });
 assert(r.rows.every(row=>row[2]>900&&row[3]>100));assert.deepEqual(r.rows[0].slice(2),r.rows[1].slice(2));assert.deepEqual(r.rows[2].slice(2),r.rows[3].slice(2));assert.equal(r.rows[0][4]+r.rows[2][5],399);
 assert.deepEqual(r.scan,[[690,[[19584,2],[8261,2]]],[700,[[11520,2],[8261,2]]],[708,[[19584,2],[8261,1]]],[718,[[11520,2],[8261,1]]],[725,[[23040,2],[8261,2]]],[738,[[50840,2]]],[739,[[8261,2]]]]);
 for(let i=0;i<3;i++)assert(Math.abs(r.points[i][2]+r.points[i+3][2]+r.points[i][3]-400)<1e-9);
 for(const path of ["manifest.json","actor.png","118.wav","368.wav","../stock-sasuke-third-j/sound-118.wav"]){
  const url=new URL("assets/stock-sasuke-super-success/"+path,root).href;await page.route(url,r=>r.abort());
  assert.equal(await page.evaluate(async()=>(await import(location.href)).loadOriginalSasukeSuperSuccess()),null,path);await page.unroute(url);
 }
 console.log(JSON.stringify(r));
}finally{await b.close();}

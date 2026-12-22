// Default entry must reject missing or altered signed title assets, not fall back to Flash.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname)&&!url.search);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  for(const kind of ["missing","modified"]){
    const context=await browser.newContext({serviceWorkers:"block"});
    try{
      const page=await context.newPage();
      let flash=0,intercepts=0;
      await context.route("**/*",route=>{
        const request=new URL(route.request().url());
        if(/\.swf$/i.test(request.pathname)){flash++;return route.abort();}
        if(request.origin!==url.origin)return route.abort();
        if(request.pathname.endsWith("/stock-title-menu/manifest-webp.json")){
          intercepts++;
          return route.fulfill(kind==="missing"?{status:404,contentType:"text/plain",body:"not found"}:
            {status:200,contentType:"application/json",body:"{}"});
        }
        return route.continue();
      });
      assert((await page.goto(url.href)).ok());
      await page.waitForFunction(()=>document.querySelector("#duel")?.dataset.assetState==="not-ready",{},{timeout:30000});
      const canvas=page.locator("#duel");
      assert(await canvas.isHidden());
      assert.match(await page.locator("body").innerText(),/尚未通过校验，暂不显示预览/);
      assert(intercepts>0);assert.equal(flash,0);
      console.log(JSON.stringify({kind,assetState:"not-ready",visibleError:true,canvasHidden:true,flashRequests:flash}));
    }finally{await context.close();}
  }
}finally{await browser.close();}

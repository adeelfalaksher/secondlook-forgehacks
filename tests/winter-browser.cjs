const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[], external=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>{if(!r.url().startsWith("http://127.0.0.1:4186/"))external.push(r.url());});
  await page.goto("http://127.0.0.1:4186/");
  await page.getByRole("button",{name:"Fake recruiter"}).click();
  await page.getByRole("button",{name:"Review message"}).click();
  assert.match(await page.locator("#result").textContent(),/High-priority review/);
  await page.locator("#message").fill("Meet at the library next week.");
  assert.match(await page.locator("#result").textContent(),/Ready for a second look/);
  await page.getByRole("button",{name:"Account access"}).click();
  await page.locator("#review").click();
  assert.match(await page.locator("#result").textContent(),/Request for access/);
  await page.locator("#message").fill('<img src=x onerror="window.hacked=true"> Send your password');
  await page.locator("#review").click();
  assert.equal(await page.evaluate(()=>window.hacked),undefined);
  assert.equal(await page.locator("#result img").count(),0);
  await page.getByRole("button",{name:"Clear",exact:true}).click();
  await page.locator("#review").click();
  assert.match(await page.locator("#error").textContent(),/Add a message/);
  for(const width of [320,390,768,1024,1440]){
   await page.setViewportSize({width,height:860});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"overflow at "+width);
  }
  await page.getByRole("button",{name:"Verification guide",exact:true}).click();
  assert.equal(await page.locator("#guide").isVisible(),true);
  await page.getByRole("button",{name:"Review",exact:true}).click();
  await page.getByRole("button",{name:"Model & privacy",exact:true}).click();
  assert.equal(await page.locator("#privacy").isVisible(),true);
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
  console.log("Winter browser workflow passed.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});

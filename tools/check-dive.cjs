// 可选的离线界面回归，使用临时浏览器环境。仅在测试页接管游戏时钟。
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
async function check(browser,file){
  const context=await browser.newContext({offline:true,hasTouch:true,viewport:{width:1280,height:720}});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await page.addInitScript(()=>{
    let frame,ms=0;
    const raf=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=callback=>callback.name==='loop'?(frame=callback,1):raf(callback);
    Object.defineProperty(performance,'now',{value:()=>ms});
    window.advance=n=>{for(let i=0;i<n;i++)frame(ms+=50)};
  });
  const click=selector=>page.locator(selector).first().click();
  const home=act=>click(`#home button[data-act="${act}"]`),action=act=>click(`#content [data-act="${act}"]`);
  const step=n=>page.evaluate(n=>window.advance(n),n);
  const read=key=>page.evaluate(k=>JSON.parse(localStorage.getItem('knowledgeEscape.'+k)),key);
  await page.goto(pathToFileURL(path.resolve(__dirname,'..',file)).href);
  await click('[data-game=dive]');await step(1);
  await home('levels');await click('[data-act=source][data-id=samples]');await click('[data-act=choose][data-id=air0]');
  await home('settings');await page.check('#low');await action('length');
  await page.fill('#goalInput','1');await click('#chooseLimit [data-id="0"]');await action('saveLength');
  await click('[data-mode="1"]');await home('pilots');
  await click('[data-act=selectPlayer][data-id="1"]');await click('[data-act=setPilot][data-id="3"]');
  await click('[data-act=previewMove][data-id="1"]');await step(2);await action('savePilots');
  assert.deepEqual((await read('prefs.v1')).pilots,[0,3]);
  await page.reload();await step(2);await home('start');
  // 首关第一层鲸尾环在各人画幅的 45% 处。只移动左边，右边保持对准状态。
  await page.mouse.move(280,345);await page.mouse.down();await page.mouse.move(100,345);await page.mouse.up();
  await step(63);
  const ready=()=>page.locator('.power').evaluateAll(list=>list.map(b=>b.classList.contains('ready')));
  assert.deepEqual(await ready(),[false,true]);
  await page.locator('.power').last().tap();await step(2);
  await page.touchscreen.tap(286,340);await step(9);assert.deepEqual(await ready(),[true,false]);
  await page.keyboard.press('f');await step(2);
  assert.deepEqual(await page.locator('.echoes').allTextContents(),['1','1']);
  await page.keyboard.press('p');await step(10);await page.keyboard.press('p');await step(35);
  assert.deepEqual(await page.locator('.quizhead strong').allTextContents(),['不限时','不限时']);
  await page.keyboard.press('2');await step(34);
  assert.equal(await page.locator('.whales').count(),1);assert.equal(await page.locator('.quiz:visible').count(),1);
  await step(88);assert.ok(await page.locator('.wait').first().isVisible());
  await page.locator('.quiz:visible [data-answer]').first().tap();await step(128);
  const history=await read('history.v1');assert.equal(history.length,2);
  assert.ok(history.every(a=>a.dive&&a.depth===100&&a.echoes===1&&!a.early));
  await action('home');await click('[data-mode="2"]');assert.match(await page.innerText('#tips'),/最佳影子/);
  await click('[data-game=flight]');assert.match(await page.innerText('#tips'),/示范影子/);
  await click('[data-game=run]');assert.match(await page.innerText('#tips'),/示范影子/);
  await click('[data-game=dive]');await home('help');
  for(const m of [0,1,2]){
    await click(`[data-guide-mode="${m}"]`);
    for(const k of [1,2,3,0])await click(`[data-guide-page="${k}"]`);
  }
  assert.match(await page.innerText('#guidePage'),/声呐/);
  assert.deepEqual(errors,[]);await context.close();console.log(file,'深海下潜离线检查通过');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{for(const file of ['index.html','dist/知途突围.html'])await check(browser,file)}finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});

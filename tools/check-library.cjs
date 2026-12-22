// 用临时离线配置验证新用户、旧存档、分类和三种玩法，不接触实际课堂数据。
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs/promises');
const path=require('node:path'),{pathToFileURL}=require('node:url');
async function check(browser,file){
  const context=await browser.newContext({offline:true,acceptDownloads:true,viewport:{width:1280,height:720}});
  const page=await context.newPage(),errors=[];
  page.setDefaultTimeout(7000);
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await page.addInitScript(()=>{
    let loop,ms=0;
    const raf=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='loop'?(loop=f,1):raf(f);
    Object.defineProperty(performance,'now',{value:()=>ms});
    window.advance=n=>{for(let i=0;i<n;i++)loop(ms+=50)};
  });
  const click=s=>page.locator(s).first().click();
  const home=name=>click(`#home [data-act=${name}]`);
  const action=(name,id)=>click(`#content [data-act=${name}]${id===undefined?'':`[data-id="${id}"]`}`);
  const text=s=>page.innerText(s);
  const read=key=>page.evaluate(k=>JSON.parse(localStorage.getItem('knowledgeEscape.'+k)),key);
  const upload=(name,data)=>page.setInputFiles('#file',{name,mimeType:'application/octet-stream',buffer:Buffer.from(data)});
  const step=n=>page.evaluate(n=>window.advance(n),n);
  const fill=(s,t)=>page.fill(s,t);
  await page.goto(pathToFileURL(path.resolve(__dirname,'..',file)).href);
  assert.match(await text('#routeName'),/选择题库/);
  await home('start');assert.match(await text('#content'),/创建你的第一套挑战/);
  assert.doesNotMatch(await text('#content'),/数学|语文|英语|科学/);
  await action('new');await fill('#bankTitle','社团知识问答');
  await fill('.editor textarea:first-of-type','社团标志的颜色？');
  for(const [i,name] of ['蓝','白','红','黑'].entries())await page.locator('.fieldgrid textarea').nth(i).fill(name);
  await action('saveBank');const first=(await read('banks.v2'))[0];
  assert.equal(first.category,'');assert.match(await text('#routeName'),/未分类/);
  await home('banks');await action('addCategory');await fill('#categoryName','培训 <A> & B');await action('saveCategory');
  await action('paste');await fill('#pasteText','题目|A|B|C|D|答案\n演练日期？|周一|周二|周三|周四|C');await action('parsePaste');
  await fill('#bankTitle','入职培训');assert.equal(await page.inputValue('#bankCategory'),'0');
  await upload('更多.csv','题目,答案\n一周有几天,7');await page.locator('.editor').nth(1).waitFor();
  await action('paste');await page.keyboard.press('Escape');assert.equal(await page.inputValue('#bankTitle'),'入职培训');
  await action('saveBank');const second=(await read('banks.v2'))[1];
  assert.equal(second.category,'培训 <A> & B');assert.equal(second.questions.length,2);
  await home('levels');await action('source','samples');assert.equal(await page.locator('.bankCard').count(),32);
  assert.match(await text('.bankSummary'),/512 题/);await action('edit','air0');await page.selectOption('#bankCategory','new');await fill('#newCategory','数学');
  await fill('#bankTitle','我的 16 题');await action('saveBank');await page.reload();
  await home('levels');assert.equal(await page.locator('.bankCard').count(),3);await fill('#bankSearch','培训');assert.equal(await page.locator('.bankCard').count(),1);
  await action('source','recent');assert.equal(await page.locator('.pickBank b').first().innerText(),'我的 16 题');
  await action('source','mine');await action('categories');await action('moveUp',1);await action('renameCategory',1);
  await fill('#categoryName','员工入职');await action('saveCategory');await action('backLibrary');
  assert.deepEqual(await read('categories.v1'),['数学','员工入职']);assert.equal((await read('banks.v2'))[1].category,'员工入职');
  await action('filter',1);assert.equal(await page.locator('.bankCard').count(),1);
  const [download]=await Promise.all([page.waitForEvent('download'),action('pack')]);
  const backup=await fs.readFile(await download.path(),'utf8');
  await action('categories');await action('deleteCategory',1);await action('confirmCategory');await action('backLibrary');
  assert.deepEqual((await read('banks.v2'))[1],{...second,category:''});
  await upload('课堂包.json',backup);await action('restore');
  assert.deepEqual(await read('categories.v1'),['数学','员工入职']);assert.equal((await read('banks.v2'))[4].category,'员工入职');
  await action('choose',first.id);await home('length');await page.selectOption('#gameStage','8');await page.selectOption('#gameScene','2');await action('saveLength');
  await home('settings');await page.check('#low');await page.uncheck('#music');await action('savePrefs');
  for(const game of ['run','flight','dive']){
    await click(`[data-game=${game}]`);await home('start');await step(250);
    assert.match(await text('.quiz'),/社团标志的颜色/);await click('[data-answer="0"]');
    await step(game==='flight'?520:260);await page.locator('.scorecard').waitFor();
    const latest=(await read('history.v1'))[0];assert.equal(latest.stage,8);assert.equal(latest.correct,1);
    assert.ok(latest.title===first.title&&!latest.early);await action('home');
  }
  const best=await read('records.v1');assert.equal(Object.keys(best).length,3);
  await click('[data-mode="2"]');assert.match(await text('#tips'),/最佳影子/);
  await home('length');await page.selectOption('#gameStage','1');await action('saveLength');assert.match(await text('#tips'),/示范影子/);
  await home('banks');await action('edit',first.id);await page.selectOption('#bankCategory','0');await action('saveBank');
  await home('banks');await action('categories');await action('deleteCategory',0);await action('confirmCategory');
  assert.deepEqual(await read('records.v1'),best);
  // 模拟原版已保存的题库和 v3 轨迹。旧轨迹保留在本机，不能在新排布里错位回放。
  await page.evaluate(({first,best})=>{
    const put=(name,v)=>localStorage.setItem('knowledgeEscape.'+name,JSON.stringify(v));
    const {category,...old}=first;
    put('banks.v2',[{...old,subject:'自定义',difficulty:'课堂'}]);put('categories.v1',[]);
    put('prefs.v1',{id:first.id,game:'run',mode:2});
    put('records.v1',{[`v3|${first.id}|run1.25|1|12|1|0`]:Object.values(best)[0]});
  },{first,best});
  await page.reload();assert.match(await text('#routeName'),/未分类/);assert.match(await text('#tips'),/示范影子/);
  const oldKey=`v3|${first.id}|run1.25|1|12|1|0`;
  assert.deepEqual((await read('records.v1'))[oldKey],Object.values(best)[0]);
  await home('start');await step(160);await click('[data-answer="0"]');await step(180);await action('home');
  assert.match(await text('#tips'),/最佳影子/);
  const upgraded=await read('records.v1');assert.equal(Object.keys(upgraded).length,2);
  assert.deepEqual(upgraded[oldKey],Object.values(best)[0]);
  await home('banks');await action('delete',first.id);await action('confirmDelete');
  assert.match(await text('#content'),/创建你的第一套挑战/);assert.deepEqual(await read('banks.v2'),[]);assert.deepEqual(await read('records.v1'),{});
  assert.deepEqual(errors,[]);await context.close();console.log(file,'自由分类、示例复制、课堂包、旧存档与三种玩法均通过');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{for(const file of ['index.html','dist/知途突围.html'])await check(browser,file)}finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});

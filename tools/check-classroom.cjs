// 可选的离线界面回归。使用 Playwright 和本机 Chrome 的临时配置，不读取日常浏览器的存档。
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

async function check(browser,file){
  const context=await browser.newContext({offline:true,acceptDownloads:true});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const click=selector=>page.locator(selector).first().click();
  const action=name=>click(`#content [data-act="${name}"]`);
  const home=name=>click(`#home [data-act="${name}"]`);
  const stored=key=>page.evaluate(key=>JSON.parse(localStorage.getItem('knowledgeEscape.'+key)),key);
  const upload=(name,data)=>page.setInputFiles('#file',{name,mimeType:'application/octet-stream',buffer:Buffer.from(data)});
  const download=async name=>{
    const [item]=await Promise.all([page.waitForEvent('download'),action(name)]);
    return fs.readFile(await item.path(),'utf8');
  };
  const escape=()=>page.keyboard.press('Escape');
  await page.goto(pathToFileURL(path.resolve(__dirname,'..',file)).href);

  // 进入二级面板后取消应还原草稿，确认应同时保存所有选项。
  await home('settings');await page.selectOption('#speed','1.45');await page.selectOption('#pace','2');
  await page.check('#low');await page.uncheck('#music');await action('length');
  await page.fill('#goalInput','4');await escape();
  assert.equal(await page.inputValue('#speed'),'1.45');assert.equal(await page.inputValue('#pace'),'2');
  assert.equal(await stored('prefs.v1'),null);
  await action('length');assert.equal(await page.inputValue('#goalInput'),'8');
  await page.fill('#goalInput','1');await click('#chooseLimit [data-id="30"]');await action('saveLength');
  await page.reload();
  const prefs=await stored('prefs.v1');
  assert.deepEqual([prefs.pace,prefs.tempo,prefs.low,prefs.sound,prefs.goal,prefs.seconds],[1.45,2,true,false,1,30]);
  await home('length');await escape();assert.equal(await page.isVisible('#sheet'),false);

  // 对报告中使用的两份题库走完整的文件导入流程。
  await home('banks');await upload('缺项.csv','题目,A,B,C,D,答案,解析\n1+1等于多少？,9,,,,,');
  await page.locator('#toast').filter({hasText:/导入失败.*第 1 题.*选项/}).waitFor();
  assert.equal(await stored('banks.v2'),null);
  await upload('数字.csv','题目,答案\n一加一,2\n四除以二,2.0');await action('saveBank');
  const digits=(await stored('banks.v2'))[0].questions;
  assert.deepEqual(digits.map(q=>q.options[q.correctIndex]),['2','2.0']);
  for(const q of digits)assert.equal(new Set(q.options.map(Number)).size,4);

  await home('banks');await upload('换行.csv','题目,A,B,C,D,答案,解析\n哪项是两行？,一行,"12\n34",空白,三行,B,"第一步\n第二步"');
  await action('saveBank');await page.reload();
  const bank=(await stored('banks.v2')).at(-1);
  await home('banks');await click(`[data-act="edit"][data-id="${bank.id}"]`);
  assert.equal(await page.inputValue('.editor [aria-label="选项 B"]'),'12\n34');
  assert.equal(await page.inputValue('.editor .analysis'),'第一步\n第二步');await action('saveBank');
  await home('start');const choice=page.locator('.quiz [data-answer="1"] span');
  await choice.waitFor({timeout:45000});assert.equal(await choice.innerText(),'12\n34');await choice.click();
  await page.locator('.explain .goodText').waitFor();assert.match(await page.innerText('.explain'),/第一步\n第二步/);
  await page.locator('.scorecard').waitFor({timeout:45000});await action('home');

  // 合并旧格式的 30 条成绩，刷新并核对成绩页、CSV 和个人最佳。
  const [local]=await stored('history.v1'),best=await stored('records.v1');
  assert.ok(local.playedAt>0&&local.correct===1&&!local.early);
  const {playedAt,...legacy}=local;
  const history=Array.from({length:30},(_,i)=>({...legacy,name:`往期选手${i+1}`,date:`2020/8/${i+1} 12:00:00`}));
  await home('banks');await upload('旧课堂包.json',JSON.stringify({kind:'knowledgeEscape.classroom',version:1,banks:[],roster:[],history}));
  await page.locator('#content').filter({hasText:'重置该班接力轮换顺序'}).waitFor();
  await action('restore');await page.reload();await home('history');
  assert.deepEqual(await stored('history.v1'),[local,...history.slice(1).reverse()]);
  assert.deepEqual(await stored('records.v1'),best);
  assert.ok((await page.innerText('#content')).includes(local.date));
  const csv=await download('csv');assert.ok(csv.includes(local.date));assert.ok(!csv.includes('"往期选手1"'));
  assert.deepEqual(errors,[]);await context.close();console.log(file,'成绩、题库、换行和设置均通过');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{for(const file of ['index.html','dist/知途突围.html'])await check(browser,file)}
  finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});

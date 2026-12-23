// 临时离线环境，仅推进游戏的帧时钟。所有作答、换人、暂停和导出通过界面操作。
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs/promises'),{pathToFileURL}=require('node:url');
async function check(browser,file){
  const ctx=await browser.newContext({acceptDownloads:true,offline:true,viewport:{width:1280,height:720}});
  const page=await ctx.newPage(),errors=[];
  page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.stack));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await page.addInitScript(()=>{
    const raf=window.requestAnimationFrame.bind(window);let loop,t=0;
    window.requestAnimationFrame=f=>f.name==='loop'?(loop=f,1):raf(f);
    Object.defineProperty(performance,'now',{value:()=>t});
    window.step=n=>{for(let i=0;i<n;i++)loop(t+=50)};
  });
  const step=n=>page.evaluate(n=>window.step(n),n),read=k=>page.evaluate(k=>JSON.parse(localStorage.getItem('knowledgeEscape.'+k)),k);
  const click=s=>page.locator(s).first().click(),go=(a,id)=>click(`button[data-act="${a}"]${id!=null?'[data-id="'+id+'"]':''}:visible`);
  const text=s=>page.locator(s).first().innerText(),key=k=>page.keyboard.press(k),fill=(s,t)=>page.fill(s,t),esc=()=>key('Escape');
  const download=async name=>{const [d]=await Promise.all([page.waitForEvent('download'),go(name)]);return fs.readFile(await d.path(),'utf8')};
  const folder=path.resolve(__dirname,'../outputs/classroom-qa');
  const snap=async name=>{if(process.env.CAPTURE)await page.screenshot({path:path.join(folder,name+'.png')})};
  const state=async()=>{const b=await read('classes.v1');return b.classes[b.index]};
  try{
    await page.goto(pathToFileURL(path.resolve(__dirname,'..',file)).href);await step(2);
    await go('settings');await page.check('#low');await page.uncheck('#music');await go('savePrefs');
    await click('[data-mode="1"]');await go('roster');await fill('#p1','甲');await fill('#p2','乙');await go('useNames');
    await click('[data-mode="0"]');await go('roster');await fill('#p1','乙');await go('useNames');
    await click('[data-mode="1"]');assert.equal(await text('#nick'),'乙 × P2');assert.equal((await read('prefs.v1')).p2,'');
    await click('[data-mode="0"]');
    await go('roster');await fill('#classLabel','四年一班');await fill('#names','春风 夏雨 秋叶 冬雪 清泉 星河');await fill('#absent','清泉');
    await go('draw');const first=await page.inputValue('#p1');assert.notEqual(first,'清泉');await go('draw');assert.notEqual(await page.inputValue('#p1'),first);
    assert.deepEqual((await state()).used,[]);await go('useNames');await go('classroom');await snap('cooperation');
    await go('classPeople');await go('newClass');await fill('#classLabel','四年二班');await fill('#names','春风 <小鱼>');await go('createClass');
    assert.equal((await state()).label,'四年二班');await page.selectOption('#classChoice','0');await go('saveRoster');
    await go('classLength');assert.match(await text('#content'),/全班题数/);assert.match(await text('.routePreview'),/8 秒集体思考/);await esc();
    await go('classSample');await step(132);assert.equal(await text('.quizhead strong'),'停表');const clock=await text('.clock');
    assert.equal(await page.locator('.quiz.inWorld').count(),1);await snap('thinking');
    await key('ArrowRight');await key('Space');assert.equal(await page.locator('.pointed').count(),0);
    await key('2');await step(12);assert.equal(await text('.clock'),clock);assert.equal(await text('.correct'),'0/4');
    await key('p');await step(200);await key('p');assert.ok(await page.isVisible('.thinking'));await step(150);
    assert.equal(await page.isVisible('.thinking'),false);assert.equal((await state()).used.length,0);
    await go('pickName');await go('pickStudent','0');assert.equal(await text('.classPrompt strong'),'春风');
    await key('ArrowRight');await key('ArrowRight');assert.equal(await text('.pointed span'),'63');await snap('called');await key('Space');await step(2);
    assert.deepEqual((await state()).used,['春风']);await key('p');await go('undo',0);await step(1);assert.deepEqual((await state()).used,[]);
    assert.equal(await text('.classPrompt strong'),'春风');await key('1');await step(210);
    for(const k of ['4','1','3']){await go('callNow');assert.notEqual(await text('.classPrompt strong'),'春风');await key(k);await step(205)}
    await snap('coResult');assert.match(await text('#sheetTitle'),/全班通关/);
    const c=await state();assert.deepEqual(c.stars.run,[1,0,0]);assert.equal(c.used.length,4);assert.equal(c.students.length,4);assert.equal(c.teams.length,1);
    const history=await read('history.v1');assert.equal(history[0].n,4);assert.equal(history[0].correct,3);
    await go('lecture');assert.doesNotMatch(await text('#content'),/春风|夏雨|秋叶|冬雪|清泉|星河|正确答案/);await key('Space');await snap('revealed');assert.match(await text('#content'),/正确答案/);
    assert.doesNotMatch(await download('mistakeCsv'),/春风|夏雨|秋叶|冬雪|清泉|星河/);await go('lessonBack');await go('routes');await snap('route2');
    assert.match(await text('.routeGoal'),/4 题中答对 3 题/);assert.equal(await page.locator('[data-act=routeStop][data-id="1"]').getAttribute('aria-pressed'),'true');
    await go('classRanks');await snap('ranks');await go('rankTab','teams');assert.ok((await download('rankCsv')).includes('四年一班'));
    await page.selectOption('#classChoice','1');assert.equal(await page.locator('.standings').count(),0);await page.selectOption('#classChoice','0');await esc();
    await go('history');await go('recentLesson');await go('retryAll');await step(89);await key('2');await step(130);assert.match(await text('#sheetTitle'),/重练完成/);
    assert.deepEqual(await read('history.v1'),history);assert.deepEqual((await state()).students,c.students);await go('home');
    await go('classroom');await go('classTab','relay');await go('classTeams');await fill('#leftName','晴空队');await fill('#rightName','远帆队');await go('saveTeams');
    await go('classLength');assert.match(await text('#content'),/每队题数/);await fill('#goalInput','2');await go('saveLength');await page.check('#relayPerfect');await snap('relaySetup');await go('classStart');await step(143);
    assert.equal(await page.locator('.quiz.inWorld').count(),2);
    for(const track of await page.locator('.track').all()){
      const [header,strip,buttons]=await Promise.all(['h2','.classPrompt','.answers'].map(sel=>track.locator(sel).boundingBox()));
      assert.ok(header.y+header.height<=strip.y&&strip.y+strip.height<=buttons.y);
    }
    await go('askTeam',0);await step(1);assert.match(await text('.explain'),/8 秒/);await snap('teamQuiz');
    await key('d');await key('d');await key('ArrowRight');await key('f');await key('ArrowUp');await step(44);assert.equal(await page.locator('.handoff:visible').count(),2);await snap('baton');
    const t=await text('.clock');await step(100);assert.equal(await text('.clock'),t);await key('p');await go('undo',0);await step(1);
    assert.equal(await page.locator('.handoff:visible').count(),1);assert.equal(await page.locator('[data-act=askTeam]:visible').count(),1);
    assert.deepEqual((await state()).ran,['夏雨']);await key('2');await step(40);await go('takeBaton',0);await go('takeBaton',1);
    await step(145);await key('4');await step(50);assert.match(await text('#sheetTitle'),/晴空队 · 满分即胜/);await snap('relayResult');
    const result=await read('history.v1');assert.equal(result[1].perfectWinner,true);assert.equal(result[0].perfectWinner,false);assert.equal(result[0].bonus,0);
    assert.equal((await state()).teams.length,3);await go('home');await go('settings');const backup=await download('pack');assert.equal(JSON.parse(backup).classBook.classes.length,2);
    await page.reload();await go('classroom');await go('classTab','relay');assert.match(await text('.sides'),/星河/);await esc();
    await go('settings');await page.setInputFiles('#file',{name:'课堂包.json',mimeType:'application/json',buffer:Buffer.from(backup)});await go('restore');
    assert.deepEqual((await read('classes.v1')),JSON.parse(backup).classBook);await esc();
    for(const game of ['flight','dive']){
      await click(`[data-game=${game}]`);await go('classroom');await page.selectOption('#thinkTime','0');await go('classStart');await step(160);
      assert.equal(await page.locator('.quiz.inWorld').count(),game==='flight'?1:0);await key('2');await step(50);await key('p');await go('undo',0);await step(2);assert.equal(await text('.correct'),'0/2');
      await key('2');await step(195);await key('4');await step(game==='flight'?530:180);assert.match(await text('#sheetTitle'),/全班通关/);
      assert.equal((await state()).stars[game][0],3);await go('home');
    }
    await go('classroom');assert.equal(await page.locator('[data-act=routeStop][data-id="1"]').getAttribute('aria-pressed'),'true');
    await go('classPeople');await fill('#classLabel','四年一班（新）');await go('saveRoster');await esc();
    await go('history');await go('recentLesson');assert.match(await text('.lesson'),/第 1 \/ 2 题/);
    await key('ArrowRight');assert.match(await text('.lesson h2'),/36 \+ 27/);await esc();await esc();
    await go('settings');await page.uncheck('#countRanks');await go('savePrefs');await go('classroom');
    assert.equal(await page.isChecked('#ranked'),false);await go('classStart');await step(140);
    await key('p');await go('skip',0);await step(65);await key('p');await go('finish');
    assert.match(await text('#sheetTitle'),/提前结算/);assert.equal((await read('history.v1'))[0].earned,0);
    assert.deepEqual((await state()).stars.dive,[3,0,0]);
    assert.deepEqual(errors,[]);console.log(file,'全班闯关、换班与点名、独立撤回、接力停表、满分即胜、讲评和存档通过');
  }catch(e){
    console.error('出错页面',await text('body'),errors);await snap('failure');throw e;
  }finally{await ctx.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});
 try{for(const file of ['index.html','dist/知途突围.html'])await check(browser,file)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

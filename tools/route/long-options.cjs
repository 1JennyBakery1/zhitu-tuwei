// 用真实 CSV 导入，核对换行、长英文、分屏和触控下的完整选项与反馈。
'use strict';
const {chromium}=require('playwright'),{setup,errors}=require('./visual.cjs');
const {csv}=require('../../src/banks.js'),assert=require('node:assert/strict');
const prompt='想知道光照是否影响幼苗生长，怎样安排实验更合理？';
const options=[
 '把一盆放在窗边，另一盆放在暗处，只给窗边的幼苗浇水。',
 '让两盆幼苗接受同样的光照，分别浇不同量的水，观察叶片变化。',
 '选择两种不同的幼苗，分别放在阳光下和阴凉处，比较它们的高度。',
 '选取长势相近的同种幼苗，只改变光照条件，其他条件保持相同。'
];
const explanation='只改变光照条件，才能判断光照对幼苗生长的影响。';
const long=options.map((o,i)=>o+'\n'+['测量并记录每天的高度。','SeedlingGroup1234567890','每隔两天测量一次。','0123456789'][i].repeat(13));
async function check(browser,game,mode,width,height,extreme=false){
 const {p,start,go,key,close}=await setup(browser,game,mode,width,height,{seconds:0});
 const choices=extreme?long:options,detail=extreme?explanation.repeat(14):explanation;
 const data=csv([['题目','A','B','C','D','答案','解析'],[prompt,...choices,'D',detail],['下列哪项是光源？','太阳','月亮','石头','花朵','A','太阳自身发光。']]);
 await p.click('#home [data-act=banks]');
 await p.setInputFiles('#file',{name:'科学探究.csv',mimeType:'text/csv',buffer:Buffer.from(data)});
 await p.click('#content [data-act=saveBank]');await start();
 const track=p.locator('.track').first(),box=track.locator('.quiz');
 const scene=await box.evaluate(e=>e.classList.contains('inWorld'));
 assert.equal(scene,!extreme&&width>=1280);
 assert.deepEqual(await box.locator('.answers span').allTextContents(),choices);
 const checkLayout=()=>box.evaluate(e=>{
   const rect=x=>x.getBoundingClientRect();
   const issues=[e,...e.querySelectorAll('h2,.quizhead,.answers span,.explain')].filter(x=>x.clientWidth+1<x.scrollWidth).map(x=>x.className||x.tagName);
   for(const span of e.querySelectorAll('.answers span')){
     const b=rect(span.parentElement),t=rect(span);
     if(t.top<b.top||t.bottom>b.bottom||t.left<b.left||t.right>b.right||parseFloat(getComputedStyle(span).fontSize)<16)issues.push(span.textContent);
   }
   return issues;
 });
 assert.deepEqual(await checkLayout(),[]);
 if(scene){
   assert.equal(await box.locator('.answers button').count(),4);
   await key(mode?'a':'ArrowLeft');await go();assert.equal(await box.locator('.pointed').getAttribute('data-answer'),'3');
 }else{
   assert.equal(await box.evaluate(e=>e.classList.contains('reading')),true);
 }
 const tag=`${game}-${width}-${mode}-${extreme?'full':'wrap'}`;
 if(scene)await p.waitForFunction(()=>{const mid=sel=>{const r=document.querySelector(sel).getBoundingClientRect();return r.left+r.width/2};return Math.abs(mid('.pointed')-mid('.routeActor'))<2});
 await p.waitForTimeout(270);await p.screenshot({path:`outputs/qa/options-${tag}.png`});
 if(scene)await key('Space');
 else{
   if(extreme&&width<600){
     // 手指从选项上滑过时只滚动，避免误答或长按排除。
     const session=await p.context().newCDPSession(p);
     const touch=(type,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:180,y}]:[]});
     await touch('touchStart',680);
     for(let y=650;y>=400;y-=25){await touch('touchMove',y);await p.waitForTimeout(28)}
     await p.waitForTimeout(150);await touch('touchEnd');await session.detach();
     await p.waitForFunction(()=>document.querySelector('.quiz').scrollTop>0);
     assert.deepEqual(await p.evaluate(()=>[states[0].attempts.length,states[0].removed.length]),[0,0]);
   }
   await box.evaluate(e=>e.scrollTop=e.scrollHeight);
   assert.equal(await box.evaluate(e=>e.querySelector('.quizhead').getBoundingClientRect().top>=e.getBoundingClientRect().top-1),true);
   const last=box.locator('[data-answer="3"]');
   if(width<600)await last.tap();else await last.click();
 }
 await go();assert.equal(await p.evaluate(()=>states[0].correct),1);
 assert.match(await box.locator('.explain').textContent(),/答对|闪电快答/);
 assert.ok((await box.locator('.explain').textContent()).includes(detail));assert.deepEqual(await checkLayout(),[]);
 if(mode)assert.equal(await p.evaluate(()=>states[1].attempts.length),0);
 await p.evaluate(()=>until(()=>states[0].phase==='question'));await go();
 assert.equal(await box.locator('h2').textContent(),'下列哪项是光源？');
 assert.equal(await box.evaluate(e=>e.scrollTop),0);
 console.log(tag,scene?'场景两列':'完整题卡','原文、排版、第四项提交、解析和下一题通过');await close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const row of [['run',0,1440,810],['flight',0,1440,810],['run',1,1280,720],['run',0,390,844],['flight',0,1440,810,true],['flight',1,1280,720,true],['run',0,390,844,true],['dive',0,390,844,true]])await check(browser,...row);
  const {p,go,key,close}=await setup(browser,'run',0,1280,720);
  await p.evaluate(({prompt,options,explanation})=>Object.assign(Run.packs[0].questions[0],{prompt,options,explanation,correctIndex:3}),{prompt,options,explanation});
  await p.click('#home [data-act=classroom]');await p.click('#content [data-act=classStart]');await go(140);
  assert.equal(await p.locator('.quiz.inWorld.thinking .answers button:disabled').count(),4);
  await p.click('.classPrompt [data-act=callNow]');await go();
  const strip=await p.locator('.classPrompt').boundingBox(),grid=await p.locator('.answers').boundingBox();
  assert.ok(strip.y+strip.height<=grid.y);await key('1');await go();
  assert.ok((await p.locator('.explain').textContent()).includes(options[3]));await close();
  console.log('全班闯关长选项、点名和答错反馈通过');assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

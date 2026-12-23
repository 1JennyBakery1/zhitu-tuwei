const {setup,errors}=require('./visual.cjs'),{chromium}=require('playwright'),assert=require('node:assert/strict');
async function live(b){
 const {p,go,key,shot,start,close}=await setup(b,'flight',0,1366,768,{goal:4,pilots:[3,1],sound:true});
 await p.click('[data-act=settings]');await p.waitForTimeout(280);await p.selectOption('#quizDisplay','scene');await p.click('#content [data-act=savePrefs]');
 await start();await key('Space');await go();assert.equal(await p.evaluate(()=>states[0].phase),'question');
 for(let i=0;i<4;i++){
  await key('ArrowRight');await go();await p.waitForTimeout(260);await p.waitForFunction(()=>{const a=document.querySelector('.routeActor');return a&&!a.getAnimations().length},undefined,{timeout:3500});
  const diff=await p.evaluate(()=>{const mid=x=>{const r=document.querySelector(x).getBoundingClientRect();return r.left+r.width/2};return Math.abs(mid('.pointed')-mid('.routeActor'))});if(diff>=2)await shot('misalign');assert.ok(diff<2,'preview '+i+' off by '+diff);
 }
 await p.click('[data-answer="0"]',{button:'right'});await go();assert.equal(await p.evaluate(()=>states[0].removed[0]),0);
 await key('ArrowRight');await key('Space');await go();assert.equal(await p.evaluate(()=>states[0].correct),1);
 await p.evaluate(()=>until(()=>states[0].phase==='running'));await go(2);await shot('trait');
 await p.evaluate(()=>{let s=states[0];until(()=>{if(s.phase==='question')Run.answer(s,s.level.gates[s.gate].question.correctIndex);return s.boss?.z<.64});});await p.evaluate(()=>{let s=states[0];until(()=>{Flight.steer(s,s.boss.x);return s.boss.open&&Flight.lock(s)>1})});await shot('core');
 await p.evaluate(()=>until(()=>states[0].phase==='done'));await shot('results');
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('knowledgeEscape.history.v1'))[0].grade),'S');
 await p.click('[data-act=home]');await p.click('[data-act=history]');await shot('history');await p.click('#sheet .close');
 await p.click('[data-act=banks]');await p.locator('.sources [data-id=samples]').click();await shot('samples');await close();console.log('real click, confirmation, pulse and results passed');
}
async function duel(b){
 const {p,go,key,shot,start,close}=await setup(b,'run',1,1280,720);await start();
 const snapshot=()=>p.evaluate(()=>states.map(s=>[s.trait,s.phase,s.elapsedMs,s.z,s.laneTarget,s.playerX,s.attempts.length]));const at=await snapshot();assert.deepEqual(at.map(s=>s[0]),[-1,-1]);
 await key('p');await go(10);assert.deepEqual(await snapshot(),at);await key('p');await key('ArrowRight');await key('ArrowRight');await key('ArrowRight');await key('ArrowUp');await go();assert.equal(await p.evaluate(()=>states[1].correct),1);
 await go(35);const after=await snapshot();assert.equal(after[0][1],'question');assert.equal(after[1][1],'running');assert.equal(after[0][3],at[0][3]);assert.ok(after[1][3]>at[1][3]);
 await key('d');await key('d');await go();await p.evaluate(()=>until(()=>states[0].phase==='feedback'));assert.deepEqual(await p.evaluate(()=>[states[0].attempts[0].reason,states[0].attempts[0].index,states[0].laneTarget]),['timeout',-1,at[0][4]]);await shot('timeout');
 await p.evaluate(()=>until(()=>states[1].phase==='question'));await key('Numpad2');await go();assert.equal(await p.evaluate(()=>states[1].attempts[1].index),1);
 await close();console.log('duel, pause, timeouts passed');
}
async function responsive(b){
 const {p,go,key,start,shot,close}=await setup(b,'run',0,390,844,{seconds:0});await start();
 await p.evaluate(()=>{const box=document.querySelector('.quiz');box.dispatchEvent(new PointerEvent('pointerdown',{clientX:125,clientY:628,pointerId:5,bubbles:true}));box.dispatchEvent(new PointerEvent('pointermove',{clientX:205,clientY:628,pointerId:5,bubbles:true}));box.dispatchEvent(new PointerEvent('pointerup',{pointerId:5,bubbles:true}));});await go();
 assert.equal(await p.locator('.pointed').getAttribute('data-answer'),'0');await p.tap('.routeConfirm');await go();assert.equal(await p.evaluate(()=>states[0].attempts[0].index),0);
 await p.evaluate(()=>until(()=>states[0].phase==='question'));await go(260);assert.equal(await p.evaluate(()=>states[0].phase),'question');await shot('no-limit');
 await p.setViewportSize({width:740,height:332});await p.evaluate(()=>window.dispatchEvent(new Event('resize')));await go();assert.equal(await p.evaluate(()=>states[0].routeQuiz),false);
 await p.setViewportSize({width:1280,height:760});await p.evaluate(()=>window.dispatchEvent(new Event('resize')));await go();assert.equal(await p.evaluate(()=>states[0].routeQuiz),true);
 await p.evaluate(()=>{const s=states[0],q=s.level.gates[s.gate+1].question;q.prompt='长题测试。'.repeat(15);q.options[0]='长选项'.repeat(15);q.explanation='逐步讲解。'.repeat(20)});
 await key('2');await go();await p.evaluate(()=>until(()=>states[0].phase==='question'));await go();assert.equal(await p.evaluate(()=>states[0].routeQuiz),false);assert.equal(await p.locator('.answers button').count(),4);await shot('long');await p.click('[data-answer="2"]');await go();assert.equal(await p.evaluate(()=>states[0].attempts[2].index),2);await close();console.log('responsive, unlimited, swipe, long question passed');
}
async function classic(b){
 for(const game of ['flight','dive']){
 const {p,go,key,start,shot,close}=await setup(b,game,2,1120,720,{display:game==='flight'?'card':'auto',abilities:'off',low:true});await start();
 assert.equal(await p.locator('.inWorld').count(),0);await shot(game+'-classic');await key('2');await go();assert.equal(await p.evaluate(()=>states[0].correct),1);await close()}
 console.log('classic, shadow, dive passed');
}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{for(const fn of [live,duel,responsive,classic])if(!process.argv[2]||process.argv[2]===fn.name)await fn(b);assert.deepEqual(errors,[])}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});

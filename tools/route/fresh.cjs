const {chromium}=require('playwright'),{setup,errors}=require('./visual.cjs'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
 const {p,go,shot,key,close}=await setup(b,'run',0,1440,810,{id:'',sound:true});
 await p.click('[data-act=start]');await shot('first');await p.click('.sources [data-id=samples]');await p.click('.pickBank[data-id=air0]');
 await p.click('[data-act=roster]');await shot('roster');await p.click('#sheet .close');
 await p.click('[data-act=settings]');await shot('sound-on');await p.click('#sheet .close');
 await p.click('[data-act=pilots].changePilot');await p.click('[data-act=setPilot][data-id="2"]');await go(4);await shot('runner');await p.click('[data-act=savePilots]');
 await p.click('[data-act=start]');await go();await p.evaluate(()=>until(()=>states[0].phase==='question'));
 const target=await p.locator('[data-answer="0"]').boundingBox();await p.mouse.move(target.x+40,target.y+40);await p.mouse.down();await p.waitForTimeout(560);await p.mouse.up();await go();assert.deepEqual(await p.evaluate(()=>[states[0].removed.length,states[0].attempts.length]),[1,0]);await key('ArrowRight');await key('Space');await go();assert.equal(await p.evaluate(()=>states[0].correct),1);
 await p.evaluate(()=>until(()=>states[0].phase==='running'));await go(4);await shot('magnet');
 await p.evaluate(()=>{let s=states[0];until(()=>{if(s.phase==='question')Run.answer(s,s.gate===2?(s.level.gates[s.gate].question.correctIndex+1)%4:s.level.gates[s.gate].question.correctIndex);return s.phase==='done'})});await shot('run-result');await p.click('[data-act=retry]');await go();await p.evaluate(()=>until(()=>states.at(-1).phase==='question'));assert.equal(await p.evaluate(()=>states.at(-1).level.gates.length),1);await shot('retry');await close();console.log('first launch, pilot, hold-to-eliminate, runner finish, retry passed');
 const f=await setup(b,'flight',1,390,844,{pilots:[2,5]});await f.start();await f.shot('smallpair');await f.key('2');await f.go();await f.shot('smallpair-feedback');await f.close();
 assert.deepEqual(errors,[]);
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});

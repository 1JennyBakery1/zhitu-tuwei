const {chromium}=require('playwright'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const errors=[];
async function setup(browser,game='flight',mode=0,width=1440,height=810,prefs={}){
 const output=path.resolve('outputs/qa');require('node:fs').mkdirSync(output,{recursive:true});
 const ctx=await browser.newContext({offline:true,viewport:{width,height},hasTouch:width<600});
 const p=await ctx.newPage();p.setDefaultTimeout(25000);
 p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});p.on('request',e=>{if(/^https?:/.test(e.url()))errors.push(e.url())});
 await p.addInitScript(prefs=>{
   localStorage.setItem('knowledgeEscape.prefs.v1',JSON.stringify(prefs));
   let frame,ms=0;const raf=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=f=>f.name==='loop'?(frame=f,1):raf(f);
   Object.defineProperty(performance,'now',{value:()=>ms});
   window.advance=(n=1,d=50)=>{for(let i=0;i<n;i++)frame(ms+=d)};
 },{id:'air0',game,stage:1,goal:8,seconds:12,mode,sound:false,...prefs});
 await p.goto(pathToFileURL(path.resolve('dist/知途突围.html')).href);
 await p.evaluate(async game=>{const engine={run:Run,flight:Flight,dive:Dive}[game],tick=engine.tick;window.states=[];
  engine.tick=(s,dt,dir)=>{if(!states.includes(s))states.push(s);tick(s,dt,dir)};advance();
  await Promise.all([Scenery.pics.bay0,Scenery.pics.orbit0].map(pic=>pic.decode()));
  window.until=(fn)=>{let i=0;while(!fn()&&i++<1600)advance(1,100);if(!fn())throw Error('timed out');};
 },game);
 const go=(n=1)=>p.evaluate(n=>advance(n),n),key=k=>p.keyboard.press(k);
 const shot=async tag=>{await p.waitForTimeout(270);await p.screenshot({path:path.join(output,tag+'.jpg'),quality:94})};
 const start=async()=>{await p.evaluate(()=>states.length=0);await p.locator('#home [data-act=start]').evaluate(b=>b.click());await go(2);await p.evaluate(()=>until(()=>states.every(s=>s.phase==='question')))};
 return {ctx,p,go,key,shot,start,close:()=>ctx.close()};
}
async function smoke(b){
 for(const [game,mode,w,h,name] of [['flight',0,1440,810,'air'],['run',0,1440,810,'road'],['flight',1,1440,810,'pair'],['run',0,390,844,'mobile'],['run',1,1280,720,'tworun']]){
  const {ctx,p,go,key,shot,start}=await setup(b,game,mode,w,h);
  if(name==='air'||name==='mobile')for(const act of ['settings','pilots','banks','help','length']){
   await p.locator(`#home button[data-act=${act}]`).evaluate(b=>b.click());await go(4);await shot(name+'-'+act);await p.locator('#sheet .close').evaluate(b=>b.click());
  }
  await start(); console.log(name,await p.evaluate(()=>states.map(s=>[s.routeQuiz,s.phase,s.level.gates[s.gate].question.prompt])));await shot(name);
  await key('d');await key('d');await go();await shot(name+'-select');
  if(name==='air'){await key('p');await shot('pause');await key('p')}
  await key('f');await go(3);await shot(name+'-ok');await ctx.close();
 }
}
module.exports={setup,errors};
if(require.main===module)(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{await smoke(b);assert.deepEqual(errors,[])}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});

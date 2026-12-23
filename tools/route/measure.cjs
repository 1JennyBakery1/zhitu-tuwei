const {chromium}=require('playwright'),{setup,errors}=require('./visual.cjs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const {p,start,go,close}=await setup(b);await start();
 for(const [width,height,duel] of [[1440,810,false],[720,810,true],[390,844,false],[390,420,true],[844,390,false],[1024,768,false]]){
 await p.setViewportSize({width,height});await go();const result=await p.evaluate(duel=>{
  const s=states[0],el=document.querySelector('.track'),at=q=>el.querySelector(q),quiz=at('.quiz');
  const r={el,s,i:0,at,quiz,duel,choice:-1,variant:0};
  const all=Run.packs.flatMap(x=>x.questions);let ok=0,extended=0,bad=[];
  const snap=el.getBoundingClientRect();
  for(const q of all){s.level.gates[0].question=q;at('h2').textContent=q.prompt;el.querySelectorAll('[data-answer] span').forEach((e,i)=>e.textContent=q.options[i]);
   RouteQuiz.layout(r,'auto');if(s.routeQuiz)ok++;else{RouteQuiz.layout(r,'scene');if(s.routeQuiz)extended++}
   if(s.routeQuiz){
    const rect=e=>e.getBoundingClientRect(),head=rect(at('h2')),grid=rect(at('.answers')),actor=rect(at('.routeActor')),info=rect(at('.explain'));
    if(head.bottom>grid.top||grid.bottom>actor.top+8||grid.left<0||grid.right>snap.width+1||actor.bottom>info.top+6||[...el.querySelectorAll('.answers span')].some(e=>rect(e).bottom>rect(e.parentNode).bottom||e.clientWidth<e.scrollWidth-1))bad.push(q.id);
   }
  }
  return {ok,extended,classic:512-ok-extended,errorCount:bad.length,bad:bad.slice(0,3)};
 },duel);console.log(width,height,duel,result);assert.equal(result.errorCount,0);
 }
 await close();assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

/* 深海下潜。移动与交互全部按本人画幅归一化，分屏和轻量动效沿用同一判定。 */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./game-logic.js'));
  else root.Dive=factory(root.Run);
})(globalThis,function(Run){
'use strict';
const {Stages}=Run, clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const names=['赤焰号','月贝号','浪花号','青鳍号','冰棱号','流火号'];
const zones=['珊瑚浅湾','荧光海沟','鲸歌深渊'];
const focuses=['初识声呐','左右寻贝','绕过水母','顺流探测','回声折返','逆流校准','穿越窄谷','深渊寻鲸'];
const feature=p=>p.retry?'错题重练':p.n<3?'专项练习':focuses[p.stage-1];
const cooldown=.8,ringStart=.43;
const segment=plan=>plan.retry?3:5.5, ending=plan=>plan.retry?1.7:4.3;
function estimate(plan,tempo=1){
  const duration=plan.n*(segment(plan)+3+1.53*[.72,1,1.4][tempo])+ending(plan);
  return {finishZ:plan.n*100,duration:Math.round(duration/5)*5};
}
function course(input,player=0){
  const p=Stages.prepare(input),{plan}=p,{n,tier,retry}=plan;
  const questions=player?p.otherQuestions:p.questions,ends=retry?[n]:Stages.marks(n);
  const sections=ends.map((end,i)=>{
    const start=i?ends[i-1]:0,count=end-start;
    const name=ends.length===1?feature(plan):zones[i];
    if(ends.length===1||i===1)return {name,start,end,kind:'correct',label:'本段答对',target:Math.ceil(count*.6)};
    if(i===0)return {name,start,end,kind:'shell',label:'收集金贝',target:Math.min(4*count,2*count+tier)};
    return {name,start,end,kind:'echo',label:'本段回声',target:Math.min(count,Math.ceil(count*.6)+Number(tier===2))};
  });
  const gates=questions.map((question,i)=>({question,z:(i+1)*100,section:ends.findIndex(end=>i<end)}));
  return {...p,questions,gates,sections,finishZ:100*n};
}
// 同关双方共用水流和障碍。金贝从上一环引向下一环，中途不会被水母封死。
const courseX=[.45,.66,.38,.57,.33,.53,.7,.43,.61,.34,.55,.73,.42,.28,.62,.38];
function lane(plan,i){
  if(i<0)return .5;
  const {seed,stage}=plan;
  const x=courseX[(i+3*seed)%courseX.length];
  return .5+(x-.5)*(seed%2?-1:1)*(1+.032*(stage-1));
}
function layout(s){
  const {plan}=s.level, i=s.gate,base=lane(plan,i),from=lane(plan,i-1);
  const current=plan.tier&&!plan.retry?((i+plan.seed)%2?1:-1):0;
  const narrow=plan.tier===2&&!plan.retry;
  const jewels=[.31,.63,.9,1].map((f,j)=>({x:from+(base-from)*f+.019*Math.sin(j*2+i),p:[.23,.42,.61,.75][j],taken:false}));
  const jelly=[];
  if(!plan.retry){
    const side=base<.5?1:-1;
    const gap=narrow?.176:.27;
    // 先向金贝让出通路。窄谷的两只水母始终分列通路两边。
    const x=jewels[1].x*.45+jewels[2].x*.55;
    const crossing=(i+plan.seed)%2?.55:.5;
    jelly.push({x:clamp(x+side*gap,.09,.91),p:crossing});
    if(narrow)jelly.push({x:clamp(x-side*gap,.065,.935),p:crossing});
    if(s.section>0)jelly.push({x:clamp(base+side*(narrow?.215:.31),.08,.92),p:.87});
  }
  s.route={base,jewels,jelly,current,narrow};
  s.taken=false;s.cd=0;s.ping=0;s.ripple=0;s.flash=0;s.guardFlash=0;s.spark=0;s.p=0;
}
function start(pack,tempo=1,player=0){
  const level=course(pack,player);
  const s={...Run.round(level,tempo),dive:true,x:.5,goal:.5,tilt:0,facing:1,t:0,z:0,shells:0,echoes:0,blocked:0,
    trail:[[0,.5,1]],nextSample:100,boosted:false,shield:false,exit:0,outroMs:0};
  layout(s);return s;
}
function steer(s,x){if(s.phase==='running'&&!s.exit)s.goal=clamp(x,.105,.895)}
function aim(s){
  const {base,current}=s.route;
  const x=base+current*.067*Math.sin(2*Math.PI*clamp((s.p-.34)/.8,0,1));
  const reach=s.wideSonar?.24:s.boosted?.15:.09;
  const visible=s.p>=ringStart&&s.phase==='running'&&!s.exit;
  return {x,reach,visible,locked:visible&&Math.abs(s.x-x)<=reach};
}
function ping(s){
  if(s.phase!=='running'||s.exit||s.cd>0||s.taken)return;
  const a=aim(s);
  if(!a.visible){s.events.push('waitRing');return}
  s.cd=cooldown;s.ping=1;s.events.push('sonar');
  if(!a.locked){s.events.push(a.x<s.x?'aimLeft':'aimRight');return}
  s.echoes++;s.taken=true;s.ripple=1;s.events.push('echo');Stages.credit(s,'echo');
}
function record(s,force=false){
  const ms=Math.round(s.t*1000);
  if(!force&&ms<s.nextSample)return;
  if(ms===s.trail.at(-1)[0])s.trail.pop();
  s.trail.push([ms,+s.x.toFixed(4),s.facing]);s.nextSample=ms+100;
}
function ghostAt(ghost,t){
  const pos=Run.sampleAt(ghost.trail,Math.round(t*1000));
  return pos&&{x:pos[0],facing:pos[1]<0?-1:1,variant:ghost.variant??3};
}
function resume(s){
  const a=s.attempts.at(-1);
  if(s.gate===s.level.gates.length){
    s.exit=ending(s.level.plan);s.events.push('whales');return;
  }
  layout(s);s.boosted=a.ok;s.wideSonar=a.surge;s.escort=a.streakBonus;
  if(a.ok&&s.combo%2===0)s.shield=true;
}
function tick(s,delta,dir=0){
  if(s.phase==='done')return;
  const dt=clamp(delta,0,.05);
  if(s.exit){
    s.outroMs+=Math.min(dt,s.exit)*1000;s.exit-=dt;
    if(s.exit<1e-8){s.exit=0;Run.finish(s,false)}
    return;
  }
  s.elapsedMs+=dt*1000;
  if(s.phase!=='running'){
    Run.tickQuiz(s,dt);if(s.phase==='running')resume(s);return;
  }
  const span=segment(s.level.plan);
  s.p=Math.min(1,s.p+dt/span);s.t=(s.gate+s.p)*span;s.z=(s.gate+s.p)*100;
  for(const k of ['cd','ping','ripple','spark','flash','guardFlash'])s[k]=Math.max(0,s[k]-dt*(k==='ping'?1.05:k==='spark'?2.6:1));
  if(s.cd<1e-8)s.cd=0;
  if(dir)steer(s,s.x+dir*.69*dt);
  const move=clamp(s.goal-s.x,-dt*1.32,dt*1.32);
  s.x+=move;if(Math.abs(move)>.0001)s.facing=move>0?-1:1;
  s.tilt+=(Math.abs(move)/Math.max(.00001,dt)-s.tilt)*(1-Math.exp(-dt*16));
  for(const j of s.route.jewels){
    if(j.taken||Math.abs(s.p-j.p)>.063||Math.abs(s.x-j.x)>.064)continue;
    j.taken=true;s.shells++;s.spark=1;s.events.push('shell');Stages.credit(s,'shell');
  }
  for(const j of s.route.jelly){
    if(j.touched||Math.abs(s.p-j.p)>.062||Math.abs(s.x-j.x)>.069)continue;
    j.touched=true;
    s.hitSide=Math.sign(s.x-j.x)||(s.x>.5?-1:1);
    if(s.shield||s.escort){if(!s.escort)s.shield=false;s.blocked++;s.guardFlash=.42;s.events.push('blocked')}
    else{s.hits++;s.penalty+=1800;s.flash=.34;s.events.push('hit')}
  }
  const arrived=s.p>=1-1e-8;
  if(arrived){s.p=1;s.z=(s.gate+1)*100;s.t=(s.gate+1)*span;s.goal=s.x}
  record(s,arrived);
  if(arrived)Run.enterQuiz(s);
}
function result(s){
  const n=s.attempts.filter(a=>a.reason!=='skip').length,ratio=n?s.correct/n:0,ms=Run.time(s);
  const bonus=s.early||!n?0:clamp(Math.floor((17000*n-ms)/500),0,10*n);
  const points=s.quizPoints+3*s.shells+15*s.echoes+bonus;
  const full=s.correct===s.level.gates.length,allEchoes=s.echoes===s.level.gates.length;
  const grade=s.early?'—':full&&allEchoes?'S':ratio>=.75?'A':s.correct||s.echoes?'B':'C';
  const badges=[];
  if(!s.early){if(full)badges.push('全对通关');if(allEchoes)badges.push('回声全收集');if(!s.hits)badges.push('无伤下潜')}
  return {...Stages.summary(s),dive:true,depth:Math.floor(s.z),shells:s.shells,echoes:s.echoes,blocked:s.blocked,hits:s.hits,
    n,correct:s.correct,ratio,ms,points,bonus,grade,badges,early:s.early};
}
function demo(pack,tempo=1){
  const s=start(pack,tempo);
  while(s.phase!=='done'){
    if(s.phase==='question'&&s.elapsedMs-s.askMs>=3500){
      const q=s.level.gates[s.gate].question;Run.answer(s,(q.correctIndex+Number(s.gate%4===2))%4);
    }
    if(s.phase==='running'&&!s.exit){
      const j=s.route.jewels.find(v=>v.p>=s.p);
      steer(s,j?j.x:aim(s).x);if(s.p>.69&&s.gate%4!==3)ping(s);
    }
    tick(s,.05);s.events.length=0;
  }
  const {points,ms}=result(s);return {demo:true,variant:3,points,ms,trail:s.trail};
}
return {names,zones,feature,segment,cooldown,ringStart,estimate,course,start,steer,aim,ping,tick,result,ghostAt,demo};
});

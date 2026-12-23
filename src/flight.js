/* 飞行突围。沿用《逐日飞队》的航道坐标、编队和预警，时间轴改为题目驱动。 */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./game-logic.js'));
  else root.Flight=factory(root.Run);
})(globalThis,function(Run){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const carriers=['铁甲蝠鲼','赤潮蜂后','寒星要塞'];
const {Stages}=Run;
// 航道纵深为 1。发射间隔与弹速分开，火力强化只改变发射间隔。
const shotSpeed=3.85,gunInterval=.125,wingInterval=.24;
const limit=20, slots=[[-.205,-.048],[.205,-.048],[-.372,-.079],[.372,-.079]];
// 编队进化按累计答对计数。短局将两次升级按题量收拢，错题不会回退。
function milestones(n){return [Math.min(4,Math.ceil(n/2)),Math.min(8,n)]}
function lock(s){
  const b=s.boss;
  return b&&b.hp>0&&b.z<.88&&Math.abs(s.x-b.x)<(b.open?.29:.23)?(b.open?2.15:1.8):1;
}
function start(pack,tempo=1,player=0,trait=-1){
  const level=Stages.course(pack,player,true),{stage,tier,n,retry}=level.plan;
  // 题量影响可获得的火力。前四题建立编队，之后增加的是短时强化。
  const armor=1430+310*Math.min(n,4)+200*clamp(n-4,0,4)+65*clamp(n-8,0,4);
  const bossHp=retry?1050:armor+tier*185+(stage-1)*23;
  return {...Run.round(level,tempo),flight:true,zone:pack.theme,bossHp,
    pilotTrait:trait,trait:-1,dodgeCount:0,evolution:0,milestones:milestones(n),dodges:0,aimTime:0,lockTime:0,shield:0,fan:0,freeze:0,
    arcs:[],volley:0,trail:[[0,0,0]],nextSample:100,
    t:0,x:0,goal:0,tilt:0,wave:0,waveAt:0,fire:0,wfire:0,muzzle:0,energy:24,wing:0,twin:false,
    over:0,safe:1,flash:0,pulseFlash:0,kills:0,peak:0,hazards:[],foes:[],shots:[],bursts:[],impacts:[],
    dangerAt:2.05,boss:null,defeated:false,remaining:limit,exit:0};
}
// 只用战场推进时间回放，答题、反馈和暂停都不移动影子，也不把罚时变成瞬移。
function record(s,force=false){
  const ms=Math.round(s.t*1000);
  if(!force&&ms<s.nextSample)return;
  if(ms===s.trail.at(-1)[0])s.trail.pop();
  s.trail.push([ms,+s.x.toFixed(3),+s.tilt.toFixed(2)]);
  s.nextSample=ms+100;
}
function ghostAt(ghost,t){
  const p=Run.sampleAt(ghost.trail,Math.round(t*1000));
  return p&&{x:p[0],tilt:p[1],variant:ghost.variant,demo:ghost.demo};
}
function steer(s,x){if(s.phase==='running'&&!s.exit)s.goal=clamp(x,-.9,.9)}
function charge(s,n){
  if(s.energy>=100)return;
  s.energy=Math.min(100,s.energy+n);
  if(s.energy===100)s.events.push('ready');
}
// 0 楔形，1 斜列，2 重装，3 俯冲。先让学生熟悉单一信号，再引入组合。
const squadrons=[
  [[0,0,1],[0,1,0,1],[0,2,1,0,1]],
  [[1,0,1],[0,1,0,1],[1,3,0,2,1,0]],
  [[0,1,0],[0,1,3,0],[3,1,0,3,2,1]],
  [[0,1,1],[1,2,0,1],[2,1,0,2,3]],
  [[1,0,1],[1,3,0,2,1],[3,2,0,1,2,3]],
  [[0,1,1],[0,3,1,2],[3,1,2,3,2]],
  [[1,0,1],[2,1,3,2,0],[2,3,2,1,2,0]],
  [[1,0,1],[2,3,1,3,2],[3,2,1,2,3,2]]
];
function spawn(s){
  const {tier,seed,stage}=s.level.plan,section=s.section;
  const cycle=squadrons[stage-1][section],pattern=cycle[(s.wave+seed)%cycle.length];
  const n=section===0?5:pattern===1?6:5;
  const mirror=(s.wave+seed)%2?-1:1;
  for(let i=0;i<n;i++){
    const f=i/(n-1)-.5,tank=section>0&&pattern===2&&(i===2||section===2&&tier===2&&i===0);
    const fast=section>0&&pattern===3||section===2&&stage>=5&&(i===0||i===n-1)&&!tank;
    const x=f*1.58*mirror,max=tank?58+9*tier:fast?13:16+2*tier;
    const speed=((fast?.315:tank?.185:.228)+.008*tier+.008*section)*1.48;
    // 侧翼中继机带有一次性装甲，优先击破能补充能量。
    const relay=stage>=4&&section>0&&s.wave%3===1&&i===1;
    s.foes.push({relay,armor:relay?12:0,x,home:x,z:1.03+[Math.abs(f)*.45,.5*f+.25,.16*(i%2),.25-f*.5][pattern],
      kind:tank?'tank':fast?'dart':'fly',hp:max,max,seed:s.wave*1.7+i*.83,flash:0,speed});
  }
  s.wave++;
  // 前一队还在靠近时侧翼跟进，重装编队后多留一点调整时间。
  s.waveAt=s.t+1.93-.13*section-.061*(stage-1)+(pattern===2?.16:pattern===3?-.08:0);
}
function warn(s){
  const b=s.boss,{tier,seed,stage}=s.level.plan;
  const kinds=s.section===0?1:s.section===1?Math.min(3,stage):Math.min(4,stage+1);
  // 蝠鲼夹击、蜂后追踪、要塞封锁。最后一段在高难度交替开放左右通道。
  const attack=b?b.attacks++:0;
  const pattern=b?[[1,0,2,3],[0,3,0,1],[2,1,3,2]][s.zone][attack%4]:(s.wave+seed)%kinds;
  const t=b?(b.final?1.05:b.open?1.15:1.35):1.53-.07*s.section-.055*tier;
  function add(x,r){s.hazards.push({x,r,t,life:t})}
  if(b?.final&&stage>=6){add(attack%2?-.36:.36,.67)}
  else if(pattern===1){add(-.72,.38);add(.72,.38)}
  else if(pattern===2)add(0,b?.5:.41);
  else if(pattern===3)add(s.x<0?-.47:.47,b?.58:.5);
  else add(clamp(s.x,-.66,.66),b?.39:.31);
  s.dangerAt=s.t+(b?(b.final?1.85:b.open?2.15:2.8):3.8-.29*s.section-.057*(stage-1));s.events.push('warn');
}
function damage(s,x){
  if(s.safe>0)return;
  if(s.shield){s.shield=0;s.safe=1.05;s.events.push('guard');return}
  s.hitSide=Math.sign(s.x-x)||(s.x>0?-1:1);
  s.hits++;s.penalty+=1800;s.safe=1.05;s.flash=.32;s.events.push('hit');
}
function burst(s,e,big=false){s.bursts.push({x:e.x,z:e.z,age:0,big})}
function endBattle(s,won){
  if(won)Stages.credit(s,'boss');
  record(s,true);s.defeated=won;s.exit=1.25;s.foes=[];s.hazards=[];s.shots=[];
  s.events.push(won?'victory':'escape');
}
function hit(s,e,d){
  if(!e||e.hp<=0)return;
  if(e.armor>0){const loss=Math.min(e.armor,d);e.armor-=loss;d-=loss}
  e.hp=Math.max(0,e.hp-d);e.flash=.075;
  if(e===s.boss&&!e.final&&e.hp>0&&e.hp<=e.max*.3){e.final=true;s.events.push('finalWave')}
  if(e===s.boss&&!e.open&&e.hp>0&&e.hp<=e.max*.5){
    e.open=true;s.events.push('openCore');s.dangerAt=Math.min(s.dangerAt,s.t+1.4);
  }
  if(e.hp>0)return;
  burst(s,e,e===s.boss);
  if(e===s.boss){endBattle(s,true);return}
  s.kills++;charge(s,(s.trait===2?3.6:2.4)+(e.relay?10:0));s.events.push('blast');if(e.relay)s.events.push('relay');
}
function pulse(s,free=false){
  if(s.phase!=='running'||s.exit||(!free&&s.energy<100))return false;
  if(!free)s.energy=0;
  if(s.hazards.some(h=>!h.done))Stages.credit(s,'dodge');
  s.pulseFlash=.65;s.safe=Math.max(s.safe,1.5);s.over=Math.max(s.over,2.5);s.hazards=[];
  if(s.trait===1)s.shield=1;
  if(s.trait===2)charge(s,12);
  if(s.trait===4)s.freeze=3;
  if(s.trait===5)s.fan=2.5;
  for(const e of s.foes)hit(s,e,e.hp+(e.armor||0));
  s.foes=[];s.events.push(free?'comboPulse':'pulse');
  if(s.trait===3&&s.boss)arc(s,{x:s.x,z:0},s.boss);
  hit(s,s.boss,s.trait===0&&lock(s)>1?390:s.trait===3?325:260);return true;
}
function reward(s){
  const a=s.attempts.at(-1);s.safe=Math.max(s.safe,1);
  if(!a.ok)return;
  s.trait=s.pilotTrait;
  s.peak=Math.max(s.peak,s.combo);
  if(s.wing<slots.length)s.wing++;else s.over=Math.max(s.over,3);
  const phase=s.milestones.filter(k=>s.correct>=k).length;
  if(phase>s.evolution){s.evolution=phase;s.events.push('evolve')}
  if(s.gate===s.level.gates.length&&s.correct>4)s.reserveBoost=true;
  if(s.combo>=2)s.twin=true;
  if(a.streakBonus){s.safe=4;s.over=4}
  if(a.surge){
    // 最后一题刚好蓄满时，等母舰进入射程再发出奖励脉冲。
    if(s.gate===s.level.gates.length)s.arrivalPulse=true;
    else pulse(s,true);
  }
}
function aim(s,q){
  let nearest=null,best=Infinity;
  for(const e of s.foes){
    if(e.hp<=0||e.z<q.z-.03||e.z>1.04)continue;
    const dx=Math.abs(e.x-q.x),cost=dx*.6+e.z;
    if(dx<.15+e.z*.41&&cost<best){best=cost;nearest=e}
  }
  return nearest||(s.boss?.z<.88&&q.z<=s.boss.z+.03&&Math.abs(q.x-s.boss.x)<.69?s.boss:null);
}
function arc(s,from,to){s.arcs.push({x:from.x,z:from.z,X:to.x,Z:to.z,life:.17})}
function special(s,e,q){
  if(q.wing||s.trait<0)return;
  if(s.trait===4&&e!==s.boss)e.frost=1.2;
  if((s.trait!==0&&s.trait!==3)||e===s.boss)return;
  const chain=s.trait===3;
  let next=null,cost=Infinity;
  for(const other of s.foes){
    if(other===e||other.hp<=0||other.z>1.08)continue;
    const dx=Math.abs(other.x-e.x),dz=other.z-e.z,d=Math.hypot(dx,dz);
    if((chain?d<.52:dz>0&&dx<.18)&&d<cost){next=other;cost=d}
  }
  if(next){arc(s,e,next);hit(s,next,chain?5:8)}
}
function fire(s,dt){
  function add(x,z,wing){s.shots.push({x,z,dx:0,wing,tail:[],hot:s.over>0})}
  s.muzzle=Math.max(0,s.muzzle-dt/.075);
  if((s.fire-=dt)<=0){
    s.events.push('shot');s.fire+=gunInterval/(s.over?1.55:1);s.muzzle=1;
    if(s.fan>0&&++s.volley%2===0){
      for(const side of [-1,1]){add(s.x+side*.09,.02,true);const q=s.shots.at(-1);q.dx=side*.75;q.flare=true}
    }
    if(s.twin){add(s.x-.055,.035,false);add(s.x+.055,.035,false)}else add(s.x,.035,false);
  }
  if((s.wfire-=dt)<=0){
    s.wfire+=wingInterval/(s.over?1.55:1)/(s.evolution?1.18:1);
    for(let i=0;i<s.wing;i++)add(s.x+slots[i][0],slots[i][1],true);
  }
  for(const q of s.shots){
    if((!q.flare||q.z>.15)&&(!q.target||q.target.hp<=0||q.target.z<q.z-.04))q.target=aim(s,q);
    const e=q.target,step=dt*shotSpeed;
    if(e)q.dx=clamp((e.x-q.x)/Math.max(.001,e.z-q.z),-1.42,1.42);
    // 按真实弹道补齐长帧的尾迹。判定使用掠过目标平面的交点，避免高速炮弹穿透。
    const end=q.z+step;
    for(let z=q.tail.length?q.tail[0].z+.034:q.z;z<end;z+=.034){
      q.tail.unshift({x:q.x+(z-q.z)*q.dx,z});
    }
    while(q.tail.length&&end-q.tail.at(-1).z>.24)q.tail.pop();
    const crossX=q.x+q.dx*clamp(e?e.z-q.z:step,0,step);
    q.x+=q.dx*step;q.z=end;
    if(!e||end<e.z-.025||Math.abs(crossX-e.x)>(e===s.boss?.32:.12))continue;
    q.dead=true;
    const weak=e===s.boss&&lock(s)>1;
    s.impacts.push({x:(crossX+e.x)*.5,z:e.z,age:0,weak,wing:q.wing});
    if(!q.wing)s.events.push('strike');
    special(s,e,q);
    const power=(q.wing?5:10)+(s.evolution===2?1:0);
    hit(s,e,power*(weak?lock(s):1)*(weak&&s.trait===0&&!q.wing?1.12:1));
    if(s.exit)return;
  }
  s.shots=s.shots.filter(q=>!q.dead&&q.z<1.12);
}
function tick(s,delta,dir=0){
  if(s.phase==='done')return;
  const dt=clamp(delta,0,.05);
  if(s.phase!=='running'){
    s.elapsedMs+=dt*1000;Run.tickQuiz(s,dt);
    if(s.phase==='running')reward(s);
    return;
  }
  s.impacts=s.impacts.filter(e=>(e.age+=dt)<.16);
  s.bursts=s.bursts.filter(e=>(e.age+=dt)<(e.big?1.2:.42));
  if(s.exit){s.outroMs=(s.outroMs||0)+dt*1000;s.exit-=dt;if(s.exit<=0)Run.finish(s,false);return}
  s.elapsedMs+=dt*1000;s.t+=dt;
  s.arcs=s.arcs.filter(a=>(a.life-=dt)>0);
  for(const k of ['safe','flash','over','pulseFlash','fan','freeze']){
    if(k==='over'&&s.reserveBoost)continue;
    s[k]=Math.max(0,s[k]-dt);
  }
  if(dir)steer(s,s.goal+dir*dt*3.4);
  const previousX=s.x,move=clamp((s.goal-s.x)*(1-Math.exp(-dt*29)),-6.2*dt,6.2*dt);
  s.x+=move;s.tilt+=(move/Math.max(.00001,dt*6.2)-s.tilt)*(1-Math.exp(-dt*15));
  charge(s,dt*2.15);
  const next=s.level.gates[s.gate];
  if(next&&s.t+1e-7>=next.z){s.goal=s.x;s.tilt=0;record(s,true);Run.enterQuiz(s);return}
  record(s);
  if(next&&s.t>=s.waveAt&&next.z-s.t>.62)spawn(s);
  const bossTime=s.t-s.level.finishZ-1.18;
  if(!s.boss&&bossTime>=0){
    const max=s.bossHp;
    s.boss={x:0,z:1.12,kind:'boss',open:false,hp:max,max,flash:0,attacks:0,name:carriers[s.zone]};
    s.shots=[];s.foes=[];s.hazards=[];s.dangerAt=s.t+1.85;s.events.push('boss');
  }
  const b=s.boss;
  if(b){
    b.z=Math.max(.57,b.z-dt*.52);
    if(b.z<.88)s.reserveBoost=false;
    if(s.arrivalPulse&&b.z<=.85){s.arrivalPulse=false;pulse(s,true)}
    b.angle=(b.angle||0)+dt*(s.freeze>0?.58:1)*(1.02+s.zone*.055+s.level.plan.tier*.1+(b.open?.36:0));
    b.x=Math.sin(b.angle)*.52;
    if(b.z<.88){s.aimTime+=dt;if(lock(s)>1)s.lockTime+=dt}
    b.flash=Math.max(0,b.flash-dt);s.remaining=Math.max(0,limit-Math.max(0,bossTime-1.06));
    if(!s.remaining){endBattle(s,false);return}
  }
  // 预警在答题前留出完整的躲避窗口。两侧同时预警只判定一次。
  if(s.t>=s.dangerAt&&(b||next&&next.z-s.t>1.8))warn(s);
  let strike=false,contact=null,closeCall=false,evaded=false;
  for(const h of s.hazards){
    if(h.t>0&&Math.abs(previousX-h.x)<=h.r&&Math.abs(s.x-h.x)>h.r){
      h.evaded=true;if(h.t<=.32)h.escaped=true;
    }
    h.t-=dt;
    if(!h.done&&h.t<=0){h.done=true;strike=true;if(h.escaped)closeCall=true;if(h.evaded)evaded=true;if(Math.abs(s.x-h.x)<=h.r)contact=h}
  }
  if(strike){
    if(contact)damage(s,contact.x);
    else{
      charge(s,8);Stages.credit(s,'dodge');
      if(evaded){
        s.dodgeCount++;
        if(s.trait===1&&s.dodgeCount%2===0){s.shield=1;s.events.push('shieldUp')}
        if(s.trait===2)charge(s,6);
      }
      if(closeCall){
        s.dodges++;charge(s,12);s.over=Math.max(s.over,1.2);
        if(s.trait===5)s.fan=2.5;
        s.events.push('clutch');
      }
    }
  }
  s.hazards=s.hazards.filter(h=>h.t>-.24);
  for(const e of s.foes){
    const dx=previousX-e.x;
    e.frost=Math.max(0,(e.frost||0)-dt);
    e.z-=e.speed*dt*(s.freeze>0||e.frost>0?.6:1);e.flash=Math.max(0,e.flash-dt);
    e.x=e.home+Math.sin(e.seed+s.t*2.65)*(e.kind==='dart'?.16:.078);
    const gap=s.x-e.x;
    if(Math.abs(e.z)<.04&&(Math.abs(gap)<(e.kind==='tank'?.19:.12)||dx*gap<0)){
      damage(s,e.x);e.hp=0;burst(s,e);
    }
  }
  fire(s,dt);s.foes=s.foes.filter(e=>e.z>-.14&&e.hp>0);
}
// 选机预览也使用实战的发射节奏，仅在面板内推进，不生成敌人或成绩。
function preview(s,dt,action){
  s.preview=true;s.t+=dt;s.x=.12*Math.sin(s.t*1.45);s.tilt=.28*Math.cos(s.t*1.45);
  s.safe=0;s.twin=action>0;s.over=action===2?1:0;s.wing=action?4:0;
  fire(s,dt);s.events.length=0;
}
function result(s){
  const n=s.attempts.filter(a=>a.reason!=='skip').length,ratio=n?s.correct/n:0,ms=Run.time(s);
  const bossPoints=s.defeated?250:0,combat=s.kills*5+bossPoints;
  const bonus=s.early||!n?0:Math.max(0,Math.floor(((s.level.finishZ+25+9*n)*1000-ms)/200));
  const grade=s.early?'—':s.defeated&&s.correct===s.level.gates.length?'S':s.defeated&&ratio>=.5?'A':s.correct||s.defeated?'B':'C';
  const badges=[],accuracy=s.aimTime?Math.round(100*s.lockTime/s.aimTime):0;
  if(!s.early){
    if(s.defeated)badges.push('击破母舰');if(s.correct===s.level.gates.length)badges.push('全对通关');
    if(!s.hits)badges.push('无伤飞行');if(s.peak>=3)badges.push('连击王牌');
    if(accuracy>=65&&s.defeated)badges.push('追星射手');
    if(s.dodges>=2)badges.push('掠光飞行员');
    if(s.evolution===2)badges.push('双翼共鸣');
  }
  return {...Stages.summary(s),flight:true,n,correct:s.correct,ratio,ms,points:s.quizPoints+combat+bonus,combat,bonus,grade,badges,
    trait:s.pilotTrait,evolution:s.evolution,dodges:s.dodges,dodgeCount:s.dodgeCount,accuracy,defeated:s.defeated,kills:s.kills,hits:s.hits,wing:s.wing,early:s.early};
}
// 首次挑战的参照分数和航迹来自同一场模拟。只把回放数据交给画面，不创建第二个战场。
function demo(pack,tempo=1,trait=-1){
  const d=start(pack,tempo,0,trait);
  while(d.phase!=='done'){
    if(d.phase==='question'&&d.elapsedMs-d.askMs>=5000){
      const q=d.level.gates[d.gate].question;
      Run.answer(d,(q.correctIndex+(d.gate%4===2?1:0))%4);
    }
    if(d.phase==='running')steer(d,d.boss?d.boss.x:.62*Math.sin(d.t*1.08));
    tick(d,.05);d.events.length=0;
  }
  const {points,ms}=result(d);
  return {demo:true,variant:trait>=0?trait:3,trail:d.trail,points,ms};
}
return {start,steer,tick,result,pulse,slots,preview,ghostAt,demo,lock,milestones};
});

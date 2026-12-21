/* 知途突围 · 只处理关卡数据和比赛状态，所有时间都由调用方推进。 */
(function(root, factory){
  const node=typeof module==='object'&&module.exports;
  const api=factory(node?require('./courses.js'):root.Courses,node?require('./stages.js'):root.Stages);
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.Run=api;
})(globalThis,function(courses,Stages){
  'use strict';
  const QUICK_SECONDS=3;
  const lanes=[-2.7,0,2.7], tempos=[.72,1,1.4];
  const first=[
    ['晴海栈桥','数学','入门',[
      ['36 + 27 的结果是？','53|63|73|69',1,'先算 36 + 20 = 56，再加上 7。'],
      ['一盒彩笔有 8 支，6 盒一共有多少支？','14 支|42 支|46 支|48 支',3,'每盒 8 支，8 × 6 = 48。'],
      ['一根绳子长 1 米，剪去 35 厘米，还剩多少厘米？','65|75|55|85',0,'1 米是 100 厘米，100 − 35 = 65。'],
      ['正方形的边长是 9 厘米，它的周长是多少？','18 厘米|27 厘米|36 厘米|81 厘米',2,'正方形四条边一样长，9 × 4 = 36。']]],
    ['暮光群岛','语文','进阶',[
      ['“两岸猿声啼不住”的下一句是？','孤帆远影碧空尽|轻舟已过万重山|一片孤城万仞山|唯见长江天际流',1,'出自李白《早发白帝城》。'],
      ['“春风又绿江南岸”中的“绿”是什么意思？','使……变绿|绿色的河水|碧绿的树|绿叶',0,'“绿”写出了春风吹来，江南大地变绿的过程。'],
      ['下面哪个成语比喻做事多此一举？','井底之蛙|守株待兔|刻舟求剑|画蛇添足',3,'给蛇添上脚，多做的事反而坏了原本的效果。'],
      ['“接天莲叶无穷碧，映日荷花别样红”描写哪个季节？','春季|秋季|夏季|冬季',2,'诗的开头是“毕竟西湖六月中”，荷花盛开在夏天。']]],
    ['星夜灯塔','科学','挑战',[
      ['在地球上看到的月光，主要来自哪里？','月球发光|地球反光|太阳光的反射|星星发光',2,'月球表面反射太阳光，我们就看到了月亮。'],
      ['哪种变化会把水蒸气变成小水滴？','蒸发|凝结|熔化|凝固',1,'水蒸气遇冷凝结成小水滴，雾就是例子。'],
      ['地球上昼夜交替主要是由什么造成的？','地球自转|地球公转|月球公转|太阳自转',0,'地球不停自转，朝向太阳的一侧是白天。'],
      ['把正在响的闹钟放入玻璃罩，逐渐抽走空气，会怎样？','声音变响|声音不变|音调变高|声音变弱',3,'声音的传播需要介质，空气越来越少，传出的声音就会减弱。']]]
  ].map(([title,subject,difficulty,items],theme)=>({id:'air'+theme,title,subject,difficulty,theme,builtin:true,questions:items.map(([prompt,opts,correctIndex,explanation],i)=>({id:theme+'-'+i,prompt,options:opts.split('|'),correctIndex,explanation}))}));
  const packs=Stages.organize(first.concat(courses));
  // 每组八排各出现一次。只按关卡与排号轮换，重开、双人和影子使用相同布置。
  const obstaclesByType=['crab','grid','crate','drone','cones','mine','barrier','wheel'];
  function obstacleType(row,seed){
    const round=Math.floor(row/8),stride=[1,5,3,7][(seed+round)%4];
    // 每轮起点只偏移偶数格，上一轮末项与下一轮首项必定不同。
    return obstaclesByType[(seed*3+round*2+row*stride)%8];
  }
  // 赛道由连续的安全路线生成。相邻两个碎片串至多相差一条道，门后至少留 24 米。
  function makeLevel(pack,player=0){
    const level=Stages.course(pack,player),{plan,sections}=level,obstacles=[],chips=[];
    const {tier,stage,seed,retry}=plan;
    // 每次从中道出发时选择一侧。拐弯及双道封锁按关号和路段分别累计，
    // 避免某个题库种子把入门关排得比后续关更密。左右方向不影响难度。
    const turns=[[1,-1,1,-1],[1,-1,-1,1],[1,1,-1,-1],[1,-1,1,1,-1],
      [1,-1,1,-1,-1,1],[-1,1,1,-1,1,-1],[-1,-1,1,-1,1,1],[1,-1,-1,1,-1,1,1,-1]][stage-1];
    const mirror=(seed+Math.floor(seed/8))%2?-1:1;
    let free=1,previousWide=false,previousZ=0,branch=Math.floor(seed/8),turnBudget=0,wideBudget=0;
    function segment(start,end,index,section,last){
      const len=end-start,approach=start?24:22,buffer=last?14:17;
      const spacing=retry?25:26-section*2-tier*1.5;
      const rows=Math.max(1,1+Math.floor((len-approach-buffer)/spacing));
      const step=(len-approach-buffer)/Math.max(1,rows-1);
      for(let j=0;j<rows;j++){
        const k=obstacles.length,z=start+approach+Math.round(step*j);
        const was=free;
        if(k>1)turnBudget+=.29+.064*stage+.088*section;
        if(k===1||turnBudget>=1){
          if(k>1)turnBudget--;
          free=was===1?1+mirror*turns[branch++%turns.length]:1;
        }
        const other=[0,1,2].filter(l=>l!==free);
        if(k>1&&!retry)wideBudget+=.035*(stage-1)+.104*section;
        const wide=wideBudget>=1&&!previousWide;
        if(wide)wideBudget--;
        const lane=k===0?2:was!==free&&(was===1||(k+seed)%3!==0)?was:other[(k+seed+j)%2];
        obstacles.push({z,type:obstacleType(k,seed),lanes:wide?other:[lane],lane,free,section});
        const count=section===0||wide||k%3===1?3:2;
        for(let m=count-1;m>=0;m--){
          const pos=z-m*4;
          if(pos>previousZ+4)chips.push({z:pos,lane:free,section});
        }
        previousWide=wide;previousZ=z;
      }
    }
    let start=0;
    level.gates.forEach((gate,i)=>{segment(start,gate.z,i,gate.section,false);start=gate.z});
    segment(start,level.finishZ,level.gates.length,sections.length-1,true);
    if(sections[0].kind==='chips'){
      const first=chips.filter(c=>c.section===0);
      sections[0].target=Math.max(first.filter(c=>c.lane===1).length+1,Math.ceil(first.length*(.59+.09*tier)));
      const last=sections.at(-1);
      last.target=Math.min(last.target,obstacles.filter(o=>o.section===sections.length-1).length);
    }
    return {...level,obstacles,chips};
  }
  function round(level,tempo=1){
    return {...Stages.initialize(level),level,tempo,phase:'running',elapsedMs:0,penalty:0,energy:0,hits:0,correct:0,combo:0,
      quizPoints:0,gate:0,attempts:[],events:[],early:false};
  }
  function start(level,tempo=1,pace=1.25){
    return {...round(level,tempo),pace,z:0,playerX:0,laneTarget:1,fromX:0,turn:.15,lean:0,step:0,
      chips:0,invulnerable:0,boost:0,rush:0,pulse:0,quick:0,pickup:0,stun:0,
      ob:0,coin:0,taken:new Set(),trail:[[0,0,0]],nextSample:120};
  }
  function move(s,dir){
    if(s.phase!=='running')return;
    let target=Math.max(0,Math.min(2,s.laneTarget+dir));
    if(target===s.laneTarget)return;
    s.laneTarget=target;s.fromX=s.playerX;s.turn=0;s.lean=.38*dir;s.events.push('turn');
  }
  function sprint(s,seconds,quick){
    // 快答强化起步气流，保持三档连对时间和相同的冲刺倍率。
    s.boost+=seconds;s.pulse=1;
    if(quick)s.quick=s.boost;
  }
  function boost(s){if(s.phase==='running'&&s.energy>=20){s.energy-=20;sprint(s,2,false);s.events.push('boost');return true}return false}
  function time(s){return Math.max(0,Math.round(s.elapsedMs)+s.penalty)}
  function enterQuiz(s){s.phase='question';s.quizLimit=s.level.plan.seconds;s.left=s.quizLimit||Infinity;s.askMs=s.elapsedMs;s.removed=[];s.events.push('gate')}
  function answer(s,index,reason='answer'){
    if(s.phase!=='question')return;
    const q=s.level.gates[s.gate].question;
    if(reason==='answer' && (s.removed.includes(index)||![0,1,2,3].includes(index)))return;
    const ok=reason==='answer'&&index===q.correctIndex;
    const spent=s.quizLimit?s.quizLimit-s.left:(s.elapsedMs-s.askMs)/1000;
    const quick=ok&&spent<=QUICK_SECONDS+1e-7;
    let points=0,seconds=0;
    if(ok){
      points=Math.round((100+Math.min(s.combo,2)*25)*(s.quizLimit?.6+.4*s.left/s.quizLimit:1));
      s.combo++;s.correct++;s.penalty-=1000;s.quizPoints+=points;
      if(!s.flight){seconds=[2.6,3.1,3.6][Math.min(2,s.combo-1)];sprint(s,seconds,quick)}
    }else if(reason!=='skip'){s.penalty+=2000;s.combo=0}
    Stages.answerCredit(s,ok);
    s.attempts.push({question:q,index,ok,quick,seconds,points,reason,spent,removed:s.removed.slice()});
    s.phase='feedback';s.hold=reason==='skip'?0:(ok?1.45:1.75)*tempos[s.tempo];
    s.events.push(reason==='skip'?'skip':ok?'right':'wrong');
  }
  function exclude(s,i){
    if(s.phase!=='question'||s.removed.length>=2||s.removed.includes(i)||![0,1,2,3].includes(i))return;
    if(s.level.gates[s.gate].question.correctIndex===i){answer(s,i,'exclude');return}
    s.removed.push(i);s.penalty+=1000;s.events.push('exclude');
  }
  function recordRun(s){
    const ms=Math.round(s.elapsedMs),sample=[ms,+s.z.toFixed(2),+s.playerX.toFixed(2)];
    if(s.trail.at(-1)?.[0]===ms)s.trail.pop();
    s.trail.push(sample);s.nextSample=s.elapsedMs+120;
  }
  function finish(s,early=true){
    if(s.phase==='done')return;
    s.phase='done';s.early=early;s.events.push('finish');
    if(!s.flight&&s.trail)recordRun(s);
  }
  function tickQuiz(s,dt){
    if(s.phase==='feedback'){
      s.hold-=dt;
      if(s.hold<=0){s.phase='running';s.gate++;Stages.advance(s);s.events.push('resume')}
    }else if(s.phase==='question'){
      s.left=Math.max(0,s.left-dt);if(s.left<1e-7)answer(s,-1,'timeout');
    }
  }
  function tick(s,delta){
    if(s.phase==='done')return;
    const dt=Math.max(0,Math.min(.05,delta));
    s.elapsedMs+=dt*1000;
    // 停留在知识门时只存到达和离开的两个端点，整段等待都能精确回放。
    if(s.phase!=='running'){
      tickQuiz(s,dt);
      if(s.phase==='running')recordRun(s);
      return;
    }
    const l=s.level;
    s.turn=Math.min(.15,s.turn+dt);let t=s.turn/.15;
    s.playerX=s.fromX+(lanes[s.laneTarget]-s.fromX)*t*t*(3-2*t);
    s.lean=t<1?Math.sign(lanes[s.laneTarget]-s.fromX)*(.38+.62*Math.sin(Math.PI*t)):s.lean*Math.exp(-dt*12);
    s.invulnerable=Math.max(0,s.invulnerable-dt);s.stun=Math.max(0,s.stun-dt);
    const fastTime=Math.min(s.boost,dt);
    s.boost=Math.max(0,s.boost-dt);if(s.boost<1e-7)s.boost=0;
    s.rush+=((s.boost>0?1:0)-s.rush)*(1-Math.exp(-dt*(s.boost?18:10)));
    s.quick=Math.min(s.boost,Math.max(0,s.quick-dt));s.pulse=Math.max(0,s.pulse-dt*1.85);s.pickup=Math.max(0,s.pickup-dt*3.5);
    s.step+=dt*(10.3+3.45*s.rush)*Math.sqrt(s.pace)*(1-.4*s.stun/.43);
    const ahead=l.gates[s.gate]?.z??l.finishZ;
    s.z=Math.min(ahead,s.z+s.pace*(9.2*dt+3.9*fastTime));
    while(s.coin<l.chips.length&&l.chips[s.coin].z<=s.z){
      const i=s.coin++;if(l.chips[i].lane===s.laneTarget){s.taken.add(i);Stages.credit(s,'chips');s.pickup=1;s.chips++;s.energy=Math.min(60,s.energy+1);s.events.push('coin')}
    }
    while(s.ob<l.obstacles.length&&l.obstacles[s.ob].z<=s.z){
      const o=l.obstacles[s.ob++];
      const blocked=o.lanes.includes(s.laneTarget);
      s.streak=blocked?0:s.streak+1;Stages.credit(s,'clean',s.streak);
      if(!s.invulnerable&&blocked){s.penalty+=1800;s.hits++;s.invulnerable=1.05;s.stun=.43;s.events.push('hit')}
    }
    if(s.z>=ahead){if(s.gate<l.gates.length)enterQuiz(s);else finish(s,false)}
    if(s.phase==='question'||s.phase!=='done'&&s.elapsedMs>=s.nextSample)recordRun(s);
  }
  const sLimitMs=n=>55000+(n-2)*17000;
  function result(s){
    const n=s.attempts.filter(a=>a.reason!=='skip').length;
    const ratio=n?s.correct/n:0,ms=time(s),extra=Math.max(0,n-2);
    const target=n<3||s.level.plan.retry?Math.round(1000*(s.level.finishZ/(9.2*s.pace)+9*n)):60000+extra*18000;
    const bonus=s.early||!n?0:Math.max(0,Math.floor((target-ms)/100));
    const points=s.quizPoints+10*s.chips+bonus;
    const grade=s.early?'—':ratio===1&&n===s.level.gates.length&&ms<=sLimitMs(n)?'S':ratio>=.5&&ms<=75000+(n-2)*17000?'A':s.correct>=1||s.chips>=10?'B':'C';
    const badges=[];
    if(!s.early){if(ratio===1&&n===s.level.gates.length)badges.push('全对通关');if(!s.hits)badges.push('零碰撞');if(s.chips>=s.level.chips.length*.8)badges.push('碎片达人')}
    return {...Stages.summary(s),n,correct:s.correct,ms,grade,points,ratio,bonus,badges,hits:s.hits,chips:s.chips,early:s.early};
  }
  // 两种玩法都记录时间和两个连续量。跑酷对应里程、横坐标，飞行对应横坐标、倾角。
  function sampleAt(trail,t){
    if(!trail?.length||t>trail.at(-1)[0])return null;
    let a=0,b=trail.length-1;while(b-a>1){const m=(a+b)>>1;if(trail[m][0]<=t)a=m;else b=m}
    const start=trail[a],end=trail[b],q=(t-start[0])/Math.max(1,end[0]-start[0]);
    return [start[1]+(end[1]-start[1])*q,start[2]+(end[2]-start[2])*q];
  }
  function ghostAt(trail,t){
    const p=sampleAt(trail,t);return p&&{z:p[0],x:p[1]};
  }
  return {QUICK_SECONDS,sLimitMs,Stages,packs,lanes,makeLevel,round,start,move,boost,enterQuiz,tickQuiz,answer,exclude,tick,result,time,finish,sampleAt,ghostAt};
});

'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Run=require('../src/game-logic.js'),Flight=require('../src/flight.js');
const {Stages,packs}=Run,{simulate}=require('../tools/measure-levels.cjs');
const ids=questions=>questions.map(q=>q.id);
function state(air,options={},base=packs[0]){
  const pack=Stages.prepare(base,options);
  return air?Flight.start(pack):Run.start(Run.makeLevel(pack));
}
function advance(s,n=1){for(let i=0;i<n;i++)(s.flight?Flight:Run).tick(s,.05)}
function until(s,target){for(let i=0;i<2000&&s.phase!==target;i++)advance(s);assert.equal(s.phase,target)}

test('学科内关号、题目顺序、答案位置和章末目标固定',()=>{
  for(const subject of Stages.subjects){
    const chapter=packs.filter(p=>p.subject===subject);
    assert.deepEqual(chapter.map(p=>p.stage),[1,2,3,4,5,6,7,8]);
    assert.deepEqual(chapter.map(p=>p.difficulty),['入门','入门','入门','进阶','进阶','进阶','挑战','挑战']);
    for(const pack of chapter){
      assert.equal(pack.questions.length,16);
      for(let i=0;i<16;i+=4)assert.deepEqual(pack.questions.slice(i,i+4).map(q=>q.correctIndex).sort(),[0,1,2,3]);
      assert.equal(Stages.count(pack),8);
      const run=Run.makeLevel(pack),air=Flight.start(pack).level;
      assert.deepEqual(run.sections.map(s=>s.end),[2,5,8]);
      assert.deepEqual(run.sections.map(s=>s.end),air.sections.map(s=>s.end));
      assert.deepEqual(run.sections.map(s=>s.kind),['chips',[3,6,8].includes(pack.stage)?'chain':'correct','clean']);
      assert.deepEqual(air.sections.map(s=>s.kind),['dodge',run.sections[1].kind,'boss']);
    }
  }
});

test('双人题单尽量互斥，重开维持原局，轮换后用到余题，不改变原题库',()=>{
  for(const pack of packs){
    const original=ids(pack.questions);
    for(const goal of [1,3,4,6,7,8,10,12,15,16,20,0]){
      const p=Stages.prepare(pack,{goal,offset:5,seconds:20}),{plan}=p,n=goal?Math.min(goal,16):16;
      assert.equal(plan.n,n);assert.equal(plan.seconds,20);
      assert.equal(Stages.prepare(p,{goal:1,offset:3}),p);
      assert.equal(new Set(ids(p.questions)).size,n);assert.equal(new Set(ids(p.otherQuestions)).size,n);
      assert.equal(p.questions.filter(q=>p.otherQuestions.includes(q)).length,Math.max(0,2*n-16));
      assert.ok(p.questions.every((q,i)=>q!==p.otherQuestions[i]));
      const rotated=Stages.prepare(pack,{goal,offset:Stages.nextOffset(plan)});
      assert.equal(p.questions.filter(q=>rotated.questions.includes(q)).length,Math.max(0,2*n-16));
      for(const i of [0,1]){
        const a=Run.makeLevel(p,i),b=Flight.start(p,1,i).level;
        assert.deepEqual(ids(a.questions),ids(b.questions));
        assert.deepEqual(ids(a.questions),ids(i?p.otherQuestions:p.questions));
      }
    }
    assert.deepEqual(ids(pack.questions),original);
  }
});

test('自建题库按容量缩短，错题全收，只有一两道题时合并阶段',()=>{
  for(const count of [1,2,3,5,8,17,89]){
    const pack={id:'test',theme:2,questions:packs.flatMap(p=>p.questions).slice(0,count)};
    for(const air of [false,true]){
      const regular=state(air,{goal:12},pack),all=state(air,{goal:0},pack),retry=state(air,{goal:4,seconds:30,offset:1},{...pack,retry:true});
      assert.equal(regular.level.gates.length,Math.min(count,12));assert.equal(all.level.gates.length,count);
      assert.equal(all.missions.length,count>=3?3:1);assert.equal(retry.missions.length,1);
      assert.deepEqual(ids(retry.level.questions),ids(pack.questions));assert.equal(retry.level.plan.seconds,30);
      assert.ok(retry.level.finishZ<all.level.finishZ);assert.ok(all.level.gates.every((g,i,a)=>i===0||g.z>a[i-1].z));
    }
  }
  assert.throws(()=>Stages.prepare({questions:[]}),/题库为空/);
});

test('两种玩法的单题限时都按选项倒计时，不限时仍准确计快答与用时',()=>{
  for(const air of [false,true]){
    for(const seconds of Stages.durations){
      const s=state(air,{seconds});until(s,'question');const pos=s.flight?s.t:s.z;
      assert.equal(s.left,seconds||Infinity);
      advance(s,60);Run.answer(s,s.level.gates[0].question.correctIndex);
      assert.equal(s.attempts[0].quick,true);assert.ok(Math.abs(s.attempts[0].spent-3)<1e-6);
      assert.equal(s.quizPoints,Math.round(100*(seconds?1-1.2/seconds:1)));assert.equal(s.flight?s.t:s.z,pos);
      until(s,'question');const before=s.flight?s.t:s.z;
      if(seconds){
        advance(s,seconds*20-1);assert.equal(s.phase,'question');advance(s,1);
        assert.equal(s.phase,'feedback');assert.equal(s.attempts.at(-1).reason,'timeout');
        assert.ok(Math.abs(s.attempts.at(-1).spent-seconds)<1e-6);
      }else{
        advance(s,1200);assert.equal(s.phase,'question');Run.answer(s,s.level.gates[1].question.correctIndex);
        assert.equal(s.attempts[1].spent,60);assert.equal(s.attempts[1].quick,false);assert.equal(s.attempts[1].points,125);
      }
      assert.equal(s.flight?s.t:s.z,before);assert.ok(Number.isFinite(s.quizPoints));
    }
  }
});

test('连续答对从中段重新计数。漏答或跳过会中断本段连续目标，不撤销已获得的星',()=>{
  for(const air of [false,true]){
    const s=state(air,{},packs[2]);
    const answer=reason=>{until(s,'question');Run.answer(s,s.level.questions[s.gate].correctIndex,reason);until(s,'running')};
    answer();answer();assert.equal(s.section,1);assert.equal(s.missions[1].value,0);
    answer();assert.equal(s.missions[1].value,1);answer('skip');assert.equal(s.missions[1].value,0);
    answer();assert.equal(s.section,2);assert.equal(s.missions[1].won,false);
    const other=state(air,{},packs[2]);other.section=1;Stages.answerCredit(other,true);Stages.answerCredit(other,true);Stages.answerCredit(other,false);
    assert.equal(other.missions[1].won,true);assert.equal(other.events.filter(k=>k==='star').length,1);
  }
});

test('各题量都能沿碎片到达终点，避免答题后立刻撞上障碍，末段目标可完成',()=>{
  for(const p of packs)for(let n=1;n<=16;n++){
    const l=Run.makeLevel(Stages.prepare(p,{goal:n}));
    for(const [i,o] of l.obstacles.entries()){
      assert.ok(!o.lanes.includes(o.free));assert.ok(o.lanes.length===1||o.lanes.length===2);
      if(i){assert.ok(Math.abs(l.obstacles[i-1].free-o.free)<=1);assert.ok(o.z-l.obstacles[i-1].z>=19)}
      assert.ok(l.gates.every(g=>o.z<=g.z-17||o.z>=g.z+24));
    }
    if(n>=3){
      assert.ok(l.sections[0].target<=l.chips.filter(c=>c.section===0).length);
      assert.ok(l.sections[2].target<=l.obstacles.filter(o=>o.section===2).length);
      assert.ok(l.sections[0].target>l.chips.filter(c=>c.section===0&&c.lane===1).length);
    }
  }
});

test('开场需要主动操作，母舰按课程强度变化，半血仅变形一次，两个游戏都能完成三星',()=>{
  for(const air of [false,true]){
    const missed=state(air);until(missed,'question');assert.equal(missed.missions[0].won,false);
    for(const pack of packs){
      const played=simulate(pack,{air,seconds:0,fps:20});
      assert.equal(played.stars,3,pack.id);assert.equal(played.grade,'S',pack.id);assert.equal(played.sections.length,3);
      assert.ok(air?played.duration>=85&&played.duration<=100:played.duration>=75&&played.duration<=86);assert.ok(Math.abs(played.duration-played.estimate)<10);
      if(air){assert.equal(played.core,1);assert.equal(played.defeated,true);assert.ok(played.battle>4);assert.ok(played.battle<22)}
      else{assert.equal(played.hits,0);assert.ok(played.length>900)}
    }
  }
  assert.ok(state(true,{goal:4}).bossHp<state(true,{goal:8}).bossHp);
  assert.ok(state(true,{},packs[7]).bossHp>state(true,{},packs[0]).bossHp);
});

test('同一关的四档题量对应不同的对局时长，快答、原速和极速都保留动作时长',()=>{
  for(const air of [false,true])for(const pace of air?[1.25]:[1,1.25,1.45]){
    const games=[4,8,12,0].map(goal=>simulate(packs[7],{goal,air,pace,delay:1,fps:30}));
    assert.deepEqual(games.map(v=>v.goal),[4,8,12,16]);
    assert.ok(games.every((v,i)=>!i||v.action>games[i-1].action+(air?20:14)));
    assert.ok(games.every(v=>v.stars===3));
  }
});

test('标准局的双道障碍、必要换道次数和飞行航程按关增加，首关没有急袭机',()=>{
  for(const subject of Stages.subjects){
    let wide=0,turns=0,flightLength=0;
    for(const p of packs.filter(v=>v.subject===subject)){
      const run=Run.makeLevel(p),air=Flight.start(p);
      const pairs=run.obstacles.filter(o=>o.lanes.length===2).length;
      const changes=run.obstacles.filter((o,i,a)=>i&&o.free!==a[i-1].free).length;
      assert.ok(pairs>wide,p.id);assert.ok(changes>turns,p.id);assert.ok(air.level.finishZ>=flightLength,p.id);
      wide=pairs;turns=changes;flightLength=air.level.finishZ;
      if(p.stage===1){
        while(!air.boss&&air.phase!=='done'){
          if(air.phase==='question')Run.answer(air,air.level.gates[air.gate].question.correctIndex);
          advance(air);assert.ok(!air.foes.some(v=>v.kind==='dart'));
        }
      }
    }
  }
});

test('不限时讲解不增加静止轨迹点，影子在知识门原地停留',()=>{
  const s=state(false,{seconds:0});until(s,'question');
  const start=s.elapsedMs,atGate=s.trail.length;advance(s,3600);
  assert.equal(s.trail.length,atGate);Run.answer(s,s.level.questions[0].correctIndex);until(s,'running');
  assert.equal(s.trail.length,atGate+1);
  assert.deepEqual(Run.ghostAt(s.trail,start+90000),{z:s.z,x:s.playerX});
  assert.ok(s.trail.every(([t],i,a)=>!i||t>a[i-1][0]));
});

test('末题三连的脉冲只在母舰进入射程后结算一次',()=>{
  const s=state(true,{goal:6});
  for(let i=0;i<6;i++){
    until(s,'question');Run.answer(s,s.level.questions[i].correctIndex);until(s,'running');
  }
  assert.equal(s.arrivalPulse,true);s.events.length=0;
  for(let i=0;i<100&&s.arrivalPulse;i++)advance(s);
  assert.equal(s.arrivalPulse,false);assert.ok(s.boss.z<=.85);assert.ok(s.boss.hp<=s.bossHp-260);
  advance(s,50);assert.equal(s.events.filter(e=>e==='comboPulse').length,1);
});

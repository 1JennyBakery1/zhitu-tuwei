'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Run=require('../src/game-logic.js'), Flight=require('../src/flight.js'),Banks=require('../src/banks.js');
const state=()=>Flight.start(Run.packs[0]);
const tick=(s,n)=>{for(let i=0;i<n;i++)Flight.tick(s,.05)};
function until(s,phase){for(let i=0;i<5300&&s.phase!==phase;i++)Flight.tick(s,.05);assert.equal(s.phase,phase)}
function solve(s){until(s,'question');Run.answer(s,s.level.gates[s.gate].question.correctIndex);until(s,'running')}

test('每学科 8 关，512 道题题干、编号唯一，答案合法，题题有解析',()=>{
  assert.equal(Run.packs.length,32);
  for(const name of ['数学','语文','英语','科学'])assert.equal(Run.packs.filter(p=>p.subject===name).length,8);
  assert.equal(new Set(Run.packs.map(p=>p.id)).size,32);
  const qs=Run.packs.flatMap(p=>p.questions);
  assert.equal(qs.length,512);assert.equal(new Set(qs.map(q=>q.prompt)).size,512);
  assert.equal(new Set(qs.map(q=>q.id)).size,512);Banks.normalize(qs);
  for(const p of Run.packs){
    assert.ok([0,1,2].includes(p.theme));assert.equal(p.questions.length,16);
    for(const q of p.questions){assert.ok(q.explanation.trim());assert.ok(q.options[q.correctIndex].trim())}
  }
});
test('所有内置关均可完整答题、获得僚机、打开双管炮、触发三连脉冲并击破母舰',()=>{
  for(const pack of Run.packs){
    const s=Flight.start(pack);
    for(let n=1;n<=8;n++){
      solve(s);assert.equal(s.wing,Math.min(n,4));if(n>4)assert.ok(s.over>0);assert.equal(s.twin,n>=2);
      assert.equal(s.attempts.at(-1).question,pack.questions[n-1]);
      if(n%3===0){assert.ok(s.pulseFlash>0);assert.ok(s.events.includes('comboPulse'));assert.equal(s.foes.length,0)}
    }
    until(s,'done');const r=Flight.result(s);
    assert.ok(r.defeated);assert.equal(r.grade,'S');assert.equal(r.n,8);assert.equal(s.quizPoints,1125);
    assert.equal(r.points,1125+s.kills*5+250+r.bonus);assert.equal(r.early,false);
    tick(s,20);assert.deepEqual(Flight.result(s),r);
  }
});
test('答题与反馈均冻结飞行时间、敌机、弹道和能量；排除和超时共用课堂规则',()=>{
  const s=state();until(s,'question');
  const snapshot=()=>JSON.stringify([s.t,s.x,s.goal,s.foes,s.shots,s.hazards,s.energy]);const before=snapshot();
  const penalty=s.penalty;Run.exclude(s,0);Run.exclude(s,2);Flight.steer(s,1);assert.equal(Flight.pulse(s),false);
  tick(s,240);assert.equal(s.phase,'feedback');assert.equal(s.attempts[0].reason,'timeout');assert.equal(s.penalty,penalty+4000);
  tick(s,10);assert.equal(snapshot(),before);assert.equal(s.wing,0);
  until(s,'question');Run.answer(s,-1,'skip');until(s,'running');assert.equal(s.wing,0);
  Run.finish(s);assert.equal(Flight.result(s).n,1);assert.equal(Flight.result(s).grade,'—');assert.equal(Flight.result(s).bonus,0);
});
test('错误清空连对，保留火力；超过四题的自定义题库中满编后改为强化',()=>{
  const s=Flight.start({theme:2,questions:Run.packs.slice(0,2).flatMap(p=>p.questions)});
  solve(s);solve(s);until(s,'question');Run.exclude(s,s.level.questions[2].correctIndex);until(s,'running');
  assert.equal(s.combo,0);assert.equal(s.wing,2);assert.equal(s.twin,true);
  solve(s);solve(s);solve(s);solve(s);assert.equal(s.wing,4);assert.ok(s.over>0);
  solve(s);until(s,'done');assert.equal(s.correct,7);assert.equal(Flight.result(s).n,8);
});
test('移动有限位，脉冲仅在满能量时发动，清除预警并短时保护',()=>{
  const s=state();Flight.tick(s,10,1);assert.equal(s.t,.05);Flight.steer(s,4);tick(s,30);assert.ok(s.x<=.9&&s.x>.89);
  Flight.steer(s,-3);tick(s,30);assert.ok(s.x>=-.9&&s.x<-.89);
  assert.ok(!Flight.pulse(s));s.energy=100;s.hazards=[{x:s.x,r:.5,t:.1,life:1.6}];assert.ok(Flight.pulse(s));
  assert.equal(s.foes.length,0);assert.equal(s.hazards.length,0);assert.ok(s.energy<100);assert.ok(s.safe>1);assert.ok(!Flight.pulse(s));
});
test('红区叠加只罚一次，躲避成功增加能量，连续失误不会导致出局',()=>{
  const s=state();s.safe=0;const warning=()=>({x:0,r:.3,t:.01,life:1.6});
  s.hazards=[warning(),warning()];tick(s,1);assert.equal(s.hits,1);assert.equal(s.penalty,1800);
  s.hazards=[warning()];tick(s,1);assert.equal(s.hits,1);
  s.hazards=[{...warning(),x:.8}];const prev=s.energy;tick(s,1);assert.ok(s.energy>=prev+8);
  Flight.steer(s,-.9);until(s,'done');const result=Flight.result(s);
  assert.equal(result.n,8);assert.equal(result.correct,0);assert.equal(result.defeated,false);assert.equal(result.early,false);assert.equal(result.grade,'C');
});
test('单题错题重练可正常结束，跟随母舰可在限时内击破，跳题不计入分母',()=>{
  const s=Flight.start({theme:1,retry:true,questions:[Run.packs[0].questions[0]]});until(s,'question');Run.answer(s,-1,'skip');
  for(let i=0;i<1400&&s.phase!=='done';i++){if(s.boss)Flight.steer(s,s.boss.x);Flight.tick(s,1/30)}
  assert.equal(s.phase,'done');assert.equal(s.defeated,true);assert.equal(Flight.result(s).n,0);assert.equal(Flight.result(s).bonus,0);
});

test('机库预览使用实战射速，切换编队和强化不修改作答、战绩或能量',()=>{
  const s=state();Flight.preview(s,.016,0);
  assert.equal(s.shots.length,1);assert.equal(s.shots[0].wing,false);
  for(let i=0;i<150;i++)Flight.preview(s,.016,2);
  assert.ok(s.shots.some(q=>q.wing));assert.ok(s.shots.every(q=>q.hot&&q.tail.length<=9));
  assert.equal(s.events.length,0);assert.equal(s.elapsedMs,0);assert.equal(s.energy,24);assert.equal(s.attempts.length,0);
});
test('命中后产生短暂的火花，答题期间冻结，恢复后自动清理',()=>{
  const s=state();for(let i=0;i<100&&!s.impacts.length;i++)Flight.tick(s,.016);
  assert.ok(s.events.includes('strike'));assert.ok(s.impacts.length);const spark=s.impacts[0];
  Run.enterQuiz(s);const age=spark.age;tick(s,40);assert.equal(spark.age,age);
  Run.answer(s,1);until(s,'running');tick(s,5);assert.ok(!s.impacts.includes(spark));
});

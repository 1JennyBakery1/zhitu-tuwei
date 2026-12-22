'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Run=require('../src/game-logic.js'),Dive=require('../src/dive.js');
const {Stages}=Run,first=Run.packs[0];
const advance=(s,n,dir=0)=>{for(let i=0;i<n;i++)Dive.tick(s,.05,dir)};
function study(s,correct=true){
  assert.equal(s.phase,'question');
  advance(s,60);
  const q=s.level.questions[s.gate];Run.answer(s,(q.correctIndex+Number(!correct))%4);
  for(let i=0;i<60&&s.phase==='feedback';i++)Dive.tick(s,.05);
  assert.equal(s.phase,'running');
}
function collect(s){
  for(let k=0;k<200&&s.phase==='running'&&!s.exit;k++){
    const j=s.route.jewels.find(v=>v.p>=s.p);
    Dive.steer(s,j?j.x:Dive.aim(s).x);
    if(s.p>.81)Dive.ping(s);
    Dive.tick(s,.05);
  }
  assert.equal(s.phase,'question');
}
test('深海下潜 · 32 关的 512 道题均有无伤收齐金贝和回声的路线',()=>{
  for(const p of Run.packs){
    const pack=Stages.prepare(p,{goal:0}),s=Dive.start(pack);
    assert.deepEqual(s.route,Dive.start(pack).route);
    assert.equal(s.level.finishZ,1600);
    assert.equal(!!s.route.current,p.stage>3);assert.equal(s.route.narrow,p.stage>6);
    for(let i=0;i<16;i++){
      collect(s);assert.equal(s.z,(i+1)*100);
      assert.equal(s.shells,(i+1)*4,p.id+' 第 '+(i+1)+' 层');assert.equal(s.echoes,i+1);
      assert.equal(s.hits+s.blocked,0,p.id+' 第 '+(i+1)+' 层');
      study(s);assert.equal(s.boost,undefined);
    }
    const time=Run.time(s);assert.ok(s.exit>0);advance(s,90);
    const result=Dive.result(s);assert.equal(result.ms,time);assert.equal(s.phase,'done');
    assert.equal(result.grade,'S');assert.equal(result.stars,3);assert.equal(result.correct,16);
    assert.equal(result.points,s.quizPoints+64*3+16*15+result.bonus);
    assert.ok(result.bonus>=0&&result.bonus<=160);
    assert.equal(s.trail.at(-1)[0],88000);
  }
});
test('标准局分段和用时、关卡题组、短练及重练',()=>{
  const plan=Stages.describe(first),level=Dive.course(first);
  assert.deepEqual(Dive.estimate(plan),{duration:85,finishZ:800});
  assert.deepEqual(level.sections.map(m=>[m.end,m.kind,m.target]),[[2,'shell',4],[5,'correct',2],[8,'echo',2]]);
  assert.notEqual(Dive.course(Stages.prepare(first,{offset:8})).gates[0].question,level.gates[0].question);
  for(const n of [1,2,3,5,12,16,20]){
    const p={title:'自建题库',id:'school',theme:2,questions:Array.from({length:n},(_,i)=>first.questions[i%16])};
    for(const retry of [false,true]){
      const s=Dive.start(Stages.prepare({...p,retry},{goal:0}));
      assert.equal(s.missions.length,retry||n<3?1:3);
      if(retry){assert.deepEqual(s.route.jelly,[]);assert.equal(s.route.current,0)}
      advance(s,retry?59:109);assert.equal(s.phase,'running');
      advance(s,1);assert.equal(s.phase,'question');assert.equal(s.z,100);
    }
  }
});
test('双人同潜线，独立操控、作答、惩罚和结算',()=>{
  const pack=Stages.prepare(first,{seconds:0,offset:4}),a=Dive.start(pack),b=Dive.start(pack,1,1);
  assert.deepEqual(a.route,b.route);assert.notEqual(a.route,b.route);
  assert.ok(a.level.questions.every(q=>!b.level.questions.includes(q)));
  advance(a,30,-1);advance(b,30,1);assert.ok(a.x<.5&&b.x>.5);
  advance(a,80);advance(b,80);
  const frozen=[b.x,b.z,b.t,b.trail.length,b.shells,b.echoes];
  study(a);advance(a,25);advance(b,800,-1);Dive.ping(b);
  assert.ok(a.z>100);assert.equal(b.phase,'question');assert.equal(b.left,Infinity);
  assert.deepEqual([b.x,b.z,b.t,b.trail.length,b.shells,b.echoes],frozen);
  assert.equal(a.quizPoints,100);assert.equal(b.correct,0);
  Run.finish(a);const snapshot=Dive.result(a);assert.equal(snapshot.early,true);assert.equal(snapshot.bonus,0);
  study(b,false);advance(a,20);assert.deepEqual(Dive.result(a),snapshot);
});
test('对准后发射，未命中有冷却，同一层不能重复得分',()=>{
  const s=Dive.start(first);Dive.ping(s);assert.equal(s.cd,0);assert.equal(s.events.at(-1),'waitRing');
  advance(s,56,-1);Dive.ping(s);assert.equal(s.echoes,0);assert.equal(s.events.at(-1),'aimRight');
  Dive.steer(s,Dive.aim(s).x);advance(s,13);assert.ok(Dive.aim(s).locked);Dive.ping(s);assert.equal(s.echoes,0);
  advance(s,3);Dive.ping(s);assert.equal(s.echoes,1);advance(s,13);Dive.ping(s);assert.equal(s.echoes,1);
  advance(s,25);study(s);assert.equal(s.taken,false);assert.equal(Dive.aim(s).reach,.15);
  collect(s);study(s);assert.equal(s.shield,true);
  Dive.steer(s,s.route.jelly[0].x);advance(s,55);assert.equal(s.blocked,1);assert.equal(s.hits,0);assert.equal(s.shield,false);
  Dive.steer(s,s.route.jelly[1].x);advance(s,55);assert.equal(s.hits,1);assert.equal(s.penalty,-200);
  study(s,false);assert.equal(Dive.aim(s).reach,.09);assert.equal(s.combo,0);
});
test('超时、排除、跳题和零回声仍可见鲸群，尾声只计入实际用时',()=>{
  const s=Dive.start(Stages.prepare(first,{goal:3,seconds:12}));
  advance(s,110);const idx=s.level.questions[0].correctIndex;
  Run.exclude(s,(idx+1)%4);assert.equal(s.penalty,1000);Run.exclude(s,idx);
  assert.equal(s.attempts[0].reason,'exclude');assert.equal(s.penalty,3000);
  advance(s,145);advance(s,240);assert.equal(s.attempts[1].reason,'timeout');
  advance(s,145);Run.answer(s,-1,'skip');advance(s,1);
  assert.ok(s.exit>0);assert.equal(s.echoes,0);const ms=Run.time(s);advance(s,89);
  const a=Dive.result(s);assert.equal(a.n,2);assert.equal(a.depth,300);assert.equal(a.ms,ms);
  assert.equal(a.correct,0);assert.equal(a.grade,'C');assert.equal(a.early,false);assert.ok(a.actualMs>=s.elapsedMs+4300);
});
test('示范和最佳影子按运动时间采样，答题时停止，不改变真人状态',()=>{
  const demo=Dive.demo(first),s=Dive.start(first);assert.ok(demo.demo&&demo.points>0&&demo.ms>0);
  assert.deepEqual(Dive.ghostAt(demo,0),{x:.5,facing:1,variant:3});
  collect(s);const shadow=Dive.ghostAt(demo,s.t);advance(s,100);assert.deepEqual(Dive.ghostAt(demo,s.t),shadow);
  assert.equal(Dive.ghostAt(demo,44.1),null);assert.equal(Dive.ghostAt({trail:s.trail,variant:2},s.t).variant,2);
  assert.ok(s.trail.every((a,i)=>!i||a[0]>s.trail[i-1][0]));
});

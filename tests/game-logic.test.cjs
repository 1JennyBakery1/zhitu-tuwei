'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Run=require('../src/game-logic.js');
const Banks=require('../src/banks.js');
const state=(pace,tempo=1)=>Run.start(Run.makeLevel(Run.packs[0]),tempo,pace);
const warmup=(tempo=1)=>Run.start(Run.makeLevel(Run.Stages.prepare(Run.packs[0],{goal:4})),tempo,1.25);
const frames=(s,count)=>{for(let i=0;i<count;i++)Run.tick(s,.05)};
function until(s,phase){for(let i=0;i<1500&&s.phase!==phase;i++)Run.tick(s,.05);assert.equal(s.phase,phase)}
function near(actual,expected){assert.ok(Math.abs(actual-expected)<1e-6,`${actual} != ${expected}`)}
function solve(s){Run.answer(s,s.level.gates[s.gate].question.correctIndex)}

test('每个障碍都有安全道，所有碎片和门的位置按距离递增',()=>{
  // 以晴海栈桥的四题路线校验具体里程。其余各关依照所在阶段的路线安排。
  const first=Run.packs.find(p=>p.id==='air0'),four={...first,questions:first.questions.slice(0,4)};
  const builtin=Run.makeLevel(four),imported=Run.makeLevel({...four,builtin:false});
  assert.deepEqual(builtin.gates.map(g=>g.z),[104,227,341,467]);assert.equal(builtin.finishZ,565);
  assert.deepEqual(imported.gates.map(g=>g.z),[110,239,359,491]);assert.equal(imported.finishZ,595);
  for(const pack of Run.packs){
    const l=Run.makeLevel(pack),custom=Run.makeLevel({...pack,builtin:false});
    for(const level of [l,custom]){
      const route=Run.Stages.route(level.plan);
      assert.deepEqual(level.gates.map((g,i)=>g.z-(level.gates[i-1]?.z||0)),route.gaps);
      assert.ok(route.gaps.every(d=>d>0));assert.equal(level.finishZ,route.finishZ);
      for(const o of level.obstacles){
        const lanes=level.obstacles.filter(k=>k.z===o.z).flatMap(k=>k.lanes);
        assert.ok(new Set(lanes).size<3);assert.ok(!lanes.includes(level.chips.find(c=>c.z===o.z).lane));
      }
      assert.ok(level.chips.every((c,i)=>!i||level.chips[i-1].z<c.z));
      assert.ok(level.finishZ>level.gates.at(-1).z);
    }
    const other=Run.makeLevel(pack,1);
    assert.deepEqual(other.gates.map(g=>g.z),l.gates.map(g=>g.z));
    assert.deepEqual(other.gates.map(g=>g.question),Run.Stages.prepare(pack).otherQuestions);
    if(pack.questions.length>1)assert.notEqual(other.gates[0].question,l.gates[0].question);
  }
});
test('默认跑速 17 米/秒、冲刺 24 米/秒，各档单步最多推进 50ms',()=>{
  assert.equal(state().pace,1.25);
  for(const pace of [1,1.25,1.45]){
    const s=state(pace);Run.tick(s,30);near(s.z,.05*13.6*pace);frames(s,19);near(s.z,13.6*pace);
    s.energy=20;assert.ok(Run.boost(s));frames(s,20);near(s.z,(13.6+19.2)*pace);near(s.boost,1);assert.ok(s.rush>.99);
  }
});
test('换道中用目标道判撞，贴近障碍时及时转向可避开，重复碰撞受无敌保护',()=>{
  const s=state();s.level.obstacles=[.2,.4,1].map(z=>({z,lanes:[1]}));Run.move(s,1);Run.tick(s,.05);
  assert.ok(s.playerX>0&&s.playerX<2.7);assert.equal(s.hits,0);Run.move(s,-1);Run.tick(s,.05);assert.equal(s.hits,1);assert.equal(s.penalty,1800);
  s.level.obstacles.push({z:2,lanes:[1]});frames(s,5);assert.equal(s.hits,1);near(s.playerX,0);assert.ok(s.invulnerable>0);
  frames(s,22);assert.equal(s.invulnerable,0);Run.move(s,-1);Run.move(s,-1);frames(s,3);near(s.playerX,-2.7);
});
test('能量有上限，手动冲刺可叠加，不足时不扣能量',()=>{
  const s=state();s.level.chips=Array.from({length:75},(_,i)=>({z:(i+1)*.1,lane:1}));frames(s,20);
  assert.equal(s.chips,75);assert.equal(s.energy,60);for(let i=0;i<3;i++)assert.ok(Run.boost(s));assert.equal(s.boost,6);
  assert.equal(Run.boost(s),false);assert.equal(s.energy,0);assert.equal(s.pulse,1);assert.equal(s.quick,0);
});
test('3 秒快答边界，反馈期间保持冲刺时间，恢复后出现脉冲与气流',()=>{
  for(const elapsed of [0,2.95,3,3.05,11.95]){
    const s=state();until(s,'question');const z=s.z;frames(s,Math.round(elapsed*20));solve(s);
    assert.equal(s.attempts[0].quick,elapsed<=3);assert.equal(s.quick>0,elapsed<=3);
    assert.equal(s.quizPoints,Math.round(100*(.6+.4*(12-elapsed)/12)));near(s.boost,2.6);
    until(s,'running');assert.equal(s.z,z);near(s.boost,2.6);assert.equal(s.pulse,1);frames(s,4);assert.ok(s.rush>.9&&s.pulse<1&&s.pulse>0);
    frames(s,48);assert.equal(s.boost,0);assert.equal(s.quick,0);assert.equal(s.pulse,0);
  }
});
test('正确作答、排除、跳过和超时互斥，排除次数封顶',()=>{
  const s=warmup();until(s,'question');const penalty=s.penalty;
  Run.exclude(s,0);Run.exclude(s,0);Run.exclude(s,2);Run.exclude(s,3);assert.deepEqual(s.removed,[0,2]);assert.equal(s.penalty,penalty+2000);
  Run.answer(s,0);assert.equal(s.phase,'question');solve(s);solve(s);assert.equal(s.attempts.length,1);assert.equal(s.penalty,penalty+1000);
  until(s,'question');Run.exclude(s,3);assert.equal(s.combo,0);assert.equal(s.attempts.at(-1).reason,'exclude');assert.equal(s.attempts.at(-1).quick,false);
  until(s,'question');frames(s,240);assert.equal(s.attempts.at(-1).reason,'timeout');assert.equal(s.phase,'feedback');
  until(s,'question');Run.answer(s,-1,'skip');until(s,'done');assert.equal(Run.result(s).n,3);assert.equal(s.correct,1);assert.ok(!Run.result(s).badges.includes('全对通关'));
});
test('三档反馈、连对冲刺和通关计分',()=>{
  for(const [i,m] of [.72,1,1.4].entries()){
    const s=warmup(i);for(const seconds of [2.6,3.1,3.6,3.6]){
      until(s,'question');solve(s);near(s.hold,1.45*m);assert.equal(s.attempts.at(-1).seconds,seconds);
    }
    until(s,'done');const r=Run.result(s);assert.equal(s.quizPoints,525);assert.equal(r.grade,'S');assert.ok(r.badges.includes('全对通关'));
    assert.equal(r.points,525+s.chips*10+Math.floor((96000-r.ms)/100));
  }
});
test('提前结算不把未到达的题目算进分母，结算后不再恢复',()=>{
  const s=state();until(s,'question');solve(s);Run.finish(s);const pre=Run.result(s);frames(s,100);assert.deepEqual(Run.result(s),pre);assert.equal(s.phase,'done');assert.equal(pre.n,1);assert.equal(pre.bonus,0);assert.equal(pre.grade,'—');
});
test('两名选手的问答和跑速状态独立，影子插值到达末尾即止',()=>{
  const a=state(),b=Run.start(Run.makeLevel(Run.packs[0],1));until(a,'question');until(b,'question');Run.answer(a,a.level.gates[0].question.correctIndex);Run.answer(b,(b.level.gates[0].question.correctIndex+1)%4);
  assert.ok(a.quick);assert.equal(b.boost,0);const trail=[[0,0,0],[100,1,2],[200,3,2]];assert.deepEqual(Run.ghostAt(trail,50),{x:1,z:.5});assert.equal(Run.ghostAt(trail,201),null);
});
test('题库可读四选项模板、JSON、两列中文问题及数值问题，保留引号和换行',()=>{
  const csv=Banks.csv([['题目','A','B','C','D','答案','解析'],['包含,逗号','像素','水彩','彩铅','速写','D','带有"引号"\n换行']]);
  const [q]=Banks.parse(csv,'csv');assert.equal(q.correctIndex,3);assert.equal(q.explanation,'带有"引号"\n换行');assert.deepEqual(Banks.parse(JSON.stringify([q]),'json'),[q]);
  const qs=Banks.normalize(['菊','梅','兰','竹'].map((v,i)=>({题目:i+1,答案:v})));assert.equal(new Set(qs[0].options).size,4);
  const num=Banks.parse('问题\t答案\n1+1\t2','tsv')[0];assert.equal(num.options[num.correctIndex],'2');assert.throws(()=>Banks.parse('题目,答案\n字,甲','csv'),/干扰项/);
  assert.match(Banks.csv([['=example']]),/\x27=example/);
});

'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Run=require('../src/game-logic.js'),Flight=require('../src/flight.js');
const pack=Run.packs[0];
function advance(s,frames,dir=0){for(let k=0;k<frames;k++)Flight.tick(s,.05,dir)}
function flyToQuiz(s){for(let i=0;i<400&&s.phase==='running';i++)Flight.tick(s,.05);assert.equal(s.phase,'question')}

test('双人共用航程和敌机强度，题单错开，单题重练也能分别出题',()=>{
  for(const p of [...Run.packs,{...pack,retry:true,questions:pack.questions.slice(0,1)}]){
    const plan=Run.Stages.prepare(p),a=Flight.start(plan,1,0),b=Flight.start(plan,1,1);
    assert.deepEqual(a.level.gates.map(g=>g.z),b.level.gates.map(g=>g.z));
    assert.equal(a.bossHp,b.bossHp);
    assert.deepEqual(a.level.gates.map(g=>g.question),plan.questions);
    assert.deepEqual(b.level.gates.map(g=>g.question),plan.otherQuestions);
    if(p.questions.length>1)assert.notEqual(a.level.gates[0].question,b.level.gates[0].question);
  }
});
test('双人独立操纵、充能和答题，一方答题、结算不影响另一侧',()=>{
  const a=Flight.start(pack),b=Flight.start(pack,1,1);
  advance(a,5,-1);advance(b,5,1);assert.ok(a.x<0&&b.x>0);
  a.energy=b.energy=100;assert.equal(Flight.pulse(a),true);
  assert.ok(a.energy<100);assert.equal(b.energy,100);assert.ok(b.foes.length);
  flyToQuiz(a);flyToQuiz(b);const t=b.t,n=b.trail.length;
  Run.answer(a,a.level.gates[0].question.correctIndex);advance(a,50);advance(b,50);
  assert.equal(a.wing,1);assert.equal(b.wing,0);assert.equal(b.phase,'question');
  assert.ok(a.t>b.t);assert.equal(b.t,t);assert.equal(b.trail.length,n);
  Run.finish(a);const snapshot=Flight.result(a);
  Run.answer(b,b.level.gates[0].question.correctIndex);advance(b,50);advance(a,50);
  assert.equal(b.wing,1);assert.ok(b.t>t);assert.deepEqual(Flight.result(a),snapshot);
});
test('飞行影子记录位置、倾角和机型，答题及加减时不改变飞行回放位置',()=>{
  const s=Flight.start(pack),g={trail:s.trail,variant:2};advance(s,6,1);
  const [t,x,tilt]=g.trail.at(-1),prev=g.trail.at(-2);
  assert.ok(x>0&&tilt>0);assert.equal(t,300);
  const mid=Flight.ghostAt(g,(t+prev[0])/2000);
  assert.equal(mid.variant,2);assert.ok(Math.abs(mid.x-(prev[1]+x)/2)<1e-6);
  assert.ok(Math.abs(mid.tilt-(prev[2]+tilt)/2)<1e-6);
  flyToQuiz(s);const before=Flight.ghostAt(g,s.t),len=s.trail.length;
  advance(s,60);Run.answer(s,s.level.gates[0].question.correctIndex);advance(s,12);
  assert.equal(s.phase,'feedback');assert.equal(s.trail.length,len);assert.deepEqual(Flight.ghostAt(g,s.t),before);
  for(let i=0;i<5000&&s.phase!=='done';i++){
    if(s.phase==='question')Run.answer(s,s.level.gates[s.gate].question.correctIndex);
    Flight.tick(s,.05);
  }
  assert.equal(s.phase,'done');assert.ok(s.elapsedMs>s.t*1000);
  assert.equal(g.trail.at(-1)[0],Math.round(s.t*1000));
  assert.ok(g.trail.every((p,i)=>p.every(Number.isFinite)&&(!i||p[0]>g.trail[i-1][0])));
  assert.ok(Flight.ghostAt(g,s.t));assert.equal(Flight.ghostAt(g,s.t+.002),null);
});
test('示范影子在各种答题时限下正常结束，能离线保存和回放，不改动玩家或题单',()=>{
  for(const seconds of [12,20,30,0]){
    const p=Run.Stages.prepare(pack,{seconds}),s=Flight.start(p),before=JSON.stringify(s);
    const demo=JSON.parse(JSON.stringify(Flight.demo(p,1)));
    assert.ok(demo.demo&&demo.points>0&&demo.ms>0);assert.ok(demo.trail.at(-1)[0]>s.level.finishZ*1000);
    assert.ok(Flight.ghostAt(demo,1).x!==0);assert.equal(JSON.stringify(s),before);
  }
});
test('双人同时开火时左右声道独立，一人答题只停本侧引擎',()=>{
  const vm=require('node:vm'),fs=require('node:fs'),sounds=[];
  const param={setTargetAtTime(){}};
  const bank={play(key,volume,pan,delay,pitch,channel){
    sounds.push({key,pan,channel});
    return {amp:{gain:param},src:{playbackRate:param},stereo:{pan:param}};
  },stop(channel){for(const v of sounds)if(channel==null||v.channel===channel)v.stopped=true}};
  const scope={window:{},SoundBank:{create:()=>bank}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../src/flight-audio.js'),'utf8'),scope);
  const fx=scope.window.FlightAudio.create({currentTime:1});
  const a=Flight.start(pack),b=Flight.start(pack,1,1);
  Flight.tick(a,.05);Flight.tick(b,.05);fx.update(a,0,0);fx.update(b,1,1);
  const [left,right]=sounds.filter(v=>v.key==='air');
  assert.ok(left.pan<0&&right.pan>0);
  assert.deepEqual(sounds.filter(v=>v.key.startsWith('gun')).map(v=>v.key),['gun0','gun1']);
  Run.enterQuiz(a);fx.update(a,0,0);assert.ok(left.stopped&&!right.stopped);
  fx.stop();assert.ok(sounds.every(v=>v.stopped));
});

const {test}=require('node:test'),assert=require('node:assert/strict');
const Run=require('../src/game-logic.js'),Flight=require('../src/flight.js');
const pick=(goal=8,stage=1)=>Run.Stages.prepare(Run.packs[0],{goal,stage});
const air=(id=-1,n=8)=>Flight.start(pick(n),1,0,id);
function cycle(s,until){for(let i=0;i<6000&&!until();i++)Flight.tick(s,.05);assert.ok(until())}
function answer(s,ok=true){
 cycle(s,()=>s.phase==='question');Run.answer(s,(s.level.gates[s.gate].question.correctIndex+Number(!ok))%4);
 cycle(s,()=>s.phase==='running');
}
test('两段进化随题量调整，首次答对才开启特性，错题只断连对',()=>{
 assert.deepEqual(Flight.milestones(1),[1,1]);assert.deepEqual(Flight.milestones(4),[2,4]);assert.deepEqual(Flight.milestones(16),[4,8]);
 const s=air(1,4);assert.equal(s.trait,-1);answer(s,false);assert.equal(s.trait,-1);answer(s);assert.equal(s.trait,1);answer(s);assert.equal(s.evolution,1);answer(s,false);assert.equal(s.evolution,1);assert.equal(s.twin,true);assert.equal(s.combo,0);
});
test('满编三连取最长强化，末题保留整段强化到母舰进入射程',()=>{
 const s=air();for(let n=1;n<=8;n++){answer(s);if(n===6)assert.equal(s.over,3)}assert.equal(s.evolution,2);
 cycle(s,()=>s.boss?.z<.88);assert.equal(s.over,3);Flight.tick(s,.05);assert.ok(s.over<3);
 s.energy=100;s.safe=4;Flight.pulse(s);assert.equal(s.safe,4);assert.equal(s.over,2.95);
});
test('按位置和装甲状态判定核心倍率，提前释放或离开目标没有倍率',()=>{
 const s=air();s.boss={hp:1,z:.89,x:0};assert.equal(Flight.lock(s),1);s.boss.z=.87;assert.equal(Flight.lock(s),1.8);s.boss.open=true;assert.equal(Flight.lock(s),2.15);s.x=.33;assert.equal(Flight.lock(s),1);
});
test('末段主动出圈每波只算一次，站在安全区、脉冲清场都不会触发极限闪避',()=>{
 const s=air(5);answer(s);s.energy=0;s.hazards=[0,0].map(()=>({x:s.x,r:.035,t:.05,life:1.2}));Flight.steer(s,.9);Flight.tick(s,.05);assert.equal(s.dodges,1);assert.equal(s.dodgeCount,1);assert.ok(s.fan>2);assert.ok(s.energy>=20);
 s.hazards=[{x:-.8,r:.05,t:.05,life:1}];Flight.tick(s,.05);assert.equal(s.dodges,1);s.energy=100;s.hazards=[{x:s.x,r:.25,t:.08,life:1}];Flight.pulse(s);assert.equal(s.dodges,1);
});
test('六种脉冲有独立战斗效果，统一性能不产生角色增益',()=>{
 for(let id=-1;id<=5;id++){
  const s=air(id);answer(s);s.energy=100;s.boss={hp:1200,max:1200,z:.65,x:s.x};s.foes=[{hp:30,armor:12,z:.52,x:.3}];
  assert.ok(Flight.pulse(s));assert.equal(s.kills>0,true);assert.equal(s.foes.length,0);assert.equal(s.boss.hp,1200-(id===0?390:id===3?325:260));
  assert.equal(s.shield,id===1?1:0);assert.equal(s.energy>10,id===2);assert.equal(s.arcs.length>0,id===3);assert.equal(s.freeze>0,id===4);assert.equal(s.fan>0,id===5);
 }
});
test('跑酷六位角色和统一模式共用基础速度、题目和障碍，特性分别生效',()=>{
 for(let id=-1;id<6;id++){
  const s=Run.start(Run.makeLevel(pick()),1,1.25,id);
  for(let j=0;j<2;j++){Run.enterQuiz(s);Run.answer(s,s.level.gates[s.gate].question.correctIndex);while(s.phase==='feedback')Run.tick(s,.05)}
  assert.equal(s.attempts[1].seconds,id===0?3.7:3.1);assert.equal(s.shield,id===1?1:0);assert.equal(s.magnet,id===2?3:0);assert.equal(s.energy,id===3?10:0);assert.equal(s.invulnerable,id===4?2:0);
  s.level.chips=[{z:.1,lane:0}];s.level.obstacles=[{z:.1,lanes:[1]}];
  if(id===5)Run.move(s,1);const boost=s.boost;Run.tick(s,.05);
  assert.equal(s.chips,id===2?1:0);assert.equal(s.hits,[1,4,5].includes(id)?0:1);assert.equal(s.boost>boost,id===5);
 }
});
test('32 套题使用六种飞行特性，全对居中可以完成母舰战，记录有效锁定率',()=>{
 for(const [i,pack] of Run.packs.entries()){
  const s=Flight.start(pack,1,0,i%6);for(let j=0;j<8;j++)answer(s);cycle(s,()=>s.phase==='done');const a=Flight.result(s);
  assert.ok(a.defeated);assert.ok(a.accuracy>=0&&a.accuracy<=100);assert.equal(a.grade,'S');assert.equal(a.trait,i%6);
 }
});

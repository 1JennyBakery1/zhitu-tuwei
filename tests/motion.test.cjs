'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Run=require('../src/game-logic.js'), Flight=require('../src/flight.js'), Dive=require('../src/dive.js');
const first=Run.packs[0];
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,`${x} != ${y}`);

test('跑酷开局快速进入第二排，段内间隔可预判，最高档冲刺仍能走完安全路线',()=>{
  const warm=Run.makeLevel(first);
  assert.deepEqual(warm.obstacles.slice(0,2).map(o=>o.z),[18,38]);
  for(const pack of Run.packs){
    const level=Run.makeLevel(pack),s=Run.start(level,1,1.45);
    for(const [i,row] of level.obstacles.entries()){
      if(!i)continue;
      const prev=level.obstacles[i-1];
      if(!level.gates.some(g=>g.z>prev.z&&g.z<row.z))assert.ok(row.z-prev.z>=19&&row.z-prev.z<=29);
    }
    s.boost=120;
    for(let i=0;i<2000&&s.phase!=='done';i++){
      if(s.phase==='question')Run.answer(s,level.questions[s.gate].correctIndex);
      const next=level.obstacles[s.ob];
      if(next&&next.z-s.z<15&&next.free!==s.laneTarget)Run.move(s,Math.sign(next.free-s.laneTarget));
      Run.tick(s,.05);
    }
    assert.equal(s.phase,'done');assert.equal(s.hits,0);assert.equal(s.chips,level.chips.length);
  }
});

test('最后一刻躲开有一次擦身提示，撞上后接触点不漂移、能立刻换道',()=>{
  const a=Run.start(Run.makeLevel(first)),b=Run.start(Run.makeLevel(first));
  for(const s of [a,b])s.level.obstacles=[{z:3,lanes:[1,2],type:'grid'}];
  Run.move(a,-1);
  for(let i=0;i<4;i++){Run.tick(a,.05);Run.tick(b,.05)}
  assert.equal(a.events.filter(e=>e==='graze').length,1);assert.equal(a.grazeSide,1);assert.equal(a.penalty,0);
  assert.equal(b.events.filter(e=>e==='hit').length,1);assert.equal(b.penalty,1800);assert.ok(b.stun>0);
  Run.move(b,-1);
  for(let i=0;i<7;i++){Run.tick(a,1/60);Run.tick(b,1/60)}
  near(a.z,b.z);near(b.playerX,Run.lanes[0]);assert.equal(b.contact.lane,1);assert.equal(b.laneTarget,0);
  assert.ok(b.step<a.step);assert.equal(a.contact,null);
  b.boost=.025;const z=b.z;Run.tick(b,.05);near(b.z-z,.025*(17+24));
});

test('主炮和僚机同速，20 至 120 帧下均能命中斜前方窄目标并保留有限的尾迹',()=>{
  for(const fps of [20,30,60,120]){
    const dt=1/fps,trial=Flight.start(first);
    Flight.preview(trial,dt,1);
    assert.ok(trial.shots.some(q=>q.wing)&&trial.shots.some(q=>!q.wing));
    near(trial.shots[0].z,.035+dt*3.85);
    near(trial.shots.find(q=>q.wing).z,Flight.slots[0][1]+dt*3.85);
    const s=Flight.start(first);s.waveAt=Infinity;s.dangerAt=Infinity;
    const target={x:.23,home:.23,z:.255,hp:10,max:10,seed:0,kind:'fly',speed:0,flash:0};
    s.foes.push(target);
    for(let i=0;i<fps;i++){
      Flight.tick(s,dt);
      if(i===0)s.fire=2;
      if(i<fps*.09)assert.ok(s.shots.every(q=>q.tail.length<=8));
    }
    assert.equal(s.kills,1);assert.equal(s.events.filter(e=>e==='strike').length,1);
    assert.equal(s.shots.length,0);assert.equal(s.muzzle,0);
  }
});

test('飞行开场两秒内有第二波，首轮预警在补给前完整结束，横移能躲开',()=>{
  for(const pack of Run.packs){
    const s=Flight.start(pack);
    for(let i=0;i<40;i++)Flight.tick(s,.05);
    assert.ok(s.wave>=2);assert.ok(s.foes.every(e=>e.speed>.32));
    for(let i=0;i<4&&!s.hazards.length;i++)Flight.tick(s,.05);
    const warn=s.hazards[0];assert.ok(warn.life>=1.4&&warn.life<1.6);
    assert.ok(s.t+warn.life<s.level.gates[0].z);
    for(let i=0;i<4;i++)Flight.tick(s,.05,1);
    assert.ok(s.x>.55);
    for(let i=0;i<160&&s.phase==='running';i++)Flight.tick(s,.05);
    assert.ok(s.missions[0].value>=1);assert.equal(s.left,12);
  }
});

test('潜艇受击与护盾命中方向相同，受击反馈不会影响深度、位置或声呐时机',()=>{
  for(const fps of [20,60,120]){
    const a=Dive.start(first),b=Dive.start(first);b.shield=true;
    for(const s of [a,b]){
      Dive.steer(s,s.route.jelly[0].x-.035);
      for(let i=0;i<fps*2.5;i++)Dive.tick(s,1/fps);
      assert.equal(s.hitSide,-1);assert.equal(Dive.aim(s).visible,true);
    }
    near(a.z,b.z);near(a.x,b.x);assert.equal(a.penalty,1800);assert.equal(b.penalty,0);
    assert.ok(a.flash>0&&b.guardFlash>0);assert.equal(b.blocked,1);
    for(const s of [a,b]){
      for(let i=0;i<fps*3;i++)Dive.tick(s,1/fps,-1);
      assert.equal(s.phase,'question');near(s.elapsedMs,5500);near(s.z,100);assert.equal(s.left,12);
      assert.equal(s.hits+s.blocked,1);
    }
  }
});

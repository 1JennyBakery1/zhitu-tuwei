'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const C=require('../src/classroom.js'),P=require('../src/classroom-play.js');
const Run=require('../src/game-logic.js'),Flight=require('../src/flight.js'),Dive=require('../src/dive.js');
const base=Run.packs[0];
const profile=()=>C.profile({people:['甲','乙','丙','丁','戊','己']});
test('切换模式后同名的 P2 回到匿名席位，同一学生一局只记一场',()=>{
  const c=profile(),pair=C.playerNames('乙',' 乙 ');
  assert.deepEqual(pair,{name:'乙',p2:''});
  assert.deepEqual(C.playerNames('甲','乙'),{name:'甲',p2:'乙'});
  const m=P.create(c,{...pair,mode:1,game:'run'});
  const entries=['乙','选手 2'].map(name=>({name,n:1,correct:1,quizPoints:100}));
  const logs=entries.map(()=>[{reason:'answer',ok:true}]);
  assert.deepEqual(C.awards(c,m,entries,logs,0).earned,[30,0]);
  assert.equal(c.students.length,1);assert.equal(c.students[0].plays,1);
});
function begin(engine=Run,goal=8,i=0){
  const p=Run.Stages.prepare(base,{goal});
  return {i,s:engine===Run?Run.start(Run.makeLevel(p,i)):engine.start(p,1,i)};
}
function until(s,engine,phase){
  for(let t=0;t<4000&&s.phase!==phase;t++)engine.tick(s,.05);
  assert.equal(s.phase,phase);
}
function answer(s,ok){Run.answer(s,(s.level.gates[s.gate].question.correctIndex+Number(!ok))%4)}
function play(s,engine,ok){until(s,engine,'question');answer(s,ok);until(s,engine,'running')}
for(const [title,engine] of [['跑酷',Run],['飞行',Flight],['下潜',Dive]]){
  test(title+' · 对对错对，蓄能不丢失，奖励触发一次',()=>{
    const {s}=begin(engine);
    [true,true,false].forEach(v=>play(s,engine,v));
    assert.equal(s.combo,0);assert.equal(s.correct,2);assert.equal(s.attempts.some(a=>a.surge),false);
    play(s,engine,true);assert.equal(s.combo,1);assert.equal(s.attempts.filter(a=>a.surge).length,1);
    if(engine===Run)assert.ok(s.boost>=4.6);
    if(engine===Flight)assert.equal(s.events.filter(e=>e==='comboPulse').length,1);
    if(engine===Dive)assert.equal(Dive.aim(s).reach,.24);
  });
  test(title+' · 五连强化、跳题和撤回整段赛程',()=>{
    const {s}=begin(engine);
    for(let i=0;i<4;i++)play(s,engine,true);
    until(s,engine,'question');const before=Run.checkpoint(s),elapsed=s.elapsedMs;
    answer(s,true);until(s,engine,'running');assert.equal(s.attempts[4].streakBonus,true);
    if(engine===Run)assert.equal(s.invulnerable,3);
    if(engine===Flight)assert.equal(s.safe,4);
    if(engine===Dive)assert.ok(s.escort);
    until(s,engine,'question');assert.ok(s.elapsedMs>elapsed);
    assert.ok(Run.restoreGate(s,before));assert.equal(s.elapsedMs,elapsed);assert.equal(s.correct,4);assert.equal(s.combo,4);
    assert.deepEqual(Run.checkpoint(s),before);assert.equal(s.attempts.length,4);assert.equal(Run.restoreGate(s,before),false);
    Run.answer(s,-1,'skip');until(s,engine,'running');assert.equal(s.correct,4);assert.equal(s.attempts[4].surge,false);
  });
  test(title+' · 全班思考时钟、指定换人、提交与撤回',()=>{
    const m=P.create(profile(),{game:'run'},{kind:'coop',think:8}),r=begin(engine),s=r.s;
    until(s,engine,'question');P.enter(m,r);const t=s.elapsedMs;
    for(let i=0;i<159;i++)P.advance(m,r,engine,.05,0);
    assert.ok(s.thinking>0);assert.equal(s.student,'');assert.equal(s.left,12);assert.equal(s.elapsedMs,t);
    answer(s,true);Run.exclude(s,0);assert.equal(s.phase,'question');assert.deepEqual(s.removed,[]);
    P.advance(m,r,engine,.05,0);assert.ok(s.student);assert.equal(s.elapsedMs,t);
    P.call(m,s,'甲');P.call(m,s,'乙');assert.deepEqual(m.active.used,[]);
    answer(s,true);P.commit(m,r,()=>{});assert.deepEqual(m.active.used,['乙']);
    assert.ok(P.undo(m,r,()=>{}));P.enter(m,r);assert.deepEqual(m.active.used,[]);
    assert.equal(s.student,'乙');assert.equal(s.thinking,0);assert.equal(s.correct,0);
    Run.answer(s,-1,'skip');P.commit(m,r,()=>{});assert.deepEqual(m.active.used,[]);
  });
}
test('未提交、超时、教师跳过不占用点名，普通对局共用本班进度',()=>{
  const m=P.create(profile(),{mode:0,name:'甲'}),r=begin();
  until(r.s,Run,'question');P.enter(m,r);Run.answer(r.s,-1,'timeout');P.commit(m,r,()=>{});
  assert.deepEqual(m.active.used,[]);until(r.s,Run,'running');until(r.s,Run,'question');P.enter(m,r);
  answer(r.s,false);P.commit(m,r,()=>{});assert.deepEqual(m.active.used,['甲']);
  const b=P.create(m.active,{mode:1,name:'乙',p2:'丙'});assert.deepEqual(C.available(b.active),['乙','丙','丁','戊','己']);
});
test('最后一人随机配陪赛，不会提前用掉下一轮名额。缺席名单与恢复进度独立',()=>{
  const c=C.profile({...profile(),absent:['戊'],used:['甲','乙','丙','丁']});
  const picked=C.draw(c,2,[],()=>0);assert.deepEqual(picked,['己','甲']);assert.deepEqual(c.used,['甲','乙','丙','丁']);
  c.used=C.markDraw(c,picked);assert.equal(c.used.length,5);assert.deepEqual(C.available(c),[]);
  assert.deepEqual(C.markDraw(c,['丙']),['丙']);assert.deepEqual(C.available({...c,absent:[]}),['戊']);
});
test('分组接力按小组人数对齐，交棒本侧停表，撤回只影响本侧，队友求助不能重复用',()=>{
  const c=C.edit(profile(),'测试班',['甲','乙','丙','丁','戊','己'],['己']);
  const m=P.create(c,{mode:0},{kind:'relay'}),a=begin(),b=begin(Run,8,1);
  assert.deepEqual(m.seats,[['甲','丙'],['乙','丁']]);
  for(const r of [a,b]){until(r.s,Run,'question');P.enter(m,r)}
  assert.ok(P.help(m,a.s));assert.equal(a.s.left,20);assert.equal(b.s.left,12);assert.equal(P.help(m,a.s),false);
  for(const r of [a,b]){answer(r.s,true);P.commit(m,r,()=>{});until(r.s,Run,'running');assert.ok(P.ready(m,r))}
  const elapsed=a.s.elapsedMs;P.advance(m,a,Run,.05,0);assert.equal(a.s.elapsedMs,elapsed);
  assert.ok(P.undo(m,a,()=>{}));assert.equal(a.s.helpUsed,undefined);assert.equal(a.s.student,'甲');
  assert.equal(b.s.student,'丁');assert.deepEqual(m.active.ran,['乙']);assert.equal(b.s.correct,1);
  assert.deepEqual(C.runners({...c,ran:['甲','丙']},0),['戊','甲','丙']);
});
test('满分即胜保留最先提交的选手，快速答错与跳过都不能提前胜出',()=>{
  for(const bad of ['skip','answer','timeout']){
    const m=P.create(profile(),{mode:1,perfect:true,name:'甲',p2:'乙'}),a=begin(Run,1),b=begin(Run,1,1);
    for(const r of [a,b]){until(r.s,Run,'question');P.enter(m,r)}
    if(bad==='answer')answer(a.s,false);else Run.answer(a.s,-1,bad);P.commit(m,a,()=>{});assert.equal(m.perfectWinner,null);
    answer(b.s,true);P.commit(m,b,()=>{});assert.equal(m.perfectWinner,1);
    assert.ok(P.undo(m,b,()=>{}));assert.equal(m.perfectWinner,null);
  }
});
test('通关门槛、80% 和全对分开判定，跳题不能抬高星级，练习和提前结算不授星',()=>{
  assert.deepEqual([0,1,2].map(i=>C.goal(10,i)),[5,6,7]);assert.equal(C.rate(10,6,2),0);
  assert.equal(C.rate(10,7,2),1);assert.equal(C.rate(10,8,2),2);assert.equal(C.rate(10,10,2),3);assert.equal(C.rate(10,10,2,true),0);
  const c=profile(),m=P.create(c,{game:'flight'},{kind:'coop',ranked:false});
  for(const correct of [4,2]){
    const a={correct,n:correct,goal:4,quizPoints:390};C.awards(c,m,[a],[[{student:'甲',reason:'answer',ok:true}]],-1);
  }
  assert.equal(c.stars.flight[0],3);assert.ok(C.unlocked(c,'flight',1));assert.ok(!C.unlocked(c,'dive',1));assert.ok(!C.unlocked(c,'flight',2));
  assert.deepEqual(c.students,[]);assert.deepEqual(c.teams,[]);
});
test('团队和选手积分按实际出场分别计算，早退、无人答对、复习不进入榜单',()=>{
  const c=profile(),m=P.create(c,{game:'run'},{kind:'relay'});
  const entries=[{name:'蓝',correct:2,n:3,quizPoints:250},{name:'红',correct:1,n:2,quizPoints:100}];
  const logs=[[{student:'甲',ok:true,reason:'answer'},{student:'甲',ok:true,reason:'answer'},{student:'丙',ok:false,reason:'answer'}],[{student:'乙',ok:true,reason:'answer'},{student:'丁',ok:false,reason:'timeout'}]];
  C.awards(c,m,entries,logs,0);assert.deepEqual(c.teams.map(t=>t.score),[40,15]);assert.deepEqual(c.students.map(t=>t.score),[20,10,10]);
  const unchanged=JSON.stringify(c);
  C.awards(c,m,entries.map(a=>({...a,early:true})),logs,0);C.awards(c,m,entries.map(a=>({...a,correct:0})),logs,0);
  C.awards(c,{...m,kind:'practice'},entries,logs,0);assert.equal(JSON.stringify(c),unchanged);
  assert.deepEqual(C.leaderboard(c.students).map(v=>v.rank),[1,2,2]);
});
test('多班级打包迁移，同名学生按班级隔离，旧版名单迁移、缺席、控制字符和错误包',()=>{
  const old=C.load(null,['甲','乙'],['甲']);assert.deepEqual(old.classes[0].used,['甲']);
  const a=C.profile({label:'初一',people:['甲'],students:[{name:'甲',score:50}]}),b=C.profile({label:'初二',people:['甲','乙'],absent:['甲']});
  const incoming=C.restore(JSON.parse(JSON.stringify({index:1,classes:[a,b]}))),next=C.merge(old,incoming);
  assert.equal(next.index,2);assert.equal(next.classes[1].students[0].score,50);assert.deepEqual(next.classes[2].students,[]);
  assert.deepEqual(C.present(next.classes[2]),['乙']);assert.equal(C.merge(next,incoming).classes.length,3);
  assert.throws(()=>C.restore({classes:[a,a]}),/同名/);assert.throws(()=>C.restore({classes:[]}),/完整/);
  assert.deepEqual(C.names('甲、乙 甲\n丙，丁'),['甲','乙','丙','丁']);
});
test('匿名讲评按错次合并同题，隐藏姓名，干扰项去重，选项换序后仍可合并',()=>{
  const [a,b]=base.questions,c={...a,options:[...a.options].reverse(),correctIndex:3-a.correctIndex};
  const log=[{student:'学生专属标识',question:b,index:1,reason:'answer'},{question:a,index:0,reason:'answer'},{question:a,index:0,reason:'answer'},{question:a,index:1,ok:true}];
  const rows=C.lessons(C.mistakes(log).concat(C.mistakes([{question:c,index:-1,reason:'skip'}])));
  assert.equal(rows.length,2);assert.equal(rows[0].count,3);assert.equal(rows[0].skips,1);assert.equal(rows[0].wrong.length,1);
  assert.equal(JSON.stringify(rows).includes('学生专属标识'),false);assert.equal(C.lessons([{q:{}},null]).length,0);
});
test('人数不齐且每局轮转多次时，候补也能等量上场',()=>{
  for(const count of [2,3,4,5,8]){
    const c=C.profile({people:['甲','乙','丙','丁','戊']});
    const times=new Map(c.people.map(n=>[n,0]));
    for(let i=0;i<6;i++){
      const m=P.create(c,{game:'run'},{kind:'relay'});
      const turns=[0,1].map(side=>Array.from({length:count},(_,gate)=>P.runner(m,side,gate)));
      for(const name of turns.flat())times.set(name,times.get(name)+1);
      c.ran=C.markRelay(c,turns);
    }
    assert.deepEqual(['甲','丙','戊'].map(n=>times.get(n)),Array(3).fill(count*2));
  }
});
test('末位待抽同学临时换人后仍排在下一题，不能换到缺席者',()=>{
  const c=C.profile({people:['甲','乙','丙'],used:['甲'],absent:['丙']});
  const m=P.create(c,{game:'run'},{kind:'coop',think:0}),r=begin();
  until(r.s,Run,'question');P.enter(m,r);assert.equal(r.s.student,'乙');P.call(m,r.s);assert.equal(r.s.student,'甲');
  answer(r.s,true);P.commit(m,r,()=>{});assert.deepEqual(C.available(m.active),['乙']);
  until(r.s,Run,'running');until(r.s,Run,'question');P.enter(m,r);assert.equal(r.s.student,'乙');
});
test('从未作答的一方不能靠沿途奖励获胜，双方均未答对时不排名',()=>{
  const m=P.create(profile(),{mode:1,name:'甲',p2:'乙'});
  const a={correct:0,points:730,ms:5000},b={correct:1,points:250,ms:8200};
  const absent=[{reason:'timeout'},{reason:'skip'}],played=[{reason:'answer'}];
  assert.equal(P.winner(m,[a,b],[absent,played]),1);assert.equal(P.winner(m,[b,a],[played,absent]),0);
  assert.equal(P.winner(m,[a,a],[played,played]),-1);assert.equal(P.winner(m,[a,b],[played,played]),0);
});
test('同一人有超时也有提交时，团队计入超时，个人只计实际作答',()=>{
  const c=profile(),m=P.create(c,{game:'run'},{kind:'coop'});
  const log=[{student:'甲',reason:'timeout'},{student:'甲',reason:'answer',ok:true}];
  C.awards(c,m,[{name:'全班',goal:2,n:2,correct:1,quizPoints:100}],[log],-1);
  assert.equal(c.students[0].total,1);assert.equal(c.teams[0].total,2);
  assert.deepEqual(C.lessons({length:1}),[]);
});

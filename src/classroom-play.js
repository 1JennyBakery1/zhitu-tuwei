/* 每局固定参赛班级与分队。每一侧独立处理思考、答题、交棒和教师撤回。 */
(function(root,factory){
  const node=typeof module==='object'&&module.exports;
  const api=factory(node?require('./classroom.js'):root.Classroom,node?require('./game-logic.js'):root.Run);
  if(node)module.exports=api;else root.ClassPlay=api;
})(globalThis,function(C,Run){
'use strict';
function create(c,prefs,options={}){
  const kind=options.kind||'race',coop=kind==='coop',relay=kind==='relay',practice=kind==='practice';
  const duel=relay||(kind==='race'&&prefs.mode===1),groups=C.groups(c),size=Math.min(...groups.map(t=>t.length));
  const seats=relay?[0,1].map(i=>C.runners(c,i).slice(0,size)):[];
  const names=coop?[c.label]:relay?c.titles.slice():practice?['复习赛道']:[prefs.name,prefs.p2].slice(0,duel?2:1);
  return {kind,coop,relay,duel,practice,seats,names,game:prefs.game,before:c,active:c,options,stage:options.stage??0,
    ranked:!practice&&(options.ranked??prefs.ranked??true),perfect:duel&&(options.perfect??prefs.perfect??false),
    perfectWinner:null,think:coop?(options.think??8):0,turns:[],settled:false};
}
function runner(m,i,gate){return m.relay?m.seats[i][gate%m.seats[i].length]:m.names[i]}
function call(m,s,designated){
  if(!m.coop||s.phase!=='question')return;
  const pool=C.present(m.active);
  if(designated&&!pool.includes(designated))return;
  // 点击「换人」时允许已上场者临时替答，保留被替换者的待抽资格。
  const poolForSwap=s.student&&pool.length>1?{...m.active,absent:[...m.active.absent,s.student]}:m.active;
  s.student=designated||C.draw(poolForSwap)[0]||'';
  s.thinking=0;
}
function enter(m,r){
  const {s,i}=r;
  if(!r.restoring){
    s.thinking=m.think;s.helped=false;
    if(m.coop){s.student='';if(!s.thinking)call(m,s)}
    else s.student=runner(m,i,s.gate);
  }
  r.restoring=false;
  r.pending=Run.checkpoint(s);
}
function help(m,s){
  if(!m.relay||s.phase!=='question'||s.helpUsed||m.perfectWinner!=null)return false;
  s.helpUsed=s.helped=true;
  if(s.quizLimit){s.quizLimit+=8;s.left+=8}
  return true;
}
function ready(m,r){
  const {s,i}=r;
  if(!m.relay||s.gate>=s.level.gates.length)return false;
  const next=runner(m,i,s.gate);
  s.handoff=s.student!==next;s.student=next;
  return s.handoff;
}
function advance(m,r,engine,dt,dir){
  const {s}=r;
  if(s.handoff||m.perfectWinner!=null)return;
  if(s.phase==='question'&&s.thinking>0){
    s.thinking=Math.max(0,s.thinking-dt);
    if(s.thinking<1e-7){call(m,s);s.events.push('called')}
    return;
  }
  engine.tick(s,dt,dir);
}
// 闯关逐题更新，撤回时重放。双人和接力按整局提交顺序还原两侧进度。
function rotation(m,latest){
  if(!m.relay&&!m.coop)return {...m.before,used:C.markDraw(m.before,m.turns.map(t=>t.name))};
  if(m.relay)return {...m.before,ran:C.markRelay(m.before,[0,1].map(i=>m.turns.filter(t=>t.side===i).map(t=>t.name)))};
  const c=latest?m.active:m.before,turns=latest?[latest]:m.turns;
  let used=c.used;
  for(const turn of turns)used=C.markDraw({...c,used},[turn.name]);
  return {...c,used};
}
function commit(m,r,save){
  const {s,i}=r;
  if(!r.pending||s.attempts.length!==r.pending.count+1)return;
  const a=s.attempts.at(-1);
  r.undo=r.pending;r.pending=null;
  if(a.student&&m.coop){r.undo.state.student=a.student;r.undo.state.thinking=0}
  if(m.perfect&&m.perfectWinner==null&&s.correct===s.level.gates.length){m.perfectWinner=i;m.hold=s.hold}
  if(m.practice||!a.student||!C.submitted(a)||!C.present(m.before).includes(a.student))return;
  if(!m.relay&&!m.coop&&m.turns.some(t=>t.side===i))return;
  const turn={name:a.student,side:i,gate:r.undo.count};
  m.turns.push(turn);m.active=rotation(m,turn);save(m.active);
}
function undo(m,r,save){
  if(m.perfectWinner!=null&&m.perfectWinner!==r.i)return false;
  if(!Run.restoreGate(r.s,r.undo))return false;
  const len=m.turns.length;
  m.turns=m.turns.filter(t=>t.side!==r.i||t.gate!==r.undo.count);
  if(len!==m.turns.length){m.active=rotation(m);save(m.active)}
  r.undo=null;r.pending=null;r.restoring=true;
  if(m.perfectWinner===r.i)m.perfectWinner=null;
  return true;
}
function winner(m,entries,logs){
  if(m.perfectWinner!=null)return m.perfectWinner;
  if(!m.duel||entries.some(e=>e.early)||!entries.some(e=>e.correct))return -1;
  const played=logs.map(log=>log.some(C.submitted));
  if(!played[0]||!played[1])return played.indexOf(true);
  const [a,b]=entries,diff=a.points-b.points||b.ms-a.ms;
  return diff>0?0:diff<0?1:-1;
}
return {create,runner,call,enter,help,ready,advance,commit,undo,winner};
});

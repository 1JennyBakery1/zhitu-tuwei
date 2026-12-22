/* 对局平衡检查。用真实关卡与物理步进模拟，单位均为秒，无需联网或浏览器。 */
'use strict';
const Run=require('../src/game-logic.js'),Flight=require('../src/flight.js');
const {Stages}=Run;
function runLine(s,style){
  const o=s.level.obstacles[s.ob],c=s.level.chips[s.coin];
  let lane=s.laneTarget;
  if(o&&o.z-s.z<19&&o.lanes.includes(lane))lane=o.free;
  else if(style==='perfect'&&c&&c.z-s.z<14&&(!o||o.z>=c.z))lane=c.lane;
  if(lane!==s.laneTarget&&s.turn>=Run.TURN_SECONDS)Run.move(s,Math.sign(lane-s.laneTarget));
  if(s.energy>=20)Run.boost(s);
}
function flyLine(s,style){
  let x=s.boss?.x??0;
  if(style==='steady')x=s.boss?s.boss.x*.65:Math.sin(s.t*1.33)*.61;
  else for(const h of s.hazards){
    if(!h.done&&Math.abs(h.x-x)<=h.r)x=h.x>0?h.x-h.r-.14:h.x+h.r+.14;
  }
  Flight.steer(s,x);
  if(s.energy>=100&&(style==='steady'||!s.boss||s.boss.z<.85))Flight.pulse(s);
}
function simulate(pack,{goal=8,air=false,style='perfect',pace=1.25,tempo=1,seconds=12,delay=style==='steady'?4:3,fps=30,player=0,offset=0}={}){
  if(!Number.isFinite(fps)||fps<20)throw Error('模拟每秒至少应有 20 帧');
  const prepared=Stages.prepare(pack,{goal,seconds,offset}),{plan}=prepared;
  if(!plan.seconds&&style==='idle')throw Error('不限时需要手动作答');
  const engine=air?Flight:Run,dt=1/fps;
  const s=air?Flight.start(prepared,tempo,player):Run.start(Run.makeLevel(prepared,player),tempo,pace);
  const sections=[],limit=Math.ceil((80+(plan.n+1)*(42+(plan.seconds||delay)))*fps);
  let frames=0,actions=0,core=0,battle=0,calls=0;
  while(s.phase!=='done'&&frames++<limit){
    if(s.section===sections.length)sections.push((frames-1)*dt);
    if(style!=='idle'&&s.phase==='question'&&s.elapsedMs-s.askMs+1e-6>=delay*1000){
      const q=s.level.gates[s.gate].question,ok=style==='perfect'||style==='steady'&&s.gate%4!==2;
      Run.answer(s,ok?q.correctIndex:(q.correctIndex+1)%4);
    }
    if(s.phase==='running'){
      actions++;if(s.boss)battle++;
      if(style==='perfect'||style==='steady')(air?flyLine:runLine)(s,style);
    }
    engine.tick(s,dt);
    if(s.events.includes('openCore'))core++;
    if(s.events.includes('gate'))calls++;
    s.events.length=0;
  }
  if(s.phase!=='done'||calls!==plan.n)throw Error(`关卡未正常结束 ${pack.id} ${air?'飞行':'跑酷'} ${plan.n}题`);
  const result=engine.result(s),decimal=n=>Math.round(n*10)/10;
  return {id:pack.id,game:air?'飞行':'跑酷',goal:plan.n,style,pace,correct:result.correct,
    duration:decimal(frames*dt),estimate:Stages.estimate(plan,air,pace,tempo).duration,
    action:decimal(actions*dt),scoreTime:decimal(result.ms/1000),sections:sections.map(decimal),
    length:s.level.finishZ,stars:result.stars,grade:result.grade,hits:s.hits,points:result.points,
    ...(air?{battle:decimal(battle*dt),core,defeated:result.defeated}:{chips:s.chips})};
}
function report(){
  const out=[];
  const range=(group,k)=>[Math.min(...group.map(v=>v[k])),Math.max(...group.map(v=>v[k]))].join('–');
  for(const air of [false,true])for(const goal of [4,8,12,0])for(const style of ['perfect','steady']){
    const group=Run.packs.map(pack=>simulate(pack,{air,goal,style}));
    const first=group[0];
    out.push({玩法:first.game,题数:first.goal,作答:style==='perfect'?'3 秒全对':'4 秒对 75%',首关用时:first.duration,
      全关用时:range(group,'duration'),操作时长:range(group,'action'),三星关数:group.filter(v=>v.stars===3).length,
      击破母舰:air?group.filter(v=>v.defeated).length:'—'});
  }
  console.table(out);
}
if(require.main===module)report();
module.exports={simulate};

(function(){
'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const icons={
 adjust:'M3 6h4m4 0h10M3 18h10m4 0h4M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 star:'m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 18l-6.2 3.1L7 14.2 2 9.3l6.9-1Z', 
 jet:'M12 2c1 0 2 2 2 4v3l8 6v2l-8-3v5l3 2v1l-5-1-5 1v-1l3-2v-5l-8 3v-2l8-6V6c0-2 1-4 2-4Z',
 run:'M14 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0M3 11l4-4 6 1 3 5 5-1M13 8l-4 6 6 3 1 5M9 14l-3 5H2',
 target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 1v6m0 10v6M1 12h6m10 0h6M11 12h2', 
 swap:'M3 8h17L15 3m6 13H4l5 5',
 down:'M5 9l7 7 7-7',prev:'M15 4l-8 8 8 8',next:'M9 4l8 8-8 8',fast:'M4 5l7 7-7 7M13 5l7 7-7 7',
 left:'M11 4l-8 8 8 8M3 12h18',right:'M13 4l8 8-8 8M21 12H3',
 bolt:'M14 1L3 14h8l-1 9 11-14h-8z',close:'M6 6l12 12M18 6L6 18',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',pause:'M6 4h3v16H6zM15 4h3v16h-3z',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 4q7 8 0 16',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6l-6 6',
 settings:'M9 4l1-2h4l1 2 2 1 3 .1 2 4-2 2v2l2 2-2 4h-3l-2 1-1 2h-4l-1-2-2-1H4l-2-4 2-2v-2L2 9l2-4h3zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 one:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2q0-5 8-5t8 5v2Z',
 two:'M12 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 20v-2q0-4 6-4t6 4v2ZM16 4a4 4 0 0 1 0 8m1 2q5 1 5 5v1h-4',
 ghost:'M4 21V11a8 8 0 0 1 16 0v10l-4-3-4 3-4-3zM9 10v2m6-2v2',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 dice:'M4 4q0-1 2-1h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-2 1-2zM8 8v.6m8-.6v.6m-4 3v.6M8 16v.6m8-.6v.6',
 trophy:'M6 3h12v4q0 8-6 8T6 7zM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 3v5m-5 1h10',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14m0 3v.2',
 check:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M7 12l3 3 7-7',gem:'M7 3h10l5 7-10 11L2 10zM2 10h20M12 3l-4 7 4 11 4-11Z'
};
const icon=k=>`<svg class="ico" viewBox="0 0 24 24" fill="${['bolt','pause','one'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-width="${['prev','next','fast'].includes(k)?3.6:2.1}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
function decorate(el){el.querySelectorAll('[data-icon]').forEach(e=>{e.innerHTML=icon(e.dataset.icon);if(e.title)e.setAttribute('aria-label',e.title)})}
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const btn=(a,label,cl='',id='')=>`<button data-act="${a}" class="${cl}" data-id="${esc(id)}">${esc(label)}</button>`;
const key='knowledgeEscape.';
const read=(k,v)=>{try{return JSON.parse(localStorage.getItem(key+k))??v}catch{return v}};
function save(k,v){try{localStorage.setItem(key+k,JSON.stringify(v));return true}catch{notify('浏览器存储空间不足，请先导出课堂包。');return false}}
let prefs={goal:8,seconds:12,offsets:{},game:'run',pace:1.25,pilots:[0,1],sound:true,tempo:1,low:false,name:'',p2:'',mode:0,id:'air0',...read('prefs.v1',{})};
prefs.pilots=[0,1].map(i=>Pilots[prefs.pilots?.[i]]?prefs.pilots[i]:i);
if(![1,1.25,1.45].includes(prefs.pace))prefs.pace=1.25;
if(![0,1,2].includes(prefs.mode))prefs.mode=0;
const flying=()=>prefs.game==='flight',mode=()=>prefs.mode;
if(!Number.isSafeInteger(prefs.goal)||prefs.goal<0)prefs.goal=8;
if(!Stages.durations.includes(prefs.seconds))prefs.seconds=12;
if(![0,1,2].includes(prefs.tempo))prefs.tempo=1;
const optionsFor=p=>({goal:prefs.goal,seconds:prefs.seconds,offset:prefs.offsets[`${p.id}:${prefs.goal}`]||0});
const planFor=p=>Stages.describe(p,optionsFor(p));
function recordKey(p,index=0){
  const {n,available,seconds,offset}=planFor(p);
  const group=(offset+(index===1&&available>n?Math.floor(available/2):0))%available;
  return `v3|${p.id}|${flying()?'flight':'run'+prefs.pace}|${n}|${seconds}|${prefs.tempo}|${group}`;
}
function spanText(t){return t<60?`${t}秒`:Math.floor(t/60)+'分'+(t%60?t%60+'秒':'钟')}
const estimate=plan=>Stages.estimate(plan,flying(),prefs.pace,prefs.tempo);
const limitText=seconds=>seconds?`每题 ${seconds} 秒`:'不限时';
const stageNo=p=>p.stage?String(p.stage).padStart(2,'0'):'＋';
const goals=[4,8,12,0];
function stars(n,won,active=-1){
  const test=i=>Array.isArray(won)?won[i].won:i<won;
  return Array.from({length:n},(_,i)=>`<i class="${test(i)?'won':active===i?'current':''}">${icon('star')}</i>`).join('');
}
function goalText(m,live=false){
  if(m.won)return m.label+' ✓';
  if(m.kind==='boss')return m.label;
  const unit=({correct:'题',chain:'题',chips:'枚',dodge:'次',clean:'次'})[m.kind];
  return m.label+' '+(live?m.value+'/':'')+m.target+(live?'':unit);
}
const remember=()=>save('prefs.v1',prefs);
let banks=read('banks.v2',[]),records=read('records.v1',{}),history=read('history.v1',[]),roster=read('roster.v1',[]),draw=read('draw.v1',[]);
let pack,activePack,sessions=[],paused=false,screen='home',panel='',time=0,lastFrame=0,lastDraw=-1,noticeTimer;
const home=$('#home'),race=$('#race'),sheet=$('#sheet'),content=$('#content');
function notify(msg){let toast=$('#toast');if(sheet.open)sheet.append(toast);else document.body.append(toast);toast.hidden=false;toast.textContent=msg;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>toast.hidden=true,2500)}
function open(title,html,type='',wide=false){
  panel=type;$('#sheetTitle').textContent=title;content.innerHTML=html;sheet.classList.toggle('wide',wide);content.scrollTop=0;
  if(!sheet.open)sheet.showModal();
  $(type==='pause'?'#content [data-act="resume"]':'.close').focus({preventScroll:true});
}
function close(){if(panel==='pilots'){trial=null;stopAudio()}sheet.close();panel='';$('#toast').hidden=true;document.body.append($('#toast'))}
function dismiss(){
  if(panel==='length'&&lengthDraft.settings)return settings(lengthDraft.settings);
  if(screen==='paused')resume();else if(screen==='result')goHome();else close();
}
const sec=ms=>(ms/1000).toFixed(1)+'s';
const fmt=ms=>String(Math.floor(ms/60000)).padStart(2,'0')+':'+(Math.floor(ms/100)%600/10).toFixed(1).padStart(4,'0');
let audio,airFx,runFx;
const uiSounds=new Set();
function stopAudio(){
  airFx?.stop();runFx?.stop();
  for(const node of uiSounds)node.stop();
  uiSounds.clear();
}
function gameSound(method,...args){
  if(!prefs.sound||!window.AudioContext)return;
  try{
    audio??=new AudioContext();
    if(method!=='update'&&audio.state==='suspended')audio.resume();
    const fx=flying()?(airFx??=FlightAudio.create(audio)):(runFx??=RunAudio.create(audio));
    fx[method](...args);
  }catch(error){console.warn('游戏音效暂不可用',error);stopAudio();airFx=runFx=null;prefs.sound=false;iconsSound()}
}
function sound(k){
  if(!prefs.sound||!window.AudioContext)return;
  try{
    audio??=new AudioContext();if(audio.state==='suspended')audio.resume();
    const notes=({gate:[660,880],right:[659,830,988],wrong:[294,196],finish:[523,659,784,1047],exclude:[380]})[k]||[780];
    notes.forEach((hz,i)=>{
      const a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.078;
      a.type=k==='wrong'?'triangle':'sine';a.frequency.value=hz;
      g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.065,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.25);
      a.connect(g);g.connect(audio.destination);a.onended=()=>{uiSounds.delete(a);a.disconnect();g.disconnect()};
      a.start(t);a.stop(t+.26);uiSounds.add(a);
    });
  }catch{}
}
function iconsSound(){$$('.sound').forEach(b=>{b.innerHTML=icon(prefs.sound?'sound':'mute');b.title=prefs.sound?'关闭音效':'开启音效';b.setAttribute('aria-label',b.title)})}
const packs=()=>Run.packs.concat(banks);
function clearRecords(id,scores=records,offsets=prefs.offsets){
  for(const k of Object.keys(scores))if(k.startsWith(`v3|${id}|`)||[id,id+'@1.25',id+'@1.45','flight:'+id].includes(k))delete scores[k];
  for(const k of Object.keys(offsets))if(k.startsWith(id+':'))delete offsets[k];
}
function bestGhost(p){
  const best=records[recordKey(p)];
  const ghost=best?.trail?.length?best:best?.replay;
  return ghost?.trail?.length&&Number.isFinite(ghost.points)&&Number.isFinite(ghost.ms)?ghost:null;
}
const p2PowerKeys='↑、小键盘 8 或右 Shift';
function tips(air){
  if(mode()===2){
    const ghost=bestGhost(pack);
    if(!ghost)return '首次挑战 · 示范影子';
    return `挑战最佳影子 · ${ghost.points} 分 · ${sec(ghost.ms)}`;
  }
  if(mode()===1){
    const action=air?'脉冲':'加速';
    return `<b>P1</b><kbd>A D</kbd><kbd>F</kbd><b>${action}</b>　<b>P2</b><kbd>← →</kbd><kbd>↑</kbd><b>${action}</b>`;
  }
  return air?'<kbd>←</kbd><kbd>→</kbd><b>移动</b><kbd>空格</kbd><b>脉冲</b><kbd>P</kbd><b>暂停</b>':'<kbd>←</kbd><kbd>→</kbd><b>换道</b><kbd>F</kbd><b>加速</b><kbd>P</kbd><b>暂停</b>';
}
function select(id){
  const all=packs();pack=all.find(p=>p.id===id)||all[0];prefs.id=pack.id;
  const plan=planFor(pack),expected=estimate(plan);
  $('#routeName').innerHTML=`<span class="routeIndex"><small>STAGE</small>${stageNo(pack)}</span><span class="routeDesc"><b>${esc(pack.title)}</b><small>${esc(pack.subject)} · ${esc(pack.difficulty)}</small></span>`;
  $('#lengthButton b').innerHTML=`${plan.n} 题 ${icon('adjust')}`;
  $('#lengthButton small').textContent='约 '+spanText(expected.duration);
  $('#lengthButton').setAttribute('aria-label',`对局设置，${plan.n} 题，${limitText(plan.seconds)}，约${spanText(expected.duration)}`);
  const air=flying();
  home.classList.toggle('air',air);$('#keyart').hidden=air;
  $('.launch b').textContent=air?'起飞迎战':'开始挑战';
  $$('[data-game]').forEach(b=>{const on=b.dataset.game===(air?'flight':'run');b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
  const hero=Pilots[prefs.pilots[0]];
  const art=$('#keyart img');if(art.getAttribute('src')!==hero.image)art.src=hero.image;
  const partner=$('#keyart .partner'),duel=mode()===1&&!air;
  $('#keyart').classList.toggle('pair',duel);partner.hidden=!duel;
  if(duel&&partner.getAttribute('src')!==Pilots[prefs.pilots[1]].image)partner.src=Pilots[prefs.pilots[1]].image;
  $('.portrait').style.backgroundImage=`url("${hero.image}")`;
  $('.changePilot span').textContent=air?'换战机':'换角色';
  const lineup=prefs.pilots.map(i=>air?Aircraft.models[i].name:Pilots[i].name);
  $('.changePilot b').textContent=mode()===1?lineup.join(' / '):air?hero.name+' · '+lineup[0]:hero.name;
  $('#nick').textContent=mode()===1?[prefs.name||'P1',prefs.p2||'P2'].join(' × '):prefs.name||'小飞行员';
  $$('[data-mode]').forEach(b=>{let on=+b.dataset.mode===prefs.mode;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
  $('#tips').innerHTML=tips(air);
  document.body.classList.toggle('low',prefs.low);iconsSound();lastDraw=-1;
}
// 只在持续掉帧时减少跑道像素。题目、分数和输入始终保持正常精度。
let runQuality=0,measuredFrames=0,lateFrames=0;
function adaptRun(dt){
  if(prefs.low||runQuality===2||dt<=0||!sessions.some(r=>r.s.phase==='running'))return;
  if(dt>.024)lateFrames++;
  if(++measuredFrames<48)return;
  if(lateFrames>=12){
    runQuality++;
    for(const r of sessions)Scenery.fit(r.canvas,false,runQuality,sessions.length);
    lastDraw=-1;
  }
  measuredFrames=lateFrames=0;
}
function fit(){
  if(panel==='pilots')Scenery.fit($('#trial'),prefs.low);
  if(screen==='home')Scenery.fit($('#scene'),prefs.low);
  else for(const r of sessions){
    Scenery.fit(r.canvas,prefs.low,r.s.flight?null:runQuality,sessions.length);
    const top=r.el.getBoundingClientRect().top;
    const bottom=Math.max(...['.progress','.stats'].map(k=>r.at(k).getBoundingClientRect().bottom));
    r.el.style.setProperty('--after-hud',Math.ceil(bottom-top)+'px');
  }
  lastDraw=-1;
}
function goHome(){stopAudio();close();screen='home';paused=false;sessions=[];race.replaceChildren();race.hidden=true;home.hidden=false;select(prefs.id);fit()}
function demo(level){const d=Run.start(level,prefs.tempo,prefs.pace);while(d.phase!=='done'){
  const o=level.obstacles[d.ob];if(o&&o.z-d.z<8&&o.lanes.includes(d.laneTarget)&&d.turn>=.15){Run.move(d,Math.sign(o.free-d.laneTarget))}
  if(d.phase==='question'&&d.elapsedMs-d.askMs>=5000)Run.answer(d,level.gates[d.gate].question.correctIndex);Run.tick(d,.05);d.events.length=0;
}return d.trail}
function start(p=pack){
  runQuality=measuredFrames=lateFrames=0;
  p=Stages.prepare(p,optionsFor(p));
  release();close();$('#toast').hidden=true;home.hidden=true;race.hidden=false;screen='race';paused=false;sessions=[];race.replaceChildren();activePack=p;
  const air=flying(),duel=mode()===1;race.classList.toggle('duel',duel);
  for(let i=0;i<(duel?2:1);i++){
    const s=air?Flight.start(p,prefs.tempo,i):Run.start(Run.makeLevel(p,i),prefs.tempo,prefs.pace),level=s.level,el=$('#track').content.firstElementChild.cloneNode(true);el.dataset.index=i;race.append(el);decorate(el);
    const at=k=>el.querySelector(k);
    const name=(i?prefs.p2:prefs.name)||(duel?'选手 '+(i+1):'小飞行员');
    const ghost=mode()===2?(bestGhost(p)||(air?Flight.demo(p,prefs.tempo):{trail:demo(level),demo:true})):null;
    const r={el,s,i,name,at,variant:prefs.pilots[i],canvas:at('canvas'),quiz:at('.quiz'),ghost,cache:{},until:0};sessions.push(r);
    el.dataset.pilot=Pilots[r.variant].name;
    if(air)el.dataset.aircraft=Aircraft.models[r.variant].name;
    at('.who').textContent=(duel?`P${i+1} · `:'')+(air?Aircraft.models[r.variant].name+' · ':'')+name;
    at('.meter').classList.toggle('dense',level.gates.length>10);
    at('.meter').insertAdjacentHTML('beforeend',level.gates.map((g,k)=>k%Math.ceil(level.gates.length/25)===0||g.section!==level.gates[k+1]?.section?`<i data-gate="${k}" class="${g.section!==level.gates[k+1]?.section?'boundary':''}" style="left:${100*g.z/level.finishZ}%"></i>`:'').join(''));
    at('.distance').innerHTML='<span></span><b></b>';at('.distance span').textContent=duel?`P${i+1} 航线`:level.title;
    r.powerKey=i?'↑':air&&!duel?'空格或 F':'F';
    at('.power').title=`${air?'释放脉冲':'使用能量加速'}（${i?p2PowerKeys:r.powerKey}）`;
    if(air){initFlight(r);update(r);continue}
    let x=0,y=0,contact=null;
    // 跟踪本分屏起始的触点，避免第二个手指改变另一位选手的车道。
    el.addEventListener('touchstart',e=>{
      if(e.target.closest('button,.quiz')||s.phase!=='running'||contact!==null)return;
      const a=e.changedTouches[0];contact=a.identifier;x=a.clientX;y=a.clientY;
    },{passive:true});
    el.addEventListener('touchmove',e=>{
      if(paused||s.phase!=='running')return;
      const a=Array.from(e.changedTouches).find(t=>t.identifier===contact);if(!a)return;
      const dx=a.clientX-x;if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(a.clientY-y)){Run.move(s,Math.sign(dx));x=a.clientX;y=a.clientY}
    },{passive:true});
    for(const evt of ['touchend','touchcancel'])el.addEventListener(evt,e=>{if(Array.from(e.changedTouches).some(t=>t.identifier===contact))contact=null},{passive:true});
    flash(r,matchMedia('(pointer:coarse)').matches?'左右滑动换道，收集金色碎片':duel?`${i?'← →':'A D'} 换道 · ${r.powerKey} 加速`:ghost?(ghost.demo?'追赶示范影子':'追赶最佳影子'):'← → 换道，收集金色碎片',2.6);
    update(r);
  }
  iconsSound();fit();gameSound('launch');lastFrame=performance.now();
}
// 飞行输入按局保存。拖拽取战机所在高度的水平坐标，按住方向键可连续移动。
function initFlight(r){
  const {el,s,at}=r;
  el.classList.add('airborne');r.directions=new Map();
  at('.numbers i').innerHTML=icon('target');at('.numbers i').title='击落敌机';
  const duel=mode()===1;
  el.querySelectorAll('.steer').forEach((b,i)=>{b.title=i?'向右飞行':'向左飞行';b.setAttribute('aria-label',b.title)});
  if(r.ghost){
    r.ghostName=r.ghost.demo?'示范影子':'最佳影子';
    at('.stats').insertAdjacentHTML('beforeend',`<div class="ghostGoal">${icon('ghost')}<span>${r.ghostName}</span><b>${r.ghost.points} 分</b></div>`);
  }
  at('.progress').insertAdjacentHTML('beforeend','<div class="squadInfo"><span></span><b></b></div>');
  function point(e){
    const box=el.getBoundingClientRect();
    Flight.steer(s,(e.clientX-box.left-box.width/2)/AirView.dragWidth(box.width,box.height));
  }
  el.addEventListener('pointerdown',e=>{
    if(s.phase!=='running'||paused||s.exit||e.button!==0||e.target.closest('button,.quiz')||r.drag!=null)return;
    r.drag=e.pointerId;el.setPointerCapture(e.pointerId);point(e);
  });
  el.addEventListener('pointermove',e=>{if(!paused&&r.drag===e.pointerId)point(e)});
  for(const event of ['lostpointercapture','pointerup','pointercancel'])el.addEventListener(event,e=>{
    if(r.drag===e.pointerId)r.drag=null;
    r.directions.delete(e.pointerId);
  });
  const touch=matchMedia('(pointer:coarse)').matches;
  r.pulseLabel=duel&&!touch?`释放脉冲 · ${r.powerKey}`:'释放脉冲';
  const hint=touch?'拖动战机 · 点闪电释放脉冲':duel?`${r.i?'← →':'A D'} 移动 · ${r.powerKey} 脉冲`:'← → 移动 · 自动开火 · 躲开红区';
  if(!r.ghost)flash(r,hint,2.6);
}
function clearFlightInput(r){if(r.directions){r.directions.clear();r.drag=null;r.s.goal=r.s.x}}
function flightHud(r,change){
  const {s,at}=r,b=s.boss;
  change('.coins',s.kills);
  change('.distance span',b?(b.open?'核心暴露':b.name):s.gate===s.level.gates.length?'母舰接近':s.missions[s.section].name);
  change('.distance b',b?`装甲 ${Math.ceil(100*b.hp/b.max)}%`:`答题 ${s.gate} / ${s.level.gates.length}`);
  at('.meter b').style.width=100*(b?b.hp/b.max:Math.min(1,s.t/s.level.finishZ))+'%';
  if(b&&!r.cache.boss){r.cache.boss=true;r.el.classList.add('bossFight');at('.meter').querySelectorAll('i').forEach(el=>el.remove())}
  change('.squadInfo span',`僚机 ${s.wing} / 4`);
  change('.squadInfo b',b?`剩 ${Math.ceil(s.remaining)} 秒`:s.over?'火力增强':s.twin?'双管主炮':'自动开火');
  const power=Math.floor(s.energy);
  if(r.cache.energy!==power){r.cache.energy=power;at('.power span').style.width=power+'%';at('.power').classList.toggle('ready',power===100)}
  change('.power b',power===100?r.pulseLabel:`脉冲 ${power}%`);
}
function flash(r,msg,d=1,bad=false){const b=r.at('.effect');b.classList.toggle('bad',bad);b.textContent=msg;r.until=time+d}
function drive(r,d,key){
  if(!r||paused||r.s.phase!=='running')return;
  if(r.s.flight){
    if(r.s.exit)return;
    if(d){if(key!=null)r.directions.set(key,d);Flight.steer(r.s,r.s.goal+d*.115)}
    else if(!Flight.pulse(r.s))flash(r,'击落敌机或躲开红区可充能');
    return;
  }
  if(d)Run.move(r.s,d);else if(!Run.boost(r.s))flash(r,'再收集 '+(20-r.s.energy)+' 枚碎片',.9)}
function quiz(r){
  const {s,el}=r,box=r.quiz,q=s.level.gates[s.gate].question,feedback=s.phase==='feedback',a=s.attempts.at(-1);
  if(!feedback&&box.hidden){
    box.classList.remove('quick');box.hidden=false;box.innerHTML=`<div class="quizhead"><span>${s.flight?'空中补给':'知识门'} ${s.gate+1} / ${s.level.gates.length}</span><div class="timer"><b></b></div><strong></strong></div><h2>${esc(q.prompt)}</h2><div class="answers">${q.options.map((v,k)=>`<button data-answer="${k}"><i>${r.i?(k+7)%10:k+1}</i><span>${esc(v)}</span></button>`).join('')}</div><div class="explain"></div>`;
    box.scrollTop=0;r.cache['.quizhead strong']=null;
  }
  box.querySelectorAll('[data-answer]').forEach((b,k)=>{b.disabled=feedback||s.removed.includes(k);b.classList.toggle('removed',s.removed.includes(k));b.classList.toggle('good',feedback&&k===q.correctIndex);b.classList.toggle('bad',feedback&&!a.ok&&k===a.index&&a.reason!=='exclude')});
  const hint=box.querySelector('.explain');
  const nextStage=s.level.gates[s.gate+1]?.section;
  const chapter=nextStage!=null&&nextStage!==s.section?s.missions[nextStage]:null;
  if(feedback){
    box.classList.toggle('quick',a.quick);
    const msg=a.ok?`${a.quick?'闪电快答！':'答对了！'} +${a.points} 分 · −1 秒 · ${s.combo} 连对`:a.reason==='skip'?'已跳过，不计分':({timeout:'时间到',exclude:'排除了正确项',answer:'答错了'})[a.reason]+' · +2 秒';
    hint.innerHTML=`<b class="${a.ok?'goodText':'badText'}">${msg}</b>　${a.ok?'':'正确答案 '+esc(q.options[q.correctIndex])+'。'}${esc(q.explanation)}`;
    if(chapter)hint.insertAdjacentHTML('beforeend',`<div class="nextTask">${icon('star')} 下一段　${chapter.name} · ${goalText(chapter)}</div>`);
    if(box.scrollHeight>box.clientHeight+4)box.scrollTop=box.scrollHeight;
  }else hint.textContent=`${r.i?'7 / 8 / 9 / 0':'1 / 2 / 3 / 4'} 选答案 · 右键或长按排除（剩 ${2-s.removed.length} 次，每次 +1 秒）`;
}
function update(r){
  const {s,at}=r,level=s.level;
  if(s.elapsedMs)gameSound('update',s,r.variant,sessions.length===2?r.i:undefined);
  for(let e of s.events){
    if(s.flight&&['gate','right','wrong','exclude'].includes(e))sound(e);
    if(e==='hit')flash(r,s.flight?'受击  +1.8 秒':'撞击  +1.8 秒',.9,true);
    if(e==='ready')flash(r,`脉冲就绪 · 点闪电或按 ${r.powerKey}`,1.2);
    if(e==='openCore')flash(r,'核心暴露 · 跟紧弱点！',1.65);
    if(e==='boss')flash(r,'母舰来袭 · 对准核心伤害更高',1.9,true);
    if(e==='pulse'||e==='comboPulse'){flash(r,e==='pulse'?'脉冲释放！':`${s.combo} 连对 · 全屏脉冲！`,1.2)}
    if(e==='victory'||e==='escape'){clearFlightInput(r);at('.controls').hidden=true;flash(r,e==='victory'?'母舰击破！':'母舰撤离',1.4)}
    if(e==='boost')flash(r,'能量冲刺！');
    if(e==='coin'&&s.energy===20)flash(r,matchMedia('(pointer:coarse)').matches?'能量就绪 · 点下方闪电冲刺':`能量就绪 · ${r.powerKey} 冲刺`,1.4);
    if(e==='gate'){clearFlightInput(r);r.until=0;at('.effect').textContent='';at('.controls').hidden=true;quiz(r)}
    if(['right','wrong','exclude'].includes(e)&&s.phase!=='running')quiz(r);
    if(e==='resume'){r.quiz.hidden=true;at('.controls').hidden=false;let a=s.attempts.at(-1);if(a.ok){
      const text=s.flight?(s.arrivalPulse?'连对脉冲 · 母舰进场时释放':s.correct>4?'满编 · 火力增强':`僚机 +1${s.combo===2?' · 双管主炮':` · 编队 ${s.wing+1} 架`}`):`${a.quick?'闪电快答':'答对了'} · 冲刺 ${a.seconds} 秒`;
      flash(r,text,1.4);
    }}
    if(e==='finish'){at('.effect').textContent='';r.quiz.hidden=true;at('.controls').hidden=true;at('.wait').hidden=sessions.length<2;at('.wait').innerHTML=`<strong>${s.flight?(s.defeated?'母舰击破':'母舰撤离'):'已抵达终点'}</strong>等待另一位选手…`}
  }
  s.events.length=0;
  const change=(sel,val)=>{if(r.cache[sel]!==val){r.cache[sel]=val;at(sel).textContent=val}};
  if(time>=r.until&&r.until){at('.effect').textContent='';r.until=0}
  change('.clock',fmt(Run.time(s)));change('.correct',s.correct+'/'+level.gates.length);
  const task=s.missions[s.section],mark=s.missions.reduce((mask,v,i)=>mask|(Number(v.won)<<i),0);
  if(r.cache.section!==s.section||r.cache.mark!==mark){
    r.cache.section=s.section;r.cache.mark=mark;
    at('.stars').innerHTML=stars(s.missions.length,s.missions,s.section);
    at('.mission').classList.toggle('complete',task.won);
    at('.mission').title=task.name+' · '+goalText(task);
    at('.mission').setAttribute('aria-label',`${task.name}，已得 ${s.missions.filter(m=>m.won).length} 颗星`);
    at('.progress').dataset.section=s.section;
    r.el.dataset.section=s.section;
  }
  change('.mission b',goalText(task,true));
  if(s.flight)flightHud(r,change);else{
  change('.distance span',task.name);
  change('.coins',s.chips);
  const meters=Math.floor(s.z);
  if(r.cache.meters!==meters){
    r.cache.meters=meters;change('.distance b',meters+' / '+level.finishZ+' m');
    at('.meter b').style.width=s.z/level.finishZ*100+'%';
  }
  if(r.cache.energy!==s.energy){r.cache.energy=s.energy;at('.power span').style.width=Math.min(100,5*s.energy)+'%';at('.power').classList.toggle('ready',s.energy>=20)}
  change('.power b',s.boost>0?`冲刺 ${s.boost.toFixed(1)}s`:s.energy>=20?`加速 ×${Math.floor(s.energy/20)} · ${r.powerKey}`:`能量 ${s.energy} / 20`);
  }
  if(r.cache.gate!==s.gate){r.cache.gate=s.gate;r.el.querySelectorAll('.meter i').forEach(b=>b.classList.toggle('passed',+b.dataset.gate<s.gate))}
  if(!r.quiz.hidden){
    change('.quizhead strong',s.quizLimit?s.left.toFixed(1)+'s':'不限时');
    at('.timer').classList.toggle('noLimit',!s.quizLimit);
    if(s.quizLimit&&r.cache.left!==s.left){r.cache.left=s.left;at('.timer b').style.width=s.left/s.quizLimit*100+'%'}
    at('.quizhead strong').classList.toggle('urgent',s.left<3);
  }
  if(r.ghost){
    r.shadow=s.flight?Flight.ghostAt(r.ghost,s.t):Run.ghostAt(r.ghost.trail,s.elapsedMs);
    if(s.flight&&!r.shadow)change('.ghostGoal span','影子完赛');
  }
}
function loop(ms){
  const dt=Math.min(.05,Math.max(0,(ms-lastFrame)*.001));lastFrame=ms;
  if(!paused)time+=dt;
  if(screen==='race'){
    if(!sessions[0].s.flight)adaptRun(dt);
    for(let r of sessions){
      if(r.s.flight){let dir=0;for(const d of r.directions.values())dir+=d;Flight.tick(r.s,dt,Math.sign(dir))}
      else Run.tick(r.s,dt);
      update(r);
    }
    if(sessions.every(r=>r.s.phase==='done'))settle();
  }
  const refresh=lastDraw<0,interval=screen==='home'&&panel!=='pilots'?(prefs.low?125:33):prefs.low&&flying()?32:0;
  if(refresh||(!paused&&ms-lastDraw>=interval)){
    lastDraw=ms;
    if(panel==='pilots')renderTrial(time);
    else if(screen==='home'&&flying())AirView.menu($('#scene'),prefs.pilots[0],pack.theme,time,prefs.low,mode()===1?prefs.pilots[1]:undefined);
    else if(screen==='home')Scenery.render($('#scene'),{t:time,theme:pack.theme,low:prefs.low});
    else for(const r of sessions){
      if(r.s.flight)AirView.render(r.canvas,r.s,r.variant,prefs.low,r.shadow);
      else{
        // 选项和倒计时由 DOM 更新。答题、反馈及等待对手时复用已冻结的赛道。
        const still=r.s.phase!=='running';
        if(still&&r.still&&!refresh&&r.canvas._sky)continue;
        r.still=still;
        Scenery.render(r.canvas,{state:r.s,t:time,ghost:r.shadow,theme:r.s.level.theme,low:prefs.low||runQuality===2,variant:r.variant});
      }
    }
  }
  requestAnimationFrame(loop);
}
function pause(){if(screen!=='race')return;release();stopAudio();sessions.forEach(clearFlightInput);screen='paused';paused=true;
  const qs=sessions.filter(r=>r.s.phase==='question');
  open('已暂停',`<div class="stack pauseMenu">${btn('resume','继续挑战')}${qs.map(r=>btn('skip',(sessions.length===2?'P'+(r.i+1)+' · ':'')+'跳过异常题','',''+r.i)).join('')}${btn('restart','重新开始')}${btn('finish','提前结算')}${btn('home','回到首页')}</div><p class="hint"><b>↑ ↓ 选择　回车确认　Esc 继续</b><br>跳过的题不参与正确率计算。提前结算会保留本次记录，不更新个人最佳。</p>`,'pause');
}
function movePauseFocus(step){
  const buttons=$$('#content .pauseMenu button:enabled');
  const i=buttons.indexOf(document.activeElement);
  const next=i<0?(step>0?buttons[0]:buttons.at(-1)):buttons[(i+step+buttons.length)%buttons.length];
  next.focus({preventScroll:true});
  next.scrollIntoView({block:'nearest'});
}
function resume(){if(screen!=='paused')return;close();paused=false;screen='race';lastFrame=performance.now()}
function review(s){
  return s.attempts.map((a,k)=>{let q=a.question;return `<div class="review"><b class="${a.ok?'goodText':'badText'}">${k+1}. ${a.ok?'答对':({skip:'跳过',timeout:'超时',exclude:'排除正确项',answer:'答错'})[a.reason]}</b>　${esc(q.prompt)}<p>正确答案　<b>${esc(q.options[q.correctIndex])}</b>　${a.index>=0&&!a.ok&&a.reason==='answer'?'你的答案　'+esc(q.options[a.index]):''}</p><p class="hint">${esc(q.explanation)}　${a.spent.toFixed(1)} 秒 · ${a.points} 分</p></div>`}).join('')||'<p class="hint">还没有完成题目。</p>';
}
const lead=(a,b)=>a.points-b.points||b.ms-a.ms;
// 相同题数、题组、限时、反馈档和跑速才能回放。轨迹挤满空间时只清理较旧的回放，保留成绩。
function storeRecords(){
  const attempt=()=>{try{localStorage.setItem(key+'records.v1',JSON.stringify(records));return true}catch{return false}};
  if(attempt())return true;
  const recent=Object.entries(records).filter(([id,v])=>id.startsWith('v3|')&&(v.trail||v.replay))
    .sort(([,a],[,b])=>(a.savedAt||0)-(b.savedAt||0));
  for(const [,v] of recent){delete v.trail;delete v.replay;if(attempt())return true}
  return save('records.v1',records);
}
function saveBest(entries){
  if(activePack.retry||entries.some(a=>a.early))return;
  const winners=new Map(),counts=new Map();
  sessions.forEach((r,i)=>{
    if(r.s.attempts.some(a=>a.reason==='skip'))return;
    const id=recordKey(activePack,i),prev=winners.get(id);
    if(prev===undefined||lead(entries[i],entries[prev])>0)winners.set(id,i);
    counts.set(id,Math.max(counts.get(id)||0,entries[i].stars));
  });
  for(const [id,i] of winners){
    const prev=records[id],a=entries[i],r=sessions[i];
    const maxStars=Math.max(counts.get(id),prev?.maxStars||0);
    r.isBest=!prev||lead(a,prev)>0;
    if(r.isBest)records[id]={...a,maxStars,savedAt:Date.now(),variant:r.variant,trail:r.s.trail};
    else{
      prev.maxStars=maxStars;
      if(!prev.trail&&(!prev.replay||lead(a,prev.replay)>0)){
        prev.savedAt=Date.now();prev.replay={points:a.points,ms:a.ms,variant:r.variant,trail:r.s.trail};
      }
    }
  }
  if(winners.size)storeRecords();
}
function stageReport(s,a){
  const details=s.missions.map((m,i)=>`<div class="${m.won?'achieved':''}"><i>${icon('star')}</i><b>${m.name}</b><small>${i>s.section?'尚未到达':m.kind==='boss'?(m.won?'击破母舰':a.early?'未完成':'母舰撤离'):m.label+' '+m.value+'/'+m.target}</small></div>`).join('');
  return `<div class="row between stageInfo"><b>阶段星 ${a.stars} / ${a.possible}</b><small>实际用时 ${sec(a.actualMs)} · ${a.goal} 题 · ${limitText(a.seconds)}</small></div><div class="stageDetails">${details}</div>`;
}
function ghostSummary(r,a){
  const g=r.ghost;
  if(!g||!a.flight||a.early||r.s.attempts.some(v=>v.reason==='skip'))return '';
  const diff=a.points-g.points,delta=lead(a,g);
  const outcome=delta>0?'战胜':delta<0?'未超越':'战平';
  const margin=diff?`${diff>0?'领先':'落后'} ${Math.abs(diff)} 分`:delta?`同分，用时${delta>0?'更短':'更长'}`:'同分同用时';
  return `<p class="ghostResult">${icon('ghost')}${outcome}${r.ghostName} · ${margin}<small>${g.points} 分 · ${sec(g.ms)}</small></p>`;
}
function settle(){
  stopAudio();close();screen='result';paused=true;lastDraw=-1;
  if(sessions.every(r=>!r.s.early)) {if(flying())sound('finish');else gameSound('finish')}
  const playedAt=Date.now(),date=new Date(playedAt).toLocaleString('zh-CN',{hour12:false});
  const entries=sessions.map(r=>({...(r.s.flight?Flight.result(r.s):Run.result(r.s)),name:r.name,pilot:Pilots[r.variant].name,pace:r.s.flight?null:prefs.pace,title:activePack.title,playedAt,date,mode:(r.s.flight?'飞行突围 · ':'')+['单人','双人 P'+(r.i+1),'影子'][mode()]}));
  const prev=records[recordKey(activePack)];
  if(entries.length===2){
    const {offset,available}=activePack.plan;
    entries[1].offset=(offset+Math.floor(available/2))%available;
  }
  saveBest(entries);
  const result=entries.map((a,i)=>{
    const r=sessions[i],s=r.s;
    r.errors=s.attempts.filter(a=>!a.ok&&a.reason!=='skip').map(a=>a.question);
    const best=r.isBest;
    const breakdown=a.flight?`击落 ${s.kills*5} + 母舰 ${s.defeated?250:0}`:`碎片 ${s.chips*10}`;
    const stats=a.flight?[['击落',a.kills],['受击',a.hits]]:[['碎片',a.chips],['碰撞',a.hits]];
    history.unshift(a);
    return `<div class="block"><div class="row between"><b>${entries.length===2?`P${i+1} · `:''}${esc(a.name)} · ${esc(a.title)}</b>${best?'<span class="tag warm">新纪录</span>':''}</div><div class="scorecard"><span class="grade">${a.grade}</span><div><strong class="points">${a.points}</strong> 分<div class="hint">答题 ${s.quizPoints} + ${breakdown} + 时间 ${a.bonus}</div></div></div><div class="summary">${[['计分用时',sec(a.ms)],['答对',a.correct+'/'+a.n],...stats].map(([l,v])=>`<span><small>${l}</small><strong>${v}</strong></span>`).join('')}</div>${stageReport(s,a)}<div class="row">${a.badges.map(b=>`<span class="tag">${b}</span>`).join('')}${r.errors.length?btn('retry',`错题重练 (${r.errors.length})`,'',i):''}</div>${a.flight?ghostSummary(r,a):mode()===2&&prev?`<p class="hint">上次最佳 ${prev.points} 分 · ${sec(prev.ms)}</p>`:''}<details style="margin-top:1em" ${sessions.length===1?'open':''}><summary>逐题回顾</summary>${review(s)}</details></div>`;
  }).join('');
  history=history.slice(0,30);save('history.v1',history);
  let title=entries.some(a=>a.early)?'提前结算':entries[0].flight?(entries[0].defeated?'突围成功 · 母舰击破':'飞行结束 · 母舰撤离'):'挑战完成';
  if(entries.length===2&&!entries.some(a=>a.early)){const delta=lead(entries[0],entries[1]);title=delta?'P'+(delta>0?1:2)+' 获胜':'平局'}
  const sameSubject=Run.packs.filter(p=>p.subject===activePack.subject);
  const next=activePack.builtin&&sameSubject.find(p=>p.stage===activePack.stage+1);
  const canSwap=!activePack.retry&&activePack.plan.available>activePack.plan.n;
  const isLast=activePack.builtin&&!next;
  const onward=next?btn('nextLesson',`下一关 · ${next.title}`,'primary',next.id):isLast?btn('moreSubjects','选择新章节','primary'):'';
  const news=isLast&&!entries.some(a=>a.early)?`<p class="chapterEnd">已到达${esc(activePack.subject)}第 8 关终点。可选择新章节，或${canSwap?'换一组题继续练习':'再来一局刷新成绩'}。</p>`:'';
  open(title,`<div class="row end resultNav">${btn('home','回到首页')}${btn('csv','导出成绩')}${btn('restart','再来一局',onward?'':'primary')}${canSwap?btn('anotherSet','换一组题'):''}${onward}</div>${news}<div class="${entries.length===2?'podium':''}">${result}</div>`,'result',entries.length===2);
}
// 本地课堂工具，用户文本只作为文本或转义后的属性值使用。
let trial;
function choosePilot(){
  const duel=mode()===1;
  trial={flight:flying()?Flight.start(pack):null,picks:prefs.pilots.slice(),player:0,action:0,start:time,last:time,a:0,z:0,level:{gates:[],obstacles:[],chips:[],finishZ:Infinity}};
  open(flying()?'选择专属战机':'选择角色',`<div class="pilotLayout ${flying()?'hangar':''}"><div class="lineup">${duel?`<div class="pickPlayer">${btn('selectPlayer','P1','','0')}${btn('selectPlayer','P2','','1')}</div>`:''}
    <div class="squad">${Pilots.map((h,i)=>`<button class="candidate" style="--tone:${h.color}" data-act="setPilot" data-id="${i}">${flying()?`<canvas class="modelShot" width="396" height="280" data-model="${i}"></canvas>`:''}<img src="${h.image}" draggable="false" alt=""><span><b>${h.name}</b><small>${flying()?Aircraft.models[i].name:h.kind}</small></span><i>${icon('check')}</i></button>`).join('')}</div></div>
    <div class="demo"><div class="tryTrack"><canvas id="trial"></canvas><b id="demoTitle"></b></div><div class="tryModes">${(flying()?['单机','编队','强化']:['跑步','冲刺','闪电快答']).map((v,i)=>btn('previewMove',v,'',i)).join('')}</div></div></div>
    <div class="row between"><small class="grow">${duel?'点 P1、P2 分别选人。':''}${flying()?'点选战机试听炮声。四架战机的伤害和速度相同。':'点选角色或动作试听。'+Run.QUICK_SECONDS+' 秒内答对触发金色冲刺。'}</small>${btn('savePilots','确认选择','primary')}</div>`,'pilots',true);
  if(flying())$$('.modelShot').forEach(el=>Aircraft.draw(el.getContext('2d'),+el.dataset.model,198,136,2.39,0,false,0,true));
  trial.canvas=$('#trial');Scenery.fit(trial.canvas,prefs.low);updateTrial();
}
function updateTrial(){
  const {player,picks,action}=trial,h=Pilots[picks[player]];
  const ship=Aircraft.models[picks[player]];
  $('#demoTitle').textContent=flying()?ship.name+' · '+ship.weapon:h.name+' · '+h.kind;
  for(const [name,active] of [['selectPlayer',player],['setPilot',picks[player]],['previewMove',action]]){
    $$(`[data-act="${name}"]`).forEach((el,i)=>{
      el.setAttribute('aria-pressed',String(i===active));el.classList.toggle('active',i===active);
      if(name==='selectPlayer')el.textContent=`P${i+1} · ${Pilots[picks[i]].name}`;
    });
  }
  renderTrial(time);
}
function renderTrial(t){
  const {canvas,level,picks,player,action,start,last}=trial;
  if(trial.flight){
    const f=trial.flight;Flight.preview(f,Math.min(.05,t-last),action);trial.last=t;
    AirView.render(canvas,f,picks[player],prefs.low);return;
  }
  const dt=Math.min(.05,t-last),rush=action?1:0;
  trial.a+=dt*(10.3+3.45*rush)*Math.sqrt(prefs.pace);trial.z+=dt*(9.2+3.9*rush)*prefs.pace;trial.last=t;
  const s={phase:'running',level,step:trial.a,lean:0,stun:0,playerX:0,z:trial.z,gate:0,ob:0,coin:0,rush,boost:rush,quick:action===2?1:0,pulse:rush*Math.max(0,1-((t-start)%2.6)*1.85),pickup:0};
  Scenery.render(canvas,{state:s,preview:true,t,theme:pack.theme,variant:picks[player],low:prefs.low});
}
function courseList(subject){
  const all=packs(),topics=['全部','数学','语文','英语','科学'];
  if(banks.length)topics.push('自定义');
  if(!topics.includes(subject))subject='全部';
  const items=subject==='全部'?all:all.filter(p=>p.subject===subject);
  const tabs=`<div class="subjectTabs">${topics.map(t=>btn('subject',t,t===subject?'active':'',t)).join('')}</div>`;
  return {items,all,tabs:tabs+`<p class="hint">${items.length} 关 · ${items.reduce((n,p)=>n+p.questions.length,0)} 题</p>`};
}
function levels(subject=pack.subject){
  const {items,tabs}=courseList(subject);
  const cards=items.map(p=>{
    const plan=planFor(p),est=estimate(plan),best=records[recordKey(p)],possible=plan.n<3?1:3;
    const extra=flying()?`巡航 ${Math.round(est.finishZ)} 秒`:`${est.finishZ} 米`;
    return `<button data-act="choose" data-id="${esc(p.id)}" class="stageCard ${p.id===pack.id?'active':''}">
      <span class="stageNumber" data-tier="${plan.tier}">${stageNo(p)}</span><span class="grow"><b>${esc(p.title)}</b>
      <small>${subject==='全部'?esc(p.subject):esc(p.difficulty)} · ${Stages.feature(plan,flying())} · ${extra}</small></span>
      <span class="stageRecord"><span class="stars" aria-label="最佳 ${best?.maxStars||0} 星">${stars(possible,best?.maxStars||0)}</span>
      <small>${best?best.points+' 分':plan.n+'题 · 约'+spanText(est.duration)}</small></span></button>`;
  }).join('');
  const done=items.filter(p=>records[recordKey(p)]).length;
  open(flying()?'飞行突围 · 选关':'海岛跑酷 · 选关',`${tabs}<div class="chapterHead"><b>${esc(subject)}　${done} / ${items.length} 已挑战</b><small>${limitText(prefs.seconds)} · ${Stages.goalName(prefs.goal)}${prefs.goal?' '+prefs.goal+' 题':''}</small></div><div class="stack levelList">${cards}</div>
    <div class="row between"><small>显示当前题组和设置下的最佳成绩，所有关卡均可直接进入。</small>${btn('banks','管理题库')}</div>`,'levels',true);
}
let lengthDraft;
function lengthPanel(){
  lengthDraft=optionsFor(pack);
  // 从设置页进入时带上未保存的选项。返回时还原草稿，确认时一起写入。
  if(panel==='settings')lengthDraft.settings=readSettings();
  const {n,available}=planFor(pack);
  const choices=goals.map(k=>`<button data-act="setGoal" data-id="${k}"><b>${Stages.goalName(k)}</b><small>${k||available} 题</small></button>`).join('');
  const timers=Stages.durations.map(k=>btn('setLimit',k?k+' 秒':'不限时','',k)).join('');
  open('对局设置',`<div class="planTitle"><span class="tag">${flying()?'飞行突围':'海岛跑酷'}</span><b>${esc(pack.title)}</b><small>共 ${available} 题</small></div>
  <div class="planLabel"><b>每人题数</b><label>自选 <input type="number" min="1" step="1" max="${available}" inputmode="numeric" value="${n}" id="goalInput" aria-label="自选每人题数"> 题</label></div>
  <div class="planChoices" id="chooseGoal">${choices}</div>
  <p class="error" id="planError" role="alert"></p><b class="planLabel">每题限时</b><div class="planChoices" id="chooseLimit">${timers}</div>
  <div class="routePreview" aria-live="polite"></div>
  <div class="row between planActions">${btn('rotateSet','换一组题')}${btn('saveLength',lengthDraft.settings?'保存全部设置':'确认设置','primary')}</div>`,'length');
  $('#goalInput').addEventListener('input',e=>{
    const value=e.target.valueAsNumber;
    if(!Number.isSafeInteger(value)||value<1||value>available){
      $('#planError').textContent=`请输入 1 到 ${available} 之间的整数。`;
      $('[data-act="saveLength"]').disabled=true;$('[data-act="rotateSet"]').disabled=true;return;
    }
    setGoal(value,false);
  });
  showPlan();
}
function setGoal(goal,reset=true){
  lengthDraft.goal=goal;lengthDraft.offset=prefs.offsets[`${pack.id}:${goal}`]||0;
  if(reset)$('#goalInput').value=Stages.count(pack,goal);
  $('#planError').textContent='';$('[data-act="saveLength"]').disabled=false;
  showPlan();
}
function showPlan(){
  const p=Stages.prepare(pack,lengthDraft),{plan}=p,{available,n,offset}=plan;
  const {pace,tempo}=lengthDraft.settings||prefs,est=Stages.estimate(plan,flying(),pace,tempo);
  const level=flying()?Stages.course(p,0,true):Run.makeLevel(p);
  const metric=flying()?`巡航 ${Math.round(est.finishZ)} 秒 + 母舰战`:`全程 ${est.finishZ} 米`;
  const overlap=Math.max(0,2*n-available);
  const info=mode()===1?overlap?`两人各 ${n} 题，${available===1?'共用这道题':`有 ${overlap} 题相同，顺序错开`}。`:`双人各 ${n} 题，两份题单不重复。`:
    lengthDraft.goal>available?`本关有 ${available} 题，按实际题量出题。`:`本局 ${n} 题。`;
  const group=available>n?`从第 ${offset+1} 题开始。`:'';
  const list=level.sections.map(m=>{
    const range=m.start+1===m.end?m.end:`${m.start+1}–${m.end}`;
    return `<li><span>${range} 题</span><b>${m.name}</b><small>${goalText(m)}</small></li>`;
  }).join('');
  const setActive=(selector,value)=>$$(selector).forEach(b=>{const yes=+b.dataset.id===value;b.classList.toggle('active',yes);b.setAttribute('aria-pressed',String(yes))});
  setActive('#chooseGoal button',lengthDraft.goal);setActive('#chooseLimit button',plan.seconds);
  $('.routePreview').innerHTML=`<div class="row between"><strong>约 ${spanText(est.duration)}</strong><b>${metric}</b></div><ol>${list}</ol><p>${info}${group}按每题思考 3 秒估算，实际时长随表现变化。</p>`;
  const rotate=$('[data-act="rotateSet"]');rotate.disabled=n>=available||!!$('#planError').textContent;
  rotate.textContent=n>=available?'已选全部题目':'换一组题';
}
function rotateSet(startNow=false){
  const plan=startNow?activePack.plan:Stages.describe(pack,lengthDraft);
  if(plan.n>=plan.available)return;
  const offset=Stages.nextOffset(plan);
  if(startNow){prefs.offsets[`${pack.id}:${prefs.goal}`]=offset;remember();select(pack.id);start();return}
  lengthDraft.offset=offset;showPlan();
}
function saveLength(){
  if($('#planError').textContent)return;
  const {goal,seconds,settings}=lengthDraft;
  const offsets={...prefs.offsets,[`${pack.id}:${goal}`]:Stages.describe(pack,lengthDraft).offset};
  saveSettings({...settings,goal,seconds,offsets});
}
function help(){
  GameGuide.show({open,icon,esc,goalText,limitText,spanText,pack:Stages.prepare(pack,optionsFor(pack)),
    flight:flying(),variant:prefs.pilots[0],pace:prefs.pace,duel:mode()===1,tap:()=>sound('tap')});
}
function readSettings(){
  return {pace:+$('#speed').value,tempo:+$('#pace').value,low:$('#low').checked,sound:$('#music').checked};
}
function saveSettings(changes){
  const next={...prefs,...changes};
  if(!save('prefs.v1',next))return;
  prefs=next;
  if(!prefs.sound)stopAudio();
  close();select(pack.id);fit();
}
function settings(values=prefs){
  open('游戏设置',`<div class="block row between"><span><b>对局长度</b><br><small>${planFor(pack).n} 题 · ${limitText(prefs.seconds)}</small></span>${btn('length','调整题数与限时')}</div><div ${flying()?'hidden':''}><div class="block row between"><b>跑步速度</b><select id="speed">${[[1,'课堂 · 原速'],[1.25,'疾跑 · 1.25 倍'],[1.45,'极速 · 1.45 倍']].map(([k,n])=>`<option value="${k}" ${values.pace===k?'selected':''}>${n}</option>`).join('')}</select></div><p class="hint">跑速同时影响普通跑和冲刺。各档最佳成绩与影子轨迹分开保存。</p></div><div class="block row between"><b>答题反馈停留时间</b><select id="pace">${['快速','标准','舒缓'].map((v,i)=>`<option value="${i}" ${values.tempo===i?'selected':''}>${v}</option>`).join('')}</select></div><label class="block row between">轻量动效<input type="checkbox" id="low" ${values.low?'checked':''}></label><label class="block row between">游戏音效<input type="checkbox" id="music" ${values.sound?'checked':''}></label><p class="hint">轻量模式会减少粒子和画面分辨率，跑酷优先保持流畅。题库和成绩保存在当前浏览器，换电脑前可以导出课堂包。</p><div class="row">${btn('pack','导出课堂包')}${btn('import','导入课堂包')} ${btn('savePrefs','保存设置','primary')}</div>`,'settings');
}
function scores(){open('成绩记录',`<div class="row between"><b>本机最近 ${history.length} 条</b>${btn('csv','导出 CSV','primary')}</div>${!history.length?'<div class="empty">完成一局后，这里会记录得分、用时和正确率。</div>':history.map(a=>`<div class="block"><div class="row between"><b>${esc(a.name)} · ${esc(a.title)}</b><span class="tag warm">${esc(a.grade)}　${Number(a.points)} 分</span></div><p class="hint">${esc(a.mode)} · ${esc(a.pilot||"赤尾")} ${a.flight?'':`· ${Number(a.pace)||1} 倍`} · ${esc(a.date)}　计分 ${sec(Number(a.ms))}　${Number.isFinite(a.actualMs)?`实际 ${sec(a.actualMs)}　${Number(a.goal)} 题 · ${limitText(Number(a.seconds))}　阶段星 ${Number(a.stars)}/${Number(a.possible)}　`:''}答对 ${Number(a.correct)}/${Number(a.n)}　${a.flight?`击落 ${Number(a.kills)}　受击 ${Number(a.hits)}　${a.early?'提前结算':a.defeated?'母舰击破':'母舰撤离'}`:`碎片 ${Number(a.chips)}　碰撞 ${Number(a.hits)} ${a.early?'提前结算':''}`}</p></div>`).join('')}`,'history')}
function download(name,data,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function csv(){if(!history.length)return notify('还没有比赛记录');const rows=[['时间','姓名','关卡','模式','评价','总分','计分用时（秒）','答对','总题数','正确率','碎片','碰撞','提前结算','角色','跑速倍率','击落','受击','僚机','母舰','实际用时（秒）','计划题数','每题限时（秒）','题组起始题号','获得星数','总星数'],...history.map(a=>[a.date,a.name,a.title,a.mode,a.grade,a.points,(a.ms/1000).toFixed(2),a.correct,a.n,Math.round(a.ratio*100)+'%',a.chips??'',a.flight?'':a.hits,a.early?'是':'否',a.pilot||'赤尾',a.flight?'':Number(a.pace)||1,a.kills??'',a.flight?a.hits:'',a.wing??'',a.flight?(a.early?'提前结算':a.defeated?'击破':'撤离'):'',Number.isFinite(a.actualMs)?(a.actualMs/1000).toFixed(2):'',a.goal??'',a.seconds===0?'不限时':a.seconds??'',Number.isFinite(a.offset)?a.offset+1:'',a.stars??'',a.possible??''])];download('知途突围-课堂成绩.csv',Banks.csv(rows),'text/csv;charset=utf-8')}
function people(){open('随机抽人',`<div class="row between"><b>课堂名单</b><small>支持换行、空格、逗号分隔</small></div><textarea id="names" rows="4" placeholder="在这里粘贴学生姓名">${esc(roster.join('\n'))}</textarea><div class="row between">${btn('saveRoster','保存名单')}${btn('resetDraw','重新洗牌')}${btn('draw',mode()===1?'随机抽两人':'随机抽一人','primary')}</div><p class="hint">共 ${roster.length} 人 · 本轮还剩 ${Math.max(0,roster.length-draw.length)} 人。同一轮内不重复抽取。</p><div class="${mode()===1?'fieldgrid':'row'}"><label class="grow">${mode()===1?'P1 姓名':'本局姓名'}<input id="p1" value="${esc(prefs.name)}" maxlength="24" placeholder="小飞行员"></label>${mode()===1?`<label>P2 姓名<input id="p2" value="${esc(prefs.p2)}" maxlength="24" placeholder="选手 2"></label>`:''}</div><div class="row end">${btn('useNames','确认选手','primary')}</div>`,'roster')}
function rosterAction(action){
  const items=[...new Set($('#names').value.split(/[\s,，、;；]+/).filter(Boolean))];
  if(JSON.stringify(items)!==JSON.stringify(roster)||action==='resetDraw'){roster=items;draw=[];save('roster.v1',roster);save('draw.v1',draw)}
  if(action==='useNames'){prefs.name=$('#p1').value.trim();if($('#p2'))prefs.p2=$('#p2').value.trim();remember();select(pack.id);close();return}
  if(action==='draw'){
    const n=mode()===1?2:1;if(roster.length<n)return notify(`请至少输入 ${n} 个不同的姓名`);
    const picked=[];
    while(picked.length<n){if(draw.length===roster.length)draw=[];const pool=roster.filter(a=>!draw.includes(a)&&!picked.includes(a));const item=pool[Math.floor(Math.random()*pool.length)];picked.push(item);draw.push(item)}
    prefs.name=picked[0];if(n===2)prefs.p2=picked[1];save('draw.v1',draw);remember();select(pack.id);
  }
  people();notify(action==='draw'?'抽中 '+[prefs.name,...(mode()===1?[prefs.p2]:[])].join('、'):action==='resetDraw'?'已重新洗牌':'名单已保存');
}
let draft,restoreData;
function library(subject){const {items,tabs}=courseList(subject);open('题库管理',`<div class="row">${btn('import','导入文件','primary')}${btn('new','新建题库')}${btn('template','下载模板')}${btn('pack','导出课堂包')}</div><p class="hint">支持 XLSX（首张工作表）、CSV、TSV、TXT 和 JSON。四选项题请填全 A 至 D，答案建议用字母，解析可选。简答表可用“题目、答案”两列，文字题至少需要 4 个不同答案。保存前请核对自动补充的选项。</p>${tabs}<div>${items.map(p=>`<div class="block row"><div class="grow"><b>${esc(p.title)}</b><br><small>${esc(p.subject)} · ${p.questions.length} 题</small></div>${btn('edit',p.builtin?'复制编辑':'编辑','',p.id)}${p.builtin?'':btn('delete','删除','danger',p.id)}${btn('choose','选用',p.id===pack.id?'active':'',p.id)}</div>`).join('')}</div><p class="hint">课堂包包含自建题库、名单、抽取进度和最近成绩。仅在本机读写，请妥善保存。导入课堂包也使用“导入文件”。</p>`,'banks',true)}
function blank(){return {prompt:'',options:['','','',''],correctIndex:0,explanation:''}}
function editor(p){
  draft=p;
  const colors=flying()?['蓝紫','玫紫','青绿']:['晴日','暮光','星夜'];
  const scenes=colors.map((color,i)=>{
    const scene=Run.packs.find(pack=>pack.id==='air'+i);
    return `<option value="${i}" ${p.theme===i?'selected':''}>${scene.title} · ${color}</option>`;
  }).join('');
  const lines=v=>Math.min(4,String(v??'').split('\n').length);
  open(p.id?'编辑题库':'新建题库',`<div class="row"><label class="grow">关卡名<input id="bankTitle" maxlength="38" value="${esc(p.title)}" placeholder="为题库命名"></label><label>场景<select id="theme">${scenes}</select></label></div><div class="row between"><b>${p.questions.length} 道题 · 勾选正确答案</b><div class="row">${btn('banks','取消')}${btn('saveBank','保存并选用','primary')}</div></div><div id="questions">${p.questions.map((q,i)=>`<div class="block editor"><div class="row between"><b>第 ${i+1} 题</b>${btn('removeQ','移除','danger',i)}</div><textarea rows="2" placeholder="填写题干" aria-label="第 ${i+1} 题题干">${esc(q.prompt)}</textarea><div class="fieldgrid">${q.options.map((v,j)=>`<label><input aria-label="选项 ${'ABCD'[j]} 正确" type="radio" name="q${i}" ${q.correctIndex===j?'checked':''}><textarea rows="${lines(v)}" placeholder="选项 ${'ABCD'[j]}" aria-label="选项 ${'ABCD'[j]}">${esc(v)}</textarea></label>`).join('')}</div><textarea class="analysis" rows="${lines(q.explanation)}" placeholder="解析（可选）" aria-label="第 ${i+1} 题解析">${esc(q.explanation)}</textarea></div>`).join('')}</div><div class="row end">${btn('addQ','添加一题')}${btn('saveBank','保存并选用','primary')}</div>`,'editor',true);
}
function collect(){draft.title=$('#bankTitle').value.trim();draft.theme=+$('#theme').value;draft.questions=$$('.editor').map(b=>({prompt:b.querySelector('textarea').value.trim(),options:[...b.querySelectorAll('.fieldgrid textarea')].map(v=>v.value.trim()),correctIndex:[...b.querySelectorAll('input[type=radio]')].findIndex(v=>v.checked),explanation:b.querySelector('.analysis').value.trim()}))}
function editAction(a,id){
  collect();let scroll=content.scrollTop;
  if(a==='addQ'){draft.questions.push(blank());editor(draft);content.scrollTop=content.scrollHeight;return}
  if(a==='removeQ'){if(draft.questions.length===1)return notify('题库至少保留一道题');draft.questions.splice(+id,1);editor(draft);content.scrollTop=scroll;return}
  try{
    if(!draft.title)throw Error('请填写关卡名');
    const questions=Banks.normalize(draft.questions);
    const cur=banks.find(b=>b.id===draft.id);
    const idNew=cur?.id||'set'+Date.now();const item={questions,id:idNew,subject:'自定义',difficulty:'课堂',title:draft.title,theme:draft.theme};
    let next=cur?banks.map(b=>b===cur?item:b):banks.concat(item);
    const settings={...prefs,id:idNew},changes={'banks.v2':next,'prefs.v1':settings};
    if(cur&&JSON.stringify(cur.questions)!==JSON.stringify(questions)){
      settings.offsets={...prefs.offsets};changes['records.v1']={...records};
      clearRecords(cur.id,changes['records.v1'],settings.offsets);
    }
    if(!saveImport(changes))return;
    banks=next;prefs=settings;records=changes['records.v1']??records;select(idNew);close();notify('题库已保存 · '+questions.length+' 题');
  }catch(e){notify(e.message)}
}
async function readFile(f){
  if(!f)return;
  try{
    const format=f.name.split('.').at(-1).toLowerCase();let questions;
    if(format==='xlsx'){
      const wb=XLSX.read(await f.arrayBuffer(),{type:'array',cellHTML:false,sheets:0});
      const sheet=wb.Sheets[wb.SheetNames[0]];
      if(!sheet)throw Error('没有读到第一张工作表，请检查 Excel 文件。');
      questions=Banks.rows(XLSX.utils.sheet_to_json(sheet,{header:1,raw:false,defval:'',blankrows:false}));
    }else{
      if(!['csv','tsv','txt','json'].includes(format))throw Error('请选择 XLSX、CSV、TSV、TXT 或 JSON 文件。');
      let text=await f.text();if(text.includes('\uFFFD'))text=new TextDecoder('gb18030').decode(await f.arrayBuffer());
      if(format==='json'){
        const v=Banks.json(text);
        if(v?.kind==='knowledgeEscape.classroom'){
          restoreData=Banks.classroom(v);
          open('导入课堂包',`<p>将新增 ${restoreData.items.length} 个题库，使用包中的 ${restoreData.names.length} 人名单和抽取进度，与本机成绩按比赛时间合并，保留最近 30 条。原有题库会保留。</p><div class="row end">${btn('banks','取消')}${btn('restore','确认导入','primary')}</div>`,'restore');return;
        }
        questions=Banks.fromJSON(v);
      }else questions=Banks.parse(text,format);
    }
    editor({title:f.name.replace(/\.[^.]+$/,''),theme:pack.theme,questions});
  }catch(e){notify('导入失败 · '+e.message)}
}
// 题库、设置和名单分键保存。写入失败时按相反顺序还原已写的键。
function saveImport(values){
  const written=[];
  try{
    for(const [name,value] of Object.entries(values)){
      const k=key+name,old=localStorage.getItem(k),next=JSON.stringify(value);
      if(old===next)continue;
      localStorage.setItem(k,next);written.push([k,old]);
    }
    return true;
  }catch{
    let restored=true;
    for(const [k,old] of written.reverse()){
      try{if(old===null)localStorage.removeItem(k);else localStorage.setItem(k,old)}catch{restored=false}
    }
    notify(restored?'保存失败，原有数据已保留。请检查浏览器存储空间。':'保存失败，部分数据未能还原，请先导出课堂包。');return false;
  }
}
function restore(){
  const d=restoreData,next=banks.concat(d.items),merged=Banks.mergeHistory(history,d.history);
  const settings={...prefs,name:'',p2:'',id:d.items[0]?.id||pack.id};
  if(!saveImport({'banks.v2':next,'roster.v1':d.names,'draw.v1':d.draw,'history.v1':merged,'prefs.v1':settings}))return;
  banks=next;roster=d.names;draw=d.draw;history=merged;prefs=settings;
  restoreData=null;select(prefs.id);library();notify('已导入课堂包');
}
function act(a,id){
  if(!a)return;
  const all=packs(),idx=all.indexOf(pack),p=all.find(v=>v.id===id);
  if(!['sound','start','restart','retry','nextLesson','setPilot','previewMove'].includes(a))sound('tap');
  switch(a){
    case 'pilots':choosePilot();break;
    case 'selectPlayer':trial.player=+id;updateTrial();break;
    case 'setPilot':trial.picks[trial.player]=+id;gameSound('sample',+id,trial.flight?trial.action===2:trial.action);updateTrial();break;
    case 'previewMove':trial.action=+id;trial.start=time;
      if(trial.flight){trial.flight.shots=[];trial.flight.fire=0}
      gameSound('sample',trial.picks[trial.player],trial.flight?+id===2:+id);
      updateTrial();break;
    case 'savePilots':prefs.pilots=trial.picks.slice();remember();close();select(pack.id);break;
    case 'close':dismiss();break;
    case 'prev':case 'next':select(all[(idx+(a==='next'?1:-1)+all.length)%all.length].id);remember();break;
    case 'length':lengthPanel();break;
    case 'setGoal':setGoal(+id);break;
    case 'setLimit':lengthDraft.seconds=+id;showPlan();break;
    case 'rotateSet':rotateSet();break;
    case 'anotherSet':rotateSet(true);break;
    case 'saveLength':saveLength();break;
    case 'levels':levels();break;
    case 'subject':if(panel==='banks')library(id);else levels(id);break;
    case 'choose':select(id);remember();close();break;
    case 'start':start();break;
    case 'restart':start(activePack);break;
    case 'nextLesson':select(id);remember();start();break;
    case 'moreSubjects':goHome();levels('全部');break;
    case 'retry':start({id:'retry',retry:true,title:'错题重练',theme:activePack.theme,questions:sessions[+id].errors});break;
    case 'home':goHome();break;
    case 'pause':pause();break;
    case 'resume':resume();break;
    case 'skip':Run.answer(sessions[+id].s,-1,'skip');resume();break;
    case 'finish':sessions.forEach(r=>Run.finish(r.s));settle();break;
    case 'sound':prefs.sound=!prefs.sound;if(!prefs.sound)stopAudio();remember();iconsSound();sound('tap');break;
    case 'full':if(!document.fullscreenEnabled)notify('当前浏览器不支持全屏');else (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>notify('无法进入全屏，可尝试 F11'));break;
    case 'help':help();break;
    case 'settings':settings();break;
    case 'savePrefs':saveSettings(readSettings());break;
    case 'history':scores();break;
    case 'csv':csv();break;
    case 'roster':people();break;
    case 'saveRoster':case 'resetDraw':case 'draw':case 'useNames':rosterAction(a);break;
    case 'banks':library();break;
    case 'import':$('#file').value='';$('#file').click();break;
    case 'new':editor({title:'',theme:pack.theme,questions:[blank()]});break;
    case 'edit':editor({...p,id:p.builtin?'':p.id,title:p.title+(p.builtin?' 副本':'')});break;
    case 'removeQ':case 'addQ':case 'saveBank':editAction(a,id);break;
    case 'delete':open('删除题库',`<p>确定从本机删除《${esc(p.title)}》和它的最佳成绩吗？</p><div class="row end">${btn('banks','取消')}${btn('confirmDelete','删除','danger',id)}</div>`,'delete');break;
    case 'confirmDelete':banks=banks.filter(b=>b.id!==id);clearRecords(id);save('banks.v2',banks);save('records.v1',records);select(prefs.id);remember();library();break;
    case 'pack':download('知途突围-课堂包.json',JSON.stringify({kind:'knowledgeEscape.classroom',version:1,banks,roster,draw,history},null,2),'application/json');break;
    case 'restore':restore();break;
    case 'template':download('知途突围-题库模板.csv',Banks.csv([['题目','A','B','C','D','答案','解析'],...Run.packs[0].questions.map(q=>[q.prompt,...q.options,'ABCD'[q.correctIndex],q.explanation])]),'text/csv;charset=utf-8');break;
  }
}
function owner(el){return sessions[Number(el.closest('.track')?.dataset.index)]}
const holds=new Map(),suppressed=new WeakSet();
function release(id){
  if(id==null){for(const k of holds.keys())release(k);return}
  const h=holds.get(id);if(!h)return;clearTimeout(h.timer);holds.delete(id);
}
function removeChoice(b){
  const r=owner(b);if(paused||!r||r.s.phase!=='question'||!r.quiz.contains(b)||suppressed.has(b))return;
  suppressed.add(b);Run.exclude(r.s,+b.dataset.answer);
  if(r.s.removed.length===2&&r.s.phase==='question')r.at('.explain').textContent='已经排除两项，请从剩余选项中作答。';
}
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.hasAttribute('data-drive')){if(e.button===0){const r=owner(b);if(r.s.flight)b.setPointerCapture(e.pointerId);drive(r,+b.dataset.drive,e.pointerId)}return}
  if(!b.hasAttribute('data-answer')||paused||e.button!==0)return;
  const id=e.pointerId;suppressed.delete(b);release(id);
  holds.set(id,{b,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{removeChoice(b);release(id)},465)});
});
document.addEventListener('pointermove',e=>{const h=holds.get(e.pointerId);if(h&&Math.hypot(e.clientX-h.x,e.clientY-h.y)>12){suppressed.add(h.b);release(e.pointerId)}});
for(const ev of ['pointerup','pointercancel'])document.addEventListener(ev,e=>release(e.pointerId));
document.addEventListener('contextmenu',e=>{const b=e.target.closest('[data-answer]');if(!b)return;e.preventDefault();release(e.pointerId);removeChoice(b)});
document.addEventListener('click',e=>{
  if(e.target.closest('#keyart')&&!sheet.open)return act('pilots');
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.game&&screen==='home'){prefs.game=b.dataset.game;select(pack.id);remember();sound('tap');return}
  if(b.dataset.mode!=null){prefs.mode=+b.dataset.mode;select(pack.id);remember();sound('tap');if(mode()===2)notify(bestGhost(pack)?'挑战最佳成绩的影子':flying()?'示范影子将与你一起飞行':'首次挑战会与示范影子同跑');return}
  if(b.hasAttribute('data-answer')){if(!paused&&(!suppressed.has(b)||e.detail===0))Run.answer(owner(b).s,+b.dataset.answer);suppressed.delete(b);return}
  if(e.detail===0&&b.hasAttribute('data-drive'))drive(owner(b),+b.dataset.drive);
  act(b.dataset.act,b.dataset.id);
});
$('#file').addEventListener('change',e=>readFile(e.target.files[0]));
sheet.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
sheet.addEventListener('click',e=>{if(e.target===sheet&&panel!=='editor'){let r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}});
// 数字小键盘的 8 / 2 在 Num Lock 开关两种状态下都可用，主键盘数字仍用于答题。
function verticalDirection(e){
  if(e.code==='ArrowUp'||e.code==='Numpad8'||e.key==='ArrowUp'||(e.location===3&&e.key==='8'))return -1;
  if(e.code==='ArrowDown'||e.code==='Numpad2'||e.key==='ArrowDown'||(e.location===3&&e.key==='2'))return 1;
  return 0;
}
window.addEventListener('keydown',e=>{
  const k=e.code||'';if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  if(k==='KeyM'&&!e.repeat&&(!sheet.open||['pilots','pause','result'].includes(panel)))return act('sound');
  if(sheet.open){
    if(panel!=='pause')return;
    const step=verticalDirection(e);
    if(step){e.preventDefault();if(!e.repeat)movePauseFocus(step)}
    else if(k==='KeyP'&&!e.repeat){e.preventDefault();resume()}
    return;
  }
  if(e.repeat){if(k.startsWith('Arrow')||e.key==='ArrowUp')e.preventDefault();return}
  if(screen==='home'){
    if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();act(k==='ArrowLeft'?'prev':'next')}
    if((k==='Enter'||k==='Space')&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();start()}return;
  }
  if(screen!=='race')return;
  if(k==='Escape'||k==='KeyP'){e.preventDefault();pause();return}
  if(k==='KeyR'&&sessions.some(r=>r.s.phase==='running')){e.preventDefault();start(activePack);return}
  const duel=sessions.length===2;
  if(flying()&&k==='Space'){e.preventDefault();drive(sessions[0],0);return}
  if(duel&&verticalDirection(e)===-1){e.preventDefault();drive(sessions[1],0);return}
  const keys={KeyA:-1,KeyD:1,KeyF:0,ArrowLeft:-1,ArrowRight:1,ShiftRight:0};
  if(k in keys){e.preventDefault();drive(sessions[duel&&(k.startsWith('Arrow')||k==='ShiftRight')?1:0],keys[k],k);return}
  const b=['Digit1','Digit2','Digit3','Digit4'].indexOf(k),p2=['Digit7','Digit8','Digit9','Digit0'].indexOf(k),n=['Numpad1','Numpad2','Numpad3','Numpad4'].indexOf(k);
  if(b>=0||n>=0||p2>=0&&duel){e.preventDefault();const s=sessions[duel&&b<0?1:0].s;Run.answer(s,Math.max(b,n,p2))}
});
window.addEventListener('keyup',e=>{for(const r of sessions)r.directions?.delete(e.code)});
function loseFocus(){release();if(screen==='race')pause();else stopAudio()}
window.addEventListener('resize',fit);window.addEventListener('blur',loseFocus);document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus();lastFrame=performance.now()});
decorate(home);decorate(sheet);select(prefs.id);fit();requestAnimationFrame(loop);
})();

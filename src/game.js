(function(){
'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const icons={
 flag:'M5 22V3m0 1q4-3 8 0t8 0v10q-4 3-8 0t-8 0',lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
 adjust:'M3 6h4m4 0h10M3 18h10m4 0h4M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 star:'m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 18l-6.2 3.1L7 14.2 2 9.3l6.9-1Z', 
 jet:'M12 2c1 0 2 2 2 4v3l8 6v2l-8-3v5l3 2v1l-5-1-5 1v-1l3-2v-5l-8 3v-2l8-6V6c0-2 1-4 2-4Z',
 run:'M14 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0M3 11l4-4 6 1 3 5 5-1M13 8l-4 6 6 3 1 5M9 14l-3 5H2',
 target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 1v6m0 10v6M1 12h6m10 0h6M11 12h2', 
 swap:'M3 8h17L15 3m6 13H4l5 5',
 down:'M5 9l7 7 7-7',prev:'M15 4l-8 8 8 8',next:'M9 4l8 8-8 8',fast:'M4 5l7 7-7 7M13 5l7 7-7 7',
 left:'M11 5l-7 7 7 7M20 5l-7 7 7 7',right:'M4 5l7 7-7 7M13 5l7 7-7 7',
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
Object.assign(icons,{sub:'M3 15a6 6 0 0 1 6-6h6a5 5 0 0 1 5 5v1a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5Zm16-2 3-3v9l-3-2M10 8V4h4M8 14h.5m4.5 0h.5',sonar:'M12 12h.1M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14',shell:'M9 20 3 13Q0 9 4 7Q4 4 8 4Q12 1 16 4Q20 4 20 7Q24 9 21 13L15 20Q12 22 9 20ZM8 9l3 8m5-8-3 8M12 7v9'});
const icon=k=>`<svg class="ico" viewBox="0 0 24 24" fill="${['bolt','pause','one'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-width="${['prev','next','fast'].includes(k)?3.6:2.1}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
function decorate(el){el.querySelectorAll('[data-icon]').forEach(e=>{e.innerHTML=icon(e.dataset.icon);if(e.title)e.setAttribute('aria-label',e.title)})}
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const btn=(a,label,cl='',id='')=>`<button data-act="${a}" class="${cl}" data-id="${esc(id)}">${esc(label)}</button>`;
const key='knowledgeEscape.';
const read=(k,v)=>{try{return JSON.parse(localStorage.getItem(key+k))??v}catch{return v}};
function save(k,v){try{localStorage.setItem(key+k,JSON.stringify(v));return true}catch{notify('浏览器存储空间不足，请先导出课堂包。');return false}}
let prefs={display:'auto',abilities:'auto',goal:8,seconds:12,offsets:{},game:'run',pace:1.25,pilots:[0,1],sound:true,tempo:1,low:false,name:'',p2:'',mode:0,id:'',scene:-1,...read('prefs.v1',{})};
Object.assign(prefs,Classroom.playerNames(prefs.name,prefs.p2));
prefs.pilots=[0,1].map(i=>Pilots[prefs.pilots?.[i]]?prefs.pilots[i]:i);
if(![1,1.25,1.45].includes(prefs.pace))prefs.pace=1.25;
if(![0,1,2].includes(prefs.mode))prefs.mode=0;
if(!['auto','scene','card'].includes(prefs.display))prefs.display='auto';
if(!['auto','on','off'].includes(prefs.abilities))prefs.abilities='auto';
if(!['run','flight','dive'].includes(prefs.game))prefs.game='run';
const flying=()=>prefs.game==='flight',diving=()=>prefs.game==='dive',mode=()=>prefs.mode;
const traitsOn=()=>!diving()&&(prefs.abilities==='on'||prefs.abilities!=='off'&&(match?match.kind==='race'&&!match.duel:mode()!==1));
const traitId=i=>traitsOn()?prefs.pilots[i]:-1;
const gameTitle=()=>diving()?'深海下潜':flying()?'飞行突围':'海岛跑酷';
const defaultName=()=>diving()?'小潜航员':'小飞行员';
if(!Number.isSafeInteger(prefs.goal)||prefs.goal<0)prefs.goal=8;
if(!Stages.durations.includes(prefs.seconds))prefs.seconds=12;
if(![0,1,2].includes(prefs.tempo))prefs.tempo=1;
const optionsFor=p=>({stage:prefs.stage,scene:prefs.scene,goal:prefs.goal,seconds:prefs.seconds,offset:prefs.offsets[`${p.id}:${prefs.goal}`]||0});
const planFor=p=>Stages.describe(p,optionsFor(p));
function recordKey(p,index=0){
  const {n,available,seconds,offset,stage}=planFor(p);
  const group=(offset+(index===1&&available>n?Math.floor(available/2):0))%available;
  // 提速后障碍排布和时间轴都已改变。旧轨迹原样留存，新的成绩和影子独立比较。
  const suffix=stage===Stages.legacyStage(p)?'':'|stage'+stage;
  const rules=diving()?'':`|route1.${traitId(index)}${flying()?'.'+sceneFor(p):''}`;
  return `v3|${p.id}|${diving()?'dive':flying()?'flight':'run'+prefs.pace}|${n}|${seconds}|${prefs.tempo}|${group}${suffix}|pace2${rules}`;
}
function spanText(t){return t<60?`${t}秒`:Math.floor(t/60)+'分'+(t%60?t%60+'秒':'钟')}
const estimate=plan=>diving()?Dive.estimate(plan,prefs.tempo):Stages.estimate(plan,flying(),prefs.pace,prefs.tempo);
const limitText=seconds=>seconds?`每题 ${seconds} 秒`:'不限时';
const sceneFor=p=>prefs.scene<0?p.theme:prefs.scene;
const categoryOf=p=>p.builtin?p.subject:p.category||'';
const categoryLabel=p=>p.builtin?'示例 · '+p.subject:p.category==='未分类'?'未分类（自建）':p.category||'未分类';
const goals=[4,8,12,0];
function stars(n,won,active=-1){
  const test=i=>Array.isArray(won)?won[i].won:i<won;
  return Array.from({length:n},(_,i)=>`<i class="${test(i)?'won':active===i?'current':''}">${icon('star')}</i>`).join('');
}
function goalText(m,live=false){
  if(m.won)return m.label+' ✓';
  if(m.kind==='boss')return m.label;
  const unit=({correct:'题',chain:'题',chips:'枚',shell:'枚',echo:'道',dodge:'次',clean:'次'})[m.kind];
  return m.label+' '+(live?m.value+'/':'')+m.target+(live?'':unit);
}
const remember=()=>save('prefs.v1',prefs);
let banks=read('banks.v2',[]),records=read('records.v1',{}),history=read('history.v1',[]),roster=read('roster.v1',[]),draw=read('draw.v1',[]);
let categories=Banks.categories(read('categories.v1',[]),banks);
// 尚未选题时只为设置和玩法说明提供预览，不用示例代替用户开局。
const previewPack={id:'',title:'对局预览',theme:0,questions:Run.packs[0].questions};
if(![0,1,2].includes(prefs.scene))prefs.scene=-1;
if(!Stages.validStage(prefs.stage)){
  const old=banks.find(b=>b.id===prefs.id)||banks[0]||Run.packs.find(b=>b.id===prefs.id);
  prefs.id=old?.id||'';prefs.stage=old?Stages.legacyStage(old):1;
}
prefs.recent=Array.isArray(prefs.recent)?prefs.recent:[];
let pack,activePack,sessions=[],paused=false,screen='home',panel='',time=0,lastFrame=0,lastDraw=-1,noticeTimer;
let match,lesson,resultPage;
const home=$('#home'),race=$('#race'),sheet=$('#sheet'),content=$('#content');
function notify(msg){let toast=$('#toast');if(sheet.open)sheet.append(toast);else document.body.append(toast);toast.hidden=false;toast.textContent=msg;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>toast.hidden=true,2500)}
function open(title,html,type='',wide=false){
  panel=type;sheet.dataset.panel=type;
  const mark=({settings:'settings',pilots:diving()?'sub':flying()?'jet':'run',pause:'pause',result:'trophy',history:'trophy',roster:'dice',length:'adjust',help:'help'})[type]||'book';
  $('#sheetTitle').innerHTML=icon(mark)+'<span>'+esc(title)+'</span>';content.innerHTML=html;sheet.classList.toggle('wide',wide);content.scrollTop=0;
  if(!sheet.open)sheet.showModal();
  $(type==='pause'?'#content [data-act="resume"]':'#sheetTitle').focus({preventScroll:true});
}
function close(){if(panel==='pilots'){trial=null;stopAudio()}sheet.close();panel='';$('#toast').hidden=true;document.body.append($('#toast'))}
function dismiss(){
  if(panel==='lesson')return lessonBack();
  if(panel==='classPicker')return resume();
  if(panel==='paste')return pasteDraft?editor(pasteDraft):renderLibrary();
  if(panel==='categoryDelete')return manager();
  if(['categories','delete'].includes(panel))return renderLibrary();
  if(panel==='length'&&lengthDraft.settings)return settings(lengthDraft.settings);
  if(screen==='home'&&classTools.dismiss(panel))return;
  if(screen==='paused')resume();else if(screen==='result')goHome();else close();
}
const sec=ms=>(ms/1000).toFixed(1)+'s';
const fmt=ms=>String(Math.floor(ms/60000)).padStart(2,'0')+':'+(Math.floor(ms/100)%600/10).toFixed(1).padStart(4,'0');
let audio,airFx,runFx,diveFx;
const uiSounds=new Set();
function stopAudio(){
  airFx?.stop();runFx?.stop();diveFx?.stop();
  for(const node of uiSounds)node.stop();
  uiSounds.clear();
}
function gameSound(method,...args){
  if(!prefs.sound||!window.AudioContext)return;
  try{
    audio??=new AudioContext();
    if(method!=='update'&&audio.state==='suspended')audio.resume();
    const fx=diving()?(diveFx??=DiveAudio.create(audio)):flying()?(airFx??=FlightAudio.create(audio)):(runFx??=RunAudio.create(audio));
    fx[method](...args);
  }catch(error){console.warn('游戏音效暂不可用',error);stopAudio();airFx=runFx=diveFx=null;prefs.sound=false;iconsSound()}
}
function sound(k){
  if(!prefs.sound||!window.AudioContext)return;
  try{
    audio??=new AudioContext();if(audio.state==='suspended')audio.resume();
    const notes=({surge:[523,784,988,1318],gate:[660,880],right:[659,830,988],wrong:[294,196],finish:[523,659,784,1047],exclude:[380]})[k]||[780];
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
const packs=()=>banks.concat(Run.packs);
const siblings=p=>(p.builtin?Run.packs:banks).filter(b=>categoryOf(b)===categoryOf(p));
const recentWith=id=>[id,...prefs.recent.filter(k=>k!==id)].slice(0,30);
function trackBank(id){
  if(!id)return;
  prefs.recent=recentWith(id);
  remember();
}
function chooseBank(id){select(id);close();trackBank(pack.id);classTools.back()}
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
    const action=diving()?'声呐':air?'脉冲':'加速';
    return `${prefs.perfect?'<b>满分即胜</b>':''}<b>P1</b><kbd>A D</kbd><kbd>F</kbd><b>${action}</b>　<b>P2</b><kbd>← →</kbd><kbd>↑</kbd><b>${action}</b>`;
  }
  if(diving())return '<kbd>←</kbd><kbd>→</kbd><b>移动</b><kbd>F</kbd><b>声呐</b><kbd>P</kbd><b>暂停</b>';
  return air?'<kbd>←</kbd><kbd>→</kbd><b>移动</b><kbd>空格</kbd><b>脉冲</b><kbd>P</kbd><b>暂停</b>':'<kbd>←</kbd><kbd>→</kbd><b>换道</b><kbd>F</kbd><b>加速</b><kbd>P</kbd><b>暂停</b>';
}
function select(id){
  pack=packs().find(p=>p.id===id)||banks[0]||previewPack;prefs.id=pack.id;
  const plan=planFor(pack),expected=estimate(plan),ready=!!pack.id;
  const desc=ready?categoryLabel(pack):'手动出题 · 导入 · 体验示例';
  const title=ready?pack.title:'选择题库';
  $('#routeName').innerHTML=`<span class="bookIcon">${icon('book')}</span><span class="routeDesc"><b>${esc(title)}</b><small>${esc(desc)}</small></span>${icon('down')}`;
  $('#routeName').title=ready?`选择题库 · ${title} · ${desc}`:'选择题库';
  const arrows=ready&&siblings(pack).length>1;
  for(const b of $$('.route [data-act="prev"],.route [data-act="next"]'))b.hidden=!arrows;
  $('#lengthButton b').innerHTML=`${ready?plan.n+' 题':'对局设置'} ${icon('adjust')}`;
  $('#lengthButton small').textContent=`${Stages.difficulty(plan.stage)} ${plan.stage} · ${ready?'约'+spanText(expected.duration):plan.n+' 题'}`;
  $('#lengthButton').setAttribute('aria-label',`对局设置，游戏难度 ${plan.stage}，${plan.n} 题，${limitText(plan.seconds)}，约${spanText(expected.duration)}`);
  const air=flying();
  home.classList.toggle('air',air);home.classList.toggle('diving',diving());$('#keyart').hidden=air||diving();
  $('.launch b').textContent=!ready?'创建我的挑战':diving()?'开始下潜':air?'起飞迎战':'开始挑战';
  $$('[data-game]').forEach(b=>{const on=b.dataset.game===prefs.game;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
  const hero=Pilots[prefs.pilots[0]];
  const art=$('#keyart img');if(art.getAttribute('src')!==hero.image)art.src=hero.image;
  const partner=$('#keyart .partner'),duel=mode()===1&&!air&&!diving();
  $('#keyart').classList.toggle('pair',duel);partner.hidden=!duel;
  if(duel&&partner.getAttribute('src')!==Pilots[prefs.pilots[1]].image)partner.src=Pilots[prefs.pilots[1]].image;
  $('.portrait').style.backgroundImage=`url("${hero.image}")`;
  $('.changePilot span').textContent=diving()?'换潜艇':air?'换战机':'换角色';
  const lineup=prefs.pilots.map(i=>diving()?Dive.names[i]:air?Aircraft.models[i].name:Pilots[i].name);
  $('.changePilot b').textContent=mode()===1?lineup.join(' / '):air||diving()?hero.name+' · '+lineup[0]:hero.name;
  $('#nick').textContent=mode()===1?[prefs.name||'P1',prefs.p2||'P2'].join(' × '):prefs.name||defaultName();
  $$('[data-mode]').forEach(b=>{let on=+b.dataset.mode===prefs.mode;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))});
  $('#tips').innerHTML=tips(air);
  document.body.classList.toggle('low',prefs.low);iconsSound();lastDraw=-1;
}
// 只在持续掉帧时减少场景像素。题目、分数和输入始终保持正常精度。
let sceneQuality=0,measuredFrames=0,lateFrames=0;
function adaptQuality(dt){
  if(prefs.low||sceneQuality===2||dt<=0||!sessions.some(r=>r.s.phase==='running'))return;
  if(dt>.024)lateFrames++;
  if(++measuredFrames<48)return;
  if(lateFrames>=12){
    sceneQuality++;
    for(const r of sessions)Scenery.fit(r.canvas,false,sceneQuality,sessions.length);
    lastDraw=-1;
  }
  measuredFrames=lateFrames=0;
}
function fit(){
  if(panel==='pilots')Scenery.fit($('#trial'),prefs.low);
  if(screen==='home')Scenery.fit($('#scene'),prefs.low);
  else for(const r of sessions){
    Scenery.fit(r.canvas,prefs.low,sceneQuality,sessions.length);
    const {top,width,height}=r.el.getBoundingClientRect();
    const panelBottom=r.at('.progress').getBoundingClientRect().bottom;
    const statsBottom=r.at('.stats').getBoundingClientRect().bottom;
    r.el.style.setProperty('--after-stats',Math.ceil(statsBottom-top)+'px');
    const bottom=r.s.dive&&width>height*1.21?panelBottom:Math.max(panelBottom,statsBottom);
    if(r.s.dive)r.canvas._hud=(bottom-top+parseFloat(getComputedStyle(r.el).fontSize)*3)/height;
    r.el.style.setProperty('--after-hud',Math.ceil(bottom-top)+'px');
    RouteQuiz.layout(r,prefs.display);
  }
  lastDraw=-1;
}
function goHome(){release();stopAudio();close();screen='home';match=null;resultPage=lesson=null;paused=false;sessions=[];race.replaceChildren();race.hidden=true;home.hidden=false;select(prefs.id);fit()}
function demo(level){const d=Run.start(level,prefs.tempo,prefs.pace,traitId(0));while(d.phase!=='done'){
  const o=level.obstacles[d.ob];if(o&&o.z-d.z<8&&o.lanes.includes(d.laneTarget)&&d.turn>=Run.TURN_SECONDS){Run.move(d,Math.sign(o.free-d.laneTarget))}
  if(d.phase==='question'&&d.elapsedMs-d.askMs>=5000)Run.answer(d,level.gates[d.gate].question.correctIndex);Run.tick(d,.05);d.events.length=0;
}return d.trail}
function start(p=pack,options={}){
  if(p.retry)options={kind:'practice'};
  if(!p.id)return library();
  if(!p.retry&&prefs.recent[0]!==p.id)trackBank(p.id);
  match=ClassPlay.create(classTools.current(),prefs,options);
  resultPage=lesson=null;
  sceneQuality=measuredFrames=lateFrames=0;
  p=Stages.prepare(p,optionsFor(p));
  release();close();$('#toast').hidden=true;home.hidden=true;race.hidden=false;screen='race';paused=false;sessions=[];race.replaceChildren();activePack=p;
  const air=flying(),duel=match.duel;race.classList.toggle('duel',duel);race.classList.toggle('groupPlay',match.relay||match.coop);
  for(let i=0;i<(duel?2:1);i++){
    const s=diving()?Dive.start(p,prefs.tempo,i):air?Flight.start(p,prefs.tempo,i,traitId(i)):Run.start(Run.makeLevel(p,i),prefs.tempo,prefs.pace,traitId(i)),level=s.level,el=$('#track').content.firstElementChild.cloneNode(true);el.dataset.index=i;race.append(el);decorate(el);
    const at=k=>el.querySelector(k);
    const name=match.names[i]||(duel?'选手 '+(i+1):defaultName());
    const ghost=match.kind==='race'&&mode()===2?(bestGhost(p)||(s.dive?Dive.demo(p,prefs.tempo):air?Flight.demo(p,prefs.tempo,traitId(i)):{trail:demo(level),demo:true,variant:prefs.pilots[i]})):null;
    const r={el,s,i,name,at,variant:prefs.pilots[i],canvas:at('canvas'),quiz:at('.quiz'),ghost,cache:{},until:0};sessions.push(r);
    el.dataset.pilot=Pilots[r.variant].name;
    if(s.dive)el.dataset.submarine=Dive.names[r.variant];
    if(air)el.dataset.aircraft=Aircraft.models[r.variant].name;
    at('.who').textContent=(duel?`P${i+1} · `:'')+(s.dive?Dive.names[r.variant]+' · ':air?Aircraft.models[r.variant].name+' · ':'')+name;
    if(match.relay){s.student=ClassPlay.runner(match,i,0);setRelayHeader(r)}
    if(match.coop){
      at('.who').textContent=`第 ${match.stage+1} 关 · ${Classroom.routes[match.game][match.stage]}`;
      r.target=Classroom.goal(level.gates.length,match.stage);
      at('.progress').insertAdjacentHTML('beforeend','<div class="classTarget"><b></b><span><i></i></span></div>');
    }
    at('.meter').classList.toggle('dense',level.gates.length>10);
    at('.meter').insertAdjacentHTML('beforeend',level.gates.map((g,k)=>k%Math.ceil(level.gates.length/25)===0||g.section!==level.gates[k+1]?.section?`<i data-gate="${k}" class="${g.section!==level.gates[k+1]?.section?'boundary':''}" style="left:${100*g.z/level.finishZ}%"></i>`:'').join(''));
    r.gateMarks=at('.meter').innerHTML;
    at('.distance').innerHTML='<span></span><b></b>';at('.distance span').textContent=duel?`P${i+1} 航线`:level.title;
    r.powerKey=i?'↑':(air||s.dive)&&!duel?'空格或 F':'F';
    at('.power').title=`${s.dive?'发出声呐':air?'释放脉冲':'使用能量加速'}（${i?p2PowerKeys:r.powerKey}）`;
    if(air||s.dive){initSteering(r);update(r);continue}
    let x=0,y=0,contact=null;
    // 跟踪本分屏起始的触点，避免第二个手指改变另一位选手的车道。
    el.addEventListener('touchstart',e=>{
      if(s.handoff||e.target.closest('button,.quiz')||s.phase!=='running'||contact!==null)return;
      const a=e.changedTouches[0];contact=a.identifier;x=a.clientX;y=a.clientY;
    },{passive:true});
    el.addEventListener('touchmove',e=>{
      if(paused||s.handoff||s.phase!=='running')return;
      const a=Array.from(e.changedTouches).find(t=>t.identifier===contact);if(!a)return;
      const dx=a.clientX-x;if(Math.abs(dx)>26&&Math.abs(dx)>Math.abs(a.clientY-y)){Run.move(s,Math.sign(dx));x=a.clientX;y=a.clientY}
    },{passive:true});
    for(const evt of ['touchend','touchcancel'])el.addEventListener(evt,e=>{if(Array.from(e.changedTouches).some(t=>t.identifier===contact))contact=null},{passive:true});
    flash(r,matchMedia('(pointer:coarse)').matches?'左右滑动换道，收集金色碎片':duel?`${i?'← →':'A D'} 换道 · ${r.powerKey} 加速`:ghost?(ghost.demo?'追赶示范影子':'追赶最佳影子'):'← → 换道，收集金色碎片',2.6);
    update(r);
  }
  iconsSound();fit();gameSound('launch');lastFrame=performance.now();
}
// 飞行与下潜共用连续输入，指针按各自半屏的坐标换算。
function initSteering(r){
  const {el,s,at}=r;
  el.classList.add(s.dive?'submerged':'airborne');r.directions=new Map();
  at('.numbers i').innerHTML=icon(s.dive?'shell':'target');at('.numbers i').title=s.dive?'金贝':'击落敌机';
  if(s.dive){
    at('.power i').innerHTML=icon('sonar');
    at('.numbers').insertAdjacentHTML('beforeend',`<i title="回声">${icon('sonar')}</i><b class="echoes"></b>`);
  }
  const duel=match.duel;
  el.querySelectorAll('.steer').forEach((b,i)=>{b.title=(i?'向右':'向左')+(s.dive?'移动':'飞行');b.setAttribute('aria-label',b.title)});
  if(r.ghost){
    r.ghostName=r.ghost.demo?'示范影子':'最佳影子';
    at('.stats').insertAdjacentHTML('beforeend',`<div class="ghostGoal">${icon('ghost')}<span>${r.ghostName}</span><b>${r.ghost.points} 分</b></div>`);
  }
  if(s.flight)at('.progress').insertAdjacentHTML('beforeend','<div class="squadInfo"><span></span><b></b></div>');
  function point(e){
    const box=el.getBoundingClientRect();
    if(s.dive)return Dive.steer(s,(e.clientX-box.left)/box.width);
    Flight.steer(s,(e.clientX-box.left-box.width/2)/AirView.dragWidth(box.width,box.height));
  }
  el.addEventListener('pointerdown',e=>{
    if(s.phase!=='running'||paused||s.handoff||s.exit||e.button!==0||e.target.closest('button,.quiz')||r.drag!=null)return;
    r.drag=e.pointerId;el.setPointerCapture(e.pointerId);point(e);
  });
  el.addEventListener('pointermove',e=>{if(!paused&&!s.handoff&&r.drag===e.pointerId)point(e)});
  for(const event of ['lostpointercapture','pointerup','pointercancel'])el.addEventListener(event,e=>{
    if(r.drag===e.pointerId)r.drag=null;
    r.directions.delete(e.pointerId);
  });
  const touch=matchMedia('(pointer:coarse)').matches;r.touch=touch;
  if(s.dive){
    r.pulseLabel=touch?'发出声呐':`声呐 · ${r.i?'↑':'F'}`;
    if(!r.ghost)flash(r,touch?'拖动潜艇 · 对准鲸尾点声呐':`${duel&&!r.i?'A D':'← →'} 移动 · 对准鲸尾按 ${r.i?'↑':'F'}`,2.8);
    return;
  }
  r.pulseLabel=duel&&!touch?`释放脉冲 · ${r.powerKey}`:'释放脉冲';
  const hint=touch?'拖动战机 · 点闪电释放脉冲':duel?`${r.i?'← →':'A D'} 移动 · ${r.powerKey} 脉冲`:'← → 移动 · 自动开火 · 躲开红区';
  if(!r.ghost)flash(r,hint,2.6);
}
function clearSteering(r){if(r.directions){r.directions.clear();if(r.drag!=null&&r.el.hasPointerCapture(r.drag))r.el.releasePointerCapture(r.drag);r.drag=null;r.s.goal=r.s.x}}
function diveHud(r,change){
  const {s,at}=r,aim=Dive.aim(s),meters=Math.floor(s.z+1e-8);
  change('.coins',s.shells);change('.echoes',s.echoes);
  change('.distance span',s.missions[s.section].name);
  change('.distance b',`${meters} / ${s.level.finishZ} m`);
  at('.meter b').style.width=100*s.z/s.level.finishZ+'%';
  const ready=aim.locked&&!s.taken&&!s.cd;
  at('.power').classList.toggle('ready',ready);
  at('.power span').style.width=(s.taken?0:s.cd?100*(1-s.cd/Dive.cooldown):Math.min(100,100*s.p/Dive.ringStart))+'%';
  change('.power b',s.taken?'回声已收集':s.cd?`冷却 ${s.cd.toFixed(1)}s`:ready?r.pulseLabel:
    !aim.visible?'等待鲸尾环':s.x<aim.x?'向右对准 →':'← 向左对准');
}
function flightHud(r,change){
  const {s,at}=r,b=s.boss;
  change('.coins',s.kills);
  change('.distance span',b?(b.final?'末段封锁':b.open?'核心暴露':b.name):s.gate===s.level.gates.length?'母舰接近':s.missions[s.section].name);
  change('.distance b',b?`装甲 ${Math.ceil(100*b.hp/b.max)}%`:`答题 ${s.gate} / ${s.level.gates.length}`);
  at('.meter b').style.width=100*(b?b.hp/b.max:Math.min(1,s.t/s.level.finishZ))+'%';
  if(b&&!r.cache.boss){r.cache.boss=true;r.el.classList.add('bossFight');at('.meter').querySelectorAll('i').forEach(el=>el.remove())}
  const mult=Flight.lock(s);
  change('.squadInfo span',b?(mult>1?'锁定 ×'+mult:'瞄准核心'):`僚机 ${s.wing} / 4${s.shield?' · 盾':''}`);
  change('.squadInfo b',b?`剩 ${Math.ceil(s.remaining)} 秒`:s.over?'火力增强':s.evolution===2?'双翼共鸣':s.evolution?'疾速僚机':s.twin?'双管主炮':'自动开火');
  const power=Math.floor(s.energy);
  if(r.cache.energy!==power){r.cache.energy=power;at('.power span').style.width=power+'%';at('.power').classList.toggle('ready',power===100)}
  const name=s.trait>=0?RouteQuiz.trait(true,s.trait)[2]:'';
  change('.power b',power===100?(name?name+(r.touch?'':r.i?' · ↑':' · F'):r.pulseLabel):`脉冲 ${power}%`);
}
function flash(r,msg,d=1,bad=false){const b=r.at('.effect');b.classList.toggle('bad',bad);b.textContent=msg;r.until=time+d}
function drive(r,d,key){
  if(!r||paused||r.s.handoff||r.s.thinking>0||match.perfectWinner!=null)return;
  if(r.s.phase==='question'){
    if(!r.s.routeQuiz)return;
    if(d)RouteQuiz.navigate(r,d);
    else if(r.choice>=0)answerNow(r,r.choice);
    return;
  }
  if(r.s.phase!=='running')return;
  if(r.s.dive){
    if(r.s.exit)return;
    if(d){if(key!=null)r.directions.set(key,d);Dive.steer(r.s,r.s.x+d*.05)}
    else Dive.ping(r.s);
    return;
  }
  if(r.s.flight){
    if(r.s.exit)return;
    if(d){if(key!=null)r.directions.set(key,d);Flight.steer(r.s,r.s.goal+d*.135)}
    else if(!Flight.pulse(r.s))flash(r,'击落敌机或躲开红区可充能');
    return;
  }
  if(d)Run.move(r.s,d);else if(!Run.boost(r.s))flash(r,'再收集 '+(20-r.s.energy)+' 枚碎片',.9)}
function setRelayHeader(r){
  const s=r.s;
  r.at('.who').textContent=r.name+' · '+s.student;
  r.at('.who').title=`第 ${Math.min(s.gate+1,s.level.gates.length)} 棒 · ${s.student}`;
}
function handoff(r){
  if(!ClassPlay.ready(match,r))return;
  clearSteering(r);setRelayHeader(r);r.at('.controls').hidden=true;
  const el=r.at('.handoff');el.hidden=false;
  el.innerHTML=`<div><small>${esc(r.name)} · 第 ${r.s.gate+1} 棒</small><strong>${esc(r.s.student)}</strong><p>本队已停表，请下一位就位</p>${btn('takeBaton','接棒出发','',r.i)}</div>`;
}
function classPrompt(r){
  const {s,i}=r,who=esc(s.student||'请老师口头点名'),named=match.coop&&Classroom.present(match.active).length;
  if(match.coop)return s.thinking>0?`<strong>全班思考　<span class="thinkSeconds">${Math.ceil(s.thinking)}</span> 秒</strong>${btn('callNow',named?'提前点名':'开始作答','',i)}`:
    `<strong>${who}</strong>${named?`<div>${named>1?btn('swapName','换人','',i):''}${btn('pickName','指定','',i)}</div>`:''}`;
  if(match.relay)return `<strong>第 ${s.gate+1} 棒 · ${who}</strong>${s.helpUsed?`<small>${s.helped?'队友讨论中':'已用求助'}</small>`:btn('askTeam','求助 ×1','',i)}`;
  return '';
}
function quiz(r){
  const {s}=r,box=r.quiz,q=s.level.gates[s.gate].question,feedback=s.phase==='feedback',a=s.attempts.at(-1);
  if(box.hidden){
    box.classList.remove('quick');box.hidden=false;box.innerHTML=`<div class="quizhead"><span>${s.dive?'深海补给':s.flight?'空中补给':'知识门'} ${s.gate+1} / ${s.level.gates.length}</span><div class="timer"><b></b></div><strong></strong></div><h2>${esc(q.prompt)}</h2><div class="answers">${q.options.map((v,k)=>`<button data-answer="${k}"><i>${r.i?(k+7)%10:k+1}</i><span>${esc(v)}</span></button>`).join('')}</div><div class="explain"></div>`;
    if(match.coop||match.relay)box.insertAdjacentHTML('afterbegin','<div class="classPrompt"></div>');
    box.scrollTop=0;r.cache['.quizhead strong']=null;r.cache.left=null;
    RouteQuiz.mount(r,match.duel);
  }
  if(match.coop||match.relay){
    const strip=r.at('.classPrompt');
    strip.hidden=feedback;
    // 开始答题前的迟到点击不能穿透到下一个选项。
    if(!feedback)strip.innerHTML=classPrompt(r);
  }
  box.classList.toggle('thinking',s.thinking>0&&!feedback);
  box.querySelectorAll('[data-answer]').forEach((b,k)=>{b.disabled=feedback||s.thinking>0||s.removed.includes(k);b.classList.toggle('removed',s.removed.includes(k));b.classList.toggle('good',feedback&&k===q.correctIndex);b.classList.toggle('bad',feedback&&!a.ok&&k===a.index&&a.reason!=='exclude')});
  const hint=box.querySelector('.explain');
  const nextStage=s.level.gates[s.gate+1]?.section;
  const chapter=nextStage!=null&&nextStage!==s.section?s.missions[nextStage]:null;
  if(feedback){
    box.classList.toggle('quick',a.quick);
    const msg=a.ok?`${a.quick?'闪电快答！':'答对了！'} +${a.points} 分 · −1 秒 · ${s.combo} 连对`:a.reason==='skip'?'已跳过，不计分':({timeout:'时间到',exclude:'排除了正确项',answer:'答错了'})[a.reason]+' · +2 秒';
    hint.innerHTML=`<b class="${a.ok?'goodText':'badText'}">${msg}</b>${a.rewardText?`<b class="surgeMessage">${a.rewardText}</b>`:''}　${a.ok?'':'正确答案 '+esc(q.options[q.correctIndex])+'。'}${esc(q.explanation)}`;
    if(chapter)hint.insertAdjacentHTML('beforeend',`<div class="nextTask">${icon('star')} 下一段　${chapter.name} · ${goalText(chapter)}</div>`);
    RouteQuiz.sync(r);
    if(s.routeQuiz&&(hint.scrollHeight>hint.clientHeight+3||hint.getBoundingClientRect().top<r.at('.answers').getBoundingClientRect().bottom)){
      RouteQuiz.layout(r,'card');lastDraw=-1;
    }
    // 长解析从结论开始读，避免直接跳到末行。
    if(!s.routeQuiz&&box.scrollHeight>box.clientHeight+4){
      box.classList.add('reading');box.scrollTop=hint.offsetTop-r.at('.quizhead').offsetHeight-16;
    }
  }else RouteQuiz.layout(r,prefs.display);
}
function chargeLine(r){
  const {s}=r,fill=s.correct%3,full=s.phase==='feedback'&&s.attempts.at(-1)?.surge;
  const signature=`${s.correct}:${s.combo}:${!!full}`;
  if(r.cache.charge===signature)return;
  r.cache.charge=signature;
  const name=s.dive?'广域声呐':s.flight?'免费脉冲':'超级冲刺';
  const el=r.at('.chargeLine');
  el.classList.toggle('charged',!!full);
  el.innerHTML=`${icon('bolt')}<span>${[1,2,3].map(i=>`<i class="${i<=fill||full?'lit':''}"></i>`).join('')}</span><b>${full?'蓄满':`再对 ${3-fill} 题 · ${name}`}</b><em>${s.combo} 连对</em>`;
  el.setAttribute('aria-label',`累计答对 ${s.correct} 题，连续答对 ${s.combo} 题`);
}
function update(r){
  const {s,at}=r,level=s.level;
  if(s.elapsedMs)gameSound('update',s,r.variant,sessions.length===2?r.i:undefined);
  for(let e of s.events){
    if((s.flight||s.dive)&&['gate','right','wrong','exclude'].includes(e))sound(e);
    if(e==='waitRing')flash(r,'鲸尾环出现后再发声呐');
    if(e==='aimLeft'||e==='aimRight')flash(r,e==='aimLeft'?'向左一点，再试一次':'向右一点，再试一次',.95);
    if(e==='echo')flash(r,'鲸歌回声  +15 分',1.2);
    if(e==='blocked')flash(r,'护盾挡住了水母',.85);
    if(e==='whales'){
      clearSteering(r);at('.controls').hidden=true;r.el.classList.add('whales');
      flash(r,`鲸歌回应 · ${s.level.finishZ} 米 · ${s.echoes} 道回声`,s.exit+.1);
    }
    // 护盾只有一声短震，真实受击带回弹。共用设备时只保留各半屏的独立反馈。
    if((e==='hit'||e==='blocked')&&sessions.length===1&&Art.canShake(prefs.low)&&navigator.vibrate){
      try{navigator.vibrate(e==='blocked'?14:s.dive?[24,24,12]:[35,22,16])}catch{}
    }
    if(e==='hit'){
      flash(r,s.dive?'碰到水母  +1.8 秒':s.flight?'受击  +1.8 秒':'撞击  +1.8 秒',.9,true);
    }
    if(e==='ready')flash(r,`脉冲就绪 · 点闪电或按 ${r.powerKey}`,1.2);
    if(e==='clutch')flash(r,s.trait===5?'极限闪避 · 焰羽齐射':'极限闪避 · 额外充能 +12',1.15);
    if(e==='shieldUp')flash(r,'月弧护航 · 护盾就绪');
    if(e==='guard')flash(r,'护盾抵挡 · 免罚时');
    if(e==='relay'&&!s.pulseFlash)flash(r,'中继机击破 · 额外充能 +10');
    if(e==='slipstream')flash(r,'掠浪擦身 · 冲刺 +1 秒');
    if(e==='finalWave')flash(r,'最后三成装甲 · 注意封锁方向',1.1);
    if(e==='evolve')flash(r,s.evolution===2?'双翼共鸣 · 全队火力提升':'疾速僚机 · 僚机射速提升',1.55);
    if(e==='openCore')flash(r,'核心暴露 · 跟紧弱点！',1.65);
    if(e==='boss')flash(r,'母舰来袭 · 对准核心伤害更高',1.9,true);
    if(e==='pulse'||e==='comboPulse'){flash(r,e==='pulse'?(s.trait>=0?RouteQuiz.trait(true,s.trait)[2]+' · 脉冲释放':'脉冲释放！'):'蓄能完成 · 全屏脉冲！',1.2)}
    if(e==='victory'||e==='escape'){clearSteering(r);at('.controls').hidden=true;flash(r,e==='victory'?'母舰击破！':'母舰撤离',1.4)}
    if(e==='boost')flash(r,'能量冲刺！');
    if(e==='coin'&&s.energy===20)flash(r,matchMedia('(pointer:coarse)').matches?'能量就绪 · 点下方闪电冲刺':`能量就绪 · ${r.powerKey} 冲刺`,1.4);
    if(e==='called'){quiz(r);sound('gate')}
    if(e==='gate'){clearSteering(r);ClassPlay.enter(match,r);r.until=0;at('.effect').textContent='';at('.controls').hidden=true;quiz(r)}
    if(['right','wrong','exclude'].includes(e)&&s.phase!=='running')quiz(r);
    if(e==='right'&&s.attempts.at(-1)?.surge)sound('surge');
    if(e==='resume'){r.quiz.hidden=true;RouteQuiz.clear(r);at('.controls').hidden=false;let a=s.attempts.at(-1);if(a.ok&&!s.exit){
      const text=s.dive?(s.combo%2===0?'连对护盾 · 声呐范围扩大':'声呐范围扩大'):s.flight?(s.arrivalPulse?'蓄能脉冲 · 母舰进场时释放':s.correct>4?'满编 · 火力增强':`僚机 +1${s.combo===2?' · 双管主炮':` · 编队 ${s.wing+1} 架`}`):`${a.quick?'闪电快答':'答对了'} · 冲刺 ${a.seconds} 秒`;
      flash(r,a.rewardText||(s.flight&&s.correct===1&&s.trait>=0?'僚机 +1 · '+RouteQuiz.trait(true,s.trait)[0]+'开启':text),a.rewardText?2:1.4);
    }
    if(match.relay&&s.gate<level.gates.length)handoff(r);
    }
    if(e==='finish'){at('.effect').textContent='';r.quiz.hidden=true;RouteQuiz.clear(r);at('.controls').hidden=true;at('.wait').hidden=sessions.length<2;at('.wait').innerHTML=`<strong>${s.dive?'已抵达海底':s.flight?(s.defeated?'母舰击破':'母舰撤离'):'已抵达终点'}</strong>等待另一位选手…`}
  }
  s.events.length=0;chargeLine(r);
  const change=(sel,val)=>{if(r.cache[sel]!==val){r.cache[sel]=val;at(sel).textContent=val}};
  if(time>=r.until&&r.until){at('.effect').textContent='';r.until=0}
  change('.clock',fmt(Run.time(s)));change('.correct',s.correct+'/'+level.gates.length);
  if(match.coop&&r.cache.targetHits!==s.correct){
    r.cache.targetHits=s.correct;
    const hit=s.correct>=r.target;
    change('.classTarget b',hit?'全班达标 · 争取三星':`全班目标 ${s.correct} / ${r.target} 题`);
    at('.classTarget').classList.toggle('met',hit);at('.classTarget i').style.width=Math.min(100,100*s.correct/r.target)+'%';
  }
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
  if(s.dive)diveHud(r,change);else if(s.flight)flightHud(r,change);else{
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
  if(!r.quiz.hidden&&s.thinking>0&&s.phase==='question'){
    if(r.cache.think!==Math.ceil(s.thinking)){r.cache.think=Math.ceil(s.thinking);at('.thinkSeconds').textContent=r.cache.think}
    change('.quizhead strong','停表');at('.quizhead strong').classList.remove('urgent');at('.timer b').style.width=100*s.thinking/match.think+'%';
  }else if(!r.quiz.hidden){
    change('.quizhead strong',s.quizLimit?s.left.toFixed(1)+'s':'不限时');
    at('.timer').classList.toggle('noLimit',!s.quizLimit);
    if(s.quizLimit&&r.cache.left!==s.left){r.cache.left=s.left;at('.timer b').style.width=s.left/s.quizLimit*100+'%'}
    at('.quizhead strong').classList.toggle('urgent',s.left<3);
  }
  if(r.ghost){
    r.shadow=s.dive?Dive.ghostAt(r.ghost,s.t):s.flight?Flight.ghostAt(r.ghost,s.t):Run.ghostAt(r.ghost.trail,s.elapsedMs);
    if(r.shadow&&!s.dive&&!s.flight)r.shadow.variant=r.ghost.variant;
    if((s.flight||s.dive)&&!r.shadow)change('.ghostGoal span','影子完赛');
  }
}
function loop(ms){
  // 偶发长帧拆成不超过 50ms 的物理步，不让低帧率把整局拖成慢动作。
  const dt=Math.min(.1,Math.max(0,(ms-lastFrame)*.001));lastFrame=ms;
  if(!paused)time+=dt;
  if(screen==='race'){
    adaptQuality(dt);
    const steps=dt>.05?2:1;
    if(match.perfectWinner!=null)match.hold-=dt;
    for(const r of sessions){
      const engine=r.s.dive?Dive:r.s.flight?Flight:Run;
      let dir=0;if(r.directions)for(const d of r.directions.values())dir+=d;
      ClassPlay.commit(match,r,classTools.replace);
      for(let i=0;i<steps;i++){
        const before=r.s.phase;
        ClassPlay.advance(match,r,engine,dt/steps,Math.sign(dir));
        if(before!==r.s.phase)break;
      }
      ClassPlay.commit(match,r,classTools.replace);
      update(r);
    }
    if(match.perfectWinner!=null?match.hold<=0:sessions.every(r=>r.s.phase==='done'))settle();
  }
  const refresh=lastDraw<0,interval=screen==='home'&&panel!=='pilots'?(prefs.low?125:33):prefs.low&&(flying()||diving())?32:0;
  if(refresh||(!paused&&ms-lastDraw>=interval)){
    lastDraw=ms;
    if(panel==='pilots')renderTrial(time);
    else if(screen==='home'&&(flying()||diving()))(diving()?DiveView:AirView).menu($('#scene'),prefs.pilots[0],sceneFor(pack),time,prefs.low,mode()===1?prefs.pilots[1]:undefined);
    else if(screen==='home')Scenery.render($('#scene'),{t:time,theme:sceneFor(pack),low:prefs.low});
    else for(const r of sessions){
      if(r.s.dive){
        const still=r.s.phase!=='running';
        if(still&&r.still&&!refresh)continue;
        DiveView.render(r.canvas,r.s,r.variant,prefs.low||sceneQuality===2,r.shadow);
        r.still=still;
      }
      else if(r.s.flight){
        if(r.s.routeQuiz&&r.still&&!refresh&&r.canvas._sky)continue;
        AirView.render(r.canvas,r.s,r.variant,prefs.low||sceneQuality===2,r.shadow);r.still=r.s.routeQuiz;
      }
      else{
        // 选项和倒计时由 DOM 更新。答题、反馈及等待对手时复用已冻结的赛道。
        const still=r.s.phase!=='running';
        if(still&&r.still&&!refresh&&r.canvas._sky)continue;
        r.still=still;
        Scenery.render(r.canvas,{state:r.s,t:time,ghost:r.shadow,theme:r.s.level.theme,low:prefs.low||sceneQuality===2,variant:r.variant});
      }
    }
  }
  requestAnimationFrame(loop);
}
function pause(){
  if(screen!=='race')return;
  release();stopAudio();screen='paused';paused=true;
  for(const r of sessions){ClassPlay.commit(match,r,classTools.replace);clearSteering(r)}
  const controls=sessions.map(r=>{
    const tag=match.duel?`P${r.i+1} · `:'';
    const undo=r.undo&&(match.perfectWinner==null||match.perfectWinner===r.i)?btn('undo',tag+'撤回上题','',r.i):'';
    const skip=!match.perfect&&r.s.phase==='question'?btn('skip',tag+'跳过异常题','',r.i):'';
    return undo+skip;
  }).join('');
  open('已暂停',`<div class="stack pauseMenu">${btn('resume','继续挑战')}${controls}${btn('restart','重新开始')}${match.perfectWinner==null?btn('finish','提前结算'):''}${btn('home','回到首页')}</div><p class="hint"><b>↑ ↓ 选择　回车确认　Esc 继续</b><br>撤回会回到上题开始时，恢复该侧成绩和点名进度。${match.perfect?'满分即胜局不能跳题。':'跳题不计个人正确率。'}提前结算不计积分、闯关星或最佳成绩。</p>`,'pause');
}
function undoSide(r){
  if(screen!=='paused'||!ClassPlay.undo(match,r,classTools.replace))return;
  RouteQuiz.clear(r);r.el.classList.remove('bossFight','whales');r.still=false;r.cache={};r.until=0;
  r.at('.wait').hidden=r.at('.handoff').hidden=r.quiz.hidden=true;
  if(r.s.flight)r.at('.meter').innerHTML=r.gateMarks;
  if(match.relay)setRelayHeader(r);
  update(r);resume();lastDraw=-1;
}
function callPicker(r){
  if(!match.coop||r.s.phase!=='question')return;
  pause();
  const c=match.active,list=Classroom.present(c);
  open('指定作答同学',`<p class="hint">已停表，提交后才记上场。已上场的同学也可再次指定。</p><div class="row">${list.map((n,i)=>btn('pickStudent',n+(c.used.includes(n)?' · 已上场':''),n===r.s.student?'active':'',i)).join('')}</div><div class="row end">${btn('resume','取消')}</div>`,'classPicker');
}
function takeBaton(r){
  if(paused||!r.s.handoff||match.perfectWinner!=null)return;
  r.s.handoff=false;r.at('.handoff').hidden=true;r.at('.controls').hidden=false;
  flash(r,r.s.student+' · 接棒出发',1.15);
}
function answerNow(r,index){
  if(!r||screen!=='race'||match.perfectWinner!=null)return;
  Run.answer(r.s,index);ClassPlay.commit(match,r,classTools.replace);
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
  if(match.kind!=='race'||match.perfectWinner!=null||activePack.retry||entries.some(a=>a.early))return;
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
  if(!g||(!a.flight&&!a.dive)||a.early||r.s.attempts.some(v=>v.reason==='skip'))return '';
  const diff=a.points-g.points,delta=lead(a,g);
  const outcome=delta>0?'战胜':delta<0?'未超越':'战平';
  const margin=diff?`${diff>0?'领先':'落后'} ${Math.abs(diff)} 分`:delta?`同分，用时${delta>0?'更短':'更长'}`:'同分同用时';
  return `<p class="ghostResult">${icon('ghost')}${outcome}${r.ghostName} · ${margin}<small>${g.points} 分 · ${sec(g.ms)}</small></p>`;
}
function practice(questions){
  if(!questions.length)return;
  start({id:'retry',retry:true,title:'错题重练',theme:screen==='result'?activePack.theme:pack.theme,questions});
}
function recentLessons(){
  return Classroom.lessons(history.filter(a=>a.className===classTools.current().label&&!a.practice).flatMap(a=>a.mistakes||[]));
}
function showLesson(rows){if(!rows.length)return notify('暂无可讲评的题目');lesson={rows,n:0,shown:false};renderLesson()}
function renderLesson(){
  const {rows,n,shown}=lesson;
  open('匿名讲评',classTools.views.question(rows[n],n,rows.length,shown),'lesson',true);
}
function lessonBack(){lesson=null;if(screen==='result')open(...resultPage.args);else scores()}
function settle(){
  if(match.settled)return;
  match.settled=true;
  for(const r of sessions)ClassPlay.commit(match,r,classTools.replace);
  stopAudio();close();screen='result';paused=true;lastDraw=-1;
  if(sessions.every(r=>!r.s.early)) {if(flying()||diving())sound('finish');else gameSound('finish')}
  const playedAt=Date.now(),date=new Date(playedAt).toLocaleString('zh-CN',{hour12:false});
  const entries=sessions.map(r=>({...(r.s.dive?Dive:r.s.flight?Flight:Run).result(r.s),name:r.name,pilot:Pilots[r.variant].name,pace:r.s.flight||r.s.dive?null:prefs.pace,title:activePack.title,stage:activePack.plan.stage,playedAt,date,mode:(r.s.dive?'深海下潜 · ':r.s.flight?'飞行突围 · ':'')+['单人','双人 P'+(r.i+1),'影子'][mode()]}));
  const logs=sessions.map(r=>r.s.attempts);
  const winner=ClassPlay.winner(match,entries,logs),early=entries.some(e=>e.early);
  const classPlay=match.relay||match.coop;
  entries.forEach((a,i)=>{
    const s=sessions[i].s;
    a.className=match.before.label;a.quizPoints=s.quizPoints;
    if(classPlay||match.practice)a.mode=gameTitle()+' · '+(match.coop?`全班闯关 ${match.stage+1}`:match.relay?'接力 P'+(i+1):'错题重练');
    if(match.perfectWinner!=null){a.perfectWinner=winner===i;a.mode+=a.perfectWinner?' · 满分即胜':' · 对方满分';a.points-=a.bonus;a.bonus=0;a.grade=winner===i?'S':'—';a.badges=winner===i?['率先满分']:[]}
    if(match.practice)a.practice=true;
    if(classPlay)a.turns=s.attempts.filter(t=>t.student&&Classroom.submitted(t)).map(t=>({name:t.student,ok:t.ok,helped:t.helped}));
  });
  const next=Classroom.profile(match.active);
  const awards=Classroom.awards(next,match,entries,logs,winner);
  if(!match.practice&&!early&&(awards.stars||awards.earned.some(Boolean)))classTools.replace(next);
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
    const breakdown=a.dive?`金贝 ${s.shells*3} + 回声 ${s.echoes*15}`:a.flight?`击落 ${s.kills*5} + 母舰 ${s.defeated?250:0}`:`碎片 ${s.chips*10}`;
    const stats=a.dive?[['金贝',a.shells],['回声',a.echoes+'/'+a.goal]]:a.flight?[['击落',a.kills],['受击',a.hits]]:[['碎片',a.chips],['碰撞',a.hits]];
    a.mistakes=Classroom.mistakes(s.attempts);a.earned=awards.earned[i];
    if(match.coop)a.routeStars=awards.stars;
    if(!match.practice)history.unshift(a);
    const tags=(a.earned?`<span class="tag warm">积分 +${a.earned}</span>`:'')+(a.turns?.length?`<span class="tag">${new Set(a.turns.map(t=>t.name)).size} 人上场</span>`:'');
    return `<div class="block"><div class="row between"><b>${entries.length===2?`P${i+1} · `:''}${esc(a.name)} · ${esc(a.title)}</b>${best?'<span class="tag warm">新纪录</span>':''}</div><div class="scorecard"><span class="grade">${a.grade}</span><div><strong class="points">${a.points}</strong> 分<div class="hint">答题 ${s.quizPoints} + ${breakdown} + 时间 ${a.bonus}</div></div></div><div class="summary">${[['计分用时',sec(a.ms)],['答对',a.correct+'/'+a.n],...stats].map(([l,v])=>`<span><small>${l}</small><strong>${v}</strong></span>`).join('')}</div>${a.dive?`<p class="hint">下潜 ${a.depth} 米　碰到水母 ${a.hits} 次　护盾抵挡 ${a.blocked} 次</p>`:''}${a.dive?'':`<p class="skillReport">${a.trait>=0?RouteQuiz.trait(!!a.flight,a.trait)[0]:'统一性能'}　${a.flight?`核心锁定 ${a.accuracy}%　主动闪避 ${a.dodgeCount} 次　极限闪避 ${a.dodges} 次`:`擦身 ${a.dodges} 次　护盾抵挡 ${a.blocks} 次`}</p>`}${stageReport(s,a)}<div class="row">${tags}${a.badges.map(b=>`<span class="tag">${b}</span>`).join('')}${r.errors.length&&!match.coop?btn('retry',`错题重练 (${r.errors.length})`,'',i):''}</div>${a.flight||a.dive?ghostSummary(r,a):match.kind==='race'&&mode()===2&&prev?`<p class="hint">上次最佳 ${prev.points} 分 · ${sec(prev.ms)}</p>`:''}<details style="margin-top:1em" ${sessions.length===1&&!classPlay?'open':''}><summary>逐题回顾</summary>${review(s)}</details></div>`;
  }).join('');
  if(!match.practice){history=history.slice(0,30);save('history.v1',history)}
  let title=entries.some(a=>a.early)?'提前结算':entries[0].dive?'下潜完成 · 鲸歌回应':entries[0].flight?(entries[0].defeated?'突围成功 · 母舰击破':'飞行结束 · 母舰撤离'):'挑战完成';
  if(match.duel&&!early)title=awards.empty?'本局无人答对 · 不排名':winner===-1?'平局':(match.relay?entries[winner].name:'P'+(winner+1))+(match.perfectWinner!=null?' · 满分即胜':' 获胜');
  if(match.coop&&!early)title=awards.stars?'全班通关 · '+Classroom.routes[match.game][match.stage]:'全班挑战 · 再试一回';
  if(match.practice)title=(early?'结束重练':'重练完成')+' · 不计入原成绩';
  const rows=Classroom.lessons(entries.flatMap(a=>a.mistakes));
  const group=siblings(pack),nextPack=activePack.retry||classPlay?null:group[group.indexOf(pack)+1];
  const canSwap=!activePack.retry&&!classPlay&&activePack.plan.available>activePack.plan.n;
  const onward=classPlay?btn('routes',match.coop&&awards.stars&&match.stage<2?'前往下一关':'返回课堂挑战','primary'):
    btn('switchBank','选择题库')+(nextPack?btn('nextLesson',`下一套 · ${nextPack.title}`,'primary',nextPack.id):'');
  const banner=match.coop?`<div class="classFinish"><div><strong>闯关星</strong><span class="stars">${stars(3,awards.stars)}</span></div><small>全班答对 ${entries[0].correct} / ${entries[0].goal} 题 · 通关需要 ${Classroom.goal(entries[0].goal,match.stage)} 题 · 最佳 ${next.stars[match.game][match.stage]} 星</small></div>`:'';
  const lessonButtons=rows.length?`<div class="row recapTools"><b class="grow">${rows.length} 道题待复习</b>${btn('lecture','匿名讲评','primary')}${btn('retryAll','全班重练')}</div>`:'';
  const nav=`<div class="row end resultNav">${btn('home','回到首页')}${match.practice?'':btn('csv','导出成绩')}${btn('restart','再来一局',nextPack||classPlay?'':'primary')}${canSwap?btn('anotherSet','换一组题'):''}${onward}</div>`;
  const args=[title,nav+banner+lessonButtons+`<div class="${entries.length===2?'podium':''}">${result}</div>`,'result',entries.length===2||classPlay];
  resultPage={args,rows};open(...args);
}
// 本地课堂工具，用户文本只作为文本或转义后的属性值使用。
let trial;
function choosePilot(){
  const duel=mode()===1;
  trial={flight:flying()?Flight.start(Stages.prepare(pack,optionsFor(pack))):null,picks:prefs.pilots.slice(),player:0,action:0,start:time,last:time,a:0,z:0,level:{gates:[],obstacles:[],chips:[],finishZ:Infinity}};
  open(diving()?'选择专属潜艇':flying()?'选择专属战机':'选择角色',`<div class="pilotLayout ${diving()?'subDock':flying()?'hangar':''}"><div class="lineup">${duel?`<div class="pickPlayer">${btn('selectPlayer','P1','','0')}${btn('selectPlayer','P2','','1')}</div>`:''}
    <div class="squad">${Pilots.map((h,i)=>`<button class="candidate" style="--tone:${h.color}" data-act="setPilot" data-id="${i}">${flying()?`<canvas class="modelShot" width="396" height="280" data-model="${i}"></canvas>`:''}<img src="${diving()?DiveView.models[i]:h.image}" draggable="false" alt=""><span><b>${h.name}</b><small>${diving()?Dive.names[i]:flying()?Aircraft.models[i].name:h.kind}</small></span><i>${icon('check')}</i></button>`).join('')}</div></div>
    <div class="demo"><div class="tryTrack"><canvas id="trial"></canvas><b id="demoTitle"></b></div><div class="tryModes">${(diving()?['下潜','声呐','护盾']:flying()?['单机','编队','强化']:['跑步','冲刺','闪电快答']).map((v,i)=>btn('previewMove',v,'',i)).join('')}</div></div></div>
    ${diving()?'':'<div class="skillPanel" aria-live="polite"></div>'}
    <div class="row between"><small class="grow">${duel?'点 P1、P2 分别选人。':''}${diving()?'点选潜艇和动作可试听。六艘潜艇的速度和声呐范围相同。':traitsOn()?(flying()?'首次答对开启专属能力。点战机可试听炮声。':'点角色可试听。3 秒内答对触发金色冲刺。'):'当前使用统一性能，可在游戏设置中启用特性。'}</small>${btn('savePilots','确认选择','primary')}</div>`,'pilots',true);
  if(flying())$$('.modelShot').forEach(el=>Aircraft.draw(el.getContext('2d'),+el.dataset.model,198,136,2.39,0,false,0,true));
  trial.canvas=$('#trial');Scenery.fit(trial.canvas,prefs.low);updateTrial();
}
function updateTrial(){
  const {player,picks,action}=trial,h=Pilots[picks[player]];
  const ship=Aircraft.models[picks[player]];
  if(!diving()){
    const [name,detail,active,desc]=RouteQuiz.trait(flying(),picks[player]);
    $('.skillPanel').innerHTML=`<div><b>${name}</b> ${detail}</div>${active?`<div><b>${active}</b> ${desc}</div>`:''}`;
    if(trial.flight){trial.flight.evolution=action;trial.flight.trait=traitsOn()?picks[player]:-1}
  }
  $('#demoTitle').textContent=diving()?h.name+' · '+Dive.names[picks[player]]:flying()?ship.name+' · '+ship.weapon:h.name+' · '+h.kind;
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
  if(diving())return DiveView.preview(canvas,picks[player],sceneFor(pack),t-start,prefs.low,action);
  if(trial.flight){
    const f=trial.flight;Flight.preview(f,Math.min(.05,t-last),action);trial.last=t;
    AirView.render(canvas,f,picks[player],prefs.low);return;
  }
  const dt=Math.min(.05,t-last),rush=action?1:0;
  trial.a+=dt*Run.strideRate(prefs.pace,rush);trial.z+=dt*Stages.runSpeed(prefs.pace,rush);trial.last=t;
  const s={phase:'running',level,step:trial.a,lean:0,stun:0,playerX:0,z:trial.z,gate:0,ob:0,coin:0,rush,boost:rush,quick:action===2?1:0,pulse:rush*Math.max(0,1-((t-start)%2.6)*1.85),pickup:0};
  Scenery.render(canvas,{state:s,preview:true,t,theme:sceneFor(pack),variant:picks[player],low:prefs.low});
}

let lengthDraft;
function lengthPanel(classSetup=null){
  const source=classSetup&&!pack.id?Run.packs[0]:pack;
  const coop=classSetup?.kind==='coop',unit=coop?'全班':classSetup?'每队':'每人';
  lengthDraft={...optionsFor(source),source,classSetup};
  if(classSetup&&!pack.id&&!prefs.configured){lengthDraft.goal=4;lengthDraft.offset=0}
  // 从设置页进入时带上未保存的选项。返回时还原草稿，确认时一起写入。
  if(panel==='settings')lengthDraft.settings=readSettings();
  const {n,available}=Stages.describe(source,lengthDraft);
  const choices=goals.map(k=>`<button data-act="setGoal" data-id="${k}"><b>${Stages.goalName(k)}</b><small>${k||available} 题</small></button>`).join('');
  const routes=Array.from({length:8},(_,i)=>{
    const stage=i+1,plan={stage,n:8},name=diving()?Dive.feature(plan):Stages.feature(plan,flying());
    return `<option value="${stage}" ${stage===prefs.stage?'selected':''}>${Stages.difficulty(stage)} ${stage} · ${name}</option>`;
  }).join('');
  const colors=diving()?['水蓝','霞紫','碧绿']:flying()?['蓝紫','玫紫','青绿']:['晴日','暮光','星夜'];
  const scenes=['沿用原配色',...colors].map((name,i)=>`<option value="${i-1}" ${prefs.scene===i-1?'selected':''}>${name}</option>`).join('');
  const timers=Stages.durations.map(k=>btn('setLimit',k?k+' 秒':'不限时','',k)).join('');
  open('对局设置',`<div class="planTitle"><span class="tag">${gameTitle()}</span><b>${esc(source.title)}</b><small>${pack.id?'共':'示例'} ${available} 题</small></div>
  <div class="planLabel"><b>${unit}题数</b><label>自选 <input type="number" min="1" step="1" max="${available}" inputmode="numeric" value="${n}" id="goalInput" aria-label="自选${unit}题数"> 题</label></div>
  <div class="planChoices" id="chooseGoal">${choices}</div>
  <p class="error" id="planError" role="alert"></p><b class="planLabel">每题限时</b><div class="planChoices" id="chooseLimit">${timers}</div>
  <div class="playOptions"><label>游戏难度<select id="gameStage">${routes}</select></label><label>场景配色<select id="gameScene" ${coop?'disabled':''}>${coop?`<option>随关卡 · ${colors[classSetup.stage]}</option>`:scenes}</select></label></div>
  <div class="routePreview" aria-live="polite"></div>
  <div class="row between planActions">${btn('rotateSet','换一组题')}${btn('saveLength',lengthDraft.settings?'保存全部设置':'确认设置','primary')}</div>`,'length');
  $('#gameStage').onchange=e=>{lengthDraft.stage=+e.target.value;showPlan()};
  $('#gameScene').onchange=e=>{lengthDraft.scene=+e.target.value;showPlan()};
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
  lengthDraft.goal=goal;lengthDraft.offset=prefs.offsets[`${lengthDraft.source.id}:${goal}`]||0;
  if(reset)$('#goalInput').value=Stages.count(lengthDraft.source,goal);
  $('#planError').textContent='';$('[data-act="saveLength"]').disabled=false;
  showPlan();
}
function showPlan(){
  const {source,classSetup}=lengthDraft,coop=classSetup?.kind==='coop',relay=classSetup?.kind==='relay';
  const p=Stages.prepare(source,lengthDraft),{plan}=p,{available,n,offset}=plan;
  const {pace,tempo}=lengthDraft.settings||prefs,est=diving()?Dive.estimate(plan,tempo):Stages.estimate(plan,flying(),pace,tempo);
  const level=diving()?Dive.course(p):flying()?Stages.course(p,0,true):Run.makeLevel(p);
  const metric=diving()?`下潜 ${est.finishZ} 米`:flying()?`巡航 ${Math.round(est.finishZ)} 秒 + 母舰战`:`全程 ${est.finishZ} 米`;
  const overlap=Math.max(0,2*n-available);
  const pair=relay?'每队': '每人';
  const info=coop?`全班 ${n} 题，答对 ${Classroom.goal(n,classSetup.stage)} 题通关。`:
    relay||mode()===1?`${pair} ${n} 题，${!overlap?'两份题单不重复':available===1?'共用这道题':`有 ${overlap} 题相同，顺序错开`}。`:
    lengthDraft.goal>available?`题库有 ${available} 题，按实际题量出题。`:`本局 ${n} 题。`;
  const first=coop?(offset+classSetup.stage*n)%available:offset;
  const group=available>n?`从第 ${first+1} 题开始。`:'';
  const think=coop?classSetup.think:0;
  const timing=think?`含每题 ${think} 秒集体思考和 3 秒作答。`:relay?'按每题作答 3 秒估算，不含交棒与求助。':'按每题思考 3 秒估算，实际时长随表现变化。';
  const list=level.sections.map(m=>{
    const range=m.start+1===m.end?m.end:`${m.start+1}–${m.end}`;
    return `<li><span>${range} 题</span><b>${m.name}</b><small>${goalText(m)}</small></li>`;
  }).join('');
  const setActive=(selector,value)=>$$(selector).forEach(b=>{const yes=+b.dataset.id===value;b.classList.toggle('active',yes);b.setAttribute('aria-pressed',String(yes))});
  setActive('#chooseGoal button',lengthDraft.goal);setActive('#chooseLimit button',plan.seconds);
  $('.routePreview').innerHTML=`<div class="row between"><strong>约 ${spanText(est.duration+n*think)}</strong><b>${metric}</b></div><ol>${list}</ol><p>${info}${group}${timing}</p>`;
  const rotate=$('[data-act="rotateSet"]');rotate.disabled=n>=available||!!$('#planError').textContent;
  rotate.textContent=n>=available?'已选全部题目':'换一组题';
}
function rotateSet(startNow=false){
  const plan=startNow?activePack.plan:Stages.describe(lengthDraft.source,lengthDraft);
  if(plan.n>=plan.available)return;
  const offset=Stages.nextOffset(plan);
  if(startNow){prefs.offsets[`${pack.id}:${prefs.goal}`]=offset;remember();select(pack.id);start();return}
  lengthDraft.offset=offset;showPlan();
}
function saveLength(){
  if($('#planError').textContent)return;
  const {goal,seconds,stage,scene,settings}=lengthDraft;
  const offsets={...prefs.offsets,[`${lengthDraft.source.id}:${goal}`]:Stages.describe(lengthDraft.source,lengthDraft).offset};
  saveSettings({...settings,goal,seconds,stage,scene,offsets,configured:true});
}
function help(){
  GameGuide.show({open,icon,esc,goalText,limitText,spanText,pack:Stages.prepare(pack,optionsFor(pack)),
    flight:flying(),dive:diving(),variant:prefs.pilots[0],pace:prefs.pace,duel:mode()===1,tap:()=>sound('tap')});
}
function readSettings(){
  return {display:$('#quizDisplay').value,abilities:$('#abilities').value,pace:+$('#speed').value,tempo:+$('#pace').value,low:$('#low').checked,sound:$('#music').checked,perfect:$('#perfectWin').checked,ranked:$('#countRanks').checked};
}
function saveSettings(changes){
  const next={...prefs,...changes};
  if(!save('prefs.v1',next))return;
  prefs=next;
  if(!prefs.sound)stopAudio();
  close();select(pack.id);fit();classTools.back();
}
function settings(values=prefs){
  const selectRule=(id,label,value,choices)=>`<label class="block row between"><b>${label}</b><select id="${id}">${choices.map(([key,name])=>`<option value="${key}" ${value===key?'selected':''}>${name}</option>`).join('')}</select></label>`;
  const routeSettings=`<div ${diving()?'hidden':''}>${selectRule('quizDisplay','答题展示',values.display,[['auto','智能切换'],['scene','场景优先'],['card','经典题卡']])}${selectRule('abilities','角色特性',values.abilities,[['auto','单人和影子开启'],['on','全部开启'],['off','统一性能']])}<p class="hint">长题自动切换题卡。双人默认统一性能，不同特性的成绩单独保存。</p></div>`;
  open('游戏设置',`<div class="block row between"><span><b>对局设置</b><br><small>难度 ${prefs.stage} · ${planFor(pack).n} 题 · ${limitText(prefs.seconds)}</small></span>${btn('length','调整难度、题数与限时')}</div>${routeSettings}<div ${flying()||diving()?'hidden':''}><div class="block row between"><b>跑步速度</b><select id="speed">${[[1,'课堂 · 1 倍'],[1.25,'疾跑 · 1.25 倍'],[1.45,'极速 · 1.45 倍']].map(([k,n])=>`<option value="${k}" ${values.pace===k?'selected':''}>${n}</option>`).join('')}</select></div><p class="hint">跑速同时影响普通跑和冲刺。各档最佳成绩与影子轨迹分开保存。</p></div><div class="block row between"><b>答题反馈停留时间</b><select id="pace">${['快速','标准','舒缓'].map((v,i)=>`<option value="${i}" ${values.tempo===i?'selected':''}>${v}</option>`).join('')}</select></div><label class="block row between">双人和接力满分即胜<input type="checkbox" id="perfectWin" ${values.perfect?'checked':''}></label><label class="block row between">实名选手及团队计入积分榜<input type="checkbox" id="countRanks" ${values.ranked!==false?'checked':''}></label><label class="block row between">轻量动效<input type="checkbox" id="low" ${values.low?'checked':''}></label><label class="block row between">游戏音效<input type="checkbox" id="music" ${values.sound?'checked':''}></label><p class="hint">轻量模式会关闭撞击震动、减少粒子并降低画面分辨率。题库和成绩保存在当前浏览器，换电脑前可以导出课堂包。</p><div class="row">${btn('pack','导出课堂包')}${btn('import','导入课堂包')} ${btn('savePrefs','保存设置','primary')}</div>`,'settings');
}
function scores(){open('成绩记录',`<div class="row between">${btn('classRanks','班级积分榜')}${recentLessons().length?btn('recentLesson','本班匿名讲评'):''}<b>本机最近 ${history.length} 条</b>${btn('csv','导出 CSV','primary')}</div>${!history.length?'<div class="empty">完成一局后，这里会记录得分、用时和正确率。</div>':history.map((a,i)=>`<div class="block"><div class="row between"><b>${a.className?esc(a.className)+' · ':''}${esc(a.name)} · ${esc(a.title)}</b><span class="tag warm">${esc(a.grade)}　${Number(a.points)} 分</span>${Array.isArray(a.mistakes)&&a.mistakes.length?btn('historyLesson','匿名讲评','',i):''}</div><p class="hint">${esc(a.mode)} · ${Stages.validStage(a.stage)?'难度 '+a.stage+' · ':''}${esc(a.pilot||"赤尾")} ${a.trait==null?'':a.trait<0?' · 统一性能':' · '+esc(RouteQuiz.trait(!!a.flight,a.trait)?.[0])} ${a.flight||a.dive?'':`· ${Number(a.pace)||1} 倍`} · ${esc(a.date)}　计分 ${sec(Number(a.ms))}　${Number.isFinite(a.actualMs)?`实际 ${sec(a.actualMs)}　${Number(a.goal)} 题 · ${limitText(Number(a.seconds))}　阶段星 ${Number(a.stars)}/${Number(a.possible)}　`:''}答对 ${Number(a.correct)}/${Number(a.n)}　${a.dive?`下潜 ${Number(a.depth)} 米　金贝 ${Number(a.shells)}　回声 ${Number(a.echoes)}　水母罚时 ${Number(a.hits)} 次　护盾抵挡 ${Number(a.blocked)} 次 ${a.early?'提前结算':''}`:a.flight?`击落 ${Number(a.kills)}　受击 ${Number(a.hits)}　${a.accuracy==null?'':`锁定 ${Number(a.accuracy)}%　极限闪避 ${Number(a.dodges)} 次　`}${a.early?'提前结算':a.defeated?'母舰击破':'母舰撤离'}`:`碎片 ${Number(a.chips)}　碰撞 ${Number(a.hits)} ${a.early?'提前结算':''}`}</p></div>`).join('')}`,'history')}
function download(name,data,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function csv(){if(!history.length)return notify('还没有比赛记录');const rows=[['时间','姓名','题库','模式','评价','总分','计分用时（秒）','答对','总题数','正确率','碎片','碰撞','提前结算','角色','跑速倍率','击落','受击','僚机','母舰','实际用时（秒）','计划题数','每题限时（秒）','题组起始题号','获得星数','总星数','下潜深度（米）','金贝','回声','水母罚时次数','护盾抵挡次数','游戏难度','班级','闯关星','积分','作答顺序','角色特性','核心锁定率','主动闪避','极限闪避或擦身'],...history.map(a=>[a.date,a.name,a.title,a.mode,a.grade,a.points,(a.ms/1000).toFixed(2),a.correct,a.n,Math.round(a.ratio*100)+'%',a.chips??'',a.flight||a.dive?'':a.hits,a.early?'是':'否',a.pilot||'赤尾',a.flight||a.dive?'':Number(a.pace)||1,a.kills??'',a.flight?a.hits:'',a.wing??'',a.flight?(a.early?'提前结算':a.defeated?'击破':'撤离'):'',Number.isFinite(a.actualMs)?(a.actualMs/1000).toFixed(2):'',a.goal??'',a.seconds===0?'不限时':a.seconds??'',Number.isFinite(a.offset)?a.offset+1:'',a.stars??'',a.possible??'',a.depth??'',a.shells??'',a.echoes??'',a.dive?a.hits:'',a.blocked??a.blocks??'',a.stage??'',a.className??'',a.routeStars??'',a.earned??'',Array.isArray(a.turns)?a.turns.map(t=>String(t?.name||'')+(t?.ok?'✓':'×')+(t?.helped?'（求助）':'')).join('、'):'',a.trait==null?'':a.trait<0?'统一性能':RouteQuiz.trait(!!a.flight,a.trait)?.[0]||'',a.accuracy==null?'':a.accuracy+'%',a.dodgeCount??'',a.dodges??''])];download('知途突围-课堂成绩.csv',Banks.csv(rows),'text/csv;charset=utf-8')}
const classTools=createClassTools({$, $$,btn,esc,icon,stars,limitText,read,saveImport,notify,open,close,
  getPrefs:()=>prefs,getPlan:planFor,getBank:()=>pack,gameTitle,library,lengthPanel,start,download,
  getHistory:()=>history,applyHistory:rows=>{history=rows},
  refresh:id=>{select(id??prefs.id);if(id)trackBank(id)},readRoster:()=>[roster,draw],applyRoster:(names,used)=>{roster=names;draw=used}});
let draft,restoreData;
const views=createLibraryViews({btn,esc,icon});
let libraryState={source:'mine',filter:null,query:''},pasteDraft;
function filterNames(){
  if(libraryState.source==='samples')return [...new Set(Run.packs.map(categoryOf))];
  return banks.some(p=>!p.category)?categories.concat(''):categories;
}
function library(source='mine'){
  libraryState={source,filter:null,query:''};renderLibrary();
}
function renderLibrary(){
  const names=filterNames(),first=libraryState.source==='mine'&&!banks.length&&!categories.length;
  if(!names.includes(libraryState.filter))libraryState.filter=null;
  open('选择题库',views.browse(libraryState,names,first),'banks',true);
  if(!first){
    $('#bankSearch').oninput=e=>{libraryState.query=e.target.value;showBanks()};
    showBanks();
  }
}
function showBanks(){
  const {source,filter,query}=libraryState,search=query.trim().toLowerCase();
  const byId=source==='recent'?new Map(packs().map(p=>[p.id,p])):null;
  const all=byId?prefs.recent.map(id=>byId.get(id)).filter(Boolean):source==='samples'?Run.packs:banks;
  const items=all.filter(p=>(filter===null||categoryOf(p)===filter)&&(!search||[p.title,categoryLabel(p)].some(v=>v.toLowerCase().includes(search))));
  const cards=items.map(p=>{
    const best=records[recordKey(p)];
    return views.card(p,{selected:p.id===pack.id,badge:categoryLabel(p),stars:stars(planFor(p).n<3?1:3,best?.maxStars||0),points:best?.points});
  }).join('');
  const empty=search?'没有匹配的题库，试试其他名称或分类。':source==='recent'?'选用过的题库会出现在这里。':'还没有题库，可以新建、导入或粘贴题目。';
  $('#bankResults').innerHTML=`<div class="bankSummary"><b>${items.length} 套题库 · ${items.reduce((n,p)=>n+p.questions.length,0)} 题</b><small>点题库名称选用</small></div><div class="bankGrid">${cards||`<p class="empty">${empty}</p>`}</div>`;
}
function manager(index=-1,focus=false){
  open('管理分类',views.manager(categories,banks,index),'categories');
  const input=$('#categoryName');
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();saveCategory(index,input.value)}};
  if(focus)input.select();
}
function saveCategory(index,name){
  try{
    const next=Banks.changeCategory(categories,banks,index,name);
    if(!saveImport({'categories.v1':next.names,'banks.v2':next.items}))return;
    if(index>=0&&libraryState.filter===categories[index])libraryState.filter=name===null?'':name.trim();
    categories=next.names;banks=next.items;select(prefs.id);
    if(index===-1){libraryState={source:'mine',filter:name.trim(),query:''};renderLibrary()}
    else manager();
  }catch(error){notify(error.message)}
}
function moveCategory(index,delta){
  const next=categories.slice(),target=index+delta;
  if(!next[target])return;
  [next[index],next[target]]=[next[target],next[index]];
  const top=content.scrollTop;
  if(save('categories.v1',next)){categories=next;manager();content.scrollTop=top}
}
function deleteBank(id){
  const next=banks.filter(b=>b.id!==id),scores={...records},settings={...prefs,offsets:{...prefs.offsets},recent:prefs.recent.filter(k=>k!==id)};
  if(id===prefs.id)settings.id=next[0]?.id||'';
  clearRecords(id,scores,settings.offsets);
  if(!saveImport({'banks.v2':next,'records.v1':scores,'prefs.v1':settings}))return;
  banks=next;records=scores;prefs=settings;select(prefs.id);renderLibrary();
}
function newBank(questions,title=''){
  const category=panel!=='settings'&&libraryState.source==='mine'?libraryState.filter||'':'';
  editor({title,theme:0,category,questions});
}
function pasteQuestions(){
  pasteDraft=null;
  if(panel==='editor'){collect();pasteDraft=draft}
  open('粘贴题目',views.paste(),'paste');$('#pasteText').focus();
}
function appendQuestions(target,questions){
  const existing=target.questions.slice(),last=existing.at(-1);
  if(last&&!last.prompt&&!last.explanation&&!last.options.some(Boolean))existing.pop();
  editor({...target,questions:existing.concat(questions)});
  if(existing.length)$$('.editor')[existing.length].scrollIntoView({block:'start'});
}
function parsePaste(){
  try{
    const questions=Banks.parse($('#pasteText').value,'txt');
    if(pasteDraft)appendQuestions(pasteDraft,questions);
    else newBank(questions);
  }catch(error){notify(error.message)}
}

function blank(){return {prompt:'',options:['','','',''],correctIndex:0,explanation:''}}
function editor(p){
  draft=p;
  const option=(q,i,v,j)=>{
    const letter='ABCD'[j];
    return `<label><input aria-label="选项 ${letter} 正确" type="radio" name="q${i}" ${q.correctIndex===j?'checked':''}><span>${letter}</span><textarea rows="${lines(v)}" placeholder="选项 ${letter}" aria-label="选项 ${letter}">${esc(v)}</textarea></label>`;
  };
  const lines=v=>Math.min(4,String(v??'').split('\n').length);
  const questions=p.questions.map((q,i)=>`<div class="block editor">
    <div class="row between"><b>第 ${i+1} 题</b>${btn('removeQ','移除','danger',i)}</div>
    <textarea rows="2" placeholder="填写题干" aria-label="第 ${i+1} 题题干">${esc(q.prompt)}</textarea>
    <div class="fieldgrid">${q.options.map((v,j)=>option(q,i,v,j)).join('')}</div>
    <textarea class="analysis" rows="${lines(q.explanation)}" placeholder="解析（可选）" aria-label="第 ${i+1} 题解析">${esc(q.explanation)}</textarea>
  </div>`).join('');
  const saveButton=btn('saveBank','保存并选用','primary');
  open(p.id?'编辑题库':'新建题库',`${views.metadata(p,categories)}
    <div class="row between"><b>${p.questions.length} 道题 · 勾选正确答案</b>
    <div class="row">${btn('import','批量导入')}${btn('paste','粘贴题目')}${btn('backLibrary','取消')}${saveButton}</div></div>
    <div id="questions">${questions}</div>
    <div class="row end">${btn('addQ','添加一题')}${saveButton}</div>`,'editor',true);
  $('#bankCategory').onchange=e=>{
    const creating=e.target.value==='new';
    $('#categoryField').hidden=!creating;
    if(creating)$('#newCategory').focus();
  };
}
function collect(){
  draft.title=$('#bankTitle').value.trim();
  const option=$('#bankCategory').value;
  draft.category=categories[+option]||'';
  draft.newCategory=option==='new'?$('#newCategory').value.trim():null;
  draft.questions=$$('.editor').map(b=>({prompt:b.querySelector('textarea').value.trim(),options:[...b.querySelectorAll('.fieldgrid textarea')].map(v=>v.value.trim()),correctIndex:[...b.querySelectorAll('input[type=radio]')].findIndex(v=>v.checked),explanation:b.querySelector('.analysis').value.trim()}))}
function editAction(a,id){
  collect();let scroll=content.scrollTop;
  if(a==='addQ'){draft.questions.push(blank());editor(draft);content.scrollTop=content.scrollHeight;return}
  if(a==='removeQ'){if(draft.questions.length===1)return notify('题库至少保留一道题');draft.questions.splice(+id,1);editor(draft);content.scrollTop=scroll;return}
  try{
    if(!draft.title)throw Error('请填写题库名称');
    if(draft.newCategory==='')throw Error('请填写新分类名称，或选择未分类');
    const questions=Banks.normalize(draft.questions);
    const cur=banks.find(b=>b.id===draft.id);
    const idNew=cur?.id||'set'+Date.now();const item={questions,id:idNew,category:draft.newCategory||draft.category,title:draft.title,theme:draft.theme};
    const next=cur?banks.map(b=>b===cur?item:b):banks.concat(item);
    const names=Banks.categories(categories,next);
    const settings={...prefs,id:idNew,recent:recentWith(idNew)};
    const changes={'banks.v2':next,'categories.v1':names,'prefs.v1':settings};
    if(cur&&JSON.stringify(cur.questions)!==JSON.stringify(questions)){
      settings.offsets={...prefs.offsets};changes['records.v1']={...records};
      clearRecords(cur.id,changes['records.v1'],settings.offsets);
    }
    if(!saveImport(changes))return;
    banks=next;categories=names;prefs=settings;records=changes['records.v1']??records;select(idNew);close();classTools.back();notify('题库已保存 · '+questions.length+' 题');
  }catch(e){notify(e.message)}
}
async function readFile(f){
  if(!f)return;
  const append=panel==='editor'?draft:null;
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
          if(append)throw Error('课堂包请在「我的题库」页导入');
          restoreData=Banks.classroom(v);
          if(v.classBook)restoreData.book=Classroom.restore(v.classBook);
          open('导入课堂包',`<p>将新增 ${restoreData.items.length} 套题库，合并 ${restoreData.categories.length} 个分类，${restoreData.book?`导入 ${restoreData.book.classes.length} 个班级的名单、分组、进度和积分，同名班级以导入资料为准`:`替换当前班级的名单（导入 ${restoreData.names.length} 人）和抽取进度，并重置该班接力轮换顺序`}，与本机成绩按比赛时间合并，保留最近 30 条。原有题库会保留。</p><div class="row end">${btn('banks','取消')}${btn('restore','确认导入','primary')}</div>`,'restore');return;
        }
        questions=Banks.fromJSON(v);
      }else questions=Banks.parse(text,format);
    }
    if(append){
      if(panel!=='editor'||append!==draft)return;
      collect();appendQuestions(draft,questions);return;
    }
    newBank(questions,f.name.replace(/\.[^.]+$/,''));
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
  const names=Banks.categories(categories.concat(d.categories),next);
  const current=classTools.current(),local=classTools.book();
  const classBook=d.book?Classroom.merge(local,d.book):{...local,classes:local.classes.map(c=>c===current?Classroom.profile({...Classroom.edit(c,c.label,d.names),used:d.draw,ran:[]}):c)};
  if(!saveImport({'banks.v2':next,'categories.v1':names,...classTools.payload(classBook),'history.v1':merged,'prefs.v1':settings}))return;
  banks=next;categories=names;history=merged;prefs=settings;classTools.install(classBook);classTools.init();
  restoreData=null;select(prefs.id);library();notify('已导入课堂包');
}
function act(a,id){
  if(!a)return;
  const p=packs().find(v=>v.id===id);
  if(!['sound','start','restart','retry','nextLesson','setPilot','previewMove'].includes(a))sound('tap');
  if(Object.hasOwn(classTools.actions,a)){classTools.actions[a](id);return}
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
    case 'prev':case 'next':{
      const group=siblings(pack);
      if(group.length>1)chooseBank(group[(group.indexOf(pack)+(a==='next'?1:-1)+group.length)%group.length].id);
      break;
    }
    case 'length':lengthPanel();break;
    case 'setGoal':setGoal(+id);break;
    case 'setLimit':lengthDraft.seconds=+id;showPlan();break;
    case 'rotateSet':rotateSet();break;
    case 'anotherSet':rotateSet(true);break;
    case 'saveLength':saveLength();break;
    case 'levels':case 'banks':library();break;
    case 'choose':chooseBank(id);break;
    case 'start':start();break;
    case 'restart':start(activePack,match.options);break;
    case 'nextLesson':goHome();chooseBank(id);start();break;
    case 'switchBank':goHome();library();break;
    case 'retry':practice(sessions[+id].errors);break;
    case 'home':goHome();break;
    case 'routes':{const done=match;goHome();classTools.afterMatch(done);break}
    case 'lecture':showLesson(resultPage.rows);break;
    case 'historyLesson':showLesson(Classroom.lessons(history[+id]?.mistakes||[]));break;
    case 'recentLesson':showLesson(recentLessons());break;
    case 'reveal':lesson.shown=!lesson.shown;renderLesson();break;
    case 'lessonStep':if(lesson.rows[lesson.n+(+id)]){lesson.n+=+id;lesson.shown=false;renderLesson()}break;
    case 'lessonBack':lessonBack();break;
    case 'retryAll':practice((lesson?.rows||resultPage.rows).map(row=>row.q));break;
    case 'mistakeCsv':download('知途突围-匿名错题.csv',Banks.csv([['题目','A','B','C','D','答案','解析'],...lesson.rows.map(({q})=>[q.prompt,...q.options,'ABCD'[q.correctIndex],q.explanation])]),'text/csv;charset=utf-8');break;
    case 'pause':pause();break;
    case 'resume':resume();break;
    case 'callNow':case 'swapName':{
      const r=sessions[+id];if(paused||r.s.phase!=='question')break;
      ClassPlay.call(match,r.s);quiz(r);update(r);break;
    }
    case 'pickName':callPicker(sessions[+id]);break;
    case 'pickStudent':{
      const r=sessions[0];ClassPlay.call(match,r.s,Classroom.present(match.active)[+id]);quiz(r);resume();break;
    }
    case 'askTeam':{const r=sessions[+id];if(!paused&&ClassPlay.help(match,r.s))quiz(r);break}
    case 'takeBaton':takeBaton(sessions[+id]);break;
    case 'undo':undoSide(sessions[+id]);break;
    case 'skip':if(!match.perfect){Run.answer(sessions[+id].s,-1,'skip');resume()}break;
    case 'finish':sessions.forEach(r=>Run.finish(r.s));settle();break;
    case 'sound':prefs.sound=!prefs.sound;if(!prefs.sound)stopAudio();remember();iconsSound();sound('tap');break;
    case 'full':if(!document.fullscreenEnabled)notify('当前浏览器不支持全屏');else (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>notify('无法进入全屏，可尝试 F11'));break;
    case 'help':help();break;
    case 'settings':settings();break;
    case 'savePrefs':saveSettings(readSettings());break;
    case 'history':scores();break;
    case 'csv':csv();break;

    case 'import':$('#file').value='';$('#file').click();break;
    case 'new':newBank([blank()]);break;
    case 'source':library(id);break;
    case 'filter':libraryState.filter=id==='all'?null:filterNames()[+id];renderLibrary();break;
    case 'backLibrary':renderLibrary();break;
    case 'addCategory':manager(-1,true);break;
    case 'categories':manager();break;
    case 'renameCategory':manager(+id,true);break;
    case 'saveCategory':saveCategory(+id,$('#categoryName').value);break;
    case 'moveUp':case 'moveDown':moveCategory(+id,a==='moveUp'?-1:1);break;
    case 'deleteCategory':open('删除分类',`<p class="breakName">删除「${esc(categories[+id])}」后，里面的 ${banks.filter(b=>b.category===categories[+id]).length} 套题库会移到「未分类」。题目和成绩都会保留。</p><div class="row end">${btn('categories','取消')}${btn('confirmCategory','删除分类','danger',id)}</div>`,'categoryDelete');break;
    case 'confirmCategory':saveCategory(+id,null);break;
    case 'paste':pasteQuestions();break;
    case 'parsePaste':parsePaste();break;
    case 'cancelPaste':pasteDraft?editor(pasteDraft):renderLibrary();break;
    case 'edit':editor({id:p.builtin?'':p.id,title:p.title+(p.builtin?' 副本':''),category:p.category||'',theme:p.theme,questions:p.questions.slice()});break;
    case 'removeQ':case 'addQ':case 'saveBank':editAction(a,id);break;
    case 'delete':open('删除题库',`<p class="breakName">确定从本机删除《${esc(p.title)}》和它的最佳成绩吗？</p><div class="row end">${btn('backLibrary','取消')}${btn('confirmDelete','删除','danger',id)}</div>`,'delete');break;
    case 'confirmDelete':deleteBank(id);break;
    case 'pack':download('知途突围-课堂包.json',JSON.stringify({kind:'knowledgeEscape.classroom',version:1,banks,categories,roster,draw,history,classBook:classTools.book()},null,2),'application/json');break;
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
  const r=owner(b);if(paused||!r||match.perfectWinner!=null||r.s.phase!=='question'||!r.quiz.contains(b)||suppressed.has(b))return;
  suppressed.add(b);Run.exclude(r.s,+b.dataset.answer);ClassPlay.commit(match,r,classTools.replace);
  if(r.s.removed.length===2&&r.s.phase==='question')r.at('.explain').textContent='已经排除两项，请从剩余选项中作答。';
}
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.hasAttribute('data-drive')){if(e.button===0){const r=owner(b);if(b.matches('.routeConfirm'))return;if(r.s.flight||r.s.dive)b.setPointerCapture(e.pointerId);drive(r,+b.dataset.drive,e.pointerId)}return}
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
  if(b.dataset.mode!=null){prefs.mode=+b.dataset.mode;select(pack.id);remember();sound('tap');if(mode()===2)notify(bestGhost(pack)?'挑战最佳成绩的影子':diving()?'示范影子将与你一起下潜':flying()?'示范影子将与你一起飞行':'首次挑战会与示范影子同跑');return}
  if(b.hasAttribute('data-answer')){if(!paused&&(!suppressed.has(b)||e.detail===0))answerNow(owner(b),+b.dataset.answer);suppressed.delete(b);return}
  if((e.detail===0||b.matches('.routeConfirm'))&&b.hasAttribute('data-drive'))drive(owner(b),+b.dataset.drive);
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
    if(panel==='lesson'){
      if(k==='Space'||k==='ArrowLeft'||k==='ArrowRight'){
        e.preventDefault();if(!e.repeat)act(k==='Space'?'reveal':'lessonStep',k==='ArrowLeft'?-1:1);
      }
      return;
    }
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
  if(k==='KeyR'&&sessions.some(r=>r.s.phase==='running')){e.preventDefault();start(activePack,match.options);return}
  const duel=sessions.length===2;
  if((flying()||diving()||sessions[0].s.routeQuiz)&&k==='Space'){e.preventDefault();drive(sessions[0],0);return}
  if(duel&&verticalDirection(e)===-1){e.preventDefault();drive(sessions[duel?1:0],0);return}
  const keys={KeyA:-1,KeyD:1,KeyF:0,ArrowLeft:-1,ArrowRight:1,ShiftRight:0};
  if(k in keys){e.preventDefault();drive(sessions[duel&&(k.startsWith('Arrow')||k==='ShiftRight')?1:0],keys[k],k);return}
  const b=['Digit1','Digit2','Digit3','Digit4'].indexOf(k),p2=['Digit7','Digit8','Digit9','Digit0'].indexOf(k),n=['Numpad1','Numpad2','Numpad3','Numpad4'].indexOf(k);
  if(b>=0||n>=0||p2>=0&&duel){e.preventDefault();answerNow(sessions[duel&&b<0?1:0],Math.max(b,n,p2))}
});
window.addEventListener('keyup',e=>{for(const r of sessions)r.directions?.delete(e.code)});
function loseFocus(){release();if(screen==='race')pause();else stopAudio()}
window.addEventListener('resize',fit);window.addEventListener('blur',loseFocus);document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus();lastFrame=performance.now()});
decorate(home);decorate(sheet);select(prefs.id);fit();requestAnimationFrame(loop);
})();

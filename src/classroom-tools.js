/* 课堂工具和名单编辑面板。与引擎只通过 ClassPlay 的比赛快照交换数据。 */
(function(){
'use strict';
window.createClassTools=function({$, $$, btn,esc,icon,stars,limitText,read,saveImport,notify,open,close,refresh,
  getPrefs,getBank,getPlan,gameTitle,library,lengthPanel,start,download,getHistory,applyHistory,readRoster,applyRoster}){
  const C=Classroom,views=createClassViews({btn,esc,icon,stars,limitText});
  let book=C.load(read('classes.v1',null),...readRoster()),state,bucket='students',inside=false,creating=false;
  const current=()=>book.classes[book.index];
  const payload=next=>({'classes.v1':next,'roster.v1':next.classes[next.index].people,'draw.v1':next.classes[next.index].used});
  function install(next){book=next;applyRoster(current().people,current().used)}
  install(book);
  function store(next,clear=false){
    const prefs=getPrefs();
    const values=payload(next),old=current().label,label=next.classes[book.index].label;
    if(clear)values['prefs.v1']={...prefs,name:'',p2:''};
    // 班名与本班讲评记录一起保存，改名后还能从成绩页找回原错题。
    if(old!==label)values['history.v1']=getHistory().map(a=>a.className===old?{...a,className:label}:a);
    if(!saveImport(values))return false;
    if(values['history.v1'])applyHistory(values['history.v1']);
    install(next);
    if(clear){prefs.name=prefs.p2='';refresh()}
    return true;
  }
  function replace(c){return store({...book,classes:book.classes.map((v,i)=>i===book.index?c:v)})}
  function linkChoice(back){
    $('#classChoice').onchange=e=>{
      if(store({...book,index:+e.target.value},true)){const kind=state?.kind;init();if(kind)state.kind=kind;back()}
      else e.target.value=book.index;
    };
  }
  function init(){
    const prefs=getPrefs(),stage=current().stars[prefs.game].findIndex(n=>!n);
    state={kind:'coop',game:prefs.game,stage:stage<0?2:stage,think:prefs.think??8,ranked:prefs.ranked!==false,perfect:!!prefs.perfect};
  }
  function lobby(){
    if(!state||state.game!==getPrefs().game)init();
    const p=getBank(),prefs=getPrefs(),c=current(),plan=p.id||prefs.configured?getPlan(p):{n:4,seconds:prefs.seconds};
    if(!C.unlocked(c,prefs.game,state.stage))state.stage=0;
    const groups=C.groups(c),small=Math.min(...groups.map(t=>t.length)),large=Math.max(...groups.map(t=>t.length));
    const note=state.kind==='relay'&&small&&large>small?`每队本局最多 ${Math.min(small,plan.n)} 人，余下队员下局优先。`:'';
    open('课堂挑战',views.lobby(book,p,plan,state,prefs.game,gameTitle(),note),'classroom',true);
    linkChoice(lobby);
    $('#ranked').onchange=e=>state.ranked=e.target.checked;
    if($('#thinkTime'))$('#thinkTime').onchange=e=>{state.think=+e.target.value;lobby()};
    if($('#relayPerfect'))$('#relayPerfect').onchange=e=>{state.perfect=e.target.checked;lobby()};
  }
  function launch(sample=false){
    if(state.kind==='relay'&&C.groups(current()).some(t=>!t.length)){
      if(C.present(current()).length<2){people(true);notify('请先添加至少两名在场同学')}
      else{teams();notify('请让左右两队各有一名在场同学')}
      return;
    }
    const prefs=getPrefs(),p=sample?Run.packs[0]:getBank();
    const changed={...prefs,...(sample&&!prefs.configured?{goal:4}:{}),ranked:state.ranked,think:state.think,perfect:state.perfect};
    if(!saveImport({'prefs.v1':changed}))return;
    Object.assign(prefs,changed);
    if(sample)refresh(p.id);
    const options={...state,sample};
    if(state.kind==='coop'){
      const {n:goal,offset}=getPlan(p);
      const settings={stage:prefs.stage,scene:state.stage,goal,seconds:prefs.seconds,offset:(offset+state.stage*goal)%p.questions.length};
      start(Stages.prepare(p,settings),options);
    }else start(p,options);
  }
  function people(fromClass=false,selection=null){
    const prefs=getPrefs();inside=fromClass;creating=false;
    open(inside?'班级名单':'随机抽人',views.people(book,prefs.mode,selection||[prefs.name,prefs.p2],inside),'roster');
    linkChoice(()=>people(inside));
  }
  function readGroup(){
    const c=current(),label=$('#classLabel').value.trim(),people=C.names($('#names').value),absent=C.names($('#absent').value);
    if(!label)throw Error('请填写班级名称');
    if(book.classes.some((v,i)=>v.label===label&&(creating||i!==book.index)))throw Error('已有同名班级，请更换名称');
    const unknown=absent.find(n=>!people.includes(n));
    if(unknown)throw Error(`名单里没有「${unknown}」，请检查缺席名单`);
    return C.edit(creating?C.profile():c,label,people,absent);
  }
  function savePeople(action){
    let c;try{c=readGroup()}catch(e){return notify(e.message)}
    if(action==='resetDraw')c.used=[];
    const prefs=getPrefs(),two=prefs.mode===1,n=two?2:1,all=C.present(c);
    let picked=inside||creating?[]:[$('#p1').value.trim(),$('#p2')?.value.trim()||''];
    if(action==='draw'){
      if(all.length<n)return notify(`请至少填写 ${n} 名在场同学`);
      picked=C.draw(c,n,picked);
    }
    if(action==='useNames'){
      if(two&&picked[0]&&picked[0]===picked[1])return notify('两位选手不能同名，请用学号区分');
      if(picked.some(n=>c.absent.includes(n)))return notify('有选手已标为缺席，请换人');
    }
    const old=current(),clear=creating||[prefs.name,prefs.p2].some(n=>n&&(c.absent.includes(n)||old.people.includes(n)&&!c.people.includes(n)));
    const next=creating?{index:book.classes.length,classes:book.classes.concat(c)}:{...book,classes:book.classes.map((v,i)=>book.index===i?c:v)};
    if(!store(next,clear))return;
    if(creating){const kind=state?.kind;init();if(kind)state.kind=kind;creating=false;people(inside);notify('新班级已保存');return}
    if(action==='useNames'){
      const updates={...prefs,...C.playerNames(picked[0],two?picked[1]:prefs.p2)};
      if(!saveImport({'prefs.v1':updates}))return;
      Object.assign(prefs,updates);refresh();close();return;
    }
    if(inside&&action==='saveRoster')lobby();else people(inside,clear&&action!=='draw'?null:picked);
    notify(action==='draw'?'抽中 '+picked.join('、')+(two&&C.available(c).length===1?' · 第二位陪赛':''):action==='resetDraw'?'已重新洗牌':'名单已保存');
  }
  function newClass(){
    creating=true;
    open('新建班级',`<div class="rosterBook"><label>班级名称<input id="classLabel" maxlength="40" placeholder="例如 三年级一班"></label>
      <label>学生名单<textarea id="names" rows="5" placeholder="粘贴姓名或学号，用空格、换行或逗号分隔"></textarea></label>
      <div class="row end makeIds"><input aria-label="学号人数" id="idCount" type="number" min="1" max="500" value="40">${btn('makeIds','生成学号')}</div>
      <input id="absent" type="hidden"><div class="row end">${btn('cancelClass','取消')}${btn('createClass','保存班级','primary')}</div></div>`,'newClass');$('#classLabel').focus();
  }
  function selectedRight(){return $$('.teamList input:checked').map(el=>el.value)}
  function countSides(){const groups=C.groups({...current(),right:selectedRight()});$('#teamCount').textContent=`左队 ${groups[0].length} 人 · 右队 ${groups[1].length} 人`}
  function teams(){
    if(C.present(current()).length<2){people(true);return notify('请先添加至少两名在场同学')}
    open('调整分组',views.teams(current()),'classTeams');$('.teamList').onchange=countSides;countSides();
  }
  function saveTeams(){
    const c=current(),titles=[$('#leftName').value.trim(),$('#rightName').value.trim()],right=selectedRight();
    if(titles.some(t=>!t||t==='全班')||titles[0]===titles[1])return notify('请填写两个不同的队名，「全班」为保留名称');
    const next={...c,titles,right};if(C.groups(next).some(g=>!g.length))return notify('每队至少有一名在场同学');
    if(replace(next))lobby();
  }
  function ranks(){open('班级积分榜',views.ranks(book,bucket),'classRanks');linkChoice(ranks)}
  function guide(){
    open('课堂规则',`<div class="stack classRules">
      <div class="block"><b>全班闯关</b><p>老师或同学负责操控。到题目处，先让全班想一想，再抽人作答。思考时停表，可提前点名、换人或指定同学。只有实际提交答案或误排正确项才记上场，超时和跳过都保留待抽资格。没有名单时可口头点名。</p></div>
      <div class="block"><b>三关九星</b><p>三关分别要答对至少 50%、60%、70% 的题。达到目标拿一星，正确率达 80% 拿两星，全对拿三星。跳题不计个人正确率，闯关按计划题数评星。每班每种玩法各存最高星，首页普通玩法自由选关。</p></div>
      <div class="block"><b>分组接力</b><p>两队独立比赛，每道题后换一名队员。交棒时本队停表，点击接棒再继续。每队可求助一次，限时题额外给 8 秒讨论。双人和接力可选满分即胜，开启后不能跳题。</p></div>
      <div class="block"><b>暂停与讲评</b><p>按 P 或 Esc 暂停，可按选手撤回上题，恢复进门时的分数、时间、能量和点名进度。结算后点「匿名讲评」或「全班重练」。临时练习可关闭计入积分榜。</p></div>
      </div><div class="row end">${btn('classroom','返回课堂挑战','primary')}</div>`,'classGuide');
  }
  let callback=null;
  const actions={
    classroom:()=>{if(!$('#sheet').open)init();lobby()},classGuide:guide,classTab:id=>{state.kind=id;lobby()},routeStop:id=>{if(C.unlocked(current(),getPrefs().game,+id)){state.stage=+id;lobby()}},
    classBank:()=>{callback='banks';library()},classLength:()=>{callback='length';lengthPanel(state)},
    classStart:()=>launch(),classSample:()=>launch(true),classPeople:()=>people(true),roster:()=>people(),
    draw:()=>savePeople('draw'),useNames:()=>savePeople('useNames'),saveRoster:()=>savePeople('saveRoster'),resetDraw:()=>savePeople('resetDraw'),
    newClass,createClass:()=>savePeople('saveRoster'),cancelClass:()=>people(inside),
    makeIds:()=>{const n=$('#idCount').valueAsNumber;if(!Number.isInteger(n)||n<1||n>500)return notify('人数须在 1 到 500 之间');
      $('#names').value=Array.from({length:n},(_,i)=>i+1).join(' ');$('#absent').value='';notify('已填入学号，保存后生效')},
    classTeams:teams,saveTeams,splitTeams:()=>{let i=0;const all=C.present(current());for(const el of $$('.teamList input'))if(all.includes(el.value))el.checked=!!(i++%2);countSides()},
    classRanks:ranks,rankTab:id=>{bucket=id;ranks()},rankCsv:()=>{
      const rows=C.leaderboard(current()[bucket]);if(!rows.length)return notify('当前榜单还没有积分');
      download('知途突围-课堂成绩-积分.csv',Banks.csv([['班级','排名',bucket==='students'?'姓名':'队名','段位','积分','场次','胜场','答对','计入题数'],...rows.map(v=>[current().label,v.rank,v.name,v.tier,v.score,v.plays,v.wins,v.hits,v.total])]),'text/csv;charset=utf-8');
    }
  };
  function back(){
    if(callback){callback=null;lobby();return true}
    return false;
  }
  function dismiss(type){
    if(type==='newClass'){people(inside);return true}
    if((type==='roster'&&inside)||['classGuide','classTeams'].includes(type)){lobby();return true}
    if(type==='classroom'||type==='classRanks')state=null;
    return back();
  }
  function afterMatch(m){init();if(m.relay)state.kind='relay';else if(m.coop)state.stage=Math.min(2,m.stage+Number(current().stars[m.game][m.stage]>0));lobby()}
  return {current,actions,views,replace,install,payload,back,dismiss,afterMatch,book:()=>book,init};
};
})();

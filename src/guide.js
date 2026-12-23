/* 玩法说明使用独立的示意画面和本局目标，切换说明不会改变首页选择或写入战绩。 */
(function(){
'use strict';
const hazards=Run.hazards;
const keys=(...items)=>items.map(v=>`<kbd>${v}</kbd>`).join(' ');
const directions=keys('←','→')+' 或 '+keys('A','D');
const topics=['快速上手','进阶技巧','答题计分','双人和影子'];
function drawScene(canvas,air,variant,pack,dive){
  // 示意图复用游戏的角色、场景和道具，打开面板时只画一次。
  canvas._size=[canvas.width,canvas.height];
  if(dive)return DiveView.example(canvas,pack,variant);
  if(air){
    const s=Flight.start(pack);
    s.x=s.goal=-.32;s.wing=2;s.twin=true;s.safe=0;
    for(let j=0;j<24;j++)Flight.tick(s,1/60);
    s.hazards=[{x:.48,r:.38,t:.8,life:1.9}];
    AirView.render(canvas,s,variant,false);
    // 窄屏上用圆环标出红区判定所看的机身黄点。
    const c=canvas.getContext('2d'),x=canvas.width/2+s.x*AirView.dragWidth(canvas.width,canvas.height),y=canvas.height*.755;
    c.strokeStyle='#ffe43c';c.lineWidth=3;c.beginPath();c.arc(x,y,18,0,Math.PI*2);c.stroke();
  }else{
    const level={gates:[],finishZ:100,sections:[],chips:[4,8,12].map(z=>({lane:0,z})),
      obstacles:[{type:'crab',lanes:[2],z:2.8},{type:'grid',lanes:[1],z:13.2}]};
    const s=Run.start(level);s.step=2.4;
    Scenery.render(canvas,{state:s,t:1.3,theme:pack.theme,variant});
  }
}
function show({open,icon,esc,goalText,limitText,spanText,pack,flight,dive=false,variant,pace,duel,tap}){
  let air=flight,page=0;
  const {n,seconds,available}=pack.plan;

  const heading=(symbol,title)=>`<h3>${icon(symbol)}${title}</h3>`;
  const note=(title,text)=>`<div class="guideNote"><b>${title}</b><p>${text}</p></div>`;
  const table=(head,rows)=>`<table><thead><tr>${head.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>${rows.map(([label,...cells])=>`<tr><th scope="row">${label}</th>${cells.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  function startPage(){
    const level=dive?Dive.course(pack):air?Stages.course(pack,0,true):Run.makeLevel(pack);
    const move=duel?`P1 用 ${keys('A','D')}，P2 用 ${keys('←','→')}`:directions;
    const fire=duel?`P1 按 ${keys('F')}，P2 按 ${keys('↑')}`:`按 ${keys('F')}`;
    const answer=duel?`P1 按 ${keys('1–4')}，P2 按 ${keys('7 8 9 0')}`:`点选答案或按 ${keys('1–4')}`;
    const steps=dive?[
      ['沿金贝下潜，避开水母',`潜艇自动下潜。${move}，也可以左右拖动潜艇。避开带感叹号的粉色水母。`],
      ['鲸尾环亮起，发出声呐',`移到鲸尾环正上方，底部按钮变金色时${fire}，或点声呐。每层可收集一道回声。`],
      ['每 100 米停下来答题',`${answer}。答对会扩大下一层的声呐范围，每连对两题获得护盾。末题后，鲸群会游过来。`]
    ]:air?[
      ['移动瞄准，主炮自动开火',`${duel?move+"。按住移动，尽量对准敌机。":"按住 "+move+" 对准敌机。"}也可拖动战机或按住屏幕箭头。`],
      ['看准黄点，躲开红区',`红区倒计时归零前，把机身黄点移到安全处。充能到 100% 后，${fire}，也可点闪电释放脉冲。`],
      ['答题加火力，迎战母舰',`${answer}。航标可左右预选，${fire}确认。答对增加僚机，末题后追击母舰。`]
    ]:[
      ['跟着金色碎片换道',`${duel?move+"，每次换一条道。":"角色自动前进，轻按 "+move+" 换道。"}也可左右滑动或点箭头，避开红色标记。`],
      ['攒够 20 点能量就能冲刺',`每枚碎片加 10 分和 1 点能量。${fire}，也可点底部闪电。每次花 20 点，冲刺 2 秒。`],
      ['过门答题，冲向终点',`${answer}。路标可左右预选，${fire}确认。答对会回到原车道自动冲刺。`]
    ];
    const caption=dive?'对准鲸尾环，声呐按钮变金色时发射':air?'倒计时归零前，把黄点移出红区':'向左换道，沿碎片路线避开障碍';
    const goals=level.sections.map(m=>`<li>${icon('star')}<div><b>${m.name}</b><span>${goalText(m)}</span></div></li>`).join('');
    return `<div class="guideIntro"><figure class="guideShot"><canvas width="760" height="532" role="img" aria-label="${dive?'潜艇对准下方的鲸尾环':air?'战机在红区左侧开火':'右侧有机械蟹，中间有电网，左道有金色碎片'}"></canvas><figcaption>${icon(dive?'sonar':air?'target':'left')}${caption}</figcaption></figure>
      <ol class="guideSteps">${steps.map(([title,text],i)=>`<li><i>${i+1}</i><div><b>${title}</b><p>${text}</p></div></li>`).join('')}</ol></div>
      <section class="guideTargets"><div><b>${esc(pack.title)}</b><span>每人 ${n} 题 · ${limitText(seconds)}</span></div><ol>${goals}</ol>
      <p>${level.sections.length===1?'少于 3 题时只有一个目标，完成后得一颗星。':'每段达标得一颗星，错过也能继续。'}</p></section>`;
  }
  function tactics(){
    if(dive){
      const vessels=Dive.names.map((name,i)=>`<li><img src="${DiveView.models[i]}" alt=""><b>${name}</b><span>${Pilots[i].name}</span></li>`).join('');
      return `<section class="guideBlock">${heading('sonar','跟着金贝，寻找鲸歌')}${table(['时机','奖励','实战提示'],[
        ['鲸尾环亮起','回声 +15 分',`每层一次。没对准时，等 ${Dive.cooldown} 秒可以再试。`],
        ['答对 1 题','下一层声呐增强','可命中的左右偏差从画面宽度的 9% 扩大到 15%。'],
        ['每连对 2 题','获得一层护盾','抵挡一次水母，最多存一层。'],
        ['每累计答对 3 题','广域声呐','下一层可偏离 24%。每连对 5 题，下一层免受水母伤害。末题每项改为减 2 秒。']
      ])}</section><div class="guidePair">${note('横流怎么办？','游戏难度 4 起，鲸尾环会随水流移动。看旁边的小箭头，沿着金贝提前调整方向。')}${note('没收集到回声也能过关吗？','可以。游戏难度 7 起，两只水母之间有一条窄通道。先避开水母，再对准鲸尾环。全程没有氧气限制。')}</div>
      <section class="guideBlock">${heading('sub','六艘潜艇的速度和声呐范围相同')}<ul class="guideGallery planes">${vessels}</ul></section>`;
    }
    const [first,second]=Flight.milestones(n);
    const row=air?[['每答对 1 题','增加 1 架僚机','最多带 4 架，满编后再答对可强化火力。'],['连续答对 2 题','解锁双管主炮','解锁后，即使答错也能保留主炮和僚机。'],['每累计答对 3 题','免费释放脉冲','末题触发时等母舰进入射程再释放。每连对 5 题有 4 秒强化火力和无敌保护。'],[`累计答对 ${first} / ${second} 题`,'疾速僚机 / 双翼共鸣','先加快僚机射速，再提升全队火力。答错保留进化。']]:[
      ['答对 1 题','冲刺 2.6 秒','答题前剩下的冲刺时间会保留。'],['连续答对 2 题','冲刺 3.1 秒','再花 20 点能量，能把这次冲刺延长到 5.1 秒。'],['连对 3 题及以上','冲刺 3.6 秒','中途答错后，下次答对从 2.6 秒重新开始。'],['每累计答对 3 题','超级冲刺','在普通冲刺上再加 2 秒。每连对 5 题获得 3 秒无敌保护。']];
    const tips=air?`${note('脉冲什么时候用？','飞行、击落敌机和躲开红区都能充能。能量满时点闪电清除小型敌机和预警，还能获得 1.5 秒保护，并对母舰造成伤害。')}
      ${note('怎样打赢母舰战？','限时 20 秒。对准核心伤害 ×1.8，半血后 ×2.15。最后 30% 装甲时注意左右封锁。预警最后 0.32 秒移出红区，可额外充能、强化火力。')}`:
      `${note('两条道同时被挡住怎么办？','看下一串碎片，提前切到空道。碰撞和拾取都按你选中的目标车道判定。障碍只在原车道活动，冲刺时也要避让。')}
      ${note('怎样连续冲刺？',`最多存 60 点能量，够冲刺 3 次。手动与答题冲刺可以叠加时长。${Run.QUICK_SECONDS} 秒内答对触发金色气流，速度与普通冲刺相同。`)}`;
    const lineup=air?Aircraft.models.map((m,i)=>`<li><canvas width="190" height="118" data-ship="${i}"></canvas><b>${m.name}</b><span>${Pilots[i].name} · ${RouteQuiz.trait(true,i)[0]}</span></li>`).join(''):
      hazards.map(([key,label])=>`<li><canvas width="156" height="134" data-hazard="${key}"></canvas><b>${label}</b></li>`).join('');
    return `<section class="guideBlock">${heading('bolt',air?'答对题目，升级编队':'基础冲刺时长 · 角色另有加成')}${table(['答题表现','自动奖励','实战提示'],row)}</section>
      <div class="guidePair">${tips}</div><section class="guideBlock">${heading(air?'jet':'run',air?'六架战机 · 启用特性后首次答对解锁':`${hazards.length} 种障碍 <span class="guidePace">当前跑速 ${pace} 倍，可在设置中调整</span>`)}<ul class="guideGallery ${air?'planes':''}">${lineup}</ul></section>`;
  }
  function scoring(){
    const points=dive?'答题分 + 金贝分 + 回声分 + 时间奖励':air?'答题分 + 击落分 + 母舰奖励 + 时间奖励':'答题分 + 碎片分 + 时间奖励';
    const bonus=dive?'金贝每枚 3 分，回声每道 15 分。每题按 17 秒计算目标用时，奖励上限为每题 10 分。':air?'每击落一架敌机得 5 分，击破母舰另得 250 分。':'每枚碎片得 10 分。';
    const grade=dive?'全部答对，且每层都收集到回声。':air?'答对全部题目并击破母舰。':`${n} 题全对，计分用时不超过 <b>${spanText(Run.sLimitMs(n)/1000)}</b>。`;
    return `<section class="guideBlock">${heading('check','答题和罚时')}<p>点选答案或按对应数字。${dive?'':'场景中可左右滑动预选，点确认提交。右键或长按可排除。长选项会换行，空间不足时用可滚动题卡。'}答题和看解析时，${dive?'你的潜艇和水母':air?'你的战场':'你的跑道'}暂停，计分用时仍在增加。</p>
      ${table(['操作或结果','计分用时','影响'],[
        ['答对','<strong>−1 秒</strong>','获得答题分，'+(dive?'扩大下一层声呐范围。':air?'增强火力。':'自动冲刺。')],
        ['排除错误选项','+1 秒 / 次','右键或长按约半秒，每题最多排除两项。'],
        ['答错、超时或误排正确项','+2 秒','本题 0 分，连对清零，三格蓄能保留。'],
        [dive?'无护盾时碰到水母':air?'撞上敌机或没躲开红区':'撞上障碍','+1.8 秒',dive?'已有的金贝和回声都保留。':'获得约 1 秒保护，可继续挑战。']
      ])}</section><div class="guidePair">
      ${note('答得又快又准，分数更高','连续答对的基础分依次为 100、125、150 分，之后每题 150 分。限时答题越快分越高，用掉一半时间可得基础分的 80%。不限时答对拿满基础分。')}
      ${note(points,`${bonus}比目标用时每快 ${dive?'0.5':air?'0.2':'0.1'} 秒，奖励 1 分。阶段星单独记录。<br><b>S 级条件</b>　${grade}`)}
      </div>${note('调整题量与复习错题','点题库名右侧的题数，选择 4、8、12 题、全部或自选。每题可限时 12、20、30 秒或不限时。结算后可匿名讲评或重练错题。首页「课堂挑战」可分组接力，也能先思考再点名，全班一起闯关。')}`;
  }
  function players(){
    const power=air||dive?'F 或空格':'F';
    const overlap=Math.max(0,n*2-available);
    const questions=overlap?available===1?'两人共用这道题。':`两份题单有 ${overlap} 题相同，出题顺序错开。`:'两份题单互不重复。';
    return `<section class="guideBlock">${heading('two','单人和双人按键')}
      ${table(['选手',air||dive?'按住移动':'轻按换道',dive?'发声呐':air?'放脉冲':'冲刺','选答案'],[
        ['单人 / 影子','A D 或 <span>← →</span>',power,'1 2 3 4'],['双人 P1','A D',power,'1 2 3 4'],['双人 P2','← →','↑','7 8 9 0']])}
      <p>P2 也可用小键盘 1–4 答题。按右 Shift 或小键盘 8 也能${dive?'发声呐':air?'释放脉冲':'冲刺'}。</p><p>触屏双人各自在自己的半屏${dive?'拖动潜艇':air?'拖动战机':'左右滑动换道'}，${dive?'点声呐按钮':air?'点闪电释放脉冲':'点闪电冲刺'}，点选项答题。横屏左右分屏，窄竖屏上下分屏。</p></section>
      <div class="guidePair">${note('双人怎样分胜负？',`选「双人」，在「${dive?'换潜艇':air?'换战机':'换角色'}」中为 P1、P2 分别选择。本局每人 ${n} 题，${questions}${dive?'':'双人默认统一性能。'}一人答题时另一人继续${dive?'下潜':air?'飞行':'跑动'}。两人都结束后，总分高者获胜，同分看谁的计分用时短。设置里可选「满分即胜」，率先答完全对直接获胜。`)}
      ${note('影子是谁？',`半透明的${dive?'潜艇':air?'战机':'角色'}回放本机同题库、同题组的最佳轨迹。首次挑战可跟随示范影子。${dive?'影子不会抢金贝或回声，答题时一起暂停。':air?'影子不会开火或挡弹，答题时一起暂停。':'影子不会挡路，也不会抢走碎片。'}难度、题量、限时、${dive?'':air?'机型特性、母舰、':'特性、'}反馈节奏${air||dive?'':'和跑速'}不同，成绩分开保存。`)}</div>
      ${note('暂停、跳题与重开','按 P 或 Esc 暂停或继续。用 ↑ ↓ 选择，回车确认。暂停可撤回上题或跳题，跳题不计个人正确率。满分即胜时不能跳题。按 R 重开，M 切换音效。暂停和重开对双方生效。跳题、提前结算和错题重练不刷新最佳轨迹。')}`;
  }
  open('玩法说明',`<div class="gameGuide"><div class="guideModes" role="group" aria-label="查看玩法说明">${['海岛跑酷','飞行突围','深海下潜'].map((v,i)=>`<button data-guide-mode="${i}">${icon(['run','jet','sub'][i])}${v}</button>`).join('')}</div>
    <div class="guideTabs" role="tablist" aria-label="说明章节">${topics.map((v,i)=>`<button id="guideTab${i}" role="tab" aria-controls="guidePage" data-guide-page="${i}">${v}</button>`).join('')}</div>
    <div id="guidePage" role="tabpanel" tabindex="0"></div>
    <div class="guideFoot"><span>${keys('P')} / ${keys('Esc')} 暂停</span><span>${keys('R')} 重开</span><span>${keys('M')} 音效</span><button data-act="close" class="primary">知道了</button></div></div>`,'help',true);
  const root=document.querySelector('.gameGuide'),body=root.querySelector('#guidePage');
  const modes=[...root.querySelectorAll('[data-guide-mode]')],tabs=[...root.querySelectorAll('[role=tab]')];
  const pages=[startPage,tactics,scoring,players];
  function render(){
    root.dataset.air=String(air);
    modes.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===(dive?2:+air))));
    tabs.forEach((el,i)=>{el.setAttribute('aria-selected',String(i===page));el.tabIndex=i===page?0:-1});
    body.setAttribute('aria-labelledby',tabs[page].id);
    body.dataset.topic=['start','skills','score','players'][page];
    body.innerHTML=pages[page]();
    body.scrollTop=0;
    if(page===0)drawScene(body.querySelector('canvas'),air,variant,pack,dive);
    for(const c of body.querySelectorAll('[data-hazard]'))ObstacleArt.draw(c.getContext('2d'),c.dataset.hazard,78,115,48,1.5,false);
    for(const c of body.querySelectorAll('[data-ship]'))Aircraft.draw(c.getContext('2d'),+c.dataset.ship,95,55,.92,0,false,0,true);
  }
  function activate(group,i){
    if(group===modes){if((dive?2:+air)===i)return;air=i===1;dive=i===2}
    else{if(page===i)return;page=i}
    tap();render();
  }
  for(const group of [modes,tabs])group.forEach((el,i)=>{
    el.addEventListener('click',()=>activate(group,i));
    el.addEventListener('keydown',e=>{
      const next={Home:0,End:group.length-1,ArrowRight:(i+1)%group.length,ArrowLeft:(i+group.length-1)%group.length}[e.key];
      if(next===undefined)return;
      e.preventDefault();activate(group,next);group[next].focus({preventScroll:true});
    });
  });
  render();
}
window.GameGuide={show};
})();

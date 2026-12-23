/* 投屏用的课堂面板。班级名、题干、选项和解析一律按文本处理。 */
(function(){
'use strict';
window.createClassViews=function({btn,esc,icon,stars,limitText}){
  const C=Classroom;
  const tabs=(items,act,active)=>`<div class="classTabs">${items.map(([v,label,glyph])=>`<button data-act="${act}" data-id="${v}" aria-pressed="${v===active}">${icon(glyph)}${label}</button>`).join('')}</div>`;
  const selectClass=book=>`<select id="classChoice" aria-label="当前班级">${book.classes.map((c,i)=>`<option value="${i}" ${book.index===i?'selected':''}>${esc(c.label)}</option>`).join('')}</select>`;
  const titleRow=(book,tool='classPeople')=>`<div class="row between classTop"><div class="row">${selectClass(book)}${btn(tool,'管理名单')}</div><div class="row">${btn('classRanks','积分榜')}${btn('classGuide','课堂规则')}</div></div>`;
  const checklist=(items,picked)=>items.map(n=>`<label><input type="checkbox" value="${esc(n)}" ${picked.includes(n)?'checked':''}>${esc(n)}</label>`).join('');
  const chart=`<svg class="courseLine" viewBox="0 0 900 150" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#4bd6fd" stroke-width="1.3" opacity=".28">${[0,10,20,30,40].map(v=>`<path d="M -20 ${67+v} Q 80 ${-52+v} 255 ${16+v} T 604 ${35+v} T 960 ${v}"/><path d="M -30 ${112+v} Q 120 ${62+v} 220 ${130+v} T 580 ${100+v} T 950 ${136+v}"/>`).join('')}</g><path d="M 150 60 C250 118 330 6 450 60 S 660 1 750 60" stroke="#c0f4ff" stroke-width="3" stroke-dasharray="6 8" fill="none" opacity=".7"/></svg>`;
  function lobby(book,p,plan,state,game,title,limit){
    const c=book.classes[book.index],present=C.present(c),group=C.groups(c),coop=state.kind==='coop',earned=c.stars[game];
    const nodes=C.routes[game].map((name,i)=>{
      const open=C.unlocked(c,game,i);
      return `<button class="stop" data-act="routeStop" data-id="${i}" aria-pressed="${state.stage===i}" ${open?'':'disabled'}><i>${open?`0${i+1}`:icon('lock')}</i><b>${name}</b>${open?`<span class="stars" aria-label="已获 ${earned[i]} 星">${stars(3,earned[i])}</span>`:'<small>过上一关解锁</small>'}</button>`;
    }).join('');
    const size=Math.min(plan.n,...group.map(t=>t.length));
    const sides=group.map((team,i)=>{
      const order=C.runners(c,i),reserve=order.slice(size);
      return `<div><b>${esc(c.titles[i])}</b><small>${team.length} 人在场</small><p>${order.slice(0,size).map(esc).join(' → ')||'等待分组'}${reserve.length?`<small>候补　${reserve.map(esc).join('、')}</small>`:''}</p></div>`;
    }).join('');
    const route=coop?`<div class="classMap ${game}">${chart}${nodes}</div>
      <div class="row between routeGoal"><div><strong>${plan.n} 题中答对 ${C.goal(plan.n,state.stage)} 题即可通关</strong><p class="hint">通关得一星，正确率达到 80% 得两星，全对得三星。</p></div>
      <label>先思考<select id="thinkTime">${[8,5,0].map(t=>`<option value="${t}" ${state.think===t?'selected':''}>${t?t+' 秒':'直接点名'}</option>`).join('')}</select></label></div>`:
      `<div class="sides">${sides}</div><div class="row between routeGoal"><div class="grow"><strong>每队 ${plan.n} 棒，每答一题换人</strong><p class="hint">${group.every(t=>t.length)?'按上方顺序轮流上场，未上场者下局优先。每队可求助一次。':'至少两人到场，每队至少一人。保存名单后自动分为两队。'}</p></div>${btn('classTeams','调整分组')}</div>`;
    return `<div class="classLobby">${titleRow(book)}
      ${tabs([['coop','全班闯关','flag'],['relay','分组接力','swap']],'classTab',state.kind)}
      <div class="classInfo"><div class="grow"><b>${esc(title)}　·　${esc(p.id?p.title:'晴海栈桥（示例）')}</b><p class="hint">${coop?'全班':'每队'} ${plan.n} 题 · ${limitText(plan.seconds)} · ${present.length?present.length+' 人在场':coop?'老师口头点名':'请先添加学生'}</p></div>${btn('classBank','换题库')}${btn('classLength','对局设置')}</div>
      ${route}
      <div class="classGo"><label><input type="checkbox" id="ranked" ${state.ranked?'checked':''}>计入积分榜</label>${coop?'':`<label><input type="checkbox" id="relayPerfect" ${state.perfect?'checked':''}>满分即胜</label>`}
        ${p.id?btn('classStart',coop?'开始闯关':'开始接力','primary'):btn('classSample','用示例题开始','primary')}</div>
      <p class="hint classTip">${coop?(state.think?'先读题，思考结束再点名。':'出题时立即点名。')+(present.length?'提交才记上场，可在作答前换人。':'没有名单时可直接作答，班级照常记星。'):(state.perfect?'先答完全对的队伍直接获胜，无人全对则比总分。':'双方独立答题，按总分决胜，同分看计分用时。')}${limit?'　'+limit:''}</p></div>`;
  }
  function people(book,mode,picks,inside){
    const c=book.classes[book.index],all=C.present(c),left=C.available(c),two=mode===1;
    const picker=(id,name,title,def)=>`<label class="grow">${title}<input id="${id}" type="text" list="presentList" value="${esc(name)}" maxlength="40" placeholder="${def}"></label>`;
    const match=inside?'':`<div class="pickNames"><div class="row">${picker('p1',picks[0],two?'P1 姓名':'本局姓名','选手 1')}${two?picker('p2',picks[1],'P2 姓名','选手 2'):''}${btn('draw',two?'随机抽两人':'随机抽一人')}</div>
    <datalist id="presentList">${all.map(name=>`<option value="${esc(name)}"></option>`).join('')}</datalist></div>`;
    return `<div class="rosterBook"><div class="row between"><div class="row">${selectClass(book)}${btn('newClass','新建班级')}</div>${btn('resetDraw','重新洗牌')}</div>
      <label>班级名称<input id="classLabel" value="${esc(c.label)}" maxlength="40"></label>
      <label>学生名单<textarea id="names" rows="3" placeholder="粘贴姓名或学号，用换行、空格或逗号分隔">${esc(c.people.join('\n'))}</textarea></label>
      <div class="row between"><small>同名学生请加学号以便区分</small><div class="row makeIds"><input aria-label="学号人数" id="idCount" type="number" min="1" max="500" value="40">${btn('makeIds','生成学号')}</div></div>
      <label>本次缺席<input id="absent" value="${esc(c.absent.join('、'))}" placeholder="填写名单里的姓名或学号，可留空"></label>
      <details class="rosterProgress"><summary>在场 ${all.length} 人 · 已上场 ${all.length-left.length} 人 · 待抽 ${left.length} 人</summary><p>${left.map(esc).join('、')||'本轮暂无待抽学生'}</p></details>
      ${match}<p class="hint">普通抽人和全班闯关共用进度，提交后才记上场。${two?'剩一人时随机补一人陪赛。':''}</p>
      <div class="row end">${inside?btn('classroom','取消'):''}${btn('saveRoster','保存名单',inside?'primary':'')}${inside?'':btn('useNames','确认选手','primary')}</div></div>`;
  }
  function teams(c){
    return `<p class="hint">勾选加入右队，未勾选留在左队。缺席的同学保留分组，本局自动跳过。</p>
      <div class="fieldgrid"><label>左队<input id="leftName" maxlength="20" value="${esc(c.titles[0])}"></label><label>右队<input id="rightName" maxlength="20" value="${esc(c.titles[1])}"></label></div>
      <div class="row between"><b id="teamCount"></b>${btn('splitTeams','均分在场学生')}</div><div class="teamList">${checklist(c.people,c.right)}</div>
      <div class="row end">${btn('classroom','取消')}${btn('saveTeams','保存分组','primary')}</div>`;
  }
  function ranks(book,bucket){
    const c=book.classes[book.index],list=C.leaderboard(c[bucket]);
    return `<div class="row between">${selectClass(book)}${btn('classroom','课堂挑战')}</div>${tabs([['students','个人积分','one'],['teams','团队积分','two']],'rankTab',bucket)}
      <div class="row between"><strong>累计积分</strong>${btn('rankCsv','导出积分')}</div>
      ${list.length?`<div class="standings">${list.map(v=>`<div><i>${v.rank}</i><span><b>${esc(v.name)}</b><small>${v.tier} · ${v.plays} 场 · 答对 ${v.hits} / ${v.total}</small></span><strong>${v.score} 分</strong></div>`).join('')}</div>`:'<div class="empty">还没有积分。选好班级，完成一次有答对题目的正式挑战吧。</div>'}
      <p class="hint">实名选手和团队每局得 5 分，每 10 答题分加 1 分，最多加 20 分，获胜另加 15 分。团队中实际作答的同学每局得 5 分，每答对一题加 5 分，最多加 20 分，团队获胜再加 5 分。提前结算、全场无人答对和重练均不计分。</p>`;
  }
  function question(row,n,total,shown){
    const {q}=row;
    return `<div class="lesson"><div class="row between"><b>第 ${n+1} / ${total} 题</b><span class="tag warm">答错或跳过 ${row.count} 次</span></div>
      <h2>${esc(q.prompt)}</h2><div class="lessonOptions">${q.options.map((v,i)=>`<div class="${shown&&i===q.correctIndex?'solution':''}"><b>${'ABCD'[i]}</b><span>${esc(v)}</span></div>`).join('')}</div>
      ${shown?`<div class="solutionBox"><b>正确答案　${'ABCD'[q.correctIndex]}　${esc(q.options[q.correctIndex])}</b>${q.explanation?`<p>${esc(q.explanation)}</p>`:''}${row.wrong.length?`<p class="hint">易错选择　${row.wrong.map(esc).join('、')}</p>`:''}</div>`:''}
      <div class="row between lessonControls">${n?btn('lessonStep','上一题','',-1):'<span></span>'}${btn('reveal',shown?'隐藏答案':'揭晓答案','primary')}${n+1<total?btn('lessonStep','下一题','',1):btn('lessonBack','结束讲评')}</div>
      <div class="row between">${btn('lessonBack','返回记录')}<div class="row">${btn('mistakeCsv','导出错题')}${btn('retryAll',`全班重练 · ${total} 题`)}</div></div></div>`;
  }
  return {lobby,people,teams,ranks,question};
};
})();

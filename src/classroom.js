/* 班级、点名、接力、闯关和讲评的纯规则。姓名只用于本机课堂，不写进匿名题卡。 */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;else root.Classroom=api;
})(globalThis,function(){
'use strict';
const games=['run','flight','dive'];
const routes={run:['晴海栈桥','暮色群岛','星夜灯塔'],flight:['蓝星前哨','霞光航道','极光要塞'],dive:['珊瑚浅湾','荧光海沟','鲸歌深渊']};
const teamDefaults=['追风队','逐浪队'];
const distinct=values=>Array.from(new Set(values));
const names=text=>distinct(String(text||'').split(/[\s,，、;；]+/).filter(Boolean));
// 单人或影子模式也可更换选手。与新 P1 同名的旧 P2 退回匿名席位。
function playerNames(first,second){
  const name=String(first??'').trim(),p2=String(second??'').trim();
  return {name,p2:p2===name?'':p2};
}
const count=n=>Number.isSafeInteger(n)&&n>0?n:0;
const cleanList=list=>Array.isArray(list)?distinct(list.filter(x=>typeof x==='string').map(x=>x.trim()).filter(Boolean)):[];
const valid=(list,people)=>cleanList(list).filter(n=>people.includes(n));
const except=(people,seen)=>{const skip=new Set(seen);return people.filter(n=>!skip.has(n))};
const present=c=>except(c.people,c.absent);
const available=c=>except(present(c),c.used);
const submitted=a=>a.reason==='answer'||a.reason==='exclude';
const badge=n=>[[280,'传奇领航员'],[180,'王牌领航员'],[100,'精英领航员'],[50,'远航队员'],[20,'探索队员'],[0,'见习队员']].find(([v])=>n>=v)[1];
function profile(c={}){
  const people=cleanList(c.people),absent=valid(c.absent,people);
  const titles=[0,1].map(i=>typeof c.titles?.[i]==='string'&&c.titles[i].trim()||teamDefaults[i]);
  const right=Array.isArray(c.right)?valid(c.right,people):people.filter((_,i)=>i%2);
  const stars=Object.fromEntries(games.map(g=>[g,[0,1,2].map(i=>Math.min(3,count(c.stars?.[g]?.[i])))]));
  const scores=list=>Array.isArray(list)?list.filter(v=>v&&typeof v.name==='string'&&v.name.trim()&&count(v.score))
    .map(v=>({name:v.name.trim(),score:v.score,plays:count(v.plays),wins:count(v.wins),hits:count(v.hits),total:count(v.total)})):[];
  return {label:typeof c.label==='string'&&c.label.trim()||'我的班级',people,used:valid(c.used,people),absent,titles,right,
    ran:valid(c.ran,people),stars,students:scores(c.students),teams:scores(c.teams)};
}
function load(data,roster=[],draw=[]){
  if(!Array.isArray(data?.classes)||!data.classes.length)return {index:0,classes:[profile({people:roster,used:draw})]};
  const classes=data.classes.map(v=>profile(v||{}));
  return {index:classes[data.index]&&Number.isInteger(data.index)?data.index:0,classes};
}
function restore(raw){
  if(!Array.isArray(raw?.classes)||!raw.classes.length||raw.classes.some(c=>!c||!Array.isArray(c.people)||typeof c.label!=='string'||!c.label.trim()))throw Error('课堂包中的班级资料不完整');
  const book=load(raw);
  if(new Set(book.classes.map(c=>c.label)).size!==book.classes.length)throw Error('课堂包中存在同名班级');
  return book;
}
// 换班保留各自的进度。若恢复同名班级，导入前显示将被替换的范围。
function merge(book,incoming){
  const classes=book.classes.slice();
  for(const c of incoming.classes){
    const index=classes.findIndex(t=>t.label===c.label);
    if(index<0)classes.push(c);else classes[index]=c;
  }
  return {index:classes.indexOf(incoming.classes[incoming.index]),classes};
}
function edit(c,label,people,absent=[]) {
  const right=c.right.filter(n=>people.includes(n));
  let leftCount=people.filter(n=>c.people.includes(n)&&!right.includes(n)).length;
  for(const n of people)if(!c.people.includes(n)){
    if(leftCount>right.length)right.push(n);else leftCount++;
  }
  return profile({...c,label,people,absent,right});
}
function groups(c){
  const all=present(c),right=new Set(c.right);
  return [false,true].map(isRight=>all.filter(n=>right.has(n)===isRight));
}
function draw(c,n=1,avoid=[],rng=Math.random){
  const all=present(c),fresh=except(all,c.used);
  if(n>all.length)return [];
  const picked=[];
  for(let i=0;i<n;i++){
    let choices=fresh.filter(name=>!picked.includes(name));
    if(!choices.length)choices=all.filter(name=>!picked.includes(name));
    const other=choices.filter(name=>!avoid.includes(name));
    if(other.length)choices=other;
    picked.push(choices[Math.floor(rng()*choices.length)]);
  }
  return picked;
}
function markDraw(c,selected){
  if(!selected.length)return c.used;
  const all=present(c),used=except(all,c.used).length?c.used:[];
  // 奇数班最后一位配一名陪赛同学，两人仍属于同一轮。
  return distinct(used.concat(selected.filter(name=>all.includes(name))));
}
function runners(c,side){
  const members=groups(c)[side],active=new Set(members);
  return except(members,c.ran).concat(c.ran.filter(n=>active.has(n)));
}
function markRelay(c,turns){
  // 有候补时按本局首次上场顺序排到队尾。若每轮刚好分成整组，组内按末次作答轮换首棒。
  const queue=new Set(c.ran),both=groups(c),size=Math.min(...both.map(g=>g.length));
  for(const [side,group] of both.entries()){
    const active=new Set(group);
    const played=group.length%size?distinct(turns[side]):turns[side];
    for(const name of played)if(active.has(name)){queue.delete(name);queue.add(name)}
  }
  return Array.from(queue);
}
function goal(n,stage){return Math.ceil(n*[5,6,7][stage]/10)}
function rate(n,hits,stage,early=false){
  if(early||!n||hits<goal(n,stage))return 0;
  return hits===n?3:hits*5>=n*4?2:1;
}
function unlocked(c,game,stage){return [0,1,2].includes(stage)&&(!stage||c.stars[game][stage-1]>0)}
function leaderboard(list){
  let rank=0;
  return list.slice().sort((a,b)=>b.score-a.score||b.wins-a.wins||a.name.localeCompare(b.name,'zh'))
    .map((v,i,all)=>{if(!i||v.score!==all[i-1].score)rank=i+1;return {...v,rank,tier:badge(v.score)}});
}
function credit(list,name,delta,wins,hits,total){
  if(!name||!total)return;
  let stat=list.find(s=>s.name===name);
  if(!stat){stat={name,score:0,plays:0,wins:0,hits:0,total:0};list.push(stat)}
  stat.score+=delta;stat.plays++;stat.wins+=Number(wins);stat.hits+=hits;stat.total+=total;
}
// 逐题计算学生的实际贡献，保证一名学生在一场接力中只领一次参与分。
function awards(c,match,entries,logs,winner){
  const coop=match.kind==='coop',relay=match.kind==='relay';
  const eligible=logs.map(log=>log.filter(submitted));
  const empty=eligible.every(a=>!a.length)||!entries.some(a=>a.correct>0);
  const stars=coop?rate(entries[0].goal,entries[0].correct,match.stage,entries[0].early):0;
  const changes={stars,empty,earned:entries.map(()=>0),personal:[]};
  if(match.kind==='practice'||entries.some(a=>a.early)||empty)return changes;
  if(coop)c.stars[match.game][match.stage]=Math.max(c.stars[match.game][match.stage],stars);
  if(!match.ranked)return changes;
  entries.forEach((entry,i)=>{
    if(!eligible[i].length)return;
    const win=coop?stars>0:winner===i;
    const delta=5+(win?15:0)+Math.min(20,Math.floor(entry.quizPoints/10));
    if(relay||coop){
      credit(c.teams,coop?'全班':entry.name,delta,win,entry.correct,entry.n);
      changes.earned[i]=delta;
      for(const name of distinct(eligible[i].map(a=>a.student).filter(Boolean))){
        const own=eligible[i].filter(a=>a.student===name),hits=own.filter(a=>a.ok).length;
        const pts=5+Math.min(20,hits*5)+(win?5:0);
        credit(c.students,name,pts,win,hits,own.length);changes.personal.push({name,pts});
      }
    }else if(match.names[i]){
      credit(c.students,entry.name,delta,win,entry.correct,entry.n);changes.earned[i]=delta;
    }
  });
  return changes;
}
// 学生姓名和个人得分不写入讲评数据。只存快照和错误选择的文字，题库改名仍可复习。
function mistakes(log){
  const index=new Map();
  for(const a of log){
    if(a.ok)continue;
    const q=a.question,answer=q.options[q.correctIndex],key=JSON.stringify([q.prompt,answer]);
    if(!index.has(key))index.set(key,{q:{prompt:q.prompt,options:q.options.slice(),correctIndex:q.correctIndex,explanation:q.explanation||''},wrong:[],count:0,skips:0});
    const row=index.get(key);row.count++;if(a.reason==='skip')row.skips++;
    if(a.reason==='answer'&&!row.wrong.includes(q.options[a.index]))row.wrong.push(q.options[a.index]);
  }
  return Array.from(index.values());
}
function lessons(rows){
  if(!Array.isArray(rows))return [];
  const index=new Map();
  for(const v of rows){
    const q=v?.q;
    if(!q||typeof q.prompt!=='string'||!Array.isArray(q.options)||q.options.length!==4||!q.options.every(x=>typeof x==='string')||![0,1,2,3].includes(q.correctIndex))continue;
    const key=JSON.stringify([q.prompt,q.options[q.correctIndex]]);
    if(!index.has(key))index.set(key,{q:{prompt:q.prompt,options:q.options.slice(),correctIndex:q.correctIndex,explanation:typeof q.explanation==='string'?q.explanation:''},count:0,skips:0,wrong:[]});
    const dest=index.get(key);dest.count+=count(v.count);dest.skips+=count(v.skips);dest.wrong=distinct(dest.wrong.concat(cleanList(v.wrong)));
  }
  return Array.from(index.values()).sort((a,b)=>b.count-a.count);
}
return {routes,teamDefaults,names,playerNames,profile,load,restore,merge,edit,present,available,submitted,groups,runners,markRelay,draw,markDraw,goal,rate,unlocked,awards,leaderboard,mistakes,lessons};
});

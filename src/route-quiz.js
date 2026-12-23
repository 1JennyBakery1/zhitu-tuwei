/* 两种赛道共用一套输入和量测规则。预选只移动投影，不改物理坐标或影子轨迹。 */
(function(){
'use strict';
const traits=[
  [['聚焦穿甲','主炮穿透同列敌机，锁定核心时主炮增伤 12%。','日冕束','锁定时脉冲伤害升至 390。'],['追风','连对达到两题后，每次答对多冲刺 0.6 秒。']],
  [['月弧护航','主动躲过两波红区，获得一层护盾。','月晕','脉冲补满护盾，最多存一层。'],['轻盈','每连对两题获得一层护盾，可抵消一次碰撞罚时。']],
  [['引雷蓄电','击落敌机多充能，主动移出红区再加 6 点。','回流','脉冲返还 12 点能量。'],['拾光','答对后 3 秒内，吸收相邻车道的碎片。']],
  [['跃迁电弧','主炮命中敌机时，电弧跳向附近另一架敌机。','雷潮','脉冲对母舰造成 325 点伤害。'],['潮汐','每次答对额外获得 5 点冲刺能量。']],
  [['冰晶凝滞','主炮命中敌机后，暂时减慢其移动。','霜降','脉冲令敌群和母舰减速 3 秒。'],['冰甲','每次答对后，前 2 秒免受碰撞罚时。']],
  [['逆风回击','最后 0.32 秒移出红区，触发 2.5 秒扇形齐射。','焰羽阵','脉冲也会触发扇形齐射。'],['掠浪','最后 0.32 秒换道成功擦身，追加 1 秒冲刺。']]
];
function trait(air,id){return traits[id]?.[air?0:1]}
function reward(s){
  const c=s.combo+1,n=s.correct+1;
  if(!s.flight){
    const bonus=['',c%2?'':' + 护盾',' + 磁吸',' + 5 能量',' + 冰甲',''][s.trait]||'';
    return `冲刺 ${Run.sprintTime(s,c).toFixed(1)} 秒${bonus}`;
  }
  if(n===s.milestones[1])return '双翼共鸣';
  if(n===s.milestones[0])return '疾速僚机';
  if(n%3===0)return '免费脉冲';
  if(c===2&&!s.twin)return '双管主炮';
  return n<=4?'僚机 +1':'火力增强';
}
const fontCanvas=document.createElement('canvas').getContext('2d');
function fits(text,px,width,rows=1){
  if(!text)return true;
  if(text.length>300)return false;
  fontCanvas.font=`800 ${px}px "Microsoft YaHei","PingFang SC",sans-serif`;
  const lines=text.split(/\r?\n/);
  return lines.reduce((n,l)=>n+Math.max(1,Math.ceil(fontCanvas.measureText(l).width/width)),0)<=rows;
}
function draw(r){
  const canvas=r.at('.routeActor canvas'),c=canvas.getContext('2d');
  c.clearRect(0,0,360,360);
  if(r.s.flight)Aircraft.draw(c,r.variant,180,155,1.98,0,r.s.over,1,false);
  else drawPilot(c,180,324,r.variant===1?1.45:1.6,.42,0,0,0,r.variant,1,{low:false});
}
function mount(r,duel){
  const {s,quiz:box}=r;
  r.choice=-1;r.duel=duel;
  box.querySelector('.explain').setAttribute('aria-live','polite');
  if(s.dive)return;
  r.at('.timer').classList.toggle('noLimit',!s.quizLimit);
  r.at('.quizhead strong').textContent=s.quizLimit?s.quizLimit.toFixed(1)+'s':'不限时';
  r.at('.quizhead').insertAdjacentHTML('beforeend','<em class="prize"></em>');
  r.at('.prize').textContent=`答对 · ${reward(s)}`;
  box.insertAdjacentHTML('beforeend','<div aria-hidden="true" class="routeActor"><canvas width="360" height="360"></canvas></div><button class="routeConfirm" data-drive="0">确认</button>');
  for(const b of box.querySelectorAll('[data-answer]'))b.insertAdjacentHTML('beforeend','<u aria-hidden="true"></u>');
  let start;
  box.onpointerdown=e=>{
    if(s.phase!=='question'||!s.routeQuiz||e.button!==0||e.target.closest('.routeConfirm,.classPrompt')||s.thinking>0||start)return;
    start={x:e.clientX,y:e.clientY,id:e.pointerId};
  };
  box.onpointermove=e=>{
    if(!start||e.pointerId!==start.id||!s.routeQuiz||s.phase!=='question')return;
    const dx=e.clientX-start.x;
    if(Math.abs(dx)>Math.max(30,box.clientWidth*.07)&&Math.abs(dx)>Math.abs(e.clientY-start.y)){
      box.classList.add('swiped');
      navigate(r,Math.sign(dx));start.x=e.clientX;start.y=e.clientY;
    }
  };
  box.onpointerup=box.onpointercancel=box.onpointerleave=e=>{if(start?.id===e.pointerId)start=null};
}
function layout(r,mode,pair=false){
  const {el,s,quiz:box}=r;
  if(box.hidden)return;
  const W=el.clientWidth,H=el.clientHeight,wide=W>=740&&!r.duel&&W/H>1.07;
  const cols=wide&&!pair?4:2,extra=mode==='scene';
  const q=s.level.gates[s.gate].question;
  const width=Math.min(W*(pair?.88:wide?.79:.91),wide?1260:740);
  const heading=Math.min(W*(wide?.62:.92),950);
  const baseText=Math.round(Math.max(17,Math.min(wide?36:26,W*(wide?.025:.05),H*.048)));
  const text=wide&&!fits(q.prompt,baseText,heading-42)?Math.max(17,Math.round(baseText*.82)):baseText;
  const baseOption=Math.round(Math.max(16,Math.min(wide?34:25,width/(cols*6.5),H*.042)));
  const note=Math.max(13,Math.min(19,W*.036,H*.023));
  const gap=Math.min(30,Math.round(width*.021));
  const available=(width-gap*(cols-1))/cols;
  const cardH=Math.max(60,Math.min(H*(pair?.125:wide?.163:.113),wide?162:112));
  const fitsAll=(size,lines)=>q.options.every(x=>fits(x,size,available-26,lines));
  let option=fitsAll(baseOption,1)?baseOption:Math.max(16,Math.round(baseOption*.84));
  // 单排空间不足时优先扩大选项，再统一字号。保留序号、边框和两行文字的高度。
  const multiline=(cols===2||extra)&&!fitsAll(option,1);
  if(multiline){
    const minSize=wide?Math.min(22,Math.max(17,Math.round(H*.026))):16;
    option=Math.max(minSize,Math.min(baseOption,Math.floor(cardH/3.35)));
    while(option>minSize&&!fitsAll(option,2))option--;
  }
  const headY=wide?Math.max(18,H*.055):Math.max(48,Math.min(86,H*.102));
  const overline=Math.max(12,Math.min(19,H*.022,W*.034));
  const strip=r.at('.classPrompt');
  // 点名和求助按钮置于题干下方。为两行题干和预选箭头留出空间。
  const stripSize=strip?Math.max(14,Math.min(19,H*.023,W*.038)):0;
  const stripH=strip?stripSize*2.9+12:0;
  const top=Math.max(headY+overline*2.8+text*2.65+16+stripH,H*(cols===4?.403:.355));
  const rowGap=Math.min(46,H*.046);
  const floor=top+cardH*(cols===4?1:2)+(cols===4?0:rowGap);
  const footer=Math.max(H*.11,note*3.95);
  const actor=Math.min((H-floor-footer)*.85,H*(cols===4?.255:.19),available*.92);
  const enabled=!s.dive&&mode!=='card'&&W>=313&&actor>=62&&H>=350&&
    fits(q.prompt,text,heading-42,2)&&fitsAll(option,multiline?2:1)&&
    fits(q.explanation,note,Math.min(960,W*.91)-40,extra?3:2);
  const fallback=()=>cols===4?layout(r,mode,true):layout(r,'card');
  if(!enabled&&cols===4&&!s.dive&&mode!=='card')return fallback();
  s.routeQuiz=enabled;el.classList.toggle('choosing',enabled);box.classList.toggle('inWorld',enabled);
  box.classList.toggle('pairRows',enabled&&cols===2);box.classList.toggle('multiline',enabled&&multiline);
  box.classList.remove('reading');
  r.still=false;
  if(enabled){
    box.scrollTop=0;
    const styles={width,heading,headY,stripSize,top,cardH,gap,rowGap,text,option,actor,note,overline,feet:floor+(H-floor-footer)*.55};
    for(const [k,v] of Object.entries(styles))box.style.setProperty('--'+k,v+'px');
    r.at('.quizhead span').textContent=(r.duel?`P${r.i+1}  `:'')+(s.flight?'航标':'路标')+` ${s.gate+1}/${s.level.gates.length}`;
    draw(r);
    if(r.at('.quizhead').scrollWidth>r.at('.quizhead').clientWidth+1)return fallback();
    // 浏览器实际分行后复核，尤其是不可拆分的数字、拉丁词和组合字形。
    const prompt=r.at('h2'),headRect=prompt.getBoundingClientRect();
    const titleBottom=headRect.bottom-el.getBoundingClientRect().top;
    if(strip&&!strip.hidden){
      strip.style.setProperty('--stripTop',Math.ceil(titleBottom+7)+'px');
      if(titleBottom+7+strip.offsetHeight>top-option*.73||strip.scrollWidth>strip.clientWidth+1)return fallback();
    }
    if(titleBottom>top-option*.73||prompt.scrollWidth>prompt.clientWidth+1||
       [...box.querySelectorAll('.answers span')].some(b=>b.offsetHeight>Math.min(cardH-option*.79,parseFloat(getComputedStyle(b).lineHeight)*2+2)||b.scrollWidth>b.clientWidth+1))return fallback();
  }else{
    if(s.phase==='question')r.choice=-1;
    box.removeAttribute('aria-label');
    r.at('.quizhead span').textContent=`${s.dive?'深海补给':s.flight?'空中补给':'知识门'} ${s.gate+1} / ${s.level.gates.length}`;
    sync(r);
    const button=r.at('.answers button'),size=parseFloat(getComputedStyle(button).fontSize);
    const long=q.options.some(x=>!fits(x,size,Math.max(1,button.clientWidth-size*3.8),2));
    box.classList.toggle('reading',long||box.scrollHeight>box.clientHeight+1);
    return;
  }
  sync(r);
}
function sync(r){
  const {s,quiz:box}=r;
  if(box.hidden)return;
  const feedback=s.phase==='feedback',a=s.attempts.at(-1),q=s.level.gates[s.gate].question;
  if(feedback)r.choice=a.index;
  if(!feedback&&s.removed.includes(r.choice))r.choice=-1;
  box.classList.toggle('resolved',feedback);box.classList.toggle('passedGate',feedback&&a.ok);
  box.classList.toggle('hasPick',r.choice>=0);
  let x=box.clientWidth/2;
  for(const [k,b] of Array.from(box.querySelectorAll('[data-answer]')).entries()){
    const current=k===r.choice;
    b.classList.toggle('pointed',current&&!feedback);b.setAttribute('aria-pressed',String(current));
    if(s.routeQuiz&&current)x=b.offsetLeft+b.parentElement.getBoundingClientRect().left-box.getBoundingClientRect().left+b.offsetWidth/2;
    if(feedback)b.querySelector('i').textContent=s.routeQuiz&&k===q.correctIndex?'✓':s.routeQuiz&&current?'×':(r.i?(k+7)%10:k+1);
  }
  if(s.routeQuiz){
    const current=r.at('.answers button.pointed');
    if(current)box.setAttribute('aria-label',`预选 ${current.querySelector('span').textContent}`);
    else box.removeAttribute('aria-label');
    box.style.setProperty('--focus',x+'px');
    const target=feedback&&a.ok?box.querySelector('.good'):null;
    if(target){
      const delta=target.getBoundingClientRect().bottom-box.getBoundingClientRect().top-parseFloat(box.style.getPropertyValue('--feet'));
      box.style.setProperty('--travel',Math.min(-40,delta)+'px');
    }
    box.classList.toggle('rightPick',x>box.clientWidth/2);
    if(!feedback){
      const move=r.duel&&!r.i?'A D':'← →',ok=r.i?'↑':r.duel?'F':'F / 空格';
      const touch=matchMedia('(pointer:coarse)').matches;
      const keys=r.i?'7 8 9 0':'1–4';
      r.at('.explain').textContent=touch?`轻点作答 · 左右滑动预选 · 长按排除`:
        `${move} 预选　${ok} 确认　${keys} 或点击作答`+(box.clientWidth>=630?`　${s.removed.length===2?'已排除两项':'右键排除 +1 秒'}`:'');
    }
  }else if(!feedback)r.at('.explain').textContent=matchMedia('(pointer:coarse)').matches?`轻点作答 · 长按排除（剩 ${2-s.removed.length} 次，每次 +1 秒）`:`${r.i?'7 / 8 / 9 / 0':'1 / 2 / 3 / 4'} 选答案 · 右键或长按排除（剩 ${2-s.removed.length} 次，每次 +1 秒）`;
  if(!feedback&&s.thinking>0)r.at('.explain').textContent='先独立思考，点名后开始计时。';
  else if(!feedback&&s.helped)r.at('.explain').textContent=s.quizLimit?'请队友给出提示，已增加 8 秒。':'请队友讨论后给出提示。';
}
function navigate(r,dir){
  if(r.s.phase!=='question'||!r.s.routeQuiz||r.s.thinking>0||r.s.handoff)return;
  if(!dir)return;
  let next=r.choice<0?(dir>0?-1:0):r.choice;
  do{next=(next+dir+4)%4}while(r.s.removed.includes(next));
  r.choice=next;sync(r);
}
function clear(r){r.quiz.removeAttribute('aria-label');r.s.routeQuiz=false;r.el.classList.remove('choosing');r.quiz.className='quiz';r.choice=-1;r.still=false}
window.RouteQuiz={mount,layout,navigate,sync,clear,trait};
})();

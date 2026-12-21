/* 追尾角色。鞋底以地面为基准，肩、头、耳和尾巴相对骨盆独立运动。 */
(function(){
'use strict';
const ink='#101d40',navy='#19365d',snow='#f6ffff',tau=2*Math.PI,paths=new Map();
const pilots=[
 {name:'赤尾',kind:'小熊猫',image:'assets/pilot.svg',color:'#ff9141',fur:'#ff9128',dark:'#e55020',light:'#ffcf59',suit:'#08cdda',shade:'#0363ab',scarf:'#fa3d2a',trim:'#ffb520'},
 {name:'露露',kind:'雪兔',image:'assets/bunny.svg',color:'#a580ff',fur:'#fffaff',dark:'#c2bbf5',light:'#ffffff',suit:'#ae7bff',shade:'#6436b8',scarf:'#ff4389',trim:'#ffd5eb'},
 {name:'栗丸',kind:'海獭',image:'assets/otter.svg',color:'#ffca37',fur:'#bc673b',dark:'#81402d',light:'#ef9e4a',suit:'#ffb72c',shade:'#cb4a19',scarf:'#19bd83',trim:'#c6ff63'},
 {name:'沧浪',kind:'海龙',image:'assets/drake.svg',color:'#12dcca',fur:'#1cd6af',dark:'#02929e',light:'#99ffc5',suit:'#4596ff',shade:'#3045ab',scarf:'#ffad15',trim:'#fff981'}
];
// 一个步态周期的采样点。各列为膝外展、膝高、足外展、脚底离地、鞋底朝向、透视比例。
// 足底从着地、承重、蹬离，到折膝、前送和下一次着地。左右脚相差半周期。
const keys=[
 [13,25,10,0,0,.92], [14,24,10,0,.01,.97], [15,23,11,0,.05,1],
 [15,25,13,0,.22,1.06], [16,27,16,2,.50,1.11], [16,29,18,8,.79,1.16],
 [15,31,19,17,.98,1.19], [14,34,18,25,1,1.18], [12,38,16,29,.94,1.13],
 [11,42,14,27,.8,1.07], [11,45,12,24,.55,.99], [12,46,11,21,.29,.9],
 [14,44,10,18,.08,.83], [15,40,10,14,0,.8], [14,34,10,9,0,.82], [13,29,10,4,0,.86]
];
function sample(t){
  const u=t*16,i=Math.floor(u),f=u-i;
  return keys[i].map((v,j)=>{const a=keys[(i+15)%16][j],b=keys[(i+1)%16][j],d=keys[(i+2)%16][j];
    return v+.5*f*((b-a)+f*((2*a-5*v+4*b-d)+f*(3*(v-b)+d-a)))});
}
function runner(c,x,y,size,a,lean,boost,hit,variant=0,alpha=1,fx={}){
  const {fur,dark,light,suit,shade,scarf,trim}=pilots[variant];
  const {quick=false,pulse=0,low=false,ghost=false,pickup=0}=fx;
  const b=boost*(1-.55*hit), wave=Math.sin(a), tilt=lean*(1+.12*b),twist=Math.cos(a-.4),bounce=Math.cos(2*a-1.25);
  const hip=-54+b*4+bounce*(4.6+b*1.25+(variant===1?1:0))+hit*7;
  const sway=3.6*Math.sin(a+.97)+tilt*5;
  const air=quick?'#ffe154':'#23eaff';
  function p(d,f,w=3,s=ink){if(!paths.has(d))paths.set(d,new Path2D(d));const r=paths.get(d);c.fillStyle=f;c.fill(r);if(w){c.strokeStyle=s;c.lineWidth=w;c.stroke(r)}}
  function oval(u,v,rx,ry,f,w=0,s=ink){c.beginPath();c.ellipse(u,v,rx,ry,0,0,tau);c.fillStyle=f;c.fill();if(w){c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
  function line(u,v,X,Y,color,w){c.beginPath();c.moveTo(u,v);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
  function limb(x1,y1,x2,y2,r,col){line(x1,y1,x2,y2,ink,r+5.5);line(x1,y1,x2,y2,col,r)}
  function local(x,y,d=1,k=1,angle=0){c.save();c.translate(x,y);c.scale(d*k,k);if(angle)c.rotate(angle)}
  function wind(){
    if(b<.015||ghost)return;
    c.save();c.globalAlpha*=b;
    if(!low){
      const halo=c.createRadialGradient(0,-60,10,0,-60,99);halo.addColorStop(0,air+'dd');halo.addColorStop(.66,air+'55');halo.addColorStop(1,air+'00');oval(0,-60,99,99,halo);
      const q=1-pulse;
      if(pulse>0){
        c.save();c.globalAlpha*=Math.sqrt(pulse);oval(tilt*14,-92+q*130,43+q*120,11+q*42,'#ffffff0c',2+4*pulse,snow);
        oval(tilt*14,-92+q*146,39+q*112,10+q*39,'#00000000',1+2*pulse,air);c.restore();
      }
    }
    for(const d of [-1,1]){
      local(tilt*20,0,d);c.transform(1,0,-tilt*d*.17,1,-tilt*d*17,0);
      // 流线沿肩部向后张开，镜像两侧保留中央视线。
      c.save();c.scale(1+.055*Math.sin(a*1.5+d),1);
      p('M29 -132Q84 -90 99 46L73 0L81 32Q65 -70 29 -132Z',air+'66',0);
      p('M31 -131Q80 -93 101 44L74 -47Q67 -81 31 -131Z',snow,0);
      p('M18 -64L24 -66L61 86L38 45Z',air+'ac',0);
      p('M22 -66L25 -55L47 76L33 28Z',snow,0);c.restore();
      for(let i=0;i<(low?2:quick?10:7);i++){
        const r=(a*.14+i*.381+d*.13+1)%1, X=47+(i%4)*8+r*r*49,Y=-132+r*211;
        c.save();c.globalAlpha*=Math.sin(r*Math.PI);c.translate(X,Y);c.rotate(-.12-r*.4);
        c.scale(.58+(i%3)*.26,.46+(i%4)*.25);p('M0 -39Q-5 4 1 21L2 43L3 2Z',i%3?snow:air,0);c.restore();
      }
      c.restore();
    }
    c.restore();
  }
  c.save();c.translate(x,y);c.scale(size,size);c.globalAlpha*=alpha;c.lineCap='round';c.lineJoin='round';
  oval(0,2,43+bounce*3+b*8,7.5,'#07154059');oval(0,1,29,5,'#07154062');wind();
  function leg(d){
    const t=(a/tau+(d===1?0:.5))%1;
    const [kx,ky,fx,lift,sole,depth]=sample(t);
    const fold=Math.max(0,sole),load=Math.max(0,1-lift/8),ankle=d*(fx+fold*4*b)+sway*(1-load)*.4-tilt*(9+6*load);
    const bottom=-Math.max(0,lift)*(1+b*.14)+hit*5*Math.min(0,d*wave);
    const kneeX=kx*d+sway*.7-tilt*3+d*b*fold*2,kneeY=-ky+3*bounce-3*b*Math.sin(t*tau+Math.PI);
    const scale=depth*(1+.06*b*fold),soleHeight=4+9*fold, heel=bottom-(soleHeight+6)*scale;
    if(!low&&!ghost&&t<.34){
      const q=t/.34;c.save();c.globalAlpha*=1-q;
      for(let j=0;j<4;j++)oval(ankle+d*q*(12+j*8),2+q*12-j*q*(4+j),2+q*(4+j),1.8+q*2.3,boost>.6?air:'#d7faff');c.restore();
    }
    if(load>0)oval(ankle,1,15*depth,3.8,`rgba(6,20,48,${load*.46})`);
    limb(sway+10*d,hip-3*twist*d,kneeX,kneeY,18,navy);line(sway+15*d,hip,kneeX+5*d,kneeY,'#345887',5);
    limb(kneeX,kneeY,ankle,heel,14,'#223e75');line(kneeX+4*d,kneeY,ankle+4*d,heel,suit,5);
    if(b>.2&&!low&&fold>.25){
      local(ankle,bottom,d);c.globalAlpha*=fold*b*.85;
      p('M-7 -5L8 -10L20 43L8 25L3 49Z',air+'91',0);
      p('M-3 -5L4 -5L9 29Z',snow,0);c.restore();
    }
    local(ankle,bottom,d,scale);c.translate(0,-soleHeight);c.rotate(fold*(.25+.1*b)+.14*tilt*d*(1-load));
    p('M-10 -12L-4 -17L9 -14L11 -9Q19 -6 16 1H-12Q-14 -7 -10 -12Z',scarf);
    p('M-10 -12L6 -10L12 -13L11 -8L7 -5L-10 -7Z',snow,0);
    c.scale(1,soleHeight/13);
    p('M-12 -6Q-11 -13 1 -13Q13 -14 14 -4L15 6Q12 14 0 13Q-14 13 -12 -6Z',snow,2.4);
    p('M-9 -5Q-8 -10 1 -10Q11 -11 11 -3L11 6Q0 13 -9 6Z',ink,0);
    p('M-7 -4L0 -7L9 -4L9 -1L1 -3L-7 0ZM-7 3L1 0L9 3L9 6L1 4L-7 7Z',b>.5?air:suit,0);c.restore();
  }
  const near=Math.sin(a-.82)>0?1:-1;leg(-near);leg(near);
  local(sway,hip);c.rotate(tilt*.32+.065*twist+.32*hit*Math.cos(hit*7));
  // 左右肩逆向扭转。靠近镜头的手臂露出拳套和袖口，向前挥的手臂缩短。
  function arm(d){
    const reach=d*Math.cos(a+.34),back=(reach+1)/2;
    const ex=31+3*back+5*b+hit*15,ey=-17+18*back+b*7-33*hit;
    const hx=41+10*back+b*(5+10*back)+17*hit,hy=-43+41*back+b*(4+8*back)-32*hit;
    local(0,0,d);limb(19,-36+reach*4,ex,ey,15,shade);line(20,-36+reach*4,ex,ey-2,suit,10);
    limb(ex,ey,hx,hy,11,navy);line(ex,ey,ex*.4+hx*.6,ey*.4+hy*.6,snow,12);
    local(hx,hy,1,.77+back*.38,.44-.84*back);
    p('M-10 -6L-3 -11L9 -9Q15 -4 11 6Q5 14 -7 10Q-14 5 -10 -6Z',navy,2.7);
    p('M-9 -6L-4 -10L7 -9L11 -5L6 -1L-6 -2Z',snow,1.5);line(-3,-6,5,-6,suit,3);
    line(-6,3,-5,6,'#608ab7',1.8);line(0,3,1,7,'#608ab7',1.8);c.restore();c.restore();
  }
  const rear=Math.cos(a+.34)>0?1:-1;arm(-rear);
  c.save();c.scale(1+.065*b,1-.16*b);
  p('M-25 -44Q-34 -19 -18 4Q0 12 18 4Q34 -19 25 -44Z',suit);
  p('M-22 -12Q0 -4 22 -12L19 1Q0 9 -19 1Z',navy);
  c.translate(-3*twist,0);p('M-18 -43L18 -43L19 -16Q0 -4 -19 -16Z',navy);p('M-15 -38H15V-18Q0 -10 -15 -18Z',shade,1.5);
  oval(0,-28,12,12,b>.5?air:suit,2);oval(0,-28,9,9,navy);p('M3 -37L-7 -26H-1L-3 -19L7 -30H1Z',snow,0);
  for(const d of [-1,1]){local(0,0,d);p('M10 -31L25 -35L22 -29L17 -27L20 -25L11 -23Z',snow,1.5);c.restore()}
  c.restore();
  // 尾根跟随骨盆，尾尖滞后半拍。向侧面舒展，避开两只脚。
  local(1,-1,1,1,-.51+.21*Math.sin(a-.83)-.32*lean-.21*b);
  if(!variant){
    const tail='M-5 0Q14 32 52 33C78 33 78 4 55 5Q23 12 4 -5Z';
    p(tail,fur);c.save();c.clip(paths.get(tail));p('M3 23Q16 19 17 0L26 4Q25 22 14 29ZM27 36Q39 23 32 3L43 2Q51 21 38 46Z','#97392f',0);p('M48 1Q62 21 51 39L79 32V0Z','#ffe9b5',0);c.restore();
  }else if(variant===1){oval(0,5,13,11,dark,2.3);oval(-1,2,10,9,fur)}
  else if(variant===2){p('M-6 -1Q10 40 67 23Q76 18 63 16Q26 16 8 -5Z',dark);p('M5 3Q26 20 61 19Q30 29 5 3Z',fur,0)}
  else{p('M-6 1Q22 39 66 13L70 -2L54 5L45 -2L46 13Q19 11 6 -6Z',fur);p('M38 18L45 2L51 4L52 17L66 10Q56 21 38 18Z',scarf,1.6)}c.restore();
  arm(rear);
  local(-12,-43+6*b,1,1,.16*Math.sin(a+1.15)-lean*.38-.29*b);c.scale(1+b*.32,1);c.transform(1,.068*Math.sin(2*a-.8),0,1,0,0);
  p('M-1 -5C-28 -15 -45 14 -71 6L-63 16L-76 19Q-62 25 -42 17Q-11 3 2 8Z',scarf,2.5);
  p('M-14 1Q-58 23 -68 11Q-56 29 -14 1Z',trim,0);c.restore();
  c.translate(tilt*4-twist*3,9*b+1.7*Math.sin(2*a-.8));
  p('M-28 -56H27L25 -41Q5 -31 -24 -40Z',scarf);p('M-22 -43Q0 -40 17 -46L23 -42Q0 -34 -22 -43Z',trim,0);
  c.translate(0,-77);c.rotate(-lean*.14-.04*twist-.025*wave);c.scale(1-.035*b,1-.08*b);
  for(const d of [-1,1]){
    local(21*d,-18,d,1,.075*Math.sin(a*2-d)+.09*b);
    if(!variant){p('M-7 -7Q10 -31 22 -24Q30 -18 18 7Z',fur);p('M2 -8Q16 -25 20 -19L16 -3Z','#ffedb6',0);p('M7 -7L17 -16L14 -5Z','#883730',0)}
    if(variant===1){c.rotate(.12+.14*d*Math.sin(a-.8)+.63*b);p('M-13 3C-22 -34 -12 -65 2 -62Q19 -60 9 0Z',fur);p('M-7 -7Q-14 -55 3 -54Q10 -48 3 -6Z','#ff90bc',0);p('M-9 -28L11 -30L11 -24L-9 -22Z',suit,1.5)}
    if(variant===2){oval(14,-7,14,14,fur,3);oval(15,-6,8,8,'#7d392e')}
    if(variant===3){p('M-12 -2Q-2 -11 -3 -32L4 -25L16 -35Q18 -16 4 1Z','#ffb81b');p('M7 -17L13 -28L9 -14L-3 -6Z','#ffea66',0);p('M6 -8L36 -15L31 -4L40 -4L24 15Z',fur);p('M13 0L30 -9L22 2Z',light,0)}c.restore();
  }
  const round=variant===1||variant===2;
  p(round?'M-42 5Q-46 -30 -11 -31L-15 -36L1 -33L15 -37L13 -31Q43 -28 42 5Q45 34 0 34Q-44 34 -42 5Z':'M-41 5Q-47 -31 -10 -31L-16 -36Q-5 -37 4 -32L16 -39L14 -31Q47 -29 41 4L47 14L40 14L44 22Q15 40 -13 33Q-37 30 -45 21L-40 15L-48 14Z',fur);
  p('M-39 18Q-8 31 11 20Q32 13 38 1L39 17Q18 34 0 32Q-29 30 -39 18Z',dark,0);
  p('M-35 -17Q-21 -31 -7 -27L-11 -32L4 -29Q24 -28 34 -20L8 -22L11 -17Q-5 -25 -35 -17Z',light,0);
  if(variant===3)p('M-7 -12Q-13 -39 8 -47L6 -37L14 -40L6 -10Z',scarf,2.5);
  c.translate(0,5*b);p('M-42 -12Q1 -1 42 -12L42 3Q0 15 -42 3Z',navy,2);p('M-38 -8Q0 0 38 -8V-4Q0 4 -38 -4Z',suit,0);
  p('M-8 -6H8V8H-8Z',snow,2);p('M-4 -2H4V4H-4Z',navy,0);
  for(const d of [-1,1]){local(0,0,d);if(!round)p('M30 27L32 17L39 14L43 19Z',variant===3?light:'#ffe2ac',0);oval(40,1,12,20,ink,2);oval(44,0,10,16,snow,2);oval(45,1,7,12,shade,1.5);p('M42 0L54 2L58 8L43 6Z',snow,1.5);c.restore()}
  c.restore();
  if(pickup>0&&!low){c.save();c.globalAlpha*=pickup;for(let i=0;i<8;i++){
    const q=1-pickup,r=26+q*(52+(i%3)*12);local(r*Math.sin(i*.785+a*.13),-58+r*Math.cos(i*.785+a*.13)-q*18,1,.7+pickup*.35);
    p('M0 -10L2 -2L8 0L2 2L0 10L-2 2L-8 0L-2 -2Z','#fffed7',1.5,'#ffb611');c.restore();}c.restore()}
  c.restore();
}
window.Pilots=pilots;window.drawPilot=runner;
})();

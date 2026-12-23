/* 逐帧绘制。海景、轨道和物件用同一地平线，所有投影在 Canvas 2D 上完成。 */
(function(){
'use strict';
const themes=[
  ['#114782','#287fb5','#b7edff','#00fff7','#ff6126'],
  ['#382056','#945374','#ffc9b1','#ffd876','#f74c27'],
  ['#111847','#274987','#73b5fa','#40fffb','#ac63ff']
];
// 晴风帆湾和星环轨道各有三套配色，与题库的场景编号一一对应。
function picture(src){const im=new Image();im.src=src;return im}
const pics={
  bay0:picture('assets/bay0.webp'),bay1:picture('assets/bay1.webp'),bay2:picture('assets/bay2.webp'),
  orbit0:picture('assets/orbit0.webp'),orbit1:picture('assets/orbit1.webp'),orbit2:picture('assets/orbit2.webp')
};
const hash=i=>Math.sin(i*187.279)*.5+.5;
// 跑酷与飞行采用同一视口标尺。换算模型比例后，两种模式的主角占用相近的画面区域。
function viewport(w,h,preview=false,wing=false){
  const half=Math.min(w*.45,h*.56),unit=Math.max(.58,Math.min(1.75,Math.min(w,h)/690));
  const size=preview?Math.min(w*(wing?.00273:.0041),h*.00444):Math.min(half*.00362,1.31*unit);
  return {half,unit,size};
}
// 单人和分屏使用整屏像素预算，UI 仍由浏览器按原分辨率排版。
function fit(canvas,low=false,quality=null,players=1){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const budget=quality==null?Infinity:low?540000:[1440000,920000,624000][quality];
  const k=Math.min(window.devicePixelRatio||1,low?1:1.65,(low?1200:1920)/Math.max(w,h),Math.sqrt(budget/(players*w*h)));
  const W=Math.round(w*k),H=Math.round(h*k);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;canvas._sky=null}
  canvas.getContext('2d',{alpha:false}).setTransform(W/w,0,0,H/h,0,0);canvas._size=[w,h];
}
// 原画中间的 1600 × 900 是横屏构图，上下各留 320 像素，两侧各留 32 像素供视差平移。
// 窄屏保持地标比例，只延展天空和下方水面或星球。超宽屏在两侧地标之间补足宽度。
function backdrop(canvas,c,scene,theme,pan,anchor){
  const pic=pics[scene+theme];
  if(!pic.naturalWidth)return false;
  const w=canvas.width,h=canvas.height;
  let sky=canvas._sky;
  if(!sky||sky.pic!==pic||sky.anchor!==anchor||sky.w!==w||sky.h!==h){
    const scale=Math.min(w/1600,h/900),pad=Math.round(32*scale);
    const layer=document.createElement('canvas');layer.width=w+pad*2;layer.height=h;
    const ctx=layer.getContext('2d',{alpha:false});
    const top=Math.max(0,Math.round(h*anchor-900*scale*(scene==='bay'?.335:.20)));
    const bottom=top+Math.round(900*scale);
    function band(y,height,dest,size){
      if(!size)return;
      if(w*9<=h*16){ctx.drawImage(pic,0,y,1664,height,0,dest,layer.width,size);return}
      const side=pad+Math.round(480*scale);
      ctx.drawImage(pic,0,y,512,height,0,dest,side,size);
      ctx.drawImage(pic,512,y,640,height,side,dest,layer.width-2*side,size);
      ctx.drawImage(pic,1152,y,512,height,layer.width-side,dest,side,size);
    }
    band(0,320,0,top);
    band(320,900,top,bottom-top);
    if(bottom<h)band(1220,320,bottom,h-bottom);
    sky=canvas._sky={pic,anchor,w,h,pad,layer};
  }
  // 缩放仅在换图或窗口大小变化时进行。逐帧只移动缓存，双人各有独立镜头。
  const dx=Math.round(sky.pad*(Math.max(-1,Math.min(1,pan))-1));
  c.save();c.resetTransform();c.drawImage(sky.layer,dx,0);c.restore();
  return true;
}
function render(canvas,o){
  if(!canvas._size)return;
  const [w,h]=canvas._size,c=canvas.getContext('2d'),{theme=0,t=0,state:s,ghost,low,variant=0}=o;
  const menu=!s,portrait=w/h<.85,level=s?.level,pal=themes[theme],v=menu?t*1.4:s.z;
  const [edge,bright,metal,lamp,flag]=pal;
  const section=s?.section||0;
  const glow=section===2?'#ffdf64':section===1?'#d1a6ff':lamp;
  const orange=section===2?'#de3859':section===1?'#7045c4':flag;
  const boost=s?.boost>0&&s.phase==='running', idle=s?.phase!=='running';
  const rush=idle?0:s.rush,quick=!idle&&s.quick>0;
  const center=menu?w*(portrait?.52:.66):w*.5;
  const horizon=h*(menu?(portrait?.39:.444):.335),focal=Math.min(w*1.14,h*1.38)*(1-rush*(low?0:.09));
  const ratio=menu?Math.min(w*.17,h*.155):Math.min(w*.106,h*.15);
  const camera={x:menu||s.routeQuiz?0:s.playerX*.17,z:-focal/ratio,height:(h*(menu?.885:portrait?.774:.79)-horizon)/ratio};
  // 轻微弯道只影响远处。车道两边、关卡物件和角色取同一个投影，脚下偏移始终为零。
  const bend=low||menu?0:Math.sin(v*.016)*Math.min(w*.052,h*.085);
  const offset=k=>bend*(1-k/ratio)**2;
  const proj=(x,z,y=0)=>{const k=focal/(z-camera.z);return [center+offset(k)+(x-camera.x)*k,horizon+(camera.height-y)*k,k]};
  function poly(f,...xy){c.beginPath();for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.closePath();c.fillStyle=f;c.fill()}
  function line(f,d,x,y,X,Y){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=f;c.lineWidth=d;c.stroke()}
  function oval(f,x,y,a,b=a){c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=f;c.fill()}
  function box(f,x,y,a,b){c.fillStyle=f;c.fillRect(x,y,a,b)}
  function grad(y,d,...a){let g=c.createLinearGradient(0,y,0,y+d);a.forEach((col,i)=>g.addColorStop(i/(a.length-1),col));return g}
  function local(x,y,k,d=1){c.save();c.translate(x,y);c.scale(k*d,k)}
  function spark(x,y,r){poly('#fffded',x-r,y,x-r*.16,y-r*.14,x,y-r*1.32,x+r*.16,y-r*.14,x+r,y,x+r*.16,y+r*.14,x,y+r*1.32,x-r*.16,y+r*.14)}
  // 路面上同色的短线批量提交，减少图形调用和临时坐标数组。
  const bands=new Map();
  function strip(lx,rx,z1,z2,color,heightL=0,heightR=heightL){
    // 先裁剪再投影，连续的分道线不会整段从前景跳走。
    if(z2<=near)return;
    z1=Math.max(z1,near);
    const a=focal/(z1-camera.z),b=focal/(z2-camera.z),left=lx-camera.x,right=rx-camera.x;
    const hl=camera.height-heightL,hr=camera.height-heightR;
    let path=bands.get(color);if(!path){path=new Path2D();bands.set(color,path)}
    const x0=center+offset(a),x1=center+offset(b);
    path.moveTo(x0+left*a,horizon+hl*a);path.lineTo(x0+right*a,horizon+hr*a);
    if(bend&&Math.abs(a-b)>ratio*.21){
      const mid=center+bend*(1-a/ratio)*(1-b/ratio),m=(a+b)*.5;
      path.quadraticCurveTo(mid+right*m,horizon+hr*m,x1+right*b,horizon+hr*b);path.lineTo(x1+left*b,horizon+hl*b);
      path.quadraticCurveTo(mid+left*m,horizon+hl*m,x0+left*a,horizon+hl*a);
    }else{path.lineTo(x1+right*b,horizon+hr*b);path.lineTo(x1+left*b,horizon+hl*b)}
    path.closePath();
  }
  function flush(){for(const [color,path] of bands){c.fillStyle=color;c.fill(path)}bands.clear()}
  c.save();c.lineJoin='round';c.lineCap='round';
  if(!backdrop(canvas,c,'bay',theme,menu?Math.sin(t*.2):camera.x,horizon/h)){
    box(grad(0,h,edge,bright,glow),0,0,w,h);
  }
  if(!low){
    if(theme===2)for(let i=2;i<90;i+=15)spark(hash(i+16)*w,hash(i+298)*horizon*.8,2+Math.cos(t*2+i));
    c.beginPath();
    for(let i=0;i<48;i++){
      const y=horizon+((hash(i*2.4)+v*.009)%1)**2*(h-horizon),x=hash(5.6*i)*w,k=(y-horizon)*.018;
      if(Math.abs(x-center)<(y-horizon)*4.2/camera.height)continue;
      c.moveTo(x+k+.2,y);c.ellipse(x,y,k+.2,k*.12+.12,0,0,Math.PI*2);
    }
    c.fillStyle='#d9ffff9c';c.fill();
    // A tiny pair of racing planes in the distance.
    for(let i=0;i<2;i++){
      const x=w*((menu?.53:.36)+.33*Math.sin(t*.065+1.3)+i*.043),y=horizon*(.52+.085*Math.cos(t*.31)+i*.105),u=Math.min(w,h)*(menu?.005:.0035);
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-w*.17,y+h*.035,x-w*.36,y-h*.28);c.strokeStyle='#ffffffa6';c.lineWidth=u;c.stroke();
      local(x,y,u);c.rotate(.1-i*.23);poly('#114384',-6,-2,-4,-2,-2,-.2,4,-1,7,0,-2,1);poly('#ff5722',-4,-1,7,0,-1,1,-5,6,-3,1,-6,0);poly('#fff',-3,0,-6,-5,-4,-5,1,0);c.restore();
    }
  }
  const hit=idle?0:s.stun/.43,side=s?.contact?.side||1;
  if(hit)Art.shake(c,w,h,hit,low,side);
  const obstacleTime=menu?t:(s.actionTime??t)*1.4+v*.017;
  const warningRange=menu||o.preview?20:Math.max(20,Run.travel(s,1.23));
  // 青蓝防滑甲板，近处显出拼缝，远端逐渐融入海平面的雾色。
  const near=camera.z*.56,far=158,curb=theme===2?'#878cff':'#ff673c';
  const deck=grad(horizon,h-horizon,...[
    ['#e0ffff','#4bcceb','#2672b6','#1b4487','#142e69','#0a1444'],
    ['#fff0c0','#ff9085','#cc5281','#6a368b','#2d2167','#10103f'],
    ['#abbbff','#4f60c8','#352d94','#22136d','#120e53','#060935']
  ][theme]);
  strip(-4.76,4.76,near,far,deck);flush();
  // 横向天光和轮迹都沿路面投影，同一车道从前景到远处保留完整的轮廓。
  const reflection=c.createLinearGradient(center-ratio*4,0,center+ratio*4,0);
  const sun=theme===1?'#ffb763':'#a3faff';
  for(const [x,col] of [[0,'#061f521a'],[.31,'#061f5200'],[.68,sun+'19'],[.83,sun+'45'],[1,'#061f5222']])reflection.addColorStop(x,col);
  strip(-4,4,near,far,reflection);
  for(const lane of Run.lanes){
    strip(lane-.99,lane+.99,near,far,'#cbfaff0b');
    if(!low)for(const d of [-1,1])strip(lane+.58*d,lane+.82*d,near,far,'#03164609');
  }
  for(const d of [-1,1]){
    strip(3.52*d,4.53*d,near,far,'#08265542');
    strip(3.83*d,4.68*d,near,far,'#0a204c89');
    strip(3.86*d,3.93*d,near,far,glow+'ac');
    strip(4.01*d,4.54*d,near,far,'#e6f6f6');
  }
  flush();
  for(let i=low?12:20;i>=-1;i--){
    const z=i*5.4-v%5.4;
    if(z+5.4<=near)continue;
    if(i<10){
      strip(-4.02,4.02,z,z+.048,'#0b285982');strip(-4.02,4.02,z-.035,z,'#d1fbff55');
      if(!low)for(const x of Run.lanes)for(const d of [-1,1]){
        strip(x+.88*d,x+1.13*d,z+.08,z+.16,'#1228514a');
        strip(x+.92*d,x+1.10*d,z+.085,z+.13,'#c1edff70');
      }
    }
    for(const d of [-1,1]){
      strip(4.01*d,4.54*d,z,z+2.7,section===2?'#ffb427':curb);
      if(i<10){
        if(boost)strip(1.49*d,1.55*d,z,z+4.3,quick?'#ffe553bb':'#37faffbb');
      }
    }
  }
  flush();
  // 发光的分道线与路侧箭头，每段使用同一套透视投影。
  if(!low){
    const surf=Bridge.tarmac();c.save();
    const a=proj(-4.35,near),b=proj(4.35,near),u=proj(4.35,far),q=proj(-4.35,far);
    c.beginPath();for(const [x,y] of [a,b,u,q])c.lineTo(x,y);c.closePath();c.clip();
    const len=h*.68,dy=(v*.063%1)*len;
    c.globalAlpha=.56;for(let i=-1;i<2;i++)c.drawImage(surf,0,horizon+dy+i*len,w,len);c.restore();
  }
  for(const d of [-1,1]){
    strip(1.16*d,1.54*d,near,far,'#080d3184');
    strip(1.222*d,1.481*d,near,far,glow+'3e');
    strip(1.306*d,1.398*d,near,far,glow);
    strip(1.33*d,1.375*d,near,far,'#eaffff');
    strip(3.36*d,3.94*d,near,far,'#0c1a47');strip(3.42*d,3.47*d,near,far,'#cdedff');
  }
  flush();
  for(let i=low?8:13;i>=-1;i--){
    const z=i*7.2-v%7.2;if(z+.8<=near)continue;
    for(const d of [-1,1]){
      strip(1.201*d,1.495*d,z,z+.73,'#141f47');
      strip(1.257*d,1.432*d,z+.08,z+.21,glow);strip(1.257*d,1.432*d,z+.33,z+.45,glow);
      for(let j=0;j<3;j++){
        const u=z+j*.68;if(u<near)continue;
        const a=proj(3.46*d,u),b=proj(3.68*d,u+.43),e=proj(3.84*d,u);
        const col=j===2?glow:j===1?glow+'ac':glow+'6c';
        poly(col,a[0],a[1],b[0],b[1],e[0],e[1],e[0],e[1]+e[2]*.12,b[0],b[1]+b[2]*.12,a[0],a[1]+a[2]*.12);
      }
    }
  }
  flush();
  // 立起的两层护栏。横截面分别绘制台阶、背阴面、灯槽和反光顶板。
  for(const d of [-1,1]){
    const rim=(a,b,y,Y,f)=>strip(a*d,b*d,near,far,f,y,Y);
    rim(4.04,4.59,0,.02,'#0b24462b');rim(4.41,4.55,0,.08,'#15264889');
    rim(4.5,4.63,0,.22,'#132449');rim(4.63,4.78,.22,.28,'#6395ba');
    rim(4.78,4.84,.28,.58,'#132345');rim(4.8,4.84,.36,.44,glow);
    rim(4.83,4.89,.58,.65,metal);rim(4.89,5.16,.65,.65,'#fcfff8');
    rim(5.16,5.21,.65,.59,edge);
  }
  flush();
  if(!menu&&level.finishZ-v<65){
    for(let j=0;j<2;j++)for(let i=0;i<18;i++){
      const z=level.finishZ-v+j*.55;
      strip(-3.96+i*.44,-3.96+(i+1)*.44,z,z+.55,(i+j)%2?'#fff':'#102447');
    }
    flush();
  }
  // 各段主梁从桥外伸向车道上空。斜拉索的端点也随镜头移动。
  const wing=Bridge.fin(orange,glow);
  for(let i=2;i>=-1;i--){
    const z=i*48+48-(v+19)%48;
    if(z<=near||z>104)continue;
    const [mx,my,m]=proj(0,z);
    for(const d of [-1,1]){
      const x=mx+d*4.72*m;
      if(x*d>w*(d===1?1:0)+m)continue;
      if(!low)for(let j=0;j<4;j++){
        const [bx,by]=proj(4.9*d,z+11+j*5.5,.52);
        const ax=x+d*(1.99-.13*j)*m,ay=my-(4.07+.29*j)*m;
        line('#184676a3',m*.052,ax,ay,bx,by);line('#ebffffd4',m*.027,ax,ay,bx,by);
      }
      c.save();c.translate(x,my);c.scale(d,1);
      Art.blit(c,wing,-.9*m,-6.55*m,3.86*m,6.6*m);
      if(!low){Art.halo(c,-.63*m,-5.66*m,.65*m,.24*m,glow);Art.halo(c,-.63*m,-5.66*m,.44*m,.06*m,'#ffffff')}
      c.restore();
    }
    if(z>0&&!low){
      strip(-4.15,4.15,z-.47,z+.57,'#020c233b');strip(-4.15,4.15,z+.74,z+.94,'#030e3854');flush();
    }
  }
  const pillar=Bridge.beacon(orange,glow,false),banner=Bridge.beacon(orange,glow,true);
  for(const d of [-1,1]){
    c.save();c.scale(d,1);
    for(let i=low?9:15;i>=0;i--){
      const z=i*7.2-v%7.2;if(z<near)continue;
      const anchor=(z+v+19)%48;if(anchor<2||anchor>45.8)continue;
      const [x,y,k]=proj(d*4.94,z,.33);if(x< -k||x>w+k)continue;
      const sail=(i+Math.floor(v/7.2))%7===5;
      const a=sail?3.56:1;
      if(!low&&i<6){
        c.globalAlpha=theme===2?.25:.13;Art.halo(c,d*x-1.21*k,y+.31*k,.66*k,.19*k,glow);c.globalAlpha=1;
      }
      Art.blit(c,sail?banner:pillar,x*d-.45*k,y-a*k,1.84*k,a*k);
      if(!low&&i<6){c.globalAlpha=.66;Art.halo(c,d*x-.08*k,y-.7*k,.46*k,.33*k,glow);c.globalAlpha=1}
    }
    c.restore();
  }
  function crystal(x,y,k,i){
    const frame=low?0:Math.sin(4*t+i),half=k*(.526+.049*frame),cy=y-k*(.85+.06*frame);
    oval('#081c4836',x,y,.31*k,.061*k);
    if(!low){
      c.save();c.globalAlpha=.52;Art.halo(c,x,y-.02*k,.44*k,.104*k,'#ffcb33');c.restore();
      if(frame>.38)spark(x+half*.62,cy-.26*k,frame*k*.119);
    }
    Art.blit(c,Bridge.gem(),x-half,cy-k*.604,2*half,k*1.208);
  }
  function obstacle(lane,z,type){
    const u=Run.lanes[lane],[x,y,k]=proj(u,z);
    if(x+1.4*k<0||x-1.4*k>w)return;
    if(z>=0&&z<warningRange){
      // 两条阻挡边线和柔光与实际占道对齐，不会盖住相邻车道的碎片。
      c.save();c.globalAlpha=Math.min(1,(warningRange-z)/6);
      strip(u-1.14,u+1.14,z-1.25,z+.84,grad(y-.3*k,.97*k,'#ff633000','#fc183566','#f72d1000'));
      for(let d of [-1,1]){
        strip(u+1.04*d,u+1.14*d,z-1.27,z+.68,'#fb4635');
        strip(u+.52*d,u+1.14*d,z-1.29,z-1.09,'#ff4928');
        strip(u+.64*d,u+1.07*d,z-1.23,z-1.15,'#ffe9a1');
      }
      flush();c.restore();
    }
    if(z<0){
      c.save();c.globalAlpha=Math.max(0,Math.min(1,(z-near)/(-near*.74)));
    }
    if(!low&&z>0&&z<22){
      // 湿润甲板上的倒影只延伸一小段，避免让倒影看起来也会碰撞。
      c.save();c.translate(x,y);c.scale(1,-.28);c.globalAlpha=.16*(1-z/22);
      ObstacleArt.draw(c,type,0,0,k,obstacleTime+lane*.36,true,camera.x-u);c.restore();
    }
    ObstacleArt.draw(c,type,x,y,k,obstacleTime+lane*.36,low,camera.x-u);
    if(z<0)c.restore();
  }
  function gate(g){
    const [x,y,k]=proj(0,g.z-v+4.8),fin=g.finish;
    if(y>h+k)return;
    oval('#071a4b52',x,y,k*4.6,k*.14);
    const ky=Math.min(k,(y-h*.19)/6.04);
    Art.blit(c,Bridge.arch(orange,glow,!!fin),x-4.7*k,y-6.04*ky,k*9.4,ky*6.08);
    if(!low){c.save();c.globalAlpha=.45;Art.halo(c,x,y-4.86*ky,k*1.32,ky*.67,'#ffd45d');c.restore()}
  }
  // 足底是缩放原点。雪兔的耳朵较长，影子按距镜头的深度与本体同步缩放。
  const baseSize=menu?0:viewport(w,h,o.preview).size*.62,size=baseSize*(variant===1?.9:1);
  const list=[];
  if(s?.routeQuiz){c.restore();return}
  if(!menu){
    for(let i=s.gate;i<level.gates.length&&level.gates[i].z-v<85;i++)list.push(level.gates[i]);
    if(level.finishZ-v<85)list.push({finish:true,z:level.finishZ});
    // 已躲过的这一排继续掠过镜头。撞击时只保留同一排中未撞到的另一件障碍。
    const passed=level.obstacles[s.ob-1];
    if(passed&&passed.z-v>near){
      if(s.contact?.row!==passed)list.push(passed);
      else if(passed.lanes.length>1)list.push({...passed,lanes:passed.lanes.filter(l=>l!==s.contact.lane)});
    }
    for(let i=s.ob;i<level.obstacles.length&&level.obstacles[i].z-v<68;i++)list.push(level.obstacles[i]);
    for(let i=Math.max(s.coin-3,0);i<level.chips.length&&level.chips[i].z-v<56;i++)if(!s.taken.has(i)&&level.chips[i].z-v>near)list.push({...level.chips[i],chip:i});
    if(ghost&&ghost.z-v>near&&ghost.z-v<68)list.push({...ghost,shadow:true});
  }else{
    for(let i=0;i<10;i++)list.push({chip:i,lane:2,z:v+((i*3.8-v+3800)%38)-1.4});
  }
  list.sort((a,b)=>b.z-a.z);
  for(const item of list){const z=item.z-v;
    if(item.type)for(const l of item.lanes)obstacle(l,z,item.type);
    else if(item.chip!=null){const [x,y,k]=proj(Run.lanes[item.lane],z);crystal(x,y,k,item.chip)}
    else if(item.shadow){let [x,y,k]=proj(item.x,z);if(z>-.35||Math.abs(item.x-s.playerX)>.9){
      const id=Pilots[item.variant]?item.variant:variant,sz=baseSize*(id===1?.9:1)*k/ratio;oval('#89ffff5e',x,y,45*sz,8*sz);
      drawPilot(c,x,y,sz,s.step+.8,0,0,0,id,.32,{ghost:true,low:true});
      if(z>1.5||Math.abs(item.x-s.playerX)>1){
        c.save();c.font='bold '+Math.max(11,12*sz)+'px Microsoft YaHei,sans-serif';c.textAlign='center';c.fillStyle='#dbffff';c.strokeStyle='#093858';c.lineWidth=3;
        const label='影子',hy=y-sz*(id===1?213:id>=4?203:181);c.strokeText(label,x,hy);c.fillText(label,x,hy);c.restore();
      }
    }}
    else gate(item);
  }
  if(!menu&&idle)box('#05214c26',0,0,w,h);
  if(!menu&&!idle){
    const [px,py,k]=proj(s.playerX,0);
    // 速度线从消失点向画面边缘拉开，留出中央的避障视野。
    if(Art.canShake(low)){
      c.save();c.globalAlpha=.31+.69*rush;
      for(let i=0;i<(rush<.02?16:quick?46:32);i++){
        const r=(hash(i)+s.z*.098)%1,dx=(i%2?1:-1)*w*(.38+.37*hash(i+45)),dy=(hash(i+98)-.28)*h*.94;
        const u=.52+r*.8+.18*(1-rush),v=u+(.08+.17*hash(i+87))*(.5+.5*rush)+s.pulse*.12;
        const X=center+dx*u,Y=horizon+dy*u,L=1.2+r*2.5;
        poly(quick&&i%3===0?'#fff3aeb0':'#e2ffffa5',X,Y,center+dx*v-L,horizon+dy*v-L,center+dx*v+L,horizon+dy*v+L);
      }
      c.restore();
    }
    if(!low){
      const col=quick?'#ffb318':['#04f4ff','#ff67fa','#ff9634','#44ffbd','#529aff','#ff652e'][variant];
      Art.halo(c,px,py,71*size,18*size,col);
      for(const d of [-1,1]){
        const x=px+d*19*size,y=py-4*size,len=size*(77+132*rush),end=x+d*size*(21+rush*18)-s.lean*size*47;
        const streak=grad(y,len,'#ffffffca',col+'95',col+'00');
        poly(streak,x-4*size,y,x+4*size,y,end+11*size,y+len,end-11*size,y+len);
        if(boost)for(let j=0;j<3;j++){
          const n=(t*1.8+j*.33)%1,r=n*size;
          spark(x+r*d*85,y+r*109,(1-n)*8*size);
        }
      }
    }
    if(Art.canShake(low)){
      // 保护期撞到下一排时，仍能看到物件散开，不再次触发角色受击或罚时。
      if(s.contact&&s.actionTime-s.contact.at<.28){
        const [x,y,k]=proj(Run.lanes[s.contact.lane],0);
        ObstacleArt.shatter(c,s.contact.row.type,x,y,k,(s.actionTime-s.contact.at)/.28);
      }
      if(s.graze>0){
        const life=s.graze/.23;
        c.save();c.globalAlpha=life;
        for(let i=0;i<4;i++){
          const x=px+s.grazeSide*size*(58+14*i+39*(1-life)),y=py-size*(39+28*i);
          line(i%2?'#66faff':'#fff9bd',size*3*life,x,y,x+s.grazeSide*size*29,y+size*(60+14*i));
        }
        c.restore();
      }
    }
    if(s.shield||s.magnet||s.ice>0){
      const tint=s.magnet?'#ffdf38':s.shield?'#dbacff':'#8ffbff';
      c.save();c.translate(px,py-78*size);c.scale(size,size);
      if(s.magnet){
        for(let n=0;n<3;n++){const r=1-(low?.2*n:(n/3+t*.9)%1);c.globalAlpha=1-r*.72;c.strokeStyle=tint;c.lineWidth=3;c.beginPath();c.ellipse(0,68,88+220*r,13+22*r,0,0,Math.PI*2);c.stroke()}
      }else{
        oval(tint+'28',0,0,86,108);c.lineWidth=4;c.strokeStyle=tint;c.stroke();
        for(let n=0;n<6;n++){const a=n*Math.PI/3+(low?0:t);spark(Math.cos(a)*86,Math.sin(a)*108,7)}
      }
      c.restore();
    }
    c.save();Art.recoil(c,px,py-size*61,size*83,hit,side,low);
    drawPilot(c,px,py,size,s.step,s.lean,rush,hit,variant,s.invulnerable>0?.8+.2*Math.cos(26*t):1,{quick,pulse:s.pulse,low,pickup:s.pickup});
    c.restore();
    const imminent=level.obstacles[s.ob];
    if(imminent&&imminent.lanes.includes(s.laneTarget)&&imminent.z-v<Run.travel(s,1.04)&&!s.invulnerable){
      const [cx,ground,r]=proj(Run.lanes[s.laneTarget],imminent.z-v);
      const cy=Math.min(ground-r*2.26,py-size*(variant===1?229:200))-12;
      local(cx,cy,Math.min(1.18,Math.max(.65,k*.009)));
      const u=low?1:1+.075*Math.sin(19*t);c.scale(u,u);
      poly('#fff1bf',0,-24,25,18,-25,18);poly('#ef3320',0,-19,21,16,-21,16);line('white',4,0,-6,0,4);oval('white',0,10,2.3);c.restore();
    }
    if(hit){
      c.save();c.globalAlpha=hit*hit;box('#ff411a32',0,0,w,h);c.restore();
      Art.impact(c,px,py-size*83,83*size,hit,'run',low);
    }
  }
  c.restore();
}
window.Scenery={render,fit,pics,viewport,backdrop};
})();

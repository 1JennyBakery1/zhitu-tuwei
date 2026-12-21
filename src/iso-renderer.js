/* 逐帧绘制。海景、轨道和物件用同一地平线，所有投影在 Canvas 2D 上完成。 */
(function(){
'use strict';
const themes=[['#114782','#1463a3','#287fb5','#b7edff','#00fff7','#ff6126','#fff2aa'],['#382056','#76406b','#945374','#ffc9b1','#ffd876','#f74c27','#ffdf66'],['#111847','#182967','#274987','#73b5fa','#40fffb','#ac63ff','#ffef72']];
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
const details=new Map();
function detail(key,w,h,paint){
  let img=details.get(key);
  if(!img){img=document.createElement('canvas');img.width=w;img.height=h;paint(img.getContext('2d'));details.set(key,img)}
  return img;
}
function render(canvas,o){
  if(!canvas._size)return;
  const [w,h]=canvas._size,c=canvas.getContext('2d'),{theme=0,t=0,state:s,ghost,low,variant=0}=o;
  const menu=!s,portrait=w/h<.85,level=s?.level,pal=themes[theme],v=menu?t*1.4:s.z;
  const [edge,road,bright,metal,lamp,flag,gold]=pal;
  const section=s?.section||0;
  const glow=section===2?'#ffdf64':section===1?'#d1a6ff':lamp;
  const orange=section===2?'#de3859':section===1?'#7045c4':flag;
  const boost=s?.boost>0&&s.phase==='running', idle=s?.phase!=='running';
  const rush=idle?0:s.rush,quick=!idle&&s.quick>0;
  const center=menu?w*(portrait?.52:.66):w*.5;
  const horizon=h*(menu?(portrait?.39:.444):.335),focal=Math.min(w*.88,h*1.12)*(1-rush*(low?0:.09));
  const ratio=menu?Math.min(w*.17,h*.155):Math.min(w*.105,h*.142);
  const camera={x:menu?0:s.playerX*.17,z:-focal/ratio,height:(h*(menu?.885:portrait?.774:.79)-horizon)/ratio};
  const proj=(x,z,y=0)=>{const k=focal/(z-camera.z);return [center+(x-camera.x)*k,horizon+(camera.height-y)*k,k]};
  function poly(f,...xy){c.beginPath();for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.closePath();c.fillStyle=f;c.fill()}
  function line(f,d,x,y,X,Y){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=f;c.lineWidth=d;c.stroke()}
  function oval(f,x,y,a,b=a){c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=f;c.fill()}
  function box(f,x,y,a,b){c.fillStyle=f;c.fillRect(x,y,a,b)}
  function grad(y,d,...a){let g=c.createLinearGradient(0,y,0,y+d);a.forEach((col,i)=>g.addColorStop(i/(a.length-1),col));return g}
  function local(x,y,k,d=1){c.save();c.translate(x,y);c.scale(k*d,k)}
  function spark(x,y,r){poly('#fffded',x-r,y,x-r*.16,y-r*.14,x,y-r*1.32,x+r*.16,y-r*.14,x+r,y,x+r*.16,y+r*.14,x,y+r*1.32,x-r*.16,y+r*.14)}
  // 路面上同色的短线批量提交，减少图形调用和临时坐标数组。
  const bands=new Map();
  function strip(x1,x2,z1,z2,color,y1=0,y2=y1){
    const a=focal/(z1-camera.z),b=focal/(z2-camera.z),left=x1-camera.x,right=x2-camera.x;
    const top=camera.height-y1,bottom=camera.height-y2;
    let path=bands.get(color);if(!path){path=new Path2D();bands.set(color,path)}
    path.moveTo(center+left*a,horizon+top*a);path.lineTo(center+right*a,horizon+top*a);
    path.lineTo(center+right*b,horizon+bottom*b);path.lineTo(center+left*b,horizon+bottom*b);path.closePath();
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
  if(s?.stun>0&&!low){c.translate(Math.sin(t*87)*5*s.stun,Math.sin(t*55)*9*s.stun)}
  const near=camera.z*.62,far=135;
  strip(-4.6,4.6,near,far,grad(horizon,h-horizon,metal,bright,road,edge));
  if(section){
    for(const d of [-1,1]){
      strip(3.48*d,3.59*d,near,far,glow+'ac');
      if(section===2){
        for(let i=-1;i<=13;i++){
          const z=6*i-v%6;
          if(z>near){strip(3.67*d,3.86*d,z,z+2,'#ffc846');strip(3.67*d,3.86*d,z+2,z+4,'#faffff')}
        }
      }
    }
  }
  if(!menu&&level.finishZ-v<65){
    for(let j=0;j<2;j++)for(let i=0;i<18;i++){
      const z=level.finishZ-v+j*.55;
      strip(-3.96+i*.44,-3.96+(i+1)*.44,z,z+.55,(i+j)%2?'#fff':'#102447');
    }
  }
  for(let d of [-1,1]){
    strip(1.335*d,1.365*d,near,far,'#8fcff5aa');strip(3.94*d,4.07*d,near,far,'#fff');strip(4.07*d,4.5*d,near,far,metal);
    strip(4.5*d,4.76*d,near,far,edge,0,.36);strip(4.76*d,4.97*d,near,far,'#f6ffff',.36);
    if(!low)strip(4.15*d,4.4*d,near,far,edge+'7f');
  }
  flush();
  for(let i=low?11:18;i>=-1;i--){let z=i*5-v%5;if(z<near)continue;
    if(i<9){strip(-3.93,3.93,z,z+.038,edge+'ac');strip(-3.93,3.93,z+.04,z+.065,'#ffffff54')}
    for(const d of [-1,1]){
      strip(1.296*d,1.404*d,z,z+2.7,'#eaffffed');strip(4.07*d,4.49*d,z,z+2.5,orange);
      if(i<10)strip(4.55*d,4.66*d,z,z+4,glow,.21,.34);
      if(i<8&&!menu&&!low){
        strip(3.26*d,3.34*d,z+.11,z+1.12,boost?'#bfffffe3':'#d3ffff87');
        strip(3.362*d,3.406*d,z+.62,z+1.57,boost?'#ffffffa6':'#d3ffff5e');
        if(boost)strip(1.44*d,1.465*d,z,z+3.5,quick?'#ffe553bb':'#37faffbb');
      }
      if(i<8&&!low){strip(3.62*d,3.68*d,z+.6,z+3.9,'#ffffff60');strip(2.67*d,2.73*d,z+.2,z+.32,metal+'80')}
    }
  }
  for(let d of [-1,1]){
    strip(4.8*d,4.8*d,near,far,edge,.45,.58);strip(4.8*d,4.8*d,near,far,metal,.58,.64);
  }
  flush();
  // 柱、旗与碎片都使用小尺寸离屏图，透视位置仍逐帧计算。
  function post(ctx){
    ctx.scale(100,100);ctx.translate(.3,ctx.canvas.height/100);
    ctx.fillStyle='#173364';ctx.fill(new Path2D('M-.28 -.26L-.22 -.89L.12 -.92L.38 -.26Z'));
    ctx.fillStyle=metal;ctx.fillRect(-.2,-.86,.28,.54);ctx.fillStyle=orange;ctx.fillRect(-.2,-.72,.3,.24);
  }
  const key=theme+'-'+section;
  const pillar=detail('post'+key,70,100,post),banner=detail('flag'+key,150,390,ctx=>{
    post(ctx);ctx.fillStyle='#153871';ctx.fill(new Path2D('M0 -.82L.25 -3.65L.33 -3.65L.14 -.82Z'));
    ctx.fillStyle=orange;ctx.fill(new Path2D('M.35 -3.65L1.17 -3.44L.92 -1.37L.15 -1.64Z'));
    ctx.fillStyle='#fff';for(let y of [-3.18,-2.6])ctx.fill(new Path2D(`M.3 ${y+.2}L.7 ${y}L1.07 ${y+.35}L1.04 ${y+.57}L.66 ${y+.24}L.28 ${y+.44}Z`));
    ctx.fillStyle=glow;ctx.fillRect(.16,-3.8,.28,.15);
  });
  for(const d of [-1,1]){
    c.save();c.scale(d,1);
    for(let i=low?8:13;i>=0;i--){
      const z=i*7-v%7;if(z<near)continue;
      const [x,y,k]=proj(d*4.86,z);if(x< -k||x>w+k)continue;
      const flag=(i+Math.floor(v/7))%(section===2?2:3)===1;
      if(flag)c.drawImage(banner,x*d-.3*k,y-3.9*k,1.5*k,3.9*k);
      else c.drawImage(pillar,x*d-.3*k,y-k,.7*k,k);
    }
    c.restore();
  }
  const gem=detail(low?'gemLow':'gem',118,118,ctx=>{
    ctx.translate(59,59);ctx.scale(120,120);
    if(!low)for(let r of [.47,.36]){ctx.fillStyle='#ffdb4c40';ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill()}
    for(const [color,path] of [['#a5510a','M0 -.43L.36 -.07L.23 .25L0 .47L-.3 .17L-.34 -.1Z'],['#fff4a6','M0 -.43L.32 -.1L.23 .16L0 .4L-.28 .12L-.32 -.1Z'],['#ffab09','M0 -.35L.265 -.075L0 .32L-.255 -.06Z'],['#fff965','M0 -.35L-.255 -.06L0 .12Z'],['#ffe000','M0 -.35L.265 -.075L0 .12Z'],['#ef6508','M0 .12L.265 -.075L0 .32Z'],['#fff','M-.14 -.34L-.12 -.21L0 -.19L-.12 -.17L-.14 -.05L-.16 -.17L-.25 -.19L-.16 -.21Z']]){
      ctx.fillStyle=color;ctx.fill(new Path2D(path));
    }
  });
  function crystal(x,y,k,i){
    const half=k*(.83+.17*Math.sin(4*t+i))*.492;
    c.drawImage(gem,x-half,y-k*(1.212+.09*Math.sin(3*t+i)),2*half,.984*k);
  }
  function obstacle(lane,z,type){
    const [x,y,k]=proj(Run.lanes[lane],z);
    if(x+1.3*k<0||x-1.3*k>w)return;
    if(z<17){
      // 警示边角贴合地面，悬停的无人机也能看清占了哪条道。
      const scale=focal/(z-.84-camera.z),cx=center+(Run.lanes[lane]-camera.x)*scale,cy=horizon+camera.height*scale;
      c.save();c.globalAlpha=Math.min(1,(17-z)/5);
      for(let d of [-1,1]){
        const a=x+d*k*1.08,b=cx+d*scale*1.08;
        poly('#be102e',a,y,b,cy,b-d*scale*.52,cy,b-d*scale*.43,cy-.072*scale,b-d*scale*.09,cy-.072*scale,a-.09*d*k,y);
        line('#fff5a6',Math.max(1,k*.033),b-d*scale*.4,cy-.04*scale,b-d*scale*.09,cy-.04*scale);
      }
      c.restore();
    }
    if(type==='crate'){
      // 货箱的上盖和侧面随玩家横移改变透视。
      const [X,Y,K]=proj(Run.lanes[lane],z+1.05),side=lane===2?-1:1;
      poly('#9f301e',x+side*k,y,X+side*K,Y,X+side*K,Y-1.74*K,x+side*k,y-1.74*k);
      poly('#ffd88d',x-k,y-1.74*k,X-K,Y-1.74*K,X+K,Y-1.74*K,x+k,y-1.74*k);
    }
    ObstacleArt.draw(c,type,x,y,k,t+lane*.36,low);
  }
  function gate(g){
    const [x,y,k]=proj(0,g.z-v+4.8),fin=g.finish;
    local(x,y,k);if(y>h+k){c.restore();return}
    for(const d of [-1,1]){
      c.save();c.scale(d,1);box(edge,3.86,-4.83,.51,4.83);box('#ecffff',3.9,-4.73,.23,4.67);box(glow,3.79,-4.48,.11,4.42);
      poly(edge,3.86,-3.48,2.84,-4.44,4,-4.48);poly(glow,3.95,-3.72,3.22,-4.42,4,-4.42);c.restore();
    }
    box(edge,-4.37,-5.33,8.74,1.07);box(glow,-4.34,-4.34,8.68,.085);box('#fff9d4',-4.35,-5.32,8.7,.065);
    for(let i=-4;i<4;i++){if(i>=-2&&i<2)continue;for(let j=0;j<2;j++)box((i+j)%2?(fin?'white':glow):edge,i,-5.24+j*.44,.95,.43)}
    if(fin){
      c.scale(.01,.01);c.fillStyle=gold;c.textAlign='center';c.textBaseline='middle';
      c.font='900 58px Microsoft YaHei, sans-serif';c.fillText('终 点',0,-478,395);
    }
    c.restore();
  }
  // 足底是缩放原点。雪兔的耳朵较长，影子按距镜头的深度与本体同步缩放。
  const size=menu?0:viewport(w,h,o.preview).size*.62*(variant===1?.9:1);
  const list=[];
  if(!menu){
    for(let i=s.gate;i<level.gates.length&&level.gates[i].z-v<85;i++)list.push(level.gates[i]);
    if(level.finishZ-v<85)list.push({finish:true,z:level.finishZ});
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
      const sz=size*k/ratio;oval('#89ffff5e',x,y,45*sz,8*sz);
      drawPilot(c,x,y,sz,s.step+.8,0,0,0,variant,.32,{ghost:true,low:true});
      if(z>1.5||Math.abs(item.x-s.playerX)>1){
        c.save();c.font='bold '+Math.max(11,12*sz)+'px Microsoft YaHei,sans-serif';c.textAlign='center';c.fillStyle='#dbffff';c.strokeStyle='#093858';c.lineWidth=3;
        const label='影子',hy=y-sz*(variant===1?213:181);c.strokeText(label,x,hy);c.fillText(label,x,hy);c.restore();
      }
    }}
    else gate(item);
  }
  if(!menu&&idle)box('#05214c26',0,0,w,h);
  if(!menu&&!idle){
    const [px,py,k]=proj(s.playerX,0);
    // 速度线从消失点向画面边缘拉开，留出中央的避障视野。
    if(!low&&rush>.02){
      c.save();c.globalAlpha=rush;
      for(let i=0;i<(quick?46:32);i++){
        const r=(hash(i)+s.z*.098)%1,dx=(i%2?1:-1)*w*(.38+.37*hash(i+45)),dy=(hash(i+98)-.28)*h*.94;
        const u=.52+r*.8,v=u+.08+.17*hash(i+87)+s.pulse*.12;
        const X=center+dx*u,Y=horizon+dy*u,L=1.2+r*2.5;
        poly(quick&&i%3===0?'#fff3aeb0':'#e2ffffa5',X,Y,center+dx*v-L,horizon+dy*v-L,center+dx*v+L,horizon+dy*v+L);
      }
      c.restore();
    }
    drawPilot(c,px,py,size,s.step,s.lean,rush,s.stun/.43,variant,s.invulnerable>0?.8+.2*Math.cos(26*t):1,{quick,pulse:s.pulse,low,pickup:s.pickup});
    const imminent=level.obstacles[s.ob];
    if(imminent&&imminent.lanes.includes(s.laneTarget)&&imminent.z-v<(boost?14:10)*s.pace&&!s.invulnerable){
      const [cx]=proj(Run.lanes[s.laneTarget],0),cy=py-size*(variant===1?224:191);
      local(cx,cy,Math.min(1.18,Math.max(.68,k*.01)));
      const u=low?1:1+.075*Math.sin(19*t);c.scale(u,u);
      poly('#fff1bf',0,-24,25,18,-25,18);poly('#ef3320',0,-19,21,16,-21,16);line('white',4,0,-6,0,4);oval('white',0,10,2.3);c.restore();
    }
    if(s.stun>.18)box('#ff411a24',0,0,w,h);
  }
  c.restore();
}
window.Scenery={render,fit,pics,viewport,backdrop};
})();

/* 离屏绘制小型零件，共用局部坐标系、材质和高光。图集只以固定的造型和配色为键。 */
(function(){
'use strict';
const atlas=new Map(),tau=Math.PI*2;
function layer(key,w,h,paint,res=2){
  if(atlas.has(key))return atlas.get(key);
  const image=document.createElement('canvas');image.width=w*res;image.height=h*res;
  const ctx=image.getContext('2d');ctx.scale(res,res);ctx.translate(w/2,h/2);
  ctx.lineCap=ctx.lineJoin='round';paint(tools(ctx));atlas.set(key,image);return image;
}
function tools(c){
  const ink='#101b3d';
  function finish(p,fill,weight,edge){
    if(weight){c.lineWidth=weight;c.strokeStyle=edge||ink;c.stroke(p)}
    if(fill){c.fillStyle=fill;c.fill(p)}
  }
  function shape(d,fill,w=0,stroke){finish(new Path2D(d),fill,w,stroke)}
  function line(d,col,w){shape(d,null,w,col)}
  function oval(x,y,rx,ry,f,w=0,s){const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,tau);finish(p,f,w,s)}
  function tint(g,cols){cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
  function grad(x,y,X,Y,...cols){return tint(c.createLinearGradient(x,y,X,Y),cols)}
  function orb(x,y,r,...cols){return tint(c.createRadialGradient(x,y,0,x,y,r),cols)}
  function pair(fn){c.save();fn();c.restore();c.save();c.scale(-1,1);fn();c.restore()}
  function lamp(x,y,r,hot='#ff294e'){
    oval(x,y,r,r,orb(x-r*.22,y-r*.42,r*1.4,'#fff', '#fffba5',hot,'#ac1042'),r*.59,ink);
    oval(x,y,r*2.4,r*2.4,orb(x,y,r*2.4,hot+'88',hot+'00'));
    oval(x-r*.17,y-r*.27,r*.55,r*.41,'#fffed9');
  }
  return {c,ink,shape,line,oval,grad,orb,pair,lamp};
}
function halo(c,x,y,w,h,col){
  const glow=layer('glow'+col,128,128,({c,orb})=>{c.fillStyle=orb(0,0,64,col,col+'7c',col+'1f',col+'00');c.fillRect(-64,-64,128,128)},1);
  c.drawImage(glow,x-w,y-h,w*2,h*2);
}
// 硬件加速画布有时只取四个纹素。逐级缩小静态物件，稳定远景的细线和高光。
const reduced=new WeakMap();
function blit(c,image,x,y,w,h,displayWidth=w){
  const target=Math.max(displayWidth,12);
  while(image.width>target*2.4){
    let next=reduced.get(image);
    if(!next){
      next=document.createElement('canvas');next.width=Math.ceil(image.width/2);next.height=Math.ceil(image.height/2);
      next.getContext('2d').drawImage(image,0,0,next.width,next.height);reduced.set(image,next);
    }
    image=next;
  }
  c.drawImage(image,x,y,w,h);
}
// 由碰撞剩余时间驱动，暂停、分屏和不同刷新率下都只影响本人的画布。
const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
function canShake(low){return !low&&!reducedMotion?.matches}
function shake(c,w,h,life,low,side=1,power=1){
  if(!(life>0)||!canShake(low))return;
  const age=1-life,amp=power*life*life,unit=Math.min(w,h)*amp;
  const dx=side*unit*.016*Math.cos(19*age),dy=unit*.011*Math.sin(24*age-.86);
  // 用轻微推近补足偏移产生的空隙。第一下最重，之后迅速回正。
  c.translate(w/2+dx,h/2+dy);c.scale(1+.045*amp,1+.045*amp);c.translate(-w/2,-h/2);
}
// 角色在接触侧压缩，再向另一侧弹开。只变换角色本体，控制坐标和瞄准点不动。
function recoil(c,x,y,r,life,side,low,power=1){
  if(!(life>0)||!canShake(low))return;
  const t=1-life,force=life*life*power;
  const kick=force*Math.sin(10*t+.52),press=force*Math.cos(14*t);
  c.translate(x+side*r*.31*kick,y+r*.14*press);
  c.rotate(side*.23*kick);c.scale(1+.095*press,1-.15*press);c.translate(-x,-y);
}
// 留空中心，让人物、飞行判定点和声呐目标在冲击波中始终可见。
function impact(c,x,y,r,life,style,low){
  if(!(life>0))return;
  const guard=style==='guard',water=guard||style==='dive',air=style==='flight';
  const hot=guard?'#19ecff':water?'#ff4aaf':air?'#ff3647':'#ff641a';
  const core=guard?'#afffff':water?'#ffbee7':'#ffdf5c',age=1-life,travel=1-life*life;
  c.save();c.translate(x,y);c.scale(r,r);c.globalAlpha*=life;
  if(!canShake(low)){
    c.beginPath();c.arc(0,0,1.18,0,tau);c.lineWidth=.052;c.strokeStyle=core;c.stroke();c.restore();return;
  }
  const radius=.86+travel*(water?1.08:1.37);
  c.save();c.scale(1,water?.91:air?.77:.84);
  for(let i=0;i<5;i++){
    const a=i*tau/5+age*.7-.27;
    c.beginPath();c.arc(0,0,radius,a,a+.87);
    c.strokeStyle=hot;c.lineWidth=.128*life;c.stroke();c.strokeStyle='#fffce6';c.lineWidth=.045*life;c.stroke();
    c.beginPath();c.arc(0,0,radius+.12,a+.16,a+.51);c.strokeStyle=core;c.lineWidth=.027;c.stroke();
  }
  c.restore();
  if(life>.46){
    c.save();c.globalAlpha*=(life-.46)*1.8;
    halo(c,0,water?.86:-.69,1.76,.47,hot);halo(c,0,water?.86:-.69,1.52,.081,'#fffdee');c.restore();
  }
  for(let i=0;i<19;i++){
    const a=2.4*i+.53,d=.78+travel*(1.11+.31*(i%5)),u=Math.cos(a)*d;
    const v=Math.sin(a)*d*.88+age*age*(water?-.91:.7);
    c.save();c.translate(u,v);
    if(water&&i%3){
      const size=.04+.021*(i%4);
      c.beginPath();c.arc(0,0,size,0,tau);c.fillStyle='#85eaff4a';c.fill();c.strokeStyle='#a6fcff';c.lineWidth=.017;c.stroke();
      c.beginPath();c.arc(0,0,size*.72,3.72,4.81);c.strokeStyle='white';c.lineWidth=.023;c.stroke();
    }else{
      c.rotate(a);const len=(.29+.11*(i%4))*life;
      if(i%4===0){
        halo(c,0,0,.34,.34,hot);c.rotate(age*3);c.beginPath();
        for(let j=0;j<8;j++){const n=j%2?.049:.2;c.lineTo(n*Math.cos(j*tau/8),n*Math.sin(j*tau/8))}
        c.closePath();c.fillStyle='#ffffeb';c.fill();c.strokeStyle=core;c.lineWidth=.02;c.stroke();
      }else{
        c.beginPath();c.moveTo(-len*.52,0);c.lineTo(len*.37,-.055);c.lineTo(len*.64,0);c.lineTo(len*.28,.056);c.closePath();
        c.fillStyle=i%3?core:'#fff';c.fill();c.strokeStyle=hot;c.lineWidth=.025;c.stroke();
      }
    }
    c.restore();
  }
  c.restore();
}
window.Art={layer,tools,halo,blit,canShake,shake,recoil,impact};
})();

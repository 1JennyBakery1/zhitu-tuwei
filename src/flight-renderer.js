/* 飞行突围 · 透视航道、射击与编队。星环和预警光栅共享航道投影。 */
(function(){
'use strict';
const white='#ffffff',clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),tau=Math.PI*2;
const dragWidth=(w,h)=>Math.min(Scenery.viewport(w,h).half,w*.278);
const themes=[['#24edff','#377cff','#ffca51'],['#ff8deb','#843fff','#ffd25d'],['#5affcf','#078bff','#b98bff']];
function menu(canvas,variant,zone,t,low,partner){
 render(canvas,{showcase:true,partner,zone,t,x:0,tilt:0},variant,low);
}
function render(canvas,g,variant,low,ghost){
 if(!canvas._size)return;
 const [W,H]=canvas._size,c=canvas.getContext('2d'),portrait=W/H<=.8,show=g.showcase,preview=g.preview;
 const {half:trackHalf,unit:U,size:baseSize}=Scenery.viewport(W,H,preview,g.wing);
 const size=preview?baseSize*.84:baseSize;
 const py=H*(preview?.64:.755),topY=H*(show?.32:preview?.16:.26),half=show?(portrait?W*.62:W*.52):trackHalf;
 const cx=W*(show&&!portrait?(W/H<1.16?.754:.725):.5),t=g.t;
 const model=Aircraft.models[variant],[lamp,rail,accent]=themes[g.zone];
 const neon=g.boss?.open?'#ff9065':g.section===2?'#ffdc62':g.section===1?'#93aaff':lamp;
 const pan=g.routeQuiz?0:g.x*(half-dragWidth(W,H));
 c.save();c.lineJoin='round';c.lineCap='round';
 if(!Scenery.backdrop(canvas,c,'orbit',g.zone,-g.x*.9,.20)){
   c.fillStyle='#0a1642';c.fillRect(0,0,W,H);
 }
 function pos(x,z){
   const f=1/(1+z*1.13);
   return [cx+(x*half-pan)*f,topY+(py-topY)*(1-z)*f,f];
 }
function poly(fill,pts,stroke,lw=1){
 c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();
 c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
}
function line(col,x,y,a,b,w=1){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
}
function oval(col,x,y,a,b=a,stroke,lw=1){
 c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fillStyle=col;c.fill();
 if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
}
function grad(y,h,...cols){
 let f=c.createLinearGradient(0,y,0,y+h);cols.forEach((a,i)=>f.addColorStop(i/(cols.length-1),a));return f;
}
function label(txt,x,y,size,fill='white',stroke='#052953',lw=3){
 c.font='1000 '+size+'px Arial, Microsoft YaHei,sans-serif';c.textAlign='center';c.textBaseline='middle';
 if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.strokeText(txt,x,y)}
 c.fillStyle=fill;c.fillText(txt,x,y);
}
function light(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function local(x,y,s,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s)}
function strip(x0,x1,z0,z1,col){
 const a=pos(x0,z0),b=pos(x1,z0),d=pos(x0,z1),e=pos(x1,z1);
 poly(col,[a[0],a[1],b[0],b[1],e[0],e[1],d[0],d[1]]);
}
 function ray(x,z,X,Z,col,width=1){const a=pos(x,z),b=pos(X,Z);line(col,a[0],a[1],b[0],b[1],width)}
 function arc(x,y,r,a,b,col,width=1){c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
 function runway(){
  const far=1.29,near=-.263,speed=t*(show?.089:.545);
  const [vx,vy,scale]=pos(0,far),edge=half*scale;
  if(!show){
    const r=Math.min(W*.33,half*.82),cy=vy+r*.17;
    // 远端驱动环在 HUD 下方露出亮边，明暗渐变收束到舰队的出生位置。
    c.save();c.beginPath();c.rect(0,0,W,cy+r*.065);c.clip();
    c.translate(vx,cy);c.scale(1,.74);
    light(0,0,r*1.42,rail+'92');
    c.save();c.rotate(low?0:t*.045);Art.blit(c,Orbit.relay(neon,rail),-r,-r,2*r,2*r);c.restore();
    arc(0,0,r*.74,Math.PI,2*Math.PI,rail+'9c',10*U);
    arc(0,0,r*.736,Math.PI,2*Math.PI,neon,2.6*U);
    if(!low)for(let i=0;i<24;i++){
      const a=i*tau/24+t*.103;arc(0,0,r*.697,a,a+.185,i%3?neon+'88':white,U*2);
    }
    c.restore();
    for(const side of [-1,1]){
      local(vx+r*.864*side,cy+r*.04,r*.0025);c.scale(side,1);
      poly('#16264d',[-61,-12,27,-12,37,0,12,24,-67,24,-89,6],'#060e27',4);
      poly('#768ed0',[-61,-11,26,-11,32,-4,-48,-4,-79,5]);
      line(neon,-58,9,16,9,6);line('#fff',-45,9,8,9,2);c.restore();
    }
    Art.halo(c,vx,cy,r*1.55,r*.58,rail);Art.halo(c,vx,cy,r*1.3,r*.12,neon);
    Art.halo(c,vx,cy,r*1.66,U*3,'#ffffff');
    if(!low)for(let i=0;i<46;i++){
      const phase=(i*.735+speed*.8)%1,sign=i%2?1:-1,
        dx=(.48+(i*2.368)%1.9)*half*sign,dy=(.17+(i*2.754)%1.08)*H;
      const a=.52+phase*.96,b=a+.007+.1*(i%8)/8;
      if(Math.abs(dx*a)<half*.83)continue;
      line(i%4?neon+'80':white,vx+dx*a,vy+dy*a,vx+dx*b,vy+dy*b,U*(.48+i%4*.38));
    }
  }
  // 碎岩放在航线外侧。按深度错开两边，给星球与战机之间留出一层视差。
  if(!low){
    for(let i=0;i<10;i++){
      const z=(i*.7357+1.69-(speed*.56)%1.69)%1.69-.21;
      const d=i%2?1:-1,[x,y,f]=pos(d*(1.47+(i*1.163%1.82)),z);
      const r=f*U*(12+((i*17)%31)),angle=.14*Math.sin(t*.52+i)+i*.73;
      if(x<-r||x>W+r)continue;
      c.save();c.translate(x,y);c.rotate(angle);c.scale(d,1);c.globalAlpha=Math.min(.8,(1.48-z)*.93);
      Art.blit(c,Orbit.rock(g.zone,i%3),-r,-r,r*2,r*2);c.restore();
    }
    for(let i=0;i<54;i++){
      const z=(i*.717+1.74-(speed*1.56)%1.74)%1.74-.25,a=(.1+(i*12.27%3.7))*(i%2?1:-1);
      ray(a,z,a,z+.011+(i%5)*.008,i%4?neon+'5c':'#ebfaff96',U*(i%3?1:1.64));
    }
  }
  if(show)return;
  // 敞开的星环，没有实体地板，发光指引沿两侧渐隐。
  strip(-1.01,1.01,far,near,grad(vy,H-vy,'#05103112','#04133730','#020c2947','#020d2b06'));
  const fin=Orbit.marker(neon,rail);
  for(const d of [-1,1]){
    if(!low){
      strip(.94*d,1.095*d,near,far,rail+'22');
      strip(.978*d,1.047*d,near,far,neon+'25');
      ray(1.007*d,near,1.007*d,far,neon+'40',13*U);
    }
    strip(.997*d,1.013*d,near,far,neon+'c9');
    ray(1.005*d,near,1.005*d,far,'#ebfeff',Math.max(1,1.52*U));
    ray(1.105*d,near,1.105*d,far,neon+'8a',1.12*U);
    for(let i=16;i>=0;i--){
      const z=near+.1*(i+1)-speed%.1;if(z>far)continue;
      const j=(i+Math.floor(speed/.1))%5,[x,y,f]=pos(1.08*d,z);
      const w=Math.min(U*67,half*.194)*f;
      strip(.952*d,.98*d,z,z+.048,j===0?accent:neon+'bb');
      if(j===0){
        c.save();c.scale(d,1);c.globalAlpha=clamp((far-z)*4.2,0,1);
        Art.blit(c,fin,d*x-w*.37,y-w*1.04,w,w*1.62);
        if(!low)Art.halo(c,d*x-w*.13,y-w*.12,w*.53,w*.59,neon);
        c.restore();
      }else if(!low){
        ray(.866*d,z,.922*d,z,neon+'70',1.5*U*f);
        ray(.88*d,z,.88*d,z+.012,neon+'92',1.25*U*f);
      }
    }
  }
  if(!low){
    c.save();c.globalAlpha=.7;Art.halo(c,vx,vy+edge*.27,edge*1.4,edge*.32,rail);
    Art.halo(c,vx,vy+edge*.27,edge*1.4,edge*.028,neon);c.restore();
  }
 }
 // 赤色光栅与判定共用实际横向边界。倒计时沿航道逼近，归零时亮起一道脉冲。
 function warning(h){
   const l=clamp(h.x-h.r,-1,1),r=clamp(h.x+h.r,-1,1),mid=(l+r)*.5;
   const remain=clamp(h.t/h.life,0,1),sweep=.93*remain,near=-.18,far=.93;
   const col=h.done?'#ffefb5':h.t<.58?'#ff3636':'#ff583b';
   const fill=h.done?'#ff862761':grad(topY,H*.77,'#ff59241d','#ff124c62','#eb053d93','#f61d281c');
   strip(l,r,near,far,fill);
   for(const [a,d] of [[l,1],[r,-1]]){
     strip(a,a+d*.074,near,far,'#ff333542');
     if(!low)ray(a,near,a,far,'#ff122949',11*U);
     ray(a,near,a,far,col,3.7*U);ray(a,near,a,far,'#fff1c5',1.2*U);
     for(let j=0;j<12;j++){
       const z=near+(j+1)*.091-(low?0:t*.42%.091);
       const [x,y]=pos(a,z),[X,Y]=pos(a+d*.061,z-.026);
       const [u,v]=pos(a,z+.033),[A,B]=pos(a+d*.061,z+.007);
       poly(h.done?white:'#ffb491b3',[x,y,X,Y,A,B,u,v]);
     }
   }
   const [X,Y,F]=pos(mid,sweep);
   if(h.done){
     c.save();c.globalAlpha=clamp(1+h.t/.24,0,1);
     const n=low?3:7;
     for(let j=0;j<n;j++){
       const x=l+(r-l)*(j+.5)/n;
       ray(x,near,x,far,'#fff18866',15*U);ray(x,near,x,far,'#fff8e2',3*U);
     }
     Art.halo(c,X,Y,half*F*(r-l),H*.13,'#ffd056');c.restore();return;
   }
   if(!low){
     const mark=(r-l)*.21;
     for(let j=0;j<4;j++){
       const z=.04+.19*j-(t*.43)%.19,a=pos(mid-mark,z),b=pos(mid,z-.044),d=pos(mid+mark,z);
       const col=h.t<.58?'#ffec9066':'#ff7e612e';
       poly(col,[a[0],a[1],b[0],b[1],d[0],d[1],d[0],d[1]+6*U,b[0],b[1]+6*U,a[0],a[1]+6*U]);
     }
   }
   strip(l,r,sweep,far,'#ff3f3728');
   ray(l,sweep,r,sweep,'#ff763f82',10*U*F);ray(l,sweep,r,sweep,'#ffefe4',2.1*U*F);
   if(!low){Art.halo(c,X,Y,half*F*(r-l)*.64,10*U,'#ff512a')}
 }
 function countdown(h){
   const center=(clamp(h.x-h.r,-1,1)+clamp(h.x+h.r,-1,1))/2;
   const [x,y]=pos(center,.192),r=Math.min(Math.max(.72,U),W/324);
   const warn=h.t<.58?'#ed2334':'#99203c';
   local(clamp(x,49*r,W-49*r),y,r);
   poly(warn,[-45,-9,-37,-18,37,-18,45,-9,45,9,37,18,-37,18,-45,9],'#ffc28d',2);
   poly('#fff2aa',[-26,-11,-14,10,-38,10]);line('#991630',-26,-3,-26,2,2.8);oval('#991630',-26,6,1.6);
   label((Math.ceil(h.t*10)/10).toFixed(1)+'s',12,1,21,white,null);c.restore();
 }
 function showcase(){
   const k=portrait?Math.min(W*.0063,H*(H<715?.00184:.00214)):Math.min(W*(W/H<1.16?.00362:.00442),H*.00643);
   const x=cx,y=H*(portrait?.343:.458)+(low?0:k*Math.sin(t*2));
   const radius=62*k;
   light(x,y,radius*1.34,'#051443d9');light(x,y,radius*1.03,model.aura+'91');
   const turn=low?0:t*.1;
   for(let i=0;i<4;i++){
     const a=tau*i/4+turn;
     arc(x,y,radius,a,a+1.29,'#0718318a',2.7*k);arc(x,y,radius,a,a+1.29,neon+'e7',.74*k);
     arc(x,y,radius*.93,a+.25-turn*2,a+1-turn*2,'#f5ffffe0',.4*k);
     for(let j=0;j<6;j++)arc(x,y,radius*1.05,a+j*.042,a+j*.042+.018,j===0?accent:'#d4fbffbd',j===0?1.7*k:.93*k);
   }
   if(g.partner!=null){
     for(const [side,id] of [[-1,variant],[1,g.partner]]){
       const a=x+side*31*k,b=y+side*11*k;
       c.save();c.translate(a,b);c.rotate(-.34);
       Aircraft.draw(c,id,0,0,k*.39,.18,false,low?0:t,low);c.restore();
       label(side<0?'P1':'P2',a-16*k,b+30*k,Math.max(12,5*k),side<0?'#87ffff':'#ffde64','#041d49',Math.max(3,1.7*k));
     }
   }else{
     c.save();c.translate(x,y);c.rotate(-.39);Aircraft.draw(c,variant,0,0,k*.735,.19,false,low?0:t,low);c.restore();
   }
 }
function drone(e,g){
  const [x,y,f]=pos(e.x,e.z),boss=e.kind==='boss';
  const w=boss?Math.min(half*1.55,670*U)*f:Math.min(half*.282,125*U)*(e.kind==='tank'?1.52:1)*Math.pow(f,.69);
  const fading=!boss&&(e.z>1.02||e.z<-.085);
  if(fading){c.save();c.globalAlpha=clamp(Math.min((1.15-e.z)/.13,(e.z+.14)/.055),0,1)}
  // 弹着时机体后坐，母舰只做很小的震颤，以免弱点位置跳动。
  const recoil=e.flash>0&&Art.canShake(low)?(e.flash/.075)**2*w*(boss?.009:.09):0;
  FoeArt.draw(c,e,g,x,y-recoil,w,low);
  if(e.frost||e.armor){
    const col=e.frost?'#a6fbff':'#ffe566';
    oval(col+'22',x,y,w*.54,w*.34,col,2*U);
    if(e.armor)label('+',x,y-w*.38,19*U,col);
  }
  if(boss&&e.z<.88){
    const mult=Flight.lock(g),on=mult>1,col=on?'#fffc68':'#e9faff',r=w*(on?.124:.155);
    for(let k=0;k<4;k++)arc(x,y,r,k*tau/4+.27,k*tau/4+1.25,col,(on?3.6:2)*U);
    if(on)label('×'+mult,x,y+r+14*U,21*Math.max(U,.72),col);
  }
  if(fading)c.restore();
}
 function missile(q){
   const [x,y,f]=pos(q.x,q.z),[a,b]=pos(q.x-q.dx*.034,q.z-.034);
   const col=q.flare?'#ff5826':q.wing?model.jet:model.aura,core=q.flare?'#fff86d':q.wing?'#dbffff':model.core;
   const r=Math.max(.72,U*f)*(q.wing?2.7:q.hot?7.4:6.1),turn=Math.atan2(x-a,b-y);
   if(!low){
     let X=x,Y=y;
     for(const p of q.tail){
       const k=1-clamp((q.z-p.z)/(q.wing?.16:.24),0,1);if(!k)break;
       const [A,B]=pos(p.x,p.z);
       line(col+'40',X,Y,A,B,r*k*4.8);line(col+'b7',X,Y,A,B,r*k*2.1);line(core,X,Y,A,B,r*k*.94);
       X=A;Y=B;
     }
     if(!q.wing){
       // 主炮的第二道光迹顺着已走过的弹道弯曲，不会指向错误的目标。
       let lastX=x,lastY=y,mirror=x,j=0;
       for(const p of q.tail){
         const k=1-clamp((q.z-p.z)/.18,0,1);if(k<=0)break;
         const [tx,ty]=pos(p.x,p.z);j++;
         const bend=r*(variant===0?(j%2?1.18:-1.18)*k:
           variant===1?Math.sin(j*.81+t*13)*2:
           variant===2?Math.cos(j*1.2+t*20)*1.72:
           variant===4?1.66*k:variant===5?Math.sin(j*.74+t*10)*2.36*k:
           (j%2?-1:1)*(1.7+.49*Math.cos(t*31+j)));
         line(col+'62',lastX,lastY,tx+bend,ty,r*1.52*k);
         line(core,lastX,lastY,tx+bend,ty,r*.39*k);
         if(variant===4||variant===5){
           line(core,mirror,lastY,tx-bend,ty,r*.42*k);
           mirror=tx-bend;
         }
         if(variant===1&&j%2){
           const u=r*.69*k,px=tx+bend;
           poly(white,[px-u,ty,px,ty-2*u,px+u,ty,px,ty+2*u]);
         }
         lastX=tx+bend;lastY=ty;
       }
       Art.halo(c,x,y,5*r,r*.78,core);
     }
     light(x,y,r*(q.hot?7.5:5.2),col+'ec');
   }
   local(x,y,r,turn);
   if(q.wing){
     poly(col,[0,-1,-.9,.6,0,6,.9,.6]);line(white,0,-.4,0,2.3,.79);
   }else if(variant===0){
     // 白热弹头和分叉的彗尾。
     poly(grad(-2,8,'#fff6b8','#ffbb19','#fd4624','#ff4d1000'),[0,-2,-1.35,.2,-.5,3,-.25,7,.34,4,1.4,.1]);
     oval('#fffac1',0,0,.91,1.43);oval(white,0,-.35,.55,.84);
     for(const d of [-1,1])line('#ffba49',d*1.28,1.84,d*1.66,3.44,.33);
   }else if(variant===1){
     poly('#9b47ff',[0,-2.6,-1.5,.28,0,3.75,1.5,.28],core,.23);
     poly(white,[0,-2.45,-.71,.29,0,2.5,.71,.29]);line('#fdebff',-1.93,0,1.93,0,.33);
     if(!low){c.rotate(t*8);oval('transparent',0,0,2.1,.78,'#ffc8ff',.29)}
   }else if(variant===2){
     oval('#0a62ea',0,0,1.54,1.54,core,.37);oval(core,0,0,1.11);oval(white,-.25,-.21,.82);
     c.rotate(-.49);oval('transparent',0,0,2.05,.9,'#dcffff',.24);arc(0,0,2.12,t*13,t*13+2,'#ffdd58',.37);
   }else if(variant===4){
     poly('#3771ff',[0,-3.35,-1.35,.6,0,2.8,1.35,.6],core,.24);
     poly(white,[0,-3.25,-.67,.6,0,2.7,.49,.5]);
     for(const d of [-1,1])poly(core,[d*.7,.8,d*2,-.35,d*1.35,2.3]);
   }else if(variant===5){
     for(const d of [-1,1]){
       poly('#ff3548',[0,-1.2,d*2.45,1,d*1.24,.78,d*1.73,2.69,0,1.8],core,.22);
       line(core,d*.55,.09,d*1.6,1.8,.35);
     }
     oval(core,0,0,.95,2.34);oval(white,0,.08,.56,1.74);
   }else{
     poly('#42ffba',[0,-2.25,-1.7,1,.1,.3,-.43,2.55,1.6,1],core,.25);
     const d=Math.sin(t*36+q.z*9)*1.46;
     poly(white,[0,-2,-.75,.25,0,.19,d,2,-d*.5,4.84,.75,2.04,.37,.98,.89,.29]);
     line(core,1.7,1,1.1,2.92,.35);
   }
   if(q.hot&&!q.wing){arc(0,0,2.53,.22,2.94,'#fff99c',.35);line('#ffeb7e',-.48,2,-.48,4.4,.31)}
   c.restore();
 }
 function impact(e){
   const [a,b,f]=pos(e.x,e.z),life=e.age/.16,r=U*f*(e.wing?15:e.weak?39:27);
   c.save();c.globalAlpha=1-life;
   if(!low){
     light(a,b,r*1.5,model.aura+'cb');
     if(!e.wing){
       const ring=r*(.48+1.18*life);
       oval('transparent',a,b,ring,ring*.67,e.weak?'#ffe26d':model.core,2*U*(1-life));
     }
   }
   local(a,b,r*(.4+life),e.x*41);
   poly(white,[0,-1,.13,-.11,.75,0,.13,.11,0,1,-.13,.11,-.75,0,-.13,-.11]);
   if(!low)for(let j=0;j<5;j++){c.rotate(tau/5);line(model.core,.48,0,1.26,0,.09)}
   c.restore();c.restore();
 }
 function explosion(e){
   const [a,b,f]=pos(e.x,e.z),life=e.age/(e.big?1.2:.42),r=(e.big?220:55)*U*f;
   c.save();c.globalAlpha=1-life;
   if(!low){
     c.save();c.globalCompositeOperation='lighter';
     Art.halo(c,a,b,r*1.26,r*1.17,'#ff712a');
     Art.halo(c,a,b,r*(2-life),r*.18,'#ffce66');
     c.restore();
     const n=e.big?32:9;
     for(let j=0;j<n;j++){
       const q=j*2.4+e.x*16,L=(.55+.66*(j%5)/4)*r*Math.sqrt(life),dx=L*Math.sin(q),dy=L*Math.cos(q);
       line(j%3?'#ffdf65':'#fffefa',a+dx,b+dy,a+dx*.72,b+dy*.72,r*.046*(1-life));
     }
   }
   const shock=r*(.12+.91*Math.sqrt(life));
   oval('#ff8d301f',a,b,shock,shock*.83,'#ffeb86',Math.max(1,4*U*(1-life)));
   if(!low){
     const star=r*(1-life)*.85;
     local(a,b,star,e.x+life*.68);
     poly('#fff7ce',[0,-1,.16,-.19,.86,-.47,.37,.04,1,.19,.22,.2,0,1,-.15,.25,-.62,.69,-.29,.06,-1,-.22,-.14,-.16]);
     c.restore();
   }
   for(let i=0;i<(low?4:e.big?32:11);i++){
    const angle=i*2.4,d=(.2+.69*(i%5)/4)*r*Math.sqrt(life);
    oval(['#ff8028','#fffec9','#ffbd26'][i%3],a+d*Math.cos(angle),b+d*Math.sin(angle),r*(.074+.045*(i%4))*(1-life));
   }
   c.restore();
 }
 // 影子只投影在航道上。略微前移以免和主机重合，黄点、红区和炮弹始终在它前面。
 function drawGhost(){
   const [gx,y]=pos(ghost.x,.18),r=size*36,x=clamp(gx,r+4,W-r-4);
   const ink='#94ffff',ship=Aircraft.models[ghost.variant]?ghost.variant:0;
   c.save();
   if(!low)light(x,y,r*1.55,'#26f5ff77');
   oval('#34eaff24',x,y,r*1.05,r*.9);
   c.globalAlpha=.5;
   Aircraft.draw(c,ship,x,y,size*.6,ghost.tilt,false,t,true);
   c.globalAlpha=.9;
   for(const side of [-1,1]){
     const a=x+side*r;
     line(ink,a,y,a-side*r*.13,y-r*.27,2*U);
     line(ink,a,y,a-side*r*.13,y+r*.27,2*U);
   }
   label('影子',x,y-r-Math.max(8,9*U),Math.max(11,14*U),ink,'#063058',Math.max(3,4*U));
   c.restore();
 }
 const hit=g.phase==='running'&&!g.exit?g.flash/.32:0;
 if(hit)Art.shake(c,W,H,hit,low,g.hitSide);
 else if(g.exit&&g.defeated)Art.shake(c,W,H,1-(g.outroMs||0)/400,low,1,.57);
 runway();
 if(show){showcase();c.restore();return}
 if(g.routeQuiz){c.restore();return}
 if(ghost)drawGhost();
 for(const h of g.hazards)warning(h);
 for(const q of g.shots)missile(q);
 if(g.boss?.hp>0&&!g.exit)drone(g.boss,g);
 for(const e of g.foes)if(e.z<1.15)drone(e,g);
 for(const [u,v] of Flight.slots.slice(0,g.wing)){
   const [a,b]=pos(g.x+u,v);
   // 僚机视觉中心略靠后，炮口保留在实际发射坐标上。
   Aircraft.draw(c,variant,a,b+size*(preview?14:19),size*(preview?.302:.334),g.tilt,g.over,t+u,low,true);
 }
 const [x,y]=pos(g.x,0);
 // 分离式翼梢与本体同步侧倾，第二阶段在外侧增设金色导流片。
 if(g.evolution){
   const paired=g.evolution===2,bright=paired?'#ffdf68':model.jet;
   local(x,y,size,g.tilt*.17);c.scale(Math.cos(g.tilt*.66),1);c.transform(1,-g.tilt*.28,0,1,0,0);
   for(const side of [-1,1]){
     c.save();c.scale(side,1);c.translate(2*Math.sin(t*3),0);
     if(!low)light(78,9,34,model.aura+'83');
     poly('#122345',[53,11,66,-1,80,-18,78,8,91,30,69,24,56,20],'#061530',2);
     poly(grad(-14,38,white,model.jet,model.paint),[58,11,78,-13,73,8,84,25,69,20],white,1);
     poly('#1b3373',[67,12,74,6,79,20]);
     line(bright,70,13,78,21,2);
     if(paired){
       poly(grad(-27,62,'#fffad2','#ffe383','#ff9525','#8d3e15'),[86,-27,90,-9,86,6,96,34,85,27,79,10,83,-2],'#072142',1.8);
       line(white,86,-22,85,-2,1.35);line('#fff2a3',84,10,92,28,1.8);
       if(!low)poly(grad(25,41,bright,bright+'00'),[88,26,94,31,102,66]);
     }
     c.restore();
   }
   c.restore();
 }
 if(g.shield){oval('#c189ff27',x,y,size*90,size*69,'#efbdff',3*U)}
 if(g.freeze>0)for(let k=0;k<9;k++){const [i,j]=pos(k*.22-.88,.48);line('#bcffff9a',i,j-9*U,i,j+9*U,2*U);line(white,i-5*U,j,i+5*U,j,U)}
 if(g.safe>.04){
   const a=size*82,b=size*61;oval('#99eaff27',x,y,a,b,'#a8ffffda',1.55*U);
   if(!low)for(let j=0;j<3;j++){
     c.save();c.translate(x,y);c.scale(1,b/a);arc(0,0,a+3,j*tau/3+t*3,j*tau/3+t*3+.8,model.jet,2.2*U);c.restore();
   }
 }
 const flash=g.muzzle;
 c.save();
 Art.recoil(c,x,y,size*74,hit,g.hitSide,low,.82);
 if(Art.canShake(low))c.translate(0,flash**2*size*(g.twin?3.5:2.5));
 Aircraft.draw(c,variant,x,y,size,g.tilt,g.over,t,low);
 if(!low&&flash>0){
    const yy=y+model.nose*size;
    for(const side of g.twin?[-1,1]:[0]){
     const xx=x+size*(side*10-g.tilt*model.nose*.17);
     light(xx,yy,flash*size*17,model.aura+'d0');
     line(model.core,xx-size*6*flash,yy,xx+size*6*flash,yy,1.6*U);
     oval(white,xx,yy,flash*2.6*size,flash*4*size);
    }
 }
 c.restore();
 if(!preview){
   oval('#ffcd10',x,y,5.2*U,5.2*U,'#421531',2.3*U);oval('#ffff75',x,y,3.3*U,3.3*U);
 }
 for(const a of g.arcs){
   c.save();c.globalAlpha=a.life/.17;
   let [u,v]=pos(a.x,a.z);
   for(let i=1;i<=6;i++){
     const [X,Y]=pos(a.x+(a.X-a.x)*i/6,a.z+(a.Z-a.z)*i/6);
     const yy=Y+(g.trait===3&&i!==6?(i%2?7:-7)*U:0);
     line(model.aura,u,v,X,yy,6*U);line(white,u,v,X,yy,2*U);u=X;v=yy;
   }
   c.restore();
 }
 for(const e of g.impacts)impact(e);
 for(const e of g.bursts)explosion(e);
 if(g.pulseFlash>0){
  c.save();c.globalAlpha=g.pulseFlash/.65;
  const r=(.66-g.pulseFlash)*Math.hypot(W,H)*1.62;
  oval(model.aura+'20',x,y,r,r,model.core,9*U);
  oval('transparent',x,y,r*.98,r*.98,white,3*U);
  if(!low){
   for(let i=0;i<20;i++){const a=i*tau/20+t*1.25;arc(x,y,r*.85,a,a+.21,model.jet,5*U)}
   for(let i=0;i<12;i++){const a=i*tau/12-t*.67;arc(x,y,r*.74,a,a+.13,white,2.4*U)}
  }
  c.restore();
 }
 if(hit){
  c.save();c.globalAlpha=hit;
  const p=c.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,Math.max(W,H)*.6);
  p.addColorStop(0,'#ff002200');p.addColorStop(1,'#ff22449f');c.fillStyle=p;c.fillRect(0,0,W,H);c.restore();
  Art.impact(c,x,y,78*size,hit,'flight',low);
 }
 for(const h of g.hazards)if(h.t>0)countdown(h);
 if(!preview&&g.level.plan.stage<=3&&g.hazards.some(h=>!h.done&&Math.abs(g.x-h.x)<=h.r)){
   const safe=[-.77,0,.77].filter(a=>g.hazards.every(h=>h.done||Math.abs(a-h.x)>h.r+.04)).sort((a,b)=>Math.abs(a-g.x)-Math.abs(b-g.x))[0];
   if(safe!=null){const [X,Y]=pos(safe,.1);label(safe>g.x?'→':'←',X,Y,36*Math.max(.8,U),'#a0ffcb')}
 }
 if(g.phase==='question'||g.phase==='feedback'){c.fillStyle='#01194059';c.fillRect(0,0,W,H)}
 c.restore();
}
window.AirView={render,menu,dragWidth};
})();

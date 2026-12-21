/* 飞行突围 · 透视航道、射击与编队。敌机来自工作区《逐日飞队》。 */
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
 const {half:trackHalf,unit:U,size}=Scenery.viewport(W,H,preview,g.wing);
 const py=H*(preview?.64:.755),topY=H*(show?.32:preview?.16:.221),half=show?(portrait?W*.62:W*.52):trackHalf;
 const cx=W*(show&&!portrait?(W/H<1.16?.754:.725):.5),t=g.t;
 const model=Aircraft.models[variant],[lamp,rail,accent]=themes[g.zone];
 const neon=g.boss?.open?'#ff9065':g.section===2?'#ffdc62':g.section===1?'#93aaff':lamp;
 const pan=g.x*(half-dragWidth(W,H));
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
  const far=1.36,near=-.235,speed=t*.39;
  const [vx,vy,scale]=pos(0,far),edge=half*scale;
  // 悬浮的弧形航标。母舰进入时向两侧让出视野。
  if(!show){
   const r=Math.min(edge*1.02,H*.34);
   for(const side of [-1,1]){
    c.save();c.translate(vx,vy+4*U);c.scale(side,.43);
    arc(0,0,r,-1.14,.03,'#101b44',13*U);arc(0,0,r,-1.1,.04,rail,7*U);
    arc(0,0,r,-1,.01,neon,3*U);arc(0,0,r*.92,-.93,-.07,'#defaff',2*U);
    for(let i=0;i<6;i++)arc(0,0,r+10*U,-.1-i*.16,-.04-i*.16,neon,3*U);
    c.restore();
   }
  }
  // 画在星环上方的半透玻璃甲板。网格线与发光接缝按同一深度前进。
  strip(-1.025,1.025,far,near,grad(vy,H-vy,'#07346ba8','#062758c9','#061949e5','#041135de'));
  for(let i=-4;i<=4;i++){
    const x=i*.2;
    ray(x,near,x,far,i===0?neon+'5e':neon+'2d',i===0?1.5*U:U);
  }
  for(let i=0;i<18;i++){
    const z=near+i*.092+.092-speed%.092;
    if(z>far)continue;
    const f=1/(1+1.13*z),k=(i+Math.floor(speed/.092))%4;
    ray(-1,z,1,z,neon+(k===0?'57':'26'),(k===0?1.8:1)*f*U);
    if(k===0){
      for(const d of [-1,1]){
        ray(.76*d,z,.84*d,z,neon+'cd',2.1*f*U);
        ray(.4*d,z,.49*d,z,neon+'77',1.6*f*U);
        for(let j=0;j<2;j++)ray(.064*d,z+j*.026,0,z+.033+j*.026,neon+'65',2.6*f*U);
      }
    }
  }
  for(const d of [-1,1]){
   strip(.81*d,.872*d,near,far,rail+'29');strip(.916*d,1.102*d,near,far,'#081537');
   strip(.886*d,.912*d,near,far,rail+'ed');strip(.963*d,1.05*d,near,far,rail+'9e');
   for(const [a,b,col] of [[.90,.906,neon],[.97,.993,neon],[.98,.99,white],[1.057,1.067,neon],[1.09,1.107,'#396399']])strip(a*d,b*d,near,far,col);
   if(!low)for(const width of [19,9])ray(.985*d,near,.985*d,far,neon+'26',width*U);
   // 斜向装甲板、导光条和有厚度的灯柱从地平线向近处滑动。
   for(let i=15;i>=0;i--){
    const z=near+.115*(i+1)-speed%.115;if(z>far)continue;
    const k=(i+Math.floor(speed/.115))%4,[x,y,f]=pos(1.12*d,z);
    const points=(pairs)=>pairs.flatMap(([u,v])=>pos(u*d,z+v).slice(0,2));
    poly('#2f4a7a',points([[.917,0],[.961,.018],[.961,.094],[.917,.074]]));
    poly(k===0?accent:neon+'d2',points([[.922,.013],[.955,.025],[.955,.071],[.922,.059]]));
    strip(1.014*d,1.047*d,z,z+.063,k===0?accent:'#0a2e62');
    if(k===0){
      local(x,y,f*U);c.scale(d,1);
      poly('#060f2a',[-13,1,-7,-13,8,-44,15,-44,19,-24,10,1,1,9], '#5389bd',1.3);
      poly('#4263a3',[8,-44,15,-44,12,-23,0,-7]);poly(rail,[-11,0,0,-19,8,-21,1,1]);
      line(neon,-6,-8,9,-39,3.1);line(white,0,-20,8,-37,1.2);line(accent,13,-31,16,-26,2.3);
      if(!low)light(10,-39,19,neon+'93');c.restore();
    }else if(!low){ray(.822*d,z,.865*d,z+.013,neon+'86',2*U*f)}
   }
  }
  if(!low){
   for(let i=0;i<46;i++){
     const z=(i*.717+1.6-(speed*1.47)%1.6)%1.6-.19,a=(1.18+(i*12.27%2.8))*(i%2?1:-1);
     ray(a,z,a,z+.035+(i%4)*.015,i%4?neon+'6b':'#f2ffffa1',U*(1+i%2));
   }
   c.save();c.translate(vx,vy);c.scale(1,.09);light(0,0,edge*1.46,neon+'de');c.restore();
  }
  line(neon,vx-edge,vy,vx+edge,vy,2*U);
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
       Aircraft.draw(c,id,0,0,k*(id===1?.49:.56),.18,false,low?0:t,low);c.restore();
       label(side<0?'P1':'P2',a-16*k,b+30*k,Math.max(12,5*k),side<0?'#87ffff':'#ffde64','#041d49',Math.max(3,1.7*k));
     }
   }else{
     c.save();c.translate(x,y);c.rotate(-.47);Aircraft.draw(c,variant,0,0,variant===1?k*.86:k,.19,false,low?0:t,low);c.restore();
   }
 }
function drone(e,g){
 const [x,y,f]=pos(e.x,e.z),elite=e.kind==='tank',dart=e.kind==='dart',boss=e.kind==='boss';
 const w=Math.min(half*.24,78*U)*(elite?1.52:boss?4.26:1);
 local(x,y,w*f/100,Math.cos((e.seed||0)+g.t*2)*.08);
 let rim='#13192f',body=e.flash&&!boss?'#fff':elite?'#ff9729':dart?'#ef42a1':boss?e.open?'#ef5232':['#5747ab','#ea503f','#208498'][g.zone]:'#6256ae';
 let shine=e.flash?'#fff':elite?'#ffef66':dart?'#ff99d1':'#b2b8ef';
 if(boss){
  for(let d of [-1,1]){
   local(d*41,0,1,d*.1);c.scale(d,1);
   if(g.zone===1)c.rotate(.32*Math.sin(g.t*4));
   if(e.open){
     c.translate(4,-3);c.rotate(-.19);
     poly('#ffaf29',[6,0,14,-34,29,-46,27,-32,46,-38,23,4],rim,2);
     line('#fff3aa',15,-16,25,-38,3);
   }
   poly('#292644',[-25,-16,-13,-27,27,-22,43,-8,32,20,9,26,0,-3],rim,2);
   poly(body,[-12,-24,27,-21,41,-9,33,10,6,10,-8,0]);
   poly('#ffbc33',[13,-20,18,-19,11,8,6,9]);
   for(let m=0;m<3;m++){
    line(rim,16+m*6,0,13+m*6,13,5);
    line('#ff415d',16+m*6,1,14+m*6,9,2);
   }
   oval('#302452',-1,-7,12,13,rim,1.5);
   oval('#ff4551',-1,-7,8,9);oval('#ffefb8',-1,-7,4,5);
   c.restore();
  }
 }
 for(let d of [-1,1]){
  c.save();c.scale(d,1);
  let tip=dart?33:elite?6:20;
  poly('#292846',[6,-18,31,-20,52,tip,46,tip+8,25,13,4,16],rim,2);
  poly(body,[8,-18,30,-19,50,tip,29,5,6,9]);
  poly(shine,[11,-18,31,-20,47,tip-4,26,-12]);
  poly('#ff6553',[31,-2,47,tip-2,46,tip+3,32,7]);
  poly(rim,[13,-25,23,-23,25,17,17,24,11,16]);
  poly('#ff3449',[15,-15,21,-14,21,13,17,17,14,13]);
  line('#ffca5f',17,-10,18,9,2.7);c.restore();
 }
 poly(body,[-18,-13,-10,-24,10,-24,18,-13,15,15,0,29,-15,15],rim,2.5);
 poly(shine,[-16,-11,-9,-22,9,-22,15,-11,0,-15]);
 poly('#292340',[-17,-6,0,-1,17,-6,14,12,0,20,-14,12]);
 poly('#ff4259',[-14,0,0,5,14,0,9,9,0,12,-9,9]);
 oval('#ffeda9',0,7,5,3);
 if(boss){
  let lock=Math.abs(g.x-e.x)<(e.open?.29:.23);
  if(e.open){
   oval('#ff6425b3',0,4,16,16,'#fff0aa',1.6);
   arc(0,4,18,2*g.t,2*g.t+4.3,'#fffedf',1.3);
   arc(0,4,21,-2*g.t,3-2*g.t,'#ffca3a',1.2);
  }
  c.translate(0,4);c.rotate(g.t*(e.open?3.2:1.6));
  oval(lock?'#fff68b':'#f04b36',0,0,8,8,'#fff4b1',1.2);
  oval('#fff',0,0,4);
  for(let j=0;j<4;j++){c.rotate(Math.PI/2);line('#fff578',0,10,0,16,1.8)}
 }
 c.restore();
 if(!boss&&(elite||e.hp<e.max)){
  let l=w*f*.68;line(rim,x-l/2,y-w*f*.36,x+l/2,y-w*f*.36,5);line('#ffb329',x-l/2,y-w*f*.36,x+l*(e.hp/e.max-.5),y-w*f*.36,3);
 }
}
 function missile(q){
   const [x,y,f]=pos(q.x,q.z),[a,b]=pos(q.x-q.dx*.034,q.z-.034);
   const col=q.wing?model.jet:model.aura,core=q.wing?'#dbffff':model.core;
   const r=Math.max(.72,U*f)*(q.wing?2.7:q.hot?6.4:5.2),turn=Math.atan2(x-a,b-y);
   if(!low){
     let X=x,Y=y;
     for(const p of q.tail){
       const k=1-clamp((q.z-p.z)/(q.wing?.117:.206),0,1);if(!k)break;
       const [A,B]=pos(p.x,p.z);
       line(col+'40',X,Y,A,B,r*k*3.8);line(col+'b7',X,Y,A,B,r*k*1.65);line(core,X,Y,A,B,r*k*.7);
       X=A;Y=B;
     }
     light(x,y,r*(q.hot?6:4),col+'ec');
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
   const [a,b,f]=pos(e.x,e.z),life=e.age/.16,r=U*f*(e.wing?12:e.weak?32:20);
   c.save();c.globalAlpha=1-life;
   if(!low)light(a,b,r*1.5,model.aura+'cb');
   local(a,b,r*(.4+life),e.x*41);
   poly(white,[0,-1,.13,-.11,.75,0,.13,.11,0,1,-.13,.11,-.75,0,-.13,-.11]);
   if(!low)for(let j=0;j<5;j++){c.rotate(tau/5);line(model.core,.48,0,1.26,0,.09)}
   c.restore();c.restore();
 }
 function explosion(e){
   const [a,b,f]=pos(e.x,e.z),life=e.age/(e.big?1.2:.42),r=(e.big?220:55)*U*f;
   c.save();c.globalAlpha=1-life;
   if(!low){
     light(a,b,r*(1-life*.43),'#ff9c25df');
     const n=e.big?32:9;
     for(let j=0;j<n;j++){
       const q=j*2.4+e.x*16,L=(.55+.66*(j%5)/4)*r*Math.sqrt(life),dx=L*Math.sin(q),dy=L*Math.cos(q);
       line(j%3?'#ffdf65':'#fffefa',a+dx,b+dy,a+dx*.72,b+dy*.72,r*.046*(1-life));
     }
   }
   const shock=r*(.12+.91*Math.sqrt(life));
   oval('#ff8d301f',a,b,shock,shock*.83,'#ffeb86',Math.max(1,4*U*(1-life)));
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
 runway();
 if(show){showcase();c.restore();return}
 if(ghost)drawGhost();
 for(const h of g.hazards){
  const l=clamp(h.x-h.r,-1,1),r=clamp(h.x+h.r,-1,1);
  strip(l,r,-.14,.85,h.done?'#ffbd9aec':grad(topY,H*.7,'#ff38514b','#ff184dbb','#fa0726bd'));
  for(let a of [l,r])strip(a-.006,a+.006,-.14,.85,h.done?'white':'#ff6759');
  strip(l,r,-.14,.85-.99*h.t/h.life,'#ff4b5266');
 }
 for(const q of g.shots)missile(q);
 if(g.boss?.hp>0&&!g.exit)drone(g.boss,g);
 for(const e of g.foes)if(e.z<1.15)drone(e,g);
 for(const [u,v] of Flight.slots.slice(0,g.wing)){
   const [a,b]=pos(g.x+u,v);
   Aircraft.draw(c,variant,a,b,size*(preview?.347:.388),g.tilt,g.over,t+u,low,true);
 }
 const [x,y]=pos(g.x,0);
 if(g.safe>.04){
   const a=size*59,b=size*52;oval('#99eaff27',x,y,a,b,'#a8ffffda',1.55*U);
   if(!low)for(let j=0;j<3;j++){
     c.save();c.translate(x,y);c.scale(1,b/a);arc(0,0,a+3,j*tau/3+t*3,j*tau/3+t*3+.8,model.jet,2.2*U);c.restore();
   }
 }
 Aircraft.draw(c,variant,x,y,size,g.tilt,g.over,t,low);
 if(!preview)oval('#ffec3c',x,y,4.05*U,4.05*U,'#7e1c18',1.55*U);
 if(!low&&g.fire>0){
   const flash=clamp(1-((g.over?.1:.155)-g.fire)/.073,0,1);
   if(flash>0){
    const yy=y+model.nose*size;
    for(const side of g.twin?[-1,1]:[0]){
     const xx=x+size*(side*10-g.tilt*model.nose*.17);
     light(xx,yy,flash*size*17,model.aura+'d0');
     line(model.core,xx-size*6*flash,yy,xx+size*6*flash,yy,1.6*U);
     oval(white,xx,yy,flash*2.6*size,flash*4*size);
    }
   }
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
 if(g.flash>0){
  const p=c.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,Math.max(W,H)*.6);
  p.addColorStop(0,'#ff002200');p.addColorStop(1,'#ff224479');c.fillStyle=p;c.fillRect(0,0,W,H);
 }
 for(const h of g.hazards)if(h.t>0){
   const [a,b]=pos(clamp(h.x,-.64,.64),.14);label('! '+h.t.toFixed(1),a,b,Math.max(15,22*U),white,'#900423',5);
 }
 if(g.phase==='question'||g.phase==='feedback'){c.fillStyle='#01194059';c.fillRect(0,0,W,H)}
 c.restore();
}
window.AirView={render,menu,dragWidth};
})();

/* 海沟使用独立的纵向坐标。相机、金贝和回声环与碰撞共用 Dive 的进度。 */
(function(){
'use strict';
const sea=['assets/reef0.webp','assets/reef1.webp','assets/reef2.webp'];
const models=['assets/sub0.svg','assets/sub1.svg','assets/sub2.svg','assets/sub3.svg','assets/sub4.svg','assets/sub5.svg'];
const art={},themes=['#79ffff','#fc96ee','#75ffbf'];
function load(){
  if(art.whale)return;
  function image(src){const im=new Image();im.src=src;return im}
  art.whale=image('assets/whale.svg');
  sea.forEach((src,i)=>art['reef'+i]=image(src));
  models.forEach((src,i)=>art['sub'+i]=image(src));
}
const T=2*Math.PI,h=1080;
let c,w,low,scale;
function panel(canvas,light){
  load();c=canvas.getContext('2d');scale=canvas.height/h;w=canvas.width/scale;low=light;
  c.save();c.setTransform(scale,0,0,scale,0,0);c.lineJoin=c.lineCap='round';
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality=low?'low':'medium';
}
function sprite(im,x,y,width,height,display){
  if(im.naturalWidth)Art.blit(c,im,x,y,width,height,display*scale);
}
function go(x,y,a=0,s=1,k=s){c.save();c.translate(x,y);c.rotate(a);c.scale(s,k)}
function back(){c.restore()}
function gradient(g,cols){cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
function lg(x,y,X,Y,...cols){return gradient(c.createLinearGradient(x,y,X,Y),cols)}
function rg(x,y,r,...cols){return gradient(c.createRadialGradient(x,y,0,x,y,r),cols)}
function draw(d,f,s,l=1){const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke(p)}}
function oval(x,y,a,b,f,s,l=1,rot=0){c.beginPath();c.ellipse(x,y,a,b,rot,0,T);if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=l;c.strokeStyle=s;c.stroke()}}
function arc(x,y,r,a,b,col,n){c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=n;c.stroke()}
function halo(x,y,rx,ry,col){go(x,y,0,rx,ry);c.fillStyle=rg(0,0,1,col,col.slice(0,7)+'00');c.fillRect(-1,-1,2,2);back()}
function shine(x,y,s=1,col='#fffffb'){go(x,y,0,s);halo(0,0,36,36,'#fffec5af');draw('M-2 -4L0 -22L2 -4L15 0L2 3L0 22L-2 3L-15 0Z',col);back()}
function bubble(x,y,r,a){
 const blip=Art.layer('dive-bubble',44,44,tools=>{const prev=c;c=tools.c;
 oval(0,0,19.4,20,rg(-4,-5,24,'#b5ffff0a','#42eed925','#5aeaff51','#d9ffffce'),'#7dfcffd6',1.6);arc(0,0,16,3.55,4.29,'#f0ffff',3.7);arc(0,0,17,.61,1.57,'#50def2',3.4);oval(6,-13,2,2,'white');c=prev});
 go(x,y);c.globalAlpha*=a;c.drawImage(blip,-r,-r,2*r,2*r);back();
}
function random(i){let a=Math.sin(i*63.4187)*43201.23;return a-Math.floor(a)}
function fish(x,y,s,a,flip,col=0){go(x,y,a,s*flip,s);let f=col?['#6afff7','#128aff','#322dae']:['#ffff79','#ff9e31','#ff402f'];
const g=lg(0,-31,0,30,...f);draw('M-39 -3Q-55 -18 -72 -19Q-63 0 -74 23Q-58 22 -39 6M-23 -12Q-17 -31 14 -32L30 -18M-21 15Q-16 30 7 31L21 14',g,'#451550',2);draw('M-47 0Q-14 -34 21 -22Q40 -17 49 3Q14 41 -47 0Z',g,'#331c58',2);draw('M-27 -12Q-20 -4 -28 11L-20 15Q-9 -2 -18 -17ZM11 -24Q2 -13 9 -6Q16 4 6 21L18 19Q24 4 17 -7Q14 -17 22 -22Z','#f0ffff','#361b44',1.8);draw('M1 -1Q-20 -10 -16 7L-5 13Z','#ffa638','#a43d41',1.3);oval(33,-4,6,6,'#19284c','#fffacc',2.4);oval(34,-6,1.9,1.9,'white');back()}
// 竖屏保留水面光柱和礁石的原始比例。用淡入的近景拼出底部海床，按海域缓存。
function tallReef(img,index){
  return Art.layer('dive-reef-'+index,960,1536,({c})=>{
    c.translate(-480,-768);
    c.drawImage(img,-244,720,1448,816);
    c.globalCompositeOperation='destination-in';
    const fade=c.createLinearGradient(0,720,0,1390);
    fade.addColorStop(0,'transparent');fade.addColorStop(.32,'transparent');fade.addColorStop(1,'white');
    c.fillStyle=fade;c.fillRect(0,0,960,1536);
    c.globalCompositeOperation='destination-over';
    c.drawImage(img,-536,0,2032,1536);
  },1);
}
// 阳光穿过水面形成的光带。波纹和光束独立漂移，竖屏仍能看到完整光柱。
function shafts(z,t){
  const hue=['#74fff1','#c694ff','#74ccff'][z];
  const rays=Art.layer('sea-rays'+z,1200,800,({c,shape:p,grad:g})=>{
    c.filter='blur(6px)';
    for(let i=0;i<29;i++){
      const x=random(i+83)*1650-780,dx=x*.27-258,r=6+random(i*7+3)*69;
      p(`M${x} -400h${r}L${x+dx+r*2} 400H${x+dx}Z`,g(x,-400,x+dx,352,'#fffde736',hue+'15',hue+'00'));
    }
  },1);
  go(w*.5,0);c.globalCompositeOperation='screen';c.globalAlpha=z===0?.6:.49;
  const drift=low?0:Math.sin(t*.26);
  c.drawImage(rays,-w*.57+w*.045*drift,0,w*1.13,h*.96);
  if(!low){
    Art.halo(c,w*.16+w*.05*drift,-31,w*.46,418,hue);
    for(let i=0;i<11;i++){
      const x=w*(random(i+.187)-.5),y=111+54*Math.sin(.71*t+i*2);
      Art.halo(c,x,y,47+Math.sin(t+i)*22,3+Math.cos(t*.6+i)*2,hue);
    }
  }
  back();
}
// 近景荧光珊瑚。管状珊瑚、分枝和叶片在画面边缘错层上浮。
function garden(z,id){
  return Art.layer('reef-garden'+z+id,480,672,({c,shape:p,line:l,grad:g,oval:o,orb})=>{
    const hue=['#42ffe9','#ff7cf8','#5ecbff'][z],fruit=['#ff8068','#aa89ff','#15ffc6'][z];
    c.translate(-158,120);
    const dark=g(-33,-330,14,10,'#10205b','#0a1951','#010b2c');
    for(let j=0;j<15;j++){
      const x=230*random(j+38+id)-45,Y=-83-random(j+18+id)*286;
      c.save();c.translate(x,4);c.rotate(.54*(random(j+33)-.23));
      const path=`M0 0C-27 -103 49 ${Y*.72} 18 ${Y}Q68 ${Y*.9} 15 -4Z`;
      p(path,g(28,Y,0,0,j%3?fruit:hue,'#2e5ea0','#051338'),2,'#021443');
      l(`M8 -17Q40 ${Y*.82} 24 ${Y+18}`,hue+'75',2);c.restore();
    }
    function branch(x,y,angle,len,n){
      c.save();c.translate(x,y);c.rotate(angle);
      const path=`M0 0Q-19 ${-len*.44} 0 ${-len}`;
      l(path,'#0c1453',n*9+6);l(path,g(-15,0,4,-len,'#413290',fruit,fruit),n*8+3);
      l(`M${-n*2} 0Q${-18-n*2} ${-len*.44} ${-n*2} ${-len}`,hue+'79',n*1.5);
      if(n){branch(0,-len,.22,len*.73,n-1);branch(-6,-len*.72,n%2?.94:-.84,len*.6,n-1)}
      else{Art.halo(c,0,-len,24,24,fruit);o(0,-len,4.5,4.5,'#ffefef')}
      c.restore();
    }
    branch(23,-77,.1,120,3);branch(72,-47,.76,96,3);
    p('M-40 -181L72 -141L132 -94L209 -87L262 -25L269 13L201 22L154 54L129 53L76 99L49 99L-12 193H-84Z',dark);
    p('M267 2L204 5L91 27L68 84L151 44L192 47Z','#0d2451');
    p('M211 17L104 36L82 68L126 51L187 41Z','#12306f');
    p('M68 50L43 81L34 129L59 97Z','#12538a');
    l('M85 62L119 49L135 48M220 10L254 7',hue+'ab',4);
    for(let j=0;j<12;j++){
      c.save();c.translate(random(92+j)*207,-14-random(85+j)*42);c.rotate(.77*random(j+1));
      const y=-44-random(j+1+id)*105;
      p(`M-17 0L-28 ${y}H27L15 0Z`,g(-21,0,27,0,'#0b1247','#17458b','#3a9ac0','#12134b'),4,'#091241');
      o(0,y,26,11,orb(0,y-5,29,'#050936','#0c2966',hue),5,hue);
      l(`M-15 ${y+18}Q0 ${y+26} 17 ${y+17}`,hue+'6e',3);
      Art.halo(c,0,y,32,22,hue);o(-6,y,8,3,'#eaffff');c.restore();
    }
    for(let i=0;i<55;i++){
      const x=random(9.2+i)*223,y=-random(4.78+i)*(130-x*.27);
      if(i%5===0)Art.halo(c,x,y,21,21,hue);
      o(x,y,1+random(i)*4,2.8,i%3?hue:'#fff9b7');
    }
  },1);
}
// 海沟里游过的蝠鲼。两翼以胸鳍为轴起伏，尾鞭比翼尖滞后。
function manta(x,y,k,dir,t,z){
  const wave=Math.sin(t*1.53),hue=['#55fff3','#ff85f5','#66aaff'][z];
  go(x,y,.18*dir,k*dir,k);c.globalAlpha*=.69-.39*Math.exp(-(((x/w-.5)*5)**2));
  const wing=Art.layer('manta-wing'+z,342,160,({shape:p,line:l,grad:g,oval:o})=>{
    const contour='M-39 -17Q-3 -43 37 -40Q101 -47 159 -68C112 -33 126 16 11 41Q-62 60 -119 42Q-52 27 -39 -17';
    p(contour,g(38,-62,52,57,hue,'#2378be','#163394','#0a124d'),5,'#0b2865');
    l('M-28 -23Q11 -47 62 -42Q108 -47 156 -67','#afffff',4);
    p('M38 -29L87 -41L47 -21L28 12L12 19ZM72 -25L121 -48L78 -13L51 -7Z',hue);
    for(let j=0;j<15;j++)o(j*7-25,4+20*Math.sin(2.4+j*.25),j%4?1.7:4,j%4?2:4,'#baffff');
  });
  const whip=24*Math.sin(t*1.53-1.19);
  draw(`M-17 3Q-148 40 -243 ${whip}`,null,'#17418c',6);
  draw(`M-26 9Q-146 43 -243 ${whip+2}`,null,hue,2);
  for(const d of [-1,1]){
    go(9,0,d<0?.28:-.86,.8,(d===-1?1.22:1.06)*(1+.34*wave)*d);
    c.transform(1,0,d<0?.11:-.13,1,0,0);Art.blit(c,wing,-132,-80,342,160,342*k*scale);back();
  }
  draw('M-83 14Q-11 -31 45 -33L93 -19Q120 -13 135 -32Q134 -6 96 -4Q125 12 147 4Q139 28 81 22Q32 46 -83 14Z',lg(0,-32,0,39,'#7cffff','#0a81bd','#123276','#cbffff'),'#112862',4);
  draw('M-55 15Q6 12 46 -10L74 -3L31 0L2 16ZM-21 4L17 -17L14 -9Z',hue);
  oval(78,-6,8,8,'#05134b','#93ffff',3);oval(79,-9,3,3,'white');
  draw('M20 26Q76 28 108 6Q77 38 20 26','#acffff');back();
}
function seascape(z,t,depth,home,final){
  shafts(z,t);
  if(!low&&!home&&!final&&w>950){
    const f=(t*.027+.08)%1;
    manta(w*(.015+f),312+24*Math.sin(t*.66),.73,1,t,z);
    manta(w*(-.056+f),239+19*Math.cos(t*.75),.32,1,t-.4,z);
  }
  for(let side of [-1,1]){
    const k=Math.min(w/1820,1.17),x=side===1?0:w;
    go(x,0,0,k*side,1);
    for(let i=0;i<(low?1:3);i++){
      const drift=(depth*6.1+i*714+(side===1?80:230))%2142;
      const y=(low?1112:1776-drift),size=low?1:1+.17*Math.sin(1+i*3+side);
      if(y<0||y>1080+500*k*size)continue;
      go(-82+13*Math.sin(t*.42+i),y,0,size,size*k);
      Art.blit(c,garden(z,i%2),-82,-456,480,672,k*480*scale);back();
    }
    back();
  }
}
// 背景随深度缓慢上移，两侧珊瑚始终留出中间的判定区。
function environment(z,t,depth,theme,home=false,final=false,progress=0){
 const split=w<1200;
 function water(index,p){
   const img=art['reef'+index];
   if(!img?.naturalWidth){c.fillStyle=lg(0,0,0,h,'#00bede','#044478','#020c36');c.fillRect(0,0,w,h);return}
   const dz=home?0:Math.min(1,Math.max(0,p))*.105;
   const drift=low?0:Math.sin(t*.39)*w*.006;
   const portrait=w<855, width=portrait?Math.max(605,w):Math.max(1240,w);
   c.drawImage(portrait?tallReef(img,index):img,(w-width*1.018)*.5+drift,-dz*h,width*1.018,h*(home?1:1.105));
 }
 if(!home&&z>0&&progress<.043&&!low){water(z-1,1);go(0,0);c.globalAlpha=progress/.043;water(z,progress);back()}
 else water(z,progress);
 if(theme){
   const hue=theme===1?'#db42fb':'#01ffc5';
   c.fillStyle=lg(0,0,w,h,hue+'42',hue+'0b',hue+'30');c.fillRect(0,0,w,h);
 }

 if(split){let g=lg(0,0,w,0,'#03124000','#03124044','#03124000');c.fillStyle=g;c.fillRect(0,0,w,h)}
 if(z===1){c.fillStyle=lg(0,0,w,h,'#6b17ab2b','#24138818','#a70df44d');c.fillRect(0,0,w,h)}if(!final&&!home){let grd=lg(0,0,0,h,'#021332a0','#061a5500','#020d344f');c.fillStyle=grd;c.fillRect(0,0,w,h)}
 seascape(z,t,depth,home,final);
 if(!final){let ww=home?w*.145:split?Math.min(w*.27,213):395,wx=home?w*.584:split? w*.805 : w*.802,wy=home?178:split?202:251;go(wx+13*Math.sin(t*.26),wy+6*Math.cos(t*.65),-.11);c.globalAlpha=home?.49:split?.22:.30;sprite(art.whale,-ww*.5,-ww*.242,ww,ww*.484,ww);back()}
 for(let i=0;i<(low?9:split?25:47);i++){let a=random(i+25),b=random(i+13.7),r=2+random(i+1.1)**4*15.6,x=w*(i%2?.03+a*.3:.69+a*.3)+Math.sin(t*1.28+4*b)*13,y=1160-((b*1287+t*(26+r*1.89)+depth*4.72)%1250);bubble(x,y,r,.28+random(i+37.57)*.64)}
 for(let i=0;i<(low?14:72);i++){let f=random(i+62.3),x=random(i+15.04)*w,y=1120-((f*1170+t*(9+22*f)+depth*3.65)%1160);oval(x,y,1.5,1.5,'#a4fffbaa');if(i%16===0)shine(x,y,.23+.17*Math.sin(t+i))}
 if(!final){for(let [x,y,sz,flip,co] of [[.105,427,.69,1,0],[.144,459,.42,1,0],[.077,491,.4,1,0],[.895,725,.79,-1,0],[.923,673,.49,-1,0],[.852,692,.54,-1,1],[.254,832,.44,1,1],[.223,867,.29,1,1]]){let y1=y+8*Math.sin(x*55+t*1.3)-progress*116;if((split&&x<.9)||low&&sz<.65)continue;fish(x*w+19*Math.sin(t*.51)*flip,y1,sz*(split?.68:1),-.12*flip,flip,co)}}
}
function lights(x,y,width,ang,home=false){go(x,y,ang,width/920);c.globalCompositeOperation='screen';for(let [u,v] of [[-360,100],[-55,157]]){
 go(u,v,0);draw('M-26 -21L-754 434L-428 756L22 24Z',lg(0,0,-500,555,'#ffffcf9d','#fffbb345','#f9ffaa00'));draw('M-30 -23L-617 488L-482 689L1 21Z',lg(-13,6,-360,454,'#fffdb56b','#fff5b000'));back()}back()}
function submersible(x,y,size,id,t,home=false,tilt=-.11,flip=1){go(x,y,0,flip,1);lights(0,0,size,tilt,home);
 go(0,0,tilt,size/920);let k=home?1:1.5;for(let j=0;j<(low?5:home?36:17);j++){let f=(random(j*3.2+1)+t*(home?.23:.58))%1;let a=401+f*380*k,b=-5-f*(205+f*272)*k+(random(j+7.1)-.5)*(47+167*f)*k;let r=3+random(j+.037)**2*24;bubble(a,b,r*(home?1:1.32),.95-f*.75)}
 for(let j=0;j<3;j++)draw(`M398 ${-23+22*j} Q554 ${-59+j*24} ${634+j*48} ${-207+j*10}`,null,lg(420,0,710,-160,'#bcffffbf','#25ffff00'),11-j*3);
 halo(0,50,660,478,'#24ecff67');sprite(art['sub'+id],-460,-340,920,680,size);
 c.globalCompositeOperation='screen';for(let [u,v] of [[-357,107],[-50,157]]){halo(u,v,115,110,'#ffe249da');halo(u,v,69,69,'#fffda9cc')}
 if(home){shine(-284,-166,1.45);shine(84,-211,.96);shine(79,213,.8)}back();back()}
function shell(x,y,s,t){
 go(x,y,Math.sin(t*1.7+y/100)*.13,s);halo(0,0,55,55,'#ffad0599');halo(0,0,43,43,'#ffbd02c2');const sprite=Art.layer('dive-shell',62,62,({c,grad,shape,line,orb,oval})=>{
 const g=grad(0,-23,0,26,'#fffcd5','#ffe444','#ff9205','#e85106');
 const edge='M-8 14L-23 1Q-28 -7 -21 -11Q-20 -20 -11 -18Q-7 -25 0 -22Q7 -25 11 -18Q20 -19 21 -11Q28 -7 23 1L8 14L15 20Q8 25 0 21Q-8 25 -15 20Z';
 shape(edge,g,7,'#102044');shape(edge,g,2.9,'#fff4a8');
 for(let i=-2;i<=2;i++)shape(`M${i*2} 14L${i*10} ${-19+Math.abs(i)**2*2.6}L${i*3+1.5} 15Z`,'#e67806');
 line('M-18 -9Q-13 -14 -9 -14M-6 -16Q0 -20 4 -17','#ffffff',2.4);
 oval(0,11,8.3,8.3,orb(-3,7,12,'#fff','#fffbd2','#ffbc24'),2.6,'#fffd9e');
 });
 c.drawImage(sprite,-31,-31,62,62);shine(15,-17,.48+.2*Math.sin(5*t));back()}
// 三层水域共用同一个醒目的警示标志。伞盖、发光腺和触手因海域而异。
function jelly(x,y,s,t,zone){
  const neon=['#ff68ab','#ff76fb','#ff6347'][zone],edge=['#ffb878','#a9ffff','#ffe7a4'][zone];
  const bell=Art.layer('jelly-bell'+zone,208,156,({c,shape:p,line:l,oval:o,grad:g,orb,pair})=>{
    c.translate(0,32);
    const glass=orb(-14,-50,91,'#fff3ea',neon,'#f22277','#930752','#351042');
    pair(()=>{
      if(zone===1){
        p('M13 -44L41 -93L49 -48L79 -65L60 -13Z',g(26,-85,65,-17,edge,neon,'#7623ae'),5);
        l('M38 -76L35 -58M69 -57L53 -39',edge,3);
      }else if(zone===2){
        p('M27 -44L79 -60L71 -29L94 -13L59 6Z',glass,6);
        l('M47 -32L71 -48L62 -24L83 -13','#ffd147',5);
      }
    });
    o(0,0,63,17,'#731344',5);o(0,1,59,11,'#dc1a7a',3,edge);
    p('M-68 -4C-62 -97 63 -97 68 -4Q60 15 38 5Q20 19 0 6Q-20 19 -38 5Q-60 15 -68 -4Z',glass,8);
    l('M-63 -6C-57 -90 58 -90 63 -6',edge,4);
    p('M-53 -24Q-39 -62 0 -60L-21 -50L-37 -28Z','#fffbed');
    pair(()=>{
      p('M14 -56Q43 -47 54 -15L40 -11Q39 -32 14 -56','#ffdfff82');
      for(let i=0;i<3;i++)o(30+11*i,-18+i*4,3.5,4.3,edge);
      l('M-1 7Q18 15 38 5Q51 10 60 4','#ffdefb',3.7);
      for(let j=0;j<3;j++)o(12+j*20,10,4.6,4.6,'#fff6aa',2,'#ff3793');
    });
    p('M-26 -8L-5 -45Q0 -52 5 -45L26 -8Q31 -1 22 0H-22Q-31 -1 -26 -8Z','#9c0941',5,'#fff9bd');
    l('M0 -32V-20M0 -11v.1','#fffce3',7);
  });
  go(x,y,Math.sin(t+x)*.055,s);
  Art.halo(c,0,2,154,143,'#ff177c');
  const shade=lg(0,-5,0,125,'#ffef96',neon,neon+'18');
  for(let i=-3;i<=3;i++){
    const u=i*14,v=(i%2?109:72)+Math.cos(t*2+i)*10,q=15*Math.sin(t*2+2*i);
    draw(`M${u} -6C${u+q*1.65} 31 ${u-q*1.42} 51 ${u+q} ${v}Q${u-q*.4} 51 ${u+11} -9`,shade,shade,3);
    if(!low)Art.halo(c,u+q,v,12,12,neon);oval(u+q,v,3.9,4.3,edge);
  }
  go(0,0,0,1+.04*Math.cos(t*4),1+.065*Math.sin(4*t));
  Art.blit(c,bell,-104,-110,208,156,208*s*scale);back();back();
}
function whaleMark(x,y,s,col){go(x,y,0,s);draw('M0 -6Q-11 -24 -51 -28C-47 -2 -30 9 -11 10L-2 31Q0 35 2 31L11 10C30 9 47 -2 51 -28Q11 -24 0 -6Z',col);draw('M-43 -22Q-18 -17 -7 1Q-29 -11 -43 -22M43 -22Q18 -17 7 1Q29 -11 43 -22','#026b9d77');back()}
function beacon(x,y,s,t,locked,done=false,arrows=true){
  go(x,y,0,s);
  const col=done?'#ffbf31':locked?'#53ffdd':'#57baff',rim=done?'#fff68e':locked?'#fff489':'#c0fcff';
  Art.halo(c,0,0,194,184,col);Art.halo(c,0,0,130,119,done?'#ffc316':'#0074ff');
  if(!low)for(let i=0;i<2;i++){
    const a=(t*.59+i/2)%1;
    oval(0,0,84+a*68,84+a*68,null,col+Math.floor(180*(1-a)).toString(16).padStart(2,'0'),2.5);
  }
  // 四块折叠式外框在声呐可发射时收紧，黄灯与底部的发射按钮同步。
  const ring=Art.layer('sonar-cap'+col,250,250,({c,shape:p,line:l,oval:o,grad:g,orb})=>{
    o(0,0,84,84,g(0,-88,0,88,'#c3fcff','#498dbe','#142655','#5faed8'),8,'#041e4b');
    o(0,0,75,75,orb(-10,15,85,done?'#ff8729':'#05b0d7','#0a5597','#041955'),6,'#031b45');
    o(0,0,67,67,null,3.5,col);o(0,0,57,57,null,1.5,col+'9f');
    for(let i=0;i<4;i++){
      c.rotate(T/4);
      p('M-49 -76L-13 -100L16 -100L49 -76L39 -66L0 -79L-39 -66Z',g(0,-104,0,-67,'#b3feff','#2d78c1','#102a53'),5,'#051639');
      p('M-35 -81L0 -96L35 -81L24 -80L0 -86L-24 -80Z',rim);
      l('M-8 -84H8',col,4);o(60,-60,6,6,rim,3,'#122854');
      for(let j=-3;j<=3;j++){c.save();c.rotate(j*.155);l('M0 -61v5',j?col:rim,2.6);c.restore()}
    }
  });
  go(0,0,low?0:t*(locked?.54:.21));Art.blit(c,ring,-125,-125,250,250,250*s*scale);back();
  whaleMark(0,4,.95,locked||done?'#fff385':'#c1ffff');
  if(locked||done){
    Art.halo(c,0,0,82,10,'#fff9b0');
    for(let i=0;i<4;i++){
      const d=102+(low?0:5*Math.cos(t*5));go(0,0,i*T/4+.785);
      draw(`M-22 ${-d+4}L0 ${-d-8}L22 ${-d+4}`,null,'#06234f',11);
      draw(`M-22 ${-d+4}L0 ${-d-8}L22 ${-d+4}`,null,rim,6);back();
    }
  }
  if(arrows&&!done)for(let i=0;i<2;i++){
    const dy=-133-20*i+(low?0:4*Math.sin(t*5));
    draw(`M-20 ${dy}l20 10l20 -10`,null,i?col:rim,6);
  }
  back();
}
function sonar(x,y,r,a,gold=false){go(x,y);c.globalAlpha=a;let f=gold?'#ffdf56':'#44ffff';for(let j=0;j<3;j++){let d=r*(1-j*.235);oval(0,0,d,d,rg(0,0,d,f+'00',f+'03',f+'1a'),f+(j?'6a':'b9'),j?2.3:4);if(!j)for(let k=0;k<5;k++)arc(0,0,d,k*T/5+.12,k*T/5+.68,'#faffffd9',4)}back()}
function ruler(depth){if(w<1300)return;go(w-52,538);let f=lg(0,-333,0,333,'#ccffff00','#ccffffae','#ccffff00');draw('M0 -333V333',null,f,2);for(let i=-20;i<21;i++){let y=(i-(depth%5)/5)*17;if(Math.abs(y)>321)continue;let major=(i+Math.floor(depth/5))%5===0;draw(`M0 ${y}h${major?-20:-9}`,null,f,2)}draw('M-23 0L7 -10V10Z','#ffdf44','#fffccd',2);back()}
function finale(s,t,variant){const sc=Math.min(1,w/1470),x=w*.55,y=568,enter=Math.min(1,s.outroMs/1350);
 // 回声在鲸群后方汇成光带，保留中间的轮廓与下方的收集计数。
 if(!low){
   go(0,0);c.globalCompositeOperation='screen';c.globalAlpha=enter*.76;
   for(let j=0;j<3;j++){
     const tone=['#57faff','#669bff','#cd6cff'][j];
     c.beginPath();
     for(let i=0;i<=44;i++){
       const u=i/44,Y=535+(162+j*31)*Math.sin(u*5.5+t*.51+j*.42)+41*Math.cos(u*11-.77*t);
       c.lineTo(u*w,Y);
       if(i%5===j){Art.halo(c,u*w,Y,24*sc,24*sc,tone);Art.halo(c,u*w,Y,3*sc,5*sc,'#fffdfa')}
     }
     c.lineWidth=(5+j*2)*sc;c.strokeStyle=tone+'32';c.stroke();c.lineWidth=1.6*sc;c.strokeStyle=tone+'92';c.stroke();
   }
   back();
 }
 go((1-enter)**3*w*.34,0);halo(x,y,w*.49,460,'#03ceff75');for(let i=0;i<4;i++){let r=(i+(t*.31)%1)*172*sc+108;oval(x-235*sc,y,r,r,null,'#4ffaff36',2.2)}
 for(let i=0;i<2;i++){let ww=(i?310:480)*sc;go(w*(i?.81:.24),i?326:357,-.18);c.globalAlpha=i?.51:.34;sprite(art.whale,-ww/2,-ww*.242,ww,ww*.484,ww);back()}
 go(x,y+11*Math.sin(t*.72),-.032,sc);c.shadowColor='#3bf6ff';c.shadowBlur=low?0:16*scale;sprite(art.whale,-636,-308,1272,616,1272*sc);back();back();
 submersible(w*.179,709,sc*256,variant,t,false,.09,-1);let n=Math.min(s.echoes,16);for(let i=0;i<n;i++){let x=w*(.32+.44*(i+.5)/n),y=875+Math.sin(i*.58+t*.57)*18;halo(x,y,57,57,'#ffe23093');oval(x,y,20*sc,20*sc,'#10426a','#fff49e',2.4);whaleMark(x,y,.289*sc,'#fff794')}
 for(let i=0;i<(low?4:24);i++)shine(w*(.165+.69*random(i+.29)),325+520*random(i+7.2),.24+.4*(1+Math.cos(t*2+i)));
}
// 菜单的刻度与飞行首页同样围绕主角。两名选手保留等大的观察舱。
function menu(canvas,id,theme,t,light,partner){
  if(!canvas._size)return;
  panel(canvas,light);environment(0,t,0,theme,true);
  const portrait=w/h<=.8,small=canvas._size[1]<=720;
  const x=w*(portrait?.5:w/h<1.16?.754:.725),y=portrait?(small?348:368):493;
  const width=portrait?Math.min(w*.66,small?238:282):Math.min(814,w*.455);
  if(partner==null){
    const r=width*.47;
    for(let i=0;i<3;i++){
      const a=.4+t*.1+i*T/3;
      arc(x,y,r,a,a+1.56,'#53faff75',3);
      arc(x,y,r+9,a,a+.54,themes[theme],2);
      for(let j=0;j<5;j++)arc(x,y,r,a-.26+j*.054,a-.234+j*.054,j?'#beffffb8':'#ffe07e',5);
    }
    submersible(x,y+Math.sin(1.42*t)*width*.013,width,id,t,true,-.135+.022*Math.sin(t));
  }else{
    const k=width*(portrait?.7:.63);
    for(let p=0;p<2;p++){
      const a=x+(p?1:-1)*width*(portrait?.317:.25),b=y+(p?1:-1)*width*(portrait?.073:.135);
      submersible(a,b+7*Math.sin(t+3*p),k,p?partner:id,t,true,p?-.08:-.19);
      c.font='italic 900 '+k*.091+'px Arial';c.textAlign='center';c.lineWidth=k*.027;
      c.strokeStyle='#061a49';c.fillStyle=p?'#ffde55':'#acffff';
      c.strokeText('P'+(p+1),a-k*.26,b+k*.41);c.fillText('P'+(p+1),a-k*.26,b+k*.41);
    }
  }
  back();
}
function shield(x,y,r){
  halo(x,y,r*1.3,r*1.3,'#53ffff64');
  if(!low)for(let i=0;i<24;i++){
    const a=i*T/24;go(x,y,0,1,.94);arc(0,0,r+7,a,a+.11,i%3?'#beffff9a':'#eaffff',i%3?3:5);back();
  }
  oval(x,y,r,r*.94,rg(x,y,r,'#16dfff00','#20ffff00','#52fffe65'),'#8bfbffda',3);
  arc(x,y,r*.955,3.43,4.16,'#eaffff',5);
}
function preview(canvas,id,theme,t,light,action){
  panel(canvas,light);environment(1,t,0,theme);
  const size=Math.min(530,w*.49);
  if(action===1){beacon(w*.5,838,.92,t,true);sonar(w*.5,442,100+(t%1.8)*320,1-(t%1.8)/1.8)}
  if(action===2)shield(w*.5,508,size*.65);
  submersible(w*.5,(action===1?412:508)+12*Math.sin(1.8*t),size,id,t,true,-.11);
  back();
}
function render(canvas,s,variant,light,ghost){
  if(!canvas._size)return;
  panel(canvas,light);
  const t=s.t+s.outroMs*.001,final=!!s.exit||(s.phase==='done'&&!s.early),zone=s.section;
  const stage=s.missions[zone],p=(s.z/100-stage.start)/(stage.end-stage.start);
  const hit=s.phase==='running'&&!final?s.flash/.34:0;
  const guard=s.phase==='running'&&!final?s.guardFlash/.42:0;
  if(hit)Art.shake(c,w,h,hit,light,s.hitSide,.8);
  environment(final?2:zone,t,s.z,s.level.theme,false,final,final?1:p);
  if(final){finale(s,t,variant);back();return}
  const k=Math.min(1,Math.max(.54,Math.sqrt(w/1550)),w/650),size=249*k;
  const x=s.x*w,quiz=s.phase!=='running';
  const cruise=Math.max(355,Math.min(436,(canvas._hud||0)*h+91*k));
  const y=(quiz?322:cruise)+Math.sin(t*1.9)*4;
  if(!quiz){
    ruler(s.z);
    // 近景小气泡向上掠过，速度直接跟随深度。中间为金贝和水母留出空间。
    if(Art.canShake(low))for(let i=0;i<22;i++){
      const f=random(3.2*i+5),d=i%2?-1:1;
      const a=w*(.5+d*(.27+.22*f)),b=1140-(random(5.42*i)*1240+s.z*(16+8*f))%1240;
      const length=13+23*random(1.27*i+1);
      c.beginPath();c.moveTo(a,b);c.lineTo(a+d*2,b-length);c.lineWidth=1.4+f;c.strokeStyle='#baffff66';c.stroke();
      oval(a+d*2,b-length,1.8+f,2.9+f,'#e6ffffac');
    }
    // 进入可探测区就让出下方按钮的高度，末段与潜艇之间仍保留清晰间隔。
    const aim=Dive.aim(s),bottom=590+425*(1-s.p);
    const u=aim.x*w,reach=aim.reach*w;
    if(aim.visible&&!s.taken){
      const col=aim.locked?'#48fff1':'#7ce7ff';
      go(x,y);const height=bottom-y;
      draw(`M${-28*k} 27L${-reach} ${height}Q0 ${height+60} ${reach} ${height}L${28*k} 27Z`,lg(0,24,0,height+50,col+'82',col+'38',col+'05'));
      if(!low){
        const f=.15+.85*((t*.71)%1),r=28*k+(reach-28*k)*f;
        const beam=height*f+19;
        draw(`M${-r} ${beam}Q0 ${beam+38*f} ${r} ${beam}`,null,col+'bf',3);
        Art.halo(c,0,beam+11*f,r*1.18,24,col);
      }
      c.setLineDash([9,12]);for(const side of [-1,1])draw(`M${side*25*k} 32 L${side*reach} ${height}`,null,col+'ad',2.6);back();
    }
    if(aim.visible){
      const current=s.route.current;
      if(current&&!s.taken){
        const dir=(s.p<.54||s.p>.94)?current:-current;
        go(u+dir*140*k,bottom,0,k*dir,k);draw('M-36 -10H2L-3 -24L31 0L-3 24L2 10H-36L-22 0Z','#9ef9ff','#0e4971',4);back();
      }
      beacon(u,bottom,k*.91,t,aim.locked,s.taken,s.p>.54);
      if(s.ripple>0)sonar(u,bottom,104+(1-s.ripple)*232,s.ripple,true);
    }
    for(const item of s.route.jelly){
      const v=y+(item.p-s.p)*(1465-cruise);
      if(!item.touched&&v>135&&v<1200)jelly(w*item.x,v,k,t,zone);
    }
    for(const j of s.route.jewels){
      const v=y+(j.p-s.p)*(1465-cruise);
      if(!j.taken&&v>160&&v<1128)shell(w*j.x,v,k*1.26,t);
    }
    if(s.ping>0)sonar(x,y,(1-s.ping)*710+91,s.ping**.6,s.taken);
    if(s.shield||s.escort)shield(x,y,155*k);
    if(ghost){
      go(0,0);c.globalAlpha=.34;
      submersible(ghost.x*w,y-100*k,size,ghost.variant,t,false,-.13,ghost.facing);back();
    }
  }else{
    sonar(x,y,178*k,.35);c.fillStyle='#04133051';c.fillRect(0,0,w,h);
  }
  if(!quiz&&!low){
    // 推进器尾流随艇身的方向改变，护盾和潜艇共用中心。
    go(x,y,0,s.facing*k,k);c.globalCompositeOperation='screen';
    Art.halo(c,117,2,59,18,'#23faff');Art.halo(c,113,-2,24,10,'#d6ffff');
    back();
  }
  if(hit){go(x,y);c.globalAlpha=hit;halo(0,0,253*k,224*k,'#ff335dce');back()}
  c.save();
  if(hit||guard)Art.recoil(c,x,y,112*k,hit||guard,s.hitSide,low,hit?1:.45);
  submersible(x,y,size,variant,t,false,-.12+.026*Math.sin(2*t)+.18*s.tilt,s.facing);
  c.restore();
  if(hit||guard){
    const life=hit||guard;
    Art.impact(c,x,y,(hit?129:152)*k,life,hit?'dive':'guard',low);
    if(Art.canShake(low)){
      go(x,y,0,-s.hitSide*k,k);c.globalAlpha=life;
      Art.halo(c,87,38,87,64,hit?'#ff509c':'#41ffed');
      for(let i=0;i<9;i++){
        const f=1-life;
        bubble(84+f*(33+i*17),44-f*(i%4*48+24)-137*f*f,4+i%3*4,.96);
      }
      back();
    }
  }
  if(s.spark>0&&!low){
    for(let i=0;i<7;i++){
      const a=i*T/7+t,dist=k*(115+(1-s.spark)*92);
      shine(x+Math.cos(a)*dist,y+Math.sin(a)*dist*.8,s.spark*.96,'#ffdf4a');
    }
  }
  back();
}
function example(canvas,pack,variant){
  load();const s=Dive.start(pack);
  s.p=.617;s.t=s.p*Dive.segment(s.level.plan);s.z=61.7;s.facing=-1;s.ping=.67;s.x=Dive.aim(s).x-.035;
  for(const j of s.route.jewels)j.taken=j.p<=s.p;
  const paint=()=>{if(canvas.isConnected)render(canvas,s,variant,false)};
  paint();Promise.all([art.reef0.decode(),art['sub'+variant].decode()]).then(paint,()=>{});
}
window.DiveView={menu,render,models,preview,example,load};
})();

/* 机体在 120 × 120 的本地坐标内绘制。装甲、舱盖和蒙皮缓存，喷流、风扇与航灯逐帧绘制。 */
(function(){
'use strict';
const models=[
  {name:'烈焰隼',weapon:'彗星炮',paint:'#ff6034',aura:'#ff5020',core:'#ffea63',jet:'#36dfff',engines:[[-15,26,5.7],[15,26,5.7]],tips:[52,17],nose:-52},
  {name:'月光梭',weapon:'星晶弹',paint:'#ae76fc',aura:'#ca54ff',core:'#ffbafa',jet:'#ec73ff',engines:[[0,31,7.6],[-28,17,2.6],[28,17,2.6]],tips:[46,10],nose:-37},
  {name:'雷鸣号',weapon:'等离子炮',paint:'#ffb419',aura:'#008bff',core:'#5afaff',jet:'#3dfbff',engines:[[-10,29,4.8],[10,29,4.8]],tips:[53,-1],nose:-36},
  {name:'苍龙翼',weapon:'闪电炮',paint:'#1addb6',aura:'#00e7ae',core:'#c3ff47',jet:'#65ffb6',engines:[[0,36,5],[-19,23,3.2],[19,23,3.2]],tips:[54,-9],nose:-51}
];
const ink='#071832',white='#fcfffc',steel='#51739c',tau=Math.PI*2,cache=new Map();
function build(i,res){
  const image=document.createElement('canvas');image.width=image.height=res;
  const c=image.getContext('2d');c.translate(res/2,res/2);c.scale(res/120,res/120);c.lineJoin='round';c.lineCap='round';
  function grad(x,y,X,Y,...cols){const g=c.createLinearGradient(x,y,X,Y);cols.forEach((s,j)=>g.addColorStop(j/(cols.length-1),s));return g}
  function panel(col,data,line=0,edge=ink){const p=new Path2D(data);if(col){c.fillStyle=col;c.fill(p)}if(line){c.strokeStyle=edge;c.lineWidth=line;c.stroke(p)}}
  function mark(col,data,width=1){panel(null,data,width,col)}
  function ellipse(col,x,y,rx,ry=rx,edge=ink,w=0){c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=col;c.fill();if(w){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}}
  function pair(f){c.save();f();c.scale(-1,1);f();c.restore()}
  function vents(x,y,n,tilt=0){c.save();c.translate(x,y);c.rotate(tilt);for(let j=0;j<n;j++){mark(ink,'M-3 0 H3',1.55);mark('#bdf9ff','M-3 .9 H3',.4);c.translate(0,2.6)}c.restore()}
  function nozzle(x,y,r,color){c.save();c.translate(x,y);c.scale(r/6,r/6);
    panel(grad(-7,0,7,0,'#243d68','#abd2f0','#34416e','#192a4f'),'M-7 -9 H7 L6 0 Q0 5 -6 0Z',1.6);
    for(let j=-4;j<=4;j+=2)mark(ink,`M${j} -6 v5`,.8);
    ellipse(ink,0,0,6.1,2.9);ellipse(color,0,.2,5.2,2);ellipse(white,0,.3,3.8,1.15);c.restore();
  }
  function cockpit(y,sx,sy,col){c.save();c.translate(0,y);c.scale(sx,sy);
    panel(grad(-9,0,9,0,steel,white,'#98bbc9',ink),'M0 -15 C9 -10 10 3 7 11 L0 16 L-7 11 C-10 3 -9 -10 0 -15Z',1.6);
    panel(grad(-6,-10,4,12,'#f0fdff',col,'#14629b','#141a46','#070e28'),'M0 -13 C7 -8 9 4 5 10 L0 13 L-5 10 C-9 4 -7 -8 0 -13Z',1.25);
    panel('#ffffffbc','M-5 3 Q-6 -6 0 -11 L-1 -5Z');mark('#98fbff','M-6 5 Q0 1 6 5',.65);mark('#071c39','M-6 6 Q0 2 6 6',.8);
    c.restore();
  }
  const frost=grad(-22,-21,5,22,white,'#cadbff','#6e83cb'),sun=grad(0,-35,6,27,'#ffef74','#ffbf19','#ff7918');
  const red=grad(0,-27,6,27,'#ff9a3d','#ff4126','#ae0b2f'),aqua=grad(0,-25,12,25,'#c2fff7','#1ee7c0','#04858e','#113352');
  const violet=grad(4,-35,36,16,'#ffd7ff','#da94ff','#9958ff','#452295');
  const shell=grad(-12,0,14,0,'#0a234a','#6293b3','#163a66','#05142e');
  // 赤尾，箭形后掠翼、并列双喷口、上扬双垂尾。
  if(i===0){
    pair(()=>{
      panel('#6f1430','M5 -21 L52 12 L53 25 L44 24 L12 15 L8 5Z',2.1);
      panel(red,'M6 -23 L52 11 L52 21 L16 12 L7 6Z',1.3);
      panel('#ffad41','M12 -17 L51 11 L51 14 L18 -6Z');
      panel('#fffbe4','M17 -10 L48 11 L48 17 L22 4Z');panel('#ffc822','M47 7 L53 11 L53 23 L48 21Z',1);
      mark('#ffeed6','M47 18 L25 9 L22 3',.7);panel('#082345','M50 5 L52 4 L54 22 L51 19Z',.8);
      panel(red,'M5 6 L34 30 L33 37 L9 29Z',1.8);panel('#ffcc4d','M17 20 L33 30 V33Z');
      nozzle(15,26,6.7,models[i].jet);
      panel(grad(7,0,22,0,'#70213d','#fc3021','#ff9465','#dc242a','#781934'),'M8 -16 L16 -24 L23 -12 L22 15 L16 20 L9 17Z',1.5);
      panel(ink,'M10 -14 L16 -21 L21 -13 L17 -9 L12 -10Z');mark('#ffed99','M12 -12 L17 -11 L20 -13',1);
      panel('#fff4c4','M10 -5 L16 -3 L22 -6 L22 -1 L16 2 L10 0Z');
      panel('#f82d2d','M14 9 L22 6 L27 32 L22 30Z',1.15);panel('#ffe958','M20 9 L22 7 L24 19 L22 18Z');mark('#fffbd9','M23 21 L25 22',2);
    });
    panel(grad(-11,0,11,0,'#95162b','#ff7436','#ffb454','#fc3722','#9f102c'),'M0 -53 Q8 -36 9 -22 L12 -3 L8 23 L0 33 L-8 23 L-12 -3 L-9 -22 Q-8 -36 0 -53Z',2);
    panel('#ffcf28','M0 -53 L4 -40 L0 -36 L-4 -40Z',.95);panel('#fff4cc','M0 -37 L4 -23 L1 24 L-1 24 L-4 -23Z');
    cockpit(-15,1,1.12,'#35e8ff');vents(0,10,4);panel(sun,'M0 21 L4 24 L0 30 L-4 24Z',.9);
  }
  // 露露，白瓷装甲、兔耳形前掠翼与中央星环引擎。
  if(i===1){
    nozzle(0,31,8.4,models[i].jet);
    pair(()=>{
      panel('#47316b','M4 -9 L19 -19 L36 -36 L46 -29 L30 0 L49 12 L34 24 L10 13Z',2);
      panel(violet,'M6 -6 L26 -19 L23 -4 L49 10 L36 20 L12 12Z',1.4);
      panel(frost,'M25 -4 L49 9 L39 13 L21 5Z',1);panel('#f998ff','M34 15 L44 12 L37 18Z');
      nozzle(28,17,3.65,models[i].jet);
      panel(frost,'M10 3 Q11 -14 27 -34 C33 -43 37 -53 43 -52 C50 -50 44 -31 40 -23 L26 7 L19 16Z',2.15);
      panel(violet,'M16 -5 C21 -25 34 -29 42 -49 C44 -35 31 -6 22 4Z',.9);
      panel('#ffbce4','M22 -9 C26 -22 34 -27 39 -38 Q34 -20 22 -9Z');mark(white,'M12 -2 Q16 -22 28 -31',1.8);
      panel('#7951de','M11 3 L23 7 L21 22 L29 41 L12 32 L7 18Z',1.65);
      panel(frost,'M12 12 L20 16 L27 38 L16 29Z',.9);mark('#ff81dc','M18 22 L23 33',1.5);
    });
    panel(grad(-10,-16,14,13,white,'#eee8ff','#b192f2','#5731ad'),'M0 -37 C8 -34 15 -13 17 3 Q17 23 0 28 Q-17 23 -17 3 C-15 -13 -8 -34 0 -37Z',2);
    panel('#804ace','M0 -34 L5 -25 L0 -18 L-5 -25Z',.82);cockpit(-10,1.22,.96,'#e591ff');
    pair(()=>{panel(violet,'M7 6 L14 -3 L12 12 L5 22Z',.85);mark(white,'M9 9 L13 2',1.4)});
    ellipse('#3e286c',0,16,7.4,7.1,ink,1.2);ellipse('#cc7aff',0,16,5.4,5.4,'#ffceff',.85);panel(white,'M0 10 L2 14 L5 16 L2 18 L0 22 L-2 18 L-5 16 L-2 14Z');
  }
  // 栗丸，宽体机身、两座独立涵道风扇、外露机械连接臂。
  if(i===2){
    pair(()=>{
      panel(shell,'M8 -12 L39 -18 L45 7 L29 13 L20 7 L17 24 L7 20Z',2);
      panel(sun,'M12 6 L35 22 L31 30 L13 24Z',1.7);mark(white,'M22 17 L32 23',2);
      ellipse(ink,36,-1,20.6,21.5);ellipse(sun,36,-2,19.1,19.7);ellipse('#102542',36,-2,15.9,16.4,ink,1);
      ellipse('#0c325d',36,-2,13.9,14.5,'#72f4ff',1.3);
      mark('#fff8b5','M20 -10 Q27 -24 42 -19',1.45);mark('#a74c1c','M33 16 Q47 17 53 3',1.6);
      panel('#434459','M30 -20 H41 L43 -27 L39 -30 H33 L29 -27Z',1.35);mark('#96fcff','M33 -25 H40',2);
      panel('#fc9e19','M48 -7 L55 -9 L58 -3 L55 5 L49 4Z',1.35);mark(white,'M52 -5 V1',1.5);
      nozzle(10,29,5.8,models[i].jet);
    });
    panel(shell,'M-13 -21 L-6 -35 H6 L13 -21 L19 0 L14 24 L0 31 L-14 24 L-19 0Z',2.25);
    panel(sun,'M-13 -24 Q-11 -37 0 -37 Q11 -37 13 -24 L15 -11 L10 13 L0 21 L-10 13 L-15 -11Z',1.5);
    panel('#fff9ce','M-10 -29 L-8 -33 H8 L10 -29Z');cockpit(-14,1.43,.9,'#57f5f8');
    pair(()=>{panel(sun,'M10 -3 L20 -10 L20 6 L16 17 L9 12Z',1.4);vents(15,0,3,.17);panel('#fffcef','M9 13 L16 16 L14 20 L7 18Z',.7)});
    panel('#172d4d','M0 3 L8 7 L8 17 L0 22 L-8 17 L-8 7Z',1.5);panel('#ffe232','M2 5 L-6 13 H-1 L-3 19 L6 10 H1Z');
  }
  // 沧浪，分叉鳍翼、龙角和由机头延伸到尾喷口的背甲。
  if(i===3){
    nozzle(0,36,6.4,models[i].jet);
    pair(()=>{
      panel('#0b3b62','M5 -18 L29 -3 L55 -13 L43 15 L31 13 L37 23 L11 15Z',2.1);
      panel(aqua,'M9 -18 L31 -5 L55 -13 L42 9 L30 7 L38 20 L13 9Z',1.5);
      panel('#c7ff5f','M30 -3 L53 -11 L42 0 L25 4Z');panel('#f4fff4','M12 -13 L39 6 L30 5 L19 0Z');
      panel('#1280a6','M11 5 L28 14 L42 9 L33 27 L24 24 L27 33 L9 23Z',1.6);
      mark('#4bf6df','M18 13 L32 21 L38 14',1.9);panel('#bffb43','M31 23 L36 21 L33 25Z');
      nozzle(19,23,4.2,models[i].jet);
      panel(aqua,'M6 -9 L18 -18 L23 9 L19 19 L10 14Z',1.5);vents(16,4,3,-.22);
      panel('#0e6777','M7 -14 L22 -37 L19 -14 L10 -3Z',1.6);panel('#a8ff58','M11 -15 L22 -36 L16 -14Z');
      panel(aqua,'M6 15 L16 20 L21 43 L11 34Z',1.6);mark('#c2ff54','M14 24 L19 39',1.5);
    });
    panel(aqua,'M0 -52 L8 -31 L11 -4 L9 23 L5 30 L-5 30 L-9 23 L-11 -4 L-8 -31Z',2);
    panel('#cdf866','M0 -50 L4 -34 L0 -38 L-4 -34Z',.8);cockpit(-17,1,1.14,'#6fffd5');
    for(let y=2;y<25;y+=7){c.save();c.translate(0,y);panel(aqua,'M0 -2 L9 1 L0 10 L-9 1Z',1.4);mark('#caff6b','M-5 1 L0 5 L5 1',1.25);c.restore()}
  }
  return image;
}
function draw(c,i,x,y,size,roll,over,t,low=false,wing=false){
  const plane=models[i],res=size>2.6?1024:wing?144:384,key=i*2048+res;
  if(!cache.has(key))cache.set(key,build(i,res));
  const sprite=cache.get(key);
  c.save();c.translate(x,y);c.rotate(roll*.17);c.scale(size*Math.cos(roll*.66),size);c.transform(1,-roll*.28,0,1,0,0);
  for(const [u,v,r] of plane.engines){
    const tail=(over?63:37)*(.98+(low?0:.07*Math.sin(47*t+u)))*Math.sqrt(r/6);
    const flick=c.createLinearGradient(0,v,0,v+tail);
    flick.addColorStop(0,'#ffffff');flick.addColorStop(.24,plane.jet);flick.addColorStop(1,plane.jet+'00');
    c.fillStyle=flick;c.beginPath();c.moveTo(u-r,v);c.lineTo(u+r,v);c.lineTo(u+r*.3,v+tail);c.lineTo(u-r*.3,v+tail);c.fill();
    c.fillStyle='#ffffffde';c.beginPath();c.moveTo(u-r*.6,v);c.lineTo(u+r*.6,v);c.lineTo(u,v+tail*.57);c.fill();
  }
  c.drawImage(sprite,-60,-60,120,120);
  if(i===2){for(const d of [-1,1]){
    c.save();c.translate(36*d,-2);c.scale(d,.98);c.rotate(t*(over?19:9));
    c.fillStyle='#69c5e7';for(let j=0;j<8;j++){c.rotate(tau/8);c.beginPath();c.moveTo(2,0);c.quadraticCurveTo(9,-6,13,0);c.lineTo(11,4);c.quadraticCurveTo(8,1,2,2);c.fill()}
    c.fillStyle='#08264a';c.beginPath();c.arc(0,0,5.5,0,tau);c.fill();c.fillStyle='#fffaa9';c.beginPath();c.arc(0,0,3.5,0,tau);c.fill();c.restore();
  }}
  if(!low&&!wing){for(const [u,v,r] of plane.engines){
    const flare=c.createRadialGradient(u,v,0,u,v,2.2*r);flare.addColorStop(0,'white');flare.addColorStop(.25,plane.jet+'b8');flare.addColorStop(1,plane.jet+'00');
    c.fillStyle=flare;c.fillRect(u-2.2*r,v-2.2*r,4.4*r,4.4*r);
  }}
  c.fillStyle='#ffffff';for(const d of [-1,1]){c.beginPath();c.arc(d*plane.tips[0],plane.tips[1],low?1.2:1.3+.5*Math.sin(6*t),0,tau);c.fill()}
  c.restore();
}
window.Aircraft={models,draw};
})();

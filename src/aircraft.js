/* 战机。机身长约 110，翼展 150。机背、浮游翼、推进焰和僚机分别渲染。 */
(function(){
'use strict';
const models=[
  {name:'烈焰隼',weapon:'彗星炮',paint:'#ff6034',aura:'#ff5020',core:'#ffea63',jet:'#36eaff',engines:[[-17,29,6],[17,29,6]],tips:[68,12],nose:-55},
  {name:'月光梭',weapon:'星晶弹',paint:'#ae76fc',aura:'#ca54ff',core:'#ffbafa',jet:'#fc69ff',engines:[[0,32,8],[-33,19,3],[33,19,3]],tips:[62,-31],nose:-44},
  {name:'雷鸣号',weapon:'等离子炮',paint:'#ffb419',aura:'#008bff',core:'#5afaff',jet:'#3dfbff',engines:[[-12,33,6],[12,33,6]],tips:[67,-1],nose:-42},
  {name:'苍龙翼',weapon:'闪电炮',paint:'#1addb6',aura:'#00e7ae',core:'#c3ff47',jet:'#65ffb6',engines:[[0,35,6],[-21,22,3.6],[21,22,3.6]],tips:[69,-24],nose:-55},
  {name:'霜刃翼',weapon:'冰棱炮',paint:'#587aff',aura:'#2b79ff',core:'#abffff',jet:'#55e3ff',engines:[[-21,31,5],[21,31,5],[0,36,4]],tips:[63,-9],nose:-58},
  {name:'赤羽凰',weapon:'焰羽弹',paint:'#fc325c',aura:'#ff2151',core:'#ffec78',jet:'#ffb416',engines:[[0,33,7],[-35,19,4],[35,19,4]],tips:[72,-12],nose:-48}
];
const paint=[['#fff790','#ff9623','#ff3016','#a0092b','#480637'],['#fff5ff','#ffc9ff','#bf5fff','#6533de','#311476'],['#fffed1','#ffea64','#ffb20b','#e0540b','#9e2726'],['#ddff9e','#54fff1','#00d494','#007593','#07244b'],['#e8ffff','#74d6ff','#3562fc','#2927ae','#12164e'],['#ffeca0','#ff8531','#ff2547','#b3054d','#450d47']];
const ink='#050d27',snow='#ffffff',tau=2*Math.PI;
function chassis(i,wing){
  return Art.layer('jet-'+i+wing,164,128,({c,shape:p,line:l,oval:o,orb,grad:g,pair})=>{
    const m=models[i],cols=paint[i],light=m.jet;
    const shade=g(17,-40,22,32,...cols),bright=g(0,-30,0,26,'#fff','#e3fdff','#90a4cd','#304b85','#14234e');
    const gun=g(0,-37,0,33,'#8dbbf7','#344a82','#0e2044','#070e27','#57659d');
    const trim=g(7,-14,62,30,'#fff','#ffda5c','#ff6f1b','#ffb630');
    const hull=g(-13,0,13,0,cols[4],cols[2],cols[0],cols[2],cols[4]);
    function shell(d,f=shade,n=2.6){p(d,f,n,ink)}
    function groove(d,col=light,w=1.8){l(d,ink,w+2);l(d,col,w);l(d,snow,w*.34)}
    function intake(x,y,r){
      c.save();c.translate(x,y);c.scale(r/6,r/6);
      shell('M-8 -13L8 -13L7 1L0 4L-7 1Z',g(-8,0,8,0,'#273863','#d7fdff','#6875a0','#25375d','#060e23'),2);
      l('M-6 -5H6M-5 -8H5',ink,1.6);o(0,.3,6,2.5,light,1.1,ink);o(0,.5,4,1.25,snow);c.restore();
    }
    if(wing){
      // 单独的护航无人机，编队时给主机的折翼留出空间。
      pair(()=>{
        shell('M3 -19L42 8L60 -3L54 27L26 17L18 40L5 21Z',gun,5);
        shell('M10 -23L38 3L57 -2L44 14L16 8Z',shade,3.4);
        p('M12 -19L45 6L29 2Z',snow);groove('M27 13L48 20',light,4);
        intake(17,25,7);
      });
      shell('M0 -47L16 -9L8 25L0 33L-8 25L-16 -9Z',hull,4);
      shell('M0 -23L9 0L0 16L-9 0Z',light,4);l('M0 -10V4',snow,5);return;
    }
    pair(()=>{
      if(i===0){
        // 烈焰隼，三段后掠刃，金色翼梁和双垂尾。
        shell('M5 -25L62 6L72 1L66 23L51 20L58 34L30 23L39 45L17 32L5 7Z',gun,3.2);
        shell('M8 -24L58 2L73 -4L66 14L53 16L28 7Z');
        p('M18 -13L51 2L66 4L62 10L43 4Z',snow);p('M17 -13L43 4L31 0L22 -3Z',cols[1]);
        shell('M22 5L46 12L57 33L26 19Z',shade,1.7);p('M32 12L46 16L52 27L34 19Z',trim);
        groove('M37 8L53 13L64 11');l('M58 19L63 20',cols[0],1.2);
        shell('M56 9L64 -9L67 -12L66 10L62 19Z',trim,1.6);
        shell('M11 -19L18 -32L26 -18L24 19L18 24L10 17Z',g(11,0,26,0,cols[4],cols[1],cols[2],cols[3]),2);
        p('M12 -17L18 -29L25 -17L18 -13Z',ink);groove('M14 -18L18 -16L22 -18',m.core,1.35);
        p('M12 -8L18 -4L25 -6L24 0L17 4L12 1Z',snow);
        shell('M17 12L24 5L34 42L25 34Z',shade,1.7);p('M21 13L24 9L31 36Z','#ffec70');
      }else if(i===1){
        // 月光梭，镂空的双弦月，翼尖前掠。
        shell('M7 -13Q41 4 58 -45Q79 -6 44 21L30 15L40 36L8 24Z',gun,3.1);
        shell('M13 -7Q43 0 58 -45Q71 -11 43 12L30 7Z',bright,1.9);
        p('M32 -1Q52 -11 59 -34Q62 -6 40 6Z',shade);groove('M44 12Q61 1 65 -16','#ff71fb',2);
        shell('M12 5L29 9L35 37L19 27Z',shade,1.9);p('M20 9L25 13L32 32L23 21Z',snow);
        shell('M9 1Q12 -23 38 -51Q45 -54 43 -39L29 -4L17 21Z',bright,2.6);
        p('M15 -3Q19 -21 40 -47Q38 -26 22 0L18 9Z',shade);l('M23 -11L36 -37','#ffe0ff',1.7);
        shell('M10 2L21 -4L18 13L26 37L12 30Z',gun,2);groove('M16 10L20 28');
      }else if(i===2){
        // 雷鸣号，双涡轮包围一对磁轨炮。
        shell('M7 -22L38 -29L61 -15L67 10L49 19L30 14L35 32L6 24Z',gun,3.7);
        shell('M10 2L32 14L34 31L18 26Z',shade,2);l('M22 15L31 23',snow,2);
        o(43,-3,22,23,ink,3);o(43,-3,21,21.6,shade);o(43,-3,17.5,18.2,gun,1.5,ink);
        o(43,-3,14.5,15,'#081d49',1.8,light);l('M26 -12Q34 -28 53 -19','#fffee5',2.4);
        shell('M55 -17L59 -38L64 -42L68 -38L69 6L62 13L57 10Z',gun,2);
        shell('M57 -19L63 -23L68 -17V4L61 9L58 5Z',shade,1.7);
        groove('M63 -36V-26');l('M63 -14V0',snow,1.9);
        shell('M9 -22L21 -30L27 -17L22 11L15 24L7 18Z',shade,2.3);
        p('M15 -16L21 -21L22 -15L20 -6L15 -4Z',ink);groove('M16 -12L20 -14',light,1.25);
        l('M16 7L21 3M16 12L20 9',ink,2);
      }else if(i===4){
        // 霜刃翼，两列前伸的冰棱炮，下方的翼面折回形成镂空。
        shell('M5 -15L32 -3L65 -26L59 8L32 20L24 42L7 26Z',gun,3.2);
        shell('M20 4L66 -27L53 -2L39 7L24 14Z',bright,2);
        p('M40 -3L64 -23L49 -5L34 3Z',light);groove('M34 13L56 4L60 -4');
        shell('M18 -6L44 -45L41 -21L48 -26L34 11L21 21Z',bright,2.6);
        p('M20 -4L43 -42L32 -5L23 13Z',shade);p('M33 -8L44 -22L34 5L24 14Z',light);
        shell('M8 -28L17 -44L25 -21L29 4L22 24L11 16Z',g(8,-10,28,-10,cols[4],cols[2],cols[0],cols[2],cols[3]),2.4);
        p('M13 -24L17 -41L20 -25L17 -16Z',snow);groove('M13 -13L18 -6L24 -15',light,2);
        shell('M25 10L40 18L29 40L24 23Z',shade,2);p('M27 15L37 19L30 34L32 22Z',light);
        shell('M8 7L16 12L12 31L4 25Z',bright,1.6);
      }else if(i===5){
        // 赤羽凰，弧形翼梁从座舱向上展开。每片尾羽有独立的金色边缘。
        shell('M5 -15Q44 2 72 -35Q76 -4 53 9L63 8Q56 19 40 23L47 29L23 27L27 40L7 25Z',gun,3.4);
        shell('M9 -15Q47 -2 72 -35Q66 -4 44 5L28 4Z',shade,2);
        p('M16 -11Q52 -3 70 -30Q57 -4 36 -3Z',trim);l('M33 -8Q57 -9 69 -28',snow,1.5);
        shell('M18 -4Q43 9 69 -10Q58 14 34 12L22 8Z',shade,2);
        p('M24 1Q46 10 65 -6Q49 12 33 7Z',m.core);
        shell('M22 7Q40 16 59 10Q43 26 24 19Z',shade,2);groove('M42 17L53 14',m.core,1.3);
        shell('M10 6Q15 18 46 31L30 29L33 40L14 28L8 14Z',shade,2.2);p('M18 16L38 29L24 25L28 34L16 23Z',trim);
        shell('M9 -17Q12 -29 31 -32L24 -19L41 -24L26 -5Q16 2 12 22L7 7Z',shade,2.4);
        p('M12 -16L28 -29L19 -13L36 -20L23 -7L14 4Z',trim);l('M14 -16L24 -25',snow,1.6);
      }else{
        // 苍龙翼，棱角分明的鳞甲、分叉的青绿龙角。
        shell('M7 -21L35 -5L72 -30L60 6L44 6L57 15L33 26L39 38L9 24Z',gun,3.3);
        shell('M19 -16L38 -9L72 -30L52 -3L31 4Z',shade,2.3);
        p('M33 -4L68 -26L49 -5Z','#d3ff5c');p('M22 -13L40 -7L33 -4Z',snow);
        shell('M17 1L38 7L55 2L38 19L25 15Z',shade,1.9);groove('M32 13L43 12',m.core,1.6);
        shell('M11 -15L25 -38L23 -20L36 -28L27 1L19 19L9 12Z',shade,2.4);
        p('M13 -12L24 -35L19 -14L33 -26L24 -7Z',m.core);groove('M14 -5L19 1L25 -4');
        shell('M9 9L17 16L25 41L11 30Z',shade,2.1);l('M15 18L22 37',m.core,2.1);
      }
    });
    for(const [x,y,r] of m.engines)intake(x,y,r);
    const nose=m.nose;
    shell(`M0 ${nose}L7 -34L13 -18L10 18L5 28L0 33L-5 28L-10 18L-13 -18L-7 -34Z`,i===1?bright:hull,2.6);
    p(`M0 ${nose}L3 -34L0 -28L-3 -34Z`,i===3?m.core:snow);
    pair(()=>{
      shell('M4 -16L12 -24L14 -9L9 10L4 18Z',i===2?gun:bright,1.3);
      p('M8 -13L12 -19L9 2Z',cols[0]);
    });
    shell('M0 -32Q13 -18 7 -3L0 5L-7 -3Q-13 -18 0 -32Z',gun,1.6);
    p('M0 -29Q11 -17 6 -5L0 1L-6 -5Q-11 -17 0 -29Z',g(-4,-25,4,-4,'#ffffff',light,'#1673bf','#153375','#070d30'),1.1,light);
    p('M-5 -11Q-7 -20 0 -27L-2 -16Z',snow);l('M-6 -8Q0 -12 6 -8',ink,1.1);
    if(i===3){for(let j=0;j<3;j++){c.save();c.translate(0,5+j*7);shell('M-8 0L0 2L8 0L5 6L0 10L-5 6Z',hull,1.45);l('M-5 3L0 6L5 3',m.core,1.4);c.restore()}}
    else{
      shell('M0 5L9 10L7 20L0 26L-7 20L-9 10Z',gun,1.65);
      p(i===4?'M0 6L6 14L0 24L-6 14Z':i===5?'M-7 11L0 14L7 11L4 18L0 23L-4 18Z':i===2?'M2 7L-6 16H-1L-3 23L6 13H1Z':i===1?'M0 7L2 13L7 15L2 17L0 23L-2 17L-7 15L-2 13Z':'M-6 11L0 14L6 11L0 21Z',m.core,1,cols[1]);
    }
    c.globalCompositeOperation='source-atop';
    c.fillStyle=g(-18,-36,19,35,'#edffff22','#71ddff00','#07113412','#070d334b');c.fillRect(-82,-64,164,128);
  },wing?2:5);
}
function draw(c,i,x,y,size,roll,over,t,low=false,wing=false){
  const m=models[i],tip=m.tips,jet=m.jet;
  c.save();c.translate(x,y);c.rotate(roll*.17);c.scale(size*Math.cos(roll*.66),size);c.transform(1,-roll*.28,0,1,0,0);
  const {shape:p,line:l,grad:g,oval:o}=Art.tools(c);
  const engines=wing?[[-17,25,6],[17,25,6]]:m.engines;
  if(!wing&&!low){
    c.save();c.globalAlpha*=.46;Art.halo(c,0,12,101,78,m.aura);c.restore();
    // 大翼外的分离式光刃在强化时张开，尾迹在滚转时朝反方向偏转。
    for(const d of [-1,1]){
      c.save();c.scale(d,1);c.translate((over?5:1)+1.6*Math.sin(t*3),0);
      const [a,b]=tip;
      c.translate(a,b);c.rotate(-roll*.12*d);
      const blade=i===0?'M4 -7L12 -27L10 6L-4 21Z':i===1?'M6 -8Q17 21 -14 56Q8 40 11 18Z':i===2?'M6 -30L11 -16L10 10L3 16Z':i===4?'M10 -33L13 -15L6 18L-13 26L3 10Z':i===5?'M5 -21Q13 11 -21 34Q1 11 5 -21Z':'M6 -4L14 -16L6 25L-12 32Z';
      Art.halo(c,4,3,16,43,jet);p(blade,g(0,-18,0,24,'#ffffff',jet,'#4288f650'),1.2,snow);
      if(over){c.translate(9,0);c.scale(.8,.77);p(blade,m.core+'b8',1,snow)}
      const end=over?102:72;
      p(`M5 4L10 1L${9-roll*d*17} ${end}Z`,g(0,1,0,end,jet,'#67fbff00'));c.restore();
    }
  }
  for(const [a,b,r] of engines){
    const len=(over?83:wing?39:57)*Math.sqrt(r/6)*(low?1:1+.074*Math.cos(t*37+a));
    c.save();c.translate(a,b);c.transform(1,0,-roll*.21,1,0,0);c.scale(r/6,len/60);
    if(!low&&!wing)Art.halo(c,0,13,20,63,jet);
    p('M-6 0H6L8 16L0 63L-8 16Z',g(0,0,0,61,snow,jet,jet+'aa',jet+'00'));
    p('M-4 0H4L3 12L0 41L-3 12Z',g(0,0,0,39,snow,'#eeffffec',jet+'22'));
    if(!low&&!wing){l('M-6 7Q0 10 6 7M-5 15Q0 18 5 15','#ffffffa0',1.3);o(0,0,9,2,snow)}c.restore();
  }
  Art.blit(c,chassis(i,wing),-82,-64,164,128,164*size);
  if(!wing&&!low&&(i===4||i===5))for(const d of [-1,1]){
    c.save();c.scale(d,1);
    if(i===4){
      c.translate(40,-32+2*Math.sin(t*4));c.rotate(.31);
      p('M0 -18L4 -5L0 9L-4 -5Z',jet,1,snow);l('M0 -15V6',snow,1.35);
    }else{
      c.translate(26,22);c.rotate(-.24-.15*Math.sin(5*t));
      const length=over?45:30;
      p(`M-3 -1Q-7 16 9 ${length}Q6 12 3 0Z`,g(0,0,0,length,m.core,jet,m.paint+'35'),1,'#ffec9a');
    }
    c.restore();
  }
  if(!wing&&i===2)for(const d of [-1,1]){
    c.save();c.translate(43*d,-3);c.scale(d,1.02);c.rotate(t*(over?17:6));
    for(let j=0;j<7;j++){c.rotate(tau/7);p('M3 -1Q9 -7 13 0L12 4Q8 0 3 3Z','#8aecff')}
    o(0,0,6,6,ink,1.3,jet);o(0,0,3.7,3.7,m.core);o(0,0,2.1,2.1,snow);c.restore();
  }
  if(!wing&&!low){
    for(const d of [-1,1])Art.halo(c,tip[0]*d,tip[1],12,2.3,snow);
    for(const [u,v,r] of engines){Art.halo(c,u,v,2*r,2*r,jet);Art.halo(c,u,v,3*r,.54*r,snow)}
    Art.halo(c,0,-21,13,2.4,'#efffff');
  }
  c.restore();
}
window.Aircraft={models,draw};
})();

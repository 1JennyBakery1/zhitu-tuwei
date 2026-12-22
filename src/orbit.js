/* 轨道外侧的碎岩、浮标。底部的反射色来自各星球的地平线。 */
(function(){
'use strict';
const {layer}=Art;
function rock(zone,id){
  return layer('rock'+zone+id,160,148,({c,shape:p,line:l,grad:g})=>{
    const tint=['#92cfff','#ff9db8','#66f5df'][zone],shade=['#243670','#51234e','#193a53'][zone];
    c.rotate(id*.34-.4);c.scale(.96,id===1?.78:.93);
    p('M-67 -17L-42 -55L9 -67L52 -46L69 -5L58 12L55 39L14 60L-21 55L-60 33Z',g(-39,-41,28,57,'#050e29',shade,tint),3,'#0d1735');
    p('M-67 -17L-42 -55L9 -67L26 -52L8 -33L-26 -30L-51 12L-60 33Z','#070e23');
    p('M-25 -31L8 -33L37 -8L12 19L-19 13L-30 0Z','#111534');
    p('M26 -51L52 -46L69 -5L46 -16L31 0L8 -33Z','#6883b34a');
    p('M-54 12L-29 -17L-23 5L-35 23L-18 50L-60 33Z',shade);
    p('M-35 23L-14 12L12 19L20 35L-2 43L-18 50Z','#182448');
    p('M49 0L66 -5L57 12L55 36L28 42L34 23Z',shade);
    l('M-28 52L14 60L50 41',tint,3);
  },1);
}
function marker(neon,rail){
  return layer('beacon-orbit'+neon+rail,150,244,({shape:p,line:l,grad:g,oval:o,ink})=>{
    // 间断的导向舵，亮面朝航道内侧。
    p('M-63 29L-39 -5L22 -107L42 -114L69 -49L63 -6L30 38L-18 100L-45 108L-57 89Z',g(0,-114,0,108,'#5475aa','#0d1434','#263665','#050f32'),7,'#030b23');
    p('M-63 29L-31 -19L22 -107L42 -114L7 -13L-36 47L-56 87Z',g(-15,-82,35,33,'#e2fcff','#829fdb','#263662','#7a9bdb'),3);
    p('M43 -103L61 -54L49 -19L24 -2Z',g(41,-62,59,-15,'#e1efff','#355387'));
    p('M-35 40L14 -16L49 -22L-20 74L-42 78Z',rail,4);
    p('M-53 35L-23 -13L14 -77L-15 5L-50 63Z',neon);
    l('M-48 36L-14 -21','#f6ffff',5);l('M-26 51L16 -3',neon,7);l('M-20 73L14 31','#96c1f3',3);
    l('M-42 89L-23 86','#ffb535',6);o(33,-72,6,6,'#fff');
  });
}
// 空间站的半环藏在地平线后，发光的轨道和分段装甲分别旋转。
function relay(tint,accent){
  return layer('relay-'+tint+accent,800,800,({c,shape:p,line:l,grad:g,ink})=>{
    const rim=g(0,-385,0,-290,'#d7ecff','#7583c2','#253361','#0b0c28','#4e71ad');
    for(let i=0;i<32;i++){
      c.save();c.rotate(i*Math.PI/16);
      p('M-37 -358L-25 -373H25L37 -358L31 -318H-31Z',rim,5,'#020921');
      p('M-32 -354L-23 -364H24L31 -354L28 -333H-28Z',ink,3);
      p('M-26 -351H26L23 -342H-24Z',i%4?accent:tint);l('M-19 -350H16',tint,2);
      l('M-26 -323H24',tint,5);l('M-28 -318H29','#e0ffff',2);
      if(!(i%4)){
        p('M-29 -358L-12 -395H12L29 -358L14 -306L0 -285L-14 -306Z',rim,6,ink);
        p('M-16 -358L0 -385L16 -358L0 -308Z',accent,4);l('M0 -363V-328','#fff',5);
      }
      c.restore();
    }
  },1);
}
window.Orbit={marker,rock,relay};
})();

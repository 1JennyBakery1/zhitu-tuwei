/* 星环守卫。普通机前端朝下，侧向装甲和炮舱按机型区分，母舰中心是实战瞄准点。 */
(function(){
'use strict';
const {layer,halo}=Art,white='#fffdea',tau=Math.PI*2;
function guard(kind){
  return layer('guard-'+kind,240,192,({c,ink,shape:p,oval:o,line:l,grad:g,orb,pair,lamp})=>{
    const tank=kind==='tank',dart=kind==='dart';
    const armor=tank?['#ffe992','#ffae26','#e36516','#862142']:dart?['#ffb4ef','#ff4687','#b21b64','#54174e']:['#efdfff','#ae9bff','#7054c5','#37296e'];
    const alloy=g(0,-67,0,59,...armor),dark=g(0,-49,12,58,'#526eab','#132445','#080f2a','#464972');
    pair(()=>{
      // 朝来机方向的喷口、短翼和侧舱。
      if(tank){
        p('M11 -39L42 -65L88 -62L107 -28L104 31L87 58L49 50L30 23Z',dark,10);
        p('M34 -40L53 -62H86L102 -28L98 9L74 24L39 7Z',alloy,6);
        p('M48 -51H79L92 -28H64L46 -10Z',armor[0]);
        p('M72 -21H101L97 4L73 18Z','#ef5b21');l('M90 -15V0','#fff5ae',6);
        p('M43 12L77 16L87 33V59L76 66H54L44 55Z',g(42,0,87,0,'#1e2850','#9eafce','#343559','#161937'),7);
        o(66,54,18,12,ink);o(66,54,12,6,'#ff333e');o(66,53,7,3,white);
        l('M58 -44H75M56 -34H73',ink,5);
      }else if(dart){
        p('M7 -25L46 -78L76 -66L109 -11L50 64L58 4L11 16Z',dark,9);
        p('M34 -22L47 -76L75 -64L104 -11L57 48L72 -12Z',alloy,5);
        p('M51 -69L75 -57L102 -11L72 -20Z','#ffc4dd');
        p('M86 -11L99 -10L60 44Z','#ff892b');l('M76 -11L71 9',white,5);
      }else{
        p('M9 -33Q71 -64 83 -31L110 23L99 45L49 20L17 29Z',dark,9);
        p('M24 -26L55 -43L76 -37Q89 -17 106 24L96 32L57 8L40 17Z',alloy,5);
        p('M52 -38L73 -32L101 20L87 12Z',armor[0]);
        p('M78 4L102 23L95 32L61 12Z','#ff6032');l('M70 -6L85 13',white,5);
      }
      p('M21 -15L29 -51L47 -58L59 -41L50 13L35 38L22 27Z',g(23,0,56,0,'#243456','#7686b5','#263157','#0a1437'),6);
      l('M35 -39L46 -43','#ff8c48',7);l('M40 -29L37 0','#ff3552',9);l('M39 -24L38 -10','#fffcef',4);
    });
    p('M-37 -20Q-32 -51 0 -51Q32 -51 37 -20L31 26L0 53L-31 26Z',alloy,9);
    p('M-29 -25Q0 -61 29 -25L0 -33Z',white);
    p('M-34 -9L0 0L34 -9L29 25L0 44L-29 25Z',dark,5);
    p('M-28 0L0 9L28 0L20 21L0 30L-20 21Z','#ff2f4d');
    p('M-21 6L0 13L21 6L14 16L0 21L-14 16Z','#fff6af');
    if(dart)p('M-14 32L0 38L14 32L0 78Z',alloy,5);
    if(tank){p('M-43 -23L-32 -62H32L43 -23L0 -5Z',alloy,6);l('M-26 -52H26',white,5);lamp(0,-28,10)}
  });
}
const palettes=[['#f4ecff','#b8b9ff','#6764d5','#392772','#211644'],['#ffefb8','#ffa356','#fc433b','#a62346','#45143e'],['#eaffff','#85f3ff','#1ca7ca','#264379','#091d40']];
function carrier(zone,open){
  return layer('carrier'+zone+open,568,340,({c,ink,shape:p,line:l,oval:o,grad:g,orb,pair,lamp})=>{
    const paint=palettes[zone],primary=g(0,-127,0,104,...paint),rim=g(0,-108,0,84,'#bddeff','#40538b','#182046','#071530','#545482');
    const accent=open?'#ff6432':'#ffb031',flare=open?'#fffca6':'#ff4661';
    const hot=g(0,-60,0,47,'#fff4ac','#ffb228','#ff3c1b','#861947');
    const vent='M-29 -42H29L34 16L24 46H-24L-34 16Z';
    pair(()=>{
      c.save();
      if(open){c.translate(9,-7);c.rotate(-.065)}
      if(zone===0){
        // 铁甲蝠鲼，弧形胸鳍、锯齿翼缘和双肩引擎。
        p('M24 -36Q105 -134 171 -102Q236 -70 262 45L238 30L229 67L192 44L176 78L118 47L45 60Z',rim,10);
        p('M45 -50L106 -92Q197 -150 253 25L201 -9L187 24L131 1L74 29Z',primary,6);
        p('M80 -72Q178 -160 235 -12L197 -49L169 -70L126 -80Z',paint[0]);
        p('M167 -94L206 -14L201 -9L187 24L177 17L183 -11L151 -90Z',accent);
        p('M208 -27L249 17L229 14L219 30L191 20Z',paint[3]);
        for(let j=0;j<3;j++){const x=137+j*16;l(`M${x} 15l7 24`,ink,11);l(`M${x} 15l5 17`,flare,5)}
      }else if(zone===1){
        // 赤潮蜂后，双层透明翼膜和尾针。
        p('M51 -26Q131 -151 250 -116Q283 -96 242 -33L167 10L231 61L211 114L127 83L61 35Z',rim,9);
        p('M82 -19Q134 -137 246 -110Q265 -98 230 -46L126 -1Z',g(88,-13,245,-119,'#b51b53','#ff365b','#ff9f2c','#fff2a4'),6);
        p('M94 8L163 23L222 64L204 104L128 75Z',primary,6);
        l('M131 -45L184 -86L234 -98L210 -63L150 -37ZM148 41L198 66L196 90L172 74Z','#ffebaa',5);
        p('M137 -61L167 -100L182 -105L166 -54L149 -12L115 -8Z',ink);
        p('M158 27L180 38L167 72L147 63Z',ink);
        p('M34 -66L101 -137L77 -66Z',hot,6);
      }else{
        // 寒星要塞，冰晶装甲和外伸的对称炮塔。
        p('M49 -54L100 -128L176 -115L240 -54L254 22L208 91L127 88L57 45Z',rim,9);
        p('M99 -72L137 -150L164 -82L215 -111L203 -34L263 -36L224 30L144 15Z',g(101,-110,222,29,paint[0],paint[1],paint[2],paint[4]),7);
        p('M109 -75L137 -146L134 -52L213 -106L173 -31L252 -33L168 -2Z','#cdffff');
        p('M127 4L179 -25L227 -19L238 49L197 107L156 68Z',primary,7);
        p('M145 38L181 12L223 16L210 58L181 77Z',rim,5);
        o(188,45,20,20,ink,5,paint[1]);lamp(188,45,12,flare);
        l('M171 90L163 110M188 103L174 124',paint[1],7);
      }
      // 侧面的排气管和发光涡轮。
      c.save();c.translate(104,-18);c.rotate(-.21);
      p('M-33 -70H32L43 -47L46 46L28 92H-24L-43 45L-47 -36Z',rim,7);
      p('M-33 -60H33L41 -27L-37 -31Z',primary,4);l('M-25 -48H26',paint[0],4);
      c.translate(0,34);p(vent,g(-34,0,33,0,paint[3],paint[1],paint[2],paint[4]),5);
      for(let j=0;j<3;j++){const y=14+j*9;l(`M-17 ${y}h34`,ink,7);l(`M-12 ${y}h24`,accent,3)}
      c.translate(0,-39);o(0,0,39,39,g(0,-39,0,36,paint[0],paint[2],paint[4]),7);o(0,0,30,30,ink,4);
      for(let j=0;j<8;j++){c.rotate(tau/8);p('M-6 -26L6 -25L11 -10L1 -11Z','#7385b0')}
      lamp(0,0,15,flare);c.restore();c.restore();
      if(open){p('M12 -18L58 -112L94 -142L85 -85L61 -12Z',hot,5);l('M45 -60L86 -132',white,4)}
      p('M5 -63L45 -108L88 -74L74 -8L62 66L27 117L19 73Z',rim,8);
      p('M27 -61L45 -101L78 -72L61 -21Z',primary,4);l('M42 -83L48 -91L66 -74',paint[0],4);
      p('M37 55L74 12L64 65L32 108Z',primary,4);l('M50 63L39 88',accent,6);
    });
    p('M-59 -48L-36 -90L0 -107L36 -90L59 -48L46 77L0 123L-46 77Z',primary,7);
    p('M-31 -84L0 -100L31 -84L0 -70Z',paint[0]);
    p('M-36 76L0 90L36 76L0 118Z',zone===1?hot:rim,4);l('M-20 86L0 101L20 86',flare,5);
    o(0,0,open?79:67,open?79:67,rim,8);o(0,0,open?70:59,open?70:59,ink,4,paint[0]);
    for(let i=0;i<12;i++){
      c.save();c.rotate(i*tau/12);if(open)c.scale(1.16,1.16);
      p('M-11 -55L10 -55L7 -43L-6 -43Z',i%3?paint[2]:accent);c.restore();
    }
    const r=open?46:38;
    o(0,0,r,r,orb(0,-5,r*1.13,white,'#ffd449','#ff5c1c','#fd2048','#8d1240'),5,accent);
    l(`M${-r*.7} -12Q0 ${-r*1.3} ${r*.7} -12`,white,3);
  });
}
// 机群按星域更换翼型。红色导流口和高亮机眼用来与玩家战机区分。
function winglets(kind,zone,open){
  return layer('foil-'+kind+zone+open,336,268,({c,pair,shape:p,grad:g,line:l,oval:o,lamp,ink})=>{
    const boss=kind==='boss',tank=kind==='tank';
    const palette=palettes[zone],core=open?'#ffdf46':'#ff3955';
    const edge=g(0,-107,0,92,...palette),metal=g(72,-89,115,72,'#93b6da','#29314c','#1d1045','#101137','#543383');
    if(boss)c.scale(.5,.5);
    pair(()=>{
      if(boss){
        if(zone===0){
          p('M81 -37L136 -142L281 -204L206 -105L313 -72L266 34L178 78Z',metal,10);
          p('M124 -117L273 -196L193 -105L234 -74L128 -44Z',edge,6);
          p('M168 -123L246 -173L203 -132L139 -90Z','#ffe26b');
          p('M228 -94L309 -75L268 -29L252 12L199 -29Z',edge,7);
          l('M261 -65L290 -71L267 -46','#ffdd42',7);
        }else if(zone===1){
          p('M93 -63Q117 -179 197 -211L186 -122L248 -169L227 -56L313 44L255 41L264 124L108 73Z',metal,11);
          p('M110 -64L191 -203L175 -124L220 -135L145 -50ZM190 13L246 29L253 110L176 68Z',edge,6);
          l('M136 -108L176 -171M226 51L245 90','#ffd75c',8);
        }else{
          p('M30 -70L76 -198L117 -126L202 -201L227 -105L298 -122L267 -32L321 25L261 60L233 137L87 57Z',metal,11);
          p('M48 -71L76 -182L100 -81L196 -192L213 -86L288 -115L236 -34L294 20L227 83L209 -18L141 -79Z',edge,6);
          p('M180 -93L195 -190L136 -98ZM231 -67L283 -112L249 -59ZM65 -110L76 -177L77 -100Z','#f4ffff');
        }
        if(open){
          p('M124 4L228 46L194 169L153 108L111 123Z',metal,9);
          p('M130 41L207 52L188 145L166 92L134 103Z',edge,7);
          l('M150 76L184 79L190 122',core,7);
        }
      }else{
        if(tank){
          p('M58 -4L82 -86L129 -72L140 26L96 80L68 53Z',metal,10);
          p('M78 -34L92 -78L122 -61L127 -17L102 -3Z','#ffbc2e',6);
          o(109,23,25,27,ink,6,'#e86233');lamp(109,26,18);
        }else if(kind==='dart'){
          p('M14 6L117 -66L126 5L45 97L70 19Z',metal,9);
          p('M100 -26L114 -54L113 6L58 75L74 29Z','#ff2d68',5);
          l('M103 2L75 43','#ffde8a',5);
        }else if(zone===0){
          p('M8 -16L82 -82L92 -39L135 22L89 76L86 42L40 -1Z',metal,10);
          p('M52 -27L77 -73L87 -31L125 25L98 58L94 34Z',edge,6);
          l('M95 -14L123 26L105 45',core,8);
        }else if(zone===1){
          p('M15 14L32 -64L133 -78L86 -20L137 8L102 64L75 21Z',metal,9);
          p('M47 -24L52 -52L123 -72L83 -29L105 23L64 7Z',edge,6);
          l('M70 -45L105 -60','#ffe969',6);
        }else{
          p('M9 -10L54 -86L64 -46L120 -68L94 -22L137 6L115 43L63 25L53 63Z',metal,9);
          p('M37 -22L53 -77L59 -37L111 -61L86 -21L133 6L83 10Z',edge,5);
          p('M65 -32L108 -57L79 -23Z',white);
        }
      }
    });
  });
}
function draw(c,e,g,x,y,w,low){
  const boss=e.kind==='boss',heavy=e.kind==='tank',open=e.open,scale=w/(boss?563:238);
  const sprite=boss?carrier(g.zone,!!open):guard(e.kind);
  const bank=low?0:boss?Math.cos(e.angle||0)*.06:.123*Math.cos((e.seed||0)+g.t*2.65);
  const hot=open?'#ff6d29':'#ff2154';
  c.save();c.translate(x,y);c.rotate(bank);c.scale(scale,scale);
  if(!low){
    c.save();c.globalAlpha*=.65;halo(c,0,17,boss?315:132,boss?144:86,'#030822');c.restore();
    for(const d of [-1,1]){
      c.save();c.translate(d*(boss?118:41),boss?-63:-45);c.rotate(.14*d);
      const f=(boss?1.4:1)*(.96+.09*Math.sin(g.t*27+d));
      halo(c,0,-11,32*f,64*f,hot);c.beginPath();c.moveTo(-13,0);c.lineTo(0,-40*f);c.lineTo(13,0);c.fillStyle='#ff7865bd';c.fill();c.restore();
    }
  }
  if(boss&&!low){
    // 双层磁环随装甲解锁加速。核心仍处于瞄准判定的正中心。
    c.save();c.rotate(g.t*(open?-.39:.14));
    for(let j=0;j<12;j++){
      c.rotate(tau/12);c.beginPath();c.arc(0,0,open?202:172,.05,.47);
      c.strokeStyle=hot+'4c';c.lineWidth=19;c.stroke();c.strokeStyle=hot;c.lineWidth=4;c.stroke();
      c.beginPath();c.arc(0,0,open?217:187,.12,.36);c.strokeStyle=j%2?white:palettes[g.zone][1];c.lineWidth=3;c.stroke();
    }
    c.restore();
  }
  const ext=boss?2:1;
  c.save();c.scale(1,low?1:1+.058*Math.cos(g.t*3+(e.seed||0)));
  Art.blit(c,winglets(e.kind,g.zone,!!open),-168*ext,-134*ext,336*ext,268*ext,w*1.22);c.restore();
  const sw=sprite.width/2,sh=sprite.height/2;
  Art.blit(c,sprite,-sw/2,-sh/2,sw,sh,w);
  if(e.flash>0){c.save();c.globalAlpha*=Math.min(.39,e.flash*5.5);c.globalCompositeOperation='lighter';Art.blit(c,sprite,-sw/2,-sh/2,sw,sh,w);c.restore()}
  if(boss){
    const lock=Math.abs(g.x-e.x)<(open?.29:.23),r=open?46:38;
    if(!low){c.globalAlpha=.52;halo(c,0,0,124,103,hot);c.globalAlpha=1;c.rotate(g.t*(open?2.7:1.35))}
    if(open){
      c.save();c.rotate(-g.t*(low?0:4));c.lineWidth=3.5;c.strokeStyle='#ffae36';
      for(let i=0;i<6;i++){
        c.rotate(tau/6);c.beginPath();c.arc(0,0,74,.12,.82);c.stroke();
      }
      c.restore();
    }
    c.strokeStyle=lock?'#fffadc':'#ffb03e';c.lineWidth=5;
    for(let j=0;j<4;j++){
      c.rotate(tau/4);c.beginPath();c.arc(0,0,r+3,.15,1.04);c.stroke();
      c.beginPath();c.moveTo(0,r-6);c.lineTo(0,r+12);c.stroke();
    }
    c.fillStyle=lock?'#fffef2':'#ff8332';c.beginPath();c.arc(0,0,lock?r*.54:r*.32,0,tau);c.fill();
    if(!low){
      c.rotate(-g.t*(open?2.7:1.35));
      halo(c,0,0,open?238:162,12,hot);halo(c,0,0,lock?123:66,7,'#fff8a9');
      for(let d of [-1,1]){halo(c,102*d,-22,53,16,hot);halo(c,102*d,-22,32,5,'#ffffff')}
    }
  }else if(!low){
    halo(c,0,15,75,18,hot);halo(c,0,13,52,5,'#fffee3');
    for(let d of [-1,1])halo(c,41*d,-52,14,43,'#ff3a58');
  }
  c.restore();
  if(!boss&&(heavy||e.hp<e.max)){
    const length=w*.54,top=y-w*(heavy?.39:.36),h=Math.max(2,w*.04);
    c.fillStyle='#040e2d';c.fillRect(x-length/2-1,top-1,length+2,h+2);
    c.fillStyle='#ffb836';c.fillRect(x-length/2,top,length*e.hp/e.max,h);
  }
}
window.FoeArt={draw};
})();

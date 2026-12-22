/* 栈桥侧灯、风帆、门架和水晶。画布以物件中心为原点，和赛道共用投影。 */
(function(){
'use strict';
const {layer}=Art;
function beacon(accent,light,sail){
  return layer('beacon'+accent+light+sail,184,sail?356:100,({c,shape:p,line:l,oval:o,grad:g,ink})=>{
    c.translate(-47,sail?178:50);
    const glass=g(0,-88,0,-21,'#faffff','#aedbf7','#5983b9','#1a3056');
    if(sail){
      // 风帆的桅杆和翼尖随赛段换色。
      p('M-6 -61L34 -325L44 -326L12 -58Z',g(0,-310,26,-90,'#e1f9ff','#233c69','#16224b'),5);
      p('M42 -320Q130 -291 125 -235L87 -103Q50 -134 12 -112Z',g(20,-318,112,-119,'#fffbe7',accent,accent,'#a62844'),5,'#293452');
      p('M43 -316Q96 -298 116 -269L45 -293L22 -139L36 -296Z','#fff2cd');
      p('M33 -217L82 -246L112 -209L104 -178L77 -212L28 -184ZM26 -174L77 -203L98 -175L90 -145L71 -169L22 -147Z','#fffdf2');
      p('M122 -260L89 -110L73 -120L110 -271Z','#70175a4a');
      l('M40 -333L36 -318',light,11);o(40,-334,6,5,'#fff');
    }
    p('M-39 -8L-32 -65L-18 -87H13L32 -62L41 -8L28 -2H-24Z',glass,4);
    p('M-35 -8L-28 -61L-19 -77H9L18 -62L27 -8Z','#152747');
    p('M-26 -19L-21 -59L-15 -71H4L10 -59L16 -19Z',g(0,-68,0,-16,light,light,'#266596'));
    p('M-18 -56L-14 -66H1L5 -56L7 -45H-19Z','#efffff');
    p('M-37 -13H27L40 -7L30 -1H-28Z',ink);l('M21 -56L27 -25',accent,5);
  },1);
}
function arch(accent,light,finish){
  return layer('arch'+accent+light+finish,940,608,({c,shape:p,line:l,oval:o,grad:g,pair,ink})=>{
    c.translate(0,300);
    const panel=g(0,-559,0,-432,'#e3fcff','#79acd3','#254977','#132348');
    const frame=g(0,-536,0,-435,'#254372','#0b1838','#112957');
    pair(()=>{
      p('M379 -8L393 -384L300 -475L370 -512L449 -433L451 -18L429 -3Z',g(375,0,449,0,'#142350','#6381a9','#e4faff','#346196','#1b2c55'),8);
      p('M380 -67L385 -315L418 -348L416 -82L399 -49Z',ink,4);
      l('M396 -87L402 -303',light,12);l('M395 -85L398 -236','#eaffff',4);
      p('M365 -13L373 -69L412 -94H451L462 -7Z',frame,6);l('M380 -34L385 -57H440',accent,10);
      p('M393 -345L286 -449L306 -478L423 -394L424 -308Z',g(367,-458,347,-353,'#fff','#6b80a1','#0a204a'),6);
      p('M395 -367L329 -431L362 -437L407 -394L408 -354Z',light);
      l('M373 -11L375 -365L303 -437',light,7);
    });
    p('M-451 -496L-414 -531L-91 -548H91L414 -531L451 -496L435 -436L90 -416H-90L-435 -436Z',panel,8);
    p('M-430 -490L-405 -518L-90 -535H90L405 -518L430 -490L420 -450L83 -431H-83L-420 -450Z',frame,6);
    pair(()=>{
      for(let i=0;i<6;i++)for(let j=0;j<2;j++)if((i+j)%2===0){c.fillStyle=finish?'#fff9da':light;c.fillRect(213+i*32,-510+j*32+i*1.35,32,32)}
      p('M75 -521L221 -520L191 -489H70ZM71 -481H172L143 -451H67Z',g(0,-522,0,-445,white,accent,'#ffab28'));
      l('M89 -425L423 -443',light,5);
    });
    if(finish){c.fillStyle=white;c.textAlign='center';c.textBaseline='middle';c.font='900 60px Microsoft YaHei,sans-serif';c.fillText('终 点',0,-483,160)}
    else{
      o(0,-486,86,86,g(0,-572,0,-400,'#fffee1','#ffc03d','#ee620f'),9);o(0,-486,71,71,frame,6);
      o(0,-486,60,60,g(0,-540,0,-429,'#1679b5','#0c376c'),4,light);
      p('M0 -536L15 -507L50 -502L25 -478L31 -444L0 -460L-31 -444L-25 -478L-50 -502L-15 -507Z',g(0,-530,0,-450,'#fff998','#ffbb05','#ff6204'),5,white);
      p('M0 -536V-486L-49 -502L-15 -507Z',white);
    }
  },1);
}
const white='#fffce9';
function gem(){
  return layer('sunstone',128,144,({c,shape:p,line:l,grad:g,orb})=>{
    c.fillStyle=orb(0,0,64,'#fff74b','#ffbf4080','#ffc31b00');c.fillRect(-64,-64,128,128);
    p('M-43 -14L-23 -44H23L43 -14L0 47Z',g(0,-44,0,47,'#fff9b0','#ffcb11','#ff7700'),8,'#9e4216');
    p('M-43 -14L-23 -44H23L43 -14L0 47Z','#fff394',4,white);
    p('M-39 -14H-19L0 41ZM21 -14H39L0 41Z','#fe7000');
    p('M-19 -14L0 41L19 -14Z',g(0,-10,0,38,'#ffba00','#fff358','#ff8b00'));
    p('M-38 -17L-23 -42L-17 -17ZM17 -17L23 -42L38 -17Z','#ffae00');
    p('M-16 -18L0 -40L16 -18Z','#fffef0');l('M-31 -16H32','#fffad8',3);
    p('M-20 -56L-17 -37L-2 -34L-17 -31L-20 -13L-23 -31L-38 -34L-23 -37Z','white');
  });
}
// 栈桥主梁。钢索、风翼和照明固定在外沿，内侧布置大面积透空。
function fin(accent,light){
  return layer('bridge-wing'+accent+light,386,660,({c,shape:p,line:l,grad:g,ink})=>{
    c.translate(-90,325);
    const chrome=g(100,-578,133,-22,'#fff','#c6faff','#5774ab','#293f74','#bde9ff','#324885');
    const paint=g(68,-510,91,-92,'#fff9a8','#ffb822',accent,accent,'#ac1c4a');
    p('M3 0L128 -342L75 -464L-73 -555L-14 -611L144 -555L250 -398L103 -5Z',g(100,-591,153,-3,'#83dfff','#24314e','#0c1740','#314178','#060f2e'),10);
    p('M0 -3L102 -343L58 -448L-78 -551L-37 -580L107 -491L177 -356L45 -3Z',chrome,6);
    p('M-63 -554L-38 -571L104 -480L157 -370L111 -423Z','#fffef3');
    p('M-38 -583L-3 -623L146 -563L240 -401L170 -306L190 -372L109 -502Z',paint,7);
    p('M-20 -586L-1 -610L135 -556L193 -468L118 -534Z','#fffce8');
    p('M-27 -553L78 -482L140 -369L25 -12L10 -13L114 -344L68 -454Z','#1b2b51');
    l('M13 -39L110 -347L59 -451L-56 -541',light,11);l('M14 -47L110 -347L61 -450L-55 -541','#fff',4);
    p('M75 -24L163 -305L258 -419L246 -314L128 -15Z',chrome,7);
    p('M88 -30L183 -303L246 -379L213 -257L117 -38Z',paint,4);
    p('M118 -128L181 -293L220 -332L180 -237Z',ink);l('M154 -208L192 -292',light,8);
    for(let i=0;i<4;i++){
      c.save();c.translate(88+i*9,-235-i*26);c.rotate(.303);
      p('M0 0L14 -10H39L29 1Z',i%2?light:'#ffffff');c.restore();
    }
    p('M-20 -4L0 -119L46 -181L83 -152L65 -68L139 -63L135 -5Z',chrome,8);
    p('M-4 -16L8 -110L51 -153L28 -18Z',ink);l('M12 -45L20 -105L37 -120',light,8);
    p('M91 -491L149 -529L188 -460L143 -419Z',ink,6);
    c.save();c.translate(142,-479);c.rotate(-.53);
    for(let i=-2;i<2;i++)for(let j=-2;j<2;j++)if((i+j)%2===0)c.fillStyle='#fff',c.fillRect(i*15,j*15,15,15);
    c.restore();l('M-62 -565L-19 -608','#fff9b9',8);
  },1);
}
// 折射在复合路面上的天光和橡胶印。只在创建时取样一次。
function tarmac(){
  return layer('bridge-surface',384,384,({c})=>{
    for(let i=0;i<2350;i++){
      const x=(i*161.895)%384-192,y=(i*i*22.753)%384-192;
      c.fillStyle=i%3?'#d1f7ff0c':'#03144318';c.fillRect(x,y,1+i%2,3+8*(i%4));
    }
  },1);
}
window.Bridge={gem,beacon,arch,fin,tarmac};
})();

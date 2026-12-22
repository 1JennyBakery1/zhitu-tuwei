/* 晴风帆湾。玩具机械、航标与码头设备。静态外壳只绘一次，灯、桨叶和转子独立运动。 */
(function(){
'use strict';
const {layer,halo}=Art,tau=2*Math.PI,white='#fffbe9';
function model(type){
  return layer('island-'+type,288,260,({c,ink,shape:p,line:l,oval:o,grad:g,orb,pair,lamp})=>{
    c.translate(0,116);
    const steel=g(-8,-156,22,-24,'#ffffff','#c5efff','#5e87b4','#26406d');
    const rubber=g(0,-116,0,0,'#365380','#0d2748','#0b142d');
    const enamel=(x,y,r)=>orb(x,y,r,'#fff4ac','#ff9d38','#ff502a','#e42938','#8e123a');
    const paint=(x,y,r)=>orb(x,y,r,'#c7f8ff','#6994c1','#3b497a','#24274c','#0b1130');
    function rivet(x,y,r=5){o(x,y,r,r,orb(x-2,y-3,r*1.7,white,'#9dc4e2','#475079'),3);l(`M${x-1} ${y+1}l2 -2`,ink,1.6)}
    function foot(x){c.save();c.translate(x,0);
      p('M-28 -5L-26 -20L-16 -32H16L26 -20L28 -5Q0 1 -28 -5',rubber,6);
      p('M-25 -20L-16 -32H16L25 -20Z',steel);l('M-19 -13H19','#6b89a8',3);c.restore()}
    function badge(x,y,k){c.save();c.translate(x,y);c.scale(k,k);
      p('M-6 -29Q0 -38 6 -29L35 18Q40 29 28 29H-28Q-40 29 -35 18Z',g(0,-29,0,27,'#fffed1','#ffd33f','#ff8d16'),8);
      l('M-27 16L-3 -24Q0 -29 3 -24L28 17',white,3);
      p('M-6 -11Q0 -15 6 -11L4 5H-4Z',ink);o(0,15,4.8,4.8,ink);c.restore()}
    switch(type){
    case 'shark':{
      const blue=g(0,-174,10,-40,'#ccfbff','#44caff','#1670e3','#153186','#080e2c');
      p('M-32 -146Q-15 -211 35 -223L33 -146Z',blue,8);p('M-23 -147Q-13 -193 26 -213L4 -148Z','#aeffff');
      p('M9 -169L32 -189V-174L9 -157Z','#ff542c');
      pair(()=>{
        p('M66 -121Q118 -108 132 -41L73 -58L64 -27L38 -45Z',blue,8);
        p('M82 -87L125 -48L75 -63Z','#e2feff');l('M88 -94L110 -76','#24ecff',6);
        o(82,-97,22,24,rubber,6);o(82,-97,17,18,steel,3);lamp(82,-97,10);
      });
      p('M0 -178Q85 -175 86 -97C86 -34 57 -12 0 -12C-57 -12 -86 -34 -86 -97Q-85 -175 0 -178',blue,8);
      p('M-80 -96Q0 -67 80 -96Q80 -11 0 -12Q-80 -11 -80 -96',g(0,-92,0,-11,'#dffaff','#f8ffff','#6e95c4'),5);
      p('M-66 -80Q0 -103 66 -80Q50 -28 0 -28Q-50 -28 -66 -80',g(0,-87,0,-28,'#060622','#6f103d','#ff3864'),6);
      pair(()=>{
        p('M0 -89L12 -67L21 -87L34 -65L43 -83L52 -66L62 -79Q39 -91 0 -89Z',white,3);
        p('M1 -31L12 -46L20 -33L31 -51L36 -38L50 -58L46 -45Q26 -26 1 -31Z',white,2);
        p('M13 -112L72 -139L78 -113L62 -98L29 -99Z',rubber,5);
        p('M23 -112L67 -129Q69 -94 35 -105Z','#ff4726');l('M35 -113L59 -121','#fff78d',6);
        l('M23 -123L65 -142','#acf4ff',5);l('M54 -146L36 -159L33 -148','#1470b9',4);
        l('M14 -62L10 -60','#ff90aa',3);rivet(57,-53,4);
      });
      p('M-19 -164L0 -173L19 -164L0 -124Z',steel,4);p('M-11 -162L0 -168L11 -162L0 -139Z','#f63b25');
      l('M-45 -155Q-37 -162 -29 -163','#fff',5);break;
    }
    case 'squid':{
      const violet=orb(-20,-157,119,'#ffddff','#f473ff','#a532fb','#5722b9','#281864');
      pair(()=>{
        for(let j=0;j<2;j++){
          const d=j?'M22 -76C94 -66 56 -4 19 -19Q2 -26 22 -42':'M55 -96C76 -52 114 -24 117 -77Q114 -96 103 -80';
          l(d,ink,41);l(d,g(0,-91,0,-7,'#6227bb','#f257ef','#9322de'),29);l(d,'#ffafff',5);
        }
        for(const [x,y] of [[88,-47],[108,-50],[55,-33],[41,-18]])o(x,y,6,6,'#fff4ab',3,'#c0319d');
      });
      p('M-70 -106C-79 -236 79 -236 70 -106Q83 -56 0 -50Q-83 -56 -70 -106',violet,8);
      p('M-52 -151Q-34 -196 8 -188Q-23 -181 -35 -163Z','#fff0fe');
      pair(()=>{l('M40 -161L54 -154M44 -149L57 -140','#ffb343',6);o(64,-110,15,24,rubber,5);l('M67 -120V-103','#31faff',7)});
      p('M-59 -114Q-54 -153 0 -142Q54 -153 59 -114C63 -61 -63 -61 -59 -114Z',rubber,6);
      pair(()=>{p('M9 -111L43 -125Q40 -88 14 -98Z','#ff348e');l('M18 -108L36 -115','#fff7c7',8)});
      o(0,-67,21,19,steel,5);o(0,-67,13,12,ink);lamp(0,-67,9);break;
    }
    case 'frost':{
      function prism(x,y,k,a,pink){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);
        const cut=pink?['#fff3ff','#ff75de','#a240eb','#463cb9']:['#efffff','#56f8ff','#197aff','#3235c2'];
        p('M-39 -29L-46 -151L0 -216L46 -151L39 -29L0 -5Z',g(-23,-195,38,-43,...cut),8);
        p('M0 -212L19 -135L-43 -150Z',cut[0]);p('M0 -212L43 -150L20 -135Z',cut[1]);
        p('M20 -135L43 -150L36 -30L0 -8Z',cut[3]);p('M-43 -150L-15 -114L0 -8L-36 -30Z',cut[2]);
        p('M-28 -107L16 -134L10 -93L-22 -53Z','#ffffff74');l('M-40 -149L19 -134L40 -149M19 -133L0 -12',white,4);c.restore()}
      prism(21,-2,.83,.46,true);prism(-15,-3,.8,-.49,true);prism(0,1,1,.01,false);
      pair(()=>{prism(48,-13,.48,.87,false);prism(7,-7,.48,.51,true)});
      p('M-115 -16L-80 -40L-24 -29L0 -42L25 -25L76 -38L118 -17L77 -3H-73Z',rubber,6);badge(0,-47,.83);break;
    }
    case 'magma':{
      const lava=g(0,-199,0,-11,'#fff386','#ffbb16','#ff5a14','#e52d26','#b52d2a');
      p('M-89 -60Q-116 -106 -80 -174L-61 -145Q-65 -181 -28 -214L-8 -168L42 -222L47 -149L83 -181Q74 -148 98 -112Q108 -74 87 -60Z',lava,7,'#b82333');
      p('M-87 -83L-80 -141L-55 -124L-31 -183L-12 -141L33 -193L31 -130L62 -149L89 -88Z','#fff27a');
      p('M-89 -94L-53 -151L3 -164L60 -138L87 -92L72 -34L19 -9L-43 -17L-82 -53Z',lava,9);
      p('M-98 -110L-50 -168L-6 -176L-34 -116L-65 -97ZM10 -171L65 -150L96 -110L51 -102L2 -138ZM-95 -95L-48 -78L-59 -44L-75 -35L-92 -60ZM94 -96L57 -78L44 -54L67 -28L89 -49ZM-58 -26L-28 -52L7 -45L32 -54L56 -22L17 -5L-32 -12Z',g(0,-169,0,0,'#a9525a','#381e49','#140f2b'),6);
      p('M-21 -109L-6 -126L38 -98L30 -68L-4 -56L-39 -76Z','#4b1e40',6);
      p('M-10 -112L19 -101L5 -90L19 -85L-15 -63L-6 -84L-23 -89Z','#ffea4c');
      l('M-65 -105L-40 -114L-14 -159M17 -160L49 -134M68 -78L76 -85M-82 -73L-66 -65','#ff9052',5);break;
    }
    case 'puffer':{
      c.translate(0,-108);
      for(let j=0;j<10;j++){
        c.save();c.rotate(j*tau/10);p('M-24 -68L0 -113L24 -68Z',enamel(-7,-99,43),7);p('M-6 -93L0 -109L6 -88Z',white);c.restore();
      }
      o(0,0,81,80,orb(-22,-66,129,'#fffba8','#ffc72d','#ff7619','#d73635'),8);
      p('M-72 22Q0 -5 72 22Q56 78 0 78Q-56 78 -72 22',g(0,11,0,79,white,'#ffdb83','#ff9860'),4,'#ab4032');
      pair(()=>{
        p('M64 -2Q98 -47 119 -16L106 0L116 17Q85 40 68 9Z',enamel(103,-26,66),6);
        l('M84 -4L104 -17M86 5L103 12','#ffd851',4);
        p('M8 -29L55 -44Q62 -2 35 -3Q12 0 8 -29',white,7);o(25,-17,10,11,ink);o(27,-21,4,4,white);
        o(56,8,9,6,'#f93c35');o(35,-54,7,5,'#ee6516');o(17,-65,4,4,'#ef651a');
      });
      o(0,22,28,23,enamel(-10,4,40),6);o(0,21,15,11,ink);l('M-14 10L-7 7','#ffef9b',4);break;
    }
    case 'blade':{
      c.translate(0,-116);
      for(let i=0;i<4;i++){
        c.save();c.rotate(i*Math.PI/2);
        p('M-31 -19Q-16 -105 82 -83L37 -56L43 -31L20 -5Z',g(0,-83,0,-12,'#defaff','#398bd5','#232c58','#100c31'),7);
        p('M-26 -31Q-9 -101 78 -82L53 -70Q2 -69 -9 -29Z','#fe3876');l('M-13 -53Q11 -84 55 -82','#fffaaa',4);
        p('M0 -33L18 -58L30 -53L26 -36L15 -18Z','#080f36',4);l('M15 -38L21 -49','#38fcff',5);c.restore();
      }
      o(0,0,40,40,steel,7);o(0,0,31,31,rubber,5);lamp(0,0,21,'#ff155b');break;
    }
    case 'tesla':{
      foot(-65);foot(65);
      p('M-95 -14L-75 -64L-40 -75L-22 -166H22L40 -75L75 -64L95 -14Z',steel,8);
      for(let i=0;i<4;i++){
        const y=-72-22*i;o(0,y,48-i*3,11,rubber,6);o(0,y-5,44-i*3,7,g(-46,0,46,0,'#552aff','#d5ffff','#b962fe','#6823ed'),3);
      }
      p('M-86 -22L-68 -56H68L86 -22Z',rubber,6);pair(()=>{l('M28 -35H61','#ff355b',7)});badge(0,-47,.72);
      o(0,-170,47,47,rubber,6);o(0,-170,39,39,orb(-7,-184,62,'#fffaff','#ed69ff','#7933ff','#170772'),4,'#9affff');
      p('M2 -201L-22 -165H-5L-10 -140L24 -177H6L17 -201Z','#fffec6',3,'#ff36af');break;
    }
    case 'train':{
      pair(()=>{foot(71);p('M51 -26V-164L80 -176L102 -154V-18Z',rubber,7);l('M85 -151V-81','#ff4329',12)});
      p('M-95 -52L-76 -181L-50 -205H50L76 -181L95 -52Z',enamel(-31,-181,142),8);
      p('M-71 -95L-57 -158L-43 -170H43L57 -158L71 -95L0 -81Z',g(-32,-176,16,-91,'#042647','#247cbd','#08163e','#060b25'),6);
      p('M-61 -124L-53 -156L-44 -163H14L-43 -117ZM-24 -119L27 -164H41L-9 -116Z','#b2ffff5c');l('M0 -165V-95',ink,6);
      p('M-115 -9L-95 -88L0 -73L95 -88L115 -9L0 -4Z',rubber,7);
      pair(()=>{p('M12 -17L32 -65L99 -74L108 -18Z',enamel(73,-71,69),4);
        l('M17 -20L38 -60M48 -20L67 -62M78 -20L94 -60',ink,14);
        p('M27 -97L84 -115L83 -90L36 -81Z',white,6);l('M45 -94L76 -104','#6ffffd',6)});
      l('M-36 -185H36',white,5);lamp(0,-181,13);badge(0,-52,.91);break;
    }
    case 'crab':{
      // 夸张的钳子和短腿包住一体式面罩，远处也能看见两只眼睛。
      pair(()=>{
        for(const [x,y] of [[103,-26],[83,-10],[54,-3]]){
          c.save();c.translate(x,y);
          p('M-48 -13L-17 -38Q-7 -40 -3 -26L2 -2L-9 0L-21 -16L-40 -9Z',enamel(-20,-35,41),7);
          p('M-12 -12L-1 -16L2 -2L-8 0Z',ink);c.restore();
        }
        l('M48 -62Q93 -54 91 -96',ink,35);l('M48 -62Q93 -54 91 -96','#4c6080',23);
        o(91,-77,13,13,'#ffc347',5);rivet(91,-77,6);
        p('M81 -92Q45 -106 62 -152L83 -129Q94 -146 88 -178C138 -154 131 -94 100 -89Z',enamel(85,-154,70),7);
        p('M84 -99Q120 -106 119 -142Q131 -99 101 -90Z','#b51d37');
        l('M97 -164Q111 -153 114 -139','#ffdf89',6);o(112,-142,3,6,'white');
        l('M65 -136Q62 -126 68 -116','#ffbc3b',4);
      });
      p('M-74 -85C-67 -151 67 -151 74 -85Q89 -19 0 -19Q-89 -19 -74 -85',enamel(-20,-132,110),8);
      p('M-63 -95Q-30 -131 42 -110Q6 -144 -35 -124Z','#ffcf74');
      p('M-68 -58Q0 -30 68 -58Q61 -18 0 -19Q-60 -20 -68 -58','#a21736');
      p('M-62 -85Q-62 -106 -42 -105L0 -97L42 -105Q62 -106 62 -85Q60 -52 0 -52Q-60 -52 -62 -85',g(0,-101,0,-50,'#132749','#030f28','#14294a'),7,'#812134');
      l('M-58 -74C-45 -43 45 -43 58 -74','#ff9160',4);
      pair(()=>{p('M10 -84L48 -96Q44 -66 16 -73Z','#ff491d');p('M12 -84L44 -92Q36 -74 17 -77Z','#fff693');l('M24 -85L38 -89',white,4);
        l('M12 -117Q34 -119 44 -110','#ffefb7',4);rivet(50,-45,4.5)});
      p('M-25 -38Q0 -31 25 -38L15 -22H-15Z',rubber,4);l('M-12 -31H12','#ffac33',4);break;
    }
    case 'drone':{
      pair(()=>{
        p('M40 -70L73 -55L80 -27L66 -25L51 -45L29 -44Z',rubber,6);
        l('M61 -51L70 -35','#51edff',5);l('M25 -101L76 -128',ink,34);l('M26 -105L76 -132','#728abc',22);
        p('M53 -140Q79 -151 104 -140L98 -105Q80 -95 59 -105Z',g(55,0,103,0,'#392875','#8a77ff','#c1c8ff','#5a49b2','#273864'),6);
        o(79,-139,26,9,'#bcddff',4);o(79,-139,19,6,ink);l('M61 -111Q77 -105 96 -111','#ff507d',6);
        p('M64 -100H94L88 -90H70Z','#42e4ff',4);o(79,-144,9,9,'#ff7759',4);
      });
      p('M-68 -84C-75 -171 75 -171 68 -84Q62 -39 0 -35Q-62 -39 -68 -84',orb(-20,-142,107,'#ffffff','#b79eff','#9964fa','#4f3eaf','#1c2145'),8);
      l('M-51 -120Q-23 -149 20 -137','#e3ecff',6);
      p('M-63 -101Q0 -128 63 -101L57 -73Q0 -54 -57 -73Z',rubber,4);
      pair(()=>{l('M45 -94L55 -91','#ff4265',6);l('M45 -85L52 -83','#ffae41',3)});
      o(0,-89,39,39,g(0,-130,0,-50,white,'#92b7da','#22334c'),6);o(0,-89,32,32,ink);o(0,-89,26,26,orb(-5,-96,36,'#ffc542','#ff354e','#cf175a','#5a1449'),3);
      o(0,-89,15,15,'#fff26a');o(0,-89,11,11,white);o(-13,-104,5,5,'white');l('M-13 -44H13','#46e4ff',4);break;
    }
    case 'mine':{
      c.translate(0,-115);
      for(let i=0;i<8;i++){
        c.save();c.rotate((i+.5)*tau/8);
        p('M-22 -72L-15 -94L-11 -106Q0 -114 11 -106L15 -94L22 -72Z',g(-19,0,19,0,'#263453','#d5f5ff','#6583ac','#20243f'),7);
        p('M-16 -95L-11 -106Q0 -114 11 -106L16 -95Q0 -90 -16 -95',enamel(-6,-107,25),4);
        l('M-10 -86L-11 -80',white,3);c.restore();
      }
      o(0,0,85,85,paint(-31,-64,149),8);l('M-72 -34Q-47 -81 -2 -80','#dbf6ff',4);
      o(0,1,65,65,g(0,-65,0,68,'#373156','#101534','#556789'),5);
      for(let i=0;i<8;i++){c.save();c.rotate(i*tau/8);l('M-13 -57Q0 -61 13 -57',i%2?'#ff8d28':'#ff4553',7);c.restore()}
      o(0,1,48,48,orb(-13,-25,72,'#ff9f74','#ff3462','#c30040','#5a1132'),7);
      l('M-33 1Q-14 -48 23 -31','#ffffffad',4);
      l('M-17 -16L17 18M17 -16L-17 18','#941039',18);l('M-17 -17L17 17M17 -17L-17 17',white,12);break;
    }
    case 'wheel':{
      c.translate(0,-104);
      o(0,0,101,101,paint(-17,-96,146),7);
      for(let i=0;i<16;i++){
        c.save();c.rotate(i*tau/16);
        p('M-18 -81L-11 -99Q0 -103 21 -98L13 -80Z',g(-13,-98,13,-75,'#9ebdd4','#3f5873','#202f53','#081833'),4);
        l('M-7 -97L11 -96','#91a2b5',2.6);c.restore();
      }
      o(0,0,75,75,g(0,-74,0,75,'#ffc932','#f56d17','#963116'),5);o(0,0,63,63,rubber,5);
      for(let i=0;i<5;i++){
        c.save();c.rotate(i*tau/5);
        p('M-22 -54Q-19 -26 -3 -11L15 -17Q-1 -37 8 -58Z',g(-20,-47,13,-26,'#ff7d22','#ffdb4e','#fc5d10'),5);
        l('M-18 -50Q-15 -32 -6 -26',white,3);c.restore();
      }
      o(0,0,29,29,g(0,-29,0,29,'#edfdff','#45648b'),5);o(0,0,22,22,ink);lamp(0,0,14);break;
    }
    case 'cones':{
      function buoy(x,y,k){c.save();c.translate(x,y);c.scale(k,k);
        p('M-57 -5L-56 -23L-39 -38H39L56 -23L57 -5Q0 4 -57 -5Z',rubber,6);
        p('M-56 -23L-39 -38H39L56 -23Q0 -13 -56 -23',steel);
        p('M-45 -29L-13 -153Q0 -165 13 -153L45 -29Q0 -11 -45 -29Z',g(-43,0,39,0,'#bc1e24','#fc4b14','#ff962c','#ff6413','#cf2329'),6);
        p('M-20 -126Q0 -119 20 -126L26 -102Q0 -92 -26 -102ZM-32 -79Q0 -68 32 -79L38 -55Q0 -39 -38 -55Z',g(-34,0,37,0,'#a8d3e6',white,'#fff9eb','#80aace'));
        l('M-9 -144L-34 -34','#fff5c57d',6);l('M-39 -12H39','#ff9930',4);
        o(0,-153,12,5,'#ffce43',3);lamp(0,-159,11);c.restore()}
      buoy(-69,-20,.79);buoy(69,-20,.79);buoy(0,0,1.06);break;
    }
    case 'crate':{
      // 可见侧板和盖板由 draw 依据相机方向绘制。
      p('M-96 -151L-80 -167H80L96 -151V-15L81 -2H-81L-96 -15Z',g(0,-167,0,-2,'#ffe892','#f99a20','#d4621d','#9e351d'),7);
      p('M-79 -137L-67 -149H67L79 -137V-31L67 -19H-67L-79 -31Z',g(0,-148,0,-19,'#82311d','#cc5016','#f19026'),5,'#7d301f');
      for(let i=-57;i<=57;i+=28.5){l(`M${i} -138v107`,'#ae461c',9);l(`M${i+2} -138v107`,'#ffb548',3)}
      pair(()=>{
        l('M-72 -140L69 -29','#833322',26);l('M-72 -142L69 -31','#ffb630',17);l('M-68 -146L70 -37','#ffe482',4);
        for(const y of [-166,-42]){c.save();c.translate(95,y===-42?-2:y);if(y===-42)c.scale(1,-1);p('M-41 0H-15L0 15V40H-16L-41 19Z',g(-20,0,-9,38,white,'#5685aa','#263856'),5);rivet(-16,16,7);c.restore()}
      });
      p('M0 -141L54 -87L0 -33L-54 -87Z',rubber,5);badge(0,-91,1);break;
    }
    case 'grid':{
      p('M-84 -157H84V-24H-84Z',g(0,-158,0,-23,'#ff7553d9','#cb00569c','#ff336eda'),4,'#f32751');
      for(let j=-132;j<-24;j+=32)for(let i=-76;i<76;i+=37){const x=i+(j%64===-4?0:18.5);if(x<71)l(`M${x-18} ${j}l9 -16h18l9 16 -9 16h-18Z`,'#ffd4b966',2)}
      for(const y of [-151,-91,-31]){let d=`M-89 ${y}h178`;l(d,'#ff1865',18);l(d,'#ff9292',10);l(d,white,4)}
      pair(()=>{foot(91);
        p('M73 -21V-159L84 -176H102L112 -159V-21Z',g(73,0,112,0,'#5869a2','#defaff','#7188ac','#283558'),6);
        for(let y of [-152,-92,-32]){c.save();c.translate(91,y);p('M-26 -14H17L23 -8V14H-26Z',rubber,5);l('M-20 -4H15','#ff3658',9);l('M-19 -6H9','#ffda99',3);c.restore()}
        lamp(92,-174,12)});
      p('M-46 -93L-22 -133H22L46 -93L22 -53H-22Z',rubber,6,'#ffdfb2');badge(0,-96,.92);break;
    }
    case 'barrier':{
      pair(()=>{foot(77);p('M65 -23V-142H89V-23Z',steel,6);lamp(77,-143,14)});
      p('M-112 -110L-101 -124H101L112 -110V-56L101 -42H-101L-112 -56Z',g(0,-124,0,-38,white,'#87a0b7','#16284f'),7);
      p('M-105 -107L-97 -116H97L105 -107V-65L97 -55H-97L-105 -65Z',g(0,-116,0,-56,'#ff7756','#f93023','#b60e2e'),4);
      for(let x=-98;x<60;x+=43)p(`M${x} -56l25 -59h20l-25 59Z`,g(0,-115,0,-55,white,'#fefbda','#b1c3cf'));
      p('M74 -56L97 -110L104 -105V-84L93 -56Z','#d2dad7');l('M-95 -111H94','#ffffffa0',4);o(0,-87,43,43,rubber,6);badge(0,-92,.95);break;
    }
    }
  });
}
function draw(c,type,x,y,k,t,low,view=0){
  const img=model(type),hover=low?0:Math.sin(t*4.1);
  c.save();c.translate(x,y);c.scale(k*.01,k*.01);c.lineCap=c.lineJoin='round';
  const shadow=layer('occlusion',288,64,({c,orb})=>{
    c.scale(1,.22);c.fillStyle=orb(0,0,143,'#03071de6','#031336b8','#03163876','#03123400');c.fillRect(-144,-144,288,288);
  },1);
  c.drawImage(shadow,-151,-32,302,52);
  // 所有活动部件都围绕本车道的投影原点变化，轻量模式保留清晰的静态剪影。
  if(type==='shark'||type==='squid'){
    c.translate(0,hover*6);c.rotate(hover*.037);
    if(!low)for(const d of [-1,1]){
      const col=type==='shark'?'#24faff':'#ff37db';
      halo(c,58*d,-22,61,37,col);
      for(let i=0;i<5;i++){
        const u=(i*.2+t*1.9)%1;c.fillStyle=i%2?col:'#c2ffff';
        c.fillRect(d*(48+u*65),-22-24*Math.sin(u*3.14)-i*3,6,9-u*8);
      }
    }
  }
  if(type==='puffer'){c.translate(0,-108);c.scale(1+hover*.055,1-hover*.04);c.translate(0,108)}
  if(type==='blade'){c.translate(0,-116+hover*5);if(!low)c.rotate(4.1*t);c.translate(0,116)}
  if(type==='magma'&&!low){
    halo(c,0,-79,158,160,'#ff5410');
    for(let i=0;i<12;i++){
      const u=(t*1.45+i*.37)%1;c.fillStyle=i%2?'#ff572c':'#fff673';
      c.fillRect(Math.sin(i*7.8)*(78+32*u),-81-u*150,7*(1-u),17*(1-u));
    }
  }
  if(type==='crate'){
    const side=Math.min(22,Math.abs(view)*7);c.save();c.scale(view<0?-1:1,1);
    const {shape:p,line:l,grad:g}=Art.tools(c);
    p(`M66 -166H82L96 -153V-17L${94+side} -32V-160L${79+side} -178H-70L-93 -154Z`,'#79342b',6);
    p(`M-91 -155L${-80+side} -178H${79+side}L${94+side} -160L96 -145Z`,g(0,-178,0,-150,'#ffcf60','#fff4ad','#e98832'));
    if(side>7)l(`M${96+side*.47} -135V-52`,'#c76c27',side*.45);c.restore();
  }
  if(type==='wheel'){c.translate(0,-104);if(!low)c.rotate(t*3.3);c.translate(0,104)}
  if(type==='crab'&&!low){c.translate(Math.sin(t*7)*3,0);c.scale(1,1+.022*Math.sin(11*t))}
  if(type==='mine')c.translate(0,hover*5);
  if(type==='drone'){
    c.translate(0,hover*7);
    for(let d of [-1,1]){
      c.save();c.translate(79*d,-94);c.globalAlpha*=.78;
      halo(c,0,17,19,39,'#45fffe');c.fillStyle='#dbffff';c.fillRect(-6,1,12,13+hover*4);c.restore();
    }
  }
  Art.blit(c,img,-144,-246,288,260,k*2.88);
  if(!low){
    if(type==='blade'||type==='tesla'||type==='grid'){
      const {line}=Art.tools(c),phase=Math.floor(t*11);
      if(type==='blade'){
        for(let i=0;i<4;i++){
          const a=i*Math.PI/2;c.beginPath();c.arc(0,-116,114,a,a+.93);
          c.lineWidth=5;c.strokeStyle='#ff396fa9';c.stroke();
        }
      }else for(const d of [-1,1]){
        let path=type==='tesla'?'M0 -174':'M0 -92';
        for(let j=1;j<=7;j++){
          const x=d*(type==='tesla'?45+11*j:12*j),y=(type==='tesla'?-184+j*16:-92-d*j*8)+19*Math.sin(phase*3+d*j*27);
          path+=`L${x} ${y}`;
        }
        line(path,'#cd50ff85',11);line(path,'#fff6ff',3.5);
      }
    }
    if(type==='frost'||type==='train')for(const d of [-1,1]){
      const x=d*(type==='train'?57:28+hover*19),y=type==='train'?-97:-133+d*29+hover*27;
      halo(c,x,y,43,31,'#49ffff');halo(c,x,y,47,6,'#ffffff');halo(c,x,y,5,24,'#ffffff');
    }
    if(type==='shark')for(const d of [-1,1])halo(c,48*d,-116,43,8,'#ff6b22');
  }
  if(type==='drone')for(const d of [-1,1]){
    c.save();c.translate(d*79,-148);const r=low?47:16+Math.abs(Math.cos(27*t))*31;
    c.fillStyle='#a6edff91';c.beginPath();c.ellipse(0,0,50,6,0,0,tau);c.fill();c.fillStyle='#142747';c.fillRect(-r,-4,2*r,8);c.fillStyle='#d3ffff';c.fillRect(-r,-3,2*r,3);
    c.fillStyle='#ff9040';c.beginPath();c.arc(0,-1,6,0,tau);c.fill();c.fillStyle=white;c.fillRect(-3,-5,5,2);c.restore();
  }
  if(type==='grid'&&!low){const y=-146+(t*116)%110;c.fillStyle='#fff5fd9e';c.fillRect(-65,y,23,4);c.fillRect(42,y,23,4)}
  if(!low){
    c.globalAlpha*=.35+.23*Math.cos(t*6);
    if(type==='barrier'||type==='grid')for(let d of [-1,1])halo(c,d*(type==='grid'?92:77),type==='grid'?-174:-143,38,32,'#ff7234');
    if(type==='drone'||type==='mine')halo(c,0,type==='mine'?-115:-89,61,45,'#ff4433');
  }
  c.restore();
}
// 从被撞的原物件中切出四块外壳，沿接触点两侧飞散。只在最初的 0.28 秒绘制。
function shatter(c,type,x,y,k,age){
  if(age>=1)return;
  const img=model(type),out=1-(1-age)**3;
  c.save();c.translate(x,y);c.scale(k*.01,k*.01);c.globalAlpha=(1-age)**1.4;
  for(const d of [-1,1])for(const row of [-1,1]){
    const u=d*63,v=row*54;
    c.save();
    c.translate(u+d*out*(row>0?121:87),v-117+out*(row*72-72)+age*age*135);
    c.rotate(d*out*(row>0?1.42:-.91));c.translate(-u,-v);
    c.beginPath();c.moveTo(0,0);c.lineTo(d*144,d*23);c.lineTo(d*144,row*130);c.lineTo(-row*19,row*130);c.closePath();c.clip();
    c.drawImage(img,-144,-130,288,260);c.restore();
  }
  c.restore();
}
window.ObstacleArt={draw,shatter};
})();

/* 海岛跑酷障碍。图案在首次出现时绘制到小画布，之后只做透视缩放和局部动画。 */
(function(){
'use strict';
const atlas=new Map(),ink='#101d3f',snow='#fff9e8',tau=Math.PI*2;
function sprite(type){
  if(atlas.has(type))return atlas.get(type);
  const img=document.createElement('canvas');img.width=384;img.height=360;
  const c=img.getContext('2d');c.scale(1.5,1.5);c.translate(128,type==='mine'||type==='wheel'?120:230);c.lineJoin=c.lineCap='round';
  function paint(path,fill,w,stroke){
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(w){c.strokeStyle=stroke||ink;c.lineWidth=w;c.stroke(path)}
  }
  function shape(d,f,w=4,s){paint(new Path2D(d),f,w,s)}
  function disk(x,y,rx,ry,f,w=0,s){const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,tau);paint(p,f,w,s)}
  function line(d,f,w){shape(d,null,w,f)}
  function coat(y,h,...colors){const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g}
  function pair(fn){fn();c.save();c.scale(-1,1);fn();c.restore()}
  function lamp(x,y,r){disk(x,y,r+3,r+3,'#6e1737',3);disk(x,y,r,r,'#ff3248');disk(x-1,y-2,r*.62,r*.56,'#fff8c4')}
  function warning(x,y,k){
    c.save();c.translate(x,y);c.scale(k,k);
    shape('M0 -26L30 22H-30Z','#ffeb57',4);line('M0 -10V4',ink,7);disk(0,13,3.8,3.8,ink);c.restore();
  }
  const steel=coat(-165,110,'#ebffff','#84add6','#40557e','#25375d');
  const red=coat(-132,110,'#ffba42','#ff6531','#ef2c36','#911733');
  switch(type){
    case 'crab':{
      // 双钳、关节腿和发光的目镜。
      pair(()=>{
        for(const [x,y] of [[90,29],[68,9],[41,4]]){
          const leg=`M33 -52L${x-9} ${-y-13}L${x} ${-y}`;
          line(leg,ink,21);line(leg,'#f15a33',12);disk(x-9,-y-13,7,7,'#ffbb45',3);
        }
        line('M49 -61L85 -74L93 -106',ink,22);line('M49 -61L85 -74L93 -106','#596583',13);
        shape('M80 -87Q55 -105 70 -138L86 -118L96 -155Q135 -123 113 -96Q100 -82 80 -87Z',red,5);
        line('M102 -140Q118 -121 111 -110','#ffdd6b',5);
        disk(89,-82,10,10,'#ffbd4a',4);disk(89,-82,4,4,ink);
      });
      shape('M-70 -61L-61 -97Q-44 -122 0 -118Q47 -120 61 -97L70 -61L51 -28L19 -18H-19L-51 -28Z',red,5);
      line('M-48 -102Q0 -124 48 -102','#ffda78',5);
      shape('M-56 -83L-43 -96L0 -88L44 -96L56 -83L48 -57L22 -49H-22L-48 -57Z','#0c2447',3);
      pair(()=>{shape('M8 -70L43 -84L37 -65L15 -62Z','#ff3544',0);line('M16 -70L34 -76','#fff1ab',5)});
      for(let x=-16;x<=16;x+=8)line(`M${x} -38v8`,'#631132',4);
      break;
    }
    case 'drone':{
      pair(()=>{
        line('M37 -86L76 -106V-141',ink,18);line('M37 -86L76 -106V-141','#687ec0',10);
        shape('M51 -128L57 -151H98L105 -128L96 -107H60Z',steel);
        line('M58 -123H98','#fc3346',8);disk(78,-153,10,8,'#ffc13b',3);
        shape('M40 -69L72 -64L64 -33H46L46 -51L28 -57Z','#493f96');
        line('M51 -41H62','#44f5ff',5);
      });
      shape('M-64 -97L-43 -129L0 -138L43 -129L64 -97L52 -64L26 -45H-26L-52 -64Z',coat(-138,92,'#efe5ff','#ab86ff','#5446b2','#18174e'),5);
      shape('M-50 -94L-40 -112H40L50 -94L37 -67H-37Z',ink);
      pair(()=>{line('M49 -111L29 -125L16 -126','#fff',5);line('M18 -78L31 -83','#ff3853',5)});
      disk(0,-89,28,28,'#748bba',4);disk(0,-89,22,22,'#3e1741',3);
      disk(0,-89,16,16,'#ff1161');disk(0,-89,9,9,'#fff594');disk(-5,-95,5,5,snow);
      break;
    }
    case 'mine':{
      for(let i=0;i<8;i++){
        c.save();c.rotate(i*tau/8);
        shape('M-17 -61L-11 -97L0 -108L11 -97L17 -61Z','#415474');
        shape('M-9 -92L0 -106L9 -92V-84H-9Z','#ff5b43',2);
        line('M-8 -81L-10 -68','#b0d6e0',3);c.restore();
      }
      disk(0,0,77,77,coat(-77,154,'#a9defe','#364575','#192344','#091429'),5);
      for(let i=0;i<8;i++){
        c.save();c.rotate((i+.5)*tau/8);line('M0 -74V-49','#12203a',3);disk(0,-65,4,4,'#ffbf50');c.restore();
      }
      disk(0,0,53,53,'#ffae32',4);disk(0,0,43,43,'#5d1b43',3);disk(0,0,34,34,'#ec153e',3);
      break;
    }
    case 'wheel':{
      disk(0,0,91,91,coat(-91,182,'#557593','#233c58','#10172b'),6);
      for(let i=0;i<16;i++){
        c.save();c.rotate(i*tau/16);
        shape('M-16 -74L-9 -94H13L8 -74Z','#37425a',3);
        line('M-7 -89H9','#9aafc2',3);
        if(i%2===0)shape('M-10 -64L-5 -53L11 -55L6 -66Z','#ffb21c',0);c.restore();
      }
      disk(0,0,48,48,'#ff8031',4);disk(0,0,39,39,'#8b1f31',4);
      for(let i=0;i<3;i++){
        c.save();c.rotate(i*tau/3);shape('M-8 -8L-12 -35L14 -27L7 -6Z','#ffc144',2);c.restore();
      }
      disk(0,0,18,18,'#faf4c2',4);disk(0,0,10,10,'#ff2634');break;
    }
    case 'grid':{
      shape('M-92 -147H92V-15H-92Z',coat(-147,132,'#ff2871b8','#711d8fc9','#fd236f88'));
      for(let y of [-142,-86,-31]){
        const arc=`M-83 ${y}l32 -7 25 14 24 -14 27 13 28 -12 30 6`;
        line(arc,'#ff1b61',19);line(arc,'#ff9adc',10);line(arc,snow,5);
      }
      pair(()=>{
        shape('M75 -4V-162L84 -176H102L111 -162V-4Z',steel);
        for(let y of [-141,-94,-47]){line(`M80 ${y}h26`,ink,21);line(`M79 ${y}h25`,'#ff465a',9)}
        shape('M66 0V-19L75 -28H111L119 -19V0Z','#3a5074');lamp(93,-170,10);
      });
      warning(0,-88,1.18);break;
    }
    case 'cones':{
      function cone(x,y,k){
        c.save();c.translate(x,y);c.scale(k,k);
        shape('M-61 -3L-57 -22L-39 -33H39L57 -22L61 -3Z','#24385b',5);
        shape('M-45 -23L-11 -157Q0 -165 11 -157L45 -23Q0 -9 -45 -23Z',coat(-155,142,'#ff9930','#ff691c','#ef3519','#ae1d14'),5);
        shape('M-17 -123Q0 -117 17 -123L23 -99Q0 -91 -23 -99ZM-29 -75Q0 -65 29 -75L35 -50Q0 -39 -35 -50Z','#f5ffff',0);
        line('M-8 -147L-34 -35','#fff6b696',6);line('M-45 -12H45','#ffad36',5);c.restore();
      }
      cone(-75,-16,.69);cone(75,-16,.69);cone(0,0,1);break;
    }
    case 'crate':{
      shape('M-99 -174H99V-2H-99Z',coat(-174,172,'#ffc151','#f97c24','#b6351c'),5);
      shape('M-80 -154H80V-20H-80Z','#d64b20',5,'#87221c');
      for(let d of [-1,1]){
        const beam=`M${d*78} -151L${-d*78} -23`;line(beam,'#a53217',24);line(beam,'#ffb22e',15);
        for(const y of [-157,-18]){const x=d*82;disk(x,y,13,13,'#304059',3);disk(x,y,5,5,'#c1edff')}
      }
      shape('M0 -139L52 -87L0 -35L-52 -87Z',snow,4);line('M0 -111V-85','#ea361c',11);disk(0,-67,7,7,'#ea361c');break;
    }
    case 'barrier':{
      pair(()=>{shape('M-103 0L-95 -23H-89V-126H-68V-22H-60L-54 0Z','#334462');lamp(-79,-130,11)});
      shape('M-103 -110H103V-31H-103Z','#ef4034',5);
      for(let i=-99;i<64;i+=49)shape(`M${i} -35h24l26 -70h-24Z`,snow,0);
      line('M-90 -22H90',ink,12);break;
    }
  }
  atlas.set(type,img);return img;
}
function draw(c,type,x,y,k,t,low){
  const img=sprite(type),turn=type==='wheel'||type==='mine';
  const u=k*.01,hover=low?0:Math.sin(t*5);
  c.save();c.translate(x,y);c.scale(u,u);
  c.fillStyle='#06183777';c.beginPath();c.ellipse(0,-2,108,15,0,0,tau);c.fill();
  // 投影下的红色占道线保持固定，悬停和转动都不会移到邻道。
  c.fillStyle='#fa3942';c.fillRect(-94,-5,188,7);c.fillStyle=snow;c.fillRect(-87,-4,29,4);c.fillRect(58,-4,29,4);
  if(turn){
    c.translate(0,type==='mine'?-112+hover*4:-97);
    c.save();if(!low)c.rotate(t*(type==='mine'?1.45:3.7));
    c.drawImage(img,-128,-120,256,240);c.restore();
    if(type==='mine'){
      c.strokeStyle=snow;c.lineWidth=10;c.beginPath();c.moveTo(-15,-15);c.lineTo(15,15);c.moveTo(15,-15);c.lineTo(-15,15);c.stroke();
    }
  }else{
    if(type==='drone')c.translate(0,hover*7);
    if(type==='crab'&&!low)c.translate(3*Math.sin(t*9),-2-2*Math.cos(t*13));
    c.drawImage(img,-128,-230,256,240);
    if(type==='drone')for(let d of [-1,1]){
      c.fillStyle=ink;c.fillRect(78*d-46,-161,92,8);
      c.fillStyle='#abfbff';c.fillRect(78*d-43,-160,86,4);
      if(!low){const length=Math.cos(29*t)*37;c.fillStyle='#fff';c.fillRect(78*d-length,-162,length*2,6)}
    }
    if(!low&&type==='grid'){
      const scan=-136+(t*146)%99;c.fillStyle='#fff5ffab';c.fillRect(-75,scan,40,4);c.fillRect(35,scan,40,4);
    }
  }
  c.restore();
}
window.ObstacleArt={draw};
})();

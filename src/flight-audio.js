/* 飞行突围 · 战机、主炮与母舰音效。 */
(function(){
'use strict';
const lengths={gun0:.21,gun1:.28,gun2:.26,gun3:.22,gun4:.26,gun5:.25,hit:.44,blast:.5,strike:.14,launch:1.36,
      ready:.52,warn:.62,boss:1.7,pulse:1.32,victory:1.48,escape:.88,air:2.0,join:.52};
function render(key,{chirp,rush,chime}){
    switch(key){
      case 'gun0': // 短促的双层点火声
        chirp(0,.14,820,108,.128,4,.002,.36);chirp(.004,.175,197,51,.18);rush(0,.09,4300,500,.17);break;
      case 'gun1': // 玻璃泛音和上行回声
        chirp(0,.123,1360,485,.093,3,.003,.08);chirp(.017,.157,660,1280,.051);chime(.049,.22,1174.66,.034);break;
      case 'gun2': // 重型等离子弹的低频冲击和金属泛音
        chirp(0,.23,283,54,.216,4,.003,.64);chirp(.012,.151,544,192,.092,3.6,.003,.24);rush(0,.125,1800,230,.19);break;
      case 'gun3': // 两段电弧弹响
        chirp(0,.088,1060,166,.097,3,.002,1.2);chirp(.041,.145,751,99,.084,3,.002,.55);rush(0,.076,5800,1100,.16);break;
      case 'gun4': // 冰棱破空，短暂的高频余振
        chirp(0,.154,1050,170,.116,3,.002,.42);chirp(0,.18,320,66,.14);chime(.015,.235,1568,.038);break;
      case 'gun5': // 双翼依次点火
        chirp(0,.17,610,100,.152,3.5,.002,.58);rush(0,.125,4100,310,.15);
        chirp(.038,.19,402,63,.121,3.6,.003,.36);rush(.038,.138,2100,292,.136);break;
      case 'strike':chirp(0,.086,386,102,.11,5,.001);rush(0,.1,6600,1500,.16,4);chirp(0,.11,1920,682,.036,5,.001,.68);break;
      case 'blast':rush(0,.39,3200,175,.47,4.7);chirp(.001,.3,173,39,.22,4.6,.003,.52);rush(.045,.44,1100,160,.32);break;
      case 'hit':rush(0,.4,3400,200,.49);chirp(0,.31,420,61,.24,3.9,.002,1.3);chirp(.103,.24,170,62,.144);break;
      case 'air':rush(0,2,960,960,.89);chirp(0,2,77,77,.093,0,.11,.3);chirp(0,2,153,153,.053,0,.12);break;
      case 'launch':rush(0,1.3,220,3600,.73,2.7,.39);chirp(0,.93,74,425,.188,2.32,.17,.54);chirp(.16,.88,182,1260,.062,3.6,.15);[392,587,784].forEach((f,i)=>chime(.28+i*.112,.59,f,.082));break;
      case 'join':chirp(0,.27,283,1190,.128,3.7,.013);chime(.061,.4,880,.113);chime(.127,.39,1320,.089);break;
      case 'ready':chime(0,.33,659,.102);chime(.1,.41,988,.12);break;
      case 'warn':for(const at of [0,.24]){chirp(at,.182,485,698,.11,1.75,.014,.23);chirp(at,.19,242,349,.085,1.8,.012)}break;
      case 'boss':
        rush(0,1.65,120,2500,.49,2.8,.38);
        for(const at of [0,.46]){
          chirp(at,1.1,113,63,.19,1.96,.051,1.3);chirp(at,1.1,169,95,.13,2,.04,.55);rush(at,.7,900,120,.45);
        }break;
      case 'pulse':
        chirp(0,.19,310,1680,.152,1.1,.026,.4);rush(0,.65,1050,6100,.32,3,.14);
        chirp(.09,.88,207,32,.39,3.7,.004,.6);rush(.09,1.18,4200,95,.57,4.1);
        [523,784,1047,1568].forEach((f,i)=>chime(.13+i*.049,.78,f,.076));break;
      case 'victory':
        rush(0,.83,2600,95,.72);chirp(0,.74,175,34,.37,4.2,.003,.89);
        [392,523,659,784,1047].forEach((f,i)=>{chime(.135+i*.096,.86,f,.13);chime(.135+i*.096,.88,f*.5,.1)});break;
      case 'escape':chirp(0,.74,611,101,.13,3,.012,.5);rush(0,.85,1640,123,.38);break;
    }
}
function create(ctx){
  const bank=SoundBank.create(ctx,lengths,render,'air');
  // 单人居中，双人各用一个声道。某一侧答题或完赛时，另一侧引擎和主炮仍连续播放。
  function channel(side){
    const last=new Map(),gain=side?.68:1;
    const pan=x=>side?side*.9+x*.54:x;
    const play=(key,volume=1,x=0,delay,pitch)=>bank.play(key,volume*gain,pan(x),delay,pitch,side);
    let engine=null,sequence=0;
    function stop(){bank.stop(side);last.clear();engine=null}
    function sample(i,strong=false){
      stop();play('gun'+i,.91,-.35);play('gun'+i,.86,.35,strong?.081:.125,strong?1.16:1.035);
      if(strong)play('pulse',.48,0,.21);
    }
    function update(s,i){
      if(s.phase!=='running'||s.handoff){
        if(engine)stop();return;
      }
      const now=ctx.currentTime;
      if(!engine&&!s.exit)engine=play('air',0);
      if(engine){
        const turn=Math.abs(s.tilt);
        engine.amp.gain.setTargetAtTime(s.exit?0:(.074+turn*.19+(s.over?.075:0))*gain,now,.071);
        engine.src.playbackRate.setTargetAtTime(.93+i*.04+turn*.74+(s.over?.29:0),now,.095);
        engine.stereo?.pan.setTargetAtTime(pan(s.x)*.58,now,.065);
      }
      for(const e of s.events){
        if(e==='shot'){
          if(now-(last.get(e)??-1)<.066)continue;
          last.set(e,now);const pitch=1+Math.sin(sequence++*2.1)*.049+(s.over?.15:0);
          play('gun'+i,s.over?.47:.39,s.x,0,pitch);
          if(s.twin)play('gun'+i,.21,-s.x,.022,pitch*1.21);
        }else if(e==='blast'||e==='strike'){
          if(s.pulseFlash>0||s.exit||now-(last.get(e)??-1)<(e==='blast'?.13:.109))continue;
          last.set(e,now);const point=(e==='blast'?s.bursts:s.impacts).at(-1);
          play(e,e==='blast'?.52:.54,point?.x||0,0,.91+Math.random()*.22);
        }else if(e==='resume'&&s.attempts.at(-1)?.ok)play('join',.78,s.x);
        else if((e==='pulse'||e==='comboPulse')&&!s.exit)play('pulse',.85);
        else if(e==='hit')play('hit',.93,s.x);
        else if(['clutch','shieldUp','guard'].includes(e))play('join',.66,s.x,0,1.33);
        else if(['warn','ready','boss','victory','escape'].includes(e))play(e,.8);
      }
    }
    return {update,stop,sample,play};
  }
  const main=channel(0),duel=[channel(-1),channel(1)];
  function stop(){main.stop();duel.forEach(c=>c.stop())}
  return {stop,sample:main.sample,launch(){stop();main.play('launch',.84)},
    update(s,i,seat){(duel[seat]||main).update(s,i)}};
}
window.FlightAudio={create};
})();

/* 海岛跑酷 · 步态、滑步、碎片连音与冲刺。每位选手独立控制自己的跑动声。 */
(function(){
'use strict';
const lengths={start:1.02,wind:.85,foot0:.14,foot1:.15,foot2:.17,foot3:.15,foot4:.16,foot5:.15,slide:.26,graze:.19,
  crystal:.34,ready:.62,crash:.56,dash:.94,bolt:1.12,gate:.42,right:.58,wrong:.38,exclude:.17,finish:1.54};
function render(key,{chirp,rush,chime}){
  switch(key){
    case 'start':
      rush(0,.76,220,4200,.68,2.8,.22);chirp(0,.47,85,640,.17,2.5,.08,.45);
      chirp(.21,.49,184,48,.28,4,.002,.32);
      [392,523,784,1047].forEach((f,i)=>chime(.18+i*.075,.57,f,.104));break;
    case 'wind':
      rush(0,lengths.wind,490,490,.82);rush(0,lengths.wind,2150,2150,.16);break;
    // 赤尾鞋底的闷响、露露的轻弹、栗丸的水花、沧浪的电弧、霜牙的冰晶与绯羽的振翅。
    case 'foot0':
      chirp(0,.116,225,65,.191,4.5,.002,.18);rush(0,.078,2400,420,.24);rush(.025,.11,1200,210,.16);break;
    case 'foot1':
      chirp(0,.095,310,112,.14,4,.002);rush(.003,.098,4100,750,.17);
      chirp(.016,.13,635,865,.028,5,.005,.14);break;
    case 'foot2':
      chirp(0,.149,166,54,.216,4.7,.003,.35);rush(0,.145,1580,290,.28);
      chirp(.023,.088,372,775,.035,4,.006);rush(.033,.105,3500,1200,.115);break;
    case 'foot3':
      chirp(0,.132,202,75,.155,4,.003,.84);chirp(.006,.064,810,231,.043,4,.002,1.43);
      rush(.002,.103,3300,260,.214);break;
    case 'foot4':
      chirp(0,.124,192,56,.186,4,.002,.21);rush(0,.086,3600,650,.19);
      chime(.01,.14,1320,.028);chime(.018,.11,1980,.014);break;
    case 'foot5':
      chirp(0,.112,261,79,.163,4,.002,.32);rush(0,.079,1700,320,.194);
      rush(.026,.109,3430,650,.145,3.2,.012);break;
    case 'slide':
      rush(0,.23,750,5400,.43,3.8,.052);rush(.043,.21,3100,202,.37,3,.019);
      chirp(.01,.19,532,117,.073,3.4,.032,.64);break;
    case 'crystal':
      chirp(0,.046,460,784,.062,2,.002);chime(.008,.27,784,.117);chime(.045,.29,1568,.045);break;
    case 'ready':
      chirp(0,.25,220,880,.094,3,.022,.42);
      [784,1047,1568].forEach((f,i)=>chime(.05+i*.079,.39,f,.107));break;
    case 'graze':
      rush(0,.16,5100,620,.36,3,.01);chirp(0,.12,1280,370,.065,3,.003);break;
    case 'crash':
      chirp(0,.12,153,42,.26,5,.001);rush(0,.074,6800,1560,.28);
      rush(0,.42,3400,140,.53,4.8);chirp(0,.37,214,43,.32,4.2,.002,.72);
      for(const at of [.026,.092,.163]){rush(at,.149,5100,710,.185);chirp(at,.18,810-at*2600,109,.073,4.6,.002,1.28)}
      chirp(.09,.44,137,52,.127,3.8,.015);break;
    case 'dash':case 'bolt':{
      const quick=key==='bolt';
      // 先聚能，再随着画面里的风环落下低音。闪电快答附加两道电弧与高八度尾音。
      rush(0,.45,420,5400,.54,2.8,.105);chirp(0,.28,129,quick?1396:784,.163,2,.032,.4);
      chirp(.084,.6,205,42,.31,4.4,.003,.45);rush(.084,.84,3100,155,.6,3.6,.045);
      chirp(.14,.68,440,96,.091,3.3,.046,.22);
      if(quick){
        for(const t of [.044,.156])chirp(t,.143,1750,158,.091,3.6,.002,1.82);
        [659,988,1319,1976].forEach((f,i)=>chime(.159+i*.061,.68,f,.086-i*.011));
      }
      break;
    }
    case 'gate':chirp(0,.31,220,659,.076,3,.02);chime(.035,.26,659,.09);chime(.118,.3,880,.083);break;
    case 'right':[523,659,784].forEach((f,i)=>chime(.065*i,.43,f,.119));break;
    case 'wrong':chirp(0,.28,349,262,.104,3,.007,.23);chirp(.108,.27,247,165,.102);break;
    case 'exclude':rush(0,.08,1600,440,.12);chirp(0,.15,490,331,.082);break;
    case 'finish':
      rush(0,.68,840,4300,.41,3.2,.1);chirp(.08,.64,156,52,.25,4,.003,.31);
      [392,523,659,784,1047,1568].forEach((f,i)=>{const t=.063+i*.095;chime(t,.81,f,.126);chime(t,.96,f/2,.095)});break;
  }
}
const notes=[1,9/8,5/4,3/2,2],tone=[1,1.14,.92,1.07,.96,1.1];
function create(ctx){
  const bank=SoundBank.create(ctx,lengths,render,'wind'),channels=[];
  function stop(){bank.stop();channels.length=0}
  function sample(variant,action=0){
    stop();
    if(action)bank.play(action===2?'bolt':'dash',.81,0,0,tone[variant]);
    else bank.play('slide',.45,.35,0,tone[variant]);
    for(let j=0;j<4;j++)bank.play('foot'+variant,action?.43:.72,j%2?-.26:.26,.088+j*(action?.154:.201),j%2?.96:1.04);
  }
  function update(s,variant,seat){
    const duel=seat!=null,index=seat??0;
    const track=channels[index]??={step:0,lastCoin:-Infinity,note:0,lastTurn:-Infinity,energy:0};
    const side=duel?(index?.64:-.64):0,spread=duel?.36:1,mix=duel?.65:1;
    const lane=s.laneTarget-1,now=ctx.currentTime;
    function play(key,volume,x=0,delay=0,pitch=1){return bank.play(key,volume*mix,side+x*spread,delay,pitch,index)}
    if(s.phase==='running'&&!s.handoff){
      const pan=s.playerX/2.7,fast=s.rush,wind=track.wind??=play('wind',0,pan*.5);
      if(wind&&(!track.lastMix||now-track.lastMix>=.032)){
        track.lastMix=now;
        wind.amp.gain.setTargetAtTime(mix*(.044+.108*fast+.045*Math.abs(s.lean))*(s.stun?.42:1),now,.078);
        wind.src.playbackRate.setTargetAtTime(.74+.18*s.pace+.54*fast+(s.quick?.15:0),now,.092);
        wind.stereo?.pan.setTargetAtTime((side+pan*spread*.5)*.58,now,.065);
      }
      // 每半个步态周期触地一次，受击与冲刺改变步频，帧率变化时不补播旧脚步。
      const step=Math.floor(s.step/Math.PI);
      if(step!==track.step&&s.stun<=.18){
        const foot=step%2?-1:1;
        play('foot'+variant,.42-.09*fast,pan*.42+foot*.14,0,1+foot*.038+fast*.1+.021*Math.sin(step*2.31));
      }
      track.step=step;
    }else if(track.wind){
      bank.stop(index);track.wind=null;track.lastMix=0;track.lastCoin=-Infinity;
    }
    for(const e of s.events){
      if(e==='gate'||e==='right'||e==='wrong'||e==='exclude'){play(e,.8);continue}
      if(s.phase!=='running')continue;
      if(e==='turn'&&now-track.lastTurn>.058){
        track.lastTurn=now;
        const dir=Math.sign(s.lean)||lane;
        const v=play('slide',.75,-dir*.43,0,tone[variant]);
        v?.stereo?.pan.linearRampToValueAtTime((side+dir*spread*.92)*.58,now+.115);
      }else if(e==='coin'){
        track.note=s.elapsedMs-track.lastCoin<470?(track.note+1)%notes.length:0;track.lastCoin=s.elapsedMs;
        play('crystal',.64,lane*.56,0,notes[track.note]);
        if(Math.floor(s.energy/20)>Math.floor(track.energy/20))play('ready',.76,0,.089);
      }else if(e==='graze')play('graze',.62,s.grazeSide*.75,0,tone[variant]);
      else if(e==='hit')play('crash',.84,lane*.46,0,tone[variant]);
      else if(e==='boost')play('dash',.86,lane*.33,0,tone[variant]);
      else if(e==='resume'&&s.attempts.at(-1)?.ok)play(s.attempts.at(-1).quick?'bolt':'dash',.87,lane*.33,0,tone[variant]);
    }
    track.energy=s.energy;
  }
  function launch(){
    stop();bank.play('start',.86);
    // 风声在跑动的首帧播放，计时前先生成，分屏共用同一缓冲区。
    bank.prepare('wind');
    bank.warm(['crystal','slide','crash','graze','gate','bolt','dash','right','wrong','ready','finish']);
  }
  return {update,stop,sample,launch,finish(){stop();bank.play('finish',.88)}};
}
window.RunAudio={create};
})();

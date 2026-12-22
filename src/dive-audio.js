/* 声呐和鲸歌在本机合成。不同半屏独立播放、独立停声。 */
(function(){
'use strict';
const lengths={launch:.65,shell:.3,sonar:.95,echo:.8,hit:.38,blocked:.48,whales:3.65,shield:.55};
function synth(key,{chirp,chime,rush}){
  switch(key){
    case 'launch':rush(0,.65,1200,120,.28);chirp(.04,.6,547,97,.12);break;
    case 'shell':chirp(0,.21,545,1063,.095);chime(.06,.19,878,.07);break;
    case 'sonar':for(let i=0;i<3;i++)chirp(i*.19,.48,962,949,.16/(1+i*2),4,.011);break;
    case 'echo':chime(.09,.51,784,.12);chime(.23,.55,1175,.085);break;
    case 'hit':
      rush(0,.32,3000,160,.4);chirp(0,.26,216,49,.25,4,.002);chirp(.01,.3,340,68,.15);
      for(let i=0;i<3;i++)chirp(.06+i*.058,.105,408+i*92,970+i*79,.07,3,.008);break;
    case 'blocked':case 'shield':
      if(key==='blocked'){chirp(0,.21,310,83,.17,4,.002);rush(0,.14,3800,970,.26)}
      chime(.01,.32,660,.12);chime(.1,.35,988,.09);break;
    case 'whales':
      chirp(0,1.6,172,404,.19,1.4,.44,.37);chirp(.22,1.4,349,808,.052,1.8,.39);
      chirp(1.42,1.76,402,174,.136,1.6,.16,.44);rush(.25,3.1,610,178,.14,2,.7);
      [523,659,784,1046].forEach((v,i)=>chime(1.56+i*.29,.91,v,.055));break;
  }
}
function create(ctx){
  const bank=SoundBank.create(ctx,lengths,synth),stop=()=>bank.stop();
  function sample(i,action){stop();bank.play(['launch','sonar','shield'][action],.88,0,0,1+i*.035)}
  function update(s,i,seat){
    const side=seat==null?0:seat?1:-1;
    for(const e of s.events){
      if(e==='gate'){bank.stop(side);continue}
      const key=e==='resume'&&s.shield&&s.combo%2===0&&s.boosted&&!s.exit?'shield':e;
      if(!lengths[key])continue;
      const pitch=key==='shell'?1+s.shells%4*.075:1+i*.02;
      bank.play(key,side?.68:.92,side*.79+(s.x-.5)*.52,0,pitch,side);
    }
  }
  return {stop,sample,update,launch(){stop();bank.play('launch');bank.warm(['shell','sonar','hit','blocked','echo','whales'])}};
}
window.DiveAudio={create};
})();

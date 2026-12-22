'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),Run=require('../src/game-logic.js');
const runner=()=>Run.start(Run.makeLevel(Run.packs[0]));
// 在 Node 下记录调度事件。合成波形和浏览器的实际播音另用 OfflineAudioContext 验证。
function setup(){
  const sounds=[],prepared=[],pending=[],ctx={currentTime:0};
  const param=()=>({setTargetAtTime(){},linearRampToValueAtTime(){}});
  const bank={prepare(key){prepared.push(key)},warm(keys){pending.push(...keys)},play(key,volume,pan,delay,pitch,channel=0){
    sounds.push({key,volume,pan,delay,pitch,channel});
    return {amp:{gain:param()},src:{playbackRate:param()},stereo:{pan:param()}};
  },stop(channel){for(const v of sounds)if(channel==null||v.channel===channel)v.stopped=true}};
  const scope={window:{},SoundBank:{create:()=>bank}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../src/run-audio.js'),'utf8'),scope);
  const fx=scope.window.RunAudio.create(ctx);
  const active=key=>sounds.filter(v=>!v.stopped&&v.key===key);
  return {fx,sounds,active,prepared,pending};
}
test('起跑只播放开场音，先生成风声，延后预热拾取和冲刺音效',()=>{
  const {fx,active,sounds,prepared,pending}=setup();fx.launch();
  assert.deepEqual(sounds.map(v=>v.key),['start']);assert.deepEqual(prepared,['wind']);
  assert.ok(pending.includes('crystal')&&pending.includes('dash')&&!pending.includes('wind'));
  const s=runner();fx.update(s,0);fx.update(s,0);assert.equal(active('wind').length,1);
});
test('跑酷每次落脚只响一次，脚步左右交替，六个角色使用各自的音色',()=>{
  for(let variant=0;variant<6;variant++){
    const {fx,active}=setup(),s=runner();
    for(const step of [0,.5,1,1.2,1.9,2,2.2]){s.step=step*Math.PI;fx.update(s,variant)}
    const feet=active('foot'+variant);
    assert.equal(feet.length,2);assert.ok(feet[0].pan<0&&feet[1].pan>0);assert.equal(active('wind').length,1);
  }
});
test('拾取旋律随连续拾取升高，满能量后只提示一次，间隔拉长后重置旋律',()=>{
  const {fx,active}=setup(),s=runner();s.energy=58;fx.update(s,0);
  for(const ms of [100,400,700,1700]){s.elapsedMs=ms;s.energy=Math.min(60,s.energy+1);s.events=['coin'];fx.update(s,0)}
  const [a,b,c,d]=active('crystal');assert.ok(a.pitch<b.pitch&&b.pitch<c.pitch);assert.equal(d.pitch,a.pitch);
  assert.equal(active('ready').length,1);
});
test('分屏声像分开。答题只静音本人跑动，快答恢复后触发电弧，暂停和关闭试听清除全部声源',()=>{
  const {fx,sounds,active}=setup(),a=runner(),b=runner();fx.update(a,0,0);fx.update(b,1,1);
  const [left,right]=active('wind');assert.ok(left.pan<0&&right.pan>0);
  Run.enterQuiz(a);fx.update(a,0,0);a.events=[];assert.deepEqual(active('wind'),[right]);
  Run.answer(a,a.level.gates[0].question.correctIndex);fx.update(a,0,0);a.events=[];
  assert.equal(active('bolt').length,0);
  while(a.phase==='feedback')Run.tick(a,.05);
  fx.update(a,0,0);assert.equal(active('wind').length,2);assert.equal(active('bolt').length,1);
  fx.stop();assert.ok(sounds.every(v=>v.stopped));
  fx.sample(2,1);assert.equal(active('dash').length,1);fx.sample(3,2);assert.equal(active('dash').length,0);
  assert.equal(active('bolt').length,1);fx.stop();assert.ok(sounds.every(v=>v.stopped));
});

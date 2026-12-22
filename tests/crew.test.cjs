'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const Dive=require('../src/dive.js');
function load(name,window={}){
  vm.runInNewContext(fs.readFileSync(require.resolve('../src/'+name+'.js'),'utf8'),{window});
  return window;
}
test('六位选手按相同的存档编号配对立绘、战机和潜艇，旧编号保持不变',()=>{
  const {Pilots}=load('pilot'),{Aircraft}=load('aircraft'),{DiveView}=load('dive-renderer');
  assert.deepEqual(Array.from(Pilots,p=>p.name),['赤尾','露露','栗丸','沧浪','霜牙','绯羽']);
  for(const list of [Aircraft.models,Dive.names,DiveView.models])assert.equal(list.length,Pilots.length);
  for(const [i,p] of Pilots.entries()){
    for(const src of [p.image,DiveView.models[i]])assert.ok(fs.statSync(path.resolve(__dirname,'..',src)).size>0,src);
    assert.ok(Aircraft.models[i].weapon&&Aircraft.models[i].engines.length);
  }
  for(const names of [Pilots.map(p=>p.image),Aircraft.models.map(m=>m.name),Dive.names,DiveView.models]){
    assert.equal(new Set(names).size,Pilots.length);
  }
});
test('受击镜头随时间回正，分屏互相独立，轻量和减少动态效果均关闭震动',()=>{
  const media={matches:false},{Art}=load('art',{matchMedia:()=>media});
  function camera(){return {x:0,y:0,zoom:1,translate(x,y){this.x+=x*this.zoom;this.y+=y*this.zoom},scale(k){this.zoom*=k}}}
  const a=camera(),b=camera();Art.shake(a,720,720,1,false,1);
  assert.ok(a.zoom>1);assert.equal(b.zoom,1);
  Art.shake(b,720,720,1,false,-1);assert.equal(b.zoom,a.zoom);
  const late=camera();Art.shake(late,720,720,.25,false,-1);assert.ok(late.zoom>1&&late.zoom<a.zoom);
  assert.ok(a.x+360*a.zoom>360&&b.x+360*b.zoom<360);
  const idle=camera();Art.shake(idle,720,720,0,false);Art.shake(idle,720,720,1,true);
  media.matches=true;Art.shake(idle,720,720,1,false);Art.recoil(idle,0,0,75,1,1,false);
  assert.deepEqual([idle.x,idle.y,idle.zoom],[0,0,1]);
});

'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Run=require('../src/game-logic.js');
const types=new Set(['crab','grid','crate','drone','cones','mine','barrier','wheel',
  'shark','squid','frost','magma','tesla','puffer','blade','train']);

test('每十六排障碍各出现一次，跨组不连排。不同选手和重开沿用同一布局',()=>{
  assert.deepEqual(new Set(Run.hazards.map(([id])=>id)),types);
  for(const base of Run.packs)for(const goal of [4,8,12,0]){
    const pack=Run.Stages.prepare(base,{goal}),level=Run.makeLevel(pack),rows=level.obstacles;
    assert.deepEqual(Run.makeLevel(pack,1).obstacles,rows);
    assert.deepEqual(Run.makeLevel(pack).obstacles,rows);
    assert.ok(rows.length>=types.size);
    for(let i=0;i<rows.length;i+=types.size){
      const group=rows.slice(i,i+types.size).map(o=>o.type);
      assert.equal(new Set(group).size,group.length);
      if(i)assert.notEqual(rows[i-1].type,group[0]);
      for(const key of group)assert.ok(types.has(key));
    }
  }
});

test('十六种障碍的占道与碰撞一致，走金色碎片路线不受罚',()=>{
  const level=Run.makeLevel(Run.packs[0]);
  for(const [i,o] of level.obstacles.slice(0,types.size).entries()){
    for(const lane of [0,1,2]){
      const s=Run.start(level);s.z=o.z-.1;s.ob=i;s.laneTarget=lane;s.section=o.section;
      s.gate=level.gates.filter(g=>g.z<s.z).length;
      s.coin=level.chips.findIndex(c=>c.z>=o.z);
      Run.tick(s,1/60);
      const blocked=o.lanes.includes(lane);
      assert.equal(s.events.includes('hit'),blocked,o.type);
      assert.equal(s.penalty,blocked?1800:0,o.type);
      assert.equal(s.chips,lane===o.free?1:0,o.type);
      if(lane===o.free)assert.equal(s.hits,0,o.type);
    }
  }
});

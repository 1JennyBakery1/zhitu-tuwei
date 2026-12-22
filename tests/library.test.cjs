'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Banks=require('../src/banks.js'),Run=require('../src/game-logic.js'),Dive=require('../src/dive.js'),Flight=require('../src/flight.js');
const {Stages}=Run;
const sample={title:'期末自测',theme:2,category:'课程 A',questions:Run.packs[3].questions};

test('自建分类按顺序合并，允许空分类和与示例同名的分类',()=>{
  const data={version:1,categories:['数学','自定义','新课','课程 A','数学'],banks:[sample,{...sample,category:'急救知识'}],roster:[]};
  const reply=Banks.classroom(data);
  assert.deepEqual(reply.categories,['数学','自定义','新课','课程 A','急救知识']);
  assert.deepEqual(reply.items.map(p=>p.category),['课程 A','急救知识']);
  const roundtrip=Banks.classroom({...data,banks:reply.items,categories:reply.categories});
  assert.deepEqual(roundtrip.categories,reply.categories);
  assert.deepEqual(roundtrip.items.map(b=>b.questions),reply.items.map(b=>b.questions));
  assert.throws(()=>Banks.classroom({...data,categories:[{}]}),/分类/);
});
test('旧版无分类的题库直接进入未分类，原题和场景保留',()=>{
  const old={...sample,subject:'自定义',category:undefined};
  const d=Banks.classroom({banks:[old],roster:[]});
  assert.deepEqual(d.categories,[]);assert.equal(d.items[0].category,'');
  assert.equal(d.items[0].theme,2);assert.deepEqual(d.items[0].questions,Banks.normalize(sample.questions));
});
test('分类重命名和删除不会改题目、题库编号和原数组',()=>{
  const items=[{...sample,id:'old1'},{...sample,id:'old2'},{...sample,category:'',id:'old3'}];
  const {names}=Banks.changeCategory(['课程 A'],items,-1,' 培训 ');
  assert.throws(()=>Banks.changeCategory(names,items,-1,' '),/填写/);
  assert.throws(()=>Banks.changeCategory(names,items,0,'培训'),/存在/);
  const updated=Banks.changeCategory(names,items,0,'培训 & 讲评');
  assert.deepEqual(updated.items.map(b=>b.category),['培训 & 讲评','培训 & 讲评','']);
  assert.equal(items[0].category,'课程 A');
  const removed=Banks.changeCategory(updated.names,updated.items,0,null);
  assert.deepEqual(removed.names,['培训']);
  assert.deepEqual(removed.items,items.map(b=>({...b,category:''})));
});
test('三种玩法对任意题库使用相同难度选择，切换难度或场景不改变题单',()=>{
  for(const src of [sample,Run.packs[0],Run.packs[31]]){
    const ref=Stages.prepare(src,{goal:4,offset:2});
    for(let stage=1;stage<=8;stage++){
      const p=Stages.prepare(src,{goal:4,offset:2,stage,scene:1});
      assert.equal(p.theme,1);assert.equal(p.plan.seed,ref.plan.seed);
      assert.deepEqual(p.questions,ref.questions);assert.deepEqual(p.otherQuestions,ref.otherQuestions);
      assert.equal(Stages.prepare(p,{stage:5}),p);
      for(const level of [Run.makeLevel(p),Flight.start(p).level,Dive.start(p).level]){
        assert.equal(level.plan.stage,stage);assert.equal(level.plan.tier,stage<=3?0:stage<=6?1:2);
        assert.deepEqual(level.gates.map(g=>g.question),ref.questions);
      }
    }
    for(const stage of [null,'5',0,-1,9,2.4])assert.equal(Stages.describe(src,{stage}).stage,Stages.legacyStage(src));
  }
});

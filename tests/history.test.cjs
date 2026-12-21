'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {mergeHistory,classroom}=require('../src/banks.js');
const old=Array.from({length:30},(_,i)=>({name:`往期选手${i+1}`,date:`2025/8/${30-i} 12:00:00`,points:245}));

test('合并 30 条旧成绩前保留本机新成绩，重复导入不再挤掉旧记录',()=>{
  const local={date:'2026/12/21 22:45:10',name:'小飞行员',points:245};
  const merged=mergeHistory([local],old);
  assert.deepEqual(merged,[local,...old.slice(0,29)]);
  assert.deepEqual(mergeHistory(merged,JSON.parse(JSON.stringify(old))),merged);
  assert.deepEqual(mergeHistory(old,[local]),merged);
  assert.equal(old.length,30);
});

test('课堂包先排序后截取，按实际月份和时间处理旧日期，不依赖文本排序',()=>{
  const recent={date:'2025/10/2 8:05:10',points:5};
  const middle={date:'2025年9月16日 12:00:00',points:10};
  const first={date:'2025-10-02 18:05:10',points:120};
  const unordered=[...old].reverse().concat(recent,middle,first);
  const {history}=classroom({banks:[],roster:[],history:unordered});
  assert.deepEqual(history,[first,recent,middle,...old.slice(0,27)]);
  assert.equal(unordered.at(-1),first);
});

test('新旧时间格式可混合导入，毫秒精度区分同一秒内完赛的选手',()=>{
  const playedAt=new Date(2026,0,1,10,0,0).getTime();
  const p1={mode:'双人 P1',points:85,playedAt},p2={...p1,mode:'双人 P2'};
  const newest={...p1,playedAt:playedAt+1};
  const iso={points:2,date:new Date(playedAt-1).toISOString()};
  assert.deepEqual(mergeHistory([p1],[p2,old[0],iso,newest]),[newest,p1,p2,iso,old[0]]);
});

test('无效日期排在有效成绩之后，缺失日期按原顺序保留，忽略无效分数',()=>{
  const unknown=[{points:61,date:'日期不详'},{points:75},{points:60,date:'2099/2/30 00:00:00'}];
  assert.deepEqual(mergeHistory(unknown,[null,{},old[3],{points:NaN},old[2]]),[old[2],old[3],...unknown]);
  assert.deepEqual(mergeHistory(old,unknown),old);
});

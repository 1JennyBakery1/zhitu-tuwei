'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Banks=require('../src/banks.js'),Run=require('../src/game-logic.js');
const XLSX=require('../vendor/sheetjs.full.min.js');
const header=['题目','A','B','C','D','答案','解析'];
const sample=['一周有几天？','5','6','7','8','C','每周七天。'];

test('四选项表中缺少选项或答案时不得按两列题自动补齐',()=>{
  for(const bad of [['1+2',5],['1+2',5,'','','','',''],['1+2','','','','',3],['1+2',1,2,3,4,'']]){
    assert.throws(()=>Banks.rows([header,sample,bad]),/第 2 题.*(选项|答案)/);
  }
  assert.throws(()=>Banks.parse('1+2,5,,,,','csv'),/选项/);
  assert.throws(()=>Banks.rows([header.slice(0,5),sample]),/表头缺少答案/);
  assert.throws(()=>Banks.rows([['题目','A','选项A','C','D','答案'],sample]),/重复选项/);
  assert.throws(()=>Banks.rows([['题目','A','B','D','答案'],sample]),/表头写全/);
  assert.throws(()=>Banks.rows([header,['题干',1,2,3,3,'C']]),/不同/);
});

test('表头按列名识别序号、换序、全角答案，支持无表头的四选项题',()=>{
  const expected=Banks.rows([header,sample]);
  assert.deepEqual(Banks.rows([['序号','选项D','C选项','题干','Option B','选项1','答案解析','正确答案'],[1,8,7,sample[0],6,5,sample[6],'ｃ']]),expected);
  assert.deepEqual(Banks.rows([sample]),expected);
  assert.deepEqual(Banks.rows([['prompt','a','b','c','d','correctIndex','explain'],[sample[0],5,6,7,8,2,sample[6]]]),expected);
});

test('两列题保留原答案与可选解析，避免 2 和 2.0、负数和小数的重复干扰项',()=>{
  const values=['2','2.0','−2','-2','0','0.0','0.2','3'];
  const qs=Banks.rows([['问题','答案','解析'],...values.map((v,i)=>['试题'+i,v,'说明'+i])]);
  for(const [i,q] of qs.entries()){
    assert.equal(q.options[q.correctIndex],values[i]);assert.equal(q.explanation,'说明'+i);
    assert.equal(new Set(q.options.map(n=>Number(n.replace('−','-')))).size,4);
  }
  const [decimal]=Banks.rows([['1.2−0.4',0.8]]);assert.ok(decimal.options.includes('-0.2'));
  assert.throws(()=>Banks.rows([['题目','答案'],['一','甲'],['二','乙'],['三','丙']]),/4 个不同答案/);
});

test('CSV、TSV 和 TXT 保留引号、换行和标点，检查漏写引号、缺失题干与多余列',()=>{
  const row=['第一行\n"引号",第二行','甲\n乙','丙','丁','戊','A','第一步\n第二步'];
  const [q]=Banks.parse(Banks.csv([header,row]),'csv');
  assert.equal(q.prompt,row[0]);assert.equal(q.options[0],row[1]);assert.equal(q.explanation,row[6]);
  assert.deepEqual(Banks.parse(header.join(';')+'\n'+sample.join(';'),'csv'),Banks.rows([header,sample]));
  assert.throws(()=>Banks.parse('题目,答案\n"1+1,2','csv'),/引号未闭合/);
  assert.throws(()=>Banks.rows([header,[...sample,'遗漏的后半句']]),/列数过多/);
  assert.throws(()=>Banks.parse('\t甲\t乙\t丙\t丁\tA','tsv'),/缺少题干/);
  assert.equal(Banks.parse('[数学]1+2|3','txt')[0].prompt,'[数学]1+2');
  assert.equal(Banks.parse('1, 2, 3 后面是？：4','txt')[0].prompt,'1, 2, 3 后面是？');
});

test('JSON 支持题目数组、表格和包装对象，拒绝无效或互相矛盾的答案',()=>{
  const q={prompt:sample[0],options:sample.slice(1,5),correctIndex:2,explanation:sample[6]};
  for(const data of [[q],{questions:[q]},[header,sample],{questions:[header,sample]}]){
    assert.deepEqual(Banks.parse('\ufeff'+JSON.stringify(data),'json'),Banks.rows([header,sample]));
  }
  for(const correctIndex of [false,true,[],[1],-1,4,1.1,'0x02'])assert.throws(()=>Banks.normalize([{...q,correctIndex}]),/correctIndex/);
  assert.throws(()=>Banks.normalize([{...q,answer:'B'}]),/不一致/);
  assert.throws(()=>Banks.normalize([{prompt:'1+1',answer:2,options:[]}]),/选项/);
  assert.throws(()=>Banks.parse('[{','json'),/JSON 格式/);
  assert.equal(Banks.normalize([{...q,correctIndex:0}])[0].correctIndex,0);
});

test('Excel 只读首张表，跳过空行，保留零值和多行解析',()=>{
  const book=XLSX.utils.book_new();
  const lines=[header,[],['1 − 1',0,1,2,3,'A','第一步\n第二步']];
  XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet(lines),'习题');
  XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet([['不应读取']]),'附注');
  const bytes=XLSX.write(book,{bookType:'xlsx',type:'buffer'});
  const wb=XLSX.read(bytes,{type:'buffer',cellHTML:false,sheets:0});
  const rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:false,defval:'',blankrows:false});
  assert.deepEqual(Banks.rows(rows),Banks.rows(lines));
});

test('全部内置题按下载模板格式导出后再导入，内容和正确答案保持一致',()=>{
  const row=q=>[q.prompt,...q.options,'ABCD'[q.correctIndex],q.explanation];
  for(const bank of Run.packs){
    const original=bank.questions.map(row);
    assert.deepEqual(Banks.parse(Banks.csv([header,...original]),'csv').map(row),original);
  }
});

test('课堂包逐库校验，重建题库编号，保留合法名单、抽取进度与最近 30 条成绩',()=>{
  const bank={title:'初中数学',id:'set1',theme:2,questions:Banks.rows([header,sample])};
  const pkg={version:1,banks:[bank,bank],roster:['甲','乙','甲'],draw:['乙','乙','丙'],history:Array.from({length:32},(_,points)=>({points}))};
  const d=Banks.classroom(pkg);
  assert.notEqual(d.items[0].id,d.items[1].id);assert.deepEqual(d.items[0].questions,bank.questions);
  assert.deepEqual(d.names,['甲','乙']);assert.deepEqual(d.draw,['乙']);assert.deepEqual(d.history,pkg.history.slice(0,30));
  assert.throws(()=>Banks.classroom({...pkg,version:2}),/版本/);
  assert.throws(()=>Banks.classroom({...pkg,roster:null}),/课堂包格式/);
  assert.throws(()=>Banks.classroom({...pkg,banks:[bank,{...bank,questions:[]}]}),/初中数学.*没有读到题目/);
});

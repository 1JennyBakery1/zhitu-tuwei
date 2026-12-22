/* 选择题库、分类管理与首次使用引导。用户文本一律转义，按钮只传编号。 */
function createLibraryViews(helpers){
  'use strict';
  const {btn,esc,icon}=helpers;
  const symbol=(path)=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true"><path d="${path}"/></svg>`;
  const pen=symbol('M14 5l5 5M4 20l5-1L21 7l-5-5L4 14zM13 21h8');
  const upload=symbol('M12 15V3m-5 5 5-5 5 5M3 14v5q0 2 2 2h14q2 0 2-2v-5');
  const play=symbol('M5 4q0-2 2-1l14 8q1 1 0 2L7 21q-2 1-2-1Z');
  const search=symbol('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6');
  const folder=symbol('M3 7V5q0-1 1-1h5l3 3h8q1 0 1 1v10q0 2-2 2H5q-2 0-2-2ZM3 10h18');
  const displayName=v=>['全部','未分类'].includes(v)?v+'（自建）':v||'未分类';
  const tab=(act,label,id,on)=>`<button data-act="${act}" data-id="${esc(id)}" aria-pressed="${on}">${esc(label)}</button>`;
  function browse({source,filter,query},names,first){
    const mine=source==='mine';
    const tabs=[['mine','我的题库'],['samples','示例题库'],['recent','最近使用']].map(([id,text])=>tab('source',text,id,source===id)).join('');
    const intro=`<div class="welcome"><h3>创建你的第一套挑战</h3><p>自己出题，也可以从一份现成的题库开始。</p>
      <div class="startCards">${[
        ['new','',pen,'手动出题','逐题填写题干和选项'],
        ['import','',upload,'导入题库','从 Excel 或文本文件导入'],
        ['source','samples',play,'体验示例','直接挑战或复制后编辑']
      ].map(([act,id,svg,name,hint])=>`<button data-act="${act}" data-id="${id}"><i>${svg}</i><b>${name}</b><small>${hint}</small></button>`).join('')}</div></div>`;
    const filters=source==='recent'?'':`<div class="filterRow"><div class="bankFilters">${tab('filter','全部','all',filter===null)}${names.map((v,i)=>tab('filter',displayName(v),i,filter===v)).join('')}${mine?btn('addCategory','＋ 新建分类','plusCategory'):''}</div>${mine?btn('categories','管理分类','linkBtn'):''}</div>`;
    return `<div class="catalog">
      <div class="bankBar"><div class="sources" role="group" aria-label="题库来源">${tabs}</div>
      ${first?'':`<label class="findBank">${search}<input type="search" id="bankSearch" aria-label="搜索题库或分类" placeholder="搜索题库或分类" value="${esc(query)}"></label>`}</div>
      ${first?intro:filters+'<div id="bankResults"></div>'}
      <div class="bankTools"><div>${first?btn('paste','粘贴题目')+btn('addCategory','新建分类'):btn('new','＋ 新建题库','primary')+btn('import','导入题库')+btn('paste','粘贴题目')}</div>
      <div>${btn('template','下载模板','linkBtn')}${btn('pack','导出课堂包','linkBtn')}</div></div>
      <small class="formats">支持 XLSX、CSV、TSV、TXT 和 JSON。导入课堂包也请选「导入题库」。</small></div>`;
  }
  function card(p,{selected,badge,stars,points}){
    return `<article class="bankCard${selected?' chosen':''}">
      <button class="pickBank" data-act="choose" data-id="${esc(p.id)}" title="选用《${esc(p.title)}》">
        <i>${p.builtin?icon('book'):folder}</i><span class="grow"><b>${esc(p.title)}</b><small>${esc(badge)} · ${p.questions.length} 题</small></span>${selected?'<em>已选</em>':icon('next')}
      </button>
      <div class="cardActions"><span class="stars" title="当前设置下的最佳成绩">${stars}</span>${points==null?'':`<small>${Number(points)} 分</small>`}
      <div>${btn('edit',p.builtin?'复制编辑':'编辑','',p.id)}${p.builtin?'':btn('delete','删除','danger',p.id)}</div></div>
    </article>`;
  }
  function manager(names,items,index){
    const editing=index>=0;
    const rows=names.map((name,i)=>`<div class="block categoryRow"><span class="grow"><b>${esc(name)}</b><small>${items.filter(b=>b.category===name).length} 套题库</small></span>
      <div><button data-act="moveUp" data-id="${i}" aria-label="上移${esc(name)}" ${i?'':'disabled'}>↑</button><button data-act="moveDown" data-id="${i}" aria-label="下移${esc(name)}" ${i===names.length-1?'disabled':''}>↓</button>${btn('renameCategory','重命名','',i)}${btn('deleteCategory','删除','danger',i)}</div></div>`).join('');
    return `<div class="categoryForm"><input id="categoryName" aria-label="分类名称" placeholder="输入分类名称，如期末复习" value="${editing?esc(names[index]):''}">${btn('saveCategory',editing?'保存名称':'新建分类','primary',index)}</div>
      <p class="hint">分类可留空。删除分类后，里面的题库会移到「未分类」。</p>
      ${rows?`<div>${rows}</div>`:''}<div class="row end">${btn('backLibrary','返回题库')}</div>`;
  }
  function metadata(p,names){
    const list=names.map((n,i)=>`<option value="${i}" ${n===p.category?'selected':''}>${esc(displayName(n))}</option>`).join('');
    return `<div class="bankMeta"><label>题库名称<input id="bankTitle" value="${esc(p.title)}" placeholder="为这套题命名"></label>
      <label>所属分类 <small>选填</small><select id="bankCategory"><option value="-1">未分类</option>${list}<option value="new" ${p.newCategory!=null?'selected':''}>＋ 新建分类</option></select></label>
      <label id="categoryField" ${p.newCategory==null?'hidden':''}>新分类名称<input id="newCategory" placeholder="填写分类名称" value="${esc(p.newCategory)}"></label></div>`;
  }
  function paste(){
    return `<p>从表格复制多行，或用竖线分隔题干、四个选项、答案和解析。解析可以省略。</p>
      <textarea id="pasteText" rows="8" aria-label="粘贴题目" placeholder="题目|A|B|C|D|答案|解析&#10;一周有几天？|5|6|7|8|C|一周有七天。"></textarea>
      <p class="hint">也支持「题目、答案」两列。文字题至少提供 4 个不同答案，保存前请检查自动生成的选项。</p>
      <div class="row end">${btn('cancelPaste','取消')}${btn('parsePaste','预览题目','primary')}</div>`;
  }
  return {browse,card,manager,metadata,paste};
}

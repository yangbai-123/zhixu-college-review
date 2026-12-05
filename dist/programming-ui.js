let progLanguage='C',progArea='全部',progQuery='',progLessonId=null;
function programmingPlan(){return heading('后续编程课程','Python、Java 与独立算法课程规划中。')+'<div class="panel"><p>当前已开放 C11 和 C++17 的知识点、经典例题与客观题自测。</p><button class="btn primary" data-action="select-course" data-course="C">进入 C 语言</button> <button class="btn" data-action="select-course" data-course="C++">进入 C++</button></div>';}
function filteredProgramLessons(){return PROGRAMMING.lessons.filter(l=>l.language===progLanguage&&(progArea==='全部'||l.area===progArea)&&(!progQuery||[l.title,l.summary,l.task,...l.rules].join(' ').toLowerCase().includes(progQuery.toLowerCase())));}
function programStatus(l){return Knowledge.analyze(state.attempts).find(p=>p.id==='编程:'+l.id);}
function programming(){
 const lessons=filteredProgramLessons(),all=PROGRAMMING.lessons.filter(l=>l.language===progLanguage);
 const points=Knowledge.analyze(state.attempts).filter(p=>p.scope===progLanguage),n=s=>points.filter(p=>p.status===s).length;
 return heading(progLanguage==='C'?'C 语言 · 期末复习':'C++ · 期末复习','知识点、经典题型与自测相互关联。先独立尝试，再展开解析。')+
 `<div class="course-context"><div><small>语言标准</small><b>${progLanguage==='C'?'C11':'C++17'} · 12 个知识点 · 12 道完整例题 · 36 道自测</b><p class="course-reminder">需要加强 ${n('weak')} · 待确认 ${n('pending')} · 待复测 ${n('due')} · 尚未检测 ${n('unassessed')}</p></div><div class="course-tools"><button class="btn" data-page="home">切换科目</button><button class="btn" data-action="program-diagnosis">本学科知识点诊断</button><button class="btn primary" data-action="program-test">本学科混合自测</button></div></div>
 <div class="tabs">${['C','C++'].map(l=>`<button class="${l===progLanguage?'active':''}" data-action="select-course" data-course="${l}">${l==='C'?'C 语言':'C++'} · 12 个知识点</button>`).join('')}</div>
 <div class="study-controls"><label>知识模块<select id="program-area">${['全部',...new Set(all.map(l=>l.area))].map(a=>`<option ${a===progArea?'selected':''}>${esc(a)}</option>`).join('')}</select></label><label class="search-label">知识点关键词<input id="program-query" value="${esc(progQuery)}" placeholder="如：指针、递归、vector、虚函数"></label><button class="btn" data-action="program-search">搜索</button><button class="btn" data-action="program-clear">清除筛选</button></div>
 <div class="info-strip">${esc(PROGRAMMING.notice)} 经典例题与自测题分开计数；客观题答对不代表已能独立编程。尚未检测仅表示缺少证据。</div>
 <div class="section-head"><h2>知识点与经典例题</h2><span class="muted">当前 ${lessons.length} / 12 项</span></div><section class="program-grid">${lessons.map(l=>{const p=programStatus(l);return `<article class="program-card"><div class="title-line"><span class="pill">${esc(l.area)}</span><span class="tag">${knowledgeLabels[p.status]}</span></div><h3>${esc(l.title)}</h3><p>${esc(l.summary)}</p><small>例题：${esc(l.task)}</small><div class="actions"><button class="btn primary" data-action="program-lesson" data-id="${l.id}">学习与例题</button><button class="btn" data-action="program-test" data-id="${l.id}">3 题自测</button></div></article>`;}).join('')||'<div class="panel empty">没有匹配的知识点，请清除筛选或换一个关键词。</div>'}</section>
 <section class="panel program-sources"><h2>内容依据与使用范围</h2><p>按本科入门课程常见主题组织，不宣称完整覆盖某校大纲或历年考点频率。C 与 C++ 分开标注规则，示例不依赖变长数组、bits/stdc++.h 或非标准扩展。</p>${PROGRAMMING.sources.map(s=>`<p><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></p>`).join('')}<p>草案用于核对语言规则；Core Guidelines 是设计建议。核验日期：${esc(PROGRAMMING.reviewedAt)}。</p></section>`;
}
function programLesson(){
 const l=PROGRAMMING.lessons.find(l=>l.id===progLessonId);if(!l)return programming();
 const ext=l.language==='C'?'.c':'.cpp',filename=l.id+ext,compiler=l.language==='C'?'cc -std=c11':'c++ -std=c++17';
 const p=programStatus(l),related=PROGRAMMING.lessons.filter(x=>x.language===l.language),index=related.findIndex(x=>x.id===l.id);
 return heading(l.title,`${l.language} · ${l.standard} · ${l.area}`,'<button class="btn" data-page="programming">返回知识点目录</button>')+
 `<div class="lesson-layout"><article class="panel lesson-main"><span class="pill">${knowledgeLabels[p.status]}</span><h2>知识点</h2><p>${esc(l.summary)}</p><ul>${l.rules.map(r=>`<li>${esc(r)}</li>`).join('')}</ul><div class="tip-box"><b>易错点</b><br>${esc(l.pitfall)}</div><h2>经典例题</h2><p>${esc(l.task)}</p><label for="program-notes">先写自己的思路（自动保存）</label><textarea id="program-notes" placeholder="写下输入边界、算法思路和你不确定的地方…">${esc(state.programNotes?.[l.id]||'')}</textarea><details class="program-solution"><summary>展开解题步骤、参考代码与复杂度</summary><ol>${l.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p><b>复杂度：</b>${esc(l.complexity)}</p><pre class="code-block"><code>${esc(l.code)}</code></pre><a class="btn" href="examples/${filename}" download="${filename}">下载完整 ${ext} 源码</a><h3>本地编译</h3><pre class="code-block"><code>${compiler} -Wall -Wextra -Werror -pedantic ${filename} -o example\n./example</code></pre><p>代码须在本地编译；本网页不运行代码，也不自动评判你写的程序。</p></details><h2>输入输出样例</h2><div class="program-samples">${l.cases.map((c,i)=>`<div><h3>样例 ${i+1}</h3><b>输入</b><pre class="code-block">${esc(c.input||'（无标准输入）')}</pre><b>输出</b><pre class="code-block">${esc(c.output||'（无输出）')}</pre></div>`).join('')}</div><p class="note">代码已按上述样例编译运行核对；有限样例不构成所有输入的正确性证明。规则出处：${esc(l.reference)}。</p></article><aside class="panel lesson-side"><h2>检验理解</h2><p>本知识点有 3 道客观题，覆盖概念、边界与常见错误。</p><button class="btn primary" data-action="program-test" data-id="${l.id}">开始 3 题自测</button><button class="btn" data-action="program-diagnosis">查看本学科薄弱点</button><p>当前状态：<b>${knowledgeLabels[p.status]}</b></p><p>${esc(p.reason)}</p><h3>学习顺序</h3>${index>0?`<button class="btn" data-action="program-lesson" data-id="${related[index-1].id}">上一知识点</button>`:''}${index<related.length-1?`<button class="btn" data-action="program-lesson" data-id="${related[index+1].id}">下一知识点</button>`:''}</aside></div>`;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;
 if(a==='program-search'){progQuery=$('#program-query').value.trim();render();}
 if(a==='program-clear'){progArea='全部';progQuery='';render();}
 if(a==='program-lesson'){const l=PROGRAMMING.lessons.find(l=>l.id===b.dataset.id);if(!l)return;progLanguage=l.language;state.course=l.language;progLessonId=l.id;save();go('program-lesson');}
 if(a==='program-diagnosis'){diagnosisScope=progLanguage;diagnosisArea='全部';diagnosisStatus='all';diagnosisPage=0;go('diagnosis');}
 if(a==='program-test'){
  const l=PROGRAMMING.lessons.find(l=>l.id===b.dataset.id);
  let qs=PROGRAM_CHECKS.filter(q=>l?q.lessonId===l.id:q.level===progLanguage);
  if(!l){qs=shuffle(qs);qs.sort((a,b)=>Number(!!latest(a.id))-Number(!!latest(b.id)));qs=qs.slice(0,state.sessionSize);}
  start('',qs.map(q=>q.id),false);
 }
});
document.addEventListener('change',e=>{if(e.target.id==='program-area'){progArea=e.target.value;render();}});
document.addEventListener('input',e=>{if(e.target.id==='program-notes'&&progLessonId){state.programNotes??={};state.programNotes[progLessonId]=e.target.value;save();}});

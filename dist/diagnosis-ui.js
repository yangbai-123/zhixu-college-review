let diagnosisScope='CET-4',diagnosisArea='全部',diagnosisStatus='all',diagnosisPage=0;
const knowledgeLabels={unassessed:'尚未检测',weak:'需要加强',pending:'待确认',provisional:'初步掌握',due:'待复测'};
function knowledgeScopeName(scope){return {'CET-4':'英语四级','CET-6':'英语六级','数学':'数学','C':'C 语言','C++':'C++'}[scope]||scope;}
function scopeKnowledge(){return Knowledge.analyze(state.attempts).filter(p=>p.scope===diagnosisScope&&(diagnosisArea==='全部'||p.area===diagnosisArea));}
function diagnosisReminder(){
  const points=Knowledge.analyze(state.attempts).filter(p=>p.scope===state.level);
  const weak=points.filter(p=>p.status==='weak').length,due=points.filter(p=>p.status==='due').length;
  const unknown=points.filter(p=>p.status==='unassessed').length,pending=points.filter(p=>p.status==='pending').length;
  return `<section class="knowledge-reminder" aria-label="知识点提醒"><div><b>${knowledgeScopeName(state.level)} · 知识点提醒</b><p>需要加强 ${weak} 个 · 待确认 ${pending} 个 · 待复测 ${due} 个 · 尚未检测 ${unknown} 个</p><small>尚未检测不等于不会；打开诊断可查看数学和英语各类知识点。</small></div><button class="btn primary" data-action="open-diagnosis">查看知识点诊断</button></section>`;
}
function diagnosisFeedback(q){
  const point=Knowledge.describe(q.id);if(!point)return '';
  const result=Knowledge.analyze(state.attempts).find(p=>p.id===point.id);
  return `<div class="knowledge-result" role="status"><b>知识点：${esc(point.label)} · ${knowledgeLabels[result.status]}</b><p>${esc(result.reason)}</p>${q.lessonId?`<button class="btn" data-action="program-lesson" data-id="${esc(q.lessonId)}">复习相关知识点与例题</button>`:''}<button class="btn" data-action="knowledge-point" data-point="${esc(point.id)}">继续检测这个知识点</button><button class="btn" data-action="open-diagnosis" data-scope="${esc(point.scope)}">查看诊断报告</button></div>`;
}
function diagnosis(){
  const all=scopeKnowledge(),counts=Object.fromEntries(Object.keys(knowledgeLabels).map(s=>[s,all.filter(p=>p.status===s).length]));
  const filtered=all.filter(p=>diagnosisStatus==='all'||p.status===diagnosisStatus).sort((a,b)=>Knowledge.priority[a.status]-Knowledge.priority[b.status]||a.label.localeCompare(b.label,'zh-CN'));
  diagnosisPage=Math.min(diagnosisPage,Math.max(0,Math.ceil(filtered.length/12)-1));
  const areas=[...new Set(Knowledge.analyze(state.attempts).filter(p=>p.scope===diagnosisScope).map(p=>p.area))];
  const tested=all.filter(p=>p.attempts>0).length;
  return heading('知识点诊断','依据实际作答发现薄弱点，按知识点安排下一轮练习。')+
  `<div class="tabs">${['CET-4','CET-6','数学','C','C++'].map(s=>`<button data-action="knowledge-scope" data-scope="${s}" class="${diagnosisScope===s?'active':''}">${knowledgeScopeName(s)}</button>`).join('')}</div>
  <div class="study-controls"><label for="knowledge-area">知识领域</label><select id="knowledge-area">${['全部',...areas].map(a=>`<option ${a===diagnosisArea?'selected':''}>${esc(a)}</option>`).join('')}</select><button class="btn primary" data-action="knowledge-test">开始20题抽样检测</button><button class="btn" data-action="knowledge-remedy">针对未掌握点练习</button></div>
  <div class="coverage"><b>已检测 ${tested} / ${all.length} 个知识点</b><span>检测覆盖 ≠ 掌握率；一次抽样不能覆盖整个题库。</span></div>
  <div class="knowledge-stats">${Object.entries(knowledgeLabels).map(([s,label])=>`<button class="knowledge-stat ${s} ${diagnosisStatus===s?'selected':''}" data-action="knowledge-status" data-status="${s}"><b>${counts[s]}</b><span>${label}</span></button>`).join('')}</div>
  <details class="panel knowledge-rules"><summary>这些状态如何判定？</summary><p>最近相关题答错：需要加强。答对但证据未足：待确认。连续至少3次答对，覆盖至少2道不同题目，且正确记录跨度至少24小时：初步掌握。初步掌握后至少7天未检测：待复测。没有有效作答：尚未检测。</p><p>这些是透明、可调整的学习管理规则，不是经校准的能力测评。重复题可能反映答案记忆，“初步掌握”仍需用新材料检验。只有一道题的知识点不会被判为初步掌握。听力、写作和段落翻译尚无可判分检测，显示为尚未检测。</p><p>数学的“已自查”勾选不参与判定；这里使用同一批数学题的客观检测版本，不增加独立题库数量。编程状态仅基于客观题作答，不代表独立编码能力。提醒在本网页自动更新，不发送系统通知。</p></details>
  <div class="section-head"><h2>${diagnosisStatus==='all'?'全部知识点':knowledgeLabels[diagnosisStatus]}</h2><button class="btn" data-action="knowledge-status" data-status="all">显示全部</button></div>
  ${pager(diagnosisPage,filtered.length,'knowledge-page')}<div class="knowledge-grid">${filtered.slice(diagnosisPage*12,diagnosisPage*12+12).map(p=>`<article class="knowledge-card ${p.status}"><div class="title-line"><span class="pill">${knowledgeLabels[p.status]}</span><span class="tag">${esc(p.area)}</span></div><h3>${esc(p.label)}</h3><p>${esc(p.reason)}</p><small>作答 ${p.attempts} 次 · 正确 ${p.correct} 次 · 不同题 ${p.distinct} / ${p.questionIds.length}</small>${p.lastTime?`<small>最近检测：${new Date(p.lastTime).toLocaleDateString('zh-CN')}</small>`:''}<button class="btn" data-action="knowledge-point" data-point="${esc(p.id)}" ${p.questionIds.length?'':'disabled'}>${p.questionIds.length?'检测这个知识点':'暂无可判分检测'}</button></article>`).join('')||'<div class="panel empty">当前没有此状态的知识点。</div>'}</div>${pager(diagnosisPage,filtered.length,'knowledge-page')}`;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;
  if(a==='open-diagnosis'){diagnosisScope=b.dataset.scope||state.level;diagnosisArea='全部';diagnosisStatus='all';diagnosisPage=0;go('diagnosis');}
  if(a==='knowledge-scope'){diagnosisScope=b.dataset.scope;diagnosisArea='全部';diagnosisStatus='all';diagnosisPage=0;render();}
  if(a==='knowledge-status'){diagnosisStatus=b.dataset.status;diagnosisPage=0;render();}
  if(a==='knowledge-page'){diagnosisPage=Number(b.dataset.index);render();window.scrollTo(0,0);}
  if(a==='knowledge-test'||a==='knowledge-remedy'||a==='knowledge-point'){
    const point=b.dataset.point?Knowledge.points.get(b.dataset.point):null;
    const opts={scope:point?.scope||diagnosisScope,area:point?'全部':diagnosisArea,limit:20,conceptId:point?.id||null,mode:a==='knowledge-remedy'?'remedial':'diagnostic'};
    const ids=Knowledge.select(state.attempts,opts);
    if(!ids.length){toast('当前没有可判分的未掌握点，请切换领域或查看全部知识点');return;}
    start('',ids,false);session.diagnostic=true;session.knowledgeScope=opts.scope;save();
  }
});
document.addEventListener('change',e=>{if(e.target.id==='knowledge-area'){diagnosisArea=e.target.value;diagnosisPage=0;render();}});

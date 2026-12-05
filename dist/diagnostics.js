/* Rule-based learning evidence. No predictive score or psychometric calibration. */
const Knowledge = (() => {
  const DAY = 86400000;
  const allQuestions = [...QUESTIONS, ...MATH_CHECKS, ...PROGRAM_CHECKS];
  const byId = new Map(allQuestions.map(q => [q.id, q]));
  const points = new Map();
  const mapping = new Map();
  const oldWords = {'c4-v1':'extend','c4-v2':'accidentally','c6-v1':'tentative','c6-v2':'invalidate'};
  const oldGrammar = {'c4-g1':'虚拟条件句','c6-g1':'否定倒装'};
  const translations = {
    't-4-01':'情态动词','t-4-02':'被动语态','t-4-03':'不定式','t-4-04':'非谓语动词',
    't-4-05':'时态与not until','t-4-06':'介词搭配','t-4-07':'条件状语从句',
    't-4-08':'比较级','t-4-09':'介词与动名词','t-4-10':'help与动词原形',
    't-6-11':'否定范围','t-6-12':'否定倒装','t-6-13':'让步状语从句','t-6-14':'介词搭配',
    't-6-15':'宾语从句语序','t-6-16':'比较与非谓语','t-6-17':'定语从句被动结构',
    't-6-18':'虚拟条件句','t-6-19':'比较结构','t-6-20':'情态动词被动式',
    'c4-t1':'形式宾语','c6-t1':'否定倒装'
  };
  // Each entry describes the evidence actually demanded by the question.
  const reading = {
    'c4-r1':'信息定位','c4-r2':'证据与结论边界','c6-r1':'因果与样本偏差','c6-r2':'观点概括',
    'r4-01':['信息定位','信息定位','证据与结论边界'],
    'r4-02':['信息定位','信息定位','主旨与目的'],
    'r4-03':['信息定位','信息定位','观点概括'],
    'r4-04':['信息定位','信息定位','原因与目的'],
    'r4-05':['信息定位','信息定位','信息定位'],
    'r6-01':['测量与证据边界','信息定位','观点概括'],
    'r6-02':['信息定位','作者态度','论证结构'],
    'r6-03':['因果与样本偏差','否定信息定位','证据与结论边界'],
    'r6-04':['信息定位','信息定位','观点概括'],
    'r6-05':['因果与样本偏差','信息定位','论证结构']
  };
  function register(id,label,scope,area,qid){
    if(!points.has(id))points.set(id,{id,label,scope,area,questionIds:[]});
    const p=points.get(id);
    if(qid&&!p.questionIds.includes(qid))p.questionIds.push(qid);
    if(qid)mapping.set(qid,id);
  }
  for(const q of QUESTIONS){
    let label,area;
    if(q.skill==='词汇'){area='词汇';label=q.word||oldWords[q.id];}
    else if(q.skill==='语法'){area='语法与句式';label=q.topic||oldGrammar[q.id];}
    else if(q.skill==='翻译'){area='语法与句式';label=translations[q.id];}
    else {area='阅读';label=reading[q.id]||(q.passageId?reading[q.passageId]?.[Number(q.id.split('-q').at(-1))-1]:null);}
    if(!label)throw Error('Unmapped knowledge point: '+q.id);
    register(q.level+':'+area+':'+label,label,q.level,area,q.id);
  }
  for(const q of MATH_CHECKS)register('数学:'+q.family,q.topic,'数学',q.category,q.id);
  for(const q of PROGRAM_CHECKS)register('编程:'+q.lessonId,q.topic,q.level,q.area,q.id);
  // These abilities have no objective items in this release. They remain unassessed.
  for(const scope of ['CET-4','CET-6'])for(const label of ['听力理解','写作表达','段落翻译']){
    register(scope+':人工评估:'+label,label,scope,'待专项评估');
  }
  register('数学:parameter-system','含参数三元方程组','数学','线性代数');
  function describe(qid){return points.get(mapping.get(qid));}
  function analyze(attempts,now=Date.now()){
    const records=new Map();
    // Ignore obsolete IDs and malformed dates. Derive correctness from the stored choice.
    for(const [i,a] of attempts.entries()){
      const q=byId.get(a.id),id=mapping.get(a.id);
      if(!q||!id||!Number.isFinite(a.time)||a.time>now||!Number.isInteger(a.choice)||a.choice<0||a.choice>3)continue;
      if(!records.has(id))records.set(id,[]);
      records.get(id).push({...a,correct:a.choice===q.answer,sequence:i});
    }
    return [...points.values()].map(p=>{
      const history=(records.get(p.id)||[]).sort((a,b)=>a.time-b.time||a.sequence-b.sequence);
      const latest=history.at(-1),distinct=new Set(history.map(a=>a.id)).size;
      let status='unassessed',reason=p.questionIds.length?'还没有有效作答记录。':'当前没有可判分检测题，需专项或教师评估。';
      const lastWrong=history.findLastIndex(a=>!a.correct),streak=history.slice(lastWrong+1);
      const differentCorrect=new Set(streak.map(a=>a.id)).size;
      const delayed=streak.length>=3&&streak.at(-1).time-streak[0].time>=DAY;
      if(latest){
        if(!latest.correct){status='weak';reason='最近一次相关作答错误，建议先纠错再检测。';}
        else if(differentCorrect>=2&&delayed){
          if(now-latest.time>=7*DAY){status='due';reason='曾达到初步掌握条件，但已至少7天未检测。';}
          else {status='provisional';reason='近期已连续答对至少3次，覆盖至少2道题，跨度至少24小时。';}
        }else {
          status='pending';
          reason=p.questionIds.length<2?'本知识点题目不足2道，现有结果不足以判断迁移。':
            differentCorrect<2?'最近作答正确，但还需另一道不同题目提供证据。':
            '已出现正确作答，仍需至少3次连续正确并跨24小时复测。';
        }
      }
      return {...p,status,reason,attempts:history.length,distinct,correct:history.filter(a=>a.correct).length,
        lastTime:latest?.time||null,lastQuestion:latest?.id||null,correctStreak:streak.length,
        differentCorrect,reviewAt:latest?latest.time+(status==='provisional'?7*DAY:DAY):null};
    });
  }
  const priority={weak:0,due:1,pending:2,unassessed:3,provisional:4};
  function select(attempts,{scope='CET-4',area='全部',limit=20,conceptId=null,mode='diagnostic'}={},now=Date.now()){
    const latest=new Map();for(const a of attempts){if(byId.has(a.id))latest.set(a.id,a);}
    let groups=analyze(attempts,now).filter(p=>(p.scope===scope)&&(area==='全部'||p.area===area)&&(!conceptId||p.id===conceptId)&&p.questionIds.length);
    if(mode==='remedial'&&!conceptId)groups=groups.filter(p=>p.status!=='provisional');
    groups.sort((a,b)=>(priority[a.status]-priority[b.status])||(a.lastTime||0)-(b.lastTime||0));
    // Balance areas within each priority tier; a vocabulary-rich bank must not crowd out reading.
    const balanced=[];
    for(const tier of [0,1,2,3,4]){
      const areas=new Map();
      for(const p of groups.filter(p=>priority[p.status]===tier)){
        if(!areas.has(p.area))areas.set(p.area,[]);areas.get(p.area).push(p);
      }
      while([...areas.values()].some(a=>a.length))for(const list of areas.values())if(list.length)balanced.push(list.shift());
    }
    groups=balanced;
    const buckets=groups.map(p=>[...p.questionIds].sort((a,b)=>{
      const aa=latest.get(a),bb=latest.get(b);
      return Number(!!aa)-Number(!!bb)||(aa?.time||0)-(bb?.time||0);
    }));
    const ids=[];
    while(ids.length<limit&&buckets.some(b=>b.length))for(const bucket of buckets){if(bucket.length&&ids.length<limit)ids.push(bucket.shift());}
    return ids;
  }
  return {allQuestions,byId,points,describe,analyze,select,DAY,priority};
})();

const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const path=require('node:path');process.chdir(path.resolve(__dirname,'..'));
const source=['dist/data.js','dist/bank.js','dist/math-checks.js','dist/programming-data.js','dist/diagnostics.js','dist/diagnosis-ui.js','dist/programming-ui.js','dist/app.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
const nodes=new Map(),handlers={};
const node=sel=>{if(!nodes.has(sel))nodes.set(sel,{innerHTML:'',textContent:'',classList:{toggle(){},add(){},remove(){}},insertAdjacentHTML(){}});return nodes.get(sel);};
const storage=new Map();
function context(){return vm.createContext({document:{querySelector:node,querySelectorAll:()=>[],addEventListener:(n,f)=>(handlers[n]??=[]).push(f)},window:{scrollTo(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},setTimeout:()=>0,console,Blob,URL,confirm:()=>false});}
let ctx=context();vm.runInContext(source,ctx);
function run(s){return vm.runInContext(s,ctx);}
assert.equal(run('QUESTIONS.length'),292);assert.equal(run('MATH.length'),243);
assert.equal(run('new Set(QUESTIONS.map(q=>q.id)).size'),292);
assert.equal(run('new Set(MATH.map(q=>q.id)).size'),243);
assert.equal(run('new Set(MATH.map(q=>q.problem)).size'),243);
assert.equal(run("QUESTIONS.filter(q=>q.level==='CET-4').length"),146);
assert.equal(run("QUESTIONS.filter(q=>q.level==='CET-6').length"),146);
assert.equal(run('new Set(QUESTIONS.filter(q=>q.word).map(q=>q.word)).size'),100);
run(`for(const q of QUESTIONS){if(q.options.length!==4||new Set(q.options).size!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>3||!q.explanation)throw Error(q.id);}`);
for(const p of ['home','english','bank','math','programming','notebook','sources','settings','writing']){run(`go('${p}')`);assert.ok(node('#content').innerHTML.length>300);}
run(`state.drafts['CET-4']={essay:'</textarea><script>1</script>',outline:'',checks:[]};go('writing');`);
assert.ok(!node('#content').innerHTML.includes('<script>1'));
run(`state=fresh();start('全部');`);assert.equal(run('session.ids.length'),10);
// All fresh items must come before already attempted items in unseen-priority mode.
run(`state.attempts=QUESTIONS.filter(q=>q.level==='CET-4').slice(0,140).map(q=>({id:q.id,correct:true}));start('全部');`);
assert.equal(run('session.ids.slice(0,6).filter(id=>!latest(id)).length'),6);
run(`state=fresh();start('', ['c4-v1']);`);
function click(dataset){const e={target:{closest:s=>s==='[data-action]'?{dataset}:null}};for(const h of handlers.click)h(e);}
click({action:'choose',index:'1'});click({action:'submit'});click({action:'submit'});
assert.equal(run('state.attempts.length'),1);assert.equal(run('wrongs().length'),1);
assert.equal(JSON.parse(storage.get('zhixu-review-v1')).activeSession.submitted,true);
// Reload context; the submitted state must remain submitted, preventing a second record.
for(const key of Object.keys(handlers))handlers[key]=[];ctx=context();vm.runInContext(source,ctx);
assert.equal(run('submitted'),true);click({action:'submit'});assert.equal(run('state.attempts.length'),1);
run(`start('', ['c4-v1']);`);click({action:'choose',index:'0'});click({action:'submit'});assert.equal(run('wrongs().length'),0);
run(`bankQuery='ambiguous';state.level='CET-6';go('bank');`);assert.equal(run('filteredBank().length'),2);
run(`mathFilter='线性代数';mathTopic='参数与矩阵秩';go('math');`);assert.equal(run('filteredMath().length'),20);
run(`mathPage=1;go('math');`);assert.ok(node('#content').innerHTML.includes('变式 20'));
console.log('PASS: 535 entries, IDs/options, 9 views, pagination/search, unseen-first, escaping, submit idempotence, saved-session restore');
// Subject selection resets stale filters and persists the chosen course.
run("mathTopic='参数与矩阵秩';mathStatus='已完成';mathPage=4;bankQuery='stale';");
click({action:'select-course',course:'概率统计'});
assert.equal(run('page'),'math');assert.equal(run('mathFilter'),'概率统计');
assert.equal(run('mathTopic'),'全部');assert.equal(run('mathStatus'),'全部');assert.equal(run('mathPage'),0);
assert.equal(run('filteredMath().length'),61);assert.equal(run('state.course'),'概率统计');
assert.equal(JSON.parse(storage.get('zhixu-review-v1')).course,'概率统计');
click({action:'course-diagnosis',kind:'math'});
assert.equal(run('diagnosisScope'),'数学');assert.equal(run('diagnosisArea'),'概率统计');
assert.ok(run("scopeKnowledge().length")>0);assert.ok(run("scopeKnowledge().every(p=>p.area==='概率统计')"));
click({action:'select-course',course:'CET-6'});
assert.equal(run('page'),'english');assert.equal(run('state.level'),'CET-6');assert.equal(run('bankQuery'),'');
run("start('全部')");assert.ok(run("session.ids.every(id=>Knowledge.byId.get(id).level==='CET-6')"));
click({action:'subject-group',value:'数学'});run("go('home')");
assert.ok(node('#content').innerHTML.includes('选择线性代数'));assert.ok(!node('#content').innerHTML.includes('选择大学英语四级'));
const previous=run('state.course');click({action:'select-course',course:'programming'});
assert.equal(run('page'),'programming-plan');assert.equal(run('state.course'),previous);
console.log('PASS: subject routing, clean filters, persistent preference, scoped diagnostics, CET-6 deck, course groups, planned-module handling');
assert.equal(run('PROGRAMMING.lessons.length'),24);assert.equal(run('PROGRAM_CHECKS.length'),72);
assert.equal(run('new Set(PROGRAM_CHECKS.map(q=>q.id)).size'),72);
assert.equal(run("[...Knowledge.points.values()].filter(p=>['C','C++'].includes(p.scope)).length"),24);
for(const lang of ['C','C++']){
 click({action:'select-course',course:lang});assert.equal(run('page'),'programming');assert.equal(run('progLanguage'),lang);assert.equal(run('filteredProgramLessons().length'),12);
 click({action:'program-diagnosis'});assert.equal(run('diagnosisScope'),lang);assert.equal(run('scopeKnowledge().length'),12);
 run(`selectCourse('${lang}');progArea='标准库与资源';progQuery='stale';`);click({action:'select-course',course:lang});assert.equal(run('progArea'),'全部');assert.equal(run('progQuery'),'');
 click({action:'program-test'});assert.ok(run(`session.ids.every(id=>Knowledge.byId.get(id).level==='${lang}')`));assert.equal(run('session.knowledgeScope'),lang);
 click({action:'quiz-return'});assert.equal(run('page'),'programming');
}
click({action:'program-lesson',id:'c-pointer'});assert.equal(run('page'),'program-lesson');assert.equal(run('progLanguage'),'C');
assert.ok(node('#content').innerHTML.includes('&lt;stdio.h&gt;'));assert.ok(node('#content').innerHTML.includes('examples/c-pointer.c'));
run(`state.programNotes={'c-pointer':'</textarea><script>bad</script>'};render();`);assert.ok(!node('#content').innerHTML.includes('<script>bad'));
click({action:'program-test',id:'c-pointer'});assert.equal(run('session.ids.length'),3);assert.ok(run("session.ids.every(id=>Knowledge.byId.get(id).lessonId==='c-pointer')"));
run('choice=(Knowledge.byId.get(session.ids[0]).answer+1)%4;submitted=false');click({action:'submit'});
assert.equal(run("Knowledge.analyze(state.attempts).find(p=>p.id==='编程:c-pointer').status"),'weak');assert.ok(run("wrongs().some(q=>q.lessonId==='c-pointer')"));
assert.ok(node('#content').innerHTML.includes('复习相关知识点与例题'));
click({action:'quiz-return'});assert.equal(run('page'),'program-lesson');
run("progLanguage='C++';progQuery='RAII';progArea='全部'");assert.equal(run('filteredProgramLessons().length'),1);
for(const q of run('PROGRAM_CHECKS')){assert.equal(new Set(q.options).size,4);assert.ok(q.explanation);assert.ok(q.options[q.answer]);}
console.log('PASS: C/C++ routing, 24 concepts, 72 self-tests, scoped diagnosis, source downloads, notes escaping, wrong-answer evidence and lesson remediation');

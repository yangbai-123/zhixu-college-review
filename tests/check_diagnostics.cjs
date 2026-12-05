const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const c=vm.createContext({console});
vm.runInContext(['dist/data.js','dist/bank.js','dist/math-checks.js','dist/programming-data.js','dist/diagnostics.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n'),c);
const K=vm.runInContext('Knowledge',c),now=Date.UTC(2026,11,5,12),D=K.DAY;
const first='v-4-abandon-context',second='v-4-abandon-recall',point=K.describe(first).id;
const record=(id,time,correct=true)=>({id,time,choice:correct?K.byId.get(id).answer:(K.byId.get(id).answer+1)%4});
const state=(a,time=now)=>K.analyze(a,time).find(p=>p.id===point);
assert.equal(state([]).status,'unassessed');
assert.equal(state([record(first,now-D,false)]).status,'weak');
assert.equal(state([record(first,now-D)]).status,'pending');
// Repeating one item must not satisfy the different-question requirement.
assert.equal(state([record(first,now-2*D),record(first,now-D),record(first,now)]).status,'pending');
// Massed correct responses on different items are still insufficient.
assert.equal(state([record(first,now-3000),record(second,now-2000),record(first,now-1000)]).status,'pending');
const good=[record(first,now-2*D),record(second,now-D),record(first,now)];
assert.equal(state(good).status,'provisional');
assert.equal(state(good,now+7*D).status,'due');
assert.equal(state([...good,record(second,now,false)]).status,'weak');
assert.equal(state([record(first,now+1)]).status,'unassessed');
assert.equal(state([{id:first,time:now,correct:true}]).status,'unassessed');
// Old successes cannot override a subsequent error; correct streak restarts after error.
assert.equal(state([...good,record(first,now,false),record(second,now)]).status,'pending');
// Invalid / obsolete records do not inflate coverage.
const clean=K.analyze([{id:'removed-id',time:now,choice:0}]);assert.equal(clean.filter(p=>p.attempts).length,0);
const allMath=K.analyze([]).filter(p=>p.scope==='数学');assert.equal(allMath.filter(p=>p.questionIds.length).length,12);
assert.equal(allMath.filter(p=>p.attempts).length,0); // no inference from self-marked maths
assert.equal(K.allQuestions.length,604);assert.equal(vm.runInContext('MATH_CHECKS.length',c),240);
for(const q of K.allQuestions){assert.ok(K.describe(q.id),q.id);assert.equal(new Set(q.options).size,4,q.id);assert.ok(q.options[q.answer]);}
const deck=K.select([],{scope:'CET-4',limit:20},now);assert.equal(deck.length,20);assert.equal(new Set(deck).size,20);
assert.ok(new Set(deck.map(id=>K.describe(id).area)).size>=3);
const math=K.select([],{scope:'数学',limit:20},now);assert.equal(math.length,20);assert.equal(new Set(math.map(id=>K.describe(id).id)).size,12);
const target=K.select([record(first,now,false)],{scope:'CET-4',conceptId:point,limit:20},now);
assert.equal(target.length,2);assert.equal(target[0],second); // unseen variant first
for(const q of K.allQuestions.filter(q=>q.subject==='数学')){
 const m=vm.runInContext('MATH',c).find(m=>m.id===q.mathId);assert.equal(q.options[q.answer],m.result);
}
console.log('PASS: unassessed/weak/pending/provisional/due, delayed retention, distinct items, error reset, invalid records, area-balanced sampling, 240 math checks');

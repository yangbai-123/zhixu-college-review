"""Build browser data and complete downloadable examples from source JSON."""
import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'content/programming.json').read_text());questions=[]
for l in data['lessons']:
 for i,q in enumerate(l['questions']):
  k=i%4;ops=q['options'][k:]+q['options'][:k]
  questions.append(dict(id=l['id']+'-q'+str(i+1),level=l['language'],skill='编程',topic=l['title'],area=l['area'],lessonId=l['id'],prompt=q['prompt'],options=ops,answer=(q['answer']-k)%4,explanation=q['explanation'],error=l['pitfall']))
 ext='.c' if l['language']=='C' else '.cpp'
 p=root/'dist/examples'/(l['id']+ext);p.parent.mkdir(parents=True,exist_ok=True);p.write_text(l['code'])
(root/'dist/programming-data.js').write_text('/* Generated from content/programming.json */\nconst PROGRAMMING='+json.dumps(data,ensure_ascii=False)+';\nconst PROGRAM_CHECKS='+json.dumps(questions,ensure_ascii=False)+';\n')
print(f'Programming: {len(data["lessons"])} concepts, 24 complete examples, {len(questions)} objective checks')

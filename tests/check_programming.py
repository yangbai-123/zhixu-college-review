"""Compile every published program and compare samples plus independent edge cases."""
import json,math,random,subprocess,tempfile,platform
from pathlib import Path
root=Path(__file__).resolve().parents[1];data=json.loads((root/'content/programming.json').read_text());rng=random.Random(20261205);runs=0
with tempfile.TemporaryDirectory() as tmp:
 for l in data['lessons']:
  cid=l['id'];is_c=l['language']=='C';src=root/'dist/examples'/(cid+('.c' if is_c else '.cpp'));exe=Path(tmp)/cid
  assert src.read_text()==l['code'],cid
  c=subprocess.run(['cc' if is_c else 'c++','-std=c11' if is_c else '-std=c++17','-Wall','-Wextra','-Werror','-pedantic','-fsanitize=undefined','-fno-sanitize-recover=all',str(src),'-o',str(exe)],capture_output=True,text=True,timeout=25)
  assert c.returncode==0,(cid,c.stderr)
  def check(inp,out):
   global runs
   r=subprocess.run([str(exe)],input=inp,capture_output=True,text=True,timeout=3)
   assert r.returncode==0,(cid,inp,r.stderr)
   assert r.stdout==out,(cid,inp,out,r.stdout)
   assert not r.stderr,(cid,r.stderr)
   runs+=1
  for case in l['cases']:check(case['input'],case['output'])
  if cid in ['c-reverse','c-sort','c-memory','c-list','cpp-vector']:
   for n in [0,1,2,7,20,100]:
    v=[rng.randint(-10000,10000) for _ in range(n)];inp=str(n)+' '+' '.join(map(str,v))+'\n'
    out=(' '.join(map(str,reversed(v)))+'\n' if cid in ['c-reverse','c-list'] else ' '.join(map(str,sorted(v)))+'\n' if cid=='c-sort' else f'{sum(v)}\n' if cid=='c-memory' else f'{n} {sum(v)}\n')
    check(inp,out)
  if cid=='c-gcd':
   for _ in range(20):
    a,b=rng.randrange(1000001),rng.randrange(1000001);check(f'{a} {b}\n',f'{math.gcd(a,b)}\n')
  if cid=='c-recursion':
   for n in range(21):check(f'{n}\n',f'{math.factorial(n)}\n')
  if cid in ['c-search','cpp-lower']:
   for n in [0,1,2,25,100]:
    v=[rng.randint(-10,10) for _ in range(n)];x=rng.randint(-15,15);ordered=sorted(v)
    if cid=='c-search':v=ordered;ans=v.index(x) if x in v else -1
    else:ans=sum(t<x for t in ordered)
    check(f'{n} {x} '+' '.join(map(str,v))+'\n',f'{ans}\n')
  if cid=='cpp-sort':
   v=[(rng.randrange(30),rng.randrange(5)) for _ in range(100)]
   check('100 '+' '.join(f'{i} {s}' for i,s in v)+'\n',''.join(f'{i} {s}\n' for i,s in sorted(v,key=lambda p:(-p[1],p[0]))))
  if cid=='cpp-stack':
   for s,o in [('()','YES'),('}{','NO'),('([]{})','YES'),('(()','NO'),('[]'*50,'YES')]:check(s+'\n',o+'\n')
print(f'PASS: 24 C11/C++17 programs, {runs} input/output runs, strict warnings and undefined-behavior sanitizer; {platform.system()} {platform.machine()}')

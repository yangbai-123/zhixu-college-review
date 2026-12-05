"""Independent symbolic/enumeration checks for each generated math instance."""
import json
from pathlib import Path
from fractions import Fraction as F
from itertools import product
import sympy as s

ROOT=Path(__file__).resolve().parents[1]
specs=json.loads((ROOT/'content/math-verification.json').read_text())
x,t,lam=s.symbols('x t lam',real=True)
counts={}
for q in specs:
    family=q['family']; counts[family]=counts.get(family,0)+1
    if family=='limit':
        actual=s.limit((s.sqrt(q['a']**2+x)-q['a'])/x,x,0)
        assert actual==s.Rational(q['expected']),q['id']
    elif family=='derivative':
        f=x**q['n']+q['b']*x-q['c']
        assert s.diff(f,x).subs(x,q['point'])==int(q['expected']),q['id']
    elif family=='integral':
        actual=s.integrate(x**q['n']+q['b']*x,(x,0,q['upper']))
        assert actual==s.Rational(q['expected']),q['id']
    elif family=='parts':
        c,k=q['c'],q['k'];actual=s.integrate((x+c)*s.exp(k*x),(x,1,2))
        expected=s.sympify(q['expectedExpression'],locals={'exp':s.exp})
        assert s.simplify(actual-expected)==0,q['id']
    elif family=='minimum':
        f=q['a']*(x-q['center'])**2+q['base']
        stationary=s.solve(s.diff(f,x),x)
        assert stationary==[q['center']] and s.diff(f,x,2)>0,q['id']
        assert f.subs(x,stationary[0])==q['base'],q['id']
    elif family=='determinant':
        A=s.Matrix(q['matrix']);assert A.det()==q['expected'] and A.rank()==2,q['id']
    elif family=='system':
        A=s.Matrix([[1,1],[1,q['coef']]])
        assert A.inv()*s.Matrix([q['rhs'],q['rhs2']])==s.Matrix([q['x'],q['y']]),q['id']
    elif family=='rank':
        A=s.Matrix([[1,q['p']],[q['q'],t]])
        assert s.solve(A.det(),t)==[q['critical']],q['id']
        assert A.subs(t,q['critical']).rank()==1,q['id']
        assert A.subs(t,q['critical']+1).rank()==2,q['id']
    elif family=='eigenvalue':
        eig=s.Matrix(q['matrix']).eigenvals()
        assert sorted(eig)==q['eigenvalues'] and all(v==1 for v in eig.values()),q['id']
    elif family=='conditional':
        n=q['sides'];condition=[(a,b) for a,b in product(range(1,n+1),repeat=2) if a==n or b==n]
        favorable=sum(a==b==n for a,b in condition)
        assert F(favorable,len(condition))==F(q['expected']),q['id']
    elif family=='bayes':
        prior,pa,pb=map(F,(q['prior'],q['pa'],q['pb']))
        # Enumerate a finite population exactly matching the rational source model.
        weights=[prior*pa,prior*(1-pa),(1-prior)*pb,(1-prior)*(1-pb)]
        population=s.ilcm(*[w.denominator for w in weights])
        cells=[int(w*population) for w in weights]
        assert F(cells[2],cells[0]+cells[2])==F(q['expected']),q['id']
    elif family=='binomial':
        n=q['n'];p=s.Rational(q['p'])
        pmf=[s.binomial(n,k)*p**k*(1-p)**(n-k) for k in range(n+1)]
        mean=sum(k*pk for k,pk in enumerate(pmf));variance=sum((k-mean)**2*pk for k,pk in enumerate(pmf))
        assert sum(pmf)==1 and mean==s.Rational(q['mean']) and variance==s.Rational(q['variance']),q['id']
    else: raise AssertionError(family)
assert len(specs)==240 and len(counts)==12 and set(counts.values())=={20}
# The three original examples are retained and checked separately.
assert s.integrate((x+1)*s.exp(2*x),(x,0,1))==(3*s.exp(2)-1)/4
assert s.Matrix([[1,1,1],[2,3,4],[3,4,t]]).det()==t-5
assert F(40,100)*F(5,100)/(F(60,100)*F(2,100)+F(40,100)*F(5,100))==F(5,8)
print('PASS: 240 parameter variants across 12 families + 3 retained examples')

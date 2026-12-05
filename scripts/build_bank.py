"""Build reproducible teaching exercises; no network, secrets or runtime dependencies."""
import json
import re
from pathlib import Path
from fractions import Fraction as F
from math import comb
from hashlib import sha256
from collections import Counter

ROOT = Path(__file__).resolve().parents[1]
english, maths, verification = [], [], []

def rows(name):
    for line in (ROOT / 'content' / name).read_text().splitlines():
        if line.strip() and not line.startswith('#'):
            yield line.split('|')

def question(qid, level, skill, prompt, options, explanation, **extra):
    # Rotate the correct answer deterministically; a stable ID keeps old attempts valid.
    offset = sum(qid.encode()) % 4
    options = options[offset:] + options[:offset]
    answer = (-offset) % 4
    assert len(options) == len(set(options)) == 4, qid
    english.append(dict(id=qid, level=f'CET-{level}', skill=skill, prompt=prompt,
                        options=options, answer=answer, explanation=explanation,
                        error=extra.pop('error', skill+'理解'), difficulty='编辑估计',
                        origin='项目编写', reviewStatus='自检，待独立审稿', **extra))

vocab = list(rows('vocabulary.txt'))
assert len(vocab) == 100
assert len({r[1] for r in vocab}) == 100
for i, (level, word, meaning, sentence, usage) in enumerate(vocab):
    assert re.search(r'\b'+re.escape(word)+r'\b', sentence, re.I), word
    # Chinese alternatives are different contextual meanings, not invented English senses.
    alternatives = []
    for j in range(1, 100):
        r = vocab[(i + j*7) % 100]
        if r[2] != meaning and r[2] not in alternatives:
            alternatives.append(r[2])
        if len(alternatives) == 3:
            break
    question(f'v-{level}-{word}-context', level, '词汇',
             f'根据例句，{word} 在此处最准确的中文含义是什么？',
             [meaning, *alternatives], f'本句中 {word} 表示“{meaning}”。{usage} 其余选项均不对应该词在本句中的义项。',
             passage=sentence, word=word, conceptId=f'word-{word}', subtype='语境义项')
    # Reverse direction is labelled as another training task on the SAME concept.
    options = [word] + [vocab[(i+k) % 100][1] for k in (13, 27, 41)]
    question(f'v-{level}-{word}-recall', level, '词汇',
             f'词汇回忆：哪个词对应“{meaning}”（本词条义项）？', options,
             f'{word}：{meaning}。例句：{sentence} {usage} 这是同一词条的反向训练，不是新增知识点。',
             word=word, conceptId=f'word-{word}', subtype='反向回忆')

for i, (level, topic, prompt, right, a, b, c, explanation) in enumerate(rows('grammar.txt'), 1):
    question(f'g-{level}-{i:02}', level, '语法', prompt, [right,a,b,c], explanation,
             topic=topic, conceptId=f'grammar-{topic}', error=topic)
for i, (level, text, right, a, b, c, explanation) in enumerate(rows('translation.txt'), 1):
    question(f't-{level}-{i:02}', level, '翻译', f'选择准确且符合语法的译文：“{text}”',
             [right,a,b,c], explanation, conceptId=f'translation-{i}', subtype='句子辨析')
passages = json.loads((ROOT/'content/reading.json').read_text())
for passage in passages:
    for i, q in enumerate(passage['questions'], 1):
        question(f"{passage['id']}-q{i}", passage['level'][-1], '阅读', q['prompt'], q['options'],
                 q['explanation'], passage=passage['passage'], passageId=passage['id'],
                 title=passage['title'], conceptId=f"{passage['id']}-q{i}")

def fmt(value):
    value = F(value)
    return str(value.numerator) if value.denominator == 1 else str(value)

def add(family, index, category, topic, problem, steps, check, mistake, answer, spec, practice):
    qid=f'm-{family}-{index:02}'
    maths.append(dict(id=qid,category=category,topic=topic,family=family,variant=index,
                      title=f'{topic} · 变式 {index:02}', tags=f'{topic} · 基础训练 · 参数变式',
                      problem=problem, solution=f'<p><b>方法与步骤：</b></p>{steps}<p><b>答案：</b>{answer}</p>'
                      f'<p><b>检验：</b>{check}</p><p><b>易错点：</b>{mistake}</p>',
                      exercise=practice,answer=answer,result=answer, origin='项目编写的参数变式',
                      reviewStatus='计算核验，待独立审稿'))
    verification.append(dict(id=qid,family=family,**spec))

for i in range(1,21):
    a=i+1
    # CALCULUS 1: continuity and rationalization, with nonzero positive a.
    lim=F(1,2*a)
    add('limit',i,'高等数学','极限与有理化',
        f'求 lim<sub>x→0</sub> [√({a*a}+x) − {a}] / x。',
        f'<p>x 在 0 的足够小邻域内时，根式有定义。x ≠ 0 时乘以共轭：</p>'
        f'<div class="math-formula">[√({a*a}+x)−{a}]/x = 1/[√({a*a}+x)+{a}]。</div>'
        f'<p>右端在 x=0 处分母为 {2*a} ≠ 0，可直接取极限。</p>',
        f'共轭乘积为 ({a*a}+x)−{a*a}=x，约去 x 仅在 x≠0 时进行，不影响极限。',
        '不要把 0/0 当成极限值；先变形再代入。',fmt(lim),{'a':a,'expected':fmt(lim)},
        '遮住解答，说明为何可以在去心邻域中约去 x；然后求出原题极限。')
    n=i%5+2; b=i%4+1; point=i%3+1
    result=n*point**(n-1)+b
    add('derivative',i,'高等数学','导数与切线斜率',
        f'已知 f(x)=x<sup>{n}</sup>+{b}x−{i}，求曲线在 x={point} 处的切线斜率。',
        f'<p>多项式处处可导，切线斜率等于该点导数。</p><div class="math-formula">f′(x)={n}x<sup>{n-1}</sup>+{b}<br>'
        f'f′({point})={n}×{point}<sup>{n-1}</sup>+{b}={result}。</div>',
        '导数定义中对差商取极限，也得到幂函数求导法则；常数项的导数为0。',
        '题目要求斜率而非函数值，不要把 f(x) 直接代入当答案。',str(result),
        {'n':n,'b':b,'c':i,'point':point,'expected':str(result)},
        '独立写出 f′(x)，再代入题目中的横坐标，核对是否把常数项求导为0。')
    n=i%4+1; b=i+2; upper=i%3+1
    val=F(upper**(n+1),n+1)+F(b*upper**2,2)
    add('integral',i,'高等数学','多项式定积分',
        f'计算 ∫<sub>0</sub><sup>{upper}</sup> (x<sup>{n}</sup>+{b}x) dx。',
        f'<p>被积函数连续，逐项积分并用牛顿—莱布尼茨公式：</p><div class="math-formula">F(x)=x<sup>{n+1}</sup>/{n+1}+{b}x²/2<br>'
        f'I=F({upper})−F(0)={upper}<sup>{n+1}</sup>/{n+1}+{b}×{upper}²/2={fmt(val)}。</div>',
        f'对 F(x) 求导得到 x<sup>{n}</sup>+{b}x，且 F(0)=0。',
        '定积分先求原函数，再作上限减下限；保留分数可避免舍入误差。',fmt(val),
        {'n':n,'b':b,'upper':upper,'expected':fmt(val)},
        '不看步骤，分别对两项积分，再检查上、下限代入的顺序。')
    c=i; k=i%3+1
    # Use an interval and polynomial with a clean verified antiderivative.
    ans=f'[{k*(2+c)-1}e^{2*k} − {k*(1+c)-1}e^{k}] / {k*k}'
    add('parts',i,'高等数学','分部积分',
        f'计算 ∫<sub>1</sub><sup>2</sup> (x+{c})e<sup>{k}x</sup> dx。',
        f'<p>取 u=x+{c}，dv=e<sup>{k}x</sup>dx，则 du=dx，v=e<sup>{k}x</sup>/{k}。</p>'
        f'<div class="math-formula">F(x)=((x+{c})/{k}−1/{k*k})e<sup>{k}x</sup><br>I=F(2)−F(1)。</div>',
        f'乘积求导可得 F′(x)=(x+{c})e<sup>{k}x</sup>。',
        f'对指数积分时需除以 {k}；作端点差时保留整个括号。',ans,
        {'c':c,'k':k,'expectedExpression':f'({k*(2+c)-1}*exp({2*k})-({k*(1+c)-1})*exp({k}))/{k*k}'},
        '先求原函数再独立作端点差；此题以精确指数表达式为答案。')
    coeff=i%4+1; center=i-10; base=2*i+3
    add('minimum',i,'高等数学','二次函数最值',
        f'求 f(x)={coeff}(x−({center}))²+{base} 在实数域上的最小值及取到处。',
        f'<p>因 {coeff}>0，平方项非负，且仅在 x={center} 时为0。</p>'
        f'<p>也可求 f′(x)={2*coeff}(x−({center}))，其唯一零点为 {center}，f″(x)={2*coeff}>0；结合二次式判定全局最小值。</p>',
        f'代入 x={center} 得 {base}，其他 x 的平方项严格为正。',
        '单靠驻点条件不能一般性地证明全局最小，需结合函数结构。',
        f'最小值 {base}，在 x={center} 处取到。',{'a':coeff,'center':center,'base':base},
        '用配方法和导数法各说明一次：最小值是多少，在哪一点取到？')
    # LINEAR ALGEBRA
    b=i%5+1;c=i%3+1;d=i+4
    det=a*d-b*c
    add('determinant',i,'线性代数','二阶行列式',
        f'计算矩阵 A=[[{a}, {b}], [{c}, {d}]] 的行列式，并判断 A 是否可逆。',
        f'<div class="math-formula">det(A)={a}×{d}−{b}×{c}={det}。</div><p>方阵可逆当且仅当行列式不为0，因此本题 A 可逆。</p>',
        f'对角线乘积相减，且 {det}≠0。', '行列式不是四个元素的和，也不是两条对角线乘积之和。',
        f'det(A)={det}，A 可逆。',{'matrix':[[a,b],[c,d]],'expected':det},
        '先按 ad−bc 独立计算，再判断是否非零；不要把可逆与对称混为一谈。')
    u=i%5-2;v=i%4+1;coef=i%3+2;rhs=u+v;rhs2=u+coef*v
    add('system',i,'线性代数','二元线性方程组',
        f'解方程组：x+y={rhs}；x+{coef}y={rhs2}。',
        f'<p>第二式减第一式，得 {coef-1}y={rhs2-rhs}，所以 y={v}；代回第一式，x={u}。</p>',
        f'{u}+{v}={rhs}，{u}+{coef}×{v}={rhs2}。系数行列式为 {coef-1}≠0。',
        '消元时右端常数也要做相同运算；写出两个未知量。',f'(x,y)=({u},{v})',
        {'coef':coef,'rhs':rhs,'rhs2':rhs2,'x':u,'y':v},
        '遮住推导，用消元法求解，并将 x、y 代入两个原方程。')
    p=i%4+1;q=i+2
    add('rank',i,'线性代数','参数与矩阵秩',
        f'讨论矩阵 A=[[1, {p}], [{q}, t]] 随实参数 t 变化时的秩。',
        f'<p>第二行减去第一行的 {q} 倍，得到 [0, t−{p*q}]。</p>'
        f'<p>若 t≠{p*q}，有两个主元，秩为2；若 t={p*q}，第二行为零，而第一行非零，秩为1。</p>',
        f'det(A)=t−{p*q}；在零点时两行成比例且矩阵非零。',
        '行列式为0只说明秩小于2，不能直接说秩为0。',
        f't≠{p*q} 时秩2；t={p*q} 时秩1。',{'p':p,'q':q,'critical':p*q},
        '先求使行列式为0的参数，再通过非零行或非零一阶子式确定该处的秩。')
    l1=i;l2=i+2;off=i%4+1
    add('eigenvalue',i,'线性代数','三角矩阵特征值',
        f'求 A=[[{l1}, {off}], [0, {l2}]] 的特征值。',
        f'<div class="math-formula">det(λI−A)=(λ−{l1})(λ−{l2})。</div>'
        f'<p>令特征多项式为0，得 λ₁={l1}，λ₂={l2}。</p>',
        f'两个根之和为 {l1+l2}=tr(A)，乘积为 {l1*l2}=det(A)。',
        '非对角元素可能影响特征向量，但不改变三角矩阵的对角特征值。',
        f'λ={l1} 或 {l2}',{'matrix':[[l1,off],[0,l2]],'eigenvalues':[l1,l2]},
        '先写出 λI−A，求行列式，并用迹和行列式核对根的和与积。')
    # PROBABILITY: exact fractions, explicit model assumptions.
    sides=i+3
    prob=F(1,2*sides-1)
    add('conditional',i,'概率统计','等可能条件概率',
        f'独立掷两枚公平的 {sides} 面骰子，每枚点数为1至{sides}。已知至少一枚为 {sides}，求两枚均为 {sides} 的概率。',
        f'<p>有序样本空间有 {sides*sides} 个等可能结果。条件事件由第一枚为{sides}或第二枚为{sides}构成，计数为 {sides}+{sides}−1={2*sides-1}。</p>'
        f'<p>其中两枚均为{sides}仅有1种，所以条件概率为 1/{2*sides-1}。</p>',
        f'P(两枚均为{sides}) / P(至少一枚为{sides}) = (1/{sides*sides}) / ({2*sides-1}/{sides*sides})。',
        '观察机制已明确为“至少一枚”；不能改成“已知第一枚”，两种条件不同。',fmt(prob),
        {'sides':sides,'expected':fmt(prob)},
        '枚举条件事件的有序结果，并解释为何交集只扣除一次。')
    prior=F(i+2,25);pa=F(i%4+1,100);pb=F(i%5+5,100)
    total=prior*pa+(1-prior)*pb;post=(1-prior)*pb/total
    add('bayes',i,'概率统计','全概率与贝叶斯公式',
        f'零件仅来自 A、B 两条生产线，A 占 {fmt(prior)}，B 占其余。次品率 P(D|A)={fmt(pa)}、P(D|B)={fmt(pb)}。从混合整批等可能抽取一件，已知为次品，求来自 B 的概率。',
        f'<p>A、B 互斥且穷尽。先用全概率公式：</p><div class="math-formula">P(D)=({fmt(prior)})×({fmt(pa)})+({fmt(1-prior)})×({fmt(pb)})={fmt(total)}。<br>'
        f'P(B|D)=({fmt(1-prior)})×({fmt(pb)})/({fmt(total)})={fmt(post)}。</div>',
        f'P(A|D)={fmt(prior*pa/total)}，与 P(B|D) 相加为1。',
        'P(D|B) 与 P(B|D) 的条件相反；分母需含两个来源。',fmt(post),
        {'prior':fmt(prior),'pa':fmt(pa),'pb':fmt(pb),'expected':fmt(post)},
        '先列出来源划分，再写全概率分母；不要假设两个来源的比例相等。')
    n=i+2;p=F(i%4+1,5);mean=n*p;var=n*p*(1-p)
    add('binomial',i,'概率统计','二项分布的期望与方差',
        f'进行 {n} 次相互独立的伯努利试验，每次成功概率恒为 {fmt(p)}。令 X 为成功次数，求 E(X) 与 Var(X)。',
        f'<p>次数固定、相互独立且成功概率相同，故 X ~ Bin({n}, {fmt(p)})。</p>'
        f'<div class="math-formula">E(X)=np={fmt(mean)}<br>Var(X)=np(1−p)={fmt(var)}。</div>',
        '将 X 表示为独立0/1指示变量之和，期望可加，独立性使协方差项为0。',
        '方差是 np(1−p)，不是 np²；独立性是使用二项模型的前提。',
        f'E(X)={fmt(mean)}，Var(X)={fmt(var)}',
        {'n':n,'p':fmt(p),'mean':fmt(mean),'variance':fmt(var)},
        '用指示变量推导公式，再代入；额外说明若试验相关，方差计算会缺少什么项。')

assert len(english)==280
assert len(maths)==240
math_checks=[]
for m,q in zip(maths,verification):
    family=q['family']; right=m['result']
    if family in ('limit','derivative','integral','conditional','bayes'):
        v=F(q['expected']); alternatives=[fmt(v+1),fmt(v-1),fmt(-v)]
    elif family=='determinant':
        v=q['expected'];alternatives=[f'det(A)={v+1}，A 可逆。',f'det(A)={v-1}，A 可逆。',f'det(A)={v}，A 不可逆。']
    elif family=='system':
        u,v=q['x'],q['y'];alternatives=[f'(x,y)=({u+1},{v})',f'(x,y)=({u},{v+1})',f'(x,y)=({u-1},{v-1})']
    elif family=='rank':
        c=q['critical'];alternatives=[f't≠{c} 时秩1；t={c} 时秩2。',f'任意 t 时秩2。',f't≠{c+1} 时秩2；t={c+1} 时秩1。']
    elif family=='eigenvalue':
        a,b=q['eigenvalues'];alternatives=[f'λ={a+1} 或 {b}',f'λ={a} 或 {b+1}',f'λ={a+b} 或 0']
    elif family=='minimum':
        b,c=q['base'],q['center'];alternatives=[f'最小值 {b+1}，在 x={c} 处取到。',f'最小值 {b}，在 x={c+1} 处取到。','在实数域上没有最小值。']
    elif family=='binomial':
        u,v=F(q['mean']),F(q['variance']);alternatives=[f'E(X)={fmt(u+1)}，Var(X)={fmt(v)}',f'E(X)={fmt(u)}，Var(X)={fmt(v+1)}',f'E(X)={fmt(-u)}，Var(X)={fmt(v)}']
    elif family=='parts':
        alternatives=[f'({right}) + 1',f'({right}) − 1',f'−({right})']
    else: raise AssertionError(family)
    options=[right,*alternatives];assert len(set(options))==4,m['id']
    qid='check-'+m['id'];offset=sum(qid.encode())%4;options=options[offset:]+options[:offset]
    # Plain text for accessible feedback; the source solution remains on the maths page.
    explanation=re.sub(r'</?(?:p|div|br|sup|sub)[^>]*>', ' ',m['solution'])
    explanation=re.sub('<[^>]+>','',explanation)
    math_checks.append(dict(id=qid,level='数学',subject='数学',category=m['category'],skill=m['topic'],
                            topic=m['topic'],family=family,mathId=m['id'],mathMarkup=True,
                            prompt=m['problem'],options=options,answer=(-offset)%4,
                            explanation=explanation,error=m['topic']))
(ROOT/'dist/math-checks.js').write_text('// Math objective checks reuse 240 existing exercises; do not add to unique exercise totals.\nconst MATH_CHECKS='+json.dumps(math_checks,ensure_ascii=False)+';\n')
(ROOT/'dist/bank.js').write_text('// Generated by scripts/build_bank.py; edit content sources instead.\nQUESTIONS.push(...'+json.dumps(english,ensure_ascii=False)+');\nMATH.push(...'+json.dumps(maths,ensure_ascii=False)+');\n')
(ROOT/'content/math-verification.json').write_text(json.dumps(verification,ensure_ascii=False,indent=2)+'\n')
summary={'newEnglish':len(english),'newMathVariants':len(maths),'vocabularyConcepts':len(vocab),
         'vocabularyTasks':200,'newGrammar':30,'newTranslation':20,'newPassages':len(passages),'newReadingQuestions':30,
         'newMathFamilies':len({m['family'] for m in maths}),'mathBySubject':dict(Counter(m['category'] for m in maths)),
         'englishTotal':len(english)+12,'mathTotal':len(maths)+3,'total':len(english)+len(maths)+15}
(ROOT/'content/bank-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
# Content-address each static reference so an old cached app cannot run with a new page.
index=ROOT/'dist/index.html'
def asset_version(match):
    attr,name=match.group(1),match.group(2)
    digest=sha256((ROOT/'dist'/name).read_bytes()).hexdigest()[:12]
    return f'{attr}="{name}?v={digest}"'
index.write_text(re.sub(r'(src|href)="([A-Za-z0-9-]+\.(?:js|css))(?:\?v=[^"]*)?"',asset_version,index.read_text()))
print(json.dumps(summary,ensure_ascii=False))

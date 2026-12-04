"""Style 2 captions: group words into phrases (<=4 words, split evenly per clause) and mark one keyword per phrase.
Usage: python3 -I phrases.py <voice.json> <captions.json(from captions.py)> <out.json> [keywords.txt]
keywords.txt: preferred keyword words, one per line (lowercase). Otherwise the last non-function word is used.
Output: [{text,start,end,p(phrase id),k(1 if keyword)}]
"""
import json, sys, math
segs = json.load(open(sys.argv[1]))
w = json.load(open(sys.argv[2]))
pref = set(open(sys.argv[4]).read().split()) if len(sys.argv) > 4 else set()
raw = [x['w'].strip() for s in segs for x in s['words']]
punct = []
for r in raw:
    if r.startswith('-') and punct:
        punct[-1] = r[-1] in ',.?!'
        continue
    punct.append(r[-1] in ',.?!')
assert len(punct) == len(w), (len(punct), len(w))
func = set('ni tu je dia yang dan tak ke dekat dengan atau macam untuk sebab pun lagi kita korang dah boleh dalam ini itu sangat paling memang'.split())
# clauses
clauses, cur = [], []
for i, x in enumerate(w):
    cur.append(i)
    gap = w[i + 1]['start'] - x['end'] if i + 1 < len(w) else 9
    if punct[i] or gap > 0.45:
        clauses.append(cur); cur = []
if cur: clauses.append(cur)
pid = 0
for c in clauses:
    n = math.ceil(len(c) / 4)
    size = math.ceil(len(c) / n)
    for j in range(0, len(c), size):
        idx = c[j:j + size]
        for i in idx: w[i]['p'] = pid
        cand = [i for i in idx if w[i]['text'].lower() in pref] or [i for i in idx if w[i]['text'].lower() not in func] or idx
        w[cand[-1]]['k'] = 1
        print(f"{w[idx[0]]['start']:5.2f} " + ' '.join(('*' + w[i]['text'] + '*') if w[i].get('k') else w[i]['text'] for i in idx))
        pid += 1
json.dump(w, open(sys.argv[3], 'w'), ensure_ascii=False)

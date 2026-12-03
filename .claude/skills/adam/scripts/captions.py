"""Turn transcribe.py output into src/captions.json for the Remotion project.
Usage: python3 -I captions.py <voice.json> <src/captions.json> [fixes.json]
fixes.json: {"wrong": "right", ...} applied per word (punctuation included in key).
Merges "-kadang" style tokens into the previous word and strips , . ? !
"""
import json, sys

segs = json.load(open(sys.argv[1]))
fix = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {}
words = []
for s in segs:
    for w in s["words"]:
        t = w["w"].strip()
        t = fix.get(t, t)
        if t.startswith("-") and words:
            words[-1]["text"] += t
            words[-1]["end"] = round(w["e"], 2)
            continue
        words.append({"text": t, "start": round(w["s"], 2), "end": round(w["e"], 2)})
for x in words:
    x["text"] = x["text"].strip(",.?!")
json.dump(words, open(sys.argv[2], "w"), ensure_ascii=False)
print(" ".join(f"{x['text']}@{x['start']}" for x in words))

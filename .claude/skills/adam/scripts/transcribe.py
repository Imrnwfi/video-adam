"""Word-level transcription with faster-whisper (Malay).
Usage: python3 -I transcribe.py <MODEL_DIR> <audio16k.wav> <out.json>
Input must be 16 kHz mono WAV (ffmpeg -i voice.mp3 -ar 16000 -ac 1 voice16.wav);
passing mp3 directly breaks on the installed PyAV version.
"""
import sys, json, wave
import numpy as np
from faster_whisper import WhisperModel

m = WhisperModel(sys.argv[1], device="cpu", compute_type="int8")
wf = wave.open(sys.argv[2])
a = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32768
segs, info = m.transcribe(a, language="ms", word_timestamps=True, beam_size=5)
out = []
for s in segs:
    print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text}", flush=True)
    out.append({"start": s.start, "end": s.end, "text": s.text,
                "words": [{"w": w.word, "s": w.start, "e": w.end} for w in s.words]})
json.dump(out, open(sys.argv[3], "w"), ensure_ascii=False, indent=1)

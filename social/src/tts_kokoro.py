"""Batch text-to-speech with Kokoro. stdin: JSON list of {text, voice, file}. argv[1]: model folder."""
import sys, json, os, soundfile as sf
from kokoro_onnx import Kokoro
jobs = [j for j in json.load(sys.stdin) if not os.path.exists(j['file'])]
if jobs:
    k = Kokoro(os.path.join(sys.argv[1], 'kokoro-v1.0.onnx'), os.path.join(sys.argv[1], 'voices-v1.0.bin'))
    for j in jobs:
        s, sr = k.create(j['text'], voice=j['voice'], speed=j.get('speed', 1.0), lang=j.get('lang', 'en-us'))
        sf.write(j['file'], s, sr)
print(len(jobs), 'generated')

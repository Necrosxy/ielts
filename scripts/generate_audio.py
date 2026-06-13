#!/usr/bin/env python3
import asyncio, os, re, sys
sys.path.insert(0, os.path.expanduser("~/Library/Python/3.9/bin"))
from edge_tts import Communicate

data_file = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'listening_dictation.ts')
with open(data_file) as f:
    content = f.read()
scripts = re.findall(r"script:'([^']+)'", content)
print(f"Found {len(scripts)} scripts")

output_dir = os.path.join(os.path.dirname(__file__), '..', 'public', 'audio')
os.makedirs(output_dir, exist_ok=True)

VOICE = "en-US-JennyNeural"

async def gen(i, text):
    out = os.path.join(output_dir, f"listening_{i:02d}.mp3")
    if os.path.exists(out):
        print(f"  [{i}] skip")
        return
    print(f"  [{i}] {text[:50]}...")
    await Communicate(text, VOICE).save(out)

async def main():
    for i, s in enumerate(scripts):
        await gen(i, s)

asyncio.run(main())
print("Done!")

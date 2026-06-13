#!/usr/bin/env python3
import asyncio, os, re, sys
sys.path.insert(0, os.path.expanduser("~/Library/Python/3.9/bin"))
from edge_tts import Communicate

data_file = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'reading_passages.ts')
with open(data_file) as f:
    content = f.read()

# Extract all reading texts and titles
texts = []
for m in re.finditer(r"text:'([^']+)'", content):
    texts.append(m.group(1).replace("\\'", "'"))

print(f"Found {len(texts)} reading passages")

output_dir = os.path.join(os.path.dirname(__file__), '..', 'public', 'audio', 'reading')
os.makedirs(output_dir, exist_ok=True)

VOICE = "en-US-JennyNeural"

async def gen(i, text):
    out = os.path.join(output_dir, f"reading_{i:02d}.mp3")
    if os.path.exists(out):
        print(f"  [{i}] skip")
        return
    print(f"  [{i}] {text[:50]}...")
    await Communicate(text, VOICE).save(out)

async def main():
    for i, t in enumerate(texts):
        await gen(i, t)

asyncio.run(main())
print("Done!")

#!/usr/bin/env python3
import asyncio, os, re, sys
sys.path.insert(0, os.path.expanduser("~/Library/Python/3.9/bin"))
from edge_tts import Communicate

data_file = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'speaking_topics.ts')
with open(data_file) as f:
    content = f.read()

prompts = re.findall(r"prompt:'([^']+)'", content)
print(f"Found {len(prompts)} speaking prompts")

output_dir = os.path.join(os.path.dirname(__file__), '..', 'public', 'audio', 'speaking')
os.makedirs(output_dir, exist_ok=True)

VOICE = "en-US-JennyNeural"

async def gen(i, text):
    out = os.path.join(output_dir, f"speaking_{i:02d}.mp3")
    if os.path.exists(out):
        print(f"  [{i}] skip")
        return
    # Clean the escaped newlines
    clean = text.replace("\\n", ". ")
    print(f"  [{i}] {clean[:50]}...")
    await Communicate(clean, VOICE).save(out)

async def main():
    for i, t in enumerate(prompts):
        await gen(i, t)

asyncio.run(main())
print("Done!")

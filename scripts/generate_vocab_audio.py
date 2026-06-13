#!/usr/bin/env python3
import asyncio, json, os, re, sys, hashlib
sys.path.insert(0, os.path.expanduser("~/Library/Python/3.9/bin"))
from edge_tts import Communicate

data_file = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'word_lists.ts')
with open(data_file) as f:
    content = f.read()

# Extract all words
words = []
for m in re.finditer(r"en:'([^']+)'", content):
    words.append(m.group(1))

# Remove duplicates while preserving order
seen = set()
unique = []
for w in words:
    if w not in seen:
        seen.add(w)
        unique.append(w)

print(f"Found {len(words)} entries, {len(unique)} unique words")

output_dir = os.path.join(os.path.dirname(__file__), '..', 'public', 'audio', 'vocab')
os.makedirs(output_dir, exist_ok=True)

VOICE = "en-US-JennyNeural"

async def gen(word):
    safe = re.sub(r'[^a-zA-Z0-9_-]', '_', word)
    out = os.path.join(output_dir, f"{safe}.mp3")
    if os.path.exists(out):
        return None
    # Edge TTS pronounces single words better with a period
    text = f"{word}."
    await Communicate(text, VOICE).save(out)
    return out

async def batch(words_batch, batch_num):
    tasks = [gen(w) for w in words_batch]
    await asyncio.gather(*tasks)
    print(f"  Batch {batch_num}: {len(words_batch)} words done")

async def main():
    batch_size = 30
    total = len(unique)
    for i in range(0, total, batch_size):
        batch_words = unique[i:i+batch_size]
        await batch(batch_words, i//batch_size + 1)
        print(f"  Progress: {min(i+batch_size, total)}/{total}")

asyncio.run(main())
print("\nAll done!")

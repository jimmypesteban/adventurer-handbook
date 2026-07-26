import os
import sys
from collections import deque, Counter
from PIL import Image

ASSETS = '/Users/jpesteban/2026/adventurer-handbook/assets'
OUT_SIZE = 768
BFS_THRESH = 26      # per-step tolerance between adjacent pixels (gradient-friendly)
KEY_TOLERANCE = 14   # tolerance for global background-palette color matching
BORDER_BAND = 4       # how many pixels deep along the border to sample for the bg palette
BUCKET = 10           # color quantization bucket size when detecting the bg palette


def detect_bg_palette(im, w, h):
    px = im.load()
    counts = Counter()
    for x in range(0, w, 2):
        for y in list(range(0, BORDER_BAND)) + list(range(h - BORDER_BAND, h)):
            r, g, b, a = px[x, y]
            counts[(r // BUCKET, g // BUCKET, b // BUCKET)] += 1
    for y in range(0, h, 2):
        for x in list(range(0, BORDER_BAND)) + list(range(w - BORDER_BAND, w)):
            r, g, b, a = px[x, y]
            counts[(r // BUCKET, g // BUCKET, b // BUCKET)] += 1

    total = sum(counts.values()) or 1
    palette = []
    for bucket, cnt in counts.most_common(6):
        if cnt / total >= 0.03:
            r, g, b = bucket
            palette.append((r * BUCKET + BUCKET // 2, g * BUCKET + BUCKET // 2, b * BUCKET + BUCKET // 2))
    return palette


def remove_background(im):
    im = im.convert('RGBA')
    w, h = im.size
    src = im.tobytes()
    out = bytearray(src)

    palette = detect_bg_palette(im, w, h)

    def color(buf, i):
        o = i * 4
        return buf[o], buf[o + 1], buf[o + 2]

    def diff(c1, c2):
        return abs(c1[0] - c2[0]) + abs(c1[1] - c2[1]) + abs(c1[2] - c2[2])

    # Pass 1: global chroma-key against the detected background palette (handles
    # repeated/checkerboard-style baked-in "transparency" tiles anywhere in the image).
    if palette:
        n = w * h
        for i in range(n):
            c = color(src, i)
            for pc in palette:
                if diff(c, pc) <= KEY_TOLERANCE * 3:
                    out[i * 4 + 3] = 0
                    break

    # Pass 2: neighbor-adaptive flood fill from the border for any remaining smooth
    # gradient/shadow background not caught by the exact-color pass.
    visited = bytearray(w * h)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            i = y * w + x
            if not visited[i]:
                visited[i] = 1
                q.append(i)
    for y in range(h):
        for x in (0, w - 1):
            i = y * w + x
            if not visited[i]:
                visited[i] = 1
                q.append(i)

    while q:
        i = q.popleft()
        out[i * 4 + 3] = 0
        x, y = i % w, i // w
        c1 = color(src, i)
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                ni = ny * w + nx
                if not visited[ni]:
                    c2 = color(src, ni)
                    if diff(c1, c2) <= BFS_THRESH:
                        visited[ni] = 1
                        q.append(ni)

    result = Image.frombytes('RGBA', (w, h), bytes(out))
    return result


def process(path):
    im = Image.open(path)
    im = remove_background(im)
    w, h = im.size

    bbox = im.getbbox()
    if bbox is None:
        print(f'  WARNING: {path} fully transparent, skipping')
        return
    bw, bh = bbox[2] - bbox[0], bbox[3] - bbox[1]
    pad = int(max(bw, bh) * 0.08)
    left = max(0, bbox[0] - pad)
    top = max(0, bbox[1] - pad)
    right = min(w, bbox[2] + pad)
    bottom = min(h, bbox[3] + pad)
    cropped = im.crop((left, top, right, bottom))

    cw, ch = cropped.size
    side = max(cw, ch)
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    canvas.paste(cropped, ((side - cw) // 2, (side - ch) // 2), cropped)
    canvas = canvas.resize((OUT_SIZE, OUT_SIZE), Image.LANCZOS)
    canvas.save(path, optimize=True)
    print(f'  {os.path.basename(path)}: {w}x{h} -> {OUT_SIZE}x{OUT_SIZE}, content bbox={bbox}')


if __name__ == '__main__':
    targets = sys.argv[1:]
    if targets:
        for t in targets:
            process(t)
    else:
        for folder in ['creatures', 'npcs']:
            d = os.path.join(ASSETS, folder)
            print(folder)
            for fn in sorted(os.listdir(d)):
                if fn.endswith('.png'):
                    process(os.path.join(d, fn))

import os
import sys
from collections import deque, Counter
from PIL import Image

ASSETS = '/Users/jpesteban/2026/adventurer-handbook/assets'
OUT_SIZE = 768
BFS_THRESH = 26
KEY_TOLERANCE = 14
BFS_SPREAD_GUARD = 20  # protects colorful (pastel) pixels from being eaten by gradient flood-fill leak
BORDER_BAND = 4
BUCKET = 10
MIN_BLOB_FRACTION = 0.02  # ignore connected opaque blobs smaller than this fraction of the largest one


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

    if palette:
        n = w * h
        for i in range(n):
            c = color(src, i)
            spread = max(c) - min(c)
            if spread > 20:
                continue  # colorful pixel (pastel fill) — never a grey checker tile, protect it
            for pc in palette:
                if diff(c, pc) <= KEY_TOLERANCE * 3:
                    out[i * 4 + 3] = 0
                    break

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
                    if max(c2) - min(c2) > BFS_SPREAD_GUARD:
                        continue  # never flood into a colorful (pastel fill) pixel
                    if diff(c1, c2) <= BFS_THRESH:
                        visited[ni] = 1
                        q.append(ni)

    return Image.frombytes('RGBA', (w, h), bytes(out))


def denoise_and_bbox(im, alpha_thresh=128, size_fraction=0.03):
    """Erase every 4-connected opaque blob except the 'structural' ones (anything at
    least size_fraction of the biggest blob), then return the union bbox of what's left.
    Line-art icons fragment into many small blobs (page fill, outline, decorations) that
    are still part of the subject, but stray leftover chroma-key noise / watermark specks
    stay far below the threshold and get wiped rather than just excluded from the bbox."""
    w, h = im.size
    alpha = im.split()[-1]
    apx = alpha.load()
    seen = bytearray(w * h)
    blobs = []
    pixel_lists = []
    for sy in range(h):
        for sx in range(w):
            si = sy * w + sx
            if seen[si] or apx[sx, sy] <= alpha_thresh:
                continue
            q = deque([(sx, sy)])
            seen[si] = 1
            pixels = [(sx, sy)]
            minx, maxx, miny, maxy = sx, sx, sy, sy
            while q:
                x, y = q.popleft()
                if x < minx: minx = x
                if x > maxx: maxx = x
                if y < miny: miny = y
                if y > maxy: maxy = y
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h:
                        ni = ny * w + nx
                        if not seen[ni] and apx[nx, ny] > alpha_thresh:
                            seen[ni] = 1
                            q.append((nx, ny))
                            pixels.append((nx, ny))
            blobs.append((len(pixels), (minx, miny, maxx + 1, maxy + 1)))
            pixel_lists.append(pixels)
    if not blobs:
        return None
    largest = max(b[0] for b in blobs)
    cutoff = largest * size_fraction

    r, g, b, a = im.split()
    a = a.copy()
    apx2 = a.load()
    minx = miny = 10 ** 9
    maxx = maxy = -1
    for (count, bbox), pixels in zip(blobs, pixel_lists):
        if count >= cutoff:
            minx = min(minx, bbox[0]); miny = min(miny, bbox[1])
            maxx = max(maxx, bbox[2]); maxy = max(maxy, bbox[3])
        else:
            for (x, y) in pixels:
                apx2[x, y] = 0
    cleaned = Image.merge('RGBA', (r, g, b, a))
    return cleaned, (minx, miny, maxx, maxy)


def process(src_path, out_path):
    im = Image.open(src_path)
    im = remove_background(im)
    result = denoise_and_bbox(im)
    if result is None:
        print(f'  WARNING: {src_path} fully transparent, skipping')
        return
    im, bbox = result
    w, h = im.size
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
    canvas.save(out_path, optimize=True)
    print(f'  {os.path.basename(out_path)}: content bbox={bbox} -> {OUT_SIZE}x{OUT_SIZE}')


if __name__ == '__main__':
    for fn in sys.argv[1:]:
        src = os.path.join(ASSETS, '_originals/ui', fn)
        out = os.path.join(ASSETS, 'ui', fn)
        process(src, out)

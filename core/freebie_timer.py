"""Read the phone shop's timer and banked pack count from its pixel font."""
from functools import lru_cache
from pathlib import Path
import cv2
import numpy as np


def glyphs(strip):
    mask = (strip > 120).astype(np.uint8)
    boxes = sorted(cv2.boundingRect(c) for c in cv2.findContours(
        mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0])
    return [(x, cv2.resize(mask[y:y+h, x:x+w].astype(np.float32), (10, 19)))
            for x, y, w, h in boxes if 7 <= w <= 12 and 17 <= h <= 21]


@lru_cache(maxsize=1)
def _font():
    path = Path(__file__).resolve().parents[1] / 'images/freebie/phone_digits.png'
    return np.stack(np.hsplit(cv2.imread(str(path), 0), 10)).astype(np.float32) / 255


def number(strip, sizes):
    parts = glyphs(strip)
    if len(parts) not in sizes:
        return None
    result = 0
    for _, glyph in parts:
        errors = np.abs(_font() - glyph).mean(axis=(1, 2))
        best = int(errors.argmin())
        if errors[best] > .26 or np.partition(errors, 1)[1] - errors[best] < .012:
            return None
        result = result * 10 + best
    return result


def read_row(gray, y):
    strip = gray[y-21:y+20]
    clock = number(strip[:, 455:530], (3,))
    seconds = None
    if clock is not None and clock % 100 < 60 and clock < 400:
        seconds = clock // 100 * 60 + clock % 100
    # Anchor to the slash in the fixed denominator. A single digit shifts the label.
    area = strip[:, 710:819]
    boxes = [cv2.boundingRect(c) for c in cv2.findContours(
        (area > 120).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0]]
    count = None
    for x, _, width, height in boxes:
        if 46 <= x <= 62 and 22 <= height <= 28 and 9 <= width <= 16:
            if number(area[:, x+width:], (2,)) == 35:
                count = number(area[:, x-32:x], (1, 2))
            break
    return seconds, count if count is not None and count <= 35 else None

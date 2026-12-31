"""Read the phone Loot-All bar and result panel in normalized coordinates."""
from core.vision import find_template
from core.freebie_timer import number
from typing import NamedTuple
import cv2


def hit(img, key, box, threshold=.95):
    m = find_template(img, "Lootbug/all_" + key + ".png", box, threshold)
    return (m["cx"], m["cy"]) if m["found"] else None


def target(img):
    if img is None or img.shape != (1872, 864):
        return None
    area = (78, 195, 175, 1720)
    btn = hit(img, "button", area) or hit(img, "button_wide", area)
    if not btn:
        return None
    x, y = btn
    bank = hit(img, "bank", (0, y-23, 55, y+23))
    if not bank or abs(bank[1]-y) > 3 or not 72 <= x-bank[0] <= 105:
        return None
    if not number(img[y-20:y+20, bank[0]+16:x-16], (1, 2)):
        return None
    if img[y-12:y+12,x-12:x+12].max() < 175 or img[1746:1818,395:468].mean() < 55:
        return None
    if not find_template(img, "freebie/phone_menu.png", (378,1728,490,1832), .94)["found"]:
        return None
    if find_template(img, "freebie/phone_close.png", (455,1728,630,1832), .90)["found"]:
        return None
    prompt = (x+20, y-16, x+340, y+16)
    again = hit(img, "again", prompt, .91) or hit(img, "again_wide", prompt, .95)
    return x, y, bool(again)


def panel(img):
    if img is None or img.shape != (1872, 864):
        return None
    label = hit(img, "looted", (240, 190, 580, 600))
    if not label:
        return None
    y = label[1]
    if not hit(img, "free", (105,y+95,560,y+142)):
        return None
    close = hit(img, "close", (691,y-10,800,y+96))
    if not close or abs(close[1]-y-42)>5:
        return None
    count = number(img[y-21:y+21,540:595], (1, 2))
    return close, count


class Offer(NamedTuple):
    x: int
    y: int
    price: int
    quantity: int
    total: int


def _amount(img, y, left, right, *, gems=False):
    """Reject partial numbers. Require the gem icon or the trailing x."""
    strip = img[y-19:y+19, left:right]
    contours = cv2.findContours((strip > 120).astype("uint8"),
                               cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0]
    boxes = sorted(box for box in map(cv2.boundingRect, contours) if max(box[2:]) > 2)
    if len(boxes) < 2:
        return None
    if gems:
        x, _, w, h = boxes.pop(0)
        if not (19 <= w <= 25 and 16 <= h <= 21 and strip[:5].mean() >= 60):
            return None
        gem = hit(img, "gem", (left+x-5,y-18,left+x+w+5,y+18), .87)
        if not gem or abs(gem[0]-left-x-w//2) > 3:
            return None
    else:
        _, _, w, h = boxes.pop()
        if not (7 <= w <= 13 and 11 <= h <= 16):
            return None
    if any(not (7 <= w <= 12 and 17 <= h <= 21) for _, _, w, h in boxes):
        return None
    # Red buttons have a brighter background than the original gray templates.
    # Binarize only the digits. Keep the gem icon out of the digit classifier.
    if gems:
        strip = cv2.threshold(strip[:, boxes[0][0]:], 145, 255, cv2.THRESH_BINARY)[1]
    value = number(strip, (1, 2, 3) if gems else (1, 2))
    if value and len(str(value)) == len(boxes):
        return value
    return None


def row_gone(img, key):
    """Missing price OCR alone cannot confirm the last unit was bought."""
    header = hit(img, "column", (505, 545, 650, 1140), .98)
    if not header:
        return False
    top = header[1] + 24
    return not (hit(img, key + "_icon", (88, top, 168, 1620), .90)
                or hit(img, key, (222, top, 518, 1620), .90))


def offer(img, key):
    """Read both prices independently of the effect multiplier."""
    if not panel(img):
        return None
    column = hit(img, "column", (505, 545, 650, 1140), .98)
    if not column or abs(column[0]-579)>2:
        return None
    top = column[1]+24
    icon = hit(img, key+"_icon", (88,top,168,1620), .96)
    if not icon:
        return None
    y = icon[1]
    if not hit(img, key, (222,y-40,518,y+31), .96):
        return None
    bulk = hit(img, "total", (644,column[1]-30,790,column[1]+30), .96)
    if not bulk or abs(bulk[0]-716)>2 or abs(bulk[1]-column[1])>3:
        return None
    quantity = _amount(img, y, 170, 224)
    price = _amount(img, y, 535, 623, gems=True)
    total = _amount(img, y, 674, 760, gems=True)
    if not quantity or not price or total != quantity * price:
        return None
    return Offer(column[0], y, price, quantity, total)

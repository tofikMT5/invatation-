#!/usr/bin/env python3
"""
Turns the raw AI art in ../art-src into the web layers in ../public/img
(frame + leaves for the doors, cut-outs, split casket, jharokha shutters, ...).

Needs: pillow numpy scipy rembg onnxruntime
Run:   python3 tools/build_assets.py            (all)
       python3 tools/build_assets.py doors      (one group: doors medallion hall scenery lantern casket jharokha)
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi
from scipy.interpolate import PchipInterpolator

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ART = f"{ROOT}/art-src"
OUT = f"{ROOT}/public/img"
GEO_PATH = f"{ROOT}/src/geometry.json"
os.makedirs(OUT, exist_ok=True)

geo = json.load(open(GEO_PATH)) if os.path.exists(GEO_PATH) else {}
_session = None


def cutout(img):
    """
    Background removal (rembg isnet). Returns the ORIGINAL pixels with a cleaned matte:
    enclosed holes (pale inlays the model mistook for background) are made opaque, and the
    matte is shaved by a pixel so the studio backdrop cannot halo.
    """
    global _session
    from rembg import new_session, remove

    if _session is None:
        _session = new_session("isnet-general-use")
    rgb = img.convert("RGB")
    a = np.asarray(remove(rgb, session=_session, post_process_mask=True))[..., 3]
    solid = a > 128
    a = np.where(ndi.binary_fill_holes(solid) & ~solid, 255, a).astype(np.uint8)
    a = Image.fromarray(a).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
    out = rgb.convert("RGBA")
    out.putalpha(a)
    return out


def save_webp(im, name, q=82, **kw):
    path = f"{OUT}/{name}.webp"
    im.save(path, "WEBP", quality=q, method=6, **kw)
    print(f"  {name}.webp  {im.size[0]}x{im.size[1]}  {os.path.getsize(path) / 1024:.0f} KB")


def poly_mask(size, pts, ss=4):
    """Anti-aliased polygon mask (L, 0..255)."""
    w, h = size
    m = Image.new("L", (w * ss, h * ss), 0)
    ImageDraw.Draw(m).polygon([(x * ss, y * ss) for x, y in pts], fill=255)
    return m.resize((w, h), Image.LANCZOS)


def grow(mask_l, r, blur=0.7):
    """Grow (r>0) or shrink (r<0) a mask by r px, keeping soft edges."""
    b = np.asarray(mask_l) > 127
    if r > 0:
        b = ndi.distance_transform_edt(~b) <= r
    elif r < 0:
        b = ndi.distance_transform_edt(b) > -r
    out = Image.fromarray((b * 255).astype(np.uint8))
    return out.filter(ImageFilter.GaussianBlur(blur)) if blur else out


def with_alpha(rgb, mask_l):
    im = rgb.convert("RGBA")
    im.putalpha(mask_l)
    return im


def bbox_of(mask_l, thr=8):
    a = np.asarray(mask_l) > thr
    ys, xs = np.where(a)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def fill_alpha_holes(rgba):
    """rembg treats pale inlays as background; anything enclosed by the silhouette must be opaque."""
    a = np.asarray(rgba).copy()
    solid = a[..., 3] > 128
    filled = ndi.binary_fill_holes(solid)
    a[..., 3][filled & ~solid] = 255
    return Image.fromarray(a)


# --------------------------------------------------------------------------- doors
def build_doors():
    print("doors")
    im = Image.open(f"{ART}/doors.png").convert("RGB")
    w, h = im.size
    # outer edge of the left leaf's gold border (measured on the art), apex -> floor
    pts = [(384, 58), (350, 65), (300, 75), (230, 100), (182, 125), (150, 150), (127, 175), (107, 200),
           (92, 225), (80, 250), (61, 300), (50, 350), (46, 400), (44, 500), (43, 700), (42, 1000), (41, 1270)]
    p = np.array(pts, float)
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    t = np.linspace(0, d[-1], 400)
    curve = list(zip(PchipInterpolator(d, p[:, 0])(t), PchipInterpolator(d, p[:, 1])(t)))
    right = [(w - 1 - x, y) for x, y in reversed(curve)]
    floor_y = 1296
    portal = poly_mask((w, h), curve + [(41, floor_y), (w - 1 - 41, floor_y)] + right)

    leaf_mask = grow(portal, 6)            # takes in the dark strip outside the gold border
    hole = grow(leaf_mask, -1.5)           # frame hole is a hair smaller, so leaves tuck under the frame

    frame = im.convert("RGBA")
    frame.putalpha(Image.fromarray(255 - np.asarray(hole)))
    save_webp(frame, "doors-frame", 82, alpha_quality=85)

    seam = 384
    half = np.zeros((h, w), np.uint8)
    boxes = {}
    for side, (x0, x1) in {"l": (0, seam), "r": (seam, w)}.items():
        m = np.asarray(leaf_mask).copy()
        keep = np.zeros_like(m)
        keep[:, x0:x1] = 1
        m = m * keep
        ml = Image.fromarray(m)
        bx = bbox_of(ml)
        boxes[side] = bx
        leaf = with_alpha(im, ml).crop(bx)
        save_webp(leaf, f"door-{side}", 82, alpha_quality=85)
    geo["doors"] = {"w": w, "h": h, "seam": seam, "leafL": boxes["l"], "leafR": boxes["r"],
                    "medal": {"cx": 384, "cy": 765, "r": 96}}


# --------------------------------------------------------------------------- medallion
def build_medallion():
    print("medallion")
    im = Image.open(f"{ART}/medallion.png").convert("RGB")
    a = np.asarray(im).astype(float)
    lum = a.mean(axis=2)
    ys, xs = np.where(lum > 40)
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    r = (xs.max() - xs.min() + ys.max() - ys.min()) / 4
    print(f"  measured centre ({cx:.0f},{cy:.0f}) radius {r:.0f}")
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    rr = np.hypot(xx - cx, yy - cy)
    # the open-work gaps are black: back them with deep emerald enamel
    gap = ndi.binary_dilation((lum < 34) & (rr < r - 5), iterations=3)
    k = np.clip(rr / r, 0, 1)[..., None]
    enamel = (1 - k) * np.array([12, 78, 58]) + k * np.array([4, 36, 28])
    a = np.where(gap[..., None], enamel, a)
    alpha = np.clip((r - 1.5 - rr) / 2.0 + 0.5, 0, 1) * 255
    out = Image.fromarray(a.astype(np.uint8)).convert("RGBA")
    out.putalpha(Image.fromarray(alpha.astype(np.uint8)))
    out = out.crop((int(cx - r - 2), int(cy - r - 2), int(cx + r + 2), int(cy + r + 2))).resize((320, 320), Image.LANCZOS)
    save_webp(out, "medallion", 88, alpha_quality=90)


# --------------------------------------------------------------------------- full-bleed scenery
def build_scenery():
    print("scenery")
    save_webp(Image.open(f"{ART}/hall.png").convert("RGB"), "hall", 80)
    save_webp(Image.open(f"{ART}/mosque.png").convert("RGB"), "mosque", 78)
    # the generated marble is very faint at phone size: stretch its contrast so the gold-brown veins read
    mar = np.asarray(Image.open(f"{ART}/marble.png").convert("RGB")).astype(float)
    mean = mar.mean(axis=(0, 1))
    mar = np.clip((mar - mean) * 1.75 + mean, 0, 255)
    save_webp(Image.fromarray(mar.astype(np.uint8)), "marble", 72)
    save_webp(Image.open(f"{ART}/lattice.png").convert("RGB"), "lattice", 72)


# --------------------------------------------------------------------------- lantern
def build_lantern():
    print("lantern")
    cut = cutout(Image.open(f"{ART}/lantern.png"))
    x0, y0, x1, y1 = cut.getbbox()
    cut = cut.crop((x0 - 4, 0, x1 + 4, y1 + 4))
    save_webp(cut, "lantern", 84, alpha_quality=90)
    geo["lantern"] = {"w": cut.width, "h": cut.height}


# --------------------------------------------------------------------------- casket
def build_casket():
    print("casket")
    cut = cutout(Image.open(f"{ART}/casket-closed.png"))
    x0, y0, x1, y1 = cut.getbbox()
    x0, y0, x1, y1 = x0 - 4, y0 - 4, x1 + 4, y1 + 4
    seam = 347
    lid = cut.crop((x0, y0, x1, seam))
    base = cut.crop((x0, seam, x1, y1))
    save_webp(lid, "casket-lid", 84, alpha_quality=90)
    save_webp(base, "casket-base", 84, alpha_quality=90)
    geo["casket"] = {"w": x1 - x0, "lidH": seam - y0, "baseH": y1 - seam,
                     "clasp": {"x": (700 + 770) / 2 - x0, "y": 380 - y0}}


# --------------------------------------------------------------------------- jharokha
def build_jharokha():
    print("jharokha")
    S = 2
    src = Image.open(f"{ART}/jharokha.png").convert("RGB")
    cut = cutout(src)
    bx0, by0, bx1, by1 = cut.getbbox()
    pad = 6
    box = (bx0 - pad, by0 - pad, bx1 + pad, by1 + pad)
    W, H = (box[2] - box[0]) * S, (box[3] - box[1]) * S

    # shutter / opening outline (left half, apex -> bottom-left), mirrored about the centre line
    cx = 705
    left = [(705, 277), (690, 283), (675, 288), (660, 297), (647, 307), (635, 318), (627, 333), (618, 350),
            (613, 367), (605, 390), (605, 538)]
    right = [(2 * cx - x, y) for x, y in reversed(left)]
    outline = left + right                                    # apex .. down left .. up right (closed)
    to_local = lambda pts: [((x - box[0]) * S, (y - box[1]) * S) for x, y in pts]
    opening = poly_mask((W, H), to_local(outline))

    def up(im):
        big = im.resize((W, H), Image.LANCZOS) if im.size != (W, H) else im
        return big.filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=2))

    frame_rgba = up(cut.crop(box).convert("RGBA"))
    a = np.asarray(frame_rgba).copy()
    a[..., 3] = np.minimum(a[..., 3], 255 - np.asarray(grow(opening, -2 * S, 1.0)))
    frame = Image.fromarray(a)
    save_webp(frame, "jh-frame", 84, alpha_quality=88)

    rgb_big = up(src.crop(box))
    leaf_mask_full = grow(opening, 1 * S, 1.0)
    boxes = {}
    cxl = (cx - box[0]) * S
    for side, (x0, x1) in {"l": (0, int(cxl)), "r": (int(cxl), W)}.items():
        m = np.asarray(leaf_mask_full).copy()
        keep = np.zeros_like(m)
        keep[:, x0:x1] = 1
        ml = Image.fromarray(m * keep)
        bb = bbox_of(ml)
        boxes[side] = bb
        save_webp(with_alpha(rgb_big, ml).crop(bb), f"jh-leaf-{side}", 84, alpha_quality=88)

    # the room behind the shutters: fill the opening bbox, "cover" fit
    ob = bbox_of(opening)
    ow, oh = ob[2] - ob[0], ob[3] - ob[1]
    room = Image.open(f"{ART}/jharokha-interior.png").convert("RGB")
    sc = max(ow / room.width, oh / room.height) * 1.04
    room = room.resize((int(room.width * sc), int(room.height * sc)), Image.LANCZOS)
    canvas = Image.new("RGB", (W, H), (40, 20, 12))
    canvas.paste(room, (ob[0] + (ow - room.width) // 2, ob[1] + int((oh - room.height) * 0.62)))
    inside = with_alpha(canvas, grow(opening, 3 * S, 1.0)).crop(ob)
    save_webp(inside, "jh-room", 82, alpha_quality=88)

    geo["jharokha"] = {"w": W, "h": H, "hingeL": cxl and (605 - box[0]) * S, "hingeR": (2 * cx - 605 - box[0]) * S,
                       "leafL": boxes["l"], "leafR": boxes["r"], "room": ob}


GROUPS = {"doors": build_doors, "medallion": build_medallion, "scenery": build_scenery,
          "lantern": build_lantern, "casket": build_casket, "jharokha": build_jharokha}

if __name__ == "__main__":
    wanted = sys.argv[1:] or list(GROUPS)
    for g in wanted:
        GROUPS[g]()
    os.makedirs(os.path.dirname(GEO_PATH), exist_ok=True)
    json.dump(geo, open(GEO_PATH, "w"), indent=1)
    print("geometry ->", GEO_PATH)

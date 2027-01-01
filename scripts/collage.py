"""देशकाल: पोस्टर-कोलाज बनाना (काग़ज़-कटाई शैली, मौलिक आकृतियां + अपनी ही सुर्खियों के टुकड़े).

चलाएं: python3 scripts/collage.py data/collage/<नाम>.json
स्पेक (JSON):
  {"out": "public/media/vishesh/x.jpg", "size": [1200, 840], "seed": 7,
   "bg": [176, 28, 24], "motif": "pen-chain",
   "strips": [{"t": "भारत में रोक", "x": 90, "y": 120, "r": -6, "style": "paper|ink|red", "px": 44}],
   "stamp": {"t": "राष्ट्रविरोधी?", "x": 760, "y": 640, "r": -9, "px": 78}}
motif: pen-chain (क़लम पर ज़ंजीर और ताला), coin-stairs (पीढ़ियों की सीढ़ी पर घटती सिक्कों की ढेरी), ballot-scissors (मतपेटी, कटी लकीर, कैंची और सड़क), books (किताबों की ढेरी), city (शहर की इमारतें), window (रोशनी वाली खिड़की), moon (चांद, तारे और क़लम), bare-tree (नुचे फूल, झड़े पत्ते वाला पेड़, ज़मीन में पाताल तक जड़ें), desert-steps (रेगिस्तान के टीले पर पांवों के निशान और बसंत के फूल), forest-ash (जलता जंगल, ठूंठ, नीचे जड़ें और धातु की गांठें), museum-tunnel (दो संग्रहालय, उनके नीचे सिक्कों वाली सुरंग, कटे पेड़ों के ठूंठ), jayastambh (सूर्योदय के आगे खड़ा जयस्तंभ, उस पर 49 नामों की पट्टिकाएँ, जिनमें 22 नीली). वैकल्पिक: "dark" और "halftone" (RGB) पृष्ठभूमि के रंग के हिसाब से.
  नये मोटिफ़ MOTIFS{} में जोड़ें.
सारी तस्वीरें ख़ुद कोड से खिंचती हैं: कोई असली व्यक्ति, लोगो या किसी का कार्टून इसमें नहीं आता.
"""
import json, math, os, random, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops, features

try:
    import shapedtext as ST
except Exception:          # शेपिंग न मिले तो पुराना रास्ता
    ST = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = os.path.join(ROOT, "scripts", "fonts")
LAYOUT = ImageFont.Layout.RAQM if features.check("raqm") else ImageFont.Layout.BASIC
# बिना raqm Pillow देवनागरी टूटी छापता है ("किस" का "कसि" बन जाता है); तब HarfBuzz से शेप करें.
USE_SHAPE = bool(ST and ST.ok and not features.check("raqm"))
S = 2  # सुपरसैंपलिंग


def font(name, px):
    return ImageFont.truetype(os.path.join(F, name), int(px * S), layout_engine=LAYOUT)


def shaped_mask(text, name, px, wght=None):
    """HarfBuzz से शेप करके पाठ का सफ़ेद मास्क (L), किनारों से कटा हुआ.
    wght देने पर वैरिएबल फ़ॉन्ट को उसी वज़न पर सेट करते हैं (नक़ली मोटाई नहीं)."""
    import freetype
    path = os.path.join(F, name)
    sh = ST._Shaper(path)
    if wght:
        try:
            sh.font.set_variations({"wght": wght})
            sh.ft.set_var_design_coords([wght])
        except Exception:
            pass
    infos, pos = sh.shape(text, px)
    asc = sh.ft.size.ascender // 64
    adv = sum(p.x_advance for p in pos) / 64.0
    pen, boxes = 0, []
    for info, p in zip(infos, pos):
        sh.ft.load_glyph(info.codepoint, freetype.FT_LOAD_RENDER)
        bm = sh.ft.glyph.bitmap
        gx = pen + p.x_offset // 64 + sh.ft.glyph.bitmap_left
        gy = asc - p.y_offset // 64 - sh.ft.glyph.bitmap_top
        if bm.width and bm.rows:
            g = Image.frombytes("L", (bm.width, bm.rows), bytes(bm.buffer), "raw", "L", bm.pitch)
            boxes.append((gx, gy, g))
        pen += p.x_advance // 64
    minx = min([0] + [b[0] for b in boxes])
    miny = min([0] + [b[1] for b in boxes])
    maxx = max([int(adv)] + [b[0] + b[2].width for b in boxes])
    maxy = max([1] + [b[1] + b[2].height for b in boxes])
    m = Image.new("L", (max(1, maxx - minx), max(1, maxy - miny)), 0)
    for gx, gy, g in boxes:
        m.paste(g, (gx - minx, gy - miny), g)
    return m


def paste_mask(base, mask, xy, fill):
    base.paste(Image.new("RGBA", mask.size, tuple(fill) + (255,)), (int(xy[0]), int(xy[1])), mask)


def v(x):
    return int(round(x * S))


def shadow_paste(canvas, layer, xy, blur=10, off=(6, 8), alpha=110):
    """layer (RGBA) को canvas पर चिपकाएं, नीचे नरम परछाईं के साथ. xy = layer का बायां-ऊपरी कोना (1x इकाई)."""
    x, y = v(xy[0]), v(xy[1])
    a = layer.split()[3].point(lambda p: int(p * alpha / 255))
    sh = Image.new("RGBA", layer.size, (20, 6, 6, 0))
    sh.putalpha(a)
    sh = sh.filter(ImageFilter.GaussianBlur(v(blur)))
    canvas.alpha_composite(sh, (x + v(off[0]), y + v(off[1])))
    canvas.alpha_composite(layer, (x, y))


def rotated(layer, deg):
    return layer.rotate(deg, resample=Image.BICUBIC, expand=True)


def torn_poly(w, h, rnd, step=14, amp=4):
    pts = []
    x = 0
    while x < w:
        pts.append((x, rnd.uniform(0, amp)))
        x += step + rnd.uniform(-3, 3)
    pts.append((w, rnd.uniform(0, amp)))
    y = 0
    while y < h:
        pts.append((w - rnd.uniform(0, amp), y))
        y += step + rnd.uniform(-3, 3)
    pts.append((w - rnd.uniform(0, amp), h))
    x = w
    while x > 0:
        pts.append((x, h - rnd.uniform(0, amp)))
        x -= step + rnd.uniform(-3, 3)
    pts.append((0, h - rnd.uniform(0, amp)))
    y = h
    while y > 0:
        pts.append((rnd.uniform(0, amp), y))
        y -= step + rnd.uniform(-3, 3)
    return pts


def strip(text, px, style, rnd):
    padx, pady = v(22), v(12)
    if USE_SHAPE:
        _m = shaped_mask(text, "NotoSansDevanagari.ttf", px * S, wght=800)
        tw = _m.width
    else:
        f = font("NotoSansDevanagari.ttf", px)
        try:
            f.set_variation_by_axes([800 if "wght" in str(ax.get("name", b"")).lower() or "weight" in str(ax.get("name", b"")).lower() else 100 for ax in f.get_variation_axes()])
        except Exception:
            pass
        tmp = ImageDraw.Draw(Image.new("RGB", (4, 4)))
        tw = int(tmp.textlength(text, font=f))
    w, h = tw + 2 * padx, int(px * S * 1.5) + 2 * pady
    bg, fg = {"paper": ((238, 230, 211), (24, 22, 22)), "ink": ((26, 24, 26), (240, 232, 214)), "red": ((214, 58, 40), (250, 244, 230))}[style]
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.polygon([(a * 1, b * 1) for a, b in torn_poly(w, h, rnd, step=v(14), amp=v(5))], fill=bg + (255,))
    # काग़ज़ के रेशे
    for _ in range(int(w * h / 900)):
        px_, py_ = rnd.randrange(w), rnd.randrange(h)
        c = rnd.randint(-14, 8)
        d.point((px_, py_), fill=tuple(max(0, min(255, k + c)) for k in bg) + (255,))
    if USE_SHAPE:
        paste_mask(lay, _m, ((w - _m.width) // 2, (h - _m.height) // 2), fg)
    else:
        d.text((padx, pady // 2 - int(px * S * 0.12)), text, font=f, fill=fg)
    return lay


def grain(img, rnd, amount=14):
    n = Image.effect_noise(img.size, 64).convert("L")
    n = n.point(lambda p: 128 + int((p - 128) * amount / 64))
    rgb = img.convert("RGB")
    out = ImageChops.add(rgb, Image.merge("RGB", (n, n, n)), scale=1, offset=-128)
    return out


def halftone(canvas, box, color, rnd, pitch=16, rmax=6, fade="left"):
    d = ImageDraw.Draw(canvas)
    x0, y0, x1, y1 = [v(k) for k in box]
    p = v(pitch)
    j = 0
    y = y0
    while y < y1:
        x = x0 + (p // 2 if j % 2 else 0)
        while x < x1:
            t = (x - x0) / max(1, x1 - x0) if fade == "left" else 1 - (x - x0) / max(1, x1 - x0)
            t = max(0.0, min(1.0, t))
            r = v(rmax) * (1 - t)
            if r > 0.8:
                d.ellipse((x - r, y - r, x + r, y + r), fill=color)
            x += p
        y += p * 0.866
        j += 1


# ---------- मोटिफ़: क़लम, ज़ंजीर, ताला ----------

def bezier(p0, p1, p2, p3, n=60):
    out = []
    for i in range(n + 1):
        t = i / n
        a, b, c, d = (1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3
        out.append((a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]))
    return out


def link_img(length, width, thick, edge_on):
    L, W = v(length), v(width if not edge_on else width * 0.34)
    pad = v(4)
    lay = Image.new("RGBA", (L + 2 * pad, W + 2 * pad), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    t = v(thick)
    base, hi, lo = (176, 182, 190), (232, 236, 240), (92, 98, 108)
    box = (pad, pad, pad + L, pad + W)
    d.rounded_rectangle(box, radius=W // 2, outline=lo, width=t + v(2))
    d.rounded_rectangle(box, radius=W // 2, outline=base, width=t)
    inner = (pad + t // 3, pad + t // 3, pad + L - t // 3, pad + W - t // 3)
    d.arc(inner, 200, 330, fill=hi, width=max(1, t // 3))
    return lay


def chain(canvas, pts_bez, link_len=58, link_w=34, thick=8, ang_jit=0, rnd=None):
    pts = bezier(*pts_bez, n=400)
    dist = [0.0]
    for a, b in zip(pts, pts[1:]):
        dist.append(dist[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    total = dist[-1]
    step = link_len * 0.74
    n = int(total / step)
    for i in range(n + 1):
        target = i * step
        k = min(range(len(dist)), key=lambda j: abs(dist[j] - target))
        a, b = pts[max(0, k - 1)], pts[min(len(pts) - 1, k + 1)]
        ang = math.degrees(math.atan2(-(b[1] - a[1]), b[0] - a[0]))
        lay = link_img(link_len, link_w, thick, i % 2 == 1)
        lay = rotated(lay, ang + (rnd.uniform(-ang_jit, ang_jit) if rnd else 0))
        cx, cy = pts[k]
        shadow_paste(canvas, lay, (cx - lay.width / S / 2, cy - lay.height / S / 2), blur=4, off=(3, 5), alpha=120)
    return pts[-1]


def padlock(canvas, cx, cy, scale=1.0, deg=-6):
    W, H = 170 * scale, 150 * scale
    pad = 60 * scale
    lay = Image.new("RGBA", (v(W + 2 * pad), v(H + 2 * pad + 90 * scale)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    ox, oy = v(pad), v(pad + 90 * scale)
    # कड़ा (shackle)
    sw = v(22 * scale)
    d.arc((ox + v(W * 0.2), oy - v(95 * scale), ox + v(W * 0.8), oy + v(70 * scale)), 180, 360, fill=(110, 116, 126), width=sw + v(4))
    d.arc((ox + v(W * 0.2), oy - v(95 * scale), ox + v(W * 0.8), oy + v(70 * scale)), 180, 360, fill=(190, 196, 204), width=sw)
    d.line((ox + v(W * 0.2) + sw // 2, oy - v(12 * scale), ox + v(W * 0.2) + sw // 2, oy + v(14 * scale)), fill=(190, 196, 204), width=sw)
    d.line((ox + v(W * 0.8) - sw // 2, oy - v(12 * scale), ox + v(W * 0.8) - sw // 2, oy + v(14 * scale)), fill=(190, 196, 204), width=sw)
    # देह
    body = (ox, oy, ox + v(W), oy + v(H))
    d.rounded_rectangle(body, radius=v(18 * scale), fill=(150, 104, 18))
    d.rounded_rectangle((ox + v(5), oy + v(5), ox + v(W) - v(5), oy + v(H) - v(5)), radius=v(15 * scale), fill=(214, 164, 44))
    d.rounded_rectangle((ox + v(14 * scale), oy + v(12 * scale), ox + v(W) - v(14 * scale), oy + v(H * 0.42)), radius=v(12 * scale), fill=(236, 196, 84))
    # कुंजी-छेद
    kx, ky = ox + v(W / 2), oy + v(H * 0.52)
    d.ellipse((kx - v(15 * scale), ky - v(15 * scale), kx + v(15 * scale), ky + v(15 * scale)), fill=(58, 38, 8))
    d.polygon([(kx - v(9 * scale), ky + v(6 * scale)), (kx + v(9 * scale), ky + v(6 * scale)), (kx + v(14 * scale), ky + v(48 * scale)), (kx - v(14 * scale), ky + v(48 * scale))], fill=(58, 38, 8))
    lay = rotated(lay, deg)
    shadow_paste(canvas, lay, (cx - lay.width / S / 2, cy - lay.height / S / 2), blur=9, off=(8, 12), alpha=150)


def pen_layer():
    L, H = 800, 96
    lay = Image.new("RGBA", (v(L), v(H)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    mid = v(H / 2)
    # धड़
    d.rounded_rectangle((v(250), mid - v(36), v(L - 20), mid + v(36)), radius=v(34), fill=(22, 22, 26))
    d.polygon([(v(250), mid - v(36)), (v(150), mid - v(24)), (v(78), mid - v(8)), (v(66), mid), (v(78), mid + v(8)), (v(150), mid + v(24)), (v(250), mid + v(36))], fill=(42, 42, 48))
    d.polygon([(v(78), mid - v(8)), (v(30), mid - v(2)), (v(10), mid), (v(30), mid + v(2)), (v(78), mid + v(8))], fill=(16, 16, 20))
    # पट्टियां और चमक
    d.rectangle((v(250), mid - v(36), v(276), mid + v(36)), fill=(230, 226, 214))
    d.rectangle((v(640), mid - v(36), v(652), mid + v(36)), fill=(214, 58, 40))
    d.line((v(290), mid - v(24), v(L - 60), mid - v(24)), fill=(92, 94, 104), width=v(5))
    d.line((v(110), mid - v(14), v(250), mid - v(26)), fill=(86, 88, 98), width=v(3))
    return lay


def motif_pen_chain(canvas, rnd, size):
    W, H = size
    d = ImageDraw.Draw(canvas)
    # पीछे का बड़ा, गोल, काग़ज़ी सूरज
    cx, cy, R = W * 0.56, H * 0.52, H * 0.40
    disc = Image.new("RGBA", (v(2 * R + 40), v(2 * R + 40)), (0, 0, 0, 0))
    dd = ImageDraw.Draw(disc)
    pts = []
    for k in range(120):
        a = k / 120 * 2 * math.pi
        r = R * (1 + rnd.uniform(-0.012, 0.012))
        pts.append((v(R + 20) + v(r) * math.cos(a), v(R + 20) + v(r) * math.sin(a)))
    dd.polygon(pts, fill=(238, 226, 200, 255))
    shadow_paste(canvas, disc, (cx - R - 20, cy - R - 20), blur=14, off=(10, 14), alpha=130)
    halftone(canvas, (cx - R + 10, cy - R + 10, cx + R - 10, cy + R - 10), (222, 205, 172), rnd, pitch=15, rmax=5.5, fade="right")
    # क़लम
    pen = rotated(pen_layer(), 24)
    px_, py_ = cx - 40, cy + 10
    shadow_paste(canvas, pen, (px_ - pen.width / S / 2, py_ - pen.height / S / 2), blur=10, off=(10, 14), alpha=150)
    # नोक से निकलती लहरदार रेखा (कार्टूनिस्ट की रेखा)
    tip = (px_ - 400 * math.cos(math.radians(24)), py_ + 400 * math.sin(math.radians(24)))
    stroke = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(stroke)
    path = bezier(tip, (tip[0] - 90, tip[1] + 60), (tip[0] - 150, tip[1] - 60), (tip[0] - 250, tip[1] + 50), 80)
    for i, (x, y) in enumerate(path):
        t = i / len(path)
        w = v(15 * (1 - 0.78 * t))
        sd.ellipse((v(x) - w, v(y) - w, v(x) + w, v(y) + w), fill=(14, 14, 18, 255))
    canvas.alpha_composite(stroke)
    # ज़ंजीरें: तीनों ताले की तरफ़
    lock = (cx + 40, cy - 10)
    chain(canvas, [(W * 0.30, -30), (W * 0.36, H * 0.30), (lock[0] - 140, lock[1] - 120), lock], rnd=rnd, ang_jit=3)
    chain(canvas, [(W * 1.02, H * 0.05), (W * 0.90, H * 0.30), (lock[0] + 150, lock[1] - 90), lock], rnd=rnd, ang_jit=3)
    end = chain(canvas, [lock, (lock[0] - 40, lock[1] + 140), (lock[0] - 160, lock[1] + 200), (W * 0.34, H * 0.93)], rnd=rnd, ang_jit=4)
    padlock(canvas, lock[0], lock[1] + 20, 1.35, -7)
    # टूटी कड़ी: खुली और अलग गिरी हुई
    bl = link_img(58, 34, 8, False)
    bl = rotated(bl, 40)
    shadow_paste(canvas, bl, (W * 0.22, H * 0.90), blur=4, off=(3, 5), alpha=120)


# ---------- मोटिफ़: पीढ़ियों की सीढ़ी पर सिक्कों की ढेरी ----------

def coin_layer(rx, ry, th, face=(226, 170, 44), edge=(150, 100, 18)):
    """एक सिक्का (ऊपर से तिरछा): किनारा + चेहरा + भीतर का छल्ला. लौटाता है (layer, चेहरे का केंद्र-y)."""
    pad = v(6)
    w, h = v(2 * rx) + 2 * pad, v(2 * ry + th) + 2 * pad
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    cx = w // 2
    top = pad + v(ry)
    bot = top + v(th)
    d.ellipse((cx - v(rx), bot - v(ry), cx + v(rx), bot + v(ry)), fill=edge + (255,))
    d.rectangle((cx - v(rx), top, cx + v(rx), bot), fill=edge + (255,))
    d.ellipse((cx - v(rx), top - v(ry), cx + v(rx), top + v(ry)), fill=face + (255,), outline=(120, 78, 10, 255), width=v(2))
    d.ellipse((cx - v(rx * 0.78), top - v(ry * 0.78), cx + v(rx * 0.78), top + v(ry * 0.78)), outline=(250, 214, 110, 255), width=v(3))
    d.ellipse((cx - v(rx * 0.34), top - v(ry * 0.34), cx + v(rx * 0.34), top + v(ry * 0.34)), fill=(214, 156, 34, 255), outline=(250, 214, 110, 255), width=v(2))
    # किनारे पर खड़ी धारियां
    for k in range(-int(rx) + 6, int(rx) - 4, 9):
        d.line((cx + v(k), top + v(ry * 0.92 * math.sqrt(max(0, 1 - (k / rx) ** 2))), cx + v(k), bot + v(ry * 0.92 * math.sqrt(max(0, 1 - (k / rx) ** 2)))), fill=(118, 78, 12, 150), width=v(1.4))
    return lay


def coin_stack(canvas, rnd, cx, base_y, n, rx=70, ry=22, th=15):
    for i in range(n):
        lay = coin_layer(rx, ry, th)
        jx = rnd.uniform(-5, 5)
        x = cx - lay.width / S / 2 + jx
        y = base_y - (i + 1) * th - ry - 6
        shadow_paste(canvas, lay, (x, y), blur=3, off=(2, 4), alpha=110)


def flying_coin(canvas, rnd, x, y, rx=44, ry=14, deg=0, th=10):
    lay = rotated(coin_layer(rx, ry, th), deg)
    shadow_paste(canvas, lay, (x - lay.width / S / 2, y - lay.height / S / 2), blur=6, off=(5, 9), alpha=120)


def paper_block(canvas, rnd, x, y, w, h, fill, edge_halftone=None):
    lay = Image.new("RGBA", (v(w), v(h)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.polygon(torn_poly(v(w), v(h), rnd, step=v(18), amp=v(5)), fill=fill + (255,))
    for _ in range(int(w * h / 700)):
        px_, py_ = rnd.randrange(lay.width), rnd.randrange(lay.height)
        c = rnd.randint(-16, 8)
        d.point((px_, py_), fill=tuple(max(0, min(255, k + c)) for k in fill) + (255,))
    shadow_paste(canvas, lay, (x, y), blur=9, off=(8, 12), alpha=140)


def motif_coin_stairs(canvas, rnd, size):
    W, H = size
    # पीछे का बड़ा काग़ज़ी सूरज
    cx, cy, R = W * 0.60, H * 0.40, H * 0.36
    disc = Image.new("RGBA", (v(2 * R + 40), v(2 * R + 40)), (0, 0, 0, 0))
    dd = ImageDraw.Draw(disc)
    pts = [(v(R + 20) + v(R * (1 + rnd.uniform(-0.012, 0.012))) * math.cos(k / 120 * 2 * math.pi), v(R + 20) + v(R * (1 + rnd.uniform(-0.012, 0.012))) * math.sin(k / 120 * 2 * math.pi)) for k in range(120)]
    dd.polygon(pts, fill=(238, 226, 200, 255))
    shadow_paste(canvas, disc, (cx - R - 20, cy - R - 20), blur=14, off=(10, 14), alpha=130)
    halftone(canvas, (cx - R + 10, cy - R + 10, cx + R - 10, cy + R - 10), (222, 205, 172), rnd, pitch=15, rmax=5.5, fade="right")
    # तीन पीढ़ियां: तीन सीढ़ियां, हर सीढ़ी पर ढेरी छोटी
    steps = [(50, 360, 360, 480, (240, 232, 212)), (410, 520, 340, 320, (222, 208, 176)), (750, 650, 360, 190, (196, 178, 142))]
    for x, y, w, h, col in steps:
        paper_block(canvas, rnd, x, y, w, h, col)
    coin_stack(canvas, rnd, 230, 360, 9)
    coin_stack(canvas, rnd, 580, 520, 4)
    coin_stack(canvas, rnd, 930, 650, 1)
    # सीढ़ी से लुढ़कते सिक्के
    for (x, y, deg) in [(430, 250, -24), (500, 330, 12), (700, 430, -18), (790, 520, 20), (1060, 600, 8)]:
        flying_coin(canvas, rnd, x, y, deg=deg)


# ---------- नये मोटिफ़: किताबें, शहर, खिड़की, चांद-क़लम (हमसफ़र के स्वचालित कोलाज के लिए) ----------

def sun_disc(canvas, rnd, cx, cy, R, col=(238, 226, 200), ht=(222, 205, 172)):
    disc = Image.new("RGBA", (v(2 * R + 40), v(2 * R + 40)), (0, 0, 0, 0))
    dd = ImageDraw.Draw(disc)
    pts = [(v(R + 20) + v(R * (1 + rnd.uniform(-0.012, 0.012))) * math.cos(k / 120 * 2 * math.pi), v(R + 20) + v(R * (1 + rnd.uniform(-0.012, 0.012))) * math.sin(k / 120 * 2 * math.pi)) for k in range(120)]
    dd.polygon(pts, fill=col + (255,))
    shadow_paste(canvas, disc, (cx - R - 20, cy - R - 20), blur=14, off=(10, 14), alpha=130)
    halftone(canvas, (cx - R + 10, cy - R + 10, cx + R - 10, cy + R - 10), ht, rnd, pitch=15, rmax=5.5, fade="right")


def book_layer(w, h, col, rnd):
    lay = Image.new("RGBA", (v(w), v(h)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.polygon(torn_poly(v(w), v(h), rnd, step=v(16), amp=v(3)), fill=col + (255,))
    light = tuple(min(255, c + 46) for c in col)
    dark = tuple(max(0, c - 40) for c in col)
    d.rectangle((v(w * 0.04), 0, v(w * 0.055), v(h)), fill=dark + (255,))
    d.rectangle((v(w * 0.945), 0, v(w * 0.96), v(h)), fill=dark + (255,))
    d.rectangle((v(w * 0.30), v(h * 0.30), v(w * 0.70), v(h * 0.70)), fill=light + (255,))
    d.rectangle((v(w * 0.34), v(h * 0.44), v(w * 0.66), v(h * 0.50)), fill=col + (255,))
    return lay


def motif_books(canvas, rnd, size):
    W, H = size
    sun_disc(canvas, rnd, W * 0.64, H * 0.38, H * 0.31)
    books = [(520, 84, (176, 40, 36), -6, -1.5), (470, 76, (24, 26, 32), 10, 2), (500, 80, (232, 218, 186), -12, -2.5), (430, 72, (222, 160, 40), 8, 1.5), (380, 66, (40, 100, 90), -4, -1)]
    y = H - 50
    cx = W * 0.5
    for w, h, col, dx, deg in books:
        lay = rotated(book_layer(w, h, col, rnd), deg)
        y -= h
        shadow_paste(canvas, lay, (cx - lay.width / S / 2 + dx, y - (lay.height / S - h) / 2), blur=7, off=(6, 9), alpha=140)


def motif_city(canvas, rnd, size):
    W, H = size
    sun_disc(canvas, rnd, W * 0.68, H * 0.34, H * 0.27)
    cols = [(30, 30, 40), (56, 54, 70), (232, 220, 190), (206, 186, 150), (22, 22, 28)]
    x, i = 10, 0
    while x < W - 30:
        bw, bh, col = rnd.randint(100, 175), rnd.randint(230, 470), cols[i % len(cols)]
        i += 1
        lay = Image.new("RGBA", (v(bw), v(bh)), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        d.polygon(torn_poly(v(bw), v(bh), rnd, step=v(18), amp=v(4)), fill=col + (255,))
        dark = sum(col) < 300
        for wy in range(24, bh - 20, 36):
            for wx in range(16, bw - 20, 30):
                c = (250, 214, 110) if rnd.random() < 0.35 else ((72, 70, 90) if dark else (176, 160, 128))
                d.rectangle((v(wx), v(wy), v(wx + 14), v(wy + 20)), fill=c + (255,))
        shadow_paste(canvas, lay, (x, H - bh), blur=8, off=(6, 8), alpha=130)
        x += bw - rnd.randint(0, 14)


def motif_window(canvas, rnd, size):
    W, H = size
    ww, wh = 360, 560
    x0, y0 = W * 0.5 - ww / 2, 60
    beam = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(beam).polygon([(v(x0 + 40), v(y0 + wh - 30)), (v(x0 + ww - 40), v(y0 + wh - 30)), (v(W * 0.95), v(H)), (v(W * 0.05), v(H))], fill=(255, 236, 170, 70))
    canvas.alpha_composite(beam)
    lay = Image.new("RGBA", (v(ww), v(wh)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    paper, m = (238, 226, 200, 255), 26
    d.rectangle((0, v(ww / 2), v(ww), v(wh)), fill=paper)
    d.ellipse((0, 0, v(ww), v(ww)), fill=paper)
    inner = (14, 28, 44, 255)
    d.rectangle((v(m), v(ww / 2), v(ww - m), v(wh - m)), fill=inner)
    d.ellipse((v(m), v(m), v(ww - m), v(ww - m)), fill=inner)
    d.ellipse((v(ww / 2 - 70), v(ww / 2 - 120), v(ww / 2 + 70), v(ww / 2 + 20)), fill=(250, 214, 110, 255))
    d.rectangle((v(ww / 2 - 7), v(m), v(ww / 2 + 7), v(wh - m)), fill=paper)
    d.rectangle((v(m), v(wh * 0.55), v(ww - m), v(wh * 0.55 + 14)), fill=paper)
    shadow_paste(canvas, lay, (x0, y0), blur=10, off=(8, 12), alpha=140)
    paper_block(canvas, rnd, x0 - 30, y0 + wh - 6, ww + 60, 44, (214, 196, 160))


def motif_moon(canvas, rnd, size):
    W, H = size
    R, cx, cy = H * 0.30, W * 0.64, H * 0.38
    lay = Image.new("RGBA", (v(2 * R + 40), v(2 * R + 40)), (0, 0, 0, 0))
    ImageDraw.Draw(lay).ellipse((v(20), v(20), v(20 + 2 * R), v(20 + 2 * R)), fill=(238, 226, 200, 255))
    cut = Image.new("L", lay.size, 255)
    ImageDraw.Draw(cut).ellipse((v(20 + R * 0.55), v(20 - R * 0.10), v(20 + R * 0.55 + 2 * R * 0.92), v(20 - R * 0.10 + 2 * R * 0.92)), fill=0)
    lay.putalpha(ImageChops.multiply(lay.split()[3], cut))
    shadow_paste(canvas, lay, (cx - R - 20, cy - R - 20), blur=14, off=(10, 14), alpha=130)
    d = ImageDraw.Draw(canvas)
    for _ in range(14):
        sx, sy, r = rnd.uniform(40, W - 40), rnd.uniform(30, H * 0.7), rnd.uniform(8, 20)
        k = 0.28
        d.polygon([(v(sx), v(sy - r)), (v(sx + r * k), v(sy - r * k)), (v(sx + r), v(sy)), (v(sx + r * k), v(sy + r * k)), (v(sx), v(sy + r)), (v(sx - r * k), v(sy + r * k)), (v(sx - r), v(sy)), (v(sx - r * k), v(sy - r * k))], fill=(250, 236, 190, 255))
    pen = rotated(pen_layer(), 24)
    px_, py_ = W * 0.56, H * 0.70
    shadow_paste(canvas, pen, (px_ - pen.width / S / 2, py_ - pen.height / S / 2), blur=10, off=(10, 14), alpha=150)
    tip = (px_ - 400 * math.cos(math.radians(24)), py_ + 400 * math.sin(math.radians(24)))
    stroke = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(stroke)
    path = bezier(tip, (tip[0] - 90, tip[1] + 60), (tip[0] - 150, tip[1] - 60), (tip[0] - 250, tip[1] + 50), 80)
    for i, (x, y) in enumerate(path):
        w = v(15 * (1 - 0.78 * i / len(path)))
        sd.ellipse((v(x) - w, v(y) - w, v(x) + w, v(y) + w), fill=(14, 14, 18, 255))
    canvas.alpha_composite(stroke)


# ---------- नया मोटिफ़: साम्राज्य की सीढ़ी, जहाज़, बही-खाता और नारियल ----------
# (देवदत्त पटनायक के उस लेख के लिए जिसमें भारतीय व्यापारी ब्रिटिश साम्राज्य के बीच की कड़ी बने)

def paper_poly(canvas, rnd, pts, fill, amp=2.4, step=12, off=(8, 12), blur=8, alpha=140):
    """तिरछे किनारों वाला काग़ज़ का टुकड़ा; परछाईं के साथ canvas पर चिपकाता है."""
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    x0, y0 = min(xs) - 8, min(ys) - 8
    W, H = max(xs) - min(xs) + 16, max(ys) - min(ys) + 16
    lay = Image.new("RGBA", (v(W), v(H)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    jag = []
    n = len(pts)
    for i in range(n):
        a, b = pts[i], pts[(i + 1) % n]
        seg = math.hypot(b[0] - a[0], b[1] - a[1])
        k = max(1, int(seg / step))
        for j in range(k):
            t = j / k
            jag.append((v(a[0] + (b[0] - a[0]) * t - x0 + rnd.uniform(-amp, amp)),
                        v(a[1] + (b[1] - a[1]) * t - y0 + rnd.uniform(-amp, amp))))
    d.polygon(jag, fill=fill + (255,))
    for _ in range(max(4, int(W * H / 700))):
        px_, py_ = rnd.randrange(lay.width), rnd.randrange(lay.height)
        if lay.getpixel((px_, py_))[3]:
            c = rnd.randint(-14, 8)
            d.point((px_, py_), fill=tuple(max(0, min(255, k + c)) for k in fill) + (255,))
    shadow_paste(canvas, lay, (x0, y0), blur=blur, off=off, alpha=alpha)
    return lay


def coconut(canvas, rnd, cx, cy, R):
    """आधा नारियल: मोटा भूरा रेशेदार छिलका, भीतर सफ़ेद गूदा (लेख की उपमा: बाहर भूरा, भीतर सफ़ेद)."""
    pad = v(10)
    size = v(2 * R) + 2 * pad
    lay = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    c = v(R) + pad
    d.ellipse((pad, pad, pad + v(2 * R), pad + v(2 * R)), fill=(84, 52, 28, 255))
    # रेशे: छिलके की सतह पर छोटी-छोटी लकीरें
    for _ in range(520):
        a = rnd.uniform(0, 2 * math.pi)
        r0 = rnd.uniform(R * 0.60, R * 0.985)
        r1 = min(R * 1.02, r0 + rnd.uniform(3, 13))
        d.line((c + v(r0 * math.cos(a)), c + v(r0 * math.sin(a)),
                c + v(r1 * math.cos(a)), c + v(r1 * math.sin(a))),
               fill=(112 + rnd.randint(-22, 22), 74 + rnd.randint(-16, 16), 40, 210), width=max(1, v(1.3)))
    # गूदा: हल्का बेढंगा किनारा
    pts = []
    for k in range(150):
        a = k / 150 * 2 * math.pi
        rr = R * (0.63 + rnd.uniform(-0.012, 0.012))
        pts.append((c + v(rr * math.cos(a)), c + v(rr * math.sin(a))))
    d.polygon(pts, fill=(249, 243, 228, 255))
    for k, rr in enumerate((0.52, 0.40, 0.28)):
        d.arc((c - v(R * rr), c - v(R * rr), c + v(R * rr), c + v(R * rr)), 212 + k * 9, 340,
              fill=(234, 224, 200, 190), width=v(3))
    d.arc((c - v(R * 0.60), c - v(R * 0.60), c + v(R * 0.60), c + v(R * 0.60)), 118, 208,
          fill=(255, 252, 244, 255), width=v(8))
    # छिलके और गूदे के बीच की परछाईं
    d.arc((c - v(R * 0.635), c - v(R * 0.635), c + v(R * 0.635), c + v(R * 0.635)), 0, 360,
          fill=(196, 176, 144, 150), width=v(3))
    shadow_paste(canvas, lay, (cx - R - pad / S, cy - R - pad / S), blur=9, off=(8, 12), alpha=150)


def ship(canvas, rnd, x, y, scale=1.0):
    """काग़ज़ी जहाज़: काला पेंदा, मस्तूल पर दो तिरछे पाल, छोटा लाल झंडा."""
    hull = [(x, y), (x + 330 * scale, y), (x + 278 * scale, y + 68 * scale), (x + 56 * scale, y + 68 * scale)]
    paper_poly(canvas, rnd, hull, (24, 24, 30), amp=1.4, off=(7, 10), blur=7)
    paper_poly(canvas, rnd, [(x + 22 * scale, y + 9 * scale), (x + 308 * scale, y + 9 * scale),
                             (x + 300 * scale, y + 21 * scale), (x + 30 * scale, y + 21 * scale)],
               (96, 58, 30), amp=1.0, off=(3, 5), blur=4, alpha=100)
    paper_poly(canvas, rnd, [(x + 152 * scale, y + 4 * scale), (x + 152 * scale, y - 430 * scale),
                             (x + 168 * scale, y - 430 * scale), (x + 168 * scale, y + 4 * scale)],
               (56, 40, 26), amp=0.6, off=(4, 6), blur=4, alpha=130)
    paper_poly(canvas, rnd, [(x + 176 * scale, y - 372 * scale), (x + 176 * scale, y - 44 * scale),
                             (x + 344 * scale, y - 44 * scale)],
               (240, 232, 210), amp=1.8, off=(7, 10), blur=7)
    paper_poly(canvas, rnd, [(x + 176 * scale, y - 404 * scale), (x + 176 * scale, y - 268 * scale),
                             (x + 286 * scale, y - 268 * scale)],
               (232, 222, 196), amp=1.6, off=(6, 9), blur=6)
    paper_poly(canvas, rnd, [(x + 142 * scale, y - 300 * scale), (x + 142 * scale, y - 60 * scale),
                             (x + 30 * scale, y - 60 * scale)],
               (226, 214, 186), amp=1.6, off=(5, 8), blur=6)
    paper_poly(canvas, rnd, [(x + 168 * scale, y - 430 * scale), (x + 246 * scale, y - 412 * scale),
                             (x + 168 * scale, y - 384 * scale)], (214, 58, 40), amp=0.7, off=(3, 4), blur=3, alpha=110)


def ledger_layer(w, h, rnd):
    """खुले बही-खाते की एक परत (दो पन्ने, नीली लकीरें, बीच की सिलाई)."""
    pad = 16
    lay = Image.new("RGBA", (v(w + 2 * pad), v(h + 2 * pad)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for side in (0, 1):
        x = v(pad + side * w / 2)
        pts = [(x, v(pad)), (x + v(w / 2), v(pad)), (x + v(w / 2), v(pad + h)), (x, v(pad + h))]
        d.polygon([(px + v(rnd.uniform(-1.6, 1.6)), py + v(rnd.uniform(-1.6, 1.6))) for px, py in pts],
                  fill=(241, 234, 216, 255))
        for i in range(1, 8):
            yy = v(pad + h * (0.13 + i * 0.098))
            d.line((x + v(9), yy, x + v(w / 2 - 9), yy), fill=(176, 190, 212, 235), width=v(1.5))
        for i in range(1, 6):
            yy = v(pad + h * (0.19 + i * 0.125))
            xa = x + v(12)
            while xa < x + v(w / 2 - 16):
                ln = v(rnd.uniform(9, 22))
                d.line((xa, yy, min(xa + ln, x + v(w / 2 - 16)), yy), fill=(104, 100, 104, 190), width=v(2))
                xa += ln + v(rnd.uniform(7, 16))
    d.rectangle((v(pad + w / 2 - 3), v(pad), v(pad + w / 2 + 3), v(pad + h)), fill=(208, 196, 174, 255))
    return lay


def ladder_scene(canvas, rnd, bx, by, height, wide, deg):
    """तीन पायदानों की सीढ़ी, बीच के पायदान पर बही-खाता और सिक्कों की ढेरी — एक ही परत में, फिर घुमाकर चिपकाते हैं."""
    pad = 70
    lay = Image.new("RGBA", (v(wide + 2 * pad + 260), v(height + 2 * pad)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    ox, oy = v(pad), v(pad)
    rail = 20
    for rx in (0, wide - rail):
        x0 = ox + v(rx)
        d.rectangle((x0, oy, x0 + v(rail), oy + v(height)), fill=(236, 226, 202, 255))
        for _ in range(max(6, int(rail * height / 40))):
            d.point((x0 + rnd.randrange(v(rail)), oy + rnd.randrange(v(height))),
                    fill=tuple(max(0, min(255, k + rnd.randint(-16, 8))) for k in (236, 226, 202)) + (255,))
        d.rectangle((x0, oy, x0 + v(5), oy + v(height)), fill=(210, 196, 166, 255))
    for fy in (0.14, 0.50, 0.86):
        yy = oy + v(height * fy)
        d.rectangle((ox - v(6), yy, ox + v(wide) + v(6), yy + v(17)), fill=(228, 216, 188, 255))
        d.rectangle((ox - v(6), yy + v(17), ox + v(wide) + v(6), yy + v(23)), fill=(96, 82, 62, 110))
    # बीच के पायदान पर बही-खाता (पायदान को थोड़ा ढकता हुआ)
    mid = oy + v(height * 0.50)
    ll = rotated(ledger_layer(260, 150, rnd), -5)
    lay.alpha_composite(ll, (int(ox + v(wide / 2) - ll.width / 2), int(mid - ll.height * 0.62)))
    # पायदान के दायें सिरे पर सिक्कों की ढेरी
    sx = ox + v(wide) + v(66)
    for i in range(6):
        coin = coin_layer(46, 15, 11)
        lay.alpha_composite(coin, (int(sx - coin.width / 2 + rnd.uniform(-2, 2)), int(mid - (i + 1) * v(11) - v(15))))
    for (fx, fy, fd) in [(86, 64, -18), (128, 30, 12)]:
        coin = rotated(coin_layer(30, 10, 8), fd)
        lay.alpha_composite(coin, (int(ox + v(wide) + v(fx)), int(mid - v(fy))))
    lay = rotated(lay, deg)
    shadow_paste(canvas, lay, (bx - lay.width / S / 2, by - lay.height / S * 0.86), blur=10, off=(9, 13), alpha=155)


def motif_ship_ladder(canvas, rnd, size):
    W, H = size
    sun_disc(canvas, rnd, W * 0.585, H * 0.355, H * 0.275)
    # समुद्र (काग़ज़ की लहर)
    paper_poly(canvas, rnd, [(0, H * 0.775), (W * 0.28, H * 0.752), (W * 0.58, H * 0.788),
                             (W * 0.82, H * 0.762), (W, H * 0.782), (W, H), (0, H)],
               (16, 29, 56), amp=2.2, step=16, off=(0, -5), blur=6, alpha=115)
    ship(canvas, rnd, W * 0.04, H * 0.775, scale=0.60)
    ladder_scene(canvas, rnd, W * 0.515, H * 0.965, H * 0.585, 180, -9)
    coconut(canvas, rnd, W * 0.885, H * 0.845, 82)


# ---------- मतपेटी और कैंची: परिसीमन की कटी-फटी लकीर (14 दिसंबर 2026) ----------

def ring_layer(R, thick, col):
    lay = Image.new("RGBA", (v(2 * R + 8), v(2 * R + 8)), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.ellipse((v(4), v(4), v(2 * R + 4), v(2 * R + 4)), fill=col + (255,))
    d.ellipse((v(4 + thick), v(4 + thick), v(2 * R + 4 - thick), v(2 * R + 4 - thick)), fill=(0, 0, 0, 0))
    return lay


def motif_ballot_scissors(canvas, rnd, size):
    W, H = size
    sun_disc(canvas, rnd, W * 0.70, H * 0.36, H * 0.30)
    # नीचे सड़क: काली पट्टी, बीच में सफ़ेद टुकड़े
    paper_poly(canvas, rnd, [(-20, H - 150), (W + 20, H - 196), (W + 20, H + 20), (-20, H + 20)], (28, 28, 34), amp=3)
    for k in range(9):
        x = 40 + k * 140
        y = H - 92 - (x / W) * 44
        paper_poly(canvas, rnd, [(x, y), (x + 74, y - 3), (x + 74, y + 10), (x, y + 13)], (236, 228, 206), amp=1.2, step=10, off=(2, 3), blur=3, alpha=90)
    # मतपेटी
    bx, by, bw, bh = W * 0.30, H * 0.36, 380, 300
    paper_poly(canvas, rnd, [(bx, by), (bx + bw, by), (bx + bw + 8, by + bh), (bx - 6, by + bh)], (232, 220, 190), amp=2.6)
    paper_poly(canvas, rnd, [(bx - 22, by - 44), (bx + bw + 22, by - 44), (bx + bw + 10, by + 8), (bx - 12, by + 8)], (206, 186, 150), amp=2.2)
    paper_poly(canvas, rnd, [(bx + 120, by - 26), (bx + 262, by - 26), (bx + 262, by - 12), (bx + 120, by - 12)], (22, 22, 28), amp=1, off=(1, 2), blur=2, alpha=60)
    # आधी डाली हुई पर्ची, उस पर निशान
    paper_poly(canvas, rnd, [(bx + 140, by - 150), (bx + 246, by - 158), (bx + 252, by - 20), (bx + 146, by - 16)], (250, 246, 236), amp=1.6, off=(5, 7))
    lay = Image.new("RGBA", (v(80), v(60)), (0, 0, 0, 0))
    ImageDraw.Draw(lay).line([(v(8), v(30)), (v(28), v(50)), (v(72), v(8))], fill=(176, 28, 24, 255), width=v(9), joint="curve")
    shadow_paste(canvas, lay, (bx + 158, by - 130), blur=1, off=(1, 1), alpha=30)
    # परिसीमन की कटी लकीर: पेटी के आर-पार टेढ़ी-मेढ़ी बिंदीदार रेखा
    pts = [(60, H * 0.70), (W * 0.22, H * 0.58), (W * 0.36, H * 0.66), (W * 0.48, H * 0.50), (W * 0.60, H * 0.62), (W * 0.74, H * 0.44), (W * 0.92, H * 0.52)]
    d = ImageDraw.Draw(canvas)
    for i in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        L = math.hypot(x1 - x0, y1 - y0)
        n = int(L / 26)
        for j in range(n):
            t0, t1 = j / n, (j + 0.55) / n
            d.line((v(x0 + (x1 - x0) * t0), v(y0 + (y1 - y0) * t0), v(x0 + (x1 - x0) * t1), v(y0 + (y1 - y0) * t1)), fill=(250, 244, 228, 255), width=v(7))
    # कैंची: लकीर के सिरे पर, खुली हुई
    cx, cy = W * 0.80, H * 0.47
    blade = (196, 200, 206)
    paper_poly(canvas, rnd, [(cx - 30, cy - 6), (cx + 190, cy - 92), (cx + 200, cy - 78), (cx - 20, cy + 14)], blade, amp=1.4, off=(7, 10))
    paper_poly(canvas, rnd, [(cx - 30, cy + 6), (cx + 196, cy + 70), (cx + 190, cy + 86), (cx - 36, cy + 24)], (170, 176, 184), amp=1.4, off=(7, 10))
    for (rx, ry) in [(cx - 108, cy - 64), (cx - 110, cy + 22)]:
        shadow_paste(canvas, ring_layer(44, 17, (24, 24, 30)), (rx, ry), blur=6, off=(6, 9), alpha=130)
    paper_poly(canvas, rnd, [(cx - 70, cy - 30), (cx - 26, cy - 8), (cx - 30, cy + 8), (cx - 74, cy - 14)], (24, 24, 30), amp=1, off=(4, 6))
    paper_poly(canvas, rnd, [(cx - 72, cy + 34), (cx - 30, cy + 10), (cx - 26, cy + 26), (cx - 68, cy + 48)], (24, 24, 30), amp=1, off=(4, 6))
    shadow_paste(canvas, ring_layer(9, 9, (120, 124, 132)), (cx - 38, cy - 9), blur=2, off=(2, 3), alpha=90)


def _branch_poly(x0, y0, ang, L, w0, w1):
    """तने या डाल का पतला होता चौपहला टुकड़ा: (x0,y0) से ang दिशा में L लंबा."""
    a = math.radians(ang)
    x1, y1 = x0 + L * math.cos(a), y0 - L * math.sin(a)
    nx, ny = math.sin(a), math.cos(a)
    return [(x0 - nx * w0 / 2, y0 - ny * w0 / 2), (x1 - nx * w1 / 2, y1 - ny * w1 / 2), (x1 + nx * w1 / 2, y1 + ny * w1 / 2), (x0 + nx * w0 / 2, y0 + ny * w0 / 2)], (x1, y1)


def motif_bare_tree(canvas, rnd, size):
    """ठूंठ होता पेड़: नुचे फूल, झड़े पत्ते, पर ज़मीन के नीचे पाताल तक फैली जड़ें."""
    W, H = size
    sun_disc(canvas, rnd, W * 0.66, H * 0.34, H * 0.28)
    gy = H * 0.70
    # ज़मीन के नीचे की परत, जिसमें जड़ें उतरती हैं
    paper_poly(canvas, rnd, [(-20, gy), (W + 20, gy - 10), (W + 20, H + 20), (-20, H + 20)], (52, 30, 20), amp=3)
    tx = W * 0.46
    bark = (26, 22, 24)
    for ang, L, w0, w1 in [(-70, 150, 30, 8), (-110, 140, 28, 8), (-30, 200, 22, 5), (-150, 190, 22, 5), (-88, 120, 18, 5), (-55, 110, 14, 4), (-125, 120, 14, 4)]:
        pts, _ = _branch_poly(tx, gy + 6, ang, L, w0, w1)
        paper_poly(canvas, rnd, pts, (150, 104, 64), amp=1.2, step=10, off=(3, 5), blur=4, alpha=90)
    trunk, top = _branch_poly(tx, gy + 8, 90, 330, 70, 34)
    paper_poly(canvas, rnd, trunk, bark, amp=1.8, off=(8, 12))
    def grow(x, y, ang, L, w, depth):
        if depth == 0 or L < 26:
            return
        pts, end = _branch_poly(x, y, ang, L, w, max(3, w * 0.55))
        paper_poly(canvas, rnd, pts, bark, amp=1.1, step=10, off=(5, 8), blur=5, alpha=110)
        for da in (-28 - rnd.uniform(0, 10), 24 + rnd.uniform(0, 12)):
            grow(end[0], end[1], ang + da, L * rnd.uniform(0.62, 0.74), w * 0.62, depth - 1)
    for ang, L in [(132, 150), (100, 130), (68, 120), (44, 150)]:
        grow(top[0], top[1] + 20, ang, L, 26, 4)
    # ज़मीन पर गिरे पत्ते और नुची पंखुड़ियां
    cols = [(222, 160, 40), (196, 120, 36), (238, 226, 200), (176, 40, 36)]
    for i in range(16):
        lx, ly = rnd.uniform(W * 0.06, W * 0.94), gy - rnd.uniform(2, 22)
        r, a = rnd.uniform(10, 18), rnd.uniform(0, math.pi)
        pts = [(lx + r * math.cos(a), ly + r * 0.5 * math.sin(a)), (lx + r * 0.3 * math.cos(a + 1.57), ly - r * 0.4), (lx - r * math.cos(a), ly - r * 0.5 * math.sin(a)), (lx - r * 0.3 * math.cos(a + 1.57), ly + r * 0.3)]
        paper_poly(canvas, rnd, pts, cols[i % len(cols)], amp=0.8, step=8, off=(2, 3), blur=2, alpha=80)
    for i in range(5):
        lx, ly = tx + rnd.uniform(-260, 300), H * 0.16 + rnd.uniform(0, H * 0.4)
        r = rnd.uniform(9, 14)
        paper_poly(canvas, rnd, [(lx, ly - r), (lx + r, ly), (lx, ly + r * 0.7), (lx - r, ly)], cols[i % 2], amp=0.8, step=8, off=(3, 5), blur=3, alpha=90)


def motif_desert_steps(canvas, rnd, size):
    """रेगिस्तान के टीले पर पांवों के निशान, और हर निशान के पास बसंत के छोटे फूल."""
    W, H = size
    sun_disc(canvas, rnd, W * 0.70, H * 0.32, H * 0.26, col=(246, 214, 150), ht=(232, 190, 120))
    for k, (col, y0, amp) in enumerate([((214, 160, 96), 0.52, 40), ((196, 132, 70), 0.64, 30), ((168, 104, 52), 0.78, 22)]):
        pts = [(-20, H + 20)]
        for i in range(0, 13):
            x = -20 + i * (W + 40) / 12
            pts.append((x, H * y0 + amp * math.sin(i * 0.9 + k * 1.7)))
        pts.append((W + 20, H + 20))
        paper_poly(canvas, rnd, pts, col, amp=2.4, step=14, off=(0, -6), blur=10, alpha=90)
    flowers = [(222, 92, 120), (250, 214, 110), (238, 226, 200)]
    for i in range(7):
        t = i / 6
        x = W * 0.16 + t * W * 0.64
        y = H * 0.92 - t * H * 0.32 + (14 if i % 2 else -14)
        ang = -0.55
        for dx in (0, 1):
            cx, cy = x + dx * 26, y - dx * 10
            r = 13 - t * 4
            heel = [(cx + r * 0.9 * math.cos(a), cy + r * 1.4 * math.sin(a)) for a in [j * math.pi / 6 for j in range(12)]]
            paper_poly(canvas, rnd, heel, (92, 52, 28), amp=0.6, step=6, off=(1, 2), blur=2, alpha=60)
        fx, fy = x + 40, y - 26
        for j in range(5):
            a = j * 2 * math.pi / 5
            px, py = fx + 9 * math.cos(a), fy + 9 * math.sin(a)
            paper_poly(canvas, rnd, [(px - 6, py), (px, py - 6), (px + 6, py), (px, py + 6)], flowers[i % 3], amp=0.4, step=6, off=(1, 2), blur=2, alpha=70)
        paper_poly(canvas, rnd, [(fx - 3, fy - 3), (fx + 3, fy - 3), (fx + 3, fy + 3), (fx - 3, fy + 3)], (176, 40, 36), amp=0.2, step=6, off=(0, 1), blur=1, alpha=40)


def _blob(cx, cy, rx, ry, seed):
    """अनियमित काग़ज़ी गोला: पत्तों का झुंड या बादल."""
    pts = []
    for k in range(20):
        a = 2 * math.pi * k / 20
        r = 1 + 0.10 * math.sin(3 * a + seed) + 0.06 * math.cos(5 * a - seed)
        pts.append((cx + rx * r * math.cos(a), cy + ry * r * math.sin(a)))
    return pts


def _trimmed_tree(canvas, rnd, x, base_y, trunk_h, canopy_r, pal):
    """काग़ज़ से कटा हरा पेड़: तना और तीन तहों का पत्तों का झुंड."""
    tw = max(9, trunk_h * 0.085)
    paper_poly(canvas, rnd, [(x - tw, base_y + 3), (x - tw * 0.62, base_y - trunk_h),
                             (x + tw * 0.25, base_y - trunk_h * 0.98), (x + tw, base_y + 3)],
               (82, 52, 30), amp=1.4, step=9, off=(6, 9), blur=5, alpha=130)
    paper_poly(canvas, rnd, [(x - tw * 0.28, base_y), (x - tw * 0.10, base_y - trunk_h * 0.86),
                             (x + tw * 0.28, base_y - trunk_h * 0.86), (x + tw * 0.46, base_y)],
               (124, 82, 46), amp=1.2, step=9, off=(2, 3), blur=2, alpha=90)
    cy = base_y - trunk_h
    for dx, dy, rr, col in [
        (0, -canopy_r * 0.20, canopy_r, pal[0]),
        (-canopy_r * 0.56, canopy_r * 0.08, canopy_r * 0.74, pal[1]),
        (canopy_r * 0.52, -canopy_r * 0.04, canopy_r * 0.70, pal[1]),
        (-canopy_r * 0.10, -canopy_r * 0.62, canopy_r * 0.64, pal[2]),
        (canopy_r * 0.24, canopy_r * 0.34, canopy_r * 0.52, pal[2]),
    ]:
        paper_poly(canvas, rnd, _blob(x + dx, cy + dy, rr, rr * 0.88, rnd.uniform(0, 3)),
                   col, amp=2.8, step=12, off=(5, 8), blur=6, alpha=105)


def _burning_stump(canvas, rnd, x, base_y, h, w):
    """जली हुई ठूंठी: ऊपर से टूटा, किनारों से कोयला झड़ता."""
    pts = [(x - w * 0.5, base_y + 3), (x - w * 0.46, base_y - h * 0.52),
           (x - w * 0.60, base_y - h * 0.72), (x - w * 0.22, base_y - h * 0.58),
           (x - w * 0.26, base_y - h), (x - w * 0.02, base_y - h * 0.70),
           (x + w * 0.14, base_y - h * 0.96), (x + w * 0.30, base_y - h * 0.60),
           (x + w * 0.52, base_y - h * 0.78), (x + w * 0.40, base_y - h * 0.38),
           (x + w * 0.52, base_y + 3)]
    paper_poly(canvas, rnd, pts, (34, 26, 24), amp=1.3, step=8, off=(6, 9), blur=5, alpha=130)
    paper_poly(canvas, rnd, [(x - w * 0.22, base_y - h * 0.10), (x - w * 0.18, base_y - h * 0.58),
                             (x + w * 0.04, base_y - h * 0.54), (x + w * 0.10, base_y - h * 0.10)],
               (76, 48, 32), amp=1.0, step=8, off=(2, 3), blur=2, alpha=95)


def _tongue(canvas, rnd, cx, base_y, h, w, lean, col):
    """एक काग़ज़ी जीभ/लौ: नीचे चौड़ी, ऊपर बारीकी से मुड़ी हुई."""
    left = bezier((cx - w * 0.5, base_y),
                  (cx - w * 0.56, base_y - h * 0.32),
                  (cx - w * 0.18 + lean * 0.35, base_y - h * 0.70),
                  (cx + lean, base_y - h), 26)
    right = bezier((cx + lean, base_y - h),
                   (cx + w * 0.22 + lean * 0.45, base_y - h * 0.60),
                   (cx + w * 0.48, base_y - h * 0.30),
                   (cx + w * 0.5, base_y), 26)
    paper_poly(canvas, rnd, left + right, col, amp=1.1, step=8, off=(4, 6), blur=5, alpha=110)


def _flame(canvas, rnd, cx, base_y, h, w, cols):
    """काग़ज़ी आग: हर तह में तीन-चार जुड़ी लौ, बाहर लाल, भीतर सोना."""
    tongues = [(-0.30, 0.62, 0.58, -0.14), (0.02, 1.00, 0.72, 0.10), (0.31, 0.76, 0.56, 0.20)]
    for scale, col in zip((1.0, 0.74, 0.48), cols):
        for ox, hh, ww, ln in tongues:
            _tongue(canvas, rnd, cx + ox * w, base_y, h * hh * scale, w * ww * max(0.4, scale),
                    ln * w * max(0.4, scale), col)


def _root_curve(canvas, start, p1, p2, end, width):
    """ज़मीन के नीचे उतरती काली जड़."""
    path = bezier(start, p1, p2, end, 30)
    d = ImageDraw.Draw(canvas)
    for i in range(len(path) - 1):
        w = max(1, int(v(width * (1 - 0.75 * i / len(path)))))
        d.line((v(path[i][0]), v(path[i][1]), v(path[i + 1][0]), v(path[i + 1][1])),
               fill=(20, 12, 8, 255), width=w)


def motif_forest_ash(canvas, rnd, size):
    """जंगल जलता हुआ: बाईं तरफ हरा पेड़, दाईं तरफ़ लौ और ठूंठ; नीचे जड़ें और धातु की गांठें."""
    W, H = size
    sun_disc(canvas, rnd, W * 0.70, H * 0.33, H * 0.29, col=(244, 224, 178), ht=(228, 184, 118))
    # दूर की पहाड़ियां
    paper_poly(canvas, rnd, [(-20, H * 0.63), (W * 0.22, H * 0.55), (W * 0.47, H * 0.62),
                             (W * 0.72, H * 0.54), (W + 20, H * 0.62), (W + 20, H * 0.78), (-20, H * 0.78)],
               (18, 58, 46), amp=2.2, step=14, off=(0, -5), blur=7, alpha=95)
    paper_poly(canvas, rnd, [(-20, H * 0.69), (W * 0.30, H * 0.64), (W * 0.58, H * 0.70),
                             (W * 0.86, H * 0.63), (W + 20, H * 0.69), (W + 20, H * 0.80), (-20, H * 0.80)],
               (30, 76, 56), amp=2.2, step=14, off=(0, -4), blur=6, alpha=100)
    gy = H * 0.735
    # ज़मीन
    paper_poly(canvas, rnd, [(-20, gy), (W * 0.32, gy - 8), (W * 0.66, gy + 4), (W + 20, gy - 5),
                             (W + 20, H + 20), (-20, H + 20)],
               (58, 36, 24), amp=2.0, step=14, off=(0, -5), blur=8, alpha=115)
    # धातु की गांठें और चट्टानें
    for i in range(9):
        cx = rnd.uniform(W * 0.08, W * 0.92)
        cy = rnd.uniform(H * 0.84, H * 0.97)
        r = rnd.uniform(20, 46)
        pts = [(cx - r, cy + r * 0.28), (cx - r * 0.62, cy - r * 0.46), (cx + r * 0.05, cy - r * 0.82),
               (cx + r * 0.78, cy - r * 0.26), (cx + r * 0.62, cy + r * 0.46)]
        col = [(92, 102, 110), (150, 86, 50), (184, 140, 62), (112, 76, 48)][i % 4]
        paper_poly(canvas, rnd, pts, col, amp=2.0, step=8, off=(4, 6), blur=4, alpha=120)
        paper_poly(canvas, rnd, [(cx - r * 0.34, cy - r * 0.10), (cx + r * 0.10, cy - r * 0.46),
                                 (cx + r * 0.34, cy - r * 0.12), (cx - r * 0.02, cy + r * 0.14)],
                   tuple(min(255, c + 34) for c in col), amp=1.0, step=8, off=(1, 2), blur=2, alpha=70)
    # जड़ें
    for x, dx, dep in [(150, -86, 124), (285, -34, 150), (410, 52, 134), (520, 108, 114)]:
        _root_curve(canvas, (x, gy + 2), (x + dx * 0.25, gy + dep * 0.38),
                    (x + dx * 0.72, gy + dep * 0.72), (x + dx, gy + dep), 8)
        _root_curve(canvas, (x, gy + 8), (x - dx * 0.4, gy + dep * 0.42),
                    (x - dx * 0.9, gy + dep * 0.70), (x - dx * 1.1, gy + dep * 0.94), 4)
    # जंगल (बाईं ओर)
    pal = [(30, 94, 58), (54, 122, 68), (88, 148, 84)]
    _trimmed_tree(canvas, rnd, 150, gy + 4, 220, 88, pal)
    _trimmed_tree(canvas, rnd, 285, gy + 4, 286, 104, pal)
    _trimmed_tree(canvas, rnd, 410, gy + 4, 246, 92, pal)
    _trimmed_tree(canvas, rnd, 520, gy + 4, 300, 108, [(24, 84, 52), (48, 110, 62), (82, 130, 72)])
    # आग और ठूंठ (दाईं ओर)
    _flame(canvas, rnd, 628, gy + 8, 205, 132, [(210, 54, 34), (238, 116, 40), (250, 204, 82)])
    _flame(canvas, rnd, 716, gy + 8, 168, 112, [(204, 48, 32), (234, 108, 38), (248, 196, 78)])
    _flame(canvas, rnd, 792, gy + 8, 132, 94, [(198, 44, 30), (228, 98, 36), (246, 186, 74)])
    _burning_stump(canvas, rnd, 868, gy + 6, 92, 52)
    _burning_stump(canvas, rnd, 942, gy + 6, 62, 40)
    _burning_stump(canvas, rnd, 1010, gy + 6, 78, 46)
    # उड़ती चिंगारियां और राख
    d = ImageDraw.Draw(canvas)
    for _ in range(22):
        ex, ey = rnd.uniform(W * 0.46, W * 0.92), rnd.uniform(H * 0.18, gy - 10)
        r = rnd.uniform(3, 8)
        d.polygon([(v(ex), v(ey - r)), (v(ex + r * 0.6), v(ey)), (v(ex), v(ey + r * 0.8)), (v(ex - r * 0.6), v(ey))],
                  fill=(rnd.randint(226, 252), rnd.randint(140, 204), rnd.randint(50, 96), 235))
    for _ in range(7):
        ax, ay = rnd.uniform(W * 0.50, W * 0.90), rnd.uniform(H * 0.14, gy - 70)
        r = rnd.uniform(8, 18)
        paper_poly(canvas, rnd, _blob(ax, ay, r, r * 0.42, rnd.uniform(0, 3)), (126, 122, 112),
                   amp=1.2, step=7, off=(2, 3), blur=3, alpha=90)


def motif_museum_tunnel(canvas, rnd, size):
    """दो संग्रहालय, बीच में ज़मीन के नीचे सुरंग, सुरंग में बहते सिक्के, और ज़मीन पर कटे पेड़ों के ठूंठ."""
    W, H = size
    sun_disc(canvas, rnd, W * 0.5, H * 0.30, H * 0.20)
    gy = H * 0.60                      # ज़मीन की रेखा
    # ज़मीन के नीचे की मिट्टी
    paper_poly(canvas, rnd, [(0, gy), (W, gy), (W, H), (0, H)], (58, 40, 30), off=(0, 6), alpha=90)
    # सुरंग: दोनों इमारतों के नीचे से जुड़ता मेहराबदार रास्ता
    tun = [(W * 0.20, gy + 30), (W * 0.80, gy + 30), (W * 0.80, gy + 150), (W * 0.20, gy + 150)]
    paper_poly(canvas, rnd, tun, (20, 16, 14), off=(4, 6), alpha=120)
    for i in range(9):                 # सुरंग की मेहराबें
        x = W * 0.22 + i * (W * 0.56 / 8)
        lay = Image.new("RGBA", (v(46), v(120)), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        d.arc((v(2), v(2), v(44), v(90)), 180, 360, fill=(222, 160, 40, 255), width=v(4))
        d.line((v(4), v(46), v(4), v(118)), fill=(222, 160, 40, 255), width=v(4))
        d.line((v(42), v(46), v(42), v(118)), fill=(222, 160, 40, 255), width=v(4))
        shadow_paste(canvas, lay, (x - 23, gy + 32), blur=3, off=(2, 3), alpha=80)
    for i in range(11):                # सुरंग में लुढ़कते सिक्के
        flying_coin(canvas, rnd, W * 0.24 + i * W * 0.05 + rnd.uniform(-8, 8), gy + 118 + rnd.uniform(-10, 6), rx=20, ry=7, deg=rnd.uniform(-20, 20), th=6)
    # बायां: पुराना संग्रहालय, खंभे और त्रिकोणी छत
    lx, lw, lh = W * 0.04, W * 0.30, H * 0.30
    paper_block(canvas, rnd, lx, gy - lh, lw, lh, (232, 220, 190))
    paper_poly(canvas, rnd, [(lx - 14, gy - lh + 4), (lx + lw / 2, gy - lh - 70), (lx + lw + 14, gy - lh + 4)], (206, 186, 150))
    for i in range(6):
        cx = lx + 22 + i * (lw - 44) / 5
        paper_block(canvas, rnd, cx - 9, gy - lh + 26, 18, lh - 40, (190, 170, 136))
    # दायां: नया संग्रहालय, तिरछे कोणीय खंड
    rx0 = W * 0.60
    blocks = [(rx0, gy - 190, 170, 190, (30, 30, 40)), (rx0 + 150, gy - 250, 150, 250, (176, 40, 36)), (rx0 + 280, gy - 160, 160, 160, (56, 54, 70))]
    for x, y, w, h, col in blocks:
        paper_block(canvas, rnd, x, y, w, h, col)
        lay = Image.new("RGBA", (v(w), v(h)), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        for k in range(3):
            yy = 30 + k * (h - 50) / 3
            d.rectangle((v(18), v(yy), v(w - 18), v(yy + 10)), fill=(250, 214, 110, 230))
        shadow_paste(canvas, lay, (x, y), blur=2, off=(1, 1), alpha=40)
    # ज़मीन पर कटे पुराने पेड़ों के ठूंठ
    for x in (W * 0.38, W * 0.45, W * 0.53):
        h = rnd.uniform(26, 40)
        paper_block(canvas, rnd, x - 14, gy - h, 28, h + 6, (96, 64, 38))
        lay = Image.new("RGBA", (v(34), v(14)), (0, 0, 0, 0))
        ImageDraw.Draw(lay).ellipse((0, 0, v(34), v(14)), fill=(214, 176, 120, 255))
        shadow_paste(canvas, lay, (x - 17, gy - h - 6), blur=2, off=(1, 2), alpha=60)


def motif_baarish_kamra(canvas, rnd, size):
    """बारिश की रात, नदी किनारे टीन की छत वाला छोटा कमरा, दरवाज़े की रोशनी में दो दोस्त, ऊपर बचपन की पतंग."""
    W, H = size
    # पीछे दूर की पहाड़ी और नदी
    paper_poly(canvas, rnd, [(-20, 560), (210, 470), (430, 540), (700, 455), (960, 530), (W + 20, 470), (W + 20, H + 20), (-20, H + 20)], (30, 58, 86))
    paper_poly(canvas, rnd, [(-20, 655), (W + 20, 628), (W + 20, H + 20), (-20, H + 20)], (18, 30, 48))
    paper_poly(canvas, rnd, [(-20, 742), (W + 20, 716), (W + 20, H + 20), (-20, H + 20)], (58, 104, 128))
    # दरवाज़े की रोशनी ज़मीन पर
    x0, x1, top, bot = 560, 1010, 330, 672
    glow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(glow).polygon([(v(660), v(bot)), (v(910), v(bot)), (v(1040), v(H)), (v(530), v(H))], fill=(255, 206, 104, 120))
    canvas.alpha_composite(glow.filter(ImageFilter.GaussianBlur(v(9))))
    # कमरा
    paper_poly(canvas, rnd, [(x0, top), (x1, top - 6), (x1, bot), (x0, bot)], (150, 92, 64))
    paper_poly(canvas, rnd, [(652, 388), (918, 386), (918, bot), (652, bot)], (252, 206, 104), off=(0, 0), blur=2, alpha=60)
    d = ImageDraw.Draw(canvas)
    # लटका बल्ब
    d.line((v(785), v(388), v(785), v(424)), fill=(60, 34, 24, 255), width=v(3))
    halo = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(halo).ellipse((v(735), v(388), v(835), v(488)), fill=(255, 246, 206, 190))
    canvas.alpha_composite(halo.filter(ImageFilter.GaussianBlur(v(12))))
    d = ImageDraw.Draw(canvas)
    d.ellipse((v(774), v(424), v(796), v(450)), fill=(255, 252, 232, 255))
    # आमने-सामने बैठे दो दोस्त, बीच में थाली
    for cx, m, col in ((716, 1, (30, 34, 52)), (854, -1, (150, 40, 34))):
        X = lambda dx: cx + m * dx
        paper_poly(canvas, rnd, [(X(-34), 664), (X(-36), 590), (X(-24), 552), (X(2), 540), (X(22), 560), (X(28), 610), (X(62), 640), (X(60), 664)], col, amp=1.2, off=(3, 4), blur=3, alpha=90)
        paper_poly(canvas, rnd, [(X(16), 566), (X(46), 606), (X(60), 600), (X(63), 611), (X(42), 621), (X(8), 588)], col, amp=.8, off=(2, 3), blur=2, alpha=90)
        head = [(X(4) + 23 * math.cos(k / 40 * 2 * math.pi), 514 + 27 * math.sin(k / 40 * 2 * math.pi)) for k in range(40)]
        paper_poly(canvas, rnd, head, (112, 68, 46), amp=.6, step=30, off=(3, 4), blur=3, alpha=90)
        paper_poly(canvas, rnd, [(X(-22), 516), (X(-20), 494), (X(-2), 482), (X(20), 488), (X(26), 502), (X(4), 503), (X(-8), 522)], (20, 16, 20), amp=.6, step=30, off=(0, 0), blur=1, alpha=0)
    d = ImageDraw.Draw(canvas)
    d.ellipse((v(752), v(640), v(818), v(660)), fill=(236, 236, 232, 255))
    d.ellipse((v(762), v(643), v(808), v(655)), fill=(190, 120, 52, 255))
    # टीन की छत: नालीदार चादर
    rx0, rx1, ry0, ry1 = 508, 1062, 262, 352
    paper_poly(canvas, rnd, [(rx0 + 44, ry0), (rx1 - 40, ry0 - 8), (rx1, ry1 - 8), (rx0, ry1)], (150, 160, 170))
    d = ImageDraw.Draw(canvas)
    n = 23
    for i in range(1, n):
        t = i / n
        a, b = (rx0 + 44 + t * (rx1 - rx0 - 84), ry0 - 8 * t + 3), (rx0 + t * (rx1 - rx0), ry1 - 8 * t - 3)
        d.line((v(a[0]), v(a[1]), v(b[0]), v(b[1])), fill=((108, 118, 130, 255) if i % 2 else (190, 198, 204, 255)), width=v(6))
    for bx, by in ((640, 300), (900, 292)):          # छत दबाने की ईंटें
        paper_poly(canvas, rnd, [(bx, by), (bx + 46, by - 3), (bx + 48, by + 18), (bx + 2, by + 21)], (176, 66, 44), amp=1, off=(3, 5), blur=3)
    # पतंग और उसकी डोर
    kx, ky = 330, 330
    s_ = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    path = bezier((kx, ky + 60), (kx + 40, ky + 200), (kx + 170, ky + 60), (rx0 + 30, ry1 - 30), 80)
    ImageDraw.Draw(s_).line([(v(x), v(y)) for x, y in path], fill=(240, 232, 214, 210), width=v(2.4), joint="curve")
    canvas.alpha_composite(s_)
    paper_poly(canvas, rnd, [(kx, ky - 84), (kx + 74, ky), (kx, ky + 62), (kx - 74, ky)], (214, 52, 40), amp=1.4)
    paper_poly(canvas, rnd, [(kx, ky - 84), (kx + 74, ky), (kx, ky)], (240, 176, 52), amp=1, off=(0, 0), blur=1, alpha=0)
    paper_poly(canvas, rnd, [(kx, ky + 54), (kx + 20, ky + 92), (kx - 20, ky + 92)], (240, 176, 52), amp=1, off=(3, 4), blur=3)
    # मूसलाधार: दरवाज़े की रोशनी छोड़कर हर जगह
    rain = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    rd = ImageDraw.Draw(rain)
    for _ in range(430):
        x, y, L = rnd.uniform(-20, W + 60), rnd.uniform(-40, H), rnd.uniform(26, 78)
        if 640 < x < 930 and y + L > 372 and y < bot:
            continue
        rd.line((v(x), v(y), v(x - L * .24), v(y + L)), fill=(206, 224, 236, rnd.randint(70, 165)), width=v(rnd.uniform(1.2, 2.6)))
    canvas.alpha_composite(rain)


def motif_jayastambh(canvas, rnd, size):
    """जयस्तंभ: सूर्योदय के आगे खड़ा पत्थर का स्तंभ, उस पर 49 नामों की पट्टिकाएँ।

    पट्टिकाओं में से 22 नीली हैं: लेख में दर्ज 49 नामों में से 22 महार सैनिकों के हैं।
    यह ऐतिहासिक नामों की नक़ल नहीं, स्मृति की प्रतीकात्मक आकृति है।
    """
    W, H = size
    cx = W * 0.695
    scx, scy, R = cx, 378, 258
    # सूर्य की महीन किरणें: काग़ज़ की कटी पट्टियों की तरह
    rays = Image.new("RGBA", (v(W), v(H)), (0, 0, 0, 0))
    rd = ImageDraw.Draw(rays)
    for k in range(32):
        a = 2 * math.pi * k / 32 + 0.06
        r0 = R + 26
        r1 = R + (178 if k % 2 == 0 else 128)
        a0, a1 = a - 0.017, a + 0.017
        rd.polygon([
            (v(scx + r0 * math.cos(a)), v(scy + r0 * math.sin(a))),
            (v(scx + r1 * math.cos(a0)), v(scy + r1 * math.sin(a0))),
            (v(scx + r1 * math.cos(a1)), v(scy + r1 * math.sin(a1))),
        ], fill=(246, 216, 166, 48 if k % 2 == 0 else 25))
    canvas.alpha_composite(rays)
    sun_disc(canvas, rnd, scx, scy, R, col=(242, 197, 126), ht=(218, 159, 86))

    stone = (224, 204, 165)
    stone_hi = (243, 228, 198)
    stone_lo = (166, 140, 101)
    stone_edge = (110, 88, 59)

    # चौकोर चबूतरा और आधार
    paper_block(canvas, rnd, cx - 158, 783, 316, 34, (136, 114, 82))
    paper_block(canvas, rnd, cx - 132, 746, 264, 44, (192, 166, 124))
    paper_block(canvas, rnd, cx - 109, 712, 218, 42, (210, 186, 144))
    d = ImageDraw.Draw(canvas)
    for yy, ww in [(763, 250), (728, 206), (721, 198)]:
        d.line((v(cx - ww / 2), v(yy), v(cx + ww / 2), v(yy)), fill=stone_lo + (255,), width=v(2))

    # स्तंभ की देह: ऊपर थोड़ी पतली, नीचे चौड़ी
    shaft = [(cx - 86, 198), (cx + 86, 198), (cx + 98, 712), (cx - 98, 712)]
    paper_poly(canvas, rnd, shaft, stone, amp=1.5, step=17, off=(9, 12), blur=8, alpha=140)
    # बायीं और दायीं सतहों की रोशनी
    d = ImageDraw.Draw(canvas)
    d.polygon([(v(cx - 86), v(198)), (v(cx - 72), v(198)), (v(cx - 82), v(712)), (v(cx - 98), v(712))], fill=stone_hi + (255,))
    d.polygon([(v(cx + 76), v(198)), (v(cx + 86), v(198)), (v(cx + 98), v(712)), (v(cx + 86), v(712))], fill=stone_lo + (255,))
    d.line((v(cx - 70), v(200), v(cx - 80), v(710)), fill=(196, 173, 135, 255), width=v(2))
    d.line((v(cx + 68), v(200), v(cx + 78), v(710)), fill=(182, 157, 117, 255), width=v(2))
    # पत्थर के जोड़ और छोटी दरारें
    for yy in (256, 390, 522, 654):
        half = 86 + 12 * (yy - 198) / 514
        d.line((v(cx - half + 5), v(yy), v(cx + half - 5), v(yy)), fill=(190, 165, 126, 255), width=v(2))
    for (x0, y0, x1, y1) in [(cx + 58, 330, cx + 67, 346), (cx - 53, 566, cx - 59, 582), (cx + 72, 590, cx + 78, 610)]:
        d.line((v(x0), v(y0), v(x1), v(y1)), fill=(168, 142, 104, 255), width=v(2))

    # शीर्ष: सीढ़ीनुमा शिरोभाग
    paper_block(canvas, rnd, cx - 137, 143, 274, 32, (224, 203, 163))
    paper_block(canvas, rnd, cx - 118, 171, 236, 25, (201, 176, 133))
    d = ImageDraw.Draw(canvas)
    d.line((v(cx - 119), v(160), v(cx + 119), v(160)), fill=stone_lo + (255,), width=v(2))
    d.line((v(cx - 104), v(183), v(cx + 104), v(183)), fill=stone_edge + (200,), width=v(2))

    # नामों का फलक: 7 x 7 = 49 पट्टिकाएँ; इनमें 22 महार नामों की प्रतीकात्मक नीली पट्टिकाएँ
    d.rounded_rectangle((v(cx - 82), v(232), v(cx + 82), v(688)), radius=v(8), fill=(174, 149, 109, 255), outline=stone_edge + (255,), width=v(3))
    d.rounded_rectangle((v(cx - 76), v(238), v(cx + 76), v(682)), radius=v(5), fill=(151, 127, 91, 255), outline=(120, 99, 70, 255), width=v(2))
    blue_positions = set(rnd.sample(range(49), 22))
    for i in range(49):
        row, col = divmod(i, 7)
        px0 = cx - 75 + col * 22
        py0 = 251 + row * 56
        if i in blue_positions:
            face, edge, ink = (35, 80, 164), (218, 180, 98), (231, 223, 203)
        else:
            face, edge, ink = (206, 182, 141), (112, 91, 63), (89, 73, 52)
        d.rounded_rectangle((v(px0), v(py0), v(px0 + 18), v(py0 + 34)), radius=v(4), fill=face + (255,), outline=edge + (255,), width=v(2))
        d.line((v(px0 + 4), v(py0 + 12), v(px0 + 14), v(py0 + 12)), fill=ink + (255,), width=v(2))
        d.line((v(px0 + 4), v(py0 + 21), v(px0 + 11), v(py0 + 21)), fill=ink + (255,), width=v(2))


MOTIFS = {"baarish-kamra": motif_baarish_kamra, "pen-chain": motif_pen_chain, "coin-stairs": motif_coin_stairs, "books": motif_books, "city": motif_city, "window": motif_window, "moon": motif_moon, "ship-ladder": motif_ship_ladder, "ballot-scissors": motif_ballot_scissors, "bare-tree": motif_bare_tree, "desert-steps": motif_desert_steps, "forest-ash": motif_forest_ash, "museum-tunnel": motif_museum_tunnel, "jayastambh": motif_jayastambh}


def build(spec):
    rnd = random.Random(spec.get("seed", 1))
    W, H = spec.get("size", [1200, 840])
    bg = tuple(spec.get("bg", [176, 28, 24]))
    canvas = Image.new("RGBA", (v(W), v(H)), bg + (255,))
    d = ImageDraw.Draw(canvas)
    # रंग का ढलान: कोने गहरे
    grad = Image.new("L", (v(W), v(H)), 0)
    gd = ImageDraw.Draw(grad)
    for i in range(40):
        t = i / 40
        gd.ellipse((v(-W * 0.2 * (1 - t) - 40 * t), v(-H * 0.3 * (1 - t)), v(W * 1.2 - 0), v(H * 1.3)), outline=int(60 * (1 - t)), width=v(40))
    dark = Image.new("RGBA", canvas.size, tuple(spec.get("dark", [60, 6, 6])) + (255,))
    canvas = Image.composite(dark, canvas, grad.point(lambda p: int(p * 0.55)))
    d = ImageDraw.Draw(canvas)
    halftone(canvas, (0, H * 0.45, W * 0.45, H), tuple(spec.get("halftone", [132, 18, 16])) + (255,), rnd, pitch=18, rmax=7, fade="right")
    # पीछे वाली पट्टियां
    strips = spec.get("strips", [])
    back = [s for s in strips if not s.get("front")]
    front = [s for s in strips if s.get("front")]
    for s in back:
        lay = rotated(strip(s["t"], s.get("px", 44), s.get("style", "paper"), rnd), s.get("r", 0))
        x = max(24, min(s["x"], W - 40 - lay.width / S))
        shadow_paste(canvas, lay, (x, s["y"]), blur=8, off=(6, 9), alpha=120)
    MOTIFS[spec.get("motif", "pen-chain")](canvas, rnd, (W, H))
    for s in front:
        lay = rotated(strip(s["t"], s.get("px", 44), s.get("style", "paper"), rnd), s.get("r", 0))
        x = max(24, min(s["x"], W - 40 - lay.width / S))   # किनारे से बाहर न जाए
        shadow_paste(canvas, lay, (x, s["y"]), blur=8, off=(6, 9), alpha=140)
    st = spec.get("stamp")
    if st:
        if USE_SHAPE:
            tw = int(ST.width(st["t"], os.path.join(F, "YatraOne.ttf"), st.get("px", 76) * S))
        else:
            f = font("YatraOne.ttf", st.get("px", 76))
            tmp = ImageDraw.Draw(Image.new("RGB", (4, 4)))
            tw = int(tmp.textlength(st["t"], font=f))
        pad = v(26)
        lay = Image.new("RGBA", (tw + 2 * pad, int(st.get("px", 76) * S * 1.5) + pad), (0, 0, 0, 0))
        ld = ImageDraw.Draw(lay)
        col = (246, 238, 220, 255)
        ld.rectangle((0, 0, lay.width, lay.height), fill=(34, 8, 8, 235))
        ld.rectangle((v(3), v(3), lay.width - v(3), lay.height - v(3)), outline=col, width=v(7))
        ld.rectangle((v(14), v(14), lay.width - v(14), lay.height - v(14)), outline=col, width=v(2))
        if USE_SHAPE:
            m = shaped_mask(st["t"], "YatraOne.ttf", st.get("px", 76) * S)
            paste_mask(lay, m, ((lay.width - m.width) // 2, (lay.height - m.height) // 2), col[:3])
        else:
            ld.text((pad, int(pad * 0.5)), st["t"], font=f, fill=col)
        # घिसा हुआ ठप्पा: छोटे-छोटे धब्बे मिटाएं
        a = lay.split()[3]
        mk = Image.new("L", lay.size, 255)
        md = ImageDraw.Draw(mk)
        for _ in range(int(st.get("wear", 520))):
            x, y = rnd.randrange(lay.width), rnd.randrange(lay.height)
            r = rnd.randint(1, v(3.2))
            md.ellipse((x - r, y - r, x + r, y + r), fill=0)
        lay.putalpha(ImageChops.multiply(a, mk))
        lay = rotated(lay, st.get("r", -8))
        shadow_paste(canvas, lay, (st["x"], st["y"]), blur=3, off=(3, 4), alpha=90)
    # खरोंचें
    sc = ImageDraw.Draw(canvas)
    for _ in range(46):
        x, y = rnd.uniform(0, W), rnd.uniform(0, H)
        L = rnd.uniform(20, 160)
        a = rnd.uniform(-0.6, 0.6)
        sc.line((v(x), v(y), v(x + L * math.cos(a)), v(y + L * math.sin(a))), fill=(255, 235, 220, rnd.randint(18, 48)), width=max(1, v(rnd.uniform(0.5, 1.4))))
    out = grain(canvas, rnd, 16).resize((W, H), Image.LANCZOS)
    return out


def main():
    spec_path = sys.argv[1]
    spec = json.load(open(spec_path, encoding="utf8"))
    img = build(spec)
    out = os.path.join(ROOT, spec["out"])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    img.save(out, quality=88, optimize=True)
    print("लिखा:", out, img.size)


if __name__ == "__main__":
    main()

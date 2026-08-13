"""Build the OG share card in the site's dark palette.

Mirrors the hero: ink canvas, warm amber wash, ivory headline with the
serif-italic accent, portrait cutout lit from above on the right.
Run from the site root:  python3 tools/make-og-cover.py
"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

W, H = 1200, 630
INK    = (8, 9, 11)
TEXT   = (242, 239, 234)
TEXT_2 = (168, 174, 184)
TEXT_3 = (124, 132, 143)
ACCENT = (232, 182, 124)
LINE   = (34, 39, 47)

F = "/usr/share/fonts/truetype/dejavu/"
def sans(sz, bold=True):
    return ImageFont.truetype(F + ("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"), sz)
def serif_i(sz):
    return ImageFont.truetype(F + "DejaVuSerif-Italic.ttf", sz)


def radial(draw, cx, cy, rx, ry, colour, steps=26):
    """Soft elliptical falloff, additive-friendly."""
    for i in range(steps, 0, -1):
        t = i / steps
        v = tuple(int(c * (1 - t) ** 1.6) for c in colour)
        draw.ellipse((cx - rx * t, cy - ry * t, cx + rx * t, cy + ry * t), fill=v)


# ── Ambient wash: warm key light top-left, cool fill top-right ──
light = Image.new("RGB", (W, H), (0, 0, 0))
lg = ImageDraw.Draw(light)
radial(lg, 210,  70, 620, 470, (58, 44, 29))
radial(lg, 1000, -30, 430, 330, (20, 24, 36))
radial(lg, 905, 250, 300, 340, (46, 35, 22))          # spotlight on the figure
radial(lg, 905, 585, 210,  38, (44, 33, 20))          # light pool at the feet
light = light.filter(ImageFilter.GaussianBlur(60))

card = ImageChops.add(Image.new("RGB", (W, H), INK), light)

# ── Portrait, with a soft cast shadow so it sits on the floor ──
me = Image.open("assets/img/reynald-cutout.webp").convert("RGBA")
th = 505
me = me.resize((round(me.width * th / me.height), th), Image.LANCZOS)
mx, my = 905 - me.width // 2, H - th - 30

shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
sil = Image.new("RGBA", me.size, (0, 0, 0, 205))
sil.putalpha(me.getchannel("A").point(lambda p: int(p * .8)))
shadow.paste(sil, (mx + 8, my + 18), sil)
card = Image.alpha_composite(
    card.convert("RGBA"), shadow.filter(ImageFilter.GaussianBlur(28))).convert("RGB")
card.paste(me, (mx, my), me)

d = ImageDraw.Draw(card)
PAD = 76

# ── Wordmark: amber glyph tile + name ──
d.rounded_rectangle((PAD, 60, PAD + 46, 106), 12, fill=ACCENT)
d.text((PAD + 23, 81), "R", font=serif_i(28), fill=INK, anchor="mm")
d.text((PAD + 62, 83), "Reynald Rubias", font=sans(23), fill=TEXT, anchor="lm")

# ── Eyebrow ──
d.line((PAD, 190, PAD + 30, 190), fill=ACCENT, width=2)
d.text((PAD + 44, 190), "W O R D P R E S S   ·   G O H I G H L E V E L",
       font=sans(15), fill=ACCENT, anchor="lm")

# ── Headline, serif-italic accent set inline ──
h_sans, h_serif = sans(55), serif_i(55)
y = 232
d.text((PAD, y), "Your website should", font=h_sans, fill=TEXT)
y += 74
d.text((PAD, y), "book work", font=h_serif, fill=ACCENT)
d.text((PAD + d.textlength("book work", font=h_serif), y), ",", font=h_sans, fill=TEXT)
y += 74
d.text((PAD, y), "not just look good.", font=h_sans, fill=TEXT)

# ── Supporting line ──
# Sits 32px clear of the headline's descenders. Tighter than this and the
# two blocks read as one paragraph.
d.text((PAD, 474), "Websites, funnels, and automations that", font=sans(20, False), fill=TEXT_2)
d.text((PAD, 505), "turn traffic into booked work.",        font=sans(20, False), fill=TEXT_2)

# ── Footer rule + meta, kept inside the text column so nothing
#    crosses the portrait ──
d.line((PAD, 556, 660, 556), fill=LINE, width=1)
d.text((PAD, 590), "reynaldrubias.xo.je", font=sans(17), fill=TEXT_2, anchor="lm")
url_w = d.textlength("reynaldrubias.xo.je", font=sans(17))
d.ellipse((PAD + url_w + 17, 588, PAD + url_w + 22, 593), fill=TEXT_3)
d.text((PAD + url_w + 34, 590), "Surigao City, PH · Working US hours",
       font=sans(16, False), fill=TEXT_3, anchor="lm")

card.save("assets/img/og-cover.webp", "WEBP", quality=88, method=6)
print("wrote og-cover", card.size)

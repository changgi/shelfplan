#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Shelfplan 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
SIGNAL = (161, 63, 38)
GREEN = (47, 93, 82)
AMBER = (168, 116, 28)
TRACK = (231, 226, 212)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


def icons() -> None:
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Shelfplan">\n'
        '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
        '<rect x="12" y="14" width="40" height="5" rx="2" fill="#cfdcd2"/>\n'
        '<rect x="12" y="27" width="40" height="5" rx="2" fill="#cfdcd2"/>\n'
        '<rect x="12" y="40" width="40" height="5" rx="2" fill="#cfdcd2"/>\n'
        '<rect x="15" y="19" width="14" height="8" fill="#f6f3e9"/>\n'
        '<rect x="31" y="19" width="8" height="8" fill="#c45c3a"/>\n'
        '<rect x="15" y="32" width="20" height="8" fill="#f6f3e9"/>\n'
        '<rect x="37" y="32" width="9" height="8" fill="#c45c3a"/>\n'
        '<rect x="15" y="45" width="24" height="8" fill="#f6f3e9"/>\n'
        '<rect x="41" y="45" width="9" height="8" fill="#3f7a66"/>\n'
        "</svg>\n"
    )
    (ASSETS / "favicon.svg").write_text(svg, encoding="utf-8")

    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        s = size / 64
        for y in (14, 27, 40):
            d.rounded_rectangle([12 * s, y * s, 52 * s, (y + 5) * s], radius=max(1, int(2 * s)), fill=(207, 220, 210))
        for x, y, w, col in [(15, 19, 14, (246, 243, 233)), (31, 19, 8, (196, 92, 58)),
                             (15, 32, 20, (246, 243, 233)), (37, 32, 9, (196, 92, 58)),
                             (15, 45, 24, (246, 243, 233)), (41, 45, 9, (63, 122, 102))]:
            d.rectangle([x * s, y * s, (x + w) * s, (y + 8) * s], fill=col)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    for y in (64, 77, 90):
        d.rounded_rectangle([74, y, 108, y + 4], radius=2, fill=(207, 220, 210))
    for x, y, w, col in [(77, 69, 12, (246, 243, 233)), (91, 69, 7, (196, 92, 58)),
                         (77, 82, 17, (246, 243, 233)), (96, 82, 8, (196, 92, 58)),
                         (77, 95, 20, (246, 243, 233)), (99, 95, 7, (63, 122, 102))]:
        d.rectangle([x, y, x + w, y + 6], fill=col)
    d.text((136, 50), "Shelfplan", font=serif_b(40), fill=INK)
    d.text((138, 106), "서가 수용 판정 · shelf capacity", font=sans(17), fill=MUT)

    d.text((64, 168), "서가가", font=serif_b(56), fill=INK)
    d.text((64, 238), "버티는가", font=serif_b(56), fill=INK)
    d.text((64, 330), "여유율·포화 시점·적재 균형·하중을 여덟 신호로 판정하고,", font=sans(23), fill=INK2)
    d.text((64, 366), "5년 뒤 어느 서고가 차는지와 옮길 자리를 계산합니다.", font=sans(23), fill=INK2)

    d.rounded_rectangle([748, 130, 1140, 508], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((776, 154), "표본 · 한빛기록원 성남서고", font=sans_b(19), fill=INK)
    d.rounded_rectangle([776, 190, 852, 268], radius=12, fill=(245, 237, 214), outline=AMBER, width=2)
    d.text((798, 208), "C", font=serif_b(40), fill=AMBER)
    d.text((872, 198), "70.3", font=serif_b(54), fill=NAVY)
    d.text((1010, 228), "/ 100", font=mono(22), fill=FAINT)

    # 서가 막대 7줄
    rows = [(0.98, "tight"), (0.70, "ok"), (1.00, "over"), (0.92, "tight"), (1.00, "over"), (0.50, "ok"), (0.95, "tight")]
    y = 290
    for rate, st in rows:
        L, R = 858, 1108
        d.rounded_rectangle([L, y, R, y + 14], radius=6, fill=TRACK)
        col = SIGNAL if st == "over" else AMBER if st == "tight" else GREEN
        w = int((R - L) * min(rate, 1))
        d.rounded_rectangle([L, y, L + w, y + 14], radius=6, fill=col)
        d.text((776, y - 3), f"{int(rate * 100)}%", font=mono(15), fill=INK2)
        y += 23
    d.text((776, 470), "꽉 찬 서가 4 · 포화 2028 · 용량 110.7m", font=sans(16), fill=MUT)
    d.text((64, 536), "changgi.github.io/shelfplan · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")

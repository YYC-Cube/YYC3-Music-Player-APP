#!/usr/bin/env python3
"""
YYC³ MoYu（沫语）— 全端品牌图标 v2 派生脚本
从唯一品牌源 public/yyc3-icons/ios/AppIcon.appiconset/Icon-App-1024x1024@1x.png
派生：
  - iOS AppIcon（1024 不透明 RGB）+ Splash（3 × 2732）
  - Android 四层图标（legacy / round / adaptive foreground / monochrome）+ 11 张启动图
视觉：深色画布 #0C1017 + 声波光环 #78E3FF（沫语“声波之沫”意象）+ 居中白色品牌标。
Tauri 图标请随后执行：
  pnpm exec tauri icon ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png --output src-tauri/icons
依赖：Python 3 + Pillow（pip install pillow）
"""
from pathlib import Path
import math
import os
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public/yyc3-icons/ios/AppIcon.appiconset/Icon-App-1024x1024@1x.png"
BG = (12, 16, 23)          # #0C1017 品牌深色画布
ACCENT = (120, 227, 255)   # #78E3FF 品牌强调青

src = Image.open(SRC).convert("RGBA")
bbox = src.getchannel("A").getbbox()
logo = src.crop(bbox)  # 裁掉透明边距，便于精准居中与安全区控制


def gradient(size: int, strength: int, radius_ratio: float = 0.55) -> Image.Image:
    """径向光晕 alpha 图（小图计算后缩放，速度快且平滑）。"""
    n = 160
    g = Image.new("L", (n, n), 0)
    px = g.load()
    c = (n - 1) / 2
    for y in range(n):
        for x in range(n):
            d = math.hypot(x - c, y - c) / c
            if d < radius_ratio:
                px[x, y] = int(((1 - d / radius_ratio) ** 2) * strength)
    return g.resize((size, size), Image.LANCZOS)


def add_glow_and_rings(canvas, base, glow_strength=46, ring_ratios=((0.31, 62), (0.385, 38))):
    w, h = canvas.size
    glow = Image.new("RGBA", (base, base), ACCENT + (0,))
    glow.putalpha(gradient(base, glow_strength, 0.58))
    canvas.alpha_composite(glow, ((w - base) // 2, (h - base) // 2))
    scale = 2
    ring = Image.new("RGBA", (w * scale, h * scale), (0, 0, 0, 0))
    draw = ImageDraw.Draw(ring)
    cx, cy = w * scale / 2, h * scale / 2
    for ratio, alpha in ring_ratios:
        r = base * ratio * scale
        width = max(2, int(base * 0.006 * scale))
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), outline=ACCENT + (alpha,), width=width)
    canvas.alpha_composite(ring.resize((w, h), Image.LANCZOS))


def fit_logo(max_side: int) -> Image.Image:
    lw, lh = logo.size
    k = min(max_side / lw, max_side / lh)
    return logo.resize((max(1, int(lw * k)), max(1, int(lh * k))), Image.LANCZOS)


def square_icon(size, background="opaque", rounded=False, monochrome=False, ratio=0.62):
    if rounded:
        scale = 4
        S = size * scale
        canvas = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        mask = Image.new("L", (S, S), 0)
        ImageDraw.Draw(mask).ellipse((0, 0, S - 1, S - 1), fill=255)
        base_img = Image.new("RGBA", (S, S), BG + (255,))
        add_glow_and_rings(base_img, S)
        canvas.paste(base_img, (0, 0), mask)
        layer = fit_logo(int(S * ratio))
        canvas.alpha_composite(layer, ((S - layer.width) // 2, (S - layer.height) // 2))
        return canvas.resize((size, size), Image.LANCZOS)
    if background == "transparent":
        canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        if monochrome:
            layer = fit_logo(int(size * ratio))
            white = Image.new("RGBA", layer.size, (255, 255, 255, 0))
            white.putalpha(layer.getchannel("A"))
            canvas.alpha_composite(white, ((size - layer.width) // 2, (size - layer.height) // 2))
            return canvas
        add_glow_and_rings(
            canvas,
            size,
            glow_strength=38,
            ring_ratios=((0.25, 58), (0.31, 34)),
        )
        layer = fit_logo(int(size * ratio))
        canvas.alpha_composite(layer, ((size - layer.width) // 2, (size - layer.height) // 2))
        return canvas
    canvas = Image.new("RGBA", (size, size), BG + (255,))
    add_glow_and_rings(canvas, size)
    layer = fit_logo(int(size * ratio))
    canvas.alpha_composite(layer, ((size - layer.width) // 2, (size - layer.height) // 2))
    return canvas.convert("RGB")


def splash(w, h, ratio=0.22):
    canvas = Image.new("RGBA", (w, h), BG + (255,))
    base = min(w, h)
    add_glow_and_rings(canvas, base)
    layer = fit_logo(int(base * ratio))
    canvas.alpha_composite(layer, ((w - layer.width) // 2, (h - layer.height) // 2))
    return canvas.convert("RGB")


# ── iOS AppIcon + Splash ────────────────────────────────────────────────────
ios_icon = square_icon(1024, ratio=0.62)
ios_icon.save(
    ROOT / "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png",
    "PNG",
    optimize=True,
)
splash_dir = ROOT / "ios/App/App/Assets.xcassets/Splash.imageset"
for name in ("splash-2732x2732.png", "splash-2732x2732-1.png", "splash-2732x2732-2.png"):
    splash(2732, 2732).save(splash_dir / name, "PNG", optimize=True)

# ── Web/PWA 运行期 v2 不透明图标（深色画布 + 光环，避免透明白标在浅底不可见）──
public = ROOT / "public"
square_icon(192, ratio=0.62).save(public / "pwa-192.png", "PNG", optimize=True)
square_icon(512, ratio=0.62).save(public / "pwa-512.png", "PNG", optimize=True)
square_icon(512, ratio=0.46).save(public / "pwa-maskable-512.png", "PNG", optimize=True)
square_icon(180, ratio=0.62).save(public / "apple-touch-icon.png", "PNG", optimize=True)

# ── Android：legacy / round / adaptive foreground / monochrome / splash ─────
legacy = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
adaptive = {"mdpi": 108, "hdpi": 162, "xhdpi": 216, "xxhdpi": 324, "xxxhdpi": 432}
res = ROOT / "android/app/src/main/res"
for density, size in legacy.items():
    d = res / f"mipmap-{density}"
    d.mkdir(parents=True, exist_ok=True)
    square_icon(size, ratio=0.62).save(d / "ic_launcher.png", "PNG", optimize=True)
    square_icon(size, rounded=True, ratio=0.58).save(d / "ic_launcher_round.png", "PNG", optimize=True)
for density, size in adaptive.items():
    d = res / f"mipmap-{density}"
    square_icon(size, background="transparent", ratio=0.50).save(
        d / "ic_launcher_foreground.png", "PNG", optimize=True
    )
    square_icon(size, background="transparent", monochrome=True, ratio=0.50).save(
        d / "ic_launcher_monochrome.png", "PNG", optimize=True
    )

splash_count = 0
for entry in sorted(os.listdir(res)):
    if entry == "drawable" or entry.startswith("drawable-port-") or entry.startswith("drawable-land-"):
        sp = res / entry / "splash.png"
        if sp.is_file():
            with Image.open(sp) as old:
                w, h = old.size
            splash(w, h).save(sp, "PNG", optimize=True)
            splash_count += 1

# v33 monochrome adaptive XML（与 v26 并存，主题图标）
v33 = res / "mipmap-anydpi-v33"
v33.mkdir(parents=True, exist_ok=True)
adaptive_xml = """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
    <monochrome android:drawable="@mipmap/ic_launcher_monochrome"/>
</adaptive-icon>
"""
for name in ("ic_launcher.xml", "ic_launcher_round.xml"):
    (v33 / name).write_text(adaptive_xml, encoding="utf-8")

print(
    "generated brand v2 assets: iOS AppIcon+Splash, PWA 192/512/maskable + apple-touch 180, "
    f"Android 5 densities x4 layers + {splash_count} splashes"
)

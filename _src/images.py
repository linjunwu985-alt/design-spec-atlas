#!/usr/bin/env python3
"""规范精选 · 图片资产：目录缩略图（420w）与精选二十屏截图（1280w 优先）。"""
import os
import sys
from PIL import Image

root, atlas, pick_ids = sys.argv[1], sys.argv[2], [s for s in sys.argv[3].split(",") if s]

src_shots = os.path.join(atlas, "assets/shots")
dst_shots = os.path.join(root, "assets/shots")
dst_picks = os.path.join(root, "assets/picks")
pick_src = os.path.join(root, "_src/pick-shots")
os.makedirs(dst_shots, exist_ok=True)
os.makedirs(dst_picks, exist_ok=True)

# 1) 索引页缩略图：560 张 16:10 小图
made = skipped = 0
for name in sorted(os.listdir(src_shots)):
    if not name.endswith(".webp"):
        continue
    src = os.path.join(src_shots, name)
    dst = os.path.join(dst_shots, name)
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
        skipped += 1
        continue
    im = Image.open(src).convert("RGB")
    im = im.resize((420, 263), Image.LANCZOS)
    im.save(dst, "WEBP", quality=70, method=4)
    made += 1
print(f"[images] thumbs: {made} built, {skipped} up-to-date")

# 2) 精选截图：优先 _src/pick-shots/<id>.jpg（1440×900 实拍，裁成 16:10），否则回退图谱原图
fresh = fallback = 0
for pid in pick_ids:
    dst = os.path.join(dst_picks, f"{pid}.webp")
    cand = os.path.join(pick_src, f"{pid}.jpg")
    if os.path.exists(cand):
        im = Image.open(cand).convert("RGB")
        w, h = im.size
        # 取 16:10：1440×900 已是 16:10，无损缩放为 1280×800
        im = im.resize((1280, 800), Image.LANCZOS)
        im.save(dst, "WEBP", quality=82, method=4)
        fresh += 1
    else:
        cand = os.path.join(src_shots, f"{pid}.webp")
        im = Image.open(cand).convert("RGB")
        im.save(dst, "WEBP", quality=86, method=4)
        fallback += 1
print(f"[images] picks: {fresh} fresh 1280w, {fallback} atlas fallback")

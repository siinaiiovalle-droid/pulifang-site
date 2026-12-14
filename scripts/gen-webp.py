# -*- coding: utf-8 -*-
"""
铺立方站点图片优化流水线：把 AI 生成的原图 JPEG 转成多档 WebP。

原图是 2496x1664 / 2816x1584（4.2~4.5MP）大图，而页面上的实际显示尺寸
只有 300x118（卡片封面）到 1200x400（详情大图），直接上原图等于按 8 倍
分辨率下载。WebP + 分档后，首页首屏图片体积可从 13.6MB 降到约 1MB。

运行：python scripts/gen-webp.py
产物：assets/img/<原文件名>-<宽度>.webp（原 JPEG 保留，作为 <img> 回退）
"""
import io
import os
import sys

try:
    from PIL import Image
except ImportError:
    print('需要 Pillow：pip install pillow', file=sys.stderr)
    sys.exit(1)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, 'assets', 'img')

QUALITY = 80

# 分档规则：源文件名前缀 -> 各档宽度（按用途命名）
#   biz-*   业态场景图：卡片封面用小档、详情页大图用大档
#   hero-*  首页主视觉：通栏
#   bg-*    子页面分栏 hero 背景
WIDTHS = {
    'biz-': [400, 640, 900, 1400],
    'hero-': [960, 1920],
    'bg-': [800, 1600],
}


def out_path(src, width):
    base = os.path.splitext(os.path.basename(src))[0]
    return os.path.join(IMG_DIR, '%s-%d.webp' % (base, width))


def convert(src, width):
    with Image.open(src) as im:
        im = im.convert('RGB')
        ow, oh = im.size
        if ow <= width:  # 原图已小于目标宽度，不放大
            return None
        nh = int(round(oh * width / ow))
        im = im.resize((width, nh), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, 'WEBP', quality=QUALITY, method=5)
        return buf.getvalue()


def main():
    if not os.path.isdir(IMG_DIR):
        print('找不到图片目录：%s' % IMG_DIR, file=sys.stderr)
        sys.exit(1)

    files = sorted(f for f in os.listdir(IMG_DIR) if f.lower().endswith('.jpg'))
    made = skipped = 0
    src_total = 0
    out_total = 0

    for name in files:
        src = os.path.join(IMG_DIR, name)
        prefix = name.split('-')[0] + '-'
        widths = WIDTHS.get(prefix)
        if not widths:
            continue
        src_mtime = os.path.getmtime(src)
        src_size = os.path.getsize(src)
        src_total += src_size

        for w in widths:
            dst = out_path(src, w)
            if os.path.exists(dst) and os.path.getmtime(dst) >= src_mtime:
                skipped += 1
                out_total += os.path.getsize(dst)
                continue
            data = convert(src, w)
            if data is None:
                continue
            with open(dst, 'wb') as f:
                f.write(data)
            made += 1
            out_total += len(data)
            print('  %s-%d.webp  %6.0f KB  (原 %6.0f KB)' % (
                os.path.splitext(name)[0], w, len(data) / 1024, src_size / 1024))

    print('生成 %d 个，跳过 %d 个（已是最新）' % (made, skipped))
    print('源图合计 %.1f MB -> WebP 合计 %.1f MB' % (
        src_total / 1024 / 1024, out_total / 1024 / 1024))


if __name__ == '__main__':
    main()

#!/bin/sh
# 使っている文字だけに絞ったフォントを作る。文字を増やしたら実行し直す
# 使い方: sh tests/make-font.sh <fonttoolsの入ったpython> <ShipporiMincho-Bold.ttf> <DotGothic16-Regular.ttf>
cd "$(dirname "$0")/.." || exit 1
"$1" - "$2" "$3" <<'P'
import glob, sys, subprocess
js = ''.join(open(f, encoding='utf-8').read() for f in glob.glob('*.js') + ['index.html'])
base = ''.join(chr(c) for c in list(range(0x20, 0x7f)) + list(range(0x3041, 0x3097)) + list(range(0x30a1, 0x30fd))) + '、。，．・：；？！「」『』（）ー―〜…‥々　＋−×＝→／％●○'
dot = ''.join(sorted(set(js + base) - {'\n', '\t'}))
big = ''.join(sorted(set(c for c in js if '\u4e00' <= c <= '\u9fff' or '\u3041' <= c <= '\u30fc') | set('々？Z')))
for src, out, text in ((sys.argv[1], 'mincho.woff2', big), (sys.argv[2], 'dot.woff2', dot)):
    subprocess.run([sys.executable, '-m', 'fontTools.subset', src, '--text=' + text, '--flavor=woff2', '--layout-features=', '--output-file=' + out], check=True)
    print(out, len(text))
P

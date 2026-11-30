#!/usr/bin/env python3
"""把 src/ 底下的原始碼合併成單一 index.html（GitHub Pages 直接用這個檔）。

用法：
  python build.py           產生 index.html
  python build.py --check   只檢查 index.html 是不是最新的（不寫檔）

合併順序：src/index.html 是外殼；src/css/app.css 放進 <style>；
src/js/*.js 依檔名排序（01-、02-…）串起來放進同一個 <script>，
所以各檔共用同一個作用域，不需要 import／export。
"""
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / 'src'


def read(p):
    return p.read_text(encoding='utf-8').replace('\r\n', '\n')


def build():
    shell = read(SRC / 'index.html')
    css = read(SRC / 'css' / 'app.css')
    files = sorted((SRC / 'js').glob('*.js'))
    js = '\n{\n' + ''.join(f'/* ===== src/js/{f.name} ===== */\n' + read(f) for f in files) + '}\n'
    if shell.count('/*@@CSS@@*/') != 1 or shell.count('/*@@JS@@*/') != 1:
        sys.exit('src/index.html 裡的 /*@@CSS@@*/ 或 /*@@JS@@*/ 標記不見了')
    return shell.replace('/*@@CSS@@*/', css).replace('/*@@JS@@*/', js), len(files)


def main():
    out, n = build()
    dst = ROOT / 'index.html'
    if '--check' in sys.argv:
        ok = dst.exists() and read(dst) == out
        print('index.html 是最新的' if ok else 'index.html 不是最新的，請執行 python build.py')
        sys.exit(0 if ok else 1)
    dst.write_text(out, encoding='utf-8', newline='\n')
    print(f'已產生 index.html（{len(out.encode("utf-8")) // 1024} KB，{n} 個 JS 檔）')


if __name__ == '__main__':
    main()

#!/usr/bin/env node
// 和 build.py 一樣：把 src/ 合併成單一 index.html。用法：node build.js（檢查：node build.js --check）
const fs = require('fs');
const path = require('path');
const ROOT = __dirname, SRC = path.join(ROOT, 'src');
const read = p => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const shell = read(path.join(SRC, 'index.html'));
const css = read(path.join(SRC, 'css', 'app.css'));
const files = fs.readdirSync(path.join(SRC, 'js')).filter(f => f.endsWith('.js')).sort();
const js = '\n{\n' + files.map(f => `/* ===== src/js/${f} ===== */\n` + read(path.join(SRC, 'js', f))).join('') + '}\n';
if (shell.split('/*@@CSS@@*/').length !== 2 || shell.split('/*@@JS@@*/').length !== 2) {
  console.error('src/index.html 裡的 /*@@CSS@@*/ 或 /*@@JS@@*/ 標記不見了');
  process.exit(1);
}
// 用 split/join 取代，避免 String.replace 把程式碼裡的 $& 之類當成特殊字元
const out = shell.split('/*@@CSS@@*/').join(css).split('/*@@JS@@*/').join(js);
const dst = path.join(ROOT, 'index.html');
if (process.argv.includes('--check')) {
  const ok = fs.existsSync(dst) && read(dst) === out;
  console.log(ok ? 'index.html 是最新的' : 'index.html 不是最新的，請執行 node build.js');
  process.exit(ok ? 0 : 1);
}
fs.writeFileSync(dst, out, 'utf8');
console.log(`已產生 index.html（${Math.floor(Buffer.byteLength(out) / 1024)} KB，${files.length} 個 JS 檔）`);

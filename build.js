import { minify } from 'terser';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const LIMITE = 8000;
const base = process.env.BASE_URL || 'https://jhowjeff.github.io/scriptubi3/dist';

const src = await readFile('src/bookmarklet.js', 'utf8');
const { code } = await minify(src, { compress: true, mangle: true, format: { ascii_only: true } });
await mkdir('dist', { recursive: true });
await writeFile('dist/bookmarklet.js', code);

const inline = 'javascript:' + encodeURIComponent(code);
let url = inline, modo = 'inline';

if (inline.length > LIMITE) {
  const ldr = (await readFile('src/loader.js', 'utf8')).replace('__BASE__', base);
  const { code: lc } = await minify(ldr, { compress: true, mangle: true, format: { ascii_only: true } });
  url = 'javascript:' + encodeURIComponent(lc);
  modo = 'loader';
  console.warn(`[!] inline ${inline.length} chars > ${LIMITE} — usando loader.`);
}

await writeFile('dist/install.html', `<!doctype html><meta charset="utf-8"><title>JAPA</title>
<body style="font:16px system-ui;padding:40px;background:#0f0f0f;color:#eee">
<h2 style="color:#00E5FF">JAPA</h2><p>Copie a URL abaixo e salve como favorito:</p>
<textarea rows="10" style="width:100%;font:12px monospace;background:#1a1a1a;color:#0f0;border:1px solid #333">${url}</textarea>
<p style="color:#888;font-size:13px">Modo: <b>${modo}</b> · ${url.length} chars · toque para copiar</p>
<p style="font-size:14px;color:#aaa">Clique no favorito <b>antes</b> de liberar a câmera.</p>`);

console.log(`OK · ${modo} · ${url.length} chars`);

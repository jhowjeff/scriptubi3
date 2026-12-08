(() => {
  'use strict';
  if (window._JAPA_SISTEMA) return;
  window._JAPA_SISTEMA = true;

  const cv = document.createElement('canvas');
  cv.width = 720; cv.height = 1280;
  const cx = cv.getContext('2d', { alpha: false, desynchronized: true });

  const v = document.createElement('video');
  v.muted = true; v.loop = true; v.playsInline = true;
  v.setAttribute('webkit-playsinline', 'true');

  let media = null, isV = false;
  const st = { z: 1.1, x: 0, y: 0, t: 0, live: true, pulseSpeed: 0.02, aiEnhance: true };

  function instalarHook() {
    const md = navigator.mediaDevices;
    if (!md || md._japaHook) return;
    md._japaHook = true;
    const gUM = md.getUserMedia.bind(md);
    md.getUserMedia = async (c) => {
      if (!c || !c.video) return gUM(c);
      try { iniciar(); } catch (e) { console.error('[JAPA]', e); }
      const stream = cv.captureStream(30);
      const tr = stream.getVideoTracks()[0];
      const gs = tr.getSettings.bind(tr);
      tr.getSettings = () => Object.assign({}, gs(), {
        width: cv.width, height: cv.height, frameRate: 30, facingMode: 'user'
      });
      Object.defineProperty(tr, 'label', { get: () => 'Camera Frontal Nativa' });
      return stream;
    };
  }

  instalarHook();
  setInterval(() => { if (navigator.mediaDevices && !navigator.mediaDevices._japaHook) instalarHook(); }, 1000);

  const mk = (tag, txt) => { const e = document.createElement(tag); if (txt) e.textContent = txt; return e; };

  function iniciar() {
    if (document.getElementById('japa-btn')) return;
    const btn = mk('div', 'JAPA');
    btn.id = 'japa-btn';
    btn.style.cssText = 'position:fixed!important;top:20px!important;right:20px!important;z-index:2147483647;background:#00E5FF;color:#000;padding:12px 16px;border-radius:24px;font:bold 11px sans-serif;box-shadow:0 4px 12px rgba(0,229,255,.4);cursor:move;user-select:none;touch-action:none;';

    const ui = mk('div');
    ui.id = 'japa-ui';
    ui.style.cssText = 'position:fixed!important;top:75px!important;right:20px!important;width:140px!important;z-index:2147483647;background:rgba(15,15,15,.96);padding:10px;border-radius:16px;border:1px solid #00E5FF;font:11px sans-serif;box-shadow:0 8px 32px rgba(0,0,0,.5);display:none;user-select:none;touch-action:none;box-sizing:border-box;cursor:move;';

    const style = mk('style');
    style.textContent = `
      #japa-ui .g{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;width:100%;height:90px}
      #japa-ui .b{background:#222;color:#00E5FF;border:1px solid #333;font-weight:bold;border-radius:6px;font-size:11px;cursor:pointer}
      #japa-ui .b:active{background:#00E5FF;color:#000}
      #japa-ui .sub{display:flex;flex-direction:column;align-items:center;gap:2px;width:50%;background:#1a1a1a;padding:4px;border-radius:6px}
      #japa-ui .lbl{color:#666;font-size:7px;font-weight:bold}
      #japa-ui .row{display:flex;flex-direction:column;gap:10px;align-items:center;width:100%}
      #japa-ui .full{width:100%;height:28px;border:none;border-radius:6px;font-weight:bold;font-size:9px;cursor:pointer}
    `;
    document.head.appendChild(style);

    const row = mk('div'); row.className = 'row';

    const lab = mk('label', 'INJECT MEDIA');
    lab.style.cssText = 'display:flex;width:100%;height:32px;background:#00E5FF;color:#000;border-radius:6px;font-size:9px;font-weight:bold;cursor:pointer;align-items:center;justify-content:center;box-sizing:border-box';
    const inp = mk('input');
    inp.type = 'file'; inp.accept = 'image/*,video/*'; inp.style.display = 'none';
    lab.appendChild(inp);

    const grid = mk('div'); grid.className = 'g';
    const dir = (t, c) => { const b = mk('button', t); b.className = 'b'; b.dataset.cmd = c; return b; };
    const lv = mk('button', 'LIVE');
    lv.style.cssText = 'background:#0c5;color:#fff;border:none;border-radius:6px;font-weight:bold;font-size:9px;cursor:pointer';
    lv.dataset.cmd = 'live';
    grid.append(mk('div'), dir('▲','up'), mk('div'), dir('◀','left'), lv, dir('▶','right'), mk('div'), dir('▼','down'), mk('div'));

    const ai = mk('button', 'NATURAL');
    ai.id = 'japa-ai';
    ai.className = 'full';
    ai.style.cssText = 'background:#00E5FF;color:#000;box-shadow:0 0 10px #00E5FF';
    ai.dataset.cmd = 'ai';

    const rehook = mk('button', 'RE-APLICAR CÂMERA');
    rehook.id = 'japa-rehook';
    rehook.className = 'full';
    rehook.style.cssText = 'background:#111;color:#00E5FF;border:1px solid #00E5FF';
    rehook.addEventListener('click', async () => {
      instalarHook();
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: true });
        s.getTracks().forEach(t => t.stop());
        rehook.textContent = 'CÂMERA ARMADA ✓';
      } catch { rehook.textContent = 'CÂMERA ARMADA (aguardando)'; }
      setTimeout(() => { rehook.textContent = 'RE-APLICAR CÂMERA'; }, 3000);
    });

    const subs = mk('div');
    subs.style.cssText = 'display:flex;width:100%;gap:6px';
    const subBtn = (lblTxt, c1, c2) => {
      const w = mk('div'); w.className = 'sub';
      const h = mk('div'); h.style.cssText = 'display:flex;gap:2px;width:100%';
      const b1 = mk('button', '+'); b1.className = 'b'; b1.style.cssText = 'height:20px;width:100%'; b1.dataset.cmd = c1;
      const b2 = mk('button', '-'); b2.className = 'b'; b2.style.cssText = 'height:20px;width:100%'; b2.dataset.cmd = c2;
      h.append(b1, b2); w.append(mk('span', lblTxt), h); w.firstChild.className = 'lbl';
      return w;
    };
    subs.append(subBtn('ZOOM','z+','z-'), subBtn('TREMOR','p+','p-'));

    row.append(lab, grid, ai, rehook, subs);
    ui.append(row);
    document.body.append(btn, ui);

    let dragging = false;
    btn.addEventListener('click', () => { if (!dragging) ui.style.display = ui.style.display === 'none' ? 'block' : 'none'; });

    ui.querySelectorAll('[data-cmd]').forEach(b => {
      b.addEventListener('click', (e) => { e.stopPropagation(); comando(b.dataset.cmd); });
    });

    inp.addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      const url = URL.createObjectURL(f);
      if (f.type.startsWith('video/')) {
        isV = true; v.src = url; media = v;
        v.play().catch(() => {
          const t = () => { v.play(); document.removeEventListener('touchstart', t); };
          document.addEventListener('touchstart', t);
        });
      } else {
        isV = false; const i = new Image();
        i.onload = () => { media = i; };
        i.src = url;
      }
    });

    arrastavel(btn, true); arrastavel(ui, false);
    loop();
  }

  function arrastavel(el, isBtn) {
    let on = false, ix, iy;
    const ds = (e) => {
      if (isBtn && e.target !== el) return;
      if (!isBtn && ['BUTTON','INPUT','LABEL'].includes(e.target.tagName)) return;
      const p = e.touches ? e.touches[0] : e;
      ix = p.clientX - el.offsetLeft; iy = p.clientY - el.offsetTop;
      on = true; if (isBtn) dragging = false;
    };
    const dm = (e) => {
      if (!on) return; e.preventDefault(); if (isBtn) dragging = true;
      const p = e.touches ? e.touches[0] : e;
      el.style.left = (p.clientX - ix) + 'px';
      el.style.top = (p.clientY - iy) + 'px';
      el.style.right = 'auto';
    };
    const de = () => { if (on) { on = false; if (isBtn) setTimeout(() => dragging = false, 40); } };
    el.addEventListener('mousedown', ds);
    document.addEventListener('mousemove', dm, { passive: false });
    document.addEventListener('mouseup', de);
    el.addEventListener('touchstart', ds, { passive: false });
    document.addEventListener('touchmove', dm, { passive: false });
    document.addEventListener('touchend', de);
  }

  function comando(c) {
    if (c === 'z+') st.z += 0.05;
    if (c === 'z-') st.z = Math.max(0.2, st.z - 0.05);
    if (c === 'up') st.y -= 15;
    if (c === 'down') st.y += 15;
    if (c === 'left') st.x += 15;
    if (c === 'right') st.x -= 15;
    if (c === 'p+') st.pulseSpeed = Math.min(st.pulseSpeed + 0.005, 0.1);
    if (c === 'p-') st.pulseSpeed = Math.max(st.pulseSpeed - 0.005, 0);
    if (c === 'live') { st.live = !st.live; document.getElementById('japa-ui').querySelector('[data-cmd=live]').style.background = st.live ? '#0c5' : '#d22'; }
    if (c === 'ai') {
      st.aiEnhance = !st.aiEnhance;
      const b = document.getElementById('japa-ai');
      b.style.background = st.aiEnhance ? '#00E5FF' : '#111';
      b.style.color = st.aiEnhance ? '#000' : '#00E5FF';
      b.style.boxShadow = st.aiEnhance ? '0 0 10px #00E5FF' : 'none';
    }
  }

  let rodando = false;
  function loop() {
    if (rodando) return; rodando = true;
    const frame = () => {
      cx.fillStyle = '#0c0a0f';
      cx.fillRect(0, 0, cv.width, cv.height);
      if (media) {
        if (st.live) st.t += st.pulseSpeed;
        const mw = isV ? v.videoWidth : media.width;
        const mh = isV ? v.videoHeight : media.height;
        if (mw > 0) {
          const s = Math.max(cv.width / mw, cv.height / mh) * st.z;
          const tx = st.live ? Math.sin(st.t * 1.7) * 2.5 + Math.cos(st.t * 3.1) * 1.2 : 0;
          const ty = st.live ? Math.cos(st.t * 1.2) * 3.0 + Math.sin(st.t * 2.5) * 1.5 : 0;
          cx.save();
          cx.translate(cv.width, 0); cx.scale(-1, 1);
          cx.filter = st.aiEnhance ? 'contrast(1.08) saturate(1.04) brightness(1.01)' : 'none';
          cx.drawImage(media, (cv.width - mw * s) / 2 + st.x + tx, (cv.height - mh * s) / 2 + st.y + ty, mw * s, mh * s);
          cx.restore();
          if (st.live && st.aiEnhance) {
            cx.fillStyle = `rgba(255,255,255,${Math.random() * 0.015})`;
            cx.fillRect(0, 0, cv.width, cv.height);
          }
        }
      }
      requestAnimationFrame(frame);
    };
    frame();
  }
})();

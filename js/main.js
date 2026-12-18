/* ============================================================
   HIMAVANTH MADINENI · AI RESEARCH PORTFOLIO
   Boot loader, neural-net hero, live HUD, terminal replay,
   animated service icons, 3D latent space, agent lab.
   Plain script (no modules) so it also runs from file://.
   ============================================================ */
(() => {
  'use strict';

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TOUCH  = matchMedia('(hover: none)').matches;
  const HAS_GSAP = !!(window.gsap && window.ScrollTrigger);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const rand = (a, b) => a + Math.random() * (b - a);
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);

  if (HAS_GSAP && !REDUCE) document.documentElement.classList.add('js-anim');

  /* Size a canvas to its box at device pixel ratio; returns ctx + CSS size. */
  function fit(cv) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = cv.getBoundingClientRect();
    const w = Math.max(1, r.width), h = Math.max(1, r.height);
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  /* Run draw(dt, now) every frame, but only while el is on screen. */
  function loopWhenVisible(el, draw) {
    let on = false, raf = 0, last = 0;
    const tick = now => {
      const dt = Math.min(48, now - last); last = now;
      draw(dt, now);
      if (on) raf = requestAnimationFrame(tick);
    };
    new IntersectionObserver(([e]) => {
      const was = on; on = e.isIntersecting;
      if (on && !was) { last = performance.now(); raf = requestAnimationFrame(tick); }
      if (!on) cancelAnimationFrame(raf);
    }, { rootMargin: '120px' }).observe(el);
  }

  function onResize(fn) {
    let t = 0, w = innerWidth;
    addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(() => { if (TOUCH && innerWidth === w) return; w = innerWidth; fn(); }, 160);
    });
  }

  /* ═════════════ 1 · TICKER ═════════════ */
  function ticker() {
    const items = [
      ['SegMoTE', 'dice', '0.918', 1], ['SegMoTE', 'iou', '0.849', 1],
      ['MineVision', 'models', '6 × YOLO'], ['Pi 4', 'full scan', '~19 s'],
      ['MRI', 'slices', '3,064'], ['split', 'patients', '186 / 47'],
      ['TTA', 'uncertainty', 'on', 1], ['fire-bot', 'YOLOv5', 'armed'],
      ['ESP32-CAM', 'OTP', 'verified', 1], ['OCI', 'Generative AI Pro', 'certified', 1],
      ['OCI', 'AI Foundations', 'certified', 1], ['VIT-AP', 'CGPA', '7.92']
    ];
    const html = items.map(([a, b, c, ok]) =>
      `<span class="tk"><span class="tk-d"></span><b>${a}</b>${b} <span class="${ok ? 'tk-ok' : 'tk-v'}">${c}</span></span>`).join('');
    $('#tape').innerHTML = html + html;
    const mq = $('#mq1');
    mq.innerHTML = mq.innerHTML + mq.innerHTML;
  }

  /* ═════════════ 2 · LOADER + GLYPH SCRAMBLE ═════════════ */
  const GLYPHS = '01<>/\\{}[]#*+=~^ABCDEFGHIJKLMNOPQRSTUVWXYZ▓▒░';
  function scramble(el, text, { dur = 1300, delay = 0 } = {}) {
    const chars = [...text];
    const reveal = chars.map((c, i) => c === ' ' ? 0 : dur * .3 + (i / chars.length) * dur * .7 + Math.random() * 150);
    const t0 = performance.now() + delay;
    return new Promise(resolve => {
      (function step(now) {
        const t = now - t0;
        if (t < 0) { requestAnimationFrame(step); return; }
        let done = true, out = '';
        chars.forEach((c, i) => {
          if (c === ' ') { out += ' '; return; }
          if (t >= reveal[i]) { out += c; return; }
          done = false;
          out += `<span class="sc">${GLYPHS[(Math.random() * GLYPHS.length) | 0]}</span>`;
        });
        el.innerHTML = out;
        if (done) { resolve(); return; }
        requestAnimationFrame(step);
      })(performance.now());
    });
  }

  function runLoader(done) {
    const L = $('#loader'), bar = $('#ldBar'), pct = $('#ldPct'), log = $('#ldLog'), name = $('#ldName');
    let finished = false;
    const finish = () => {
      if (finished) return; finished = true;
      L.classList.add('out');
      document.body.classList.remove('is-loading');
      done();
      setTimeout(() => L.classList.add('gone'), 1300);
    };
    if (REDUCE) { finish(); return; }
    setTimeout(finish, 7000);                       // never trap the page behind the loader
    const lines = [
      'loading weights · sam_vit_b…',
      'spawning 6 yolo workers…',
      'routing tokens to experts…',
      'calibrating uncertainty maps…',
      'agent online'
    ];
    scramble(name, 'HIMAVANTH MADINENI', { dur: 1500, delay: 200 });
    let p = 0, i = 0;
    log.textContent = lines[0];
    const step = () => {
      p = Math.min(100, p + 6 + Math.random() * 13);
      bar.style.right = (100 - p) + '%';
      pct.textContent = String(Math.floor(p)).padStart(2, '0');
      const want = Math.min(lines.length - 1, Math.floor(p / 100 * lines.length));
      if (want !== i) { i = want; log.textContent = lines[i]; }
      if (p < 100) { setTimeout(step, 110 + Math.random() * 110); return; }
      setTimeout(finish, 480);
    };
    setTimeout(step, 380);
  }

  /* ═════════════ 3 · CURSOR ═════════════ */
  function cursor() {
    if (TOUCH) return;
    const c = $('#cursor');
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y;
    addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; c.classList.add('on'); });
    document.addEventListener('mouseleave', () => c.classList.remove('on'));
    const hot = 'a,button,[data-hot],.chip,.sv,#viz,.room-stage';
    addEventListener('mouseover', e => c.classList.toggle('hot', !!e.target.closest(hot)));
    (function loop() {
      x += (tx - x) * .2; y += (ty - y) * .2;
      c.style.transform = `translate(${x}px, ${y}px)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ═════════════ 4 · SMOOTH SCROLL + NAV ═════════════ */
  let lenis = null;
  function smoothScroll() {
    if (!REDUCE && window.Lenis) {
      lenis = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: .95 });
      window.__lenis = lenis;          // handle for deep links and testing
      if (HAS_GSAP) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(t => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
      }
    }
    const drawer = $('#drawer'), burger = $('#burger');
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const el = id.length > 1 && $(id);
      if (!el) return;
      e.preventDefault();
      drawer.classList.remove('open'); burger.classList.remove('x'); burger.setAttribute('aria-expanded', 'false');
      const y = el.getBoundingClientRect().top + scrollY - (id === '#hero' ? 0 : 70);
      lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: REDUCE ? 'auto' : 'smooth' });
    }));
    burger.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      burger.classList.toggle('x', open);
      burger.setAttribute('aria-expanded', String(open));
    });

    const nav = $('#nav');
    const stick = () => nav.classList.toggle('stuck', scrollY > 40);
    addEventListener('scroll', stick, { passive: true }); stick();

    const links = $$('.nav-links a');
    const spy = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => spy.observe(s));
  }

  /* ═════════════ 5 · HERO: LIVE NEURAL NETWORK ═════════════ */
  let pushSignals = () => {};
  function heroNet() {
    const cv = $('#viz');
    let ctx, W, H, nodes = [], edges = [], pulses = [], dust = [];
    let mouse = { x: -9999, y: -9999 }, spawnT = 0, sig = 0;
    const OUT_LABELS = ['miner', 'helmet', 'tumour', 'fire', 'parcel'];

    function build() {
      ({ ctx, w: W, h: H } = fit(cv));
      nodes = []; edges = []; pulses = [];
      const wide = W > 980, hudBelow = W <= 1180;
      const layers = wide ? [5, 8, 10, 8, 5] : [4, 6, 7, 6, 4];
      const x0 = wide ? W * .5 : W * .06, x1 = wide ? W * .88 : W * .9;
      const yTop = 120, yBot = (wide && !hudBelow) ? H - 250 : H * .9;
      layers.forEach((n, l) => {
        const x = x0 + (x1 - x0) * (l / (layers.length - 1));
        for (let i = 0; i < n; i++) {
          const y = yTop + (yBot - yTop) * ((i + .5) / n) + rand(-8, 8);
          nodes.push({ x, y, bx: x, by: y, l, glow: 0, out: [], ph: rand(0, 6.28),
            label: wide && l === layers.length - 1 ? OUT_LABELS[i % OUT_LABELS.length] : null });
        }
      });
      for (let l = 0; l < layers.length - 1; l++) {
        const A = nodes.filter(n => n.l === l), B = nodes.filter(n => n.l === l + 1);
        A.forEach(a => shuffle(B).slice(0, 2 + (Math.random() * 2 | 0)).forEach(b => {
          a.out.push(edges.length); edges.push({ a, b, heat: 0 });
        }));
        B.forEach(b => {
          if (edges.some(e => e.b === b)) return;
          const a = A[Math.random() * A.length | 0];
          a.out.push(edges.length); edges.push({ a, b, heat: 0 });
        });
      }
      dust = Array.from({ length: wide ? 110 : 50 }, () => ({
        x: rand(0, W), y: rand(0, H), vx: rand(-.12, .12), vy: rand(-.12, .12), r: rand(.3, 1.4), a: rand(.15, .5)
      }));
    }

    function fire(node) {
      node.glow = 1;
      if (!node.out.length) { sig++; return; }
      shuffle(node.out).slice(0, Math.random() < .45 ? 2 : 1)
        .forEach(ei => pulses.length < 320 && pulses.push({ e: edges[ei], t: 0, v: rand(.0011, .0021) }));
    }
    const fireBatch = () => nodes.filter(n => n.l === 0).forEach(fire);

    const lerp = (e, t) => [e.a.x + (e.b.x - e.a.x) * t, e.a.y + (e.b.y - e.a.y) * t];

    function frame(dt, now) {
      spawnT += dt;
      if (spawnT > 230) {
        spawnT = 0;
        const ins = nodes.filter(n => n.l === 0);
        fire(ins[Math.random() * ins.length | 0]);
      }
      ctx.clearRect(0, 0, W, H);

      /* ambient dust */
      dust.forEach(d => {
        d.x += d.vx * dt * .06; d.y += d.vy * dt * .06;
        if (d.x < 0) d.x = W; if (d.x > W) d.x = 0; if (d.y < 0) d.y = H; if (d.y > H) d.y = 0;
        ctx.fillStyle = `rgba(167,139,250,${d.a})`;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill();
      });

      /* node drift + cursor field */
      const decay = Math.pow(.935, dt / 16);
      nodes.forEach(n => {
        let x = n.bx + Math.sin(now * .0006 + n.ph) * 4, y = n.by + Math.cos(now * .0005 + n.ph) * 5;
        const dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 160) {
          const f = (160 - d) / 160;
          x += dx / (d || 1) * f * 22; y += dy / (d || 1) * f * 22;
          n.glow = Math.max(n.glow, f * .7);
        }
        n.x = x; n.y = y; n.glow *= decay;
      });

      /* edges: one cheap base path, then the hot ones */
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(139,92,246,.15)';
      ctx.beginPath();
      edges.forEach(e => { ctx.moveTo(e.a.x, e.a.y); ctx.lineTo(e.b.x, e.b.y); });
      ctx.stroke();
      edges.forEach(e => {
        if (e.heat < .03) return;
        ctx.strokeStyle = `rgba(34,211,238,${e.heat * .45})`;
        ctx.beginPath(); ctx.moveTo(e.a.x, e.a.y); ctx.lineTo(e.b.x, e.b.y); ctx.stroke();
        e.heat *= decay;
      });

      /* pulses travelling along edges */
      for (let k = pulses.length - 1; k >= 0; k--) {
        const p = pulses[k];
        p.t += p.v * dt;
        if (p.t >= 1) {
          p.e.heat = 1;
          if (Math.random() < .9) fire(p.e.b); else p.e.b.glow = 1;
          pulses.splice(k, 1); continue;
        }
        const [hx, hy] = lerp(p.e, p.t), [tx, ty] = lerp(p.e, Math.max(0, p.t - .2));
        const g = ctx.createLinearGradient(tx, ty, hx, hy);
        g.addColorStop(0, 'rgba(34,211,238,0)'); g.addColorStop(1, 'rgba(34,211,238,.9)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = '#e0fbff';
        ctx.beginPath(); ctx.arc(hx, hy, 1.8, 0, 6.283); ctx.fill();
      }

      /* nodes */
      nodes.forEach(n => {
        if (n.glow > .05) {
          const r = 8 + n.glow * 16;
          const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r);
          g.addColorStop(0, `rgba(167,139,250,${n.glow * .55})`); g.addColorStop(1, 'rgba(167,139,250,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, 6.283); ctx.fill();
        }
        ctx.fillStyle = n.l === 0 ? '#67e8f9' : n.label ? '#f0abfc' : `rgba(226,222,255,${.55 + n.glow * .45})`;
        ctx.beginPath(); ctx.arc(n.x, n.y, 2.3 + n.glow * 2.2, 0, 6.283); ctx.fill();
        if (n.label) {
          ctx.font = '500 11px "JetBrains Mono", monospace';
          ctx.fillStyle = `rgba(238,237,251,${.28 + n.glow * .72})`;
          ctx.fillText(n.label, n.x + 14, n.y + 4);
          ctx.fillStyle = `rgba(244,114,182,${.15 + n.glow * .7})`;
          ctx.fillRect(n.x + 14, n.y + 9, 4 + n.glow * 40, 2);
        }
      });
    }

    build();
    onResize(build);
    cv.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    cv.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    $('#hero').addEventListener('click', e => { if (!e.target.closest('a,button')) fireBatch(); });

    if (REDUCE) { for (let i = 0; i < 4; i++) fireBatch(); frame(16, 0); return; }
    loopWhenVisible($('#hero'), frame);

    /* signals/sec feed for the HUD sparkline */
    setInterval(() => { pushSignals(sig); sig = 0; }, 1000);
  }

  /* ═════════════ 6 · HUD ═════════════ */
  function hud() {
    /* agent loop */
    const steps = $$('#hudLoop li'), stepLbl = $('#hudStep'), tool = $('#hudTool');
    const tools = ['planner → next: scan frame', 'memory → load hazard classes', 'tool → yolo.detect(frame)',
                   'observe → 3 boxes, 1 helmet missing', 'reflect → flag + write report'];
    let s = 0;
    const tick = () => {
      steps.forEach((li, i) => { li.classList.toggle('on', i === s); li.classList.toggle('done', i < s); });
      stepLbl.textContent = `step ${s + 1}/5`;
      tool.textContent = tools[s];
      s = (s + 1) % steps.length;
    };
    tick(); if (!REDUCE) setInterval(tick, 1150);

    /* attention heatmap */
    const A = $('#hudAttn'), cols = 12, rows = 6;
    A.innerHTML = '<i></i>'.repeat(cols * rows);
    const cells = $$('i', A);
    let shift = 0;
    const paint = () => {
      shift += .35;
      cells.forEach((c, k) => {
        const r = k / cols | 0, col = k % cols;
        const d = col - r * 1.6 - (shift % 14) + 2;
        const v = Math.min(1, Math.exp(-(d * d) / 5) + Math.random() * .18 + (r === (shift | 0) % rows ? .25 : 0));
        c.style.opacity = (.07 + v * .9).toFixed(2);
        c.style.background = v > .7 ? '#22d3ee' : '#8b5cf6';
      });
    };
    paint(); if (!REDUCE) setInterval(paint, 160);

    /* forward-pass sparkline, fed by the hero network */
    const svg = $('#hudSpark'), lbl = $('#hudSig');
    let pts = Array(30).fill(4);
    const draw = () => {
      const mx = Math.max(10, ...pts);
      const d = pts.map((v, i) => `${(i / (pts.length - 1)) * 200},${38 - (v / mx) * 32}`).join(' ');
      svg.innerHTML =
        `<defs><linearGradient id="sg" x1="0" x2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>` +
        `<polyline points="0,40 ${d} 200,40" fill="rgba(34,211,238,.1)" stroke="none"/>` +
        `<polyline points="${d}" fill="none" stroke="url(#sg)" stroke-width="1.6"/>`;
    };
    draw();
    pushSignals = v => { pts.shift(); pts.push(v); lbl.textContent = v; draw(); };

    /* depth parallax on pointer */
    if (!REDUCE && !TOUCH) {
      const cards = $$('.hud-card');
      addEventListener('mousemove', e => {
        if (innerWidth <= 1180) return;
        const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
        cards.forEach(c => {
          const d = +c.dataset.depth;
          c.style.transform = `translate3d(${-nx * d}px, ${-ny * d * .6}px, 0)`;
        });
      });
    }
  }

  /* ═════════════ 7 · TERMINAL REPLAY ═════════════ */
  function terminal() {
    const box = $('#termBody');
    const L = [
      [['c', '# SegMoTE · brain tumour segmentation']],
      [['o', '>>> '], ['k', 'from'], ['o', ' segmote '], ['k', 'import'], ['o', ' SegMoTE, split_by_patient']],
      [['o', '>>> '], ['o', 'train, val = '], ['f', 'split_by_patient'], ['o', '(mri, train='], ['n', '186'], ['o', ', val='], ['n', '47'], ['o', ')']],
      [['out', '3,064 slices · no patient appears in both sets']],
      [['o', '>>> '], ['o', 'model = '], ['f', 'SegMoTE'], ['o', '(backbone='], ['s', '"sam_vit_b"'], ['o', ', experts='], ['s', '"token"'], ['o', ')']],
      [['o', '>>> '], ['o', 'model.'], ['f', 'fit'], ['o', '(train, epochs='], ['n', '30'], ['o', ', checkpoint='], ['k', 'True'], ['o', ', resume='], ['k', 'True'], ['o', ')']],
      [['out', 'epoch 30/30 · best checkpoint saved']],
      [['o', '>>> '], ['o', 'model.'], ['f', 'evaluate'], ['o', '(val, prompt='], ['s', '"box"'], ['o', ')']],
      [['out', 'dice 0.918 · iou 0.849']],
      [['o', '>>> '], ['o', 'model.'], ['f', 'predict'], ['o', '(scan, tta='], ['k', 'True'], ['o', ')']],
      [['out', 'mask ✓   confidence ✓   uncertainty map ✓']],
      [['o', '>>> '], ['f', 'export'], ['o', '(metrics='], ['s', '"csv"'], ['o', ', audit='], ['s', '"json"'], ['o', ')']],
      [['c', '# a score is only worth what the split says']]
    ];
    const caret = '<span class="caret"></span>';
    const wrap = (cls, txt) => `<span class="${cls === 'out' ? 'term-out' : cls}">${txt}</span>`;
    let cur = '', li = 0, ti = 0;

    if (REDUCE) { box.innerHTML = L.map(l => l.map(([c, t]) => wrap(c, t)).join('')).join('\n'); return; }

    function type() {
      if (li >= L.length) {
        box.innerHTML = cur + caret;
        setTimeout(() => { cur = ''; li = 0; ti = 0; type(); }, 6500);   // replay
        return;
      }
      const line = L[li];
      if (ti >= line.length) { cur += '\n'; li++; ti = 0; setTimeout(type, 210); return; }
      const [cls, txt] = line[ti];
      let ci = 0;
      (function run() {
        if (ci > txt.length) { cur += wrap(cls, txt); ti++; setTimeout(type, 24); return; }
        box.innerHTML = cur + wrap(cls, txt.slice(0, ci)) + caret;
        box.scrollTop = box.scrollHeight;
        ci++;
        setTimeout(run, cls === 'out' ? 11 : 19);
      })();
    }
    new IntersectionObserver(([e], obs) => {
      if (e.isIntersecting) { obs.disconnect(); setTimeout(type, 300); }
    }, { threshold: .3 }).observe(box);
  }

  /* ═════════════ 8 · ANIMATED SERVICE ICONS ═════════════ */
  const ICONS = {
    /* moving objects tracked by bounding boxes */
    detect(ctx, w, h, t) {
      ctx.strokeStyle = 'rgba(255,255,255,.04)'; ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 16) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      const objs = [['helmet', '#22d3ee', .22, .38, 34, 30, 1], ['miner', '#a78bfa', .58, .55, 42, 58, 1.3], ['fire', '#f472b6', .82, .32, 30, 36, .8]];
      objs.forEach(([lbl, col, fx, fy, bw, bh, sp], i) => {
        const cx = w * fx + Math.sin(t * .0008 * sp + i) * 14, cy = h * fy + Math.cos(t * .0011 * sp + i * 2) * 10;
        ctx.fillStyle = 'rgba(255,255,255,.07)';
        ctx.beginPath(); ctx.roundRect(cx - bw / 2 + 4, cy - bh / 2 + 4, bw - 8, bh - 8, 5); ctx.fill();
        const x = cx - bw / 2, y = cy - bh / 2, k = 7;
        ctx.strokeStyle = col; ctx.lineWidth = 1.5;
        ctx.beginPath();
        [[x, y, 1, 1], [x + bw, y, -1, 1], [x, y + bh, 1, -1], [x + bw, y + bh, -1, -1]].forEach(([px, py, sx, sy]) => {
          ctx.moveTo(px + sx * k, py); ctx.lineTo(px, py); ctx.lineTo(px, py + sy * k);
        });
        ctx.stroke();
        ctx.globalAlpha = .35; ctx.strokeRect(x, y, bw, bh); ctx.globalAlpha = 1;
        ctx.font = '500 9px "JetBrains Mono", monospace';
        const tw = ctx.measureText(lbl).width + 8;
        ctx.fillStyle = col; ctx.fillRect(x, y - 13, tw, 12);
        ctx.fillStyle = '#05050b'; ctx.fillText(lbl, x + 4, y - 4);
      });
      const sy = (t * .06) % (h + 40) - 20;
      const g = ctx.createLinearGradient(0, sy - 18, 0, sy);
      g.addColorStop(0, 'rgba(34,211,238,0)'); g.addColorStop(1, 'rgba(34,211,238,.25)');
      ctx.fillStyle = g; ctx.fillRect(0, sy - 18, w, 18);
    },
    /* MRI slice with a morphing tumour mask and an uncertainty band */
    seg(ctx, w, h, t) {
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * .4;
      const bg = ctx.createRadialGradient(cx, cy, 4, cx, cy, R * 1.1);
      bg.addColorStop(0, 'rgba(200,200,220,.18)'); bg.addColorStop(1, 'rgba(200,200,220,.02)');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.15, R, 0, 0, 6.283); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.05)';
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.15 * i / 4, R * i / 4, 0, 0, 6.283); ctx.stroke(); }
      const tx = cx + R * .32, ty = cy - R * .12, r0 = R * .34, s = t * .001;
      const blob = k => {
        ctx.beginPath();
        for (let a = 0; a <= 6.3; a += .12) {
          const r = r0 * k * (1 + .14 * Math.sin(3 * a + s) + .08 * Math.sin(5 * a - 1.4 * s));
          const px = tx + Math.cos(a) * r, py = ty + Math.sin(a) * r;
          a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
      };
      blob(1.28); ctx.setLineDash([3, 4]); ctx.strokeStyle = `rgba(244,114,182,${.35 + .3 * Math.sin(s * 3)})`; ctx.stroke(); ctx.setLineDash([]);
      blob(1); ctx.fillStyle = 'rgba(139,92,246,.38)'; ctx.fill(); ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 1.5; ctx.stroke();
      const sx = ((t * .05) % (w + 40)) - 20;
      ctx.fillStyle = 'rgba(34,211,238,.18)'; ctx.fillRect(sx, 0, 2, h);
      ctx.font = '500 9px "JetBrains Mono", monospace'; ctx.fillStyle = 'rgba(238,237,251,.6)';
      ctx.fillText('mask', 10, h - 22); ctx.fillStyle = 'rgba(244,114,182,.8)'; ctx.fillText('uncertainty', 10, h - 10);
    },
    /* a board with traces carrying pulses into the chip */
    edge(ctx, w, h, t) {
      const cx = w / 2, cy = h / 2, s = 46;
      const traces = [];
      for (let i = -2; i <= 2; i++) {
        traces.push([[0, cy + i * 9], [cx - s / 2 - 14, cy + i * 9], [cx - s / 2, cy + i * 7]]);
        traces.push([[w, cy + i * 9], [cx + s / 2 + 14, cy + i * 9], [cx + s / 2, cy + i * 7]]);
      }
      for (let i = -1; i <= 1; i++) {
        traces.push([[cx + i * 12, 0], [cx + i * 12, cy - s / 2]]);
        traces.push([[cx + i * 12, h], [cx + i * 12, cy + s / 2]]);
      }
      ctx.strokeStyle = 'rgba(52,211,153,.18)'; ctx.lineWidth = 1;
      traces.forEach(tr => { ctx.beginPath(); tr.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); });
      let hit = 0;
      traces.forEach((tr, i) => {
        const p = ((t * .0006 + i * .137) % 1);
        const seg = p * (tr.length - 1), k = Math.min(tr.length - 2, seg | 0), f = seg - k;
        const x = tr[k][0] + (tr[k + 1][0] - tr[k][0]) * f, y = tr[k][1] + (tr[k + 1][1] - tr[k][1]) * f;
        if (p > .93) hit++;
        ctx.fillStyle = '#34d399'; ctx.shadowColor = '#34d399'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
      });
      ctx.fillStyle = `rgba(52,211,153,${.08 + hit * .05})`; ctx.strokeStyle = 'rgba(52,211,153,.7)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(cx - s / 2, cy - s / 2, s, s, 7); ctx.fill(); ctx.stroke();
      ctx.font = '600 11px "JetBrains Mono", monospace'; ctx.fillStyle = '#d1fae5'; ctx.textAlign = 'center';
      ctx.fillText('Pi 4', cx, cy + 4); ctx.textAlign = 'start';
    },
    /* an orchestrator node dispatching messages to tools */
    agent(ctx, w, h, t) {
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * .36;
      const tools = ['yolo', 'sam', 'tta', 'flask', 'alert'];
      const pos = tools.map((_, i) => {
        const a = i / tools.length * 6.283 + t * .00025 - 1.57;
        return [cx + Math.cos(a) * R * 1.35, cy + Math.sin(a) * R];
      });
      ctx.strokeStyle = 'rgba(167,139,250,.2)'; ctx.lineWidth = 1;
      pos.forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke(); });
      const active = Math.floor(t / 900) % tools.length, ph = (t % 900) / 900;
      const [ax, ay] = pos[active], out = ph < .5, f = out ? ph * 2 : (1 - ph) * 2;
      ctx.fillStyle = out ? '#22d3ee' : '#f472b6'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(cx + (ax - cx) * f, cy + (ay - cy) * f, 2.6, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
      ctx.font = '500 9.5px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      pos.forEach(([x, y], i) => {
        const on = i === active;
        ctx.fillStyle = on ? 'rgba(34,211,238,.18)' : 'rgba(255,255,255,.04)';
        ctx.strokeStyle = on ? '#22d3ee' : 'rgba(255,255,255,.15)';
        ctx.beginPath(); ctx.roundRect(x - 20, y - 9, 40, 18, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = on ? '#fff' : 'rgba(238,237,251,.55)'; ctx.fillText(tools[i], x, y + 3.5);
      });
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
      g.addColorStop(0, 'rgba(139,92,246,.9)'); g.addColorStop(1, 'rgba(139,92,246,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '600 9.5px "JetBrains Mono", monospace'; ctx.fillText('agent', cx, cy + 3.5);
      ctx.textAlign = 'start';
    }
  };
  function icons() {
    $$('canvas[data-icon]').forEach(cv => {
      const draw = ICONS[cv.dataset.icon];
      let box = fit(cv);
      onResize(() => { box = fit(cv); });
      const frame = (dt, now) => { box.ctx.clearRect(0, 0, box.w, box.h); draw(box.ctx, box.w, box.h, now); };
      if (REDUCE) { frame(0, 1200); return; }
      loopWhenVisible(cv, frame);
    });
  }

  /* ═════════════ 9 · LATENT SPACE (3D, drag to rotate) ═════════════ */
  function latent() {
    const cv = $('#latentCanvas'), stage = cv.parentElement, tip = $('#ltTip');
    const C = {
      cv:   { n: 'Computer vision', col: '#22d3ee', c: [-.95, -.15, .25] },
      med:  { n: 'Medical imaging', col: '#a78bfa', c: [.9, .3, -.3] },
      edge: { n: 'Edge & IoT',      col: '#34d399', c: [-.4, .75, -.7] },
      gen:  { n: 'Generative AI',   col: '#f472b6', c: [.45, -.8, .7] },
      web:  { n: 'Web & product',   col: '#fbbf24', c: [.15, .8, .9] }
    };
    const mix = (ws, off = [0, 0, 0]) => {
      const p = [0, 0, 0]; let tot = 0;
      Object.entries(ws).forEach(([k, w]) => { tot += w; C[k].c.forEach((v, i) => p[i] += v * w); });
      return p.map((v, i) => v / tot + off[i]);
    };
    const ITEMS = [
      { t: 'SegMoTE', k: 'Project · medical imaging', d: 'SAM ViT-B with token-level expert routing. Dice 0.918 / IoU 0.849 on held-out patients.', g: 'med', p: mix({ med: 1 }, [.05, -.05, .08]), big: 1 },
      { t: 'MineVision AI', k: 'Project · vision + edge', d: 'Six YOLO models on one Raspberry Pi 4 with a Flask dashboard. Full scan about 19 s.', g: 'cv', p: mix({ cv: 1, edge: .8 }), big: 1 },
      { t: 'Fire-fighting robot', k: 'Project · vision + robotics', d: 'YOLOv5 fire detection, autonomous navigation, water pump and Telegram alerts.', g: 'cv', p: mix({ cv: 1, edge: .5 }, [-.1, -.15, -.1]), big: 1 },
      { t: 'Parcel verification', k: 'Project · IoT security', d: 'ESP32-CAM with OTP authentication and tamper-resistant delivery records.', g: 'edge', p: mix({ edge: 1 }, [.1, .05, .15]), big: 1 },
      { t: 'TrueDoc', k: 'Hackathon · AI', d: 'AI-powered document verification system built during a competitive hackathon.', g: 'gen', p: mix({ gen: 1 }, [-.08, .05, -.05]), big: 1 },
      { t: 'AgriConnect', k: 'Project · web', d: 'Responsive web app connecting farmers directly with buyers.', g: 'web', p: mix({ web: 1 }, [.1, -.05, 0]), big: 1 },
      { t: 'Ambulance prototype', k: 'Project · software engineering', d: 'SRS, UML diagrams and an HTML/CSS prototype of ambulance booking.', g: 'web', p: mix({ web: 1 }, [-.15, .08, -.1]), big: 1 },
      { t: 'OCI GenAI Professional', k: 'Certification · Oracle', d: 'Oracle Cloud Infrastructure 2025 Certified Generative AI Professional.', g: 'gen', p: mix({ gen: 1 }, [.15, .12, .1]) },
      { t: 'OCI AI Foundations', k: 'Certification · Oracle', d: 'Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate.', g: 'gen', p: mix({ gen: 1, cv: .3 }, [0, -.1, -.1]) },
      { t: 'YOLO', k: 'Skill', d: 'YOLOv5 and Ultralytics YOLO, trained per hazard class.', g: 'cv', p: mix({ cv: 1 }, [-.12, .15, .1]) },
      { t: 'OpenCV', k: 'Skill', d: 'Image I/O, pre-processing and annotated outputs.', g: 'cv', p: mix({ cv: 1 }, [.12, .12, -.12]) },
      { t: 'SAM ViT-B', k: 'Skill', d: 'Promptable segmentation backbone behind SegMoTE.', g: 'med', p: mix({ med: 1, cv: .25 }, [0, .1, .1]) },
      { t: 'TTA', k: 'Skill', d: 'Test-time augmentation for confidence and uncertainty maps.', g: 'med', p: mix({ med: 1 }, [.12, .15, -.1]) },
      { t: 'Raspberry Pi', k: 'Hardware', d: 'Pi 4 (8 GB) with Picamera2, used for on-device inference.', g: 'edge', p: mix({ edge: 1 }, [-.15, -.05, .05]) },
      { t: 'Flask', k: 'Skill', d: 'On-device dashboards with live preview and reports.', g: 'web', p: mix({ web: 1, edge: .6 }) }
    ];
    const gauss = () => Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * Math.cos(6.283 * Math.random());
    const PTS = [];
    Object.entries(C).forEach(([k, cl]) => {
      for (let i = 0; i < 120; i++) PTS.push({ p: cl.c.map(v => v + gauss() * .2), col: cl.col });
    });
    $('#ltLegend').innerHTML = Object.values(C).map(c => `<span><i style="background:${c.col};color:${c.col}"></i>${c.n}</span>`).join('');

    let box = fit(cv), yaw = .6, pitch = -.25, vy = 0, vp = 0, drag = null, hover = null, ptr = null;
    onResize(() => { box = fit(cv); });
    const F = 3.2;
    const proj = ([x, y, z]) => {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
      const y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
      const s = F / (F + z2), sc = Math.min(box.w, box.h) * .34;
      return [box.w / 2 + x1 * s * sc, box.h / 2 + y1 * s * sc, z2, s];
    };
    const cube = [-1.4, 1.4];
    const corners = []; cube.forEach(x => cube.forEach(y => cube.forEach(z => corners.push([x, y, z]))));
    const cubeEdges = [];
    corners.forEach((a, i) => corners.forEach((b, j) => {
      if (j > i && a.filter((v, k) => v !== b[k]).length === 1) cubeEdges.push([a, b]);
    }));
    const hexA = (hex, a) => {
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
    };

    function frame(dt) {
      const { ctx, w, h } = box;
      if (!drag) { yaw += .00022 * dt + vy; pitch += vp; vy *= .94; vp *= .94; }
      pitch = Math.max(-1.2, Math.min(1.2, pitch));
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
      cubeEdges.forEach(([a, b]) => { const A = proj(a), B = proj(b); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); });

      const cloud = PTS.map(pt => [proj(pt.p), pt.col]).sort((a, b) => b[0][2] - a[0][2]);
      cloud.forEach(([[x, y, z, s], col]) => {
        ctx.fillStyle = hexA(col, Math.max(.08, .5 - z * .18));
        ctx.beginPath(); ctx.arc(x, y, 1.4 * s, 0, 6.283); ctx.fill();
      });

      Object.values(C).forEach(cl => {
        const [x, y] = proj(cl.c);
        ctx.font = '600 10.5px "JetBrains Mono", monospace';
        ctx.fillStyle = hexA(cl.col, .55); ctx.textAlign = 'center';
        ctx.fillText(cl.n.toUpperCase(), x, y - 38);
      });
      ctx.textAlign = 'start';

      /* items, with their link to the cluster centre */
      const proj_items = ITEMS.map(it => ({ it, P: proj(it.p), Cc: proj(C[it.g].c) })).sort((a, b) => b.P[2] - a.P[2]);
      let best = null, bd = 24;
      proj_items.forEach(o => {
        const [x, y, z, s] = o.P, col = C[o.it.g].col, on = hover === o.it;
        ctx.strokeStyle = hexA(col, on ? .6 : .2); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(o.Cc[0], o.Cc[1]); ctx.lineTo(x, y); ctx.stroke();
        const r = (o.it.big ? 4.6 : 3) * s * (on ? 1.5 : 1);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
        g.addColorStop(0, hexA(col, .55)); g.addColorStop(1, hexA(col, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, 6.283); ctx.fill();
        ctx.fillStyle = on ? '#fff' : col; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
        if (on) { ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 6.283); ctx.stroke(); }
        ctx.font = o.it.big ? '600 12px "Space Grotesk", sans-serif' : '500 10.5px "JetBrains Mono", monospace';
        ctx.fillStyle = o.it.big ? `rgba(238,237,251,${Math.max(.35, .95 - z * .25)})` : `rgba(154,153,182,${Math.max(.25, .8 - z * .25)})`;
        ctx.fillText(o.it.t, x + r + 6, y + 4);
        if (ptr) { const d = Math.hypot(ptr.x - x, ptr.y - y); if (d < bd) { bd = d; best = o; } }
      });

      hover = best ? best.it : null;
      if (best && !drag) {
        const [x, y] = best.P, it = best.it, col = C[it.g].col;
        tip.innerHTML = `<small style="color:${col}">${it.k}</small><b>${it.t}</b><p>${it.d}</p>`;
        const tw = tip.offsetWidth, th = tip.offsetHeight;
        let lx = x + 18, ly = y - th / 2;
        if (lx + tw > w - 10) lx = x - tw - 18;
        ly = Math.max(10, Math.min(h - th - 10, ly));
        tip.style.left = lx + 'px'; tip.style.top = ly + 'px';
        tip.classList.add('on');
      } else tip.classList.remove('on');
    }

    stage.addEventListener('pointerdown', e => {
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect();
      ptr = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      yaw += dx * .006; pitch += dy * .005;
      vy = dx * .0009; vp = dy * .0007;
      drag.x = e.clientX; drag.y = e.clientY;
    });
    const end = () => { drag = null; };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('pointerleave', () => { ptr = null; if (!TOUCH) drag = null; });

    if (REDUCE) { frame(0); return; }
    loopWhenVisible(stage, frame);
  }

  /* ═════════════ 10 · AGENT LAB ═════════════ */
  const SCN = {
    mine: {
      name: 'MineVision scan', no: '01',
      opts: [{ id: 'miner', type: 'toggle', label: 'Miner in frame', val: true }],
      note: 'Replay of MineVision AI\'s scan logic. On the real Raspberry Pi 4, a full six-model scan took about 19 seconds; this replay is sped up.',
      nodes: o => [
        { t: 'Picamera2', s: 'capture a frame', log: [['a', 'camera.capture()'], ['w', 'frame received from the camera bridge']] },
        { t: 'Scan lock', s: 'one scan at a time', log: [['a', 'lock.acquire()'], ['g', 'lock held · concurrent scans blocked']] },
        { t: 'YOLO · miners', s: 'find people first', model: 1, log: o.miner
          ? [['a', 'yolo[miners].predict(frame)'], ['g', 'miner detected → behaviour gate open']]
          : [['a', 'yolo[miners].predict(frame)'], ['y', 'no miner in frame → behaviour gate closed']] },
        { t: 'YOLO · behaviour', s: 'only if a miner is found', model: 1, skip: !o.miner, log: o.miner
          ? [['a', 'yolo[behaviour].predict(frame)'], ['g', 'miner behaviour classified']]
          : [['p', 'skipped · saves a full model pass on the Pi']] },
        { t: 'YOLO × 4', s: 'helmets · towlines · large coal · guard plates', model: 4, log: [['a', 'yolo[helmets] · yolo[towlines]'], ['a', 'yolo[large_coal] · yolo[guard_plates]'], ['g', '4 hazard models finished']] },
        { t: 'Flask dashboard', s: 'report + annotated image', log: [['w', 'structured detection report written'], ['w', 'annotated image saved'], ['a', 'lock.release()']] }
      ],
      done: o => ['g', `scan complete · ${o.miner ? 6 : 5} of 6 models run`]
    },
    mri: {
      name: 'MRI tumour analysis', no: '02',
      opts: [
        { id: 'prompt', type: 'seg', label: 'Prompt', choices: ['auto', 'point', 'box'], val: 'box' },
        { id: 'tta', type: 'toggle', label: 'Test-time augmentation', val: true }
      ],
      note: 'SegMoTE\'s inference flow. The best held-out result used box prompts: Dice 0.918, IoU 0.849, on a patient-level split of 186 train and 47 validation patients.',
      nodes: o => [
        { t: 'MRI slice', s: 'held-out patient', log: [['w', 'slice loaded and normalised']] },
        { t: 'Prompt', s: `${o.prompt} prompt`, log: [['a', o.prompt === 'auto' ? 'prompt = auto · no user input' : o.prompt === 'point' ? 'prompt = point(x, y) on the tumour' : 'prompt = box around the tumour']] },
        { t: 'SAM ViT-B', s: 'image encoder', model: 1, log: [['a', 'encoder(slice) → image tokens']] },
        { t: 'Token experts', s: 'route each token', log: [['a', 'router assigns each token to an expert'], ['w', 'expert outputs merged']] },
        { t: 'Mask decoder', s: 'tumour mask', log: [['g', 'tumour mask predicted'], ['w', 'tumour area quantified']] },
        { t: 'TTA', s: 'confidence + uncertainty', skip: !o.tta, log: o.tta
          ? [['a', 'augment → predict → aggregate'], ['g', 'confidence score + uncertainty map ready']]
          : [['p', 'skipped · this mask ships without an uncertainty estimate']] },
        { t: 'Report', s: 'CSV metrics + audit JSON', log: [['w', 'metrics.csv appended'], ['w', 'audit.json written']] }
      ],
      done: o => ['g', o.prompt === 'box' ? 'done · box prompts are the mode behind Dice 0.918' : `done · ${o.prompt} prompt mode`]
    },
    fire: {
      name: 'Fire-fighting robot', no: '03',
      opts: [{ id: 'fire', type: 'toggle', label: 'Fire in view', val: true }],
      note: 'The fire-fighting robot\'s loop: a Raspberry Pi runs YOLOv5 on the camera feed and acts as soon as it sees flame.',
      nodes: o => [
        { t: 'Pi camera', s: 'live frames', log: [['w', 'frame captured']] },
        { t: 'YOLOv5 · fire', s: 'detect flame', model: 1, log: o.fire
          ? [['a', 'yolov5.predict(frame)'], ['y', 'FIRE detected']]
          : [['a', 'yolov5.predict(frame)'], ['w', 'no fire · keep patrolling']] },
        { t: 'Navigate', s: 'drive toward the source', skip: !o.fire, log: o.fire ? [['a', 'motors → steer toward the flame']] : [['p', 'skipped']] },
        { t: 'Water pump', s: 'switch on', skip: !o.fire, log: o.fire ? [['g', 'pump ON']] : [['p', 'skipped']] },
        { t: 'Telegram', s: 'emergency alert', skip: !o.fire, log: o.fire ? [['g', 'alert sent on Telegram']] : [['p', 'skipped']] }
      ],
      done: o => o.fire ? ['g', 'incident handled'] : ['w', 'all clear · loop continues']
    },
    parcel: {
      name: 'Parcel handover', no: '04',
      opts: [{ id: 'otp', type: 'toggle', label: 'Correct OTP entered', val: true }],
      note: 'The secure parcel system: an ESP32-CAM pairs OTP authentication with a photo and a timestamp, so each handover leaves a record.',
      nodes: o => [
        { t: 'ESP32-CAM', s: 'courier at the door', log: [['w', 'device awake']] },
        { t: 'OTP check', s: 'authenticate handover', log: o.otp
          ? [['a', 'verify(otp)'], ['g', 'OTP valid']]
          : [['a', 'verify(otp)'], ['p', 'OTP invalid · handover blocked']] },
        { t: 'Capture', s: 'photo of the handover', skip: !o.otp, log: o.otp ? [['a', 'camera.capture()']] : [['p', 'skipped']] },
        { t: 'Timestamp', s: 'log the event', skip: !o.otp, log: o.otp ? [['w', 'timestamp logged']] : [['p', 'skipped']] },
        { t: 'Record', s: 'tamper-resistant entry', skip: !o.otp, log: o.otp ? [['g', 'record sealed']] : [['p', 'skipped']] }
      ],
      done: o => o.otp ? ['g', 'handover verified and recorded'] : ['y', 'no record created for this attempt']
    }
  };

  function lab() {
    const list = $('#scnList'), optsBox = $('#labOpts'), graph = $('#labGraph'), logBox = $('#labLog');
    const note = $('#labNote'), runBtn = $('#labRun');
    const K = { m: $('#kModels'), s: $('#kSteps'), k: $('#kSkip'), st: $('#kStatus') };
    let cur = 'mine', state = {}, runId = 0, nodes = [];

    list.innerHTML = Object.entries(SCN).map(([id, s]) =>
      `<button class="scn" data-s="${id}"><b>${s.no}</b>${s.name}</button>`).join('');

    const status = (txt, cls) => { K.st.textContent = txt; K.st.className = cls; };

    function select(id) {
      runId++;                                    // cancels any replay in flight
      cur = id; state = {};
      SCN[id].opts.forEach(o => { state[o.id] = o.val; });
      $$('.scn', list).forEach(b => b.classList.toggle('on', b.dataset.s === id));
      renderOpts(); reset();
    }

    function renderOpts() {
      optsBox.innerHTML = SCN[cur].opts.map(o => o.type === 'toggle'
        ? `<div class="opt"><span>${o.label}</span><button class="tog" role="switch" aria-checked="${state[o.id]}" aria-label="${o.label}" data-o="${o.id}"></button></div>`
        : `<div class="opt"><span>${o.label}</span><div class="seg">${o.choices.map(c =>
            `<button data-o="${o.id}" data-v="${c}" class="${state[o.id] === c ? 'on' : ''}">${c}</button>`).join('')}</div></div>`).join('');
    }

    function reset() {
      runId++;
      nodes = SCN[cur].nodes(state);
      graph.innerHTML = nodes.map((n, i) =>
        (i ? '<div class="wire"></div>' : '') +
        `<div class="node"><div class="nd-i"><span>${String(i + 1).padStart(2, '0')}</span><span class="nd-s"></span></div><b>${n.t}</b><small>${n.s}</small></div>`).join('');
      logBox.innerHTML = `<div><span class="t">t+0.00s</span><span class="w">ready · press Run pipeline</span></div>`;
      note.textContent = SCN[cur].note;
      K.m.textContent = '0'; K.s.textContent = `0 / ${nodes.length}`; K.k.textContent = '0';
      status('idle', 'idle');
      runBtn.disabled = false;
    }

    async function run() {
      reset();
      const id = runId, t0 = performance.now();
      const els = $$('.node', graph), wires = $$('.wire', graph);
      let models = 0, steps = 0, skipped = 0;
      runBtn.disabled = true;
      status('running', 'run');
      logBox.innerHTML = '';
      const log = (cls, txt) => {
        const s = ((performance.now() - t0) / 1000).toFixed(2);
        logBox.insertAdjacentHTML('beforeend', `<div><span class="t">t+${s}s</span><span class="${cls}">${txt}</span></div>`);
        logBox.scrollTop = logBox.scrollHeight;
      };
      log('a', `▶ run ${SCN[cur].name.toLowerCase()}`);
      for (let i = 0; i < nodes.length; i++) {
        if (id !== runId) return;
        const n = nodes[i], el = els[i], wire = wires[i - 1];
        if (wire) wire.classList.add('live');
        el.classList.add('run');
        if (graph.scrollWidth > graph.clientWidth)
          graph.scrollTo({ left: el.offsetLeft - graph.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
        for (const [cls, txt] of n.log) {
          await sleep(REDUCE ? 30 : rand(240, 460));
          if (id !== runId) return;
          log(cls, txt);
        }
        await sleep(REDUCE ? 20 : 180);
        if (id !== runId) return;
        el.classList.remove('run');
        el.classList.add(n.skip ? 'skip' : 'done');
        if (wire) { wire.classList.remove('live'); wire.classList.add('done'); }
        if (n.skip) skipped++; else { steps++; models += n.model || 0; }
        K.m.textContent = models; K.s.textContent = `${steps} / ${nodes.length}`; K.k.textContent = skipped;
      }
      const [cls, txt] = SCN[cur].done(state);
      log(cls, txt);
      status(skipped ? 'gated' : 'done', skipped ? 'warn' : 'ok');
      runBtn.disabled = false;
    }

    list.addEventListener('click', e => { const b = e.target.closest('.scn'); if (b) select(b.dataset.s); });
    optsBox.addEventListener('click', e => {
      const b = e.target.closest('[data-o]'); if (!b) return;
      const o = b.dataset.o;
      state[o] = b.classList.contains('tog') ? !state[o] : b.dataset.v;
      renderOpts(); reset();
    });
    runBtn.addEventListener('click', run);

    select('mine');
    new IntersectionObserver(([e], obs) => {
      if (e.isIntersecting) { obs.disconnect(); setTimeout(run, 500); }
    }, { threshold: .35 }).observe($('.lab'));
  }

  /* ═════════════ 11 · RÉSUMÉ CARD CONSTELLATION ═════════════ */
  function cvField() {
    const cv = $('#cvCanvas'), card = cv.parentElement;
    let box = fit(cv), pts = [], m = { x: -999, y: -999 };
    const build = () => {
      box = fit(cv);
      const n = Math.round(box.w * box.h / 9000);
      pts = Array.from({ length: n }, () => ({ x: rand(0, box.w), y: rand(0, box.h), vx: rand(-.25, .25), vy: rand(-.25, .25) }));
    };
    build(); onResize(build);
    card.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(); m = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    card.addEventListener('pointerleave', () => { m = { x: -999, y: -999 }; });
    const frame = dt => {
      const { ctx, w, h } = box;
      ctx.clearRect(0, 0, w, h);
      pts.forEach(p => {
        const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy);
        if (d < 180) { p.vx += dx / d * .012; p.vy += dy / d * .012; }
        p.vx *= .99; p.vy *= .99;
        p.x += p.vx * dt * .06; p.y += p.vy * dt * .06;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      });
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 110) {
            ctx.strokeStyle = `rgba(167,139,250,${(1 - d / 110) * .35})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      ctx.fillStyle = 'rgba(103,232,249,.8)';
      pts.forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, 6.283); ctx.fill(); });
    };
    if (REDUCE) { frame(0); return; }
    loopWhenVisible(card, frame);
  }

  /* ═════════════ 12 · MICRO-INTERACTIONS ═════════════ */
  function micro() {
    $('#yr').textContent = new Date().getFullYear();

    /* spotlight that follows the pointer on cards */
    $$('.proj').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));

    if (REDUCE || TOUCH) return;

    /* 3D tilt + glow on service cards */
    $$('[data-tilt]').forEach(card => {
      const glow = $('.sv-glow', card);
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        glow.style.left = px * r.width + 'px'; glow.style.top = py * r.height + 'px';
        card.style.transform = `perspective(900px) rotateX(${(py - .5) * -8}deg) rotateY(${(px - .5) * 10}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });

    /* magnetic buttons */
    $$('[data-magnetic]').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`;
      });
      b.addEventListener('pointerleave', () => {
        b.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1)';
        b.style.transform = '';
        setTimeout(() => { b.style.transition = ''; }, 500);
      });
    });

    /* glitch-in on section headings */
    const gio = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      gio.unobserve(en.target);
      setTimeout(() => {
        en.target.classList.add('glitch-go');
        setTimeout(() => en.target.classList.remove('glitch-go'), 700);
      }, 250);
    }), { threshold: .6 });
    $$('.sec h2').forEach(h => gio.observe(h));
  }

  /* ═════════════ 13 · GSAP: INTRO + SCROLL ═════════════ */
  function intro() {
    if (!HAS_GSAP || REDUCE) {
      $$('[data-count]').forEach(el => {
        const v = parseFloat(el.dataset.count), d = +(el.dataset.dec || 0);
        el.textContent = d ? v.toFixed(d) : v.toLocaleString('en-IN');
      });
      return;
    }
    gsap.to('.rv > span', { y: 0, duration: 1.2, ease: 'expo.out', stagger: .09, delay: .15 });
    gsap.from('.hero-tag, .hero-sub, .hero-btns, .hero-stats', { y: 26, opacity: 0, duration: .95, ease: 'power3.out', stagger: .09, delay: .45 });
    gsap.from('.hud-card', { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: .13, delay: .75, clearProps: 'opacity' });
    gsap.from('.scroll-hint', { opacity: 0, duration: 1, delay: 1.4 });
    $$('[data-count]').forEach(el => {
      const to = parseFloat(el.dataset.count), d = +(el.dataset.dec || 0), o = { v: 0 };
      gsap.to(o, {
        v: to, duration: 2, ease: 'power2.out', delay: .6,
        onUpdate: () => { el.textContent = d ? o.v.toFixed(d) : Math.round(o.v).toLocaleString('en-IN'); }
      });
    });
  }

  function scrollFx() {
    if (!HAS_GSAP || REDUCE) return;
    gsap.registerPlugin(ScrollTrigger);

    $$('.eyebrow, .sec h2, .lead, .ab-body p, .ab-meta, .term, .room-stage, .lab, .cv-card, .ct-links, .m-list li, .slot-count')
      .forEach(el => {
        if (el.closest('.hero')) return;
        gsap.from(el, { scrollTrigger: { trigger: el, start: 'top 88%' }, y: 34, opacity: 0, duration: .9, ease: 'power3.out' });
      });

    ['.sv-grid .sv', '.projs:not(.certs) .proj', '.certs .proj', '.sk-grid .sk'].forEach(sel => {
      const items = $$(sel);
      if (!items.length) return;
      gsap.from(items, {
        scrollTrigger: { trigger: items[0].parentElement, start: 'top 84%' },
        y: 46, opacity: 0, duration: .85, ease: 'power3.out', stagger: .08, clearProps: 'transform'
      });
    });

    gsap.from('.chip', {
      scrollTrigger: { trigger: '.sk-grid', start: 'top 80%' },
      scale: .6, opacity: 0, duration: .45, ease: 'back.out(2)', stagger: .015, delay: .3, clearProps: 'transform'
    });

    /* hero parallax out */
    gsap.to('#viz', { scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: .6 }, yPercent: 18, opacity: .2, ease: 'none' });
    gsap.to('.hero-in', { scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: .6 }, yPercent: -16, opacity: 0, ease: 'none' });

    /* marquee speeds up while scrolling */
    const mq = $('#mq1');
    ScrollTrigger.create({
      onUpdate: s => {
        const v = Math.min(4, 1 + Math.abs(s.getVelocity()) / 900);
        mq.getAnimations().forEach(a => { a.playbackRate = v; });
      }
    });

    /* method progress line */
    gsap.to('#mProg', { width: '100%', ease: 'none', scrollTrigger: { trigger: '.m-list', start: 'top 65%', end: 'bottom 65%', scrub: true } });

    ScrollTrigger.refresh();
  }

  /* ═════════════ BOOT ═════════════ */
  ticker();
  smoothScroll();
  if (lenis) lenis.stop();
  cursor();
  heroNet();
  hud();
  terminal();
  icons();
  latent();
  lab();
  cvField();
  micro();
  runLoader(() => {
    if (lenis) lenis.start();
    intro();
    scrollFx();
  });
})();

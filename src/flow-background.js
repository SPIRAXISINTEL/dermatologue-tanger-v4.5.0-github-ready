// Adapted from the supplied flow-bg.html; no external beacon, no tracking.
import {flowBackground as artwork} from './image-assets.js';
import './flow-background.css';
export function initFlowBackground(){
  if(typeof document==='undefined'||document.getElementById('cabinet-flow'))return;
  const ar=document.documentElement.lang.startsWith('ar');
  const canvas=document.createElement('canvas');canvas.id='cabinet-flow';canvas.setAttribute('aria-hidden','true');
  document.body.prepend(canvas);
  document.body.classList.add('has-flow-background');
  const btnPause=document.createElement('button');btnPause.type='button';btnPause.className='flow-pause';document.body.append(btnPause);


  /* ══════════════════════════════════════════════════════════════
     FLOW — animated hair background
     ──────────────────────────────────────────────────────────────
     The artwork is painted once per frame (with a slow breathing
     zoom + pointer parallax) and thousands of tapered "strand"
     ribbons are grown over it in image coordinates, following a
     soft wind field. Multiply-blended browns stack into hair mass;
     a light pass adds the silky highlights.
     ══════════════════════════════════════════════════════════════ */

  const CONFIG = {
    density:     window.innerWidth<601?0.45:0.75,   // hair amount: 0.4 = airy … 2.0 = lush
    windSpeed:   1.0,   // global wind strength
    dust:        true,  // warm motes drifting in the wind
    parallax:    12,    // px of pointer parallax on the artwork
    interactive: true,  // strands part around the cursor

    // strand body colors (multiply blend, so keep them warm & brown)
    palette: [
      { c: [ 42, 23, 10], a: 0.27 },   // deep cocoa
      { c: [ 74, 41, 19], a: 0.24 },   // mid brown
      { c: [102, 61, 30], a: 0.21 },   // warm chestnut
      { c: [135, 86, 48], a: 0.17 },   // caramel
      { c: [172,116, 66], a: 0.13 },   // light strands
    ],
    highlight: [ 244, 214, 168 ],      // silky highlight color
  };

  const IMG_SRC = artwork;
  const IW = 1344, IH = 756;              // artwork size (px)

  /* ─────────────── canvas & mapping ─────────────── */
  const ctx = canvas.getContext("2d", { alpha: false });

  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  let REDUCED=motion.matches;
  const TIME_SCALE=1;

  let W = 0, H = 0, DPR = 1;
  let scale = 1, ox = 0, oy = 0;          // cover-fit mapping
  let breathe = 1, parX = 0, parY = 0;    // slow zoom + parallax offsets
  const vis = { l: 0, t: 0, r: IW, b: IH }; // visible region in image px

  const img = new Image();
  let imgReady = false;
  img.onload = () => { imgReady = true; if(!running)draw(t); };
  img.src = IMG_SRC;

  function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }

  function resize(){
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width  = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);

    scale = Math.max(W / IW, H / IH);
    const visW = W / scale, visH = H / scale;

    // On narrow screens, bias the crop toward the face / hair on the right.
    const aspect = W / H;
    const fx = clamp(0.5 + (1.25 - aspect) * 0.62, 0.5, 0.86);
    const fy = clamp(0.5 + (1.60 - aspect) * 0.22, 0.42, 0.60);

    ox = (W - IW * scale) * fx;
    oy = (H - IH * scale) * fy;

    vis.l = -ox / scale;
    vis.t = -oy / scale;
    vis.r = vis.l + visW;
    vis.b = vis.t + visH;

    rebuildGradients();
  }

  /* ─────────────── precomputed resources ─────────────── */
  const palette = CONFIG.palette.map(p =>
    `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${p.a})`);
  const paletteWeights = (() => {
    // deeper colors appear more often
    const w = [0.32, 0.28, 0.22, 0.12, 0.06];
    let acc = 0; const cum = w.map(v => (acc += v));
    return cum;
  })();
  const HL = CONFIG.highlight;
  const hlFG = `rgba(${HL[0]},${HL[1]},${HL[2]},`;

  function pickPalette(){
    const r = Math.random();
    for (let i = 0; i < paletteWeights.length; i++){
      if (r <= paletteWeights[i]) return i;
    }
    return 0;
  }

  let atmosphere = null;

  function rebuildGradients(){
    // Bake all screen-space atmosphere into one canvas: one blit per frame.
    atmosphere = document.createElement("canvas");
    atmosphere.width  = Math.round(W * DPR);
    atmosphere.height = Math.round(H * DPR);
    const a = atmosphere.getContext("2d");
    a.setTransform(DPR, 0, 0, DPR, 0, 0);

    const lx = W * 0.22, ly = H * 0.18;
    const lg = a.createRadialGradient(lx, ly, 0, lx, ly, Math.max(W, H) * 0.55);
    lg.addColorStop(0, "rgba(255,252,244,0.16)");
    lg.addColorStop(1, "rgba(255,252,244,0)");
    a.fillStyle = lg;
    a.fillRect(0, 0, W, H);

    const vg = a.createRadialGradient(
      W * 0.5, H * 0.46, Math.min(W, H) * 0.42,
      W * 0.5, H * 0.46, Math.max(W, H) * 0.78
    );
    vg.addColorStop(0, "rgba(58,34,18,0)");
    vg.addColorStop(1, "rgba(58,34,18,0.09)");
    a.fillStyle = vg;
    a.fillRect(0, 0, W, H);

  }

  /* ─────────────── wind ─────────────── */
  // Base flow: hair sweeps to the left, drifting slightly upward.
  const BASE_ANGLE = Math.PI + 0.10;

  function windAngle(t, x, y){
    return BASE_ANGLE
      + Math.sin(y * 0.0060 + t * 0.90) * 0.13
      + Math.sin(x * 0.0038 - t * 0.62 + 1.7) * 0.11;
  }
  function gust(t){
    return 1 + 0.24 * Math.sin(t * 0.50 + 1.3)
             + 0.12 * Math.sin(t * 1.70 + 0.4);
  }

  /* ─────────────── emitters (image px) ─────────────── */
  // Ellipse "clumps" of hair mass the strands can grow from.
  const EMITTERS = [
    { x: 640, y: 235, rx: 290, ry: 100, w: 0.38, spread: 0.32 }, // main mass
    { x: 400, y: 255, rx: 215, ry: 120, w: 0.29, spread: 0.42 }, // toward the tips
    { x: 950, y: 345, rx: 130, ry: 80,  w: 0.20, spread: 0.22 }, // near the roots
    { x: 245, y: 175, rx: 120, ry: 68,  w: 0.13, spread: 0.50 }, // far tips
  ];
  const emitWeights = (() => {
    let acc = 0; return EMITTERS.map(e => (acc += e.w));
  })();
  function pickEmitter(){
    const r = Math.random();
    for (let i = 0; i < emitWeights.length; i++){
      if (r <= emitWeights[i]) return EMITTERS[i];
    }
    return EMITTERS[0];
  }

  const rand = (a, b) => a + Math.random() * (b - a);
  const MAX_PTS = 300;

  function makeStrand(){
    let x = 0, y = 0, ok = false;
    for (let tries = 0; tries < 7 && !ok; tries++){
      const e = pickEmitter();
      const a = Math.random() * Math.PI * 2;
      const rr = Math.sqrt(Math.random());
      x = e.x + Math.cos(a) * e.rx * rr;
      y = e.y + Math.sin(a) * e.ry * rr;
      ok = x > vis.l + 6 && x < vis.r - 6 && y > vis.t + 6 && y < vis.b - 6;
    }
    if (!ok) return null;
    // don't spawn across the face
    {
      const dx = (x - 1052) / 150, dy = (y - 300) / 150;
      if (dx * dx + dy * dy < 1) return null;
    }

    const longStrand = Math.random() < 0.72;
    const speed = rand(62, 138);
    const length = longStrand ? rand(230, 520) : rand(60, 150);
    const maxPts = Math.min(MAX_PTS, Math.round(length / Math.max(1.4, speed / 60)));

    return {
      pts: [{ x, y }],
      ang: BASE_ANGLE + rand(-0.16, 0.16),
      speed,
      w: rand(1.9, 4.8),
      col: palette[pickPalette()],
      baseAlpha: rand(0.55, 1.0),
      life: 0,
      maxLife: Math.max(2.2, length / speed + rand(1.4, 3.2)),
      phase: rand(0, 10),
      freq: rand(0.32, 1.05),
      curl: rand(0.16, 0.62),
      hl: Math.random() < 0.55,
      maxPts: Math.max(6, maxPts),
      nx: new Float32Array(MAX_PTS),
      ny: new Float32Array(MAX_PTS),
      wd: new Float32Array(MAX_PTS),
    };
  }

  /* ─────────────── dust motes ─────────────── */
  const dust = [];
  function seedDust(){
    dust.length = 0;
    const n = REDUCED ? 14 : 34;
    for (let i = 0; i < n; i++){
      dust.push({
        x: rand(vis.l, vis.r),
        y: rand(vis.t, vis.b),
        r: rand(0.6, 2.1),
        v: rand(0.35, 0.7),
        a: rand(0.04, 0.11),
        ph: rand(0, 10),
      });
    }
  }

  /* ─────────────── pointer ─────────────── */
  const ptr = {
    x: -9999, y: -9999,      // in image coords
    sx: 0.5, sy: 0.5,        // normalized, for parallax
    active: false,
  };
  let gustBoost = 0;

  function onPointer(e){
    if(REDUCED||!running)return;
    const px = e.clientX, py = e.clientY;
    ptr.sx = px / Math.max(1, W);
    ptr.sy = py / Math.max(1, H);
    const s = scale * breathe;
    ptr.x = (px - ox - parX) / s;
    ptr.y = (py - oy - parY) / s;
    ptr.active = true;
    gustBoost = Math.min(1.4, gustBoost + 0.05);
  }
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("pointerdown", onPointer, { passive: true });
  window.addEventListener("pointerleave", () => { ptr.active = false; });

  /* ─────────────── simulation state ─────────────── */
  const strands = [];
  let spawnAcc = 0;
  let t = 0;              // animation clock (scaled)
  let running = !REDUCED;
  let userPaused=REDUCED,raf=null,lastDraw=0;

  const areaFactor = () => clamp(
    ((vis.r - vis.l) * (vis.b - vis.t)) / (IW * IH), 0.35, 1
  );

  function shortestTurn(a){
    while (a >  Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function step(dt){
    t += dt;
    gustBoost *= Math.exp(-dt * 1.4);

    /* — grow new strands — */
    const maxStrands = Math.round(165 * CONFIG.density * areaFactor());
    spawnAcc += dt;
    const interval = 0.038;
    while (spawnAcc > interval && strands.length < maxStrands){
      spawnAcc -= interval;
      const s = makeStrand();
      if (s) strands.push(s);
    }

    const g = gust(t) * CONFIG.windSpeed * (1 + gustBoost * 0.35);

    /* — advance strands — */
    for (let i = strands.length - 1; i >= 0; i--){
      const s = strands[i];
      s.life += dt;

      const head = s.pts[0];
      const target = windAngle(t, head.x, head.y)
                   + Math.sin(s.phase + t * s.freq) * s.curl;
      s.ang += shortestTurn(target - s.ang) * Math.min(1, 2.1 * dt);

      /* the face gently deflects strands */
      {
        const dx = head.x - 1052, dy = head.y - 300;
        const d2 = dx * dx + dy * dy, R = 165;
        if (d2 < R * R){
          const d = Math.sqrt(d2) || 1;
          const push = 1 - d / R;
          const away = Math.atan2(dy, dx);
          s.ang += shortestTurn(away - s.ang) * push * Math.min(1, 4 * dt);
        }
      }

      /* cursor parts the hair */
      if (CONFIG.interactive && ptr.active){
        const dx = head.x - ptr.x, dy = head.y - ptr.y;
        const d2 = dx * dx + dy * dy;
        const R = 190;
        if (d2 < R * R){
          const d = Math.sqrt(d2) || 1;
          const push = (1 - d / R);
          const away = Math.atan2(dy, dx);
          s.ang += shortestTurn(away - s.ang) * push * push * Math.min(1, 5.5 * dt);
        }
      }

      const sp = s.speed * g * (1 + 0.15 * Math.sin(t * s.freq * 1.3 + s.phase));
      head.x += Math.cos(s.ang) * sp * dt;
      head.y += Math.sin(s.ang) * sp * dt;

      const last = s.pts[1];
      if (!last || (head.x - last.x) ** 2 + (head.y - last.y) ** 2 > 2.4){
        s.pts.unshift({ x: head.x, y: head.y });
        while (s.pts.length > s.maxPts) s.pts.pop();
      }

      /* retire */
      const out = head.x < vis.l - 220 || head.x > vis.r + 220 ||
                  head.y < vis.t - 220 || head.y > vis.b + 220;
      if (out || s.life > s.maxLife || s.pts.length > 1 && s.pts[0].x < -180){
        strands.splice(i, 1);
      }
    }

    /* — dust — */
    if (CONFIG.dust){
      for (const p of dust){
        const wa = windAngle(t, p.x, p.y);
        p.x += Math.cos(wa) * p.v * 90 * g * dt;
        p.y += Math.sin(wa) * p.v * 90 * g * dt
             + Math.sin(t * 0.7 + p.ph) * 4 * dt;
        if (p.x < vis.l - 20) p.x = vis.r + 20;
        if (p.y < vis.t - 20) p.y = vis.b + 20;
        if (p.y > vis.b + 20) p.y = vis.t - 20;
      }
    }
  }

  /* ─────────────── drawing ─────────────── */
  function prepGeom(s){
    const p = s.pts, n = p.length;
    const nx = s.nx, ny = s.ny, wd = s.wd;
    for (let i = 0; i < n; i++){
      const a = p[i === 0 ? 0 : i - 1];
      const b = p[i === n - 1 ? n - 1 : i + 1];
      let dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      const u = i / (n - 1 || 1);
      const w = s.w * Math.pow(Math.sin(Math.PI * u), 0.52) * 0.5;
      nx[i] = -dy; ny[i] = dx; wd[i] = w;
    }
    return n;
  }

  function ribbonPath(s, n, wmul){
    const p = s.pts, nx = s.nx, ny = s.ny, wd = s.wd;
    const m = wmul || 1;
    ctx.beginPath();
    for (let i = 0; i < n; i++){
      const x = p[i].x + nx[i] * wd[i] * m, y = p[i].y + ny[i] * wd[i] * m;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let i = n - 1; i >= 0; i--){
      ctx.lineTo(p[i].x - nx[i] * wd[i] * m, p[i].y - ny[i] * wd[i] * m);
    }
    ctx.closePath();
  }

  function visibleStrand(s){
    const a = s.pts[0], b = s.pts[s.pts.length - 1];
    const pad = 40;
    return (Math.min(a.x, b.x) - pad < vis.r) && (Math.max(a.x, b.x) + pad > vis.l)
        && (Math.min(a.y, b.y) - pad < vis.b) && (Math.max(a.y, b.y) + pad > vis.t);
  }

  function draw(time){
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    /* artwork layer */
    breathe = 1 + 0.007 * Math.sin(time * 0.10);
    const s = scale * breathe;
    ctx.save();
    ctx.translate(ox + parX, oy + parY);
    ctx.scale(s, s);
    if (imgReady) ctx.drawImage(img, 0, 0, IW, IH);
    else { ctx.fillStyle = "#FAF7F0"; ctx.fillRect(0, 0, IW, IH); }

    /* — hair bodies (multiply stacks browns into mass) — */
    ctx.globalCompositeOperation = "multiply";
    for (let i = 0; i < strands.length; i++){
      const st = strands[i];
      if (st.pts.length < 4 || !visibleStrand(st)) continue;
      const n = prepGeom(st);
      const fadeIn  = Math.min(1, st.life / 0.45);
      const fadeOut = Math.min(1, (st.maxLife - st.life) / 1.1);
      if (fadeOut <= 0) continue;
      const A = st.baseAlpha * fadeIn * fadeOut;
      ctx.fillStyle = st.col;
      ctx.globalAlpha = A * 0.34;                 // soft halo for depth
      ribbonPath(st, n, 1.9); ctx.fill();
      ctx.globalAlpha = A;                        // solid silky core
      ribbonPath(st, n, 1);   ctx.fill();
    }

    /* — silky highlights — */
    ctx.globalCompositeOperation = "source-over";
    for (let i = 0; i < strands.length; i++){
      const st = strands[i];
      if (!st.hl || st.pts.length < 8 || !visibleStrand(st)) continue;
      const n = st.pts.length;
      const fadeIn  = Math.min(1, st.life / 0.6);
      const fadeOut = Math.min(1, (st.maxLife - st.life) / 1.4);
      if (fadeOut <= 0) continue;

      ctx.strokeStyle = hlFG + (0.09 + 0.09 * Math.min(1, st.life)) + ")";
      ctx.lineWidth = Math.max(0.35, st.w * 0.22);
      ctx.lineCap = "round";
      ctx.beginPath();
      let first = true;
      for (let k = 2; k < n; k += 2){
        const off = st.wd[k] * 1.1;
        const x = st.pts[k].x + st.nx[k] * off;
        const y = st.pts[k].y + st.ny[k] * off;
        if (first){ ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y);
      }
      ctx.globalAlpha = st.baseAlpha * fadeIn * fadeOut * 0.9;
      ctx.stroke();
    }

    /* — dust motes — */
    if (CONFIG.dust){
      ctx.fillStyle = "rgba(255,248,234,1)";
      for (const p of dust){
        ctx.globalAlpha = p.a * (0.7 + 0.3 * Math.sin(t * 1.1 + p.ph));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    /* — screen-space atmosphere (pre-baked, single blit) — */
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    if (atmosphere) ctx.drawImage(atmosphere, 0, 0, W, H);
  }

  /* ─────────────── main loop ─────────────── */
  let last = performance.now();

  function frame(now){
    raf=null;
    if(!running||document.hidden)return;
    if(now-lastDraw>=1000/30){
      const raw=Math.min(0.05,(now-last)/1000);last=now;lastDraw=now;
      const tparX=(0.5-ptr.sx)*CONFIG.parallax*2;
      const tparY=(0.5-ptr.sy)*CONFIG.parallax*1.2;
      const k=Math.min(1,raw*3);parX+=(tparX-parX)*k;parY+=(tparY-parY)*k;
      step(raw*TIME_SCALE);draw(t);
    }
    raf=requestAnimationFrame(frame);
  }
  function schedule(){if(raf!==null)cancelAnimationFrame(raf);raf=null;if(running&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame);}}

  /* ─────────────── wiring ─────────────── */
  resize();
  seedDust();
  window.addEventListener("resize", () => { resize(); seedDust(); draw(t); },{passive:true});


  function setPaused(p){
    userPaused=p;running=!p;
    const label=p?(ar?'تشغيل حركة الخلفية':'Animer le fond'):(ar?'إيقاف حركة الخلفية مؤقتا':'Mettre le fond en pause');
    btnPause.setAttribute('aria-label',label);btnPause.title=label;btnPause.setAttribute('aria-pressed',String(p));
    btnPause.textContent=p?'▷':'Ⅱ';
    schedule();draw(t);
  }
  btnPause.addEventListener('click',()=>setPaused(running));
  motion.addEventListener('change',event=>{REDUCED=event.matches;if(REDUCED){parX=0;parY=0;setPaused(true);}});
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pagehide',()=>{if(raf!==null)cancelAnimationFrame(raf);raf=null;});
  window.addEventListener('pageshow',schedule);
  window.FlowBG={pause:()=>setPaused(true),play:()=>setPaused(false),config:CONFIG,get strands(){return strands.length;},get running(){return running;},get time(){return t;}};
  setPaused(userPaused);
}

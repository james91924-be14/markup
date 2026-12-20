// ============================================================
// stage_fx.js — v7.0 平滑防抽搐 2.5D 精靈引擎 + 常駐緋音側位 + 五時空實景
// 徹底修正「講話抽搐」：取消 145ms 硬切幀0/幀2，改為穩定表情＋180ms 柔和淡入淡出！
// ============================================================

class SpriteDirectorV7 {
  constructor() {
    this.sheets = new Map();
    this.actors = new Map();
    this.mouseX = 0.5;
    this.mouseY = 0.5;
    window.addEventListener("pointermove", (e) => {
      this.mouseX = e.clientX / Math.max(1, window.innerWidth);
      this.mouseY = e.clientY / Math.max(1, window.innerHeight);
    });
    this._loop(performance.now());
  }

  preloadAll() {
    [
      { id: "akane", sheets: 6 },
      { id: "natsu", sheets: 4 },
      { id: "mio", sheets: 4 },
      { id: "jin", sheets: 4 },
      { id: "vivian", sheets: 4 }
    ].forEach(d => this.loadChar(d.id, d.sheets));
  }

  loadChar(charId, sheetCount = 4) {
    if (this.sheets.has(charId)) return this.sheets.get(charId).promise;
    const entry = { count: sheetCount, imgs: new Array(sheetCount).fill(null), ready: false, promise: null };
    const tasks = [];
    for (let s = 1; s <= sheetCount; s++) {
      tasks.push(new Promise(resolve => {
        const img = new Image();
        img.onload = () => { entry.imgs[s - 1] = img; resolve(); };
        img.onerror = () => resolve();
        img.src = `assets/char_${charId}_s${s}.png`;
      }));
    }
    entry.promise = Promise.all(tasks).then(() => { entry.ready = true; return entry; });
    this.sheets.set(charId, entry);
    return entry.promise;
  }

  mountActor(slotId, canvas, charId) {
    const now = performance.now();
    this.actors.set(slotId, {
      canvas, charId, baseFrame: 0,
      curFrame: 0, prevFrame: 0, fadeStart: 0,
      moodFrame: -1, moodUntil: 0, speakUntil: 0,
      blinkNext: now + 2600 + Math.random() * 2600, blinkEnd: 0,
      impulse: null, impulseStart: 0, seed: Math.random() * 6.28
    });
  }

  setActorChar(slotId, charId) {
    const a = this.actors.get(slotId);
    if (!a) return;
    a.charId = charId;
    a.baseFrame = 0; a.curFrame = 0; a.prevFrame = 0;
    a.moodFrame = -1; a.moodUntil = 0; a.speakUntil = 0;
  }

  setBaseFrame(slotId, frameIdx) {
    const a = this.actors.get(slotId);
    if (a) a.baseFrame = frameIdx;
  }

  setMood(slotId, frameIdx, durationMs = 2600, impulse = null) {
    const a = this.actors.get(slotId);
    if (!a) return;
    const now = performance.now();
    a.moodFrame = frameIdx;
    a.moodUntil = durationMs > 0 ? now + durationMs : Infinity;
    if (impulse) { a.impulse = impulse; a.impulseStart = now; }
  }

  speak(slotId, durationMs = 1500, impulse = "nod") {
    const a = this.actors.get(slotId);
    if (!a) return;
    const now = performance.now();
    a.speakUntil = now + durationMs;
    if (impulse) { a.impulse = impulse; a.impulseStart = now; }
  }

  drawStatic(canvas, charId, frameIdx = 0) {
    if (!canvas) return;
    const render = (entry) => {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const sheetIdx = Math.floor(frameIdx / 4);
      const quad = frameIdx % 4;
      const img = entry && (entry.imgs[sheetIdx] || entry.imgs[0]);
      if (!img) return;
      const qw = img.naturalWidth / 2, qh = img.naturalHeight / 2;
      ctx.drawImage(img, (quad % 2) * qw, Math.floor(quad / 2) * qh, qw, qh, 0, 0, canvas.width, canvas.height);
    };
    const e = this.sheets.get(charId);
    if (e && e.ready) render(e);
    else this.loadChar(charId, charId === "akane" ? 6 : 4).then(render);
  }

  _pickFrame(a, now) {
    if (a.moodFrame >= 0 && now < a.moodUntil) return a.moodFrame;
    if (a.baseFrame !== 0) return a.baseFrame;
    // Steady frame 2 while speaking (NO twitchy 145ms rapid alternation!)
    if (now < a.speakUntil) return 2;
    if (now < a.blinkEnd) return 1;
    if (now >= a.blinkNext) {
      a.blinkEnd = now + 135;
      a.blinkNext = now + 3200 + Math.random() * 2800;
      return 1;
    }
    return 0;
  }

  _drawQuad(ctx, entry, fIdx, W, H, alpha) {
    const sheetIdx = Math.floor(fIdx / 4);
    const quad = fIdx % 4;
    const img = entry.imgs[sheetIdx] || entry.imgs[0];
    if (!img) return;
    const qw = img.naturalWidth / 2, qh = img.naturalHeight / 2;
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, (quad % 2) * qw, Math.floor(quad / 2) * qh, qw, qh, -W / 2, -H, W, H);
  }

  _loop(ts) {
    this.actors.forEach((a) => {
      const entry = this.sheets.get(a.charId);
      if (!entry || !a.canvas) return;
      const target = this._pickFrame(a, ts);
      if (target !== a.curFrame) {
        a.prevFrame = a.curFrame;
        a.curFrame = target;
        a.fadeStart = ts;
      }

      const ctx = a.canvas.getContext("2d");
      const W = a.canvas.width, H = a.canvas.height;
      ctx.clearRect(0, 0, W, H);

      const t = ts * 0.001 + a.seed;
      const breathe = Math.sin(t * 1.75) * 0.009;
      const sway = Math.sin(t * 0.75) * 0.004;
      const speakBob = (ts < a.speakUntil) ? Math.abs(Math.sin(t * 7.5)) * -3.0 : 0;
      const px = (this.mouseX - 0.5) * 6;
      const py = (this.mouseY - 0.5) * 2.5 + speakBob;
      let dx = px, dy = py, sc = 1.0;

      if (a.impulse && ts - a.impulseStart < 420) {
        const p = (ts - a.impulseStart) / 420;
        const env = 1 - p;
        if (a.impulse === "lunge") { sc = 1 + Math.sin(p * Math.PI) * 0.06; dy += Math.sin(p * Math.PI) * 8; }
        else if (a.impulse === "recoil") { dx += Math.sin(p * Math.PI * 7) * 11 * env; }
        else if (a.impulse === "nod") { dy -= Math.sin(p * Math.PI) * 5; }
      }

      ctx.save();
      ctx.translate(W / 2 + dx, H + dy);
      ctx.rotate(sway);
      ctx.scale(sc, sc + breathe);

      // Smooth 180ms crossfade between poses (unless blinking, which is crisp!)
      const isBlink = (a.curFrame === 1 || a.prevFrame === 1);
      const fadeDur = isBlink ? 40 : 180;
      const progress = Math.min(1, (ts - a.fadeStart) / fadeDur);
      if (progress < 1 && a.prevFrame !== a.curFrame) {
        this._drawQuad(ctx, entry, a.prevFrame, W, H, 1 - progress);
        this._drawQuad(ctx, entry, a.curFrame, W, H, progress);
      } else {
        this._drawQuad(ctx, entry, a.curFrame, W, H, 1.0);
      }
      ctx.restore();
    });
    requestAnimationFrame((t) => this._loop(t));
  }
}

class VaultRoomRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.bgs = {};
    const bgMap = {
      vault: "assets/bg_vault07.jpg",
      corrupt: "assets/bg_vault07_corrupt.jpg",
      crime: "assets/bg_crime_studio.jpg",
      freeport: "assets/bg_freeport.jpg",
      abyss: "assets/bg_abyss_emet.jpg"
    };
    Object.entries(bgMap).forEach(([k, src]) => { const im = new Image(); im.src = src; this.bgs[k] = im; });
    this.rainOverlay = new Image(); this.rainOverlay.src = "assets/vfx_rain_ash.png";
    this.currentScene = "vault";
    this.weather = "none";
    this.corruptionLevel = 0;

    this.frameRects = [
      { id: "natsu",  x: 0.302, y: 0.515, w: 0.036, h: 0.112 },
      { id: "mio",    x: 0.386, y: 0.506, w: 0.044, h: 0.122 },
      { id: "akane",  x: 0.476, y: 0.494, w: 0.048, h: 0.138 },
      { id: "jin",    x: 0.571, y: 0.506, w: 0.044, h: 0.122 },
      { id: "vivian", x: 0.662, y: 0.515, w: 0.036, h: 0.112 }
    ];
    this.memorials = new Map();
    ["natsu", "mio", "jin", "vivian", "akane"].forEach(cid => {
      const im = new Image(); im.src = `assets/memorial_${cid}.png`; this.memorials.set(cid, im);
    });
    this.defeatedSet = new Set();

    this.motes = [];
    for (let i = 0; i < 42; i++) {
      this.motes.push({ x: Math.random(), y: Math.random(), r: 0.9 + Math.random() * 1.8,
        vx: (Math.random() - 0.5) * 0.00016, vy: -0.00012 - Math.random() * 0.00022, a: 0.14 + Math.random() * 0.32 });
    }
    this.resize();
    window.addEventListener("resize", () => this.resize());
    window.addEventListener("orientationchange", () => setTimeout(() => this.resize(), 160));
    document.addEventListener("fullscreenchange", () => setTimeout(() => this.resize(), 80));
    document.addEventListener("webkitfullscreenchange", () => setTimeout(() => this.resize(), 80));
    this._loop(performance.now());
  }

  resize() { this.canvas.width = window.innerWidth; this.canvas.height = window.innerHeight; }
  setScene(sceneKey, weather = "none") { this.currentScene = this.bgs[sceneKey] ? sceneKey : "vault"; this.weather = weather; }
  setCorruptionLevel(n) { this.corruptionLevel = n; }
  markDefeated(charId) { this.defeatedSet.add(charId); }
  resetDefeated() { this.defeatedSet.clear(); this.currentScene = "vault"; this.weather = "none"; this.corruptionLevel = 0; }

  _loop(ts) {
    const ctx = this.ctx, W = this.canvas.width, H = this.canvas.height;
    ctx.clearRect(0, 0, W, H);
    const bg = this.bgs[this.currentScene] || this.bgs.vault;
    if (bg && bg.complete && bg.naturalWidth > 0) {
      const rBg = bg.naturalWidth / bg.naturalHeight, rCan = W / H;
      let drawW, drawH, ox, oy;
      if (rCan > rBg) { drawW = W; drawH = W / rBg; ox = 0; oy = (H - drawH) * 0.28; }
      else { drawH = H; drawW = H * rBg; ox = (W - drawW) / 2; oy = 0; }
      ctx.drawImage(bg, ox, oy, drawW, drawH);

      if (this.currentScene === "vault" || this.currentScene === "corrupt") {
        this.frameRects.forEach(fr => {
          if (!this.defeatedSet.has(fr.id)) return;
          const mImg = this.memorials.get(fr.id);
          if (mImg && mImg.complete && mImg.naturalWidth > 0) {
            ctx.save(); ctx.globalAlpha = 0.88;
            ctx.drawImage(mImg, ox + fr.x * drawW, oy + fr.y * drawH, fr.w * drawW, fr.h * drawH);
            ctx.restore();
          }
        });
      }
    } else {
      ctx.fillStyle = "#0E1015"; ctx.fillRect(0, 0, W, H);
    }

    if (this.weather === "rain" && this.rainOverlay.complete && this.rainOverlay.naturalWidth > 0) {
      const shiftY = (ts * 0.16) % H, shiftX = -(ts * 0.045) % W;
      ctx.save(); ctx.globalAlpha = 0.58;
      ctx.drawImage(this.rainOverlay, shiftX, shiftY - H, W, H);
      ctx.drawImage(this.rainOverlay, shiftX, shiftY, W, H);
      ctx.drawImage(this.rainOverlay, shiftX + W, shiftY - H, W, H);
      ctx.drawImage(this.rainOverlay, shiftX + W, shiftY, W, H);
      ctx.restore();
      if (this.currentScene === "crime" && Math.random() < 0.004) {
        ctx.fillStyle = "rgba(242, 236, 228, 0.18)"; ctx.fillRect(0, 0, W, H);
      }
    }

    const vig = ctx.createRadialGradient(W * 0.5, H * 0.34, Math.min(W, H) * 0.14, W * 0.5, H * 0.42, Math.max(W, H) * 0.68);
    vig.addColorStop(0, "rgba(0,0,0,0.05)"); vig.addColorStop(0.55, "rgba(7,9,13,0.40)"); vig.addColorStop(1, "rgba(4,5,8,0.86)");
    ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);

    const isCorrupt = this.currentScene === "corrupt" || this.currentScene === "abyss";
    this.motes.forEach(m => {
      m.x += m.vx; m.y += m.vy;
      if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
      if (m.x < -0.05) m.x = 1.05; if (m.x > 1.05) m.x = -0.05;
      const d = Math.abs(m.x - 0.5), vis = Math.max(0, 1 - d * 2.1) * m.a;
      if (vis > 0.01) {
        ctx.fillStyle = (isCorrupt || this.corruptionLevel >= 2) && Math.random() < 0.25
          ? `rgba(214, 51, 72, ${vis * 1.4})` : `rgba(242, 236, 228, ${vis})`;
        ctx.beginPath(); ctx.arc(m.x * W, m.y * H, m.r, 0, Math.PI * 2); ctx.fill();
      }
    });
    requestAnimationFrame((t) => this._loop(t));
  }
}

class DeskWaveEngine {
  constructor(canvas) {
    this.canvas = canvas; this.ctx = canvas.getContext("2d");
    this.agitation = 1.0; this.dead = false;
    this._loop(performance.now());
  }
  _loop(ts) {
    const ctx = this.ctx, W = this.canvas.width, H = this.canvas.height;
    ctx.fillStyle = "#080A0E"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(242, 236, 228, 0.07)"; ctx.lineWidth = 1;
    for (let x = 16; x < W; x += 16) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 16; y < H; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = "#D63348"; ctx.lineWidth = 2.4; ctx.beginPath();
    for (let x = 0; x < W; x += 2) {
      const env = Math.sin((x / W) * Math.PI), amp = this.dead ? 0 : (18 * this.agitation * env);
      const y = H / 2 + Math.sin(x * 0.10 + ts * 0.008 * this.agitation) * amp + Math.sin(x * 0.25 - ts * 0.016) * (amp * 0.48);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    requestAnimationFrame((t) => this._loop(t));
  }
}

window.spriteDirector = new SpriteDirectorV7();
window.VaultRoomRenderer = VaultRoomRenderer;
window.DeskWaveEngine = DeskWaveEngine;

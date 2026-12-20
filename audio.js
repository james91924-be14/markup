// ============================================================
// audio.js — 《溢價 MARKUP》v10.7 完整原聲帶 OST × 自動壓低混音 × 加長版特殊音效引擎
// 100% 相容本機 file:// 雙擊離線執行（純 HTML5 Audio BGM ＋ Web Audio SFX 獨立雙匯流排）
// 內建 6 首原聲帶自動淡入淡出、成就／迷因音效觸發時智慧壓低 BGM（Auto-Ducking），
// 以及全面加長強化的 Rickroll（9.6s）、貝多芬命運（4s）、大悲咒電音（5.4s）、木魚（3.2s）與卍解防毒！
// ============================================================

class MemeVirusAudioEngine {
  constructor() {
    this.ctx = null;
    this.sfxBus = null;
    this.specialBus = null;
    this.muted = false;
    this.uvOsc = null;
    this.lastHoverAt = 0;
    this.lastQuillAt = 0;

    // Load saved audio preferences
    const prefs = this._loadPrefs();
    this.bgmVolume = prefs.bgmVolume;
    this.sfxVolume = prefs.sfxVolume;
    this.muted = prefs.muted;

    // 6-Track Original Soundtrack Registry
    this.TRACKS = {
      theme:  { id: "theme",  num: "01", title: "Zero Three Thirty-Three",  zh: "主題曲 · 凌晨三點三十三",   scene: "標題主頁 / True End",       mood: "暗黑工業 Glitch-Noir 人聲主題曲", src: "assets/bgm/bgm_01_theme.mp3",  gain: 0.92 },
      cellar: { id: "cellar", num: "02", title: "Unsettled Accounts",       zh: "地窖日常 · 未結清的帳冊",   scene: "生死狀 / 序章 / 環顧地窖",  mood: "慢板黑色爵士 × 潮濕地窖環境音",    src: "assets/bgm/bgm_02_cellar.mp3", gain: 0.95 },
      duel:   { id: "duel",   num: "03", title: "The Final Counterbid",     zh: "拍賣心理戰 · 最後反制加碼", scene: "第一～四席對決 / UV 驗畫",  mood: "冷調暗黑電氣搖擺 × 博弈壓迫感",    src: "assets/bgm/bgm_03_duel.mp3",   gain: 0.90 },
      virus:  { id: "virus",  num: "04", title: "Endless Scroll",           zh: "病毒騎臉 · 無盡廢片迴圈",   scene: "90 年代病毒入侵 / 混沌惡搞", mood: "高能量 8-bit 故障電子 × 迷因狂潮", src: "assets/bgm/bgm_04_virus.mp3",  gain: 0.85 },
      knife:  { id: "knife",  num: "05", title: "Weight of the Blade",      zh: "真刀時刻 · 刀鋒與兩罐咖啡", scene: "半血真刀 / 幕間咖啡 / Bad End", mood: "極簡哀傷柔音鋼琴 × 雨夜留白",  src: "assets/bgm/bgm_05_knife.mp3",  gain: 1.00 },
      boss:   { id: "boss",   num: "06", title: "一槌，叫做自由",            zh: "終局審判 · 打卡下班之戰",   scene: "第五席（緋音 × 0x_NULL）",  mood: "高燃工業故障搖滾 × 雙人聲對決",    src: "assets/bgm/bgm_06_boss.mp3",   gain: 0.88 }
    };

    // Dual-deck HTML5 Audio players for silky crossfade (100% file:// safe!)
    this.decks = {};
    Object.values(this.TRACKS).forEach(tr => {
      const a = new Audio();
      a.src = tr.src;
      a.loop = true;
      a.preload = "auto";
      a.volume = 0;
      this.decks[tr.id] = { audio: a, fadeLevel: 0, targetFade: 0, fadeRate: 1.2 };
    });

    this.currentBgmKey = null;
    this.pendingBgmKey = "theme";
    this.unlocked = false;

    // Smart Auto-Ducking state (0.04..1.0)
    this.duckFactor = 1.0;
    this.duckTarget = 1.0;
    this.duckUntil = 0;
    this.duckReleaseRate = 1.1;

    // UI update callback (wired by game.js)
    this.onAudioStateChange = null;

    // 30fps lightweight volume envelope loop for crossfade + smooth auto-ducking
    this._lastEnvTs = performance.now();
    this._envTimer = setInterval(() => this._tickBgmEnvelope(), 33);

    // Auto-unlock audio on first real user gesture
    const unlockHandler = () => {
      if (this.unlocked) return;
      this.unlocked = true;
      this.ensure();
      if (this.pendingBgmKey && !this.muted) {
        const key = this.pendingBgmKey;
        this.playBgm(key, 900);
      }
      this._notifyState();
    };
    ["pointerdown", "keydown", "click"].forEach(ev => {
      window.addEventListener(ev, unlockHandler, { passive: true });
    });
  }

  _loadPrefs() {
    try {
      const raw = localStorage.getItem("MARKUP_V107_AUDIO_PREFS");
      if (raw) {
        const p = JSON.parse(raw);
        return {
          bgmVolume: typeof p.bgmVolume === "number" ? Math.max(0, Math.min(1, p.bgmVolume)) : 0.48,
          sfxVolume: typeof p.sfxVolume === "number" ? Math.max(0, Math.min(1, p.sfxVolume)) : 0.88,
          muted: !!p.muted
        };
      }
    } catch (e) {}
    return { bgmVolume: 0.48, sfxVolume: 0.88, muted: false };
  }

  _savePrefs() {
    try {
      localStorage.setItem("MARKUP_V107_AUDIO_PREFS", JSON.stringify({
        bgmVolume: this.bgmVolume,
        sfxVolume: this.sfxVolume,
        muted: this.muted
      }));
    } catch (e) {}
  }

  _notifyState() {
    if (typeof this.onAudioStateChange === "function") {
      this.onAudioStateChange({
        muted: this.muted,
        unlocked: this.unlocked,
        bgmVolume: this.bgmVolume,
        sfxVolume: this.sfxVolume,
        currentTrack: this.TRACKS[this.currentBgmKey || this.pendingBgmKey] || null,
        isPlaying: !!this.currentBgmKey && !this.muted && this.unlocked
      });
    }
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        this.sfxBus = this.ctx.createGain();
        this.sfxBus.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
        this.sfxBus.connect(this.ctx.destination);
        this._resetSpecialBus();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }

  _resetSpecialBus() {
    if (!this.ctx || !this.sfxBus) return;
    if (this.specialBus) {
      try {
        this.specialBus.gain.cancelScheduledValues(this.ctx.currentTime);
        this.specialBus.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.04);
      } catch (e) {}
    }
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(1.0, this.ctx.currentTime);
    g.connect(this.sfxBus);
    this.specialBus = g;
    return g;
  }

  stopSpecialSfx() {
    if (this.ctx && this.specialBus) {
      try {
        const now = this.ctx.currentTime;
        this.specialBus.gain.cancelScheduledValues(now);
        this.specialBus.gain.setValueAtTime(this.specialBus.gain.value, now);
        this.specialBus.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      } catch (e) {}
      this.specialBus = null;
    }
    // Gently release BGM ducking when special gag modal is closed early
    this.duckUntil = 0;
    this.duckTarget = 1.0;
  }

  _out(special = false) {
    if (special) {
      if (!this.specialBus) this._resetSpecialBus();
      return this.specialBus || this.sfxBus || this.ctx.destination;
    }
    return this.sfxBus || this.ctx.destination;
  }

  // ==================== 6-Track OST Player + Smart Auto-Ducking ====================
  // Preload & warm-buffer all 6 OST tracks during Opening Elevator Gate so first-run audio has ZERO delay!
  preloadAllTracks(onProgress) {
    const keys = Object.keys(this.decks);
    let done = 0;
    const total = keys.length;
    return Promise.all(keys.map(k => new Promise((resolve) => {
      const a = this.decks[k].audio;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        done++;
        if (onProgress) onProgress(done, total, this.TRACKS[k].title);
        resolve();
      };
      if (a.readyState >= 3) { finish(); return; }
      const tmo = setTimeout(finish, 3800); // Safety cap so file:// never hangs
      const onReady = () => { clearTimeout(tmo); a.removeEventListener("canplaythrough", onReady); a.removeEventListener("loadeddata", onReady); a.removeEventListener("error", onReady); finish(); };
      a.addEventListener("canplaythrough", onReady, { once: true });
      a.addEventListener("loadeddata", onReady, { once: true });
      a.addEventListener("error", onReady, { once: true });
      try { a.load(); } catch (e) { finish(); }
    })));
  }

  enterFromGate(silent = false) {
    this.unlocked = true;
    if (silent) {
      this.muted = true;
      this._savePrefs();
      this._notifyState();
      return;
    }
    this.muted = false;
    this.ensure();
    if (this.ctx && this.sfxBus) this.sfxBus.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.02);
    this._savePrefs();
    this.playIronDoor();
    this.playBgm("theme", 650, true);
  }

  playBgm(key, fadeMs = 950, restart = false, startAtSec = null) {
    if (!this.TRACKS[key]) return;
    this.pendingBgmKey = key;
    if (this.muted) {
      this.currentBgmKey = key;
      this._notifyState();
      return;
    }
    const hasCustomStart = (typeof startAtSec === "number" && startAtSec >= 0);
    if (this.currentBgmKey === key && !restart && !hasCustomStart) {
      const dk = this.decks[key];
      if (dk.audio.paused && this.unlocked) {
        dk.audio.play().catch(() => {});
      }
      dk.targetFade = 1.0;
      dk.fadeRate = 1000 / Math.max(120, fadeMs);
      this._notifyState();
      return;
    }

    const rate = 1000 / Math.max(120, fadeMs);
    Object.entries(this.decks).forEach(([k, dk]) => {
      if (k === key) {
        if (hasCustomStart) {
          try { dk.audio.currentTime = startAtSec; } catch (e) {}
          dk.fadeLevel = Math.max(dk.fadeLevel, 0.25);
        } else if (restart) {
          try { dk.audio.currentTime = 0; } catch (e) {}
        }
        dk.targetFade = 1.0;
        dk.fadeRate = rate;
        if (this.unlocked) {
          dk.audio.play().catch(() => {});
        }
      } else {
        dk.targetFade = 0;
        dk.fadeRate = rate * 1.15;
      }
    });
    this.currentBgmKey = key;
    this._notifyState();
  }

  stopBgm(fadeMs = 450) {
    const rate = 1000 / Math.max(80, fadeMs);
    Object.values(this.decks).forEach(dk => {
      dk.targetFade = 0;
      dk.fadeRate = rate;
    });
    this.currentBgmKey = null;
    this._notifyState();
  }

  hardCutBgm() {
    Object.values(this.decks).forEach(dk => {
      dk.targetFade = 0;
      dk.fadeLevel = 0;
      dk.audio.volume = 0;
      try { dk.audio.pause(); } catch (e) {}
    });
    this.currentBgmKey = null;
    this._notifyState();
  }

  // Automatically ducks BGM volume when special achievement/meme SFX plays, then smoothly restores!
  duckBgm(targetFactor = 0.12, holdMs = 2800, releaseMs = 950) {
    const now = performance.now();
    const until = now + holdMs;
    if (until > this.duckUntil) this.duckUntil = until;
    if (targetFactor < this.duckTarget || now >= this.duckUntil - holdMs + 50) {
      this.duckTarget = Math.min(this.duckTarget, targetFactor);
    }
    this.duckReleaseRate = 1000 / Math.max(200, releaseMs);
  }

  setBgmVolume(v) {
    this.bgmVolume = Math.max(0, Math.min(1, Number(v)));
    if (this.bgmVolume > 0 && this.muted) {
      this.muted = false;
      if (this.pendingBgmKey) this.playBgm(this.pendingBgmKey, 400);
    }
    this._savePrefs();
    this._notifyState();
  }

  setSfxVolume(v) {
    this.sfxVolume = Math.max(0, Math.min(1, Number(v)));
    if (this.ctx && this.sfxBus) {
      this.sfxBus.gain.setTargetAtTime(this.muted ? 0 : this.sfxVolume, this.ctx.currentTime, 0.03);
    }
    this._savePrefs();
    this._notifyState();
  }

  toggleMute() {
    this.muted = !this.muted;
    this.unlocked = true;
    if (this.muted) {
      this.stopUvHum();
      this.stopSpecialSfx();
      Object.values(this.decks).forEach(dk => {
        dk.audio.volume = 0;
        try { dk.audio.pause(); } catch (e) {}
      });
      if (this.ctx && this.sfxBus) this.sfxBus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
    } else {
      this.ensure();
      if (this.ctx && this.sfxBus) this.sfxBus.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.03);
      if (this.pendingBgmKey) this.playBgm(this.pendingBgmKey, 500);
    }
    this._savePrefs();
    this._notifyState();
    return this.muted;
  }

  _tickBgmEnvelope() {
    const now = performance.now();
    const dt = Math.min(0.1, (now - this._lastEnvTs) / 1000);
    this._lastEnvTs = now;

    // Update auto-ducking factor
    if (now < this.duckUntil) {
      // Fast smooth attack down to duckTarget
      this.duckFactor += (this.duckTarget - this.duckFactor) * Math.min(1, dt * 14);
    } else {
      this.duckTarget = 1.0;
      this.duckFactor = Math.min(1.0, this.duckFactor + dt * this.duckReleaseRate);
    }

    // Update each deck volume
    Object.entries(this.decks).forEach(([k, dk]) => {
      if (this.muted) {
        dk.audio.volume = 0;
        return;
      }
      if (dk.fadeLevel < dk.targetFade) {
        dk.fadeLevel = Math.min(dk.targetFade, dk.fadeLevel + dt * dk.fadeRate);
      } else if (dk.fadeLevel > dk.targetFade) {
        dk.fadeLevel = Math.max(dk.targetFade, dk.fadeLevel - dt * dk.fadeRate);
        if (dk.fadeLevel <= 0.002 && dk.targetFade === 0 && !dk.audio.paused) {
          dk.fadeLevel = 0;
          try { dk.audio.pause(); } catch (e) {}
        }
      }
      const trackGain = this.TRACKS[k].gain || 1.0;
      dk.audio.volume = Math.max(0, Math.min(1, dk.fadeLevel * this.bgmVolume * trackGain * this.duckFactor));
    });
  }

  // Backward-compatible aliases (old oscillator drone replaced by real 6-track OST!)
  startDrone() { /* Replaced by 6-track OST */ }
  stopDrone() { /* Replaced by 6-track OST */ }

  // ==================== Subtle UI & Tactile Foley SFX ====================
  playUiHover() {
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 65) return;
    this.lastHoverAt = nowMs;
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(880, now); o.frequency.exponentialRampToValueAtTime(1180, now + 0.024);
    g.gain.setValueAtTime(0.024, now); g.gain.exponentialRampToValueAtTime(0.0008, now + 0.028);
    o.connect(g); g.connect(this._out()); o.start(now); o.stop(now + 0.03);
  }

  playUiClick() {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(520, now); o.frequency.exponentialRampToValueAtTime(220, now + 0.045);
    g.gain.setValueAtTime(0.10, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    o.connect(g); g.connect(this._out()); o.start(now); o.stop(now + 0.055);
  }

  playQuillWrite() {
    const nowMs = performance.now();
    if (nowMs - this.lastQuillAt < 85) return;
    this.lastQuillAt = nowMs;
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime, len = Math.floor(ctx.sampleRate * 0.05);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.setValueAtTime(3200 + Math.random() * 600, now);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.075, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    src.connect(f); f.connect(g); g.connect(this._out()); src.start(now);
  }

  playWaxSeal() {
    const ctx = this.ensure(); if (!ctx) return;
    this.duckBgm(0.26, 1900, 750);
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.28);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.1));
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.setValueAtTime(2400, now);
    const sg = ctx.createGain(); sg.gain.setValueAtTime(0.14, now); sg.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    src.connect(f); f.connect(sg); sg.connect(this._out()); src.start(now);
    setTimeout(() => this.playStampThud(), 80);
    [146.83, 220.0, 293.66].forEach((freq, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = i === 0 ? "sine" : "triangle"; o.frequency.setValueAtTime(freq, now + 0.09);
      g.gain.setValueAtTime(0.17 / (i + 1), now + 0.09); g.gain.exponentialRampToValueAtTime(0.0008, now + 1.85);
      o.connect(g); g.connect(this._out()); o.start(now + 0.09); o.stop(now + 1.9);
    });
  }

  playCandleLight() {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(280, now); o.frequency.exponentialRampToValueAtTime(760, now + 0.16);
    g.gain.setValueAtTime(0.09, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
    o.connect(g); g.connect(this._out()); o.start(now); o.stop(now + 0.21);
  }

  playCandleBlow() {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime, len = Math.floor(ctx.sampleRate * 0.20);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.setValueAtTime(950, now);
    f.frequency.exponentialRampToValueAtTime(320, now + 0.19);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.17, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
    src.connect(f); f.connect(g); g.connect(this._out()); src.start(now);
  }

  playCardDeal(count = 3) {
    for (let i = 0; i < count; i++) setTimeout(() => this.playPaperRustle(), i * 115);
  }

  playCardHover() {
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 70) return;
    this.lastHoverAt = nowMs;
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(640, now); o.frequency.exponentialRampToValueAtTime(920, now + 0.032);
    g.gain.setValueAtTime(0.035, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
    o.connect(g); g.connect(this._out()); o.start(now); o.stop(now + 0.04);
  }

  playMindCrack(isFull = false) {
    const ctx = this.ensure(); if (!ctx) return;
    if (isFull) this.duckBgm(0.22, 1800, 700);
    const now = ctx.currentTime;
    const notes = isFull ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [698.46, 932.33];
    notes.forEach((freq, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(freq, now + i * 0.08);
      const dur = isFull ? 1.15 : 0.38;
      g.gain.setValueAtTime(isFull ? 0.16 : 0.12, now + i * 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + dur);
      o.connect(g); g.connect(this._out()); o.start(now + i * 0.08); o.stop(now + i * 0.08 + dur + 0.04);
    });
  }

  playBubblePop() {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(420, now); o.frequency.exponentialRampToValueAtTime(840, now + 0.07);
    g.gain.setValueAtTime(0.09, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    o.connect(g); g.connect(this._out()); o.start(now); o.stop(now + 0.085);
  }

  playMemePop() {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    [[660, 0], [990, 0.07], [1320, 0.14]].forEach(([f, off]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(f, now + off);
      g.gain.setValueAtTime(0.075, now + off); g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.22);
      o.connect(g); g.connect(this._out()); o.start(now + off); o.stop(now + off + 0.24);
    });
  }

  // ==================== 加長強化版・特殊成就＆迷因招牌音效（自動壓低 BGM！） ====================

  // 1. 喜劇雙敲 Ba-dum-Tsssss!（約 1.4 秒，壓低 BGM 至 24%）
  playComicRimshot() {
    const ctx = this.ensure(); if (!ctx) return;
    this.duckBgm(0.24, 1550, 650);
    const now = ctx.currentTime, out = this._out();
    [[230, 0.0], [155, 0.16]].forEach(([freq, t]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(freq, now + t);
      o.frequency.exponentialRampToValueAtTime(62, now + t + 0.13);
      g.gain.setValueAtTime(0.32, now + t); g.gain.exponentialRampToValueAtTime(0.001, now + t + 0.14);
      o.connect(g); g.connect(out); o.start(now + t); o.stop(now + t + 0.15);
    });
    // Crisp prolonged crash cymbal shimmer (0.95s decay!)
    const len = Math.floor(ctx.sampleRate * 0.98);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.28));
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.setValueAtTime(4800, now + 0.34);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.22, now + 0.34); g.gain.exponentialRampToValueAtTime(0.0008, now + 1.32);
    src.connect(f); f.connect(g); g.connect(out); src.start(now + 0.34);
  }

  // 2. 過關凱旋號角和弦（約 2.6 秒，壓低 BGM 至 18%）
  playVictoryFanfare() {
    const ctx = this.ensure(); if (!ctx) return;
    this.duckBgm(0.18, 2800, 850);
    const now = ctx.currentTime, out = this._out();
    const seq = [[392.0, 0.0, 0.22], [493.88, 0.14, 0.22], [587.33, 0.28, 0.22], [783.99, 0.44, 1.9], [587.33, 0.44, 1.9], [392.0, 0.44, 1.9]];
    seq.forEach(([f, t, dur], idx) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = idx >= 3 ? "triangle" : "sine"; o.frequency.setValueAtTime(f, now + t);
      g.gain.setValueAtTime(idx >= 3 ? 0.14 : 0.17, now + t);
      g.gain.exponentialRampToValueAtTime(0.0008, now + t + dur);
      o.connect(g); g.connect(out); o.start(now + t); o.stop(now + t + dur + 0.05);
    });
  }

  // 3. Bad End 深淵喪鐘長鳴（約 4.0 秒，壓低 BGM 至 12%）
  playBadEndToll() {
    const ctx = this.ensure(); if (!ctx) return;
    this.duckBgm(0.12, 4200, 1200);
    const now = ctx.currentTime, out = this._out();
    [0.0, 1.45].forEach((off, strike) => {
      [110, 130.81, 164.81, 220].forEach((f, idx) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = idx === 0 ? "sine" : "triangle";
        o.frequency.setValueAtTime(f, now + off);
        o.frequency.exponentialRampToValueAtTime(f * 0.96, now + off + 2.4);
        const amp = (strike === 0 ? 0.20 : 0.15) / (idx + 1);
        g.gain.setValueAtTime(amp, now + off);
        g.gain.exponentialRampToValueAtTime(0.0006, now + off + 2.5);
        o.connect(g); g.connect(out); o.start(now + off); o.stop(now + off + 2.55);
      });
    });
  }

  // 4. 半血驟停真刀（直接瞬間切斷 BGM 營造死寂！）
  playKnifeSilence() {
    this.hardCutBgm();
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(920, now); o.frequency.exponentialRampToValueAtTime(78, now + 0.28);
    g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    o.connect(g); g.connect(this._out()); o.start(now); o.stop(now + 0.34);
  }

  playWin98Error() {
    const ctx = this.ensure(); if (!ctx) return;
    this.duckBgm(0.35, 950, 450);
    const now = ctx.currentTime;
    [311.13, 466.16].forEach((freq, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(freq, now + i * 0.03);
      g.gain.setValueAtTime(0.26, now + i * 0.03); g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      o.connect(g); g.connect(this._out()); o.start(now + i * 0.03); o.stop(now + 0.58);
    });
  }

  playVirusAlarm() {
    const ctx = this.ensure(); if (!ctx) return;
    this.duckBgm(0.30, 1400, 500);
    const now = ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.20, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(620, t); o.frequency.linearRampToValueAtTime(1020, t + 0.15);
      g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.connect(g); g.connect(this._out()); o.start(t); o.stop(t + 0.19);
    }
  }

  // 5. 功德歸零・加長連敲木魚＋古寺銅磬（約 3.2 秒，壓低 BGM 至 10%）
  playWoodenFish() {
    const ctx = this.ensure(); if (!ctx) return;
    this.duckBgm(0.10, 3400, 900);
    const now = ctx.currentTime, out = this._out(true);
    // 9 accelerating wooden fish taps!
    const taps = [0.00, 0.24, 0.48, 0.70, 0.90, 1.08, 1.24, 1.38, 1.50];
    taps.forEach((off, idx) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine";
      const baseF = 840 + (idx % 2) * 35;
      o.frequency.setValueAtTime(baseF, now + off);
      o.frequency.exponentialRampToValueAtTime(490, now + off + 0.085);
      g.gain.setValueAtTime(0.34, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.11);
      o.connect(g); g.connect(out); o.start(now + off); o.stop(now + off + 0.12);
    });
    // Solemn resonant bronze temple chime "咚～～～" at 1.72s!
    [528, 1056, 1592].forEach((freq, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(freq, now + 1.72);
      g.gain.setValueAtTime(0.24 / (i + 1), now + 1.72);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 3.45);
      o.connect(g); g.connect(out); o.start(now + 1.72); o.stop(now + 3.5);
    });
  }

  // 6. 卍解・紅木槌物理防毒（約 2.8 秒蓄力＋爆砸 CRT＋電流嘶嘶，壓低 BGM 至 7%）
  playBankaiSlash() {
    const ctx = this.ensure(); if (!ctx) return;
    this.duckBgm(0.07, 3000, 900);
    const now = ctx.currentTime, out = this._out();
    // Phase 1: Anime Bankai aura charge swell (0.0 -> 0.42s)
    const chg = ctx.createOscillator(), cg = ctx.createGain();
    chg.type = "sawtooth";
    chg.frequency.setValueAtTime(140, now);
    chg.frequency.exponentialRampToValueAtTime(1450, now + 0.42);
    cg.gain.setValueAtTime(0.02, now);
    cg.gain.linearRampToValueAtTime(0.22, now + 0.40);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    chg.connect(cg); cg.connect(out); chg.start(now); chg.stop(now + 0.48);

    // Phase 2: Thunderous gavel impact + CRT glass explosion at 0.44s!
    setTimeout(() => {
      this.playGlassShatter();
      const c2 = this.ensure(); if (!c2) return;
      const t = c2.currentTime;
      const sl = c2.createOscillator(), sg = c2.createGain();
      sl.type = "sawtooth"; sl.frequency.setValueAtTime(1350, t); sl.frequency.exponentialRampToValueAtTime(42, t + 0.72);
      sg.gain.setValueAtTime(0.30, t); sg.gain.exponentialRampToValueAtTime(0.001, t + 0.78);
      sl.connect(sg); sg.connect(this._out()); sl.start(t); sl.stop(t + 0.80);

      // Electric CRT short-circuit crackle tail (0.5s -> 2.1s)
      const len = Math.floor(c2.sampleRate * 1.45);
      const buf = c2.createBuffer(1, len, c2.sampleRate), ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() < 0.08 ? (Math.random() * 2 - 1) : 0) * Math.exp(-i / (c2.sampleRate * 0.55));
      const src = c2.createBufferSource(); src.buffer = buf;
      const ng = c2.createGain(); ng.gain.setValueAtTime(0.24, t + 0.35); ng.gain.exponentialRampToValueAtTime(0.001, t + 1.80);
      src.connect(ng); ng.connect(this._out()); src.start(t + 0.35);
    }, 430);
  }

  // 7. 深夜心動 心動豎琴閃耀（約 2.9 秒，壓低 BGM 至 22%）
  playRomanceShimmer() {
    const ctx = this.ensure(); if (!ctx) return;
    this.duckBgm(0.22, 3100, 900);
    const now = ctx.currentTime, out = this._out();
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98, 2093.0];
    notes.forEach((f, idx) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(f, now + idx * 0.11);
      g.gain.setValueAtTime(0.14, now + idx * 0.11);
      g.gain.exponentialRampToValueAtTime(0.0006, now + idx * 0.11 + 1.65);
      o.connect(g); g.connect(out); o.start(now + idx * 0.11); o.stop(now + idx * 0.11 + 1.7);
    });
  }

  // 8. 貝多芬《命運交響曲》完整雙樂句敲鐵門（約 4.0 秒，壓低 BGM 至 8%）
  playBeethoven() {
    const ctx = this.ensure(); if (!ctx) return;
    this.duckBgm(0.08, 4200, 1000);
    const now = ctx.currentTime, out = this._out(true);
    // Phrase 1: G-G-G-Eb (long dramatic hold)  Phrase 2: F-F-F-D (long dramatic hold)
    const seq = [
      [392.00, 0.00, 0.18], [392.00, 0.22, 0.18], [392.00, 0.44, 0.18], [311.13, 0.68, 1.15],
      [349.23, 2.02, 0.18], [349.23, 2.24, 0.18], [349.23, 2.46, 0.18], [293.66, 2.70, 1.35]
    ];
    seq.forEach(([freq, t, dur]) => {
      // Layer octave brass + low cello for epic Symphony No. 5 impact!
      [1, 0.5].forEach((mult, layer) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
        o.type = layer === 0 ? "sawtooth" : "triangle";
        o.frequency.setValueAtTime(freq * mult, now + t);
        f.type = "lowpass"; f.frequency.setValueAtTime(layer === 0 ? 1500 : 800, now + t);
        g.gain.setValueAtTime(layer === 0 ? 0.22 : 0.26, now + t);
        g.gain.exponentialRampToValueAtTime(0.001, now + t + dur);
        o.connect(f); f.connect(g); g.connect(out);
        o.start(now + t); o.stop(now + t + dur + 0.05);
      });
    });
  }

  // 9. 超完整 9.6 秒 80 年代合成器 Rickroll（主旋律＋貝斯＋鼓點，壓低 BGM 至 4%！）
  playRickroll() {
    const ctx = this.ensure(); if (!ctx) return;
    this.stopSpecialSfx();
    this._resetSpecialBus();
    this.duckBgm(0.04, 10000, 1100);
    const now = ctx.currentTime, out = this._out(true);

    // Classic "Never Gonna Give You Up" full chorus hook in Db major (~114 BPM -> beat = 0.526s, 16th = 0.131s)
    const S = 0.132;
    const lead = [
      // "Ne-ver gon-na give you up"
      [277.18, 0, 1], [311.13, 1, 1], [369.99, 2, 1], [311.13, 3, 1],
      [466.16, 4, 2.6], [466.16, 7, 2.6], [415.30, 10, 4.5],
      // "Ne-ver gon-na let you down"
      [277.18, 16, 1], [311.13, 17, 1], [369.99, 18, 1], [311.13, 19, 1],
      [415.30, 20, 2.6], [415.30, 23, 2.6], [369.99, 26, 2.6], [349.23, 29, 1.2], [311.13, 30.5, 1.8],
      // "Ne-ver gon-na run a-round and de-sert you"
      [277.18, 33, 1], [311.13, 34, 1], [369.99, 35, 1], [311.13, 36, 1],
      [369.99, 37, 3.2], [415.30, 41, 2.0], [349.23, 43.5, 2.2], [311.13, 46, 1.6], [277.18, 48, 2.8], [277.18, 51, 1.8],
      [415.30, 53, 3.0], [369.99, 56.5, 5.2],
      // Repeat punchy final hook: "Ne-ver gon-na make you cry / say good-bye!"
      [277.18, 63, 1], [311.13, 64, 1], [369.99, 65, 1], [311.13, 66, 1],
      [466.16, 67, 2.5], [466.16, 70, 2.5], [415.30, 73, 5.0]
    ];

    lead.forEach(([freq, step, durSteps]) => {
      const t = now + step * S;
      const dur = durSteps * S;
      // Dual-oscillator 80s bright synth brass lead
      ["square", "sawtooth"].forEach((tp, idx) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
        o.type = tp;
        o.frequency.setValueAtTime(freq * (idx === 1 ? 1.004 : 1.0), t);
        f.type = "lowpass"; f.frequency.setValueAtTime(2800, t);
        g.gain.setValueAtTime(idx === 0 ? 0.14 : 0.08, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        o.connect(f); f.connect(g); g.connect(out);
        o.start(t); o.stop(t + dur + 0.03);
      });
    });

    // Bouncy 80s synth bassline + four-on-the-floor kick/snare groove across 19 beats (~9.8s)!
    const bassProg = [185.00, 207.65, 174.61, 233.08]; // Gb3, Ab3, F3, Bb3
    for (let beat = 0; beat < 19; beat++) {
      const bt = now + beat * (S * 4);
      const bFreq = bassProg[Math.floor(beat / 2) % 4] * 0.5;
      // Bass eighth-note bounce
      [0, S * 2].forEach(off => {
        const bo = ctx.createOscillator(), bg = ctx.createGain();
        bo.type = "sawtooth"; bo.frequency.setValueAtTime(bFreq, bt + off);
        const bf = ctx.createBiquadFilter(); bf.type = "lowpass"; bf.frequency.setValueAtTime(620, bt + off);
        bg.gain.setValueAtTime(0.16, bt + off); bg.gain.exponentialRampToValueAtTime(0.001, bt + off + S * 1.8);
        bo.connect(bf); bf.connect(bg); bg.connect(out); bo.start(bt + off); bo.stop(bt + off + S * 1.9);
      });
      // Kick on every beat
      const ko = ctx.createOscillator(), kg = ctx.createGain();
      ko.type = "sine"; ko.frequency.setValueAtTime(145, bt); ko.frequency.exponentialRampToValueAtTime(42, bt + 0.11);
      kg.gain.setValueAtTime(0.32, bt); kg.gain.exponentialRampToValueAtTime(0.001, bt + 0.13);
      ko.connect(kg); kg.connect(out); ko.start(bt); ko.stop(bt + 0.14);

      // Snare on beats 1, 3, 5...
      if (beat % 2 === 1) {
        const len = Math.floor(ctx.sampleRate * 0.12);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.04));
        const sn = ctx.createBufferSource(); sn.buffer = buf;
        const sg = ctx.createGain(); sg.gain.setValueAtTime(0.18, bt); sg.gain.exponentialRampToValueAtTime(0.001, bt + 0.12);
        sn.connect(sg); sg.connect(out); sn.start(bt);
      }
    }
  }

  // 10. 重低音大悲咒電音超渡（約 5.4 秒木魚加速 -> 銅磬 -> 148 BPM 狂炸 Drop，壓低 BGM 至 6%）
  playEdmDrop() {
    const ctx = this.ensure(); if (!ctx) return;
    this.stopSpecialSfx();
    this._resetSpecialBus();
    this.duckBgm(0.06, 5700, 1000);
    const now = ctx.currentTime, out = this._out(true);

    // 1.4s Accelerating Temple Wooden Fish Buildup!
    const buildSteps = [0.00, 0.25, 0.48, 0.68, 0.85, 1.00, 1.12, 1.22, 1.30, 1.37];
    buildSteps.forEach((off, idx) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(760 + idx * 45, now + off);
      o.frequency.exponentialRampToValueAtTime(420, now + off + 0.07);
      g.gain.setValueAtTime(0.24, now + off); g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.08);
      o.connect(g); g.connect(out); o.start(now + off); o.stop(now + off + 0.09);
    });

    // 1.5s Giant Bronze Bell into Hardbass EDM Drop (1.5s -> 5.4s)!
    const dropStart = now + 1.50;
    const bell = ctx.createOscillator(), bg = ctx.createGain();
    bell.type = "sine"; bell.frequency.setValueAtTime(528, dropStart);
    bg.gain.setValueAtTime(0.26, dropStart); bg.gain.exponentialRampToValueAtTime(0.001, dropStart + 1.4);
    bell.connect(bg); bg.connect(out); bell.start(dropStart); bell.stop(dropStart + 1.45);

    const chantScale = [293.66, 329.63, 392.00, 440.00, 523.25, 440.00, 392.00, 329.63]; // Pentatonic mantra!
    for (let i = 0; i < 24; i++) {
      const t = dropStart + i * 0.16;
      if (i % 2 === 0) {
        // Massive Hardbass Kick
        const ko = ctx.createOscillator(), kg = ctx.createGain();
        ko.type = "sine"; ko.frequency.setValueAtTime(165, t); ko.frequency.exponentialRampToValueAtTime(38, t + 0.14);
        kg.gain.setValueAtTime(0.46, t); kg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        ko.connect(kg); kg.connect(out); ko.start(t); ko.stop(t + 0.16);
      } else {
        // Off-beat Hardbass Donk + Mantra Saw Lead
        const lo = ctx.createOscillator(), lg = ctx.createGain(), lf = ctx.createBiquadFilter();
        lo.type = "sawtooth"; lo.frequency.setValueAtTime(chantScale[(i >> 1) % chantScale.length], t);
        lf.type = "lowpass"; lf.frequency.setValueAtTime(2200, t); lf.frequency.exponentialRampToValueAtTime(520, t + 0.14);
        lg.gain.setValueAtTime(0.20, t); lg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        lo.connect(lf); lf.connect(lg); lg.connect(out); lo.start(t); lo.stop(t + 0.155);
      }
    }
  }

  // 11. 手繪成就解鎖・閃耀五音和弦（約 2.1 秒，溫和壓低 BGM 至 28%）
  playAchievement() {
    const ctx = this.ensure(); if (!ctx) return;
    this.duckBgm(0.28, 2200, 750);
    const now = ctx.currentTime, out = this._out();
    [[587.33, 0.00, 0.45], [880.00, 0.10, 0.55], [1174.66, 0.20, 0.70], [1479.98, 0.32, 1.55], [1760.00, 0.42, 1.65]].forEach(([f, t, dur]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(f, now + t);
      g.gain.setValueAtTime(0.18, now + t); g.gain.exponentialRampToValueAtTime(0.0006, now + t + dur);
      o.connect(g); g.connect(out); o.start(now + t); o.stop(now + t + dur + 0.04);
    });
  }

  // 12. 48 秒超速通假結局感人片尾鋼琴（約 4.2 秒，壓低 BGM 至 4%）
  playFakeCreditsPiano() {
    const ctx = this.ensure(); if (!ctx) return;
    this.stopSpecialSfx();
    this._resetSpecialBus();
    this.duckBgm(0.04, 4600, 1000);
    const now = ctx.currentTime, out = this._out(true);
    const chords = [
      [261.63, 0.00], [311.13, 0.34], [392.00, 0.68], [523.25, 1.02],
      [466.16, 1.48], [392.00, 1.84], [349.23, 2.20], [523.25, 2.56],
      [587.33, 2.94]
    ];
    chords.forEach(([f, t]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(f, now + t);
      g.gain.setValueAtTime(0.18, now + t); g.gain.exponentialRampToValueAtTime(0.0008, now + t + 1.65);
      o.connect(g); g.connect(out); o.start(now + t); o.stop(now + t + 1.7);
    });
  }

  // ==================== 對話語音與常規對局音效 ====================
  playVoiceBlip(voiceId = "narrator") {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    if (voiceId === "natsu") { o.type = "sine"; o.frequency.setValueAtTime(555 + Math.random() * 80, now); g.gain.setValueAtTime(0.025, now); }
    else if (voiceId === "mio") { o.type = "triangle"; o.frequency.setValueAtTime(440 + Math.random() * 40, now); g.gain.setValueAtTime(0.028, now); }
    else if (voiceId === "jin") { o.type = "sawtooth"; o.frequency.setValueAtTime(165 + Math.random() * 34, now); g.gain.setValueAtTime(0.020, now); }
    else if (voiceId === "vivian") { o.type = "triangle"; o.frequency.setValueAtTime(285 + Math.random() * 28, now); g.gain.setValueAtTime(0.026, now); }
    else if (voiceId === "akane") { o.type = "triangle"; o.frequency.setValueAtTime(322 + Math.random() * 18, now); g.gain.setValueAtTime(0.026, now); }
    else if (voiceId === "null") { o.type = "square"; o.frequency.setValueAtTime([135, 195, 720, 860][Math.floor(Math.random() * 4)], now); g.gain.setValueAtTime(0.020, now); }
    else { o.type = "sine"; o.frequency.setValueAtTime(480 + Math.random() * 65, now); g.gain.setValueAtTime(0.018, now); }
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
    o.connect(g); g.connect(this._out()); o.start(now); o.stop(now + 0.042);
  }

  playFoley(kind) {
    if (kind === "gavel") this.playGavel();
    else if (kind === "stamp") this.playStampThud();
    else if (kind === "door") this.playIronDoor();
    else if (kind === "cylinder") this.playCylinderSpin();
    else if (kind === "watch") this.playWatchTick();
    else if (kind === "shatter") this.playGlassShatter();
    else if (kind === "glitch") this.playGlitch(0.24, 0.35);
    else if (kind === "paper") this.playPaperRustle();
    else if (kind === "beethoven") this.playBeethoven();
    else if (kind === "edm") this.playEdmDrop();
    else if (kind === "silent") this.playKnifeSilence();
    else if (kind === "error") this.playWin98Error();
    else if (kind === "virus") this.playVirusAlarm();
    else if (kind === "woodfish") this.playWoodenFish();
    else if (kind === "bankai") this.playBankaiSlash();
    else if (kind === "romance") this.playRomanceShimmer();
    else if (kind === "rimshot") this.playComicRimshot();
  }

  playCardPlay() {
    this.playPaperRustle();
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(520, now); o.frequency.exponentialRampToValueAtTime(790, now + 0.11);
    g.gain.setValueAtTime(0.13, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    o.connect(g); g.connect(this._out()); o.start(now); o.stop(now + 0.15);
  }
  playIronDoor() {
    const ctx = this.ensure(); if (!ctx) return;
    this.duckBgm(0.35, 950, 500);
    const now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = "sawtooth"; o.frequency.setValueAtTime(84, now); o.frequency.exponentialRampToValueAtTime(38, now + 0.85);
    f.type = "lowpass"; f.frequency.setValueAtTime(240, now);
    g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.90);
    o.connect(f); f.connect(g); g.connect(this._out()); o.start(now); o.stop(now + 0.92);
  }
  playCylinderSpin() {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 8; i++) {
      const t = now + i * 0.065, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "square"; o.frequency.setValueAtTime(1450 + i * 70, t);
      g.gain.setValueAtTime(0.10, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
      o.connect(g); g.connect(this._out()); o.start(t); o.stop(t + 0.035);
    }
  }
  playWatchTick() {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.32, 0.64, 0.96].forEach((off, idx) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(idx % 2 === 0 ? 1900 : 1520, now + off);
      g.gain.setValueAtTime(0.11, now + off); g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.035);
      o.connect(g); g.connect(this._out()); o.start(now + off); o.stop(now + off + 0.04);
    });
  }
  playGlassShatter() {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime, len = Math.floor(ctx.sampleRate * 0.56);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.15));
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.setValueAtTime(1500, now);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.40, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    src.connect(f); f.connect(g); g.connect(this._out()); src.start(now);
    this.playGavel();
  }
  playGavel() {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    const o1 = ctx.createOscillator(), g1 = ctx.createGain();
    o1.type = "triangle"; o1.frequency.setValueAtTime(145, now); o1.frequency.exponentialRampToValueAtTime(28, now + 0.28);
    g1.gain.setValueAtTime(0.76, now); g1.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    o1.connect(g1); g1.connect(this._out()); o1.start(now); o1.stop(now + 0.36);
    const o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o2.type = "square"; o2.frequency.setValueAtTime(440, now); o2.frequency.exponentialRampToValueAtTime(90, now + 0.05);
    g2.gain.setValueAtTime(0.24, now); g2.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    o2.connect(g2); g2.connect(this._out()); o2.start(now); o2.stop(now + 0.07);
  }
  playStampThud() {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(118, now); o.frequency.exponentialRampToValueAtTime(34, now + 0.16);
    g.gain.setValueAtTime(0.52, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    o.connect(g); g.connect(this._out()); o.start(now); o.stop(now + 0.20);
  }
  playPaperRustle() {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime, len = Math.floor(ctx.sampleRate * 0.12);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.setValueAtTime(2200, now);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.11, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    src.connect(f); f.connect(g); g.connect(this._out()); src.start(now);
  }
  playRaise() {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(600, now); o.frequency.exponentialRampToValueAtTime(195, now + 0.09);
    g.gain.setValueAtTime(0.24, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.10);
    o.connect(g); g.connect(this._out()); o.start(now); o.stop(now + 0.11);
  }
  playHeartbeat(heavy = false) {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.18].forEach((off, idx) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(idx === 0 ? 72 : 58, now + off);
      o.frequency.exponentialRampToValueAtTime(28, now + off + 0.17);
      g.gain.setValueAtTime((idx === 0 ? 0.42 : 0.28) * (heavy ? 1.3 : 1.0), now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.19);
      o.connect(g); g.connect(this._out()); o.start(now + off); o.stop(now + off + 0.20);
    });
  }
  playFleshPain() {
    const ctx = this.ensure(); if (!ctx) return;
    this.duckBgm(0.20, 1400, 600);
    const now = ctx.currentTime;
    this.playShatter();
    const ring = ctx.createOscillator(), rg = ctx.createGain();
    ring.type = "sine"; ring.frequency.setValueAtTime(3450, now); ring.frequency.exponentialRampToValueAtTime(3100, now + 1.25);
    rg.gain.setValueAtTime(0.055, now); rg.gain.exponentialRampToValueAtTime(0.0005, now + 1.30);
    ring.connect(rg); rg.connect(this._out()); ring.start(now); ring.stop(now + 1.32);
    setTimeout(() => this.playHeartbeat(true), 240);
  }
  playSealReveal(isTrue) {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime;
    (isTrue ? [587.33, 880] : [185, 130.81]).forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = isTrue ? "sine" : "sawtooth"; o.frequency.setValueAtTime(f, now + i * 0.06);
      g.gain.setValueAtTime(0.18, now + i * 0.06); g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.32);
      o.connect(g); g.connect(this._out()); o.start(now + i * 0.06); o.stop(now + i * 0.06 + 0.34);
    });
  }
  playShatter() {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime, len = Math.floor(ctx.sampleRate * 0.38);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.10));
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.setValueAtTime(850, now);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.32, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.37);
    src.connect(f); f.connect(g); g.connect(this._out()); src.start(now);
    this.playGavel();
  }
  playPactBell() {
    const ctx = this.ensure(); if (!ctx) return;
    this.duckBgm(0.18, 2800, 900);
    const now = ctx.currentTime;
    [130.81, 155.56, 261.63, 388].forEach((freq, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = i % 2 === 0 ? "sine" : "triangle"; o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.18 / (i + 1), now); g.gain.exponentialRampToValueAtTime(0.0006, now + 2.55);
      o.connect(g); g.connect(this._out()); o.start(now); o.stop(now + 2.60);
    });
  }
  playGlitch(vol = 0.16, dur = 0.22) {
    const ctx = this.ensure(); if (!ctx) return;
    const now = ctx.currentTime, len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (i % 6 < 2 ? 0.9 : 0.2);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.setValueAtTime(1550, now);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(f); f.connect(g); g.connect(this._out()); src.start(now);
  }
  startUvHum() {
    const ctx = this.ensure(); if (!ctx || this.uvOsc) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(106, ctx.currentTime); g.gain.setValueAtTime(0.036, ctx.currentTime);
    o.connect(g); g.connect(this._out()); o.start(); this.uvOsc = o;
  }
  stopUvHum() { if (this.uvOsc) { try { this.uvOsc.stop(); } catch (e) {} this.uvOsc = null; } }
}

window.sfx = new MemeVirusAudioEngine();

// ============================================================
// game.js — 《溢價 MARKUP》v10.0：GVA-07 異常檔案終極版
// 100%手繪蠟燭與鐵牌UI × 每局入席指引(可跳過藏成就) × 90年代病毒入侵與緋音物理防毒 ×
// 123梗全圖鑑 × 40手繪成就 × 深夜越線戀愛/軟色情/基情 × 驟停真刀
// ============================================================

(function () {
  const DB = window.MARKUP_V10;
  const MEMES = window.MEME_DEX_123 || [];
  const ACHS = window.ACHIEVEMENTS_V10 || {};
  const SECRET_EGGS_DEF = [
    { id: "secret_logo7",  code: "GATE-01", title: "改名《無薪加班 2029》", hint: "在主封面連敲標題招牌 7 次" },
    { id: "secret_easel5", code: "GATE-02", title: "連封面都想驗畫", hint: "在主封面連點左側畫架油畫 5 次" },
    { id: "secret_eyes",   code: "GATE-03", title: "深淵罷工抗議", hint: "在主封面連戳高處監視的三枚紅眼" },
    { id: "secret_hands33",code: "GATE-04", title: "誰在拉線（03:33）", hint: "在主封面靜置 33 秒後斬斷垂下的操線鬼手" },
    { id: "secret_0123",   code: "GATE-05", title: "封存暗碼 0123", hint: "在主封面鍵盤盲打神祕暗碼 0123" },
    { id: "secret_404",    code: "GATE-06", title: "錯誤代碼 404：失控拍賣官", hint: "在主封面鍵盤盲打錯誤代碼 404" }
  ];

  const $ = (id) => document.getElementById(id);
  const SAVE_KEY = "MARKUP_V10_123FREEDOM_SAVE";

  function loadMeta() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed.unlockedMemes)) parsed.unlockedMemes = [];
        if (!Array.isArray(parsed.unlockedAch)) parsed.unlockedAch = [];
        if (!Array.isArray(parsed.unlockedEndings)) parsed.unlockedEndings = [];
        if (!Array.isArray(parsed.secretEggs)) parsed.secretEggs = [];
        if (!parsed.lastPlayerName) parsed.lastPlayerName = "林硯";
        return parsed;
      }
    } catch (e) {}
    return { loops: 0, unlockedEndings: [], unlockedAch: [], unlockedMemes: [], secretEggs: [], lastPlayerName: "林硯", lastEnding: null };
  }
  function saveMeta(m) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(m)); } catch (e) {}
  }

  let META = loadMeta();

  // ==================== 全螢幕控制器（預設入場自動全螢幕 ＋ 全場景一鍵切換 ＋ 手機／iOS 友善降級） ====================
  const DISPLAY_PREFS_KEY = "MARKUP_V11_DISPLAY_PREFS";
  const IN_SHELL_FRAME = (window.parent && window.parent !== window);
  const vaultFullscreen = {
    autoOnEnter: true,
    _shellActive: false,
    _shellSupported: null,
    load() {
      try {
        const raw = localStorage.getItem(DISPLAY_PREFS_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (typeof p.autoOnEnter === "boolean") this.autoOnEnter = p.autoOnEnter;
        }
      } catch (e) {}
    },
    save() {
      try { localStorage.setItem(DISPLAY_PREFS_KEY, JSON.stringify({ autoOnEnter: this.autoOnEnter })); } catch (e) {}
    },
    isSupported() {
      if (IN_SHELL_FRAME && this._shellSupported !== null) return this._shellSupported;
      const el = document.documentElement;
      return !!(
        (document.fullscreenEnabled || document.webkitFullscreenEnabled) &&
        (el.requestFullscreen || el.webkitRequestFullscreen)
      );
    },
    isActive() {
      if (IN_SHELL_FRAME) return this._shellActive || !!(document.fullscreenElement || document.webkitFullscreenElement);
      return !!(document.fullscreenElement || document.webkitFullscreenElement);
    },
    isMobileTouch() {
      return (
        ("ontouchstart" in window || (navigator.maxTouchPoints || 0) > 0 || window.matchMedia("(pointer: coarse)").matches) &&
        Math.min(window.innerWidth, window.innerHeight) <= 900
      );
    },
    lockLandscape() {
      if (!this.isMobileTouch()) return;
      try {
        if (screen.orientation && typeof screen.orientation.lock === "function") {
          const p = screen.orientation.lock("landscape");
          if (p && typeof p.catch === "function") p.catch(() => {});
        }
      } catch (e) {}
    },
    unlockOrientation() {
      try {
        if (screen.orientation && typeof screen.orientation.unlock === "function") {
          screen.orientation.unlock();
        }
      } catch (e) {}
    },
    syncMobileOrientationLock() {
      // When hosted inside index.html shell, outer shell handles mobile portrait lock!
      if (IN_SHELL_FRAME) return;
      const locked = this.isMobileTouch() && window.innerHeight > window.innerWidth;
      document.body.classList.toggle("mobile-portrait-locked", locked);
    },
    enter() {
      if (IN_SHELL_FRAME) {
        try { window.parent.postMessage({ type: "MARKUP_FS_CMD", action: "enter" }, "*"); return; } catch (e) {}
      }
      if (!this.isSupported()) {
        this.lockLandscape();
        return;
      }
      if (this.isActive()) {
        this.lockLandscape();
        return;
      }
      const el = document.documentElement;
      try {
        const fn = el.requestFullscreen || el.webkitRequestFullscreen;
        if (fn) {
          const res = fn.call(el);
          if (res && typeof res.then === "function") {
            res.then(() => this.lockLandscape()).catch(() => {});
          } else {
            this.lockLandscape();
          }
        }
      } catch (e) {}
    },
    exit() {
      if (IN_SHELL_FRAME) {
        try { window.parent.postMessage({ type: "MARKUP_FS_CMD", action: "exit" }, "*"); return; } catch (e) {}
      }
      this.unlockOrientation();
      if (!this.isActive()) return;
      try {
        const fn = document.exitFullscreen || document.webkitExitFullscreen;
        if (fn) {
          const res = fn.call(document);
          if (res && typeof res.catch === "function") res.catch(() => {});
        }
      } catch (e) {}
    },
    toggle() {
      if (!this.isSupported()) {
        enqueueSpecialToast("滿版遊玩提示", "此瀏覽器不支援直接切換全螢幕；iOS Safari 請點「分享 → 加入主畫面」滿版遊玩！", 4400, false);
        return;
      }
      if (IN_SHELL_FRAME) {
        try { window.parent.postMessage({ type: "MARKUP_FS_CMD", action: "toggle" }, "*"); return; } catch (e) {}
      }
      if (this.isActive()) this.exit();
      else this.enter();
    },
    syncUI() {
      const active = this.isActive();
      const sup = this.isSupported();

      const tBtn = $("btn-title-fs");
      if (tBtn) {
        tBtn.classList.toggle("is-fs", active);
        const lbl = $("title-fs-label");
        if (lbl) lbl.textContent = active ? "退出全螢幕" : (sup ? "全螢幕" : "滿版說明");
      }

      const hBtn = $("btn-hud-fs");
      if (hBtn) {
        hBtn.classList.toggle("is-fs", active);
        const hLbl = $("hud-fs-label");
        const hGly = $("hud-fs-glyph");
        if (hLbl) hLbl.textContent = active ? "視窗" : "全螢幕";
        if (hGly) hGly.textContent = active ? "⤢" : "⛶";
      }

      const pBtn = $("btn-pv-fs");
      if (pBtn) {
        pBtn.classList.toggle("active", active);
        pBtn.textContent = active ? "⤢ 退出全螢幕" : "⛶ 全螢幕";
      }

      const sBtnTxt = $("settings-fs-btn-txt");
      if (sBtnTxt) sBtnTxt.textContent = active ? "⤢ 退出全螢幕" : (sup ? "⛶ 進入全螢幕" : "📱 滿版說明");

      const aBtnTxt = $("settings-autofs-txt");
      if (aBtnTxt) aBtnTxt.textContent = `入場自動全螢幕：${this.autoOnEnter ? "開" : "關"}`;

      const chk = $("chk-gate-autofs");
      if (chk) chk.checked = this.autoOnEnter;

      const gateWrap = $("gate-autofs-wrap");
      if (gateWrap) gateWrap.classList.toggle("hidden", !sup);

      const sHint = $("settings-fs-hint");
      if (sHint && !sup) {
        sHint.innerHTML = "偵測到此瀏覽器（如 iOS Safari）未開放網頁全螢幕 API：可點瀏覽器底部<strong>「分享 → 加入主畫面」</strong>以無邊框滿版開啟本作！";
      }
    }
  };
  vaultFullscreen.load();
  if (IN_SHELL_FRAME) {
    window.addEventListener("message", (e) => {
      const d = e.data;
      if (d && d.type === "MARKUP_FS_STATE") {
        vaultFullscreen._shellActive = !!d.active;
        if (typeof d.supported === "boolean") vaultFullscreen._shellSupported = d.supported;
        vaultFullscreen.syncUI();
      }
    });
    try { window.parent.postMessage({ type: "MARKUP_FS_CMD", action: "query" }, "*"); } catch (e) {}
  }
  window.vaultFullscreen = vaultFullscreen;


  const STATE = {
    playerName: "林硯",
    playerSin: DB.CONTRACT_PRESETS[0].sin,
    playerWish: DB.CONTRACT_PRESETS[0].wish,
    contractRefuseCount: 0,
    maxLives: 6,
    playerLives: 6,
    shieldOnce: 0,

    seatIdx: 0,
    oppLives: 4,
    oppMaxLives: 4,
    oppMindCracks: 0,
    teaseStage: 0,
    halfHpKnifeDone: false,
    mioAlly: false,
    hasCoffeeReceipt: false,
    gazeClicks: 0,

    // 環境探索進度（7個角落）
    envStage: {},

    // 3 根手繪蠟燭精力槽 (AP) ＋ 最多 3 張超大策略手牌
    maxAp: 3,
    ap: 3,
    deck: [],
    discard: [],
    hand: [],
    playedCardsThisHand: 0,
    passiveStreak: 0, // 連過/不叫價次數 -> Roll Safe!
    lossStreak: 0,    // 連輸 -> 國家機器!

    // 當局拍品狀態
    lotDeck: [],
    lotIdx: 0,
    currentLot: null,
    seals: [true, true, true, false, false],
    revealedSeals: new Set(),
    oppPeekIdx: 0,
    oppSawOverride: null,
    mandatoryUvDone: false,
    inspectedOppThisHand: false,
    bluffsLeftThisSeat: 2,
    trapHealUsedThisSeat: false,
    doubleDownActive: false,
    vivianRelicActive: false,
    oppSkillSealed: false,
    unoUsedThisHand: false,

    holder: null,
    wager: 1,
    phase: "IDLE", // IDLE | PROLOGUE | VN_SCRIPT | VN_CHOICE | PLAYER_TURN | OPP_TURN | REVEALING | ENDED
    skillCd: 2,
    domainActive: false,

    // 新人入席每局教學狀態
    handNumberTotal: 0,
    tutMode: "none", // "none" | "hand1" | "recap"
    tutStep: -1,
    skipTutCount: 0,
    wrongTutClicks: 0,

    // 90 年代病毒與物理防毒狀態
    activeVirus: null,
    virusSilencedRounds: 0,
    ransomLockedIdx: -1,
    runawayChaseCount: 0,
    updateSlapCount: 0,
    virusHistoryIdx: 0,

    // 惡魔契約系統
    pactsSigned: new Set(),
    permNoFold: false,
    permFakeTwoDmg: false,
    roundNoFoldOpp: false,
    roundAllInTwoDmg: false,
    dilemmaDoneThisRun: false,

    // 對話佇列與速度
    coachEnabled: true,
    confirmCb: null,
    virusSyncPct: 18,
    dlgQueue: [],
    dlgTyping: false,
    dlgFullText: "",
    dlgAfterCb: null,

    // 序章狀態
    proSceneIdx: 0,
    proQueue: [],
    proWaitingChoice: false,
    proAfterChoiceDone: false,
    proTyping: false,
    proFullText: "",

    // 幕間過場狀態（支援第四席咖啡互動選項！）
    cutQueue: [],
    cutIdx: 0,
    cutAfterCb: null,
    cutTyping: false,
    cutFullText: "",
    cutWaitingChoice: false,

    // 彈窗佇列與回調
    achQueue: [],
    achShowing: false,
    memeToastQueue: [],
    memeToastShowing: false,
    memeCgCb: null,
    bsodCb: null,
    archiveMemeCat: "all",
    runToken: 0,
    practiceMode: false,
    practiceStep: -1
  };

  let vaultRoom = null;
  let deskWave = null;
  let uvTable = null;
  let typeTimer = null;
  let idleTimer = null;
  let akaneBubbleTimer = null;
  let titleLive = null;
  let hijackInterval = null;
  let virusNagTimer = null;

  let dlcFilter = "all";
  let teaRoomCharId = "akane";
  const teaRoomHistories = {};

  function openArtLightbox(src, title, sub) {
    $("lightbox-img").src = src;
    $("lightbox-title").textContent = title || "";
    $("lightbox-sub").textContent = sub || "";
    $("art-lightbox").classList.remove("hidden");
    window.sfx.playPaperRustle();
  }

  let archivePrevBgm = null;

  function getCurrentSeatBgm() {
    if (STATE.practiceMode) return "duel";
    const seat = DB.SEATS[STATE.seatIdx];
    return (seat && seat.isBoss) ? "boss" : "duel";
  }

  function syncAudioUI(st) {
    const tName = st.currentTrack ? `${st.currentTrack.num} ${st.currentTrack.title}` : "未播放";
    const tPillName = $("title-ost-name");
    const tPillBtn = $("btn-title-ost-toggle");
    if (tPillName) {
      tPillName.textContent = st.muted
        ? "已靜音 · 點擊開啟原聲帶"
        : (st.unlocked ? `OST：${tName}` : `點擊畫面啟用原聲帶 · ${tName}`);
    }
    if (tPillBtn) tPillBtn.textContent = st.muted ? "🔇" : "🎵";
    const ts = $("title-ost-slider"); if (ts) ts.value = String(Math.round(st.bgmVolume * 100));
    const bs = $("hud-bgm-slider");   if (bs) bs.value = String(Math.round(st.bgmVolume * 100));
    const ss = $("hud-sfx-slider");   if (ss) ss.value = String(Math.round(st.sfxVolume * 100));
    const bv = $("hud-bgm-val");      if (bv) bv.textContent = `${Math.round(st.bgmVolume * 100)}%`;
    const sv = $("hud-sfx-val");      if (sv) sv.textContent = `${Math.round(st.sfxVolume * 100)}%`;
    const mn = $("mixer-track-now");  if (mn) mn.textContent = `現正播放：${tName}`;
    const mb = $("btn-mixer-mute");
    if (mb) { mb.textContent = st.muted ? "解除靜音" : "全部靜音"; mb.classList.toggle("is-muted", st.muted); }
    const ml = $("mute-label");       if (ml) ml.textContent = st.muted ? "靜音" : "混音";
  }

  // ==================== 工具、123 梗收錄與 40 成就 ====================
  function fmt(str) { return String(str || "").replaceAll("{PLAYER_NAME}", STATE.playerName).replaceAll("{PLAYER_SIN}", STATE.playerSin).replaceAll("{PLAYER_WISH}", STATE.playerWish); }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function setUIMode(mode) {
    document.body.classList.toggle("mode-vn", mode === "vn");
    document.body.classList.toggle("mode-duel", mode === "duel");
    if (mode === "vn") hideCoachPointer();
    else setTimeout(updateLiveCoach, 240);
  }
  function setCursor(cls) {
    document.body.classList.remove("cursor-pen", "cursor-loupe", "cursor-eye");
    if (cls) document.body.classList.add(cls);
  }

  function unlockMeme(ids) {
    const arr = Array.isArray(ids) ? ids : [ids];
    let addedAny = false;
    arr.forEach(id => {
      const m = MEMES.find(x => x.id === id);
      if (!m) return;
      if (!META.unlockedMemes.includes(id)) {
        META.unlockedMemes.push(id);
        addedAny = true;
        STATE.memeToastQueue.push(m);
      }
    });
    if (addedAny) {
      saveMeta(META);
      updateMetaBadges();
      if (!STATE.memeToastShowing) drainMemeToastQueue();
    }
  }

  function enqueueSpecialToast(numLabel, nameLabel, durationMs = 3000, playPactSfx = false) {
    STATE.memeToastQueue.push({ _special: true, numLabel, nameLabel, durationMs, playPactSfx });
    if (!STATE.memeToastShowing) drainMemeToastQueue();
  }

  function drainMemeToastQueue() {
    if (STATE.memeToastQueue.length === 0) { STATE.memeToastShowing = false; return; }
    STATE.memeToastShowing = true;
    const m = STATE.memeToastQueue.shift();
    if (m._special) {
      $("meme-toast-num").textContent = m.numLabel;
      $("meme-toast-name").textContent = m.nameLabel;
    } else {
      $("meme-toast-num").textContent = `異常檔案 #${String(m.id).padStart(3, "0")}/123`;
      $("meme-toast-name").textContent = m.name;
    }
    const t = $("meme-toast");
    t.classList.remove("hidden");
    if (m._special && m.playPactSfx) window.sfx.playPactBell();
    else window.sfx.playMemePop();
    setTimeout(() => {
      t.classList.add("hidden");
      setTimeout(drainMemeToastQueue, 180);
    }, m._special ? (m.durationMs || 3000) : 2200);
  }

  function unlockAch(achId) {
    const a = ACHS[achId];
    if (!a) return;
    if (!META.unlockedAch.includes(achId)) {
      META.unlockedAch.push(achId);
      saveMeta(META);
      updateMetaBadges();
    }
    STATE.achQueue.push(a);
    if (!STATE.achShowing) drainAchQueue();
  }

  function drainAchQueue() {
    if (STATE.achQueue.length === 0) { STATE.achShowing = false; return; }
    STATE.achShowing = true;
    const a = STATE.achQueue.shift();
    $("ach-toast-icon").src = a.icon;
    $("ach-toast-title").textContent = a.title;
    $("ach-toast-desc").textContent = a.desc;
    const toast = $("ach-toast");
    toast.classList.remove("hidden");
    window.sfx.playAchievement();
    setTimeout(() => {
      toast.classList.add("hidden");
      setTimeout(drainAchQueue, 240);
    }, 3200);
  }

  function updateMetaBadges() {
    const totalAch = Object.keys(ACHS).length;
    const totalSec = SECRET_EGGS_DEF.length;
    const secN = (META.secretEggs || []).length;
    const secPart = secN > 0 ? ` ｜ <span class="secret-plus">隱藏暗門：${secN} / ${totalSec}</span>` : "";
    $("title-meta-badge").innerHTML = `異常檔案：${META.unlockedMemes.length} / 123 ｜ 地窖勳章：${META.unlockedAch.length} / ${totalAch} ｜ 結局線：${META.unlockedEndings.length} / 8${secPart} ｜ 第 ${META.loops + 1} 次輪迴`;
    $("hud-meme-cnt").textContent = `${META.unlockedMemes.length}/123`;
    $("hud-ach-cnt").textContent = `${META.unlockedAch.length}/${totalAch}`;
    const sealEl = $("title-auth-seal-text");
    if (sealEl) {
      const pName = META.lastPlayerName || STATE.playerName || "林硯";
      const aiMark = (window.VAULT_AI && window.VAULT_AI.hasKey()) ? " · 專線已連線" : "";
      sealEl.textContent = `GVA-07 AUTH · 受審人：${pName} · 第 ${META.loops + 1} 次輪迴 · 已驗章${aiMark}`;
    }
  }

  function unlockSecretCoverEgg(id, title, desc) {
    if (!META.secretEggs) META.secretEggs = [];
    const isNew = !META.secretEggs.includes(id);
    if (isNew) {
      META.secretEggs.push(id);
      saveMeta(META);
      updateMetaBadges();
    }
    enqueueSpecialToast("隱藏暗門解鎖", `${title}（${META.secretEggs.length}/${SECRET_EGGS_DEF.length}）`, 3400, true);
  }

  function detectVoice(speaker, text) {
    if (text && (text.includes("0x_NULL") || text.includes("【系統") || text.includes("叮咚") || text.includes("警告"))) return "null";
    if (!speaker || speaker === "旁白") return "narrator";
    if (speaker.includes("小夏")) return "natsu";
    if (speaker.includes("神崎")) return "mio";
    if (speaker.includes("霧島")) return "jin";
    if (speaker.includes("薇薇安")) return "vivian";
    if (speaker.includes("0x_NULL")) return "null";
    if (speaker.includes("緋音")) return "akane";
    return "narrator";
  }

  function setSpeakerFocus(who) {
    const aw = $("akane-wrap"), ow = $("opp-wrap");
    aw.classList.remove("speaking", "dimmed");
    ow.classList.remove("speaking", "dimmed");
    if (who === "akane") { aw.classList.add("speaking"); ow.classList.add("dimmed"); }
    else if (who === "opp") { ow.classList.add("speaking"); aw.classList.add("dimmed"); }
  }

  // ==================== 緋音主動側台氣泡（高存在感引路人！） ====================
  function showAkaneBubble(text, frame = 6, durationMs = 4600) {
    if (DB.SEATS[STATE.seatIdx]?.isBoss) return;
    clearTimeout(akaneBubbleTimer);
    setRichText($("akane-bubble-text"), fmt(text));
    $("akane-bubble").classList.remove("hidden");
    window.spriteDirector.setMood("akane", frame, durationMs, "nod");
    window.sfx.playBubblePop();
    akaneBubbleTimer = setTimeout(() => {
      $("akane-bubble").classList.add("hidden");
    }, durationMs);
  }

  function hasAnyBlockingModalOpen() {
    return !!document.querySelector(".modal:not(.hidden)") || !$("bsod-overlay").classList.contains("hidden");
  }

  function resetIdleTimer() {
    clearTimeout(idleTimer);
    if (STATE.practiceMode || STATE.phase !== "PLAYER_TURN" || $("battle-screen").classList.contains("hidden")) return;
    const tok = STATE.runToken;
    const waitMs = STATE.handNumberTotal <= 2 ? 12000 : 7500;
    idleTimer = setTimeout(() => {
      if (tok !== STATE.runToken || STATE.phase !== "PLAYER_TURN" || hasAnyBlockingModalOpen()) return;
      if (STATE.activeVirus) {
        if (!DB.SEATS[STATE.seatIdx].isBoss) {
          showAkaneBubble("「你發什麼呆！病毒都騎到臉上了，快點【物理防毒】讓我砸爛它！」", 12, 4800);
        }
        return;
      }
      if (STATE.handNumberTotal >= 3 && Math.random() < 0.45 && STATE.virusSilencedRounds <= 0) {
        triggerVirusEvent();
      } else {
        unlockMeme(42);
        const q = STATE.playerLives <= 2 ? pick(DB.AKANE_QUIPS.lowHp) : pick(DB.AKANE_QUIPS.idle);
        if (!DB.SEATS[STATE.seatIdx].isBoss) showAkaneBubble(q.t, q.f, 4800);
      }
    }, waitMs);
  }

  // ==================== 對話與視覺小說佇列 ====================
  function clearTypeTimer() {
    if (typeTimer) { clearTimeout(typeTimer); clearInterval(typeTimer); typeTimer = null; }
  }

  function escapeHtml(s) {
    return String(s || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  }

  function formatRichHtml(str) {
    return escapeHtml(str).replace(/⟦([^⟧]+)⟧/g, '<span class="kaomoji">$1</span>');
  }

  function setRichText(el, str) {
    if (!el) return;
    el.innerHTML = formatRichHtml(str);
  }
  window.setRichText = setRichText;

  // Tokenize text so ⟦kaomoji⟧ renders as a single atomic non-breaking unit (never split mid-kaomoji or across lines!)
  function tokenizeRich(str) {
    const tokens = [];
    const re = /⟦([^⟧]+)⟧/g;
    let last = 0, m;
    while ((m = re.exec(str)) !== null) {
      for (const ch of Array.from(str.slice(last, m.index))) tokens.push({ html: escapeHtml(ch), ch, isK: false });
      tokens.push({ html: `<span class="kaomoji">${escapeHtml(m[1])}</span>`, ch: "", isK: true });
      last = m.index + m[0].length;
    }
    for (const ch of Array.from(str.slice(last))) tokens.push({ html: escapeHtml(ch), ch, isK: false });
    return tokens;
  }

  // 寫死慢速閱讀節奏（48ms/字，遇標點自然停頓；顏文字整組一次浮出絕不斷行；點擊隨時立即補完）
  function runSlowTypewriter(el, full, voiceId, onDone, onStart) {
    clearTypeTimer();
    el.innerHTML = "";
    if (onStart) onStart();
    const tokens = tokenizeRich(full);
    let i = 0, acc = "";
    const step = () => {
      if (i >= tokens.length) {
        setRichText(el, full);
        typeTimer = null;
        if (onDone) onDone();
        return;
      }
      const tk = tokens[i++];
      acc += tk.html;
      el.innerHTML = acc;
      if (!tk.isK && i % 2 === 1 && !/[，、；：。！？…\s「」『』（）]/.test(tk.ch)) window.sfx.playVoiceBlip(voiceId);
      if (i >= tokens.length) {
        typeTimer = null;
        if (onDone) onDone();
        return;
      }
      let delay = tk.isK ? 120 : 48;
      if (/[。！？…]/.test(tk.ch)) delay = 240;
      else if (/[，、；：]/.test(tk.ch)) delay = 155;
      typeTimer = setTimeout(step, delay);
    };
    typeTimer = setTimeout(step, 40);
  }

  function say(speaker, text, sub = "", opts = {}) {
    clearTypeTimer();
    const full = fmt(text);
    const isNar = opts.type === "nar" || speaker === "旁白";
    const vId = opts.voice || detectVoice(speaker, full);
    $("speaker-name").textContent = speaker;
    $("dialogue-sub").textContent = fmt(sub);
    $("dialogue-next-arrow").classList.toggle("hidden", !opts.waitClick);

    const el = $("dialogue-text");
    el.classList.toggle("is-nar", isNar);

    if (opts.actor === "akane" || (!isNar && speaker && speaker.includes("緋音") && !DB.SEATS[STATE.seatIdx]?.isBoss)) setSpeakerFocus("akane");
    else if (opts.actor === "opp" || (!isNar && speaker && DB.SEATS[STATE.seatIdx] && speaker.includes(DB.SEATS[STATE.seatIdx].name))) setSpeakerFocus("opp");
    else setSpeakerFocus("none");

    STATE.dlgFullText = full;
    runSlowTypewriter(el, full, vId, () => { STATE.dlgTyping = false; }, () => { STATE.dlgTyping = true; });
  }

  function playVNQueue(items, onDone, stayInVN = false) {
    setUIMode("vn");
    $("tut-banner").classList.add("hidden");
    STATE.dlgQueue = items.slice();
    STATE.dlgAfterCb = () => {
      if (!stayInVN) setUIMode("duel");
      if (onDone) onDone();
    };
    STATE.phase = "VN_SCRIPT";
    if ($("hud-goal-phase")) $("hud-goal-phase").textContent = "劇情演出中";
    $("vn-choices").classList.add("hidden");
    advanceVNQueue();
  }

  function advanceVNQueue() {
    if (STATE.dlgTyping) {
      clearTypeTimer(); setRichText($("dialogue-text"), STATE.dlgFullText); STATE.dlgTyping = false; return;
    }
    if (STATE.dlgQueue.length > 0) {
      const item = STATE.dlgQueue.shift();
      if (item.memes) unlockMeme(item.memes);
      if (item.ach) unlockAch(item.ach);
      if (item.foley) window.sfx.playFoley(item.foley);
      if (item.actor === "akane" && !DB.SEATS[STATE.seatIdx]?.isBoss) window.spriteDirector.setMood("akane", item.f != null ? item.f : 2, 2600, "nod");
      else if (item.actor === "opp") window.spriteDirector.setMood("opp", item.f != null ? item.f : 2, 2600, "nod");
      say(item.sp, item.text, item.sub || "點擊對話框或按空白鍵繼續", { waitClick: true, actor: item.actor, type: item.type, voice: item.voice });
      return;
    }
    $("dialogue-next-arrow").classList.add("hidden");
    setSpeakerFocus("none");
    const cb = STATE.dlgAfterCb; STATE.dlgAfterCb = null;
    if (cb) cb();
  }

  // ==================== 特效、紙飛機、迷因 CG、藍屏 ====================
  function flashImpactWord(name) {
    const wrap = $("impact-word-wrap"), img = $("impact-word-img");
    img.src = `assets/word_${name}.png`; wrap.classList.remove("hidden");
    img.style.animation = "none"; void img.offsetWidth; img.style.animation = "";
    setTimeout(() => wrap.classList.add("hidden"), 920);
  }
  function triggerShatterFX() {
    const el = $("vfx-shatter"); el.classList.remove("active"); void el.offsetWidth; el.classList.add("active");
    window.sfx.playGlassShatter(); shakeCam();
    setTimeout(() => el.classList.remove("active"), 900);
  }
  function shakeCam() {
    const cam = $("camera-stage"); cam.classList.remove("shake"); void cam.offsetWidth; cam.classList.add("shake");
    setTimeout(() => cam.classList.remove("shake"), 440);
  }
  function flyPaperAirplane() {
    const el = $("flying-airplane");
    el.classList.remove("hidden", "fly"); void el.offsetWidth; el.classList.add("fly");
    window.sfx.playPaperRustle();
    setTimeout(() => { el.classList.remove("fly"); el.classList.add("hidden"); }, 1400);
  }
  function showMemeCG(imgSrc, caption, onDone) {
    if (imgSrc && (imgSrc.includes("thinkmark") || imgSrc.includes("spiderman") || imgSrc.includes("jump"))) unlockMeme(37);
    window.sfx.playComicRimshot();
    $("meme-cg-img").src = imgSrc;
    setRichText($("meme-cg-caption"), caption);
    STATE.memeCgCb = onDone || null;
    $("meme-cg-modal").classList.remove("hidden");
  }
  function showBSOD(msg, sub, onDone) {
    $("bsod-msg").textContent = msg;
    $("bsod-sub").textContent = sub;
    STATE.bsodCb = onDone || null;
    window.sfx.playGlitch(0.28, 0.45);
    $("bsod-overlay").classList.remove("hidden");
  }
  function playSkillCutin(kicker, title, cgSrc, durationMs = 1500) {
    return new Promise((resolve) => {
      const box = $("skill-cutin");
      $("skill-cutin-img").src = cgSrc;
      $("skill-cutin-kicker").textContent = kicker;
      $("skill-cutin-title").textContent = title;
      box.classList.remove("hidden"); $("vfx-speed").classList.add("active");
      triggerShatterFX();
      setTimeout(() => { box.classList.add("hidden"); $("vfx-speed").classList.remove("active"); resolve(); }, durationMs);
    });
  }

  // ==================== 高頻率入席指引：動態黑手套指路手 ＆ 防手殘二次確認 ====================
  function hideCoachPointer() {
    const p = $("coach-pointer");
    if (p) p.classList.add("hidden");
  }

  function updateLiveCoach() {
    const ptr = $("coach-pointer");
    if (!ptr) return;
    if ((!STATE.coachEnabled && !STATE.practiceMode) || STATE.phase !== "PLAYER_TURN" || $("battle-screen").classList.contains("hidden")
        || !$("uv-modal").classList.contains("hidden") || !$("pact-modal").classList.contains("hidden")
        || !$("explore-modal").classList.contains("hidden") || !$("confirm-modal").classList.contains("hidden") || !$("newbie-rule-modal").classList.contains("hidden")) {
      ptr.classList.add("hidden");
      return;
    }

    let targetEl = null;
    let hintText = "";

    if (STATE.practiceMode) {
      if (STATE.practiceStep === 0) {
        targetEl = $("lot-thumb-btn");
        hintText = "步驟 1/4：點這裡開 UV 燈驗畫！";
      } else if (STATE.practiceStep === 2) {
        targetEl = document.querySelector("#hand-cards-row .tcard") || $("hand-cards-row");
        hintText = "步驟 2/4：點這張《斜光透視》探底！";
      } else if (STATE.practiceStep === 3) {
        targetEl = $("btn-claim");
        hintText = "步驟 3/4：確定真畫！點【搶標押封】贏下來！";
      }
    } else if (STATE.activeVirus && !$("btn-akane-antivirus").classList.contains("hidden")) {
      targetEl = $("btn-akane-antivirus");
      hintText = "中病毒啦！點這裡喊緋音砸電腦！";
    } else if (!STATE.mandatoryUvDone) {
      targetEl = $("lot-thumb-btn");
      hintText = "步驟①：先點這張拍品照 UV 燈！";
    } else if (STATE.tutMode === "hand1" && STATE.tutStep === 1) {
      targetEl = $("ap-candle-panel");
      hintText = "這裡是本局 3 根精力蠟燭！";
    } else if (STATE.tutMode === "hand1" && STATE.tutStep === 2) {
      targetEl = $("hand-cards-row");
      hintText = "點大字手牌出招或撩撥對手！";
    } else if (STATE.ap >= 2 && STATE.hand.length > 0 && STATE.holder === null) {
      targetEl = $("hand-cards-row");
      hintText = `還剩 ${STATE.ap} 根蠟燭！先出張手牌探底或撩撥！`;
    } else if (STATE.holder === null) {
      targetEl = $("btn-claim");
      hintText = "步驟③：真畫點【搶標押封】，假畫點【推給對手】！";
    } else {
      targetEl = $("btn-pass");
      hintText = "準備好了就按這裡【落槌開牌】！";
    }

    if (!targetEl) { ptr.classList.add("hidden"); return; }
    const rect = targetEl.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) { ptr.classList.add("hidden"); return; }

    $("coach-pointer-txt").textContent = hintText;
    const leftPx = Math.max(12, Math.min(window.innerWidth - 290, rect.left - 18));
    const topPx = Math.max(96, rect.top - 48);
    ptr.style.left = `${leftPx}px`;
    ptr.style.top = `${topPx}px`;
    ptr.classList.remove("hidden");
  }


  function openNewbieRuleModal() {
    const chk = $("chk-newbie-rule-hide");
    if (chk) {
      let h = false;
      try { h = localStorage.getItem("MARKUP_V116_HIDE_RULE") === "1"; } catch (e) {}
      chk.checked = h;
    }
    hideCoachPointer();
    $("newbie-rule-modal").classList.remove("hidden");
  }

  function openConfirmModal(title, desc, onConfirm) {
    $("confirm-title").textContent = title;
    $("confirm-desc").textContent = desc;
    STATE.confirmCb = onConfirm;
    window.sfx.playWin98Error();
    $("confirm-modal").classList.remove("hidden");
    hideCoachPointer();
  }

  function startFakeHijackDrama() {
    stopFakeHijackDrama();
    STATE.virusSyncPct = 18;
    document.body.classList.add("virus-hijacking");
    $("virus-hijack-bar").classList.remove("hidden");
    const fc = $("virus-fake-cursor");
    fc.classList.remove("hidden");
    fc.style.left = "52vw"; fc.style.top = "42vh";
    $("virus-hijack-txt").textContent = "⚠️ 0x_NULL 正在假裝接管您的游標 · D 槽《期末報告》同步進度 18%…";

    hijackInterval = setInterval(() => {
      if (!STATE.activeVirus) { stopFakeHijackDrama(); return; }
      STATE.virusSyncPct = Math.min(99, STATE.virusSyncPct + 7 + Math.floor(Math.random() * 9));
      $("virus-hijack-txt").textContent = `⚠️ 0x_NULL 正在假裝接管您的游標 · D 槽同步進度 ${STATE.virusSyncPct}%…（快點緋音物理防毒！）`;
      fc.style.left = `${14 + Math.random() * 72}vw`;
      fc.style.top = `${16 + Math.random() * 62}vh`;
    }, 950);

    virusNagTimer = setTimeout(() => {
      if (STATE.activeVirus) {
        window.sfx.playWin98Error();
        showAkaneBubble("「喂！你真打算放著那隻假滑鼠亂飄、讓它把你 D 槽傳上網喔！？快點我身上的【物理防毒】啦（七地窖髒話）！⟦(╬ﾟдﾟ)⟧」", 12, 5200);
      }
    }, 8000);
  }

  function stopFakeHijackDrama() {
    if (hijackInterval) { clearInterval(hijackInterval); hijackInterval = null; }
    if (virusNagTimer) { clearTimeout(virusNagTimer); virusNagTimer = null; }
    document.body.classList.remove("virus-hijacking");
    const hb = $("virus-hijack-bar"), fc = $("virus-fake-cursor");
    if (hb) hb.classList.add("hidden");
    if (fc) fc.classList.add("hidden");
  }

  // ==================== 每局必跳・把玩家當笨蛋的新人入席教學系統 ====================
  function clearTutHighlights() {
    document.querySelectorAll(".tut-highlight").forEach(el => el.classList.remove("tut-highlight"));
  }


  function renderPracticeStep() {
    clearTutHighlights();
    if (!STATE.practiceMode) return;
    const banner = $("tut-banner");
    const nextBtn = $("btn-tut-next");
    const skipBtn = $("btn-tut-skip");
    if (nextBtn) nextBtn.classList.add("hidden");
    if (skipBtn) skipBtn.querySelector(".btn-main").textContent = "跳過熱身見小夏 ✕";

    if (STATE.practiceStep === 0) {
      $("lot-thumb-btn").classList.add("tut-highlight");
      $("tut-title").textContent = "熱身教學 1/4 · 先點中間的【拍品畫作】開紫光燈！";
      setRichText($("tut-text"), "每幅畫藏著【5 枚印記】（≥3 真＝真畫、≤2 真＝假畫）。現在照我說的做：直接點閃紅框的【拍品畫作】照 UV 燈！");
      banner.classList.remove("hidden");
      window.spriteDirector.setMood("opp", 3, 3200, "nod");
    } else if (STATE.practiceStep === 1) {
      $("btn-close-uv").classList.add("tut-highlight");
      $("tut-title").textContent = "熱身教學 1/4 · 驗出真跡了！點【收燈回桌】";
      setRichText($("tut-text"), "燒出第一枚【真跡】了！點右上閃紅框的【收燈回桌】回到牌桌！");
      banner.classList.remove("hidden");
    } else if (STATE.practiceStep === 2) {
      $("tut-title").textContent = "熱身教學 2/4 · 燒 1 根蠟燭，打閃紅光的《斜光透視》！";
      setRichText($("tut-text"), "只看 1 枚印記還不夠穩！現在點中間閃紅光的第一張手牌【斜光透視】（消耗左下 1 根精力蠟燭），再多驗 1 枚並算出真跡奇偶數！");
      banner.classList.remove("hidden");
      window.spriteDirector.setMood("opp", 6, 3200, "nod");
    } else if (STATE.practiceStep === 3) {
      $("btn-claim").classList.add("tut-highlight");
      $("tut-title").textContent = "熱身教學 3/4 · 100% 確定是真畫！按【搶標押封】贏下這局！";
      setRichText($("tut-text"), "已經開出 2 枚【真跡】＋總數【奇數】＝至少 3 真，鐵定是真畫！記住勝負鐵則：【真畫自己搶、假畫推給對面】——現在直接點右下閃紅光的【搶標押封】！");
      banner.classList.remove("hidden");
      window.spriteDirector.setMood("opp", 9, 3200, "nod");
    } else {
      banner.classList.add("hidden");
    }
    updateHUD();
    renderHand();
    setTimeout(updateLiveCoach, 90);
  }

  function startAkanePracticeHand() {
    STATE.practiceMode = true;
    STATE.practiceStep = 0;
    STATE.tutMode = "practice";
    STATE.tutStep = 0;
    STATE.wrongTutClicks = 0;
    STATE.seatIdx = 0;
    STATE.oppLives = 1;
    STATE.oppMaxLives = 1;
    STATE.oppMindCracks = 0;
    STATE.bluffsLeftThisSeat = 2;
    STATE.skillCd = 99;
    STATE.domainActive = false;

    clearActiveVirus();
    document.body.classList.add("practice-mode");
    document.body.classList.remove("cinema-mode");
    $("camera-stage").classList.remove("closeup");
    $("akane-wrap").classList.add("hidden");
    vaultRoom.setScene("vault", "none");
    window.sfx.playBgm("duel", 850);
    window.spriteDirector.setActorChar("opp", "akane");
    window.spriteDirector.setMood("opp", 6, 2600, "nod");
    updateHUD();

    playVNQueue([
      { sp: "拍賣官・緋音", f: 6, actor: "opp", text: "「慢著！看你這張剛進地窖的菜鳥臉，直接去打第一席小夏大概三秒就被裝箱了。」" },
      { sp: "拍賣官・緋音", f: 10, actor: "opp", text: "「正式開桌前，我先陪你打一局【無腦熱身局】——別動腦，紅框亮哪裡就按哪裡！先贏我這一局，再讓你去見小夏！」" }
    ], () => {
      if (!STATE.practiceMode) return;
      setUIMode("duel");
      const lot = DB.RELICS[0];
      STATE.currentLot = lot;
      STATE.holder = null;
      STATE.wager = 1;
      STATE.maxAp = 3;
      STATE.ap = 3;
      STATE.playedCardsThisHand = 0;
      STATE.revealedSeals.clear();
      STATE.oppSawOverride = null;
      STATE.mandatoryUvDone = false;
      STATE.inspectedOppThisHand = false;
      STATE.doubleDownActive = false;
      STATE.vivianRelicActive = false;
      STATE.oppSkillSealed = false;
      STATE.unoUsedThisHand = false;
      STATE.roundNoFoldOpp = false;
      STATE.roundAllInTwoDmg = false;

      // 100% Deterministic Practice Board: all 5 seals TRUE so ANY UV click + Oblique proves 100% TRUE!
      STATE.seals = [true, true, true, true, true];
      STATE.oppPeekIdx = 4;
      STATE.hand = ["oblique", "uno_rev", "tease_crack"];

      $("lot-thumb-img").src = `assets/${lot.id}.jpg`;
      $("lot-title").textContent = `${lot.code} ${lot.title}（熱身拍品）`;
      $("lot-odd-hint").textContent = "💡 步驟 1/4：點左方發光的拍品畫作開 UV 燈！";

      uvTable.prepare(lot.id, STATE.seals, STATE.oppPeekIdx, { charges: 1, jammed: false, clueHint: lot.clueHint });
      window.sfx.playCandleLight();
      STATE.phase = "PLAYER_TURN";
      renderAP();
      say("拍賣官・緋音", "「開始！第一步永遠是先點中間【拍品畫作】照紫光燈驗真假——紅框閃給你看啦，點下去！」", "【跟紅框操作 1/4】點中央拍品畫作", { actor: "opp" });
      renderPracticeStep();
    }, true);
  }

  function finishAkanePractice(skipped = false) {
    clearTutHighlights();
    $("tut-banner").classList.add("hidden");
    $("btn-reveal-continue").classList.remove("tut-highlight");
    $("btn-close-uv").classList.remove("tut-highlight");
    if ($("btn-tut-skip")) $("btn-tut-skip").querySelector(".btn-main").textContent = "跳過教學 ✕";

    STATE.practiceMode = false;
    STATE.practiceStep = -1;
    STATE.tutMode = "none";
    STATE.tutStep = -1;
    document.body.classList.remove("practice-mode");

    // Cleanly reset run deck/stats before entering official Seat 1 (Natsu)
    STATE.playerLives = STATE.maxLives;
    STATE.shieldOnce = 0;
    STATE.handNumberTotal = 0;
    STATE.passiveStreak = 0;
    STATE.lossStreak = 0;
    STATE.maxAp = 3;
    STATE.ap = 3;
    STATE.deck = shuffle(DB.BASE_DECK);
    STATE.discard = [];
    STATE.hand = [];
    STATE.lotDeck = shuffle(DB.RELICS);
    STATE.lotIdx = 0;
    hideCoachPointer();

    if (skipped) {
      enterSeat(0);
      return;
    }

    unlockAch("good_student");
    unlockMeme(60);
    window.sfx.playVictoryFanfare();
    playVNQueue([
      { sp: "拍賣官・緋音", f: 10, actor: "opp", text: "「漂亮！這就對了——【真畫（≥3真）自己搶、假畫（≤2真）推給對手或用 UNO 甩鍋】！想開隱藏結局就多打《直球撩撥》疊滿 3 格心防！」" },
      { sp: "拍賣官・緋音", f: 2, actor: "opp", text: "「熱身結束，順手送你一枚『好學生』勳章。現在把座位還給正式對手——第一席『小夏』要進門了，活著走出天亮吧！」" }
    ], () => {
      enterSeat(0);
    }, true);
  }

  function startHandTutorial() {
    clearTutHighlights();
    if (STATE.practiceMode) { renderPracticeStep(); return; }
    const banner = $("tut-banner");
    const nextBtn = $("btn-tut-next");
    if ($("btn-tut-skip")) $("btn-tut-skip").querySelector(".btn-main").textContent = "收起小抄 ✕";
    STATE.tutMode = "recap";
    STATE.tutStep = -1;
    const idx = STATE.skipTutCount >= 3 ? 2 : ((Math.max(0, STATE.handNumberTotal - 1)) % 2);
    $("tut-title").textContent = STATE.skipTutCount >= 3
      ? "幼稚園級拍賣圖解（你都連關三次了！）"
      : (STATE.handNumberTotal === 1 ? "正式第 1 局 · 記住口訣：真畫搶、假畫推！（可隨時點上方【？玩法】）" : `第 ${STATE.handNumberTotal} 局 · 緋音入席小抄`);
    setRichText($("tut-text"), DB.ROUND_RECAP_LINES[idx]);
    nextBtn.classList.add("hidden");
    banner.classList.remove("hidden");
    updateActionButtons();
  }

  function renderHand1TutStep() {
    clearTutHighlights();
    const t = DB.TUTORIAL_HAND1[STATE.tutStep];
    if (!t) {
      // Completed full Hand 1 tutorial without skipping!
      STATE.tutMode = "none";
      STATE.tutStep = -1;
      $("tut-banner").classList.add("hidden");
      unlockAch("good_student");
      unlockMeme(60);
      STATE.ap = Math.min(5, STATE.ap + 1);
      renderAP();
      showAkaneBubble("「天啊，你居然一字不漏聽完教學！感動到我想幫你多點 1 根精力蠟燭，去幹翻對面吧！⟦(´；ω；`)⟧」", 10, 5200);
      updateActionButtons(); renderHand(); resetIdleTimer();
      return;
    }
    const target = $(t.highlight);
    if (target) target.classList.add("tut-highlight");
    $("tut-title").textContent = t.title;
    setRichText($("tut-text"), t.text);
    $("btn-tut-next").classList.toggle("hidden", STATE.tutStep === 0);
    $("tut-banner").classList.remove("hidden");
    window.spriteDirector.setMood("akane", t.frame, 3600, "nod");
    updateActionButtons();
  }

  function recordWrongTutClick() {
    if (!STATE.practiceMode && STATE.tutMode !== "hand1") return;
    STATE.wrongTutClicks++;
    window.sfx.playWin98Error();
    const stepTips = {
      0: "別亂點！先按中間閃紅框的【拍品畫作】開 UV 燈！",
      1: "先點右上閃紅框的【收燈回桌】回到牌桌！",
      2: "現在只按閃紅框的第一張手牌《斜光透視》！",
      3: "確定是真畫了！現在只按右下閃紅框的【搶標押封】！"
    };
    const tip = stepTips[STATE.practiceStep] || "點閃紅框的地方喔！";
    if (STATE.wrongTutClicks === 3) {
      unlockAch("wrong_tut");
      unlockMeme(59);
      if (STATE.practiceMode) say("拍賣官・緋音", `「（溢價髒話）！！紅框閃得跟夜市霓虹燈一樣你還點歪三次！？${tip} ⟦(눈_눈)⟧」`, "【解鎖勳章：紅框是裝飾品嗎】", { actor: "opp" });
      else showAkaneBubble("「（溢價髒話）！！紅框閃得跟夜市霓虹燈一樣你還點歪三次！？⟦(눈_눈)⟧」", 13, 5000);
    } else {
      if (STATE.practiceMode) say("拍賣官・緋音", `「喂，照劇本按啦！${tip}」`, "【跟著紅框按就對了】", { actor: "opp" });
      else showAkaneBubble(`「${tip}」`, 6, 3600);
    }
  }

  function onSkipTutorialClick() {
    clearTutHighlights();
    $("tut-banner").classList.add("hidden");
    STATE.tutMode = "none";
    STATE.tutStep = -1;
    STATE.skipTutCount++;
    if (STATE.skipTutCount === 1) {
      unlockAch("skip_manual");
      unlockMeme(57);
    } else if (STATE.skipTutCount === 3) {
      unlockAch("skip_3x");
      unlockMeme([58, 101]);
    }
    if (STATE.practiceMode) {
      finishAkanePractice(true);
      return;
    }
    if (STATE.skipTutCount === 1) {
      showAkaneBubble("「哼，又一個不看說明書全靠通靈按鍵的大聰明。空白遺書我先幫你印好囉！」", 6, 4600);
    } else if (STATE.skipTutCount === 3) {
      showAkaneBubble("「（耶蓮娜式無聲死亡凝視）連跳三次教學……下局我直接給你換幼稚園看圖識字版！」", 13, 5200);
    }
    updateActionButtons(); renderHand(); resetIdleTimer();
  }

  // ==================== 90 年代惡性電腦病毒入侵 ＋ 緋音卍解物理防毒！ ====================
  function triggerVirusEvent(forcedIdx = null) {
    if (STATE.activeVirus || STATE.phase !== "PLAYER_TURN" || STATE.tutMode === "hand1") return;
    const ev = forcedIdx !== null
      ? DB.VIRUS_EVENTS[forcedIdx % DB.VIRUS_EVENTS.length]
      : DB.VIRUS_EVENTS[STATE.virusHistoryIdx++ % DB.VIRUS_EVENTS.length];

    STATE.activeVirus = ev;
    STATE.runawayChaseCount = 0;
    STATE.updateSlapCount = 0;
    if (ev.memeIds) unlockMeme(ev.memeIds);

    window.sfx.playBgm("virus", 550);
    window.sfx.playVirusAlarm();
    setTimeout(() => window.sfx.playWin98Error(), 180);
    deskWave.agitation = 3.2;

    if (ev.kind === "kononull") {
      showMemeCG("assets/cg_meme_kononull.jpg", "你以為看懂這局了嗎？其實是我 0x_NULL 噠！！（神崎 澪與緋音當場露出碧藍之海級泰坦嫌棄臉！）", () => {
        STATE.activeVirus = null;
        deskWave.agitation = 1.0 + STATE.pactsSigned.size * 0.4;
        window.sfx.playBgm(getCurrentSeatBgm(), 850);
      });
      return;
    }

    if (ev.kind === "ransom" && STATE.hand.length > 0) {
      STATE.ransomLockedIdx = 0;
      renderHand();
    }

    // Show Akane's flashing Physical Antivirus button!
    if (!DB.SEATS[STATE.seatIdx].isBoss) {
      $("btn-akane-antivirus").classList.remove("hidden");
      showAkaneBubble(ev.akaneRoast, 12, 5600);
    }

    // Populate retro virus popup
    $("virus-title-txt").textContent = ev.title;
    $("virus-headline").textContent = ev.headline;
    $("virus-text").textContent = ev.body;
    $("virus-icon-img").src = ev.kind === "ransom" ? "assets/virus_lock.png" : "assets/virus_shield.png";
    $("virus-update-bar").classList.toggle("hidden", ev.kind !== "update99");
    if (ev.kind === "update99") $("vbar-pct").textContent = "99%（已物理拍打 0 / 5 次）";

    const xBtn = $("btn-virus-x");
    xBtn.classList.remove("running");
    xBtn.style.left = ""; xBtn.style.top = "";

    const row = $("virus-btn-row");
    row.innerHTML = "";

    if (ev.kind === "ransom") {
      const b1 = document.createElement("button");
      b1.className = "img-btn btn-ivory xs";
      b1.innerHTML = `<span class="btn-main">付 1 蠟燭解鎖</span>`;
      b1.onclick = () => {
        if (!spendAP(1)) { showAkaneBubble("「蠟燭不夠付贖金啦！直接選公開社死或點我物理防毒！」", 12, 3600); return; }
        clearActiveVirus("已含淚繳交 1 根精力蠟燭解開紅鏈大鎖。");
      };
      const b2 = document.createElement("button");
      b2.className = "img-btn btn-crimson xs";
      b2.innerHTML = `<span class="btn-main">公開就公開！誰怕誰！</span>`;
      b2.onclick = () => {
        unlockAch("d_drive_leak"); unlockMeme(47);
        STATE.oppMindCracks = Math.min(3, STATE.oppMindCracks + 1);
        updateHUD();
        clearActiveVirus("全場大螢幕震耳欲聾播放了你的 D 槽《期末報告_絕對不是謎片_最終版2.mp4》！對面瞬間羞恥崩潰（心防裂痕 +1）！");
        window.spriteDirector.setMood("opp", 14, 3000, "recoil");
      };
      row.append(b1, b2);
    } else if (ev.kind === "update99") {
      const bSlap = document.createElement("button");
      bSlap.className = "img-btn btn-ivory sm";
      bSlap.innerHTML = `<span class="btn-main">✋ 物理拍打螢幕！</span>`;
      bSlap.onclick = () => {
        STATE.updateSlapCount++;
        window.sfx.playStampThud(); shakeCam();
        $("vbar-pct").textContent = `99.${STATE.updateSlapCount}%（已拍打 ${STATE.updateSlapCount} / 5 次）`;
        if (STATE.updateSlapCount >= 5) clearActiveVirus("經過五下充滿愛意的物理拍打，良心系統終於崩潰退散了！");
      };
      row.appendChild(bSlap);
    } else if (ev.scamBtn) {
      const bScam = document.createElement("button");
      bScam.className = "hand-plaque-btn malware-plaque";
      bScam.innerHTML = `<span class="plaque-txt">${ev.scamBtn}</span>`;
      bScam.onclick = () => {
        if (ev.scamAch) unlockAch(ev.scamAch);
        unlockMeme([51, 100]);
        window.sfx.playWin98Error();
        clearActiveVirus(ev.scamResult);
        showAkaneBubble("「……（炭治郎看垃圾的眼神 ⟦(눈_눈)⟧）你居然真的點了澳門免費屠龍寶刀！？」", 13, 5200);
      };
      row.appendChild(bScam);
    } else if (ev.refuseBtn) {
      const bRef = document.createElement("button");
      bRef.className = "img-btn btn-ivory sm";
      bRef.innerHTML = `<span class="btn-main">${ev.refuseBtn}</span>`;
      bRef.onclick = () => {
        if (ev.refuseAch) unlockAch(ev.refuseAch);
        if (ev.refuseMemes) unlockMeme(ev.refuseMemes);
        clearActiveVirus("你光速舉手疊甲並硬氣關掉了審查彈窗！");
      };
      row.appendChild(bRef);
    }

    // Always provide Akane Physical Antivirus option inside popup too!
    const bAnti = document.createElement("button");
    bAnti.className = "img-btn btn-crimson sm";
    bAnti.innerHTML = `<span class="btn-main">🔨 物理防毒砸電腦！</span>`;
    bAnti.onclick = triggerAkanePhysicalAntivirus;
    row.appendChild(bAnti);

    $("tut-banner").classList.add("hidden");
    $("virus-popup").classList.remove("hidden");
    if (window.virusDancePip) window.virusDancePip.start();
    startFakeHijackDrama();
    updateLiveCoach();
  }

  function clearActiveVirus(msg = "") {
    STATE.activeVirus = null;
    STATE.ransomLockedIdx = -1;
    const xBtn = $("btn-virus-x");
    xBtn.classList.remove("running");
    xBtn.style.left = ""; xBtn.style.top = "";
    stopFakeHijackDrama();
    if (window.virusDancePip) window.virusDancePip.stop();
    $("virus-popup").classList.add("hidden");
    $("btn-akane-antivirus").classList.add("hidden");
    if (!$("battle-screen").classList.contains("hidden") && STATE.phase !== "ENDED") window.sfx.playBgm(getCurrentSeatBgm(), 850);
    setTimeout(updateLiveCoach, 120);
    deskWave.agitation = 1.0 + STATE.pactsSigned.size * 0.4;
    renderHand();
    if (msg) say("系統清理", msg, "", { voice: "narrator" });
  }

  function triggerAkanePhysicalAntivirus() {
    clearActiveVirus();
    STATE.virusSilencedRounds = 2;
    unlockAch("phys_antivirus");
    unlockMeme([28, 48, 106]);
    window.sfx.playBankaiSlash();
    shakeCam();

    const sm = $("virus-smash-fx");
    sm.classList.remove("hidden");
    sm.style.animation = "none"; void sm.offsetWidth; sm.style.animation = "";
    setTimeout(() => sm.classList.add("hidden"), 950);

    showMemeCG("assets/cg_akane_antivirus.jpg", "【卍解・紅木槌物理防毒！！】過勞三年的緋音青筋爆起一槌砸穿 CRT 老螢幕！所有病毒與勒索紅鎖瞬間灰飛煙滅，0x_NULL 乖乖安靜兩回合！", () => {
      showAkaneBubble("「哈啊……爽多了！什麼防毒軟體都比不上一槌物理斷電好用！」", 10, 4500);
    });
  }

  function onVirusCloseBtnInteract(isClick) {
    const ev = STATE.activeVirus;
    if (!ev) return;
    if (ev.kind === "runaway") {
      if (isClick && STATE.runawayChaseCount >= 4) {
        unlockAch("runaway_x"); unlockMeme(16);
        clearActiveVirus("你以單身二十年的手速終於抓住了長腳逃跑的關閉鍵 [X]！");
        return;
      }
      STATE.runawayChaseCount++;
      window.sfx.playWin98Error();
      const xBtn = $("btn-virus-x");
      xBtn.classList.add("running");
      xBtn.style.left = `${12 + Math.random() * 74}vw`;
      xBtn.style.top = `${14 + Math.random() * 62}vh`;
      if (STATE.runawayChaseCount === 2) showAkaneBubble("「噗哈哈，那個關閉鍵真的長腿跑了！直接點我物理防毒啦！」", 10, 4000);
      return;
    }
    if (isClick) {
      if (ev.kind === "ransom") {
        window.sfx.playWin98Error();
        showAkaneBubble("「勒索病毒關不掉的啦！付蠟燭、公開社死，或直接叫我物理砸電腦！」", 12, 4200);
      } else {
        clearActiveVirus("你用力拍掉了流氓彈窗。");
      }
    }
  }

  // ==================== 序章：零標籤視覺小說冷開場 ====================
  function startPrologue() {
    STATE.proSceneIdx = 0;
    STATE.phase = "PROLOGUE";
    if (titleLive) titleLive.stop();
    window.sfx.playBgm("cellar", 900);
    $("title-screen").classList.add("hidden");
    $("ending-screen").classList.add("hidden");
    $("prologue-screen").classList.remove("hidden");
    loadPrologueScene();
  }

  function loadPrologueScene() {
    const sc = DB.PROLOGUE_SCENES[STATE.proSceneIdx];
    if (!sc) { finishPrologue(); return; }
    if (sc.memes) unlockMeme(sc.memes);

    $("pro-progress").textContent = `PROLOGUE ${STATE.proSceneIdx + 1} / ${DB.PROLOGUE_SCENES.length}`;
    $("pro-kicker").textContent = sc.kicker;
    const img = $("pro-img"); img.src = sc.img; img.style.animation = "none"; void img.offsetWidth; img.style.animation = "";

    const gImg = $("pro-glitch-img");
    if (sc.glitchImg) {
      gImg.src = sc.glitchImg; gImg.classList.remove("hidden");
      setTimeout(() => { gImg.classList.add("flash"); window.sfx.playGlitch(0.18, 0.22); setTimeout(() => gImg.classList.remove("flash"), 200); }, 700);
    } else gImg.classList.add("hidden");

    STATE.proQueue = sc.intro.slice();
    STATE.proWaitingChoice = false;
    STATE.proAfterChoiceDone = false;
    $("pro-choices").classList.add("hidden");
    advancePrologueLine();
  }

  function advancePrologueLine() {
    if (STATE.proTyping) {
      clearTypeTimer(); setRichText($("pro-text"), STATE.proFullText); STATE.proTyping = false; return;
    }
    if (STATE.proWaitingChoice) return;

    if (STATE.proQueue.length > 0) {
      const line = STATE.proQueue.shift();
      const isNar = line.type === "nar" || line.sp === "旁白";
      const spEl = $("pro-speaker"), txtEl = $("pro-text");
      spEl.textContent = line.sp;
      spEl.classList.toggle("is-nar", isNar);
      txtEl.classList.toggle("is-nar", isNar);
      $("pro-next-hint").textContent = "點擊或按空白鍵繼續 ▾";

      const full = fmt(line.text);
      STATE.proFullText = full;
      const vId = detectVoice(line.sp, full);
      runSlowTypewriter(txtEl, full, vId, () => { STATE.proTyping = false; }, () => { STATE.proTyping = true; });
      return;
    }

    const sc = DB.PROLOGUE_SCENES[STATE.proSceneIdx];
    if (!STATE.proAfterChoiceDone && sc && sc.choices) {
      STATE.proWaitingChoice = true;
      $("pro-next-hint").textContent = "請從右側選擇你的行動 ▸";
      const box = $("pro-choices");
      box.innerHTML = "";
      sc.choices.forEach(c => {
        const btn = document.createElement("button");
        btn.className = "side-choice-btn";
        btn.textContent = c.label;
        btn.onclick = () => onPrologueChoice(c);
        box.appendChild(btn);
      });
      box.classList.remove("hidden");
    } else {
      STATE.proSceneIdx++;
      loadPrologueScene();
    }
  }

  function onPrologueChoice(c) {
    if (c.ach) unlockAch(c.ach);
    if (c.memes) unlockMeme(c.memes);
    if (c.fakeEnding) { triggerFakeCreditsSpeedrun(); return; }
    if (c.foley) window.sfx.playFoley(c.foley);
    $("pro-choices").classList.add("hidden");
    STATE.proWaitingChoice = false;
    STATE.proAfterChoiceDone = true;
    STATE.proQueue = (c.script || []).slice();
    advancePrologueLine();
  }

  function triggerFakeCreditsSpeedrun() {
    $("fake-credits-screen").classList.remove("hidden");
    $("fc-smash-box").classList.add("hidden");
    const roll = document.querySelector(".fake-credits-roll");
    roll.style.animation = "none"; void roll.offsetWidth; roll.style.animation = "";
    window.sfx.playFakeCreditsPiano();
    setTimeout(() => {
      const sh = $("fc-shatter"); sh.classList.remove("active"); void sh.offsetWidth; sh.classList.add("active");
      window.sfx.playGlassShatter();
      setTimeout(() => $("fc-smash-box").classList.remove("hidden"), 220);
    }, 2800);
  }

  function finishPrologue() {
    clearTypeTimer();
    STATE.playerName = $("pro-player-name").value.trim() || "林硯";
    STATE.maxLives = Number($("pro-diff-select").value) || 6;
    $("prologue-screen").classList.add("hidden");
    beginBattleRun();
  }

  // ==================== 幕間過場（支援第四席熱咖啡 禁忌越線 戀愛選項！） ====================
  function playCutscene(slides, onDone) {
    STATE.cutQueue = slides; STATE.cutIdx = 0; STATE.cutAfterCb = onDone;
    STATE.cutWaitingChoice = false;
    $("cutscene-choices").classList.add("hidden");
    $("cutscene-screen").classList.remove("hidden");
    renderCutsceneSlide();
  }
  function renderCutsceneSlide() {
    const s = STATE.cutQueue[STATE.cutIdx];
    if (!s) { finishCutscene(); return; }
    STATE.cutWaitingChoice = false;
    $("cutscene-choices").classList.add("hidden");
    $("cutscene-progress").textContent = `INTERMISSION ${STATE.cutIdx + 1} / ${STATE.cutQueue.length}`;
    const img = $("cutscene-img"); img.src = s.img; img.style.animation = "none"; void img.offsetWidth; img.style.animation = "";
    $("cutscene-kicker").textContent = s.kicker || "";
    $("cutscene-title").textContent = s.title || "";
    $("cutscene-sub").textContent = fmt(s.sub || "");
    if (s.foley && s.foley !== "silent") window.sfx.playFoley(s.foley);
    else if (s.foley === "silent") window.sfx.playBgm("knife", 1200);

    STATE.cutFullText = fmt(s.text || "");
    const el = $("cutscene-text");
    runSlowTypewriter(el, STATE.cutFullText, "narrator", () => {
      STATE.cutTyping = false;
      maybeShowCutsceneChoice(s);
    }, () => { STATE.cutTyping = true; });
  }
  function maybeShowCutsceneChoice(s) {
    if (!s || !s.choice) return;
    STATE.cutWaitingChoice = true;
    $("cutscene-next-hint").textContent = "請從右側選擇 ▸";
    const box = $("cutscene-choices"); box.innerHTML = "";
    [s.choice.optA, s.choice.optB].forEach(opt => {
      const btn = document.createElement("button");
      btn.className = "side-choice-btn";
      btn.textContent = opt.label;
      btn.onclick = (e) => {
        e.stopPropagation();
        if (opt.ach) unlockAch(opt.ach);
        if (opt.memes) unlockMeme(opt.memes);
        window.sfx.playRomanceShimmer();
        box.classList.add("hidden");
        STATE.cutWaitingChoice = false;
        setRichText($("cutscene-text"), opt.reply);
        $("cutscene-sub").textContent = "點擊畫面繼續 ▾";
        $("cutscene-next-hint").textContent = "點擊繼續 ▾";
      };
      box.appendChild(btn);
    });
    box.classList.remove("hidden");
  }
  function advanceCutscene() {
    if ($("cutscene-screen").classList.contains("hidden") || STATE.cutWaitingChoice) return;
    if (STATE.cutTyping) {
      clearTypeTimer(); setRichText($("cutscene-text"), STATE.cutFullText); STATE.cutTyping = false;
      maybeShowCutsceneChoice(STATE.cutQueue[STATE.cutIdx]);
      return;
    }
    STATE.cutIdx++;
    if (STATE.cutIdx >= STATE.cutQueue.length) finishCutscene();
    else renderCutsceneSlide();
  }
  function finishCutscene() {
    clearTypeTimer(); STATE.cutTyping = false; STATE.cutWaitingChoice = false;
    $("cutscene-choices").classList.add("hidden");
    $("cutscene-screen").classList.add("hidden");
    const cb = STATE.cutAfterCb; STATE.cutAfterCb = null;
    if (cb) cb();
  }

  // ==================== 3 根手繪精力蠟燭 (AP) ＋ 3 張超大策略手牌 ====================
  function renderAP() {
    $("ap-count-txt").textContent = `${STATE.ap} / ${STATE.maxAp}`;
    const row = $("ap-candles-row");
    row.innerHTML = "";
    const slots = Math.max(STATE.maxAp, STATE.ap);
    for (let i = 0; i < slots; i++) {
      const im = document.createElement("img");
      const lit = i < STATE.ap;
      im.src = lit ? "assets/ap_candle_on.png" : "assets/ap_candle_off.png";
      im.className = "ap-candle-img " + (lit ? "lit" : "out");
      im.title = lit ? "燃燒中的精力蠟燭（出牌/詐唬/額外驗畫各耗 1 根）" : "已熄滅的精力蠟燭";
      row.appendChild(im);
    }
    const unread = DB.ENV_INSPECTS.some(it => (STATE.envStage[it.id] || 0) < it.stages.length);
    $("explore-dot").classList.toggle("done", !unread);
  }

  function spendAP(cost = 1) {
    if (STATE.ap < cost) return false;
    STATE.ap -= cost;
    window.sfx.playCandleBlow();
    renderAP(); renderHand(); updateActionButtons();
    return true;
  }

  function drawCards(n) {
    for (let i = 0; i < n; i++) {
      if (STATE.hand.length >= 3) break;
      if (STATE.deck.length === 0) {
        if (STATE.discard.length === 0) break;
        STATE.deck = shuffle(STATE.discard); STATE.discard = [];
      }
      const cid = STATE.deck.pop();
      if (cid) STATE.hand.push(cid);
    }
    if (STATE.hand.length >= 2 && STATE.hand.every(id => id === "red_exit")) unlockMeme([54, 65]);
    if (n > 0) window.sfx.playCardDeal(Math.min(3, n));
    renderHand(n > 0);
  }

  function renderHand(animateDeal = false) {
    const row = $("hand-cards-row");
    row.innerHTML = "";
    STATE.hand.forEach((cid, idx) => {
      const c = DB.CARDS[cid];
      if (!c) return;
      const locked = (idx === STATE.ransomLockedIdx);
      const practiceAllowed = !STATE.practiceMode || (STATE.practiceStep === 2 && idx === 0);
      const practiceHighlight = STATE.practiceMode && STATE.practiceStep === 2 && idx === 0;
      const canUse = STATE.phase === "PLAYER_TURN" && STATE.ap >= c.apCost && !locked && practiceAllowed;
      const btn = document.createElement("button");
      btn.className = `tcard type-${c.type}` + (!canUse ? " unaffordable" : "") + (locked ? " ransom-locked" : "") + (!practiceAllowed ? " practice-locked" : "") + (practiceHighlight ? " tut-highlight" : "") + (animateDeal ? " deal-in" : "");
      if (animateDeal) btn.style.animationDelay = `${idx * 180}ms`;
      btn.style.backgroundImage = `url("${c.frame}")`;
      btn.innerHTML = `
        <span class="tcard-cost">🕯️ 耗 ${c.apCost} 蠟燭</span>
        <div class="tcard-name">${c.name}</div>
        <div class="tcard-desc">${c.desc}</div>
        ${locked ? `<div class="ransom-lock-overlay"><img src="assets/virus_lock.png" alt="勒索鎖" /><span>勒索紅鏈鎖定！</span></div>` : ""}
      `;
      btn.onmouseenter = () => { if (!locked) window.sfx.playCardHover(); };
      btn.onclick = () => onHandCardClick(idx);
      row.appendChild(btn);
    });
  }

  function onHandCardClick(handIdx) {
    if (STATE.phase !== "PLAYER_TURN") return;
    if (STATE.practiceMode && !(STATE.practiceStep === 2 && handIdx === 0)) { recordWrongTutClick(); return; }
    resetIdleTimer();
    if (handIdx === STATE.ransomLockedIdx) {
      window.sfx.playWin98Error();
      showAkaneBubble("「這張牌被勒索病毒上紅鏈了！處理病毒彈窗或點我【物理防毒】就能解開！」", 12, 4200);
      return;
    }
    const cid = STATE.hand[handIdx];
    const c = DB.CARDS[cid];
    if (!c) return;

    if (!STATE.mandatoryUvDone) {
      showAkaneBubble("「先點中間的【拍品畫作】照 UV 紫光燈再出牌啦！別急著瞎出！」", 12, 3600);
      return;
    }
    if (!spendAP(c.apCost)) {
      showAkaneBubble(`「${STATE.maxAp} 根精力蠟燭全燒光啦！直接搶標、推給對面或開牌吧！」`, 6, 3600);
      return;
    }

    STATE.hand.splice(handIdx, 1);
    if (STATE.ransomLockedIdx > handIdx) STATE.ransomLockedIdx--;
    STATE.discard.push(cid);
    STATE.playedCardsThisHand++;
    if (STATE.playedCardsThisHand === 2) unlockMeme(39);
    if (STATE.playedCardsThisHand === 3) unlockMeme(108);
    window.sfx.playCardPlay();
    resolveStrategyCard(c);
  }

  function resolveStrategyCard(c) {
    const seat = DB.SEATS[STATE.seatIdx];
    if (c.id === "oblique") {
      const trueCnt = STATE.seals.filter(Boolean).length;
      const parity = trueCnt % 2 === 0 ? "偶數 (0/2/4 枚)" : "奇數 (1/3/5 枚)";
      const hidden = [0, 1, 2, 3, 4].filter(i => !STATE.revealedSeals.has(i));
      let extra = "";
      if (hidden.length > 0) {
        const p = pick(hidden); STATE.revealedSeals.add(p); uvTable.markRevealedExternally(p);
        extra = `並揭開【印${p + 1}：${STATE.seals[p] ? "真跡" : "贗品"}】！`;
      }
      $("lot-odd-hint").textContent = `斜光結果：真跡總數為【${parity}】`;
      if (STATE.practiceMode) {
        STATE.practiceStep = 3;
        say("拍賣官・緋音", `「水啦！已經有 2 枚【真跡】，斜光又算出總數是【奇數】——代表至少 3 枚真跡，這幅 100% 是真畫！現在點右下閃紅光的【搶標押封】直接贏下來！」`, "【跟紅框操作 3/4】點右下角【搶標押封】", { actor: "opp" });
        renderPracticeStep();
        renderAP();
        return;
      }
      say(STATE.playerName, `「打出《斜光透視》！這張畫真跡總數是【${parity}】，${extra}」`, "", { voice: "narrator" });
    } else if (c.id === "meegeren") {
      STATE.oppSawOverride = !STATE.seals[STATE.oppPeekIdx];
      unlockMeme([29, 98]);
      flashImpactWord("invert");
      say(STATE.playerName, "「鏡花水月・改情報！你什麼時候產生了剛才看到的是真跡的錯覺？」", "", { voice: "narrator" });
    } else if (c.id === "uno_rev") {
      const prevHolder = STATE.holder;
      STATE.holder = STATE.holder === "opp" ? "player" : "opp";
      STATE.unoUsedThisHand = true;
      unlockMeme(11);
      flashImpactWord("invert");
      window.spriteDirector.setMood("opp", 12, 2200, "recoil");
      if (prevHolder === "opp" && STATE.seatIdx === 0 && Math.random() < 0.45) {
        unlockMeme(2);
        showMemeCG("assets/cg_meme_spiderman.jpg", "【全員蜘蛛人互指！】這幅畫到底歸誰！？緋音、小夏、小黑人與影子小魔瞬間套上廉價網格頭套瘋狂互甩黑鍋！", null);
      }
      say(STATE.playerName, `「UNO 迴轉！！持標權霸道甩給【${STATE.holder === "player" ? STATE.playerName : seat.name}】！」`, "", { voice: "narrator" });
    } else if (c.id === "tease_crack") {
      const tLines = seat.teaseLines[Math.min(STATE.teaseStage, seat.teaseLines.length - 1)];
      STATE.teaseStage++;
      STATE.oppMindCracks = Math.min(3, STATE.oppMindCracks + 1);
      window.sfx.playMindCrack(STATE.oppMindCracks >= 3);
      unlockMeme(92);
      updateHUD();
      playVNQueue(tLines, () => {
        STATE.phase = "PLAYER_TURN";
        updateHUD(); renderHand(); renderAP(); resetIdleTimer();
      });
      return;
    } else if (c.id === "double_down") {
      STATE.doubleDownActive = true; STATE.wager = 2;
      unlockMeme(41);
      if (STATE.playerLives <= 3) {
        unlockMeme([94, 92, 97]);
        showMemeCG("assets/cg_meme_kaogei_trio.jpg", "【狂賭顏藝三重奏！】殘血還敢加碼！？緋音縮瞳狂笑、小黑人露出穿桌尖下巴，小夏當場噴泉崩潰！", null);
      }
      say(STATE.playerName, "「全速前進 DA☆ 打出《狂賭加碼》！這局鎖死 2 封，贏了還能贖回 1 封！」", "", { voice: "narrator" });
    } else if (c.id === "red_exit") {
      STATE.phase = "REVEALING";
      STATE.passiveStreak++;
      if (STATE.passiveStreak >= 3) { unlockAch("roll_safe_pass"); unlockMeme(1); }
      say(STATE.playerName, "「打出《裝死換畫》！只要我不碰這張鬼畫就不會輸——直接塞碎紙機換下一幅！」", "", { voice: "narrator" });
      updateHUD(); renderHand();
      const tok = STATE.runToken;
      setTimeout(() => { if (tok === STATE.runToken) startNextLot(); }, 1150);
      return;
    } else if (c.id === "relic_natsu") {
      STATE.revealedSeals.add(STATE.oppPeekIdx); uvTable.markRevealedExternally(STATE.oppPeekIdx);
      STATE.oppMindCracks = Math.min(3, STATE.oppMindCracks + 1);
      say(STATE.playerName, `「發動王牌《未插線耳機》！偷聽到對手看的印${STATE.oppPeekIdx + 1}是【${STATE.seals[STATE.oppPeekIdx] ? "真跡" : "贗品"}】，並震出 +1 心防裂痕！」`, "", { voice: "narrator" });
    } else if (c.id === "relic_mio") {
      const hidden = shuffle([0, 1, 2, 3, 4].filter(i => !STATE.revealedSeals.has(i))).slice(0, 2);
      hidden.forEach(i => { STATE.revealedSeals.add(i); uvTable.markRevealedExternally(i); });
      STATE.oppSkillSealed = true;
      say(STATE.playerName, `「發動王牌《燒歪的紅尺》！直接量開 ${hidden.length} 枚隱藏印記，並封鎖對手本局放招！」`, "", { voice: "narrator" });
    } else if (c.id === "relic_jin") {
      STATE.phase = "REVEALING";
      STATE.holder = STATE.holder === "opp" ? "player" : "opp";
      window.sfx.playCylinderSpin(); flashImpactWord("gavel");
      say(STATE.playerName, "「發動王牌《猜拳左輪》！持標權鎖定並直接開牌，不給對面反悔！」", "", { voice: "narrator" });
      updateHUD(); renderHand();
      const tok = STATE.runToken;
      setTimeout(() => { if (tok === STATE.runToken) runRevealTheater(); }, 850);
      return;
    } else if (c.id === "relic_vivian") {
      STATE.playerLives = Math.min(STATE.maxLives, STATE.playerLives + 1);
      STATE.vivianRelicActive = true; STATE.wager = 2;
      say(STATE.playerName, "「發動王牌《STONKS 懷錶》！立刻贖回 +1 枚存在封，本局贏牌必砸 2 封！」", "", { voice: "narrator" });
    }

    updateHUD(); renderHand(); renderAP();
  }

  // ==================== 環顧地窖（7大爆笑彩蛋點！） ====================
  function openExploreModal() {
    if (STATE.phase !== "PLAYER_TURN") return;
    if (STATE.practiceMode) { recordWrongTutClick(); return; }
    resetIdleTimer();
    window.sfx.playPaperRustle();
    window.sfx.playBgm("cellar", 700);
    const grid = $("explore-grid");
    grid.innerHTML = "";
    DB.ENV_INSPECTS.forEach(item => {
      if (item.id === "akane_pin" && DB.SEATS[STATE.seatIdx].isBoss) return;
      const stg = STATE.envStage[item.id] || 0;
      const done = stg >= item.stages.length;
      const card = document.createElement("div");
      card.className = "explore-card";
      card.innerHTML = `
        <img src="${item.img}" alt="${item.name}" />
        <h4>${item.name}</h4>
        <p>${done ? "（已被你摸透了，但還可以再重溫一次）" : (stg === 0 ? "看起來超可疑，點擊湊過去研究一下" : "裡面好像還藏著壓軸秘密！再翻一次！")}</p>
      `;
      card.onclick = () => triggerExploreItem(item);
      grid.appendChild(card);
    });
    $("explore-modal").classList.remove("hidden");
  }

  function triggerExploreItem(item) {
    $("explore-modal").classList.add("hidden");
    const stg = Math.min(STATE.envStage[item.id] || 0, item.stages.length - 1);
    const seq = item.stages[stg];
    STATE.envStage[item.id] = (STATE.envStage[item.id] || 0) + 1;

    playVNQueue(seq, () => {
      if (item.id === "dehumidifier" && STATE.envStage.dehumidifier >= 2 && !STATE.hasCoffeeReceipt) {
        STATE.hasCoffeeReceipt = true;
        unlockAch("trash_king");
        updateHUD();
        showMemeCG("assets/prop_receipt.png", "【除濕機濾網大發現！】2026.10.31 凌晨兩點購買「兩杯熱美式」的超商發票——白井蒼案發當晚不是獨自一人！對神崎 澪出示可立刻解鎖同盟線！", () => {
          if (DB.SEATS[STATE.seatIdx].id === "mio") {
            STATE.oppMindCracks = 3; updateHUD();
            say("神崎 澪", "「等一下……你手裡那張皺巴巴的紙是 2026.10.31 的發票！？（左上已解鎖【★ 觸發隱藏 IF 線】！）」", "", { actor: "opp" });
          }
          STATE.phase = "PLAYER_TURN"; window.sfx.playBgm(getCurrentSeatBgm(), 750); updateHUD(); renderAP(); renderHand(); resetIdleTimer();
        });
        return;
      }
      if (item.id === "clock" && STATE.envStage.clock >= 2) unlockAch("time_master");
      if (item.id === "akane_pin" && STATE.envStage.akane_pin >= 2) unlockAch("harass_boss");
      if (item.id === "redacted_report") unlockAch("redacted_98");
      if (item.id === "air_bento") unlockAch("air_bento");
      if (item.id === "apology_123") unlockAch("freedom_123");
      STATE.phase = "PLAYER_TURN"; window.sfx.playBgm(getCurrentSeatBgm(), 750); updateHUD(); renderAP(); renderHand(); resetIdleTimer();
    });
  }

  // ==================== 主流程：開局、切席、無標籤破冰 ====================
  function resetAllBattleOverlays() {
    clearTimeout(idleTimer);
    clearTypeTimer();
    clearTutHighlights();
    clearActiveVirus();
    hideCoachPointer();
    if (uvTable) uvTable.setOpen(false);
    window.sfx.stopUvHum();
    window.sfx.stopSpecialSfx();
    ["tut-banner", "audio-mixer-pop", "uv-modal", "pact-modal", "explore-modal",
     "reveal-modal", "loot-modal", "buttons-modal", "confirm-modal", "meme-cg-modal",
     "bsod-overlay", "vn-choices", "newbie-rule-modal"].forEach(id => {
      const el = $(id);
      if (el) el.classList.add("hidden");
    });
    STATE.practiceMode = false;
    STATE.practiceStep = -1;
    document.body.classList.remove("cinema-mode", "practice-mode");
    if ($("camera-stage")) $("camera-stage").classList.remove("closeup");
    setCursor("cursor-pen");
  }

  function beginBattleRun() {
    STATE.runToken++;
    resetAllBattleOverlays();
    META.loops++; saveMeta(META); updateMetaBadges();
    window.sfx.startDrone();

    STATE.playerLives = STATE.maxLives;
    STATE.shieldOnce = 0;
    STATE.seatIdx = 0;
    STATE.mioAlly = false;
    STATE.hasCoffeeReceipt = false;
    STATE.envStage = {};
    STATE.handNumberTotal = 0;
    STATE.skipTutCount = 0;
    STATE.passiveStreak = 0;
    STATE.lossStreak = 0;
    STATE.virusSilencedRounds = 0;
    STATE.activeVirus = null;
    STATE.ransomLockedIdx = -1;
    STATE.pactsSigned.clear();
    STATE.permNoFold = false; STATE.permFakeTwoDmg = false; STATE.dilemmaDoneThisRun = false;
    STATE.maxAp = 3; STATE.ap = 3;
    STATE.deck = shuffle(DB.BASE_DECK); STATE.discard = []; STATE.hand = [];
    STATE.lotDeck = shuffle(DB.RELICS); STATE.lotIdx = 0;
    vaultRoom.resetDefeated();
    deskWave.dead = false; deskWave.agitation = 1.0;

    $("battle-screen").classList.remove("hidden");
    if (titleLive && titleLive.abyssOverdrive) {
      setTimeout(() => showAkaneBubble("「走後門按 0123 暗碼開深淵模式進來的？行，今天算你 VIP，開局多保重喔！」", 10, 5200), 1400);
    }
    startAkanePracticeHand();
  }

  function enterSeat(idx, opts = {}) {
    STATE.seatIdx = idx;
    const seat = DB.SEATS[idx];
    STATE.oppLives = seat.lives;
    STATE.oppMaxLives = seat.lives;
    STATE.oppMindCracks = (seat.id === "mio" && STATE.hasCoffeeReceipt) ? 2 : 0;
    STATE.teaseStage = 0;
    STATE.gazeClicks = 0;
    STATE.halfHpKnifeDone = false;
    STATE.bluffsLeftThisSeat = 2;
    STATE.trapHealUsedThisSeat = false;
    STATE.skillCd = 1;
    STATE.domainActive = false;

    clearActiveVirus();
    document.body.classList.remove("cinema-mode");
    $("camera-stage").classList.remove("closeup");
    $("akane-wrap").classList.toggle("hidden", !!seat.isBoss);
    vaultRoom.setScene(seat.defaultBg, "none");
    if (seat.isBoss && opts && typeof opts.bossBgmStartAt === "number" && opts.bossBgmStartAt > 1) {
      window.sfx.playBgm("boss", 280, true, opts.bossBgmStartAt);
    } else {
      window.sfx.playBgm(seat.isBoss ? "boss" : "duel", 950);
    }
    window.spriteDirector.setActorChar("opp", seat.id);
    if (!seat.isBoss) window.spriteDirector.setMood("akane", 2, 2200, "nod");

    updateHUD();
    playVNQueue(seat.entrySetup, () => showSeatChoices(seat), true);
  }

  function showSeatChoices(seat) {
    STATE.phase = "VN_CHOICE";
    if ($("hud-goal-phase")) $("hud-goal-phase").textContent = "劇情抉擇中";
    setUIMode("vn");
    $("dialogue-sub").textContent = "請從右側選擇你的回應 ▸";
    $("dialogue-next-arrow").classList.add("hidden");

    const box = $("vn-choices");
    box.innerHTML = "";
    seat.entryChoices.forEach(opt => {
      const btn = document.createElement("button");
      btn.className = "side-choice-btn";
      btn.textContent = opt.label;
      btn.onclick = () => {
        box.classList.add("hidden");
        if (opt.ach) unlockAch(opt.ach);
        if (opt.memes) unlockMeme(opt.memes);
        if (opt.crackBonus) STATE.oppMindCracks = Math.min(3, STATE.oppMindCracks + opt.crackBonus);
        if (opt.foley) window.sfx.playFoley(opt.foley);
        if (opt.flyAirplane) flyPaperAirplane();
        updateHUD();

        const runScript = () => playVNQueue(opt.script, () => startNextLot(true));
        if (opt.triggerBsod && opt.memeCG) {
          showBSOD("您的反派 AI《0x_NULL》遭到《消保法》強制檢舉攻擊，必須重新啟動！", "錯誤代碼：CRITICAL_CONSUMER_LAW (0x00000500)", () => {
            showMemeCG(opt.memeCG, opt.memeCaption, runScript);
          });
        } else if (opt.triggerBsod) {
          showBSOD("您的反派 AI《0x_NULL》無法解析《重低音大悲咒電音》，當場 500 報錯！", "正在緊急清除深度學習快取……", runScript);
        } else if (opt.memeCG) {
          showMemeCG(opt.memeCG, opt.memeCaption, runScript);
        } else {
          runScript();
        }
      };
      box.appendChild(btn);
    });
    box.classList.remove("hidden");
  }

  function startNextLot(isFirstHand = false) {
    if (STATE.playerLives <= 0) { triggerEnding("BAD_FRAMED"); return; }
    if (STATE.oppLives <= 0) { handleSeatDefeated(); return; }

    // 汗流浹背雙紅鈕絕境攔截
    if (!STATE.dilemmaDoneThisRun && STATE.playerLives <= 2 && STATE.pactsSigned.size < 2) {
      STATE.dilemmaDoneThisRun = true;
      unlockMeme(7);
      window.sfx.playGlitch(0.22, 0.32);
      $("buttons-modal").classList.remove("hidden");
      return;
    }

    setUIMode("duel");
    clearActiveVirus();
    if (STATE.virusSilencedRounds > 0) STATE.virusSilencedRounds--;

    STATE.handNumberTotal++;
    const seat = DB.SEATS[STATE.seatIdx];
    if (STATE.lotIdx >= STATE.lotDeck.length) { STATE.lotDeck = shuffle(DB.RELICS); STATE.lotIdx = 0; }
    const lot = STATE.lotDeck[STATE.lotIdx++];
    STATE.currentLot = lot;
    STATE.holder = null;
    STATE.wager = 1;
    STATE.ap = STATE.maxAp;
    STATE.playedCardsThisHand = 0;
    STATE.revealedSeals.clear();
    STATE.oppSawOverride = null;
    STATE.mandatoryUvDone = false;
    STATE.inspectedOppThisHand = false;
    STATE.doubleDownActive = false;
    STATE.vivianRelicActive = false;
    STATE.oppSkillSealed = false;
    STATE.unoUsedThisHand = false;
    STATE.roundNoFoldOpp = false;
    STATE.roundAllInTwoDmg = false;
    if (STATE.skillCd > 0) STATE.skillCd--;

    const isTrueLot = Math.random() < 0.5;
    const tCount = isTrueLot ? pick([3, 3, 4, 5]) : pick([0, 1, 2, 2]);
    STATE.seals = shuffle([0, 1, 2, 3, 4].map(i => i < tCount));
    STATE.oppPeekIdx = Math.floor(Math.random() * 5);

    let allyNote = "";
    if (STATE.mioAlly) {
      const aIdx = (STATE.oppPeekIdx + 1) % 5;
      STATE.revealedSeals.add(aIdx);
      allyNote = `【神崎 澪歪尺同盟】已先量出 印${aIdx + 1}：${STATE.seals[aIdx] ? "真跡" : "贗品"}！`;
    }

    $("lot-thumb-img").src = `assets/${lot.id}.jpg`;
    $("lot-title").textContent = `${lot.code} ${lot.title}`;
    $("lot-odd-hint").textContent = "5 印中 ≥3 真為真跡 · 單局最多碎 2 封";

    uvTable.prepare(lot.id, STATE.seals, STATE.oppPeekIdx, { charges: 1, jammed: !!seat.isBoss, clueHint: lot.clueHint });
    STATE.revealedSeals.forEach(i => uvTable.markRevealedExternally(i));

    unlockMeme(40);
    window.sfx.playCandleLight();
    if (STATE.playerLives <= 2) window.sfx.playHeartbeat(true);
    drawCards(isFirstHand ? 3 : 2);
    STATE.phase = "PLAYER_TURN";
    renderAP();
    updateHUD();

    startHandTutorial();

    const oppSeesTrue = STATE.seals[STATE.oppPeekIdx];
    const tell = Math.random() > seat.tellHonesty ? seat.tells.bluff : (oppSeesTrue ? seat.tells.true : seat.tells.fake);
    window.spriteDirector.setMood("opp", 3, 1800, "nod");
    say(seat.name, pick(oppSeesTrue ? seat.lines.peekTrue : seat.lines.peekFake), allyNote || `【微表情】${tell}`, { actor: "opp" });

    if (STATE.handNumberTotal >= 3 && STATE.virusSilencedRounds <= 0 && Math.random() < 0.45) {
      const tok = STATE.runToken;
      setTimeout(() => {
        if (tok === STATE.runToken && STATE.phase === "PLAYER_TURN" && !hasAnyBlockingModalOpen()) triggerVirusEvent();
      }, 2400);
    }
    resetIdleTimer();
  }

  // ==================== HUD 與按鍵更新 ====================
  function renderWaxRow(container, current, max, isBoss = false) {
    container.innerHTML = "";
    for (let i = 0; i < max; i++) {
      const im = document.createElement("img");
      im.title = DB.EXISTENCE_SEALS[i] ? `第 ${i + 1} 封：${DB.EXISTENCE_SEALS[i].name}` : "存在抵押封";
      im.src = i < current ? ((current === 1 && i === 0) ? "assets/wax_cracked.png" : (isBoss && i === max - 1 ? "assets/wax_demon.png" : "assets/wax_full.png")) : "assets/wax_broken.png";
      container.appendChild(im);
    }
  }

  function updateHUD() {
    const seat = DB.SEATS[STATE.seatIdx];
    if (STATE.practiceMode) {
      $("hud-seat-num").textContent = "熱身教學 · 0/5";
      $("hud-opp-name").textContent = "拍賣官・緋音";
      $("hud-opp-role").textContent = "新手手把手試打局（跟紅框按就贏！）";
      $("hud-ally-badge").classList.add("hidden");
      $("hud-receipt-badge").classList.add("hidden");
      for (let i = 0; i < 3; i++) $(`mpip-${i}`).classList.remove("filled");
      $("btn-trigger-if").classList.add("hidden");
      renderWaxRow($("opp-wax-row"), STATE.oppLives, STATE.oppMaxLives, false);
    } else {
      $("hud-seat-num").textContent = `${seat.seatNum} · ${STATE.seatIdx + 1}/5`;
      $("hud-opp-name").textContent = seat.name;
      $("hud-opp-role").textContent = seat.role;
      $("hud-ally-badge").classList.toggle("hidden", !STATE.mioAlly);
      $("hud-receipt-badge").classList.toggle("hidden", !STATE.hasCoffeeReceipt);

      for (let i = 0; i < 3; i++) $(`mpip-${i}`).classList.toggle("filled", i < STATE.oppMindCracks);

      const canSingularity = seat.isBoss && STATE.oppMindCracks >= 3 && META.unlockedEndings.length >= 2;
      const canSeatIf = !seat.isBoss && STATE.oppMindCracks >= 3 && !(seat.id === "jin" && STATE.pactsSigned.size > 0);
      const ifBtn = $("btn-trigger-if");
      ifBtn.classList.toggle("hidden", !(canSeatIf || canSingularity));
      if (canSeatIf || canSingularity) ifBtn.querySelector(".btn-main").textContent = `★ ${seat.ifOption.btnLabel.slice(0, 10)}…`;

      renderWaxRow($("opp-wax-row"), STATE.oppLives, STATE.oppMaxLives, !!seat.isBoss);
    }
    $("player-wax-name").textContent = STATE.playerName;
    renderWaxRow($("player-wax-row"), STATE.playerLives, STATE.maxLives, false);

    const nextS = DB.EXISTENCE_SEALS[Math.max(0, STATE.playerLives - 1)];
    $("next-seal-loss").textContent = nextS ? `下封：${nextS.name}` : "所有權歸零";

    $("hud-goal-phase").textContent = STATE.phase === "VN_SCRIPT" || STATE.phase === "VN_CHOICE"
      ? "劇情演出中"
      : (!STATE.mandatoryUvDone ? "① 請先點拍品 UV 驗畫" : (STATE.holder ? "③ 落槌開牌或反制" : "② 燒蠟燭出牌與搶標"));
    $("hud-emet-balance").textContent = STATE.pactsSigned.size >= 2 ? `MET 侵蝕（烙印 ${STATE.pactsSigned.size}）` : `EMET 清醒（烙印 ${STATE.pactsSigned.size}）`;
    $("hud-emet-balance").style.color = STATE.pactsSigned.size >= 2 ? "#FF6B7E" : "#8BE0DC";

    const tw = $("tray-wax-wrap"); tw.innerHTML = "";
    for (let i = 0; i < STATE.wager; i++) { const im = document.createElement("img"); im.src = "assets/wax_full.png"; tw.appendChild(im); }
    $("tray-holder-label").textContent = STATE.holder === "player"
      ? `${STATE.playerName} 持標 (押 ${STATE.wager} 封)`
      : STATE.holder === "opp" ? `${STATE.practiceMode ? "緋音" : seat.name} 持標 (押 ${STATE.wager} 封)` : `無人持標 · 底注 ${STATE.wager} 封`;

    for (let i = 0; i < 5; i++) {
      const p = $(`seal-pill-${i}`); p.className = "seal-pill";
      if (STATE.revealedSeals.has(i)) { p.classList.add(STATE.seals[i] ? "true" : "fake"); p.textContent = `${i + 1}${STATE.seals[i] ? "真" : "偽"}`; }
      else if (i === STATE.oppPeekIdx) { p.classList.add("opp"); p.textContent = `${i + 1}敵`; }
      else p.textContent = `${i + 1}?`;
    }
    $("uv-charge-lbl").textContent = `UV:${uvTable ? uvTable.chargesLeft : 1}`;
    $("lot-uv-hint").textContent = STATE.mandatoryUvDone ? `已驗 ${STATE.revealedSeals.size}/5 印` : "點此驗畫";
    if (STATE.coachEnabled && STATE.phase === "PLAYER_TURN") {
      const hintEl = $("lot-odd-hint");
      if (hintEl && !hintEl.textContent.startsWith("斜光結果")) {
        if (!STATE.mandatoryUvDone) {
          hintEl.textContent = "💡 先點畫驗真假（≥3真=真畫自己搶；≤2真=假畫推對面）";
        } else {
          let tK = 0, fK = 0;
          STATE.revealedSeals.forEach(idx => { if (STATE.seals[idx]) tK++; else fK++; });
          if (tK >= 3) hintEl.textContent = `★ 已確定真畫（${tK}真）→ 建議【搶標押封】穩贏！`;
          else if (fK >= 3) hintEl.textContent = `★ 已確定假畫（${fK}偽）→ 建議【推給對手】或打 UNO 坑殺！`;
          else if (tK > fK) hintEl.textContent = `💡 目前偏真（${tK}真${fK}偽）→ 可【搶標】或燒蠟燭出牌探底`;
          else if (fK > tK) hintEl.textContent = `💡 目前偏假（${tK}真${fK}偽）→ 可【推給對手】或出牌再驗`;
          else hintEl.textContent = `💡 目前五五波（${tK}真${fK}偽）→ 建議打《斜光透視》或先推試探`;
        }
      }
    }
    $("vfx-blood").classList.toggle("tainted", STATE.pactsSigned.has("PEEK"));
    updateActionButtons();
    setTimeout(updateLiveCoach, 80);
  }

  function updateActionButtons() {
    const btnClaim = $("btn-claim"), btnPass = $("btn-pass"), btnBluff = $("btn-bluff"), btnFold = $("btn-fold");
    if (STATE.practiceMode) {
      const canClaimNow = STATE.phase === "PLAYER_TURN" && STATE.practiceStep === 3;
      $("btn-claim-main").textContent = canClaimNow ? "搶標押封！" : "等待步驟";
      $("btn-claim-sub").textContent = canClaimNow ? "確定真畫・點此必贏！" : "請先跟上方紅框操作";
      btnClaim.disabled = !canClaimNow;
      $("btn-pass-main").textContent = "推給對手";
      $("btn-pass-sub").textContent = "假畫時才用（本局真畫）";
      btnPass.disabled = true;
      btnBluff.disabled = true;
      $("btn-bluff-sub").textContent = "熱身局暫停使用";
      btnFold.disabled = true;
      $("btn-fold-sub").textContent = "熱身局不會輸";
      return;
    }
    const lockedByTut = STATE.tutMode === "hand1" && STATE.tutStep === 0;
    const active = STATE.phase === "PLAYER_TURN" && !lockedByTut;
    const unlocked = active && STATE.mandatoryUvDone;

    if (!STATE.mandatoryUvDone) {
      $("btn-claim-main").textContent = "先點畫驗真";
      $("btn-claim-sub").textContent = "點中間畫作燒 1 印";
      btnClaim.disabled = true;
      $("btn-pass-main").textContent = "驗畫後解鎖";
      $("btn-pass-sub").textContent = "點圓環就能燒開";
      btnPass.disabled = true;
    } else if (STATE.holder === null) {
      $("btn-claim-main").textContent = "搶標押封";
      $("btn-claim-sub").textContent = `真畫贏・假畫輸 (押${STATE.wager}封)`;
      btnClaim.disabled = !unlocked;
      $("btn-pass-main").textContent = "推給對手";
      $("btn-pass-sub").textContent = "假畫坑對面・真畫送他";
      btnPass.disabled = !unlocked;
    } else if (STATE.holder === "opp") {
      const canRaise = STATE.wager < 2 && STATE.ap >= 1;
      $("btn-claim-main").textContent = STATE.wager < 2 ? "加碼搶回" : "已達 2 封上限";
      $("btn-claim-sub").textContent = STATE.wager < 2 ? "覺得是真畫就搶 (耗1燭)" : "請開牌或打 UNO 迴轉";
      btnClaim.disabled = !unlocked || !canRaise;
      $("btn-pass-main").textContent = "落槌開牌";
      $("btn-pass-sub").textContent = `對面買單：假畫你贏 (${STATE.wager}封)`;
      btnPass.disabled = !unlocked;
    } else {
      $("btn-claim-main").textContent = "你已持標";
      $("btn-claim-sub").textContent = `真畫你贏・假畫你輸`;
      btnClaim.disabled = true;
      $("btn-pass-main").textContent = "落槌開牌";
      $("btn-pass-sub").textContent = `由你驗收：真畫你贏 (${STATE.wager}封)`;
      btnPass.disabled = !unlocked;
    }

    btnBluff.disabled = !unlocked || STATE.bluffsLeftThisSeat <= 0 || STATE.ap < 1;
    $("btn-bluff-sub").textContent = `耗 1 蠟燭 · 剩 ${STATE.bluffsLeftThisSeat} 次`;
    btnFold.disabled = !unlocked || STATE.permNoFold || STATE.playerLives <= 1;
    $("btn-fold-sub").textContent = STATE.permNoFold ? "契約封鎖退局" : (STATE.playerLives <= 1 ? "心跳封無法退局" : "自斷 1 封換畫");
  }

  // ==================== 對手審視、高濃度凝視警報、對局操作 ====================
  function onInspectOpponentProp() {
    if (STATE.phase !== "PLAYER_TURN") return;
    if (STATE.practiceMode) { recordWrongTutClick(); return; }
    resetIdleTimer();
    const seat = DB.SEATS[STATE.seatIdx];
    if (STATE.inspectedOppThisHand) {
      showAkaneBubble(`「這局已經盯過她的【${seat.propInspect.name}】了，再盯下去要被報警了。」`, 12, 3600);
      return;
    }
    STATE.inspectedOppThisHand = true;
    window.sfx.playPaperRustle();
    const honest = STATE.seals[STATE.oppPeekIdx];
    say(`審視 · ${seat.propInspect.name}`, honest ? seat.propInspect.honest : seat.propInspect.bluff, "【免費道具查探 1/1】", { voice: "narrator" });
  }

  function onGazeZoneClick(e) {
    e.stopPropagation();
    if (STATE.phase !== "PLAYER_TURN") return;
    if (STATE.practiceMode) { recordWrongTutClick(); return; }
    const seat = DB.SEATS[STATE.seatIdx];
    if (seat.id === "jin") { onInspectOpponentProp(); return; }
    STATE.gazeClicks++;
    if (STATE.gazeClicks < 3) { onInspectOpponentProp(); return; }
    // Trigger #122 High-Concentration Male Gaze Alarm!
    STATE.gazeClicks = 0;
    window.sfx.playVirusAlarm();
    unlockAch("male_gaze");
    unlockMeme(122);
    window.spriteDirector.setMood("opp", 14, 2800, "recoil");
    showAkaneBubble("「防空警報！！抓到一隻（七地窖髒話）下頭雜魚！！抓破綻看眼睛跟手就好，你的滑鼠一直黏在人家領口幹嘛！？⟦(╬ﾟдﾟ)⟧」", 13, 5200);
    say(seat.name, "「咿——！！下、下頭死雜魚！！你的眼睛到底在瞄哪裡啦（溢價髒話）！！已自動通知第七地窖性平會！！⟦(///△///)⟧」（整張臉紅到冒煙）", "【#122 高濃度男性凝視警報觸發】", { actor: "opp" });
  }

  function onPlayerBluffSlam() {
    if (STATE.phase !== "PLAYER_TURN") return;
    if (STATE.practiceMode) { recordWrongTutClick(); return; }
    if (!STATE.mandatoryUvDone || STATE.bluffsLeftThisSeat <= 0) return;
    if (!spendAP(1)) return;
    resetIdleTimer();
    STATE.bluffsLeftThisSeat--;
    const seat = DB.SEATS[STATE.seatIdx];
    window.sfx.playStampThud(); shakeCam();

    const oppSeesTrue = STATE.seals[STATE.oppPeekIdx];
    const scare = !oppSeesTrue ? (0.72 - seat.aggression * 0.35) : 0.14;
    if (Math.random() < scare && STATE.oppLives > 1) {
      STATE.phase = "REVEALING";
      STATE.oppLives--;
      window.sfx.playShatter();
      window.spriteDirector.setMood("opp", 15, 2200, "recoil");
      say(seat.name, pick(seat.lines.fold), `【拍桌詐唬大成功！】${seat.name} 被你唬到割讓 1 封退局！`, { actor: "opp" });
      updateHUD(); renderHand();
      const tok = STATE.runToken;
      setTimeout(() => { if (tok === STATE.runToken) checkHalfHpOrNextLot(); }, 1500);
    } else {
      window.spriteDirector.setMood("opp", 6, 2000, "lunge");
      say(seat.name, "「少拍桌子嚇唬人——這招對我沒用！」", "詐唬未嚇退對方。", { actor: "opp" });
      updateHUD();
    }
  }

  function onPlayerClaimOrRaise() {
    if (STATE.phase !== "PLAYER_TURN") return;
    if (STATE.practiceMode) {
      if (STATE.practiceStep !== 3) { recordWrongTutClick(); return; }
      STATE.practiceStep = 4;
      clearTutHighlights();
      $("tut-banner").classList.add("hidden");
      hideCoachPointer();
      STATE.holder = "player";
      STATE.wager = 1;
      window.sfx.playRaise();
      say(STATE.playerName, "「這幅鐵定是真畫！我搶標押封接下了！」", "等待緋音開牌驗收……", { voice: "narrator" });
      STATE.phase = "OPP_TURN";
      updateHUD(); renderHand();
      const tok = STATE.runToken;
      setTimeout(() => {
        if (tok !== STATE.runToken || !STATE.practiceMode) return;
        window.sfx.playGavel();
        window.spriteDirector.setMood("opp", 9, 1400, "lunge");
        say("拍賣官・緋音", "「算你聰明！既然真畫被你搶下了，那就落槌開牌見真章吧！」", "【落槌開牌】檢驗全部 5 枚印記！", { actor: "opp" });
        flashImpactWord("gavel");
        setTimeout(() => { if (tok === STATE.runToken && STATE.practiceMode) runRevealTheater(); }, 950);
      }, 880);
      return;
    }
    if (!STATE.mandatoryUvDone) return;
    resetIdleTimer();
    STATE.passiveStreak = 0;
    const seat = DB.SEATS[STATE.seatIdx];
    // #119 Wooden Fish karma zero if you aggressively claim while Natsu is at <= 2 HP!
    if (seat.id === "natsu" && STATE.oppLives <= 2) {
      window.sfx.playWoodenFish();
      unlockMeme(119);
      showAkaneBubble("「叮咚！趁小夏快哭出來的時候落井下石搶標——您的功德已歸零，地獄靠窗頭等艙已保留！」", 6, 4800);
    }

    if (STATE.holder === null) {
      STATE.holder = "player"; window.sfx.playRaise();
      say(STATE.playerName, `「會贏喔！這幅畫我接下了，押 ${STATE.wager} 枚存在封！」`, "等待對手回應……", { voice: "narrator" });
    } else {
      if (!spendAP(1)) return;
      STATE.holder = "player"; STATE.wager = 2; window.sfx.playRaise();
      say(STATE.playerName, "「燒 1 根蠟燭加碼搶標！檯面升到上限 2 封！」", "等待對手回應……", { voice: "narrator" });
    }
    STATE.phase = "OPP_TURN"; updateHUD(); renderHand();
    const tok = STATE.runToken;
    setTimeout(() => { if (tok === STATE.runToken) runOpponentTurn(); }, 960);
  }

  function onPlayerPassOrForce(bypassConfirm = false) {
    if (STATE.phase !== "PLAYER_TURN") return;
    if (STATE.practiceMode) { recordWrongTutClick(); return; }
    if (!STATE.mandatoryUvDone) return;
    resetIdleTimer();
    const hasPlayableCard = STATE.hand.some((_, idx) => idx !== STATE.ransomLockedIdx);
    if (!bypassConfirm && STATE.coachEnabled && STATE.ap >= 2 && hasPlayableCard) {
      openConfirmModal(
        `還有 ${STATE.ap} 根精力蠟燭沒燒耶！`,
        STATE.holder === null
          ? "你手上還有大字策略卡沒用（可以透視真假或直球撩撥開 IF 線），確定不先出牌就直接推給對手嗎？"
          : "你手上還有大字策略卡（可以改情報或 UNO 迴轉甩鍋），確定不先出牌就直接落槌開牌嗎？",
        () => onPlayerPassOrForce(true)
      );
      return;
    }
    if (STATE.holder === null) {
      STATE.passiveStreak++;
      if (STATE.passiveStreak >= 3) { unlockAch("roll_safe_pass"); unlockMeme(1); }
      window.sfx.playPaperRustle();
      say(STATE.playerName, "「這幅畫我不先碰——推給你了，敢不敢接？」", "等待對手決定……", { voice: "narrator" });
      STATE.phase = "OPP_TURN"; updateHUD(); renderHand();
      const tok = STATE.runToken;
      setTimeout(() => { if (tok === STATE.runToken) runOpponentTurn(); }, 920);
    } else {
      STATE.phase = "REVEALING"; updateHUD(); renderHand();
      window.sfx.playGavel();
      if (!DB.SEATS[STATE.seatIdx].isBoss) window.spriteDirector.setMood("akane", 9, 1400, "lunge");
      flashImpactWord("gavel");
      const tok = STATE.runToken;
      setTimeout(() => { if (tok === STATE.runToken) runRevealTheater(); }, 640);
    }
  }

  function onPlayerFold() {
    if (STATE.phase !== "PLAYER_TURN") return;
    if (STATE.practiceMode) { recordWrongTutClick(); return; }
    if (!STATE.mandatoryUvDone || STATE.permNoFold || STATE.playerLives <= 1) return;
    resetIdleTimer();
    STATE.passiveStreak++;
    unlockMeme(18);
    if (STATE.passiveStreak >= 3) { unlockAch("roll_safe_pass"); unlockMeme(1); }
    STATE.phase = "REVEALING";
    STATE.playerLives = Math.max(1, STATE.playerLives - 1);
    window.sfx.playFleshPain(); flashImpactWord("flesh"); shakeCam();
    $("vfx-blood").classList.add("active"); setTimeout(() => $("vfx-blood").classList.remove("active"), 1100);
    say(STATE.playerName, "「剛才喊著要掀翻資本，現在果斷自斷 1 封閃人！」", "割讓 1 枚存在封換下一幅。", { voice: "narrator" });
    updateHUD(); renderHand();
    const tok = STATE.runToken;
    setTimeout(() => { if (tok === STATE.runToken) startNextLot(); }, 1450);
  }

  async function runOpponentTurn() {
    const seat = DB.SEATS[STATE.seatIdx];
    const oppThinksTrue = STATE.oppSawOverride !== null ? STATE.oppSawOverride : STATE.seals[STATE.oppPeekIdx];

    const shouldSkill = !STATE.roundNoFoldOpp && !STATE.oppSkillSealed && STATE.skillCd <= 0 && (STATE.oppLives <= 2 || Math.random() < 0.34);
    if (shouldSkill) {
      STATE.skillCd = 3;
      if (!STATE.domainActive && seat.domainBg) { STATE.domainActive = true; vaultRoom.setScene(seat.domainBg, seat.domainWeather || "none"); }
      await playSkillCutin(`${seat.seatNum} · 寶具發動`, seat.relicName, seat.skillCG, 1480);
      window.spriteDirector.setMood("opp", seat.isBoss ? 22 : 9, 2400, "lunge");
      say(seat.name, seat.lines.skill, `【領域切換：${seat.relicName}】`, { actor: "opp" });
      STATE.holder = oppThinksTrue ? "opp" : (STATE.holder || "opp");
      STATE.wager = 2;
      STATE.phase = "PLAYER_TURN"; updateHUD(); renderHand(); resetIdleTimer();
      return;
    }

    if (STATE.holder === null) {
      if (oppThinksTrue || Math.random() < seat.bluffRate || STATE.oppLives <= 1 || STATE.roundNoFoldOpp) {
        STATE.holder = "opp"; window.sfx.playRaise();
        window.spriteDirector.setMood("opp", 6, 2000, "lunge");
        say(seat.name, pick(seat.lines.claim), `【對手接標】現在由 ${seat.name} 持標，輪你決定加碼、打 UNO 迴轉或開牌！`, { actor: "opp" });
        STATE.phase = "PLAYER_TURN"; updateHUD(); renderHand(); resetIdleTimer();
      } else {
        STATE.oppLives--; window.sfx.playShatter();
        window.spriteDirector.setMood("opp", 7, 2000, "recoil");
        say(seat.name, pick(seat.lines.fold), `【對手割肉】${seat.name} 自斷 1 封換畫。`, { actor: "opp" });
        updateHUD();
        const tok = STATE.runToken;
        setTimeout(() => { if (tok === STATE.runToken) checkHalfHpOrNextLot(); }, 1450);
      }
    } else if (STATE.holder === "player") {
      if (STATE.wager < 2 && (oppThinksTrue ? Math.random() < seat.aggression : Math.random() < seat.bluffRate * 0.6)) {
        STATE.holder = "opp"; STATE.wager = 2; window.sfx.playRaise();
        window.spriteDirector.setMood("opp", 6, 2000, "lunge");
        say(seat.name, pick(seat.lines.raise), "【對手加碼搶標】檯面升至 2 封！", { actor: "opp" });
        STATE.phase = "PLAYER_TURN"; updateHUD(); renderHand(); resetIdleTimer();
      } else {
        window.sfx.playGavel();
        if (!seat.isBoss) window.spriteDirector.setMood("akane", 9, 1400, "lunge");
        say(seat.name, pick(seat.lines.force), "【落槌開牌】檢驗全部 5 枚印記！", { actor: "opp" });
        flashImpactWord("gavel");
        const tok = STATE.runToken;
        setTimeout(() => { if (tok === STATE.runToken) runRevealTheater(); }, 820);
      }
    }
  }

  // ==================== 5 印開牌（單局最多碎 2 封 ＋ Jump / 飲茶 / 便當貓顏藝彩蛋！） ====================
  function runRevealTheater() {
    const tok = STATE.runToken;
    clearTimeout(idleTimer);
    clearActiveVirus();
    $("tut-banner").classList.add("hidden");
    STATE.phase = "REVEALING"; updateActionButtons();
    const seat = DB.SEATS[STATE.seatIdx];
    const oppDisplay = STATE.practiceMode ? "拍賣官・緋音" : seat.name;
    const buyer = STATE.holder === "player" ? STATE.playerName : oppDisplay;

    $("reveal-header").textContent = `落槌開牌 · 由【${buyer}】驗收拍品（押 ${STATE.wager} 封 · 單局傷上限 2 封）`;
    $("reveal-art-img").src = `assets/${STATE.currentLot.id}.jpg`;
    $("reveal-stamp-img").classList.add("hidden");
    $("reveal-verdict").textContent = "五枚印記顯影中……";
    $("reveal-detail").textContent = "";
    $("reveal-bonus-tags").innerHTML = "";
    $("btn-reveal-continue").classList.add("hidden");

    for (let i = 0; i < 5; i++) {
      const c = $(`tarot-${i}`); c.classList.remove("flip"); c.querySelector("img").src = "assets/card_back.png";
    }
    $("reveal-modal").classList.remove("hidden");

    STATE.seals.forEach((isT, idx) => {
      setTimeout(() => {
        if (tok !== STATE.runToken) return;
        const c = $(`tarot-${idx}`); c.classList.add("flip");
        c.querySelector("img").src = isT ? "assets/card_true.png" : "assets/card_fake.png";
        window.sfx.playSealReveal(isT);
      }, 380 + idx * 420);
    });

    setTimeout(() => {
      if (tok !== STATE.runToken) return;
      const trueCnt = STATE.seals.filter(Boolean).length;
      const isAuth = trueCnt >= 3;
      const isToxic = trueCnt <= 1;
      const isPerfect = trueCnt === 5;

      const st = $("reveal-stamp-img");
      st.src = isAuth ? "assets/stamp_true.png" : "assets/stamp_fake.png";
      st.classList.remove("hidden"); window.sfx.playStampThud();

      let dmg = STATE.wager + (isToxic || isPerfect ? 1 : 0);
      if (STATE.doubleDownActive || STATE.vivianRelicActive) dmg = 2;
      dmg = Math.min(2, Math.max(1, dmg));

      const victim = (STATE.holder === "player") ? (isAuth ? "opp" : "player") : (isAuth ? "player" : "opp");
      const tags = [];

      if (victim === "opp") {
        STATE.lossStreak = 0;
        if (isPerfect) unlockMeme([24, 105]);
        if (!isAuth && STATE.unoUsedThisHand) { unlockAch("uno_reverse"); unlockMeme([11, 91]); }
        let healed = 0;
        if (!isAuth && STATE.holder === "opp" && !STATE.trapHealUsedThisSeat && STATE.pactsSigned.size === 0) {
          STATE.trapHealUsedThisSeat = true; healed++; tags.push("精準坑殺 · 贖回 +1 存在封");
        }
        if (STATE.doubleDownActive) { healed++; tags.push("狂賭收割 · 贖回 +1 存在封"); }
        if (healed > 0) STATE.playerLives = Math.min(STATE.maxLives, STATE.playerLives + Math.min(1, healed));

        STATE.oppLives = Math.max(0, STATE.oppLives - dmg);
        window.sfx.playShatter();
        if (!seat.isBoss && !STATE.practiceMode) {
          const q = pick(DB.AKANE_QUIPS.afterWin);
          showAkaneBubble(q.t, q.f, 4500);
        }

        $("reveal-verdict").textContent = STATE.practiceMode
          ? "★ 熱身大勝！真跡定音 · 緋音練習封碎裂！"
          : `${isAuth ? "真跡定音" : "贗品坑殺"} · ${oppDisplay} 碎裂 ${dmg} 封！`;
        $("reveal-detail").textContent = STATE.practiceMode
          ? "開出 5 真 0 偽！你已經完全學會【UV 驗畫 → 出牌推理 → 真畫搶標】的贏牌流程啦！"
          : `開出 ${trueCnt} 真 ${5 - trueCnt} 偽！${isPerfect ? "（溢價超過 9000！！本天才精密計算！）" : (isToxic ? "（劇毒死畫坑殺！）" : "")}`;
      } else {
        STATE.lossStreak++;
        if (STATE.lossStreak >= 2) unlockMeme(113); // 國家機器動得很厲害！
        if (isToxic && STATE.holder === "player") {
          unlockAch("yamcha_crater");
          unlockMeme([23, 34, 53, 21]);
        }
        if (!isAuth && STATE.permFakeTwoDmg) dmg = 2;
        if (STATE.roundAllInTwoDmg) dmg = 2;
        if (STATE.shieldOnce > 0) {
          STATE.shieldOnce--; dmg = 0; tags.push("手撕紅線護盾生效 · 本局免碎封！");
        }
        if (dmg >= 2) unlockMeme(99);
        const lostObj = DB.EXISTENCE_SEALS[Math.max(0, STATE.playerLives - 1)];
        if (lostObj && lostObj.memes && dmg > 0) unlockMeme(lostObj.memes);
        STATE.playerLives = Math.max(0, STATE.playerLives - dmg);
        if (dmg > 0) {
          window.sfx.playFleshPain();
          $("vfx-blood").classList.add("active"); setTimeout(() => $("vfx-blood").classList.remove("active"), 1200);
        }
        if (!seat.isBoss) {
          const q = pick(DB.AKANE_QUIPS.afterLoss);
          showAkaneBubble(q.t, q.f, 4500);
        }

        $("reveal-verdict").textContent = dmg === 0 ? "護盾抵銷 · 毫髮無傷！" : `裁決落敗 · 遭降本增效刪除 ${dmg} 封`;
        $("reveal-detail").textContent = dmg === 0 ? "剛才斬斷紅線守住的意志救了你一命。" : (lostObj ? lostObj.lossText : "存在封碎裂。");
      }

      $("reveal-bonus-tags").innerHTML = tags.map(t => `<span class="bonus-tag">${t}</span>`).join("");
      $("btn-reveal-continue-text").textContent = STATE.practiceMode ? "熱身通關！正式迎戰第一席・小夏 ▸" : (STATE.playerLives <= 0 ? "接受裝箱過戶" : (STATE.oppLives <= 0 ? `宣告 ${oppDisplay} 落幕` : "回到審判桌"));
      $("btn-reveal-continue").classList.toggle("tut-highlight", !!STATE.practiceMode);
      $("btn-reveal-continue").classList.remove("hidden");
      updateHUD();
    }, 2800);
  }

  function afterRevealContinue() {
    $("reveal-modal").classList.add("hidden");
    if (STATE.practiceMode) { finishAkanePractice(false); return; }
    const trueCnt = STATE.seals.filter(Boolean).length;
    if (STATE.playerLives <= 0) { flashImpactWord("framed"); setTimeout(() => triggerEnding("BAD_FRAMED"), 800); return; }
    if (STATE.oppLives <= 0) { handleSeatDefeated(); return; }
    // Show Jump Anime Yamcha Crater + Enel Natsu CG on toxic self-destruction!
    if (trueCnt <= 1 && STATE.holder === "player") {
      showMemeCG("assets/cg_meme_jump.jpg", "【會贏喔（10秒後躺進飲茶彈坑）！】你自信吞下劇毒假畫當場在隕石坑裡冒煙，小夏露出艾涅爾震驚顏藝，緋音直接舉槌發動物理防毒！", () => checkHalfHpOrNextLot());
      return;
    }
    checkHalfHpOrNextLot();
  }

  // ==================== 半血強制靜音真刀 ====================
  function checkHalfHpOrNextLot() {
    const seat = DB.SEATS[STATE.seatIdx];
    if (!STATE.halfHpKnifeDone && STATE.oppLives <= Math.ceil(seat.lives / 2) && STATE.oppLives > 0) {
      STATE.halfHpKnifeDone = true;
      window.sfx.playKnifeSilence();
      document.body.classList.add("cinema-mode");
      $("camera-stage").classList.add("closeup");
      if (seat.domainBg) vaultRoom.setScene(seat.domainBg, seat.domainWeather || "none");
      STATE.oppMindCracks = Math.min(3, STATE.oppMindCracks + 1);
      window.sfx.playMindCrack(STATE.oppMindCracks >= 3);
      updateHUD();

      const knifeTimer = setTimeout(() => {
        if (STATE.phase === "VN_SCRIPT") window.sfx.playBgm("knife", 1800, true);
      }, 1450);

      playVNQueue(seat.halfHpKnife, () => {
        clearTimeout(knifeTimer);
        document.body.classList.remove("cinema-mode");
        $("camera-stage").classList.remove("closeup");
        window.sfx.playBgm(getCurrentSeatBgm(), 950);
        startNextLot();
      });
      return;
    }
    startNextLot();
  }

  // ==================== IF 分歧、戰利品三選一、過關 ====================
  function triggerSeatIfBranch() {
    const seat = DB.SEATS[STATE.seatIdx];
    const opt = seat.ifOption;
    if (!opt) return;
    document.body.classList.add("cinema-mode"); $("camera-stage").classList.add("closeup");
    window.sfx.playPactBell();

    playVNQueue([
      { sp: STATE.playerName, text: opt.btnLabel, sub: "時間線重大分歧！", voice: "narrator" },
      { sp: seat.name, f: 10, actor: "opp", text: opt.reply, sub: "點擊見證分歧結果" }
    ], () => {
      document.body.classList.remove("cinema-mode"); $("camera-stage").classList.remove("closeup");
      if (opt.endingId === "IF_DETECTIVE") {
        unlockEndingMeta("IF_DETECTIVE");
        STATE.mioAlly = true;
        enqueueSpecialToast("IF-02 結局線達成", "歪尺同盟・雙人查案（神崎 澪加入後續支援！）", 3600, true);
        openLootModal(seat, true);
      } else {
        triggerEnding(opt.endingId);
      }
    });
  }

  function handleSeatDefeated() {
    const seat = DB.SEATS[STATE.seatIdx];
    document.body.classList.add("cinema-mode"); $("camera-stage").classList.add("closeup");
    flashImpactWord("execute");
    vaultRoom.markDefeated(seat.id);
    window.spriteDirector.setMood("opp", seat.isBoss ? 23 : 15, 0, "recoil");

    playVNQueue([{ sp: seat.name, f: seat.isBoss ? 23 : 15, actor: "opp", text: seat.lines.defeat, sub: "【黑白遺照已掛上遠牆空框】" }], () => {
      document.body.classList.remove("cinema-mode"); $("camera-stage").classList.remove("closeup");
      if (seat.isBoss) triggerEnding(STATE.pactsSigned.size >= 2 ? "BAD_PUPPET" : "TRUE_DAWN");
      else openLootModal(seat, false);
    });
  }

  function openLootModal(seat, wasAlly) {
    window.sfx.playVictoryFanfare();
    const relic = seat.relicCardId ? DB.CARDS[seat.relicCardId] : null;
    $("loot-title").textContent = wasAlly ? `與 ${seat.name} 結成同盟！再帶走一份戰利品：` : `突破 ${seat.name}！緋音把三份獎勵推到桌上（擇一）：`;
    const grid = $("loot-grid"); grid.innerHTML = "";
    const list = [
      { b: "遺物王牌入牌庫", t: relic ? relic.name : "王牌", d: relic ? `${relic.desc}（加入你的策略牌庫！）` : "強化牌庫。", fn: () => { if (relic) STATE.deck.push(relic.id); } },
      { b: "精力蠟燭突破", t: `每局蠟燭上限 +1（現 ${STATE.maxAp} → ${Math.min(5, STATE.maxAp + 1)}）`, d: "往後每局多點燃 1 根手繪精力蠟燭，並加塞 1 張《直球撩撥／破防》！", fn: () => { STATE.maxAp = Math.min(5, STATE.maxAp + 1); STATE.deck.push("tease_crack"); } },
      { b: "贖回存在封", t: "修復 +2 枚存在封 ＆ 免碎護盾", d: "重燃最多 2 枚存在抵押封，並獲得 1 次免碎護盾！", fn: () => { STATE.playerLives = Math.min(STATE.maxLives, STATE.playerLives + 2); STATE.shieldOnce += 1; } }
    ];
    list.forEach(item => {
      const card = document.createElement("div"); card.className = "loot-card";
      card.innerHTML = `<div class="loot-badge">${item.b}</div><h4>${item.t}</h4><p>${item.d}</p><button class="img-btn btn-crimson xs" style="width:100%"><span class="btn-main">收下</span></button>`;
      card.querySelector("button").onclick = () => { window.sfx.playCardPlay(); item.fn(); $("loot-modal").classList.add("hidden"); proceedNextSeat(); };
      grid.appendChild(card);
    });
    $("loot-modal").classList.remove("hidden");
  }

  function proceedNextSeat() {
    if (STATE.seatIdx === 0) { window.sfx.playBgm("cellar", 900); playCutscene(DB.INTERMISSIONS.AFTER_1, () => enterSeat(1)); }
    else if (STATE.seatIdx === 1) { window.sfx.playBgm("cellar", 900); playCutscene(DB.INTERMISSIONS.AFTER_2, () => enterSeat(2)); }
    else if (STATE.seatIdx === 2) { window.sfx.playBgm("cellar", 900); playCutscene(DB.INTERMISSIONS.AFTER_3, () => enterSeat(3)); }
    else if (STATE.seatIdx === 3) {
      window.sfx.playBgm("knife", 1200, true);
      playCutscene(DB.INTERMISSIONS.AFTER_4_KNIFE, () => {
        if (window.vaultPV) {
          window.vaultPV.play("freedom_gavel", (skipped, stoppedAt) => {
            const resumeAt = (!skipped && stoppedAt >= 20) ? 24.0 : 0;
            enterSeat(4, { bossBgmStartAt: resumeAt });
          }, {
            endSec: 24.0,
            hideChapters: true,
            topCode: "FINAL SEAT · BOSS OPENING",
            topTitle: "終局審判開場〈一槌，叫做自由〉",
            skipLabel: "略過開場直接迎戰 ▸"
          });
        } else {
          enterSeat(4);
        }
      });
    }
  }

  // ==================== 惡魔契約 & Rickroll ====================
  function openPactModal() {
    if (STATE.phase !== "PLAYER_TURN") return;
    if (STATE.practiceMode) { recordWrongTutClick(); return; }
    resetIdleTimer();
    unlockMeme(111);
    window.sfx.playGlitch(0.15, 0.22);
    const grid = $("pact-grid"); grid.innerHTML = "";
    DB.PACTS.forEach(p => {
      const signed = STATE.pactsSigned.has(p.id);
      const card = document.createElement("div"); card.className = "pact-card" + (signed ? " signed" : "");
      card.innerHTML = `
        <div class="pact-card-head">${p.aspectName}</div>
        <h4>${p.title}</h4>
        <div class="pact-confess">${p.confession}</div>
        <div class="pact-eff">${p.effectLabel}</div>
        <div class="pact-cost">${p.costLabel}</div>
        <button class="img-btn btn-crimson xs" ${signed ? "disabled" : ""} style="margin-top:4px;width:100%"><span class="btn-main">${signed ? "已滾動式自動續訂" : p.signBtn}</span></button>
      `;
      if (!signed) card.querySelector("button").onclick = () => signPact(p);
      grid.appendChild(card);
    });
    $("pact-modal").classList.remove("hidden");
  }

  function signPact(p) {
    STATE.pactsSigned.add(p.id); $("pact-modal").classList.add("hidden");
    unlockMeme([72, 111]);
    window.sfx.playPactBell(); flashImpactWord("pact");
    deskWave.agitation = 1.0 + STATE.pactsSigned.size * 0.45;
    vaultRoom.setCorruptionLevel(STATE.pactsSigned.size);

    if (p.id === "PEEK") {
      STATE.revealedSeals.add(STATE.oppPeekIdx); uvTable.markRevealedExternally(STATE.oppPeekIdx);
      const hid = [0, 1, 2, 3, 4].filter(i => !STATE.revealedSeals.has(i));
      if (hid.length > 0) { STATE.revealedSeals.add(hid[0]); uvTable.markRevealedExternally(hid[0]); }
    } else if (p.id === "INVERT") {
      STATE.seals = STATE.seals.map(b => !b); STATE.permNoFold = true; flashImpactWord("invert");
    } else if (p.id === "BORROW") {
      STATE.playerLives = Math.min(STATE.maxLives, STATE.playerLives + 2); STATE.permFakeTwoDmg = true;
      STATE.ap = Math.min(STATE.maxAp + 2, STATE.ap + 2);
    } else if (p.id === "ALLIN") {
      drawCards(3); STATE.roundNoFoldOpp = true; STATE.roundAllInTwoDmg = true;
    }
    say("0x_NULL 尊榮商城", `【感謝訂閱 ${p.title}！選前承諾正滾動式檢討中！】目前累積罪孽烙印：${STATE.pactsSigned.size} 枚（滿 2 枚將觸發 MET 結局）。`, p.effectLabel, { voice: "null" });
    updateHUD(); renderAP(); renderHand();
  }

  // ==================== 結局與 6 分頁檔案館（含 123 梗全圖鑑！） ====================
  function unlockEndingMeta(id) {
    if (!META.unlockedEndings.includes(id)) META.unlockedEndings.push(id);
    META.lastEnding = id; saveMeta(META); updateMetaBadges();
  }

  function triggerEnding(endId) {
    STATE.runToken++;
    resetAllBattleOverlays();
    STATE.phase = "ENDED";
    unlockEndingMeta(endId);
    document.body.classList.remove("cinema-mode"); $("camera-stage").classList.remove("closeup");
    $("battle-screen").classList.add("hidden");

    // 方案 B：破關觸發 True End（TRUE_DAWN / TRUE_SINGULARITY）時，完整播映《一槌，叫做自由》片尾 MV 後再進入破曉結局結算！
    if ((endId === "TRUE_DAWN" || endId === "TRUE_SINGULARITY") && window.vaultPV) {
      window.vaultPV.play("freedom_gavel", () => presentEndingScreen(endId), {
        topCode: endId === "TRUE_SINGULARITY" ? "TRUE SINGULARITY · FINALE MV" : "TRUE ENDING · FINALE MV",
        topTitle: "破曉片尾映像〈一槌，叫做自由〉",
        skipLabel: "略過片尾 MV 檢視結局 ▸"
      });
      return;
    }
    presentEndingScreen(endId);
  }

  function presentEndingScreen(endId) {
    $("ending-screen").classList.remove("hidden");

    const e = DB.ENDINGS.find(x => x.id === endId) || DB.ENDINGS[6];
    $("ending-cg-img").src = e.cg;
    $("ending-tag").textContent = `${e.code} · ${e.type} · 異常檔案 ${META.unlockedMemes.length}/123 · 地窖勳章 ${META.unlockedAch.length}/40`;
    $("ending-title").textContent = e.title;
    if (endId === "BAD_FRAMED" || endId === "BAD_PUPPET") {
      window.sfx.playBgm("knife", 1200, true);
      window.sfx.playBadEndToll();
    } else if (endId === "TRUE_DAWN" || endId === "TRUE_SINGULARITY") {
      window.sfx.playBgm("theme", 1200, true);
      window.sfx.playVictoryFanfare();
    } else if (endId === "IF_CHAOS") {
      window.sfx.playBgm("virus", 1000, true);
      window.sfx.playVictoryFanfare();
    } else if (endId === "IF_ESCAPE") {
      window.sfx.playBgm("knife", 1200, true);
      window.sfx.playVictoryFanfare();
    } else {
      window.sfx.playBgm("duel", 1000);
      window.sfx.playVictoryFanfare();
    }

    const copy = {
      IF_ESCAPE: `你把生鏽鐵盤砸爆頭頂吊燈，一把拉著發抖的小夏撞開緋音「不小心」放水的鐵門衝進暴雨！雖然身後的 0x_NULL 還在地下瘋狂報錯，但至少今晚，活著的小夏終於聽見了雨聲。——馬路對面撐著黑傘拿紅木折尺的人影，似乎正準備開啟你的下一周目。`,
      IF_CHAOS: `隨著霧島 燼最後一發實彈炸爆 0x_NULL 伺服器機櫃，整個第七地窖陷入漫天火海！背景緋音跟神崎 澪提著水桶瘋狂救火，而小夏端著六五折便當回眸露出了經典的 Disaster Girl 微笑——這很正常，問題不大！`,
      IF_EMPIRE: `你與薇薇安在無窗金庫握手成交，聯手把《0x_NULL》連同畫框打包收編成私有資產——STONKS！從 2030 年起，全世界每幅天價假畫背後的內疚溢價，全都流向你們二人的帳戶。`,
      BAD_FRAMED: `叮咚！您名下最後一枚【心跳封】已降本增效清空，正式裝裱過戶給 GVA-07。隔著龜裂畫框，你看著滿臉倦容的緋音嘆氣舉起紅木槌，準備向台下拍賣你的餘生。`,
      BAD_PUPPET: `你贏光了五席，卻在過程中點了 ${STATE.pactsSigned.size} 次『同意自動續訂』！EMET 抹去首字化作 MET，獲得離職通知書的緋音揮手轉身走出大廳，而雙腕纏滿紅提線的你，正迎來無薪加班的第一天……`,
      TRUE_DAWN: `你拒絕向無良演算法簽字，一槌砸碎故障畫框切斷了 0x_NULL 的赤紅聲波。晨光穿過地窖鐵窗灑在灰燼與兩罐空咖啡上。連續加班一千零九十五天的緋音托著腮，露出了三年來第一次真正的微笑：「走吧，${STATE.playerName}——說好的五坪頂加跟無糖熱拿鐵，可別想賴帳。」`,
      TRUE_SINGULARITY: `帶著多周目記憶的你，在終局逆轉 03:33 的時間奇點回到【2026.10.31 03:00】！在雨夜書桌前，你親手折斷了那枚偽造印章——白井蒼活了下來，緋音從未被封印，而這座荒誕又殘酷的第七地窖，從時間線上徹底蒸發。`
    };
    $("ending-desc").textContent = copy[endId] || copy.TRUE_DAWN;
    $("ending-ledger").innerHTML = `受審人：<strong>${STATE.playerName}</strong> ｜ 剩餘存在封：${STATE.playerLives}/${STATE.maxLives} ｜ 惡魔烙印：${STATE.pactsSigned.size} 枚 ｜ 異常檔案：<strong>${META.unlockedMemes.length}/123</strong> ｜ 地窖勳章：<strong>${META.unlockedAch.length}/40</strong><br />生死狀罪狀：${STATE.playerSin}<br />臨終遺願：${STATE.playerWish}`;
  }

  let archiveCharId = "akane", archiveFrameIdx = 0;
  function openArchive(tab = "memes") {
    archivePrevBgm = window.sfx.currentBgmKey || window.sfx.pendingBgmKey || "theme";
    $("archive-modal").classList.remove("hidden");
    document.querySelectorAll(".arch-tab").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
    renderArchiveTab(tab);
  }
  function renderArchiveTab(tab) {
    const body = $("archive-body");
    if (tab === "memes") {
      const cats = [
        { k: "all", l: `全部 (${META.unlockedMemes.length}/123)` },
        { k: "world", l: "歐美經典 (22)" },
        { k: "anime", l: "銀魂Jump (22)" },
        { k: "virus", l: "病毒抽卡 (22)" },
        { k: "spicy", l: "深夜越線 (24)" },
        { k: "kaogei", l: "動漫顏藝 (20)" },
        { k: "freedom123", l: "地窖奇聞 (13)" }
      ];
      const filtered = STATE.archiveMemeCat === "all" ? MEMES : MEMES.filter(m => m.cat === STATE.archiveMemeCat);
      body.innerHTML = `
        <div class="meme-filter-row">
          ${cats.map(c => `<button class="mf-btn ${STATE.archiveMemeCat === c.k ? "active" : ""}" data-cat="${c.k}">${c.l}</button>`).join("")}
        </div>
        <div class="meme-dex-grid">
          ${filtered.map(m => {
            const unl = META.unlockedMemes.includes(m.id);
            return `<div class="meme-card ${unl ? "unlocked" : ""}">
              <img src="${m.img}" alt="${m.name}" />
              <div>
                <div class="mc-top">#${String(m.id).padStart(3, "0")} · ${m.origin} ${unl ? "✓" : ""}</div>
                <div class="mc-name">${unl ? m.name : "？？？"}</div>
                <div class="mc-desc">${m.desc}</div>
              </div>
            </div>`;
          }).join("")}
        </div>
      `;
      body.querySelectorAll(".mf-btn").forEach(b => b.onclick = () => { STATE.archiveMemeCat = b.dataset.cat; renderArchiveTab("memes"); });
    } else if (tab === "ach") {
      const list = Object.values(ACHS);
      body.innerHTML = `
        <div style="margin-bottom:10px;font-size:13px;color:#E8C684;background:#161A22;padding:9px 12px;border:1px solid #303948">
          已解鎖地窖勳章：<strong>${META.unlockedAch.length} / ${list.length}</strong>（試著跳過教學、追逐長腳關閉鍵、環顧角落除濕機與黑底道歉稿來發掘更多隱藏紀錄！）
        </div>
        <div class="ach-grid">
          ${list.map(a => {
            const unl = META.unlockedAch.includes(a.id);
            return `<div class="ach-card ${unl ? "unlocked" : ""}"><img src="${a.icon}" alt="${a.title}" /><div><div class="at">${unl ? a.title : "？？？"}</div><div class="ad">${a.desc}</div></div></div>`;
          }).join("")}
        </div>
        <div class="dlc-drafts-title" style="margin-top:18px">✦ 封面隱藏暗門紀錄（${(META.secretEggs || []).length} / ${SECRET_EGGS_DEF.length}）</div>
        <div class="ach-grid">
          ${SECRET_EGGS_DEF.map(s => {
            const unl = (META.secretEggs || []).includes(s.id);
            return `<div class="ach-card ${unl ? "unlocked" : ""}"><img src="assets/ui_wax_seal.png" alt="${s.title}" /><div><div class="at">${unl ? `${s.code} · ${s.title}` : `${s.code} · ？？？`}</div><div class="ad">${unl ? s.hint : "於主封面探索互動、靜置或輸入神祕暗碼以解鎖。"}</div></div></div>`;
          }).join("")}
        </div>
      `;
    } else if (tab === "timeline") {
      body.innerHTML = `<div class="timeline-grid">${DB.ENDINGS.map(e => {
        const unl = META.unlockedEndings.includes(e.id);
        return `<div class="tl-card ${unl ? "unlocked" : ""}"><img src="${e.cg}" alt="${e.title}" /><div class="tl-meta"><div class="tl-code">${e.code} · ${e.type} · ${unl ? "✓ 已解鎖" : "未解鎖"}</div><div class="tl-title">${unl ? e.title : "？？？"}</div><div class="tl-hint">${e.hint}</div></div></div>`;
      }).join("")}</div>`;
    } else if (tab === "chars") {
      const cl = [DB.SEATS[4], DB.SEATS[0], DB.SEATS[1], DB.SEATS[2], DB.SEATS[3]];
      const cur = cl.find(c => c.id === archiveCharId) || cl[0];
      const totalF = cur.id === "akane" ? 24 : 16;
      const labels = cur.id === "akane" ? DB.FRAME_LABELS_AKANE_24 : DB.FRAME_LABELS_16;
      if (archiveFrameIdx >= totalF) archiveFrameIdx = 0;
      body.innerHTML = `
        <div class="arch-char-layout">
          <div class="arch-char-list">${cl.map(c => `<button class="arch-char-btn ${c.id === cur.id ? "active" : ""}" data-cid="${c.id}">${c.name}（${c.sheets * 4} 幀）</button>`).join("")}</div>
          <div class="arch-preview-box">
            <canvas id="arch-char-canvas" width="220" height="220"></canvas>
            <div style="font-size:12.5px;color:#F29AA6;font-weight:700">${labels[archiveFrameIdx] || ""}</div>
            <div class="arch-frame-grid">${Array.from({ length: totalF }, (_, i) => `<button class="arch-frame-btn ${i === archiveFrameIdx ? "active" : ""}" data-fi="${i}">${String(i + 1).padStart(2, "0")}</button>`).join("")}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px">
            <div style="font-size:12.5px;color:#F29AA6">${cur.seatNum} · ${cur.role}</div>
            <h2 style="font-size:22px;font-weight:900">${cur.name}</h2>
            <p style="font-size:14px;line-height:1.75;color:#DFD9CE">${cur.entrySetup[0].text}</p>
          </div>
        </div>
      `;
      window.spriteDirector.drawStatic($("arch-char-canvas"), cur.id, archiveFrameIdx);
      body.querySelectorAll(".arch-char-btn").forEach(b => b.onclick = () => { archiveCharId = b.dataset.cid; archiveFrameIdx = 0; renderArchiveTab("chars"); });
      body.querySelectorAll(".arch-frame-btn").forEach(b => b.onclick = () => { archiveFrameIdx = Number(b.dataset.fi); renderArchiveTab("chars"); });
    } else if (tab === "cgs") {
      const cgs = [
        { src: "assets/cg_prologue_room.jpg", t: "冷開場 · 2029 頂加套房", s: "六五折便當與十四指蝦子廚師" },
        { src: "assets/cg_prologue_2.jpg", t: "序章 · 沉入第七地窖", s: "單向鐵門與 03:33" },
        { src: "assets/cg_akane_antivirus.jpg", t: "卍解 · 緋音物理防毒", s: "紅木槌爆砸 CRT 病毒螢幕" },
        { src: "assets/cg_meme_yellcat.jpg", t: "迷因 · 神崎 澪怒吼便當貓", s: "女人吼貓神還原" },
        { src: "assets/cg_meme_spiderman.jpg", t: "迷因 · 全員頭套蜘蛛人互指", s: "假蒙娜麗莎前世紀甩鍋" },
        { src: "assets/cg_meme_thinkmark.jpg", t: "迷因 · 思考啊！林硯！", s: "小黑人慘遭邏輯重錘教育" },
        { src: "assets/cg_meme_jump.jpg", t: "迷因 · 銀魂 Jump 大亂燉", s: "飲茶彈坑 × 艾涅爾 × 卍解" },
        { src: "assets/cg_meme_disaster.jpg", t: "迷因 · 火海微笑小夏", s: "Disaster Girl 付之一炬" },
        { src: "assets/cg_meme_kaogei_trio.jpg", t: "顏藝 · 賭狂×下巴×波奇融化", s: "動漫顏藝三重奏" },
        { src: "assets/cg_meme_kononull.jpg", t: "顏藝 · 其實是我 0x_NULL 噠！", s: "JOJO 破框 × 碧藍之海嫌棄臉" },
        { src: "assets/cg_meme_fine.jpg", t: "迷因 · This Is Fine", s: "背景起火的社畜緋音" },
        { src: "assets/cg_meme_conspiracy.jpg", t: "迷因 · Pepe Silvia", s: "熬夜三天的紅線偵探" },
        { src: "assets/cg_meme_stonks.jpg", t: "迷因 · STONKS", s: "溢價暴衝的資本女王薇薇安" },
        { src: "assets/cg_meme_buttons.jpg", t: "迷因 · 汗流浹背雙紅鈕", s: "0x_NULL 絕境逼宮二選一" },
        { src: "assets/cg_akane_coffee.jpg", t: "真刀 · 兩罐熱咖啡", s: "「等下砸下去，就當幫我打卡下班。」" },
        { src: "assets/cg_akane_flashback.jpg", t: "回溯 · 三年前的封印之夜", s: "右手繃帶封住 0x_NULL" },
        { src: "assets/cg_akane_emet_met.jpg", t: "終局 · EMET → MET", s: "真理崩壞與雙重意識撕裂" },
        { src: "assets/cg_skill_natsu.jpg", t: "小夏 · 音頻崩壞", s: "第一席覺醒" },
        { src: "assets/cg_skill_mio.jpg", t: "神崎 澪 · 血紅現場重構", s: "第二席紅木折尺" },
        { src: "assets/cg_skill_jin.jpg", t: "霧島 燼 · 左輪審判", s: "第三席亡命輪盤" },
        { src: "assets/cg_skill_vivian.jpg", t: "薇薇安 · 純鐵審判天平", s: "第四席・資本天平審判" },
        { src: "assets/bg_crime_studio.jpg", t: "場景 · 2026 雨夜命案畫室", s: "白井蒼失蹤現場" },
        { src: "assets/bg_freeport.jpg", t: "場景 · 日內瓦無窗金庫", s: "GVA-07 免稅保稅倉" },
        { src: "assets/ending_true.jpg", t: "TRUE END · 打卡下班", s: "晨光與緋音的微笑" },
        { src: "assets/ending_puppet.jpg", t: "BAD END II · 自動續訂", s: "新任提線社畜" },
        { src: "assets/ending_framed.jpg", t: "BAD END I · 永久過境", s: "裝裱成畫" }
      ];
      body.innerHTML = `<div class="arch-cg-grid">${cgs.map((c, idx) => `<div class="arch-cg-card" data-cg-idx="${idx}"><img src="${c.src}" alt="${c.t}" /><div class="meta"><strong>${c.t}</strong><small>${c.s}</small></div></div>`).join("")}</div>`;
      body.querySelectorAll(".arch-cg-card").forEach(card => {
        card.onclick = () => {
          const item = cgs[Number(card.dataset.cgIdx)];
          if (item) openArtLightbox(item.src, item.t, item.s);
        };
      });
    } else if (tab === "dlc") {
      const codex = window.DLC_CODEX;
      const chars = dlcFilter === "all" ? codex.characters : codex.characters.filter(c => c.group === dlcFilter);
      body.innerHTML = `
        <div style="margin-bottom:10px;font-size:13px;color:#E8C684;background:#161A22;padding:10px 14px;border:1px solid #303948;line-height:1.6">
          📁 <strong>GVA-07 封存設定集（十三席卷宗）</strong>：收錄第七地窖十三位登記角色的完整設定（含今夜五席與八位封存席位），以及 7 幅早期概念畫作與封存拍品。點擊任一角色或畫作即可全螢幕鑑賞。
        </div>
        <div class="dlc-filter-row">
          ${codex.groups.map(gr => `<button class="dlc-filter-btn ${dlcFilter === gr.id ? "active" : ""}" data-df="${gr.id}">${gr.label}</button>`).join("")}
        </div>
        <div class="dlc-grid">
          ${chars.map(c => `
            <div class="dlc-card ${c.group === "myth" ? "myth" : ""}">
              <div class="dlc-portrait-wrap" data-src="${c.img}" data-t="${c.num}. ${c.name}（${c.en}）" data-s="${c.body} ｜ ${c.role} ｜ ${c.relic}">
                <img src="${c.thumb || c.img}" alt="${c.name}" loading="lazy" />
                <span class="dlc-zoom-hint">檢視原畫</span>
              </div>
              <div class="dlc-info">
                <div class="dlc-head-row">
                  <span class="dlc-num">NO.${c.num} · ${c.en}</span>
                  <span class="dlc-status-tag ${c.status.includes("封存") ? "is-dlc" : ""}">${c.status}</span>
                </div>
                <div class="dlc-name">${c.name}</div>
                <div class="dlc-sub">${c.body} ｜ ${c.role}</div>
                <div class="dlc-relic">寶具：${c.relic}</div>
                <div>${c.story}</div>
                <div class="dlc-skill">技能：${c.skill}</div>
              </div>
            </div>
          `).join("")}
        </div>
        <div class="dlc-drafts-title">✦ 早期概念稿 ＆ 封存拍品畫作（點擊放大）</div>
        <div class="arch-cg-grid">
          ${codex.drafts.map((dr, idx) => `<div class="arch-cg-card dlc-draft-card" data-didx="${idx}"><img src="${dr.src}" alt="${dr.t}" loading="lazy" /><div class="meta"><strong>${dr.t}</strong><small>${dr.s}</small></div></div>`).join("")}
        </div>
      `;
      body.querySelectorAll(".dlc-filter-btn").forEach(b => b.onclick = () => { dlcFilter = b.dataset.df; renderArchiveTab("dlc"); });
      body.querySelectorAll(".dlc-portrait-wrap").forEach(p => p.onclick = () => openArtLightbox(p.dataset.src, p.dataset.t, p.dataset.s));
      body.querySelectorAll(".dlc-draft-card").forEach(c => c.onclick = () => {
        const dr = codex.drafts[Number(c.dataset.didx)];
        if (dr) openArtLightbox(dr.src, dr.t, dr.s);
      });
    } else if (tab === "tearoom") {
      const roster = [
        ...window.DLC_CODEX.characters,
        { id: "null", num: "XX", name: "0x_NULL", en: "SYSTEM AI", role: "畫框裡的無良 AI", img: "assets/frame_demon.png" }
      ];
      const cur = roster.find(c => c.id === teaRoomCharId) || roster[0];
      const hasKey = window.VAULT_AI && window.VAULT_AI.hasKey();
      if (!teaRoomHistories[cur.id]) {
        const greetMap = {
          akane: "「休會時間還跑來茶水間找我？有話快說，我的無糖拿鐵要涼了。」",
          null: "「歡迎蒞臨 GVA-07 加密對話終端！請輸入您的問題，本系統將為您規劃最優化的無薪加班方案。」",
          estella: "「哎呀，竟然能在休會的縫隙裡看見我呢……今晚想聊聊『真跡』，還是想聊聊你藏起來的謊言？」",
          pachi: "「立正敬禮！……欸等等，你手上有沒有帶草莓大福？沒有的話我先假裝沒看到你喔！」",
          luna: "「哈囉家人們！！快看誰來地窖茶水間探班了！對鏡頭揮個手吧～」"
        };
        teaRoomHistories[cur.id] = [{ role: "ai", sp: cur.name, text: greetMap[cur.id] || `「（${cur.name} 端起茶杯望向你）休會期間找我有什麼事嗎？」` }];
      }
      const msgs = teaRoomHistories[cur.id];
      body.innerHTML = `
        <div class="tearoom-layout">
          <div class="tearoom-roster">
            ${roster.map(c => `<button class="tearoom-char-btn ${c.id === cur.id ? "active" : ""}" data-trid="${c.id}"><img src="${c.thumb || c.img}" alt="${c.name}" /><span>${c.name}<br/><small style="color:#9BA8B8;font-weight:500">${c.role.slice(0, 10)}</small></span></button>`).join("")}
          </div>
          <div class="tearoom-main">
            <div class="tearoom-banner">
              <div><strong style="color:#F0D190;font-size:15px">${cur.name}</strong> <span style="color:#A6B4C4;font-size:12px">· ${cur.role}</span></div>
              <div style="display:flex;gap:6px;align-items:center">
                <span style="font-size:11.5px;color:${hasKey ? "#8BE0DC" : "#E89CA8"}">${hasKey ? "● 加密專線已連線" : "○ 離線模式（可選填 API Key）"}</span>
                <button id="btn-tr-open-settings" class="img-btn btn-stone xs"><span class="btn-main">⚙ 設定金鑰</span></button>
              </div>
            </div>
            <div id="tearoom-log" class="tearoom-log">
              ${msgs.map(m => `<div class="tr-msg ${m.role}"><div class="tr-sp">${m.role === "user" ? (META.lastPlayerName || "你") : m.sp}</div><div>${escapeHtml(m.text)}</div></div>`).join("")}
            </div>
            <div class="tearoom-input-row">
              <input id="tearoom-input" type="text" maxlength="160" placeholder="${hasKey ? `跟 ${cur.name} 聊點什麼…（按 Enter 送出）` : "先點右上方【⚙ 設定金鑰】貼上 Gemini API Key，或直接點右側體驗離線語錄"}" />
              <button id="btn-tr-send" class="img-btn btn-crimson xs"><span class="btn-main">${hasKey ? "送出" : "離線語錄"}</span></button>
            </div>
          </div>
        </div>
      `;
      const logEl = $("tearoom-log");
      if (logEl) logEl.scrollTop = logEl.scrollHeight;
      body.querySelectorAll(".tearoom-char-btn").forEach(b => b.onclick = () => { teaRoomCharId = b.dataset.trid; renderArchiveTab("tearoom"); });
      $("btn-tr-open-settings").onclick = () => openVaultSettings();
      const sendMsg = async () => {
        const inp = $("tearoom-input");
        const val = (inp.value || "").trim();
        if (!hasKey) {
          const canned = [
            `「（離線模式）想聽我現場自由吐槽你？去右上角【⚙ 設定金鑰】貼上你自己的 Gemini API Key 就行了，不填也能正常玩完整部主線喔！」`,
            `「（茶杯輕碰聲）地窖的加密對話專線還沒接通呢，不過主線 123 份異常檔案、8 條結局跟 6 首原聲帶全都可以直接離線遊玩喔。」`
          ];
          teaRoomHistories[cur.id].push({ role: "ai", sp: cur.name, text: canned[teaRoomHistories[cur.id].length % canned.length] });
          window.sfx.playBubblePop();
          renderArchiveTab("tearoom");
          return;
        }
        if (!val) return;
        inp.value = "";
        teaRoomHistories[cur.id].push({ role: "user", sp: "你", text: val });
        teaRoomHistories[cur.id].push({ role: "ai", sp: cur.name, text: "（正在透過地窖加密專線回覆中…）" });
        renderArchiveTab("tearoom");
        try {
          const hist = teaRoomHistories[cur.id].slice(0, -2);
          const reply = await window.VAULT_AI.chatInTeaRoom(cur.id, hist, val);
          teaRoomHistories[cur.id][teaRoomHistories[cur.id].length - 1].text = reply;
          window.sfx.playBubblePop();
        } catch (err) {
          teaRoomHistories[cur.id][teaRoomHistories[cur.id].length - 1].text = `【加密專線雜訊】${err.message || "連線失敗，請檢查 API Key 或網路連線。"}`;
          window.sfx.playWin98Error();
        }
        renderArchiveTab("tearoom");
      };
      $("btn-tr-send").onclick = sendMsg;
      $("tearoom-input").onkeydown = (e) => { if (e.key === "Enter") sendMsg(); };
    } else if (tab === "ost") {
      const pvs = window.PV_CATALOG ? Object.values(window.PV_CATALOG) : [];
      const tracks = Object.values(window.sfx.TRACKS);
      const curKey = window.sfx.currentBgmKey;
      const curTrackObj = tracks.find(t => t.id === curKey);
      body.innerHTML = `
        <div class="dlc-drafts-title" style="margin-top:0">🎬 地窖映像館（全螢幕放映 · 支援章節跳轉與同步歌詞）</div>
        <div class="pv-archive-grid">
          ${pvs.map(pv => `
            <div class="pv-archive-card">
              <div class="pv-thumb-wrap pv-launch-trigger" data-pvid="${pv.id}">
                <img src="${pv.thumb}" alt="${pv.title}" />
                <div class="pv-thumb-play"><span>▶</span></div>
                <span class="pv-thumb-dur">${String(Math.floor(pv.duration/60)).padStart(2,"0")}:${String(Math.floor(pv.duration%60)).padStart(2,"0")} · ${pv.bpm} BPM</span>
              </div>
              <div class="pv-archive-info">
                <span class="ost-num-tag">${pv.code}</span>
                <strong>${pv.title}</strong>
                <small>${pv.subtitle}</small>
                <button class="img-btn btn-crimson xs pv-launch-trigger" data-pvid="${pv.id}" style="width:100%;margin-top:4px">
                  <span class="btn-main">▶ 全螢幕播映</span>
                </button>
              </div>
            </div>
          `).join("")}
        </div>

        <div class="dlc-drafts-title">🎵 完整原聲帶 OST（6 首 · 點擊即時切換，關閉檔案館自動恢復場景配樂）</div>
        <div class="ost-nowbar">
          <button id="btn-ost-now-mute" class="ost-mini-toggle" title="播放 / 靜音">${window.sfx.muted ? "🔇" : "🎵"}</button>
          <div class="ost-nowbar-info">
            <div class="ost-nowbar-title">現正播放：${curTrackObj ? `TRACK ${curTrackObj.num} · ${curTrackObj.title}（${curTrackObj.zh}）` : "尚未選擇曲目"}</div>
            <div class="ost-nowbar-bar"><div id="ost-nowbar-fill" class="ost-nowbar-fill" style="width:0%"></div></div>
          </div>
          <span id="ost-nowbar-time" style="font-family:monospace;font-size:12px;color:#A6B4C4">00:00 / 03:00</span>
        </div>

        <div class="ost-jukebox-grid">
          ${tracks.map(tr => {
            const isNow = curKey === tr.id && !window.sfx.muted;
            return `<div class="ost-card ${isNow ? "playing" : ""}">
              <div class="ost-card-top">
                <span class="ost-num-tag">TRACK ${tr.num} ${isNow ? "· 播放中 ♫" : ""}</span>
                <span class="ost-scene-tag">${tr.scene}</span>
              </div>
              <div class="ost-title">${tr.title}</div>
              <div class="ost-sub">${tr.zh}</div>
              <div class="ost-mood">${tr.mood}</div>
              <button class="img-btn ${isNow ? "btn-ivory" : "btn-crimson"} xs ost-play-btn" data-tid="${tr.id}" style="width:100%">
                <span class="btn-main">${isNow ? "↺ 從頭重播此曲" : "▶ 立即播放"}</span>
              </button>
            </div>`;
          }).join("")}
        </div>
      `;

      // Launch fullscreen PV directly from Archive & restore music on close!
      body.querySelectorAll(".pv-launch-trigger").forEach(el => {
        el.onclick = () => {
          const pvid = el.dataset.pvid;
          const prevKey = window.sfx.currentBgmKey || archivePrevBgm || "theme";
          if (window.vaultPV) {
            window.vaultPV.play(pvid, () => {
              if (!window.sfx.muted) window.sfx.playBgm(prevKey, 700);
              renderArchiveTab("ost");
            }, false);
          }
        };
      });

      const muteNowBtn = $("btn-ost-now-mute");
      if (muteNowBtn) muteNowBtn.onclick = () => { window.sfx.toggleMute(); renderArchiveTab("ost"); };

      body.querySelectorAll(".ost-play-btn").forEach(btn => {
        btn.onclick = () => {
          if (window.sfx.muted) window.sfx.toggleMute();
          window.sfx.playBgm(btn.dataset.tid, 450, true);
          renderArchiveTab("ost");
        };
      });

      // Live progress updater while Media Hall is open
      if (window._ostNowTimer) clearInterval(window._ostNowTimer);
      window._ostNowTimer = setInterval(() => {
        if ($("archive-modal").classList.contains("hidden") || !$("ost-nowbar-fill")) {
          clearInterval(window._ostNowTimer); window._ostNowTimer = null; return;
        }
        const k = window.sfx.currentBgmKey;
        const dk = k && window.sfx.decks && window.sfx.decks[k];
        if (dk && dk.audio && dk.audio.duration) {
          const cur = dk.audio.currentTime || 0, dur = dk.audio.duration || 180;
          $("ost-nowbar-fill").style.width = `${Math.min(100, (cur / dur) * 100).toFixed(1)}%`;
          const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
          $("ost-nowbar-time").textContent = `${fmt(cur)} / ${fmt(dur)}`;
        }
      }, 300);
    } else {
      body.innerHTML = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
          <div style="background:#161A22;padding:14px;border:1px solid #303948;text-align:center">
            <img src="assets/evidence_dossier.png" alt="命案卷宗" style="width:100%" />
            <div style="font-size:12.5px;color:#F29AA6;margin-top:6px">GVA-07 / 1945 命案機密卷宗（98% 公開塗黑版）</div>
          </div>
          <div style="background:#161A22;padding:14px;border:1px solid #303948;text-align:center">
            <img src="assets/prop_receipt.png" alt="咖啡發票" style="max-height:240px" />
            <div style="font-size:12.5px;color:#F0D190;margin-top:6px">2026.10.31 兩杯熱咖啡發票（藏在除濕機濾網裡！）</div>
            <div style="margin-top:14px;padding:12px;background:#000;color:#FFF;border:1px solid #555;font-size:12px;line-height:1.7;text-align:left">
              <strong>【GVA-07 第七地窖 · 黑底白字萬用公關聲明】</strong><br />
              針對本場拍賣引發貴賓觀感震盪，第七地窖管理部深感遺憾，日後深刻檢討（並於今晚八點開啟地下直播帶貨，折扣碼 <code>VAULT07</code>）。
            </div>
          </div>
        </div>
      `;
    }
  }


  // ==================== 初始化與事件綁定 ====================
  function init() {
    window.spriteDirector.preloadAll();
    vaultRoom = new window.VaultRoomRenderer($("vault-canvas"));
    deskWave = new window.DeskWaveEngine($("desk-wave-canvas"));
    window.spriteDirector.mountActor("opp", $("opp-canvas"), "natsu");
    window.spriteDirector.mountActor("akane", $("akane-canvas"), "akane");

    uvTable = new window.UVInspectTable(
      $("uv-canvas"),
      (idx, isTrue, chargesLeft) => {
        STATE.revealedSeals.add(idx);
        STATE.mandatoryUvDone = true;
        $("uv-modal-charges").textContent = String(chargesLeft);
        if (STATE.practiceMode && STATE.practiceStep === 0) {
          STATE.practiceStep = 1;
          $("uv-status").textContent = `✓ 太棒了！印 ${idx + 1} 燒出【真跡】！現在請點右上閃紅框的【收燈回桌】繼續下一步 ▸`;
          renderPracticeStep();
          return;
        }
        $("uv-status").textContent = isTrue
          ? `✓ 印 ${idx + 1} 是【真跡】！${chargesLeft === 0 ? "（按右上【收燈回桌】即可開始出牌或搶標！）" : `（剩餘 UV 次數：${chargesLeft}）`}`
          : `✗ 印 ${idx + 1} 是【贗品】！${chargesLeft === 0 ? "（按右上【收燈回桌】可推給對手或打牌坑他！）" : `（剩餘 UV 次數：${chargesLeft}）`}`;
        updateHUD(); renderHand();
      },
      (clueText) => { $("uv-status").textContent = `【斜光彩蛋發現！】${clueText}`; }
    );

    updateMetaBadges();
    if (window.TitleLive2DStage) {
      titleLive = new window.TitleLive2DStage($("title-live-canvas"));
      $("title-live-canvas").addEventListener("click", (e) => {
        titleLive.handleCanvasClick(e.clientX, e.clientY);
      });
      window.onTitleAkanePinPoke = () => unlockMeme(80);
      window.onTitleSecretEgg = unlockSecretCoverEgg;
      window.onTitleSecret404 = () => {
        if (window.vaultPV) {
          if (titleLive) titleLive.stop();
          window.vaultPV.play("endless_scroll", () => {
            if (titleLive) titleLive.start();
            window.sfx.playBgm("theme", 900);
            unlockSecretCoverEgg(
              "secret_404",
              "錯誤代碼 404：腦腐拍賣官",
              "在封面盲打暗碼 404，觸發緋音白 T 瞬換紅領帶 25 秒精神失常謎之舞彩蛋！"
            );
          }, {
            startSec: 36.8,
            endSec: 62.4,
            highlight25: true,
            hideChapters: true,
            topCode: "SECRET ERROR 404 · 25s HIGHLIGHT",
            topTitle: "隱藏暗門 404〈Endless Scroll〉",
            skipLabel: "結束彩蛋返回封面 ▸"
          });
        } else {
          unlockSecretCoverEgg("secret_404", "錯誤代碼 404：腦腐拍賣官", "在封面盲打暗碼 404 觸發隱藏彩蛋！");
        }
      };
      let logoClicks = 0;
      const logoEl = $("title-logo-img");
      if (logoEl) {
        logoEl.onclick = (e) => {
          e.stopPropagation();
          logoClicks++;
          titleLive.onLogoClick(logoClicks);
        };
      }
    }

    // Life-and-Death Contract & Player Manual Modal
    function applyContractPreset(idx) {
      const p = DB.CONTRACT_PRESETS[idx] || DB.CONTRACT_PRESETS[0];
      $("contract-name").value = p.name;
      $("contract-sin").value = p.sin;
      $("contract-wish").value = p.wish;
      document.querySelectorAll("#contract-presets .nail-preset-btn").forEach((b, i) => b.classList.toggle("active", i === idx));
    }
    function openContractModal() {
      STATE.contractRefuseCount = 0;
      $("contract-refuse-msg").classList.add("hidden");
      applyContractPreset(0);
      $("contract-modal").classList.remove("hidden");
      window.sfx.playPaperRustle();
      window.sfx.playBgm("cellar", 900);
    }
    function triggerOptionalWaiverRoast() {
      if (!window.VAULT_AI || !window.VAULT_AI.hasKey()) return;
      const nm = STATE.playerName, sn = STATE.playerSin, ws = STATE.playerWish;
      window.VAULT_AI.roastWaiver(nm, sn, ws).then(reply => {
        if (!reply) return;
        if (!$("battle-screen").classList.contains("hidden")) {
          showAkaneBubble(`「${reply.replace(/^「|」$/g, "")}」`, 12, 6800);
        } else {
          enqueueSpecialToast("緋音即時驗卷", reply.slice(0, 72), 6200, false);
        }
      }).catch(() => {});
    }

    function commitContractFields() {
      STATE.playerName = $("contract-name").value.trim() || "無名倒楣鬼";
      STATE.playerSin = $("contract-sin").value.trim() || DB.CONTRACT_PRESETS[0].sin;
      STATE.playerWish = $("contract-wish").value.trim() || DB.CONTRACT_PRESETS[0].wish;
      META.lastPlayerName = STATE.playerName;
      saveMeta(META);
      updateMetaBadges();
      $("pro-player-name").value = STATE.playerName;
      $("pro-diff-select").value = String(STATE.maxLives);
      triggerOptionalWaiverRoast();
    }

    document.querySelectorAll("#contract-presets .nail-preset-btn").forEach((b, idx) => {
      b.onclick = () => { window.sfx.playUiClick(); applyContractPreset(idx); };
    });
    document.querySelectorAll(".wdiff-btn").forEach(b => {
      b.onclick = () => {
        window.sfx.playUiClick();
        document.querySelectorAll(".wdiff-btn").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        STATE.maxLives = Number(b.dataset.lives) || 6;
      };
    });
    ["contract-name", "contract-sin", "contract-wish"].forEach(id => {
      $(id).addEventListener("input", () => window.sfx.playQuillWrite());
    });
    $("btn-contract-close").onclick = () => { window.sfx.playUiClick(); $("contract-modal").classList.add("hidden"); window.sfx.playBgm("theme", 850); };
    $("btn-contract-refuse").onclick = () => {
      STATE.contractRefuseCount++;
      window.sfx.playComicRimshot();
      unlockMeme(56);
      const msgs = [
        "緋音（隔著鐵門喊）：「拒簽？門外頭已經站滿 0x_NULL 雇來的十萬水軍跟討債公司了，快給我乖乖按紅蠟！」",
        "0x_NULL：「偵測到受審者企圖逃避簽約！已自動將您的遺願改寫為『幫第七地窖無薪加班三千年』——還是自己簽比較划算喔！」",
        "旁白：「你已經按了三次拒簽。門依然是鎖死的，而且你的手指看起來比你的自尊心還倔強 ⟦┐(´д`)┌⟧。點右邊紅火漆印章開局吧！」"
      ];
      const el = $("contract-refuse-msg");
      setRichText(el, msgs[Math.min(STATE.contractRefuseCount - 1, msgs.length - 1)]);
      el.classList.remove("hidden");
    };
    $("btn-contract-sign").onclick = () => {
      commitContractFields();
      window.sfx.playWaxSeal();
      $("contract-modal").classList.add("hidden");
      startPrologue();
    };
    $("btn-contract-fast").onclick = () => {
      commitContractFields();
      window.sfx.playWaxSeal();
      $("contract-modal").classList.add("hidden");
      if (titleLive) titleLive.stop();
      $("title-screen").classList.add("hidden");
      beginBattleRun();
    };

    // Global subtle UI hover & tab click feedback
    document.addEventListener("mouseover", (e) => {
      const btn = e.target.closest("button");
      if (btn && !btn.disabled && !btn.classList.contains("tcard")) window.sfx.playUiHover();
    });

    // Title
    $("btn-start-game").onclick = openContractModal;
    $("btn-start-game").onmouseenter = () => { if (titleLive) titleLive.onStartBtnHover(true); };
    $("btn-open-memes-title").onclick = () => { window.sfx.playUiClick(); openArchive("memes"); };
    $("btn-open-memes-title").onmouseenter = () => { if (titleLive) titleLive.onSubBtnHover(true); };
    $("btn-open-archive-title").onclick = () => { window.sfx.playUiClick(); openArchive("cgs"); };
    $("btn-open-archive-title").onmouseenter = () => { if (titleLive) titleLive.onSubBtnHover(true); };

    // Prologue (stopPropagation prevents double-advance when clicking the dialogue box!)
    $("pro-dialogue-box").onclick = (e) => { e.stopPropagation(); advancePrologueLine(); };
    $("prologue-screen").onclick = (e) => {
      if (e.target.closest("#pro-choices") || e.target.closest(".cutscene-bars-top") || e.target.closest("#pro-dialogue-box")) return;
      advancePrologueLine();
    };
    $("btn-skip-prologue").onclick = finishPrologue;
    $("btn-fc-back").onclick = () => { window.sfx.stopSpecialSfx(); $("fake-credits-screen").classList.add("hidden"); };

    // Cutscene
    $("cutscene-screen").onclick = (e) => {
      if (e.target.closest("#btn-skip-cutscene") || e.target.closest("#cutscene-choices")) return;
      advanceCutscene();
    };
    $("btn-skip-cutscene").onclick = finishCutscene;

    // Tutorial Banner Buttons
    $("btn-tut-next").onclick = () => { STATE.tutStep++; renderHand1TutStep(); };
    $("btn-tut-skip").onclick = onSkipTutorialClick;

    // Battle VN dialogue click & Space/Enter
    $("dialogue-box").onclick = () => {
      if (STATE.phase === "VN_SCRIPT" || STATE.dlgTyping) advanceVNQueue();
    };
    window.addEventListener("keydown", (e) => {
      if (e.code !== "Space" && e.code !== "Enter") return;
      if (document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "SELECT")) return;
      if (!$("prologue-screen").classList.contains("hidden") && $("fake-credits-screen").classList.contains("hidden")) {
        e.preventDefault(); advancePrologueLine();
      } else if (!$("cutscene-screen").classList.contains("hidden")) {
        e.preventDefault(); advanceCutscene();
      } else if (!$("battle-screen").classList.contains("hidden") && (STATE.phase === "VN_SCRIPT" || STATE.dlgTyping)) {
        e.preventDefault(); advanceVNQueue();
      }
    });

    // Clickable actors & Gaze Zone & Explore Drawer
    $("akane-wrap").onclick = (e) => {
      if (e.target.closest("#btn-akane-antivirus")) return;
      if (STATE.phase !== "PLAYER_TURN" || DB.SEATS[STATE.seatIdx].isBoss) return;
      if (STATE.tutMode === "hand1" && STATE.tutStep === 0) { recordWrongTutClick(); return; }
      triggerExploreItem(DB.ENV_INSPECTS[2]);
    };
    $("btn-akane-antivirus").onclick = (e) => { e.stopPropagation(); triggerAkanePhysicalAntivirus(); };
    $("opp-wrap").onclick = onInspectOpponentProp;
    $("opp-gaze-zone").onclick = onGazeZoneClick;
    $("btn-open-explore").onclick = openExploreModal;
    $("btn-close-explore").onclick = () => { $("explore-modal").classList.add("hidden"); window.sfx.playBgm(getCurrentSeatBgm(), 750); setTimeout(updateLiveCoach, 120); };

    // Virus runaway close button
    $("btn-virus-x").onmouseenter = () => onVirusCloseBtnInteract(false);
    $("btn-virus-x").onclick = () => onVirusCloseBtnInteract(true);

    // Actions
    $("btn-claim").onclick = onPlayerClaimOrRaise;
    $("btn-pass").onclick = () => onPlayerPassOrForce(false);
    $("btn-bluff").onclick = onPlayerBluffSlam;
    $("btn-fold").onclick = onPlayerFold;
    $("btn-trigger-if").onclick = triggerSeatIfBranch;

    // UV modal
    $("lot-thumb-btn").onclick = () => {
      if (STATE.phase !== "PLAYER_TURN") return;
      if (STATE.practiceMode && STATE.practiceStep !== 0) { recordWrongTutClick(); return; }
      resetIdleTimer();
      $("uv-lot-code").textContent = STATE.currentLot.code;
      $("uv-lot-title").textContent = STATE.currentLot.title;
      uvEmptyWarned = false;
      $("uv-modal-charges").textContent = String(uvTable.chargesLeft);
      $("uv-status").textContent = uvTable.chargesLeft > 0 ? "💡 直接點擊任一閃爍圓環（或按住拖曳紫光燈）即可燒出真偽！≥3 真為真畫，≤2 真為假畫。" : "UV 紫光電量已用完，可按上方【+1 燒灼】充能，或直接【收燈回桌】出牌！";
      uvTable.setMode("uv");
      $("uv-modal").classList.remove("hidden");
      setCursor("cursor-loupe");
      uvTable.setOpen(true);
    };
    $("btn-uv-mode-oblique").onclick = () => {
      if (STATE.practiceMode) { $("uv-status").textContent = "熱身局先直接點擊畫面上閃爍的「點此驗真」圓環就好囉！"; return; }
      uvTable.setMode("oblique");
      $("uv-status").textContent = "【免費斜光模式】按住拖曳尋找畫中隱藏吐槽彩蛋！";
    };
    $("btn-uv-mode-purple").onclick = () => {
      uvTable.setMode("uv");
      $("uv-status").textContent = `【UV 紫光燒灼模式】剩餘電量：${uvTable.chargesLeft} 次。停在圓環上方即可燒出真偽！`;
    };
    $("btn-uv-buy-charge").onclick = () => {
      if (STATE.practiceMode) { $("uv-status").textContent = "熱身局不用額外充能！點閃爍圓環燒出 1 枚印記後，按【收燈回桌】就行！"; return; }
      if (!spendAP(1)) { $("uv-status").textContent = "精力蠟燭不足！無法額外充能。"; return; }
      uvTable.addCharge(1); $("uv-modal-charges").textContent = String(uvTable.chargesLeft);
      window.sfx.playCardPlay(); $("uv-status").textContent = `充能完成！剩餘燒灼次數：${uvTable.chargesLeft} 次！`;
      updateHUD();
    };
    let uvEmptyWarned = false;
    $("btn-close-uv").onclick = () => {
      if (STATE.practiceMode && !STATE.mandatoryUvDone) {
        window.sfx.playBubblePop();
        $("uv-status").textContent = "💡 熱身局步驟 1：請先直接點擊畫面上任一閃爍的「點此驗真」圓環！";
        return;
      }
      if (!STATE.mandatoryUvDone && !uvEmptyWarned) {
        uvEmptyWarned = true;
        window.sfx.playBubblePop();
        $("uv-status").textContent = "⚠️ 還沒驗出印記喔！請直接點擊畫面上任一閃爍的「點此驗真」圓環（再點一次收燈可直接返回）";
        return;
      }
      uvEmptyWarned = false;
      uvTable.setOpen(false); $("uv-modal").classList.add("hidden"); setCursor("cursor-pen");
      if (STATE.practiceMode && STATE.practiceStep === 1) {
        STATE.practiceStep = 2;
        say("拍賣官・緋音", "「很好，驗出 1 枚【真跡】了！現在打中間閃紅光的第一張手牌《斜光透視》，只要耗 1 根蠟燭就能再偷看 1 枚並算出奇偶數！」", "【跟紅框操作 2/4】點閃紅光的《斜光透視》牌", { actor: "opp" });
        renderPracticeStep();
        return;
      }
      setTimeout(updateLiveCoach, 160);
    };

    // Reveal, Pact, Rickroll, Two Red Buttons
    $("btn-reveal-continue").onclick = afterRevealContinue;
    $("btn-demon-frame").onclick = openPactModal;
    $("btn-close-pact").onclick = () => $("pact-modal").classList.add("hidden");
    $("btn-rickroll-cheat").onclick = () => {
      $("pact-modal").classList.add("hidden");
      window.sfx.playRickroll();
      unlockAch("rickrolled");
      unlockMeme([12, 110]);
      showMemeCG("assets/cg_meme_fine.jpg", "🎵 Never gonna give you up, never gonna let you down~ 🎵 都 2029 年了你居然還會點『100% 穩贏外掛.exe』！？緋音在火海裡笑到差點被咖啡嗆死。", null);
    };

    $("btn-dilemma-left").onclick = () => {
      $("buttons-modal").classList.add("hidden");
      STATE.pactsSigned.add("BUTTON_SUB_" + STATE.seatIdx);
      STATE.playerLives = Math.min(STATE.maxLives, STATE.playerLives + 2);
      STATE.ap = STATE.maxAp;
      unlockMeme([7, 72]);
      window.sfx.playPactBell(); flashImpactWord("pact");
      updateHUD(); renderAP(); startNextLot();
    };
    $("btn-dilemma-right").onclick = () => {
      $("buttons-modal").classList.add("hidden");
      STATE.shieldOnce += 1; drawCards(1);
      unlockMeme([7, 31]);
      window.sfx.playGavel();
      showAkaneBubble("「但是我拒絕！直接剪斷甲方提線——送你 1 層免碎護盾，幹翻這張桌子！」", 10, 4800);
      updateHUD(); startNextLot();
    };

    // Meme CG & BSOD modals
    $("btn-close-meme-cg").onclick = () => {
      window.sfx.stopSpecialSfx();
      $("meme-cg-modal").classList.add("hidden");
      const cb = STATE.memeCgCb; STATE.memeCgCb = null; if (cb) cb();
    };
    $("btn-close-bsod").onclick = () => {
      $("bsod-overlay").classList.add("hidden");
      const cb = STATE.bsodCb; STATE.bsodCb = null; if (cb) cb();
    };

    // Top HUD
    $("btn-hud-memes").onclick = () => openArchive("memes");
    $("btn-hud-ach").onclick = () => openArchive("ach");
    $("btn-hud-timeline").onclick = () => openArchive("timeline");
    $("btn-close-archive").onclick = () => { $("archive-modal").classList.add("hidden"); if (archivePrevBgm && window.sfx.currentBgmKey !== archivePrevBgm) window.sfx.playBgm(archivePrevBgm, 750); };
    document.querySelectorAll(".arch-tab").forEach(b => {
      b.onclick = () => {
        document.querySelectorAll(".arch-tab").forEach(x => x.classList.remove("active"));
        window.sfx.playUiClick(); b.classList.add("active"); renderArchiveTab(b.dataset.tab);
      };
    });

    $("btn-hud-coach").onclick = () => {
      STATE.coachEnabled = !STATE.coachEnabled;
      $("coach-toggle-lbl").textContent = STATE.coachEnabled ? "指引開" : "指引關";
      window.sfx.playUiClick();
      if (STATE.coachEnabled) {
        updateLiveCoach();
        showAkaneBubble("「新人入席指路手已開啟！跟著黑手套點就不會按錯啦！」", 6, 3600);
      } else {
        hideCoachPointer();
        showAkaneBubble("「好喔，大老自己玩，按錯碎封可別哭著找我！」", 5, 3200);
      }
    };

    const btnQuickRule = $("btn-open-quick-rule");
    if (btnQuickRule) {
      btnQuickRule.onclick = (e) => {
        e.stopPropagation();
        window.sfx.playUiClick();
        openNewbieRuleModal();
      };
    }
    const btnCloseNewbie = $("btn-close-newbie-rule");
    if (btnCloseNewbie) {
      btnCloseNewbie.onclick = () => {
        window.sfx.playUiClick();
        const chk = $("chk-newbie-rule-hide");
        if (chk) {
          try { localStorage.setItem("MARKUP_V116_HIDE_RULE", chk.checked ? "1" : "0"); } catch (e) {}
        }
        $("newbie-rule-modal").classList.add("hidden");
        setTimeout(updateLiveCoach, 120);
        resetIdleTimer();
      };
    }

    $("btn-confirm-cancel").onclick = () => {
      window.sfx.playUiClick();
      STATE.confirmCb = null;
      $("confirm-modal").classList.add("hidden");
      updateLiveCoach();
    };
    $("btn-confirm-ok").onclick = () => {
      window.sfx.playUiClick();
      $("confirm-modal").classList.add("hidden");
      const cb = STATE.confirmCb; STATE.confirmCb = null;
      if (cb) cb();
    };
    window.addEventListener("resize", () => { if (STATE.phase === "PLAYER_TURN") updateLiveCoach(); });
    // ==================== Settings Modal & Art Lightbox Bindings ====================
    function refreshSettingsModalUI() {
      const hasK = window.VAULT_AI && window.VAULT_AI.hasKey();
      $("settings-player-name").value = META.lastPlayerName || STATE.playerName || "林硯";
      $("settings-api-key").value = hasK ? window.VAULT_AI.cfg.apiKey : "";
      $("settings-api-model").value = (window.VAULT_AI && window.VAULT_AI.cfg.model) || "gemini-2.5-flash";
      $("set-bgm-slider").value = String(Math.round(window.sfx.bgmVolume * 100));
      $("set-sfx-slider").value = String(Math.round(window.sfx.sfxVolume * 100));
      $("set-bgm-val").textContent = `${Math.round(window.sfx.bgmVolume * 100)}%`;
      $("set-sfx-val").textContent = `${Math.round(window.sfx.sfxVolume * 100)}%`;
      vaultFullscreen.syncUI();
      $("settings-ai-status").textContent = hasK
        ? `狀態：已儲存對話金鑰（模型：${window.VAULT_AI.cfg.model} · 僅存於本機瀏覽器）`
        : "狀態：純離線模式（未設定對話金鑰，不影響完整主線）";
    }
    function openVaultSettings() {
      refreshSettingsModalUI();
      $("vault-settings-modal").classList.remove("hidden");
      window.sfx.playUiClick();
    }
    window.openVaultSettings = openVaultSettings;

    $("btn-title-auth-seal").onclick = (e) => { e.stopPropagation(); openVaultSettings(); };
    $("btn-close-settings").onclick = () => { window.sfx.playUiClick(); $("vault-settings-modal").classList.add("hidden"); };
    $("btn-save-player-name").onclick = () => {
      const nm = ($("settings-player-name").value || "").trim() || "林硯";
      META.lastPlayerName = nm;
      STATE.playerName = nm;
      saveMeta(META);
      updateMetaBadges();
      window.sfx.playStampThud();
      $("settings-ai-status").textContent = `已更新封面防偽封條受審人為：${nm}`;
    };
    $("set-bgm-slider").oninput = (e) => { window.sfx.setBgmVolume(Number(e.target.value) / 100); $("set-bgm-val").textContent = `${e.target.value}%`; };
    $("set-sfx-slider").oninput = (e) => { window.sfx.setSfxVolume(Number(e.target.value) / 100); $("set-sfx-val").textContent = `${e.target.value}%`; };
    $("btn-save-ai-key").onclick = () => {
      const k = ($("settings-api-key").value || "").trim();
      const mod = $("settings-api-model").value;
      if (!k) { window.VAULT_AI.clear(); } else { window.VAULT_AI.save(k, mod); }
      updateMetaBadges();
      refreshSettingsModalUI();
      window.sfx.playStampThud();
    };
    $("btn-clear-ai-key").onclick = () => {
      window.VAULT_AI.clear();
      updateMetaBadges();
      refreshSettingsModalUI();
      window.sfx.playUiClick();
    };
    $("btn-test-ai-key").onclick = async () => {
      const k = ($("settings-api-key").value || "").trim();
      const mod = $("settings-api-model").value;
      if (k) window.VAULT_AI.save(k, mod);
      if (!window.VAULT_AI.hasKey()) {
        $("settings-ai-status").textContent = "請先貼上 Gemini API Key 再測試連線。";
        window.sfx.playWin98Error();
        return;
      }
      $("settings-ai-status").textContent = "正在測試地窖加密專線連線…";
      try {
        const msg = await window.VAULT_AI.testConnection();
        $("settings-ai-status").textContent = `連線成功！緋音回應：「${msg}」`;
        updateMetaBadges();
        window.sfx.playAchievement();
      } catch (err) {
        $("settings-ai-status").textContent = `連線失敗：${err.message || "請確認 API Key 是否正確"}`;
        window.sfx.playWin98Error();
      }
    };


    let resetArmed = false;
    let resetArmTimer = null;
    const btnResetSave = $("btn-reset-save");
    if (btnResetSave) {
      btnResetSave.onclick = () => {
        if (!resetArmed) {
          resetArmed = true;
          btnResetSave.querySelector(".btn-main").textContent = "再次點擊確認重設！";
          $("settings-reset-status").textContent = "⚠️ 再次點擊將清除所有異常檔案、勳章、暗門與結局紀錄（5 秒後取消）。";
          window.sfx.playWin98Error();
          clearTimeout(resetArmTimer);
          resetArmTimer = setTimeout(() => {
            resetArmed = false;
            btnResetSave.querySelector(".btn-main").textContent = "重設所有地窖紀錄";
            $("settings-reset-status").textContent = "";
          }, 5000);
          return;
        }
        clearTimeout(resetArmTimer);
        resetArmed = false;
        btnResetSave.querySelector(".btn-main").textContent = "重設所有地窖紀錄";
        try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
        META = { loops: 0, unlockedEndings: [], unlockedAch: [], unlockedMemes: [], secretEggs: [], lastPlayerName: "林硯", lastEnding: null };
        saveMeta(META);
        updateMetaBadges();
        refreshSettingsModalUI();
        $("settings-reset-status").textContent = "✓ 已清除本機所有地窖紀錄，輪迴歸零。";
        window.sfx.playStampThud();
      };
    }

    $("btn-close-lightbox").onclick = () => $("art-lightbox").classList.add("hidden");
    $("art-lightbox").onclick = (e) => { if (e.target === $("art-lightbox")) $("art-lightbox").classList.add("hidden"); };

    // ==================== Opening Heavy Iron Vault Gate (60FPS Real Door Split -> Footprints PV -> Title) ====================
    function runOpeningPreloader() {
      const gateCanvas = $("gate-canvas");
      const gateEngine = (window.VaultOpeningGate && gateCanvas) ? new window.VaultOpeningGate(gateCanvas) : null;
      if (gateEngine) gateEngine.start();

      const preloadImgs = [
        "assets/bg_vault_gate.jpg",
        "assets/cover_vault07.jpg",
        "assets/cover_expr_blink.jpg",
        "assets/cover_expr_blush.jpg",
        "assets/cover_expr_manic.jpg",
        "assets/cover_expr_disgust.jpg",
        "assets/cover_expr_deadfish.jpg",
        "assets/cover_expr_smug.jpg",
        "assets/cover_vault07_glitch1.jpg",
        "assets/cover_vault07_glitch2.jpg",
        "assets/title_logo.png",
        "assets/bg_crime_studio.jpg",
        "assets/bg_waiver_book.jpg",
        "assets/btn_crimson.png",
        "assets/btn_ivory.png",
        "assets/btn_stone.png"
      ];
      const totalTasks = preloadImgs.length + 6;
      let doneTasks = 0;
      const updateBar = (label) => {
        doneTasks = Math.min(totalTasks, doneTasks + 1);
        const pct = Math.round((doneTasks / totalTasks) * 100);
        const floorNum = Math.max(1, Math.min(7, 1 + Math.floor((pct / 100) * 6)));
        $("gate-bar-fill").style.width = `${pct}%`;
        $("gate-pct").textContent = `${pct}%`;
        $("gate-floor-badge").textContent = `ELEVATOR · B${floorNum}`;
        if (label) $("gate-asset-log").textContent = label;
      };

      const imgPromises = preloadImgs.map(src => new Promise(res => {
        const im = new Image();
        let settled = false;
        const finish = () => { if (settled) return; settled = true; updateBar(`已校驗封存畫卷：${src.split("/").pop()}`); res(); };
        const tmo = setTimeout(finish, 2600);
        im.onload = () => { clearTimeout(tmo); finish(); };
        im.onerror = () => { clearTimeout(tmo); finish(); };
        im.src = src;
      }));

      const audioPromise = window.sfx.preloadAllTracks((d, tot, title) => {
        updateBar(`已預載原聲帶緩衝 (${d}/${tot})：${title}`);
      });

      let gateReady = false;
      const showEnterReady = () => {
        if (gateReady) return;
        gateReady = true;
        $("gate-bar-fill").style.width = "100%";
        $("gate-pct").textContent = "100%";
        $("gate-floor-badge").textContent = "ARRIVED · B7 · SEALED";
        $("gate-loading-bar-wrap").classList.add("hidden");
        $("gate-enter-wrap").classList.remove("hidden");
        if (gateEngine) gateEngine.setReady();
      };

      const hardCap = setTimeout(showEnterReady, 5200);
      Promise.all([...imgPromises, audioPromise]).then(() => {
        clearTimeout(hardCap);
        setTimeout(showEnterReady, 220);
      });

      let entering = false;
      const revealTitleScreen = (silent) => {
        $("title-screen").classList.remove("hidden");
        $("title-screen").classList.add("active");
        if (titleLive) titleLive.start();
        if (!silent) window.sfx.playBgm("theme", 800);
      };

      const openVaultDoor = (playPV = true, silent = false) => {
        if (entering || !gateReady) return;
        entering = true;
        if (vaultFullscreen.autoOnEnter) vaultFullscreen.enter();
        const gate = $("loading-gate-screen");
        gate.classList.add("door-opening");

        window.sfx.unlocked = true;
        if (silent) {
          window.sfx.muted = true;
          window.sfx._savePrefs();
          window.sfx._notifyState();
        } else {
          window.sfx.muted = false;
          window.sfx.ensure();
          if (window.sfx.ctx && window.sfx.sfxBus) {
            window.sfx.sfxBus.gain.setTargetAtTime(window.sfx.sfxVolume, window.sfx.ctx.currentTime, 0.02);
          }
          window.sfx._savePrefs();
          window.sfx._notifyState();
          window.sfx.playWaxSeal();
          setTimeout(() => window.sfx.playIronDoor(), 240);
        }

        const finishTransition = () => {
          gate.classList.add("fade-out");
          setTimeout(() => { gate.classList.add("hidden"); gate.classList.remove("active"); }, 450);
          if (playPV && window.vaultPV) {
            window.vaultPV.play("footprints", () => revealTitleScreen(silent), true);
          } else {
            revealTitleScreen(silent);
          }
        };

        if (gateEngine) {
          gateEngine.triggerOpen(finishTransition);
        } else {
          setTimeout(finishTransition, 650);
        }
      };

      $("btn-gate-enter").onclick = () => openVaultDoor(true, false);
      $("btn-gate-skip-pv").onclick = () => openVaultDoor(false, false);
      $("btn-gate-silent").onclick = () => openVaultDoor(false, true);
      if (gateCanvas) gateCanvas.onclick = () => openVaultDoor(true, false);
      window.addEventListener("keydown", (e) => {
        if (!entering && gateReady && !$("loading-gate-screen").classList.contains("hidden") && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          openVaultDoor(true, false);
        }
      });
    }


    // Fullscreen buttons, gate checkbox, settings buttons, F shortcut & resize sync
    vaultFullscreen.syncUI();
    const bindFsToggle = (id) => {
      const el = $(id);
      if (el) el.onclick = (e) => { e.stopPropagation(); window.sfx.playUiClick(); vaultFullscreen.toggle(); };
    };
    bindFsToggle("btn-title-fs");
    bindFsToggle("btn-hud-fs");
    bindFsToggle("btn-settings-fs-toggle");
    const btnForceLand = $("btn-force-landscape");
    if (btnForceLand) {
      btnForceLand.onclick = (e) => {
        e.stopPropagation();
        window.sfx.playUiClick();
        vaultFullscreen.enter();
        setTimeout(() => vaultFullscreen.syncMobileOrientationLock(), 260);
      };
    }
    vaultFullscreen.syncMobileOrientationLock();

    const chkAutoFs = $("chk-gate-autofs");
    if (chkAutoFs) {
      chkAutoFs.onchange = () => {
        vaultFullscreen.autoOnEnter = !!chkAutoFs.checked;
        vaultFullscreen.save();
        vaultFullscreen.syncUI();
      };
    }
    const btnSetAutoFs = $("btn-settings-autofs");
    if (btnSetAutoFs) {
      btnSetAutoFs.onclick = () => {
        vaultFullscreen.autoOnEnter = !vaultFullscreen.autoOnEnter;
        vaultFullscreen.save();
        vaultFullscreen.syncUI();
        window.sfx.playUiClick();
      };
    }
    const onFsChanged = () => {
      if (vaultFullscreen.isActive()) vaultFullscreen.lockLandscape();
      vaultFullscreen.syncUI();
      vaultFullscreen.syncMobileOrientationLock();
      setTimeout(() => {
        window.dispatchEvent(new Event("resize"));
        if (STATE.phase === "PLAYER_TURN") updateLiveCoach();
      }, 90);
    };
    document.addEventListener("fullscreenchange", onFsChanged);
    document.addEventListener("webkitfullscreenchange", onFsChanged);
    window.addEventListener("resize", () => vaultFullscreen.syncMobileOrientationLock());
    window.addEventListener("orientationchange", () => {
      setTimeout(() => {
        vaultFullscreen.syncMobileOrientationLock();
        window.dispatchEvent(new Event("resize"));
        if (STATE.phase === "PLAYER_TURN") updateLiveCoach();
      }, 180);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", () => {
        if (STATE.phase === "PLAYER_TURN") updateLiveCoach();
      });
    }
    window.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA" || document.activeElement.tagName === "SELECT")) return;
      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        vaultFullscreen.toggle();
      }
    });

    // Audio Mixer & Title OST Pill bindings
    window.sfx.onAudioStateChange = syncAudioUI;
    runOpeningPreloader();
    syncAudioUI({
      muted: window.sfx.muted,
      unlocked: window.sfx.unlocked,
      bgmVolume: window.sfx.bgmVolume,
      sfxVolume: window.sfx.sfxVolume,
      currentTrack: window.sfx.TRACKS.theme
    });

    $("btn-title-ost-toggle").onclick = (e) => { e.stopPropagation(); window.sfx.toggleMute(); };
    $("title-ost-slider").oninput = (e) => { e.stopPropagation(); window.sfx.setBgmVolume(Number(e.target.value) / 100); };
    $("title-ost-pill").onclick = (e) => e.stopPropagation();

    $("btn-hud-mute").onclick = (e) => {
      e.stopPropagation();
      window.sfx.playUiClick();
      $("audio-mixer-pop").classList.toggle("hidden");
    };
    $("audio-mixer-pop").onclick = (e) => e.stopPropagation();
    document.addEventListener("click", () => {
      const pop = $("audio-mixer-pop");
      if (pop && !pop.classList.contains("hidden")) pop.classList.add("hidden");
    });
    $("btn-mixer-mute").onclick = () => window.sfx.toggleMute();
    $("hud-bgm-slider").oninput = (e) => window.sfx.setBgmVolume(Number(e.target.value) / 100);
    $("hud-sfx-slider").oninput = (e) => window.sfx.setSfxVolume(Number(e.target.value) / 100);

    $("btn-hud-exit").onclick = () => {
      STATE.runToken++;
      STATE.phase = "TITLE";
      resetAllBattleOverlays();
      $("battle-screen").classList.add("hidden"); $("title-screen").classList.remove("hidden");
      window.sfx.playBgm("theme", 900);
      if (titleLive) titleLive.start();
    };

    // Ending
    $("btn-replay").onclick = () => {
      window.sfx.stopSpecialSfx();
      $("ending-screen").classList.add("hidden"); $("title-screen").classList.remove("hidden");
      window.sfx.playBgm("theme", 900);
      if (titleLive) titleLive.start();
    };
    $("btn-ending-memes").onclick = () => openArchive("memes");
  }

  window.addEventListener("DOMContentLoaded", init);
})();

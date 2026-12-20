// ============================================================
// title_live2d.js — 《溢價 MARKUP》v10.5-v2 純 2D Canvas 無接縫 Live2D 封面引擎
// 100% 支援本機雙擊 index.html (file://) 零黑屏、零 CORS 限制 ×
// 7 種像素級原位表情＆顏藝無縫淡入淡出 × 2.5D 呼吸視差與敲槌震波 ×
// 初代 glitch1/glitch2 柔邊遮罩分區融合 × 5 個 123 之外的無提示封面暗門！
// ============================================================

(function () {
  class TitleLive2DStage {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.running = false;
      this.raf = null;
      this.t = 0;
      this.idleSeconds = 0;

      // Offscreen 2D buffer for soft radial-masked regional glitch blending (100% file:// safe!)
      this.maskCanvas = document.createElement("canvas");
      this.maskCtx = this.maskCanvas.getContext("2d");

      // Mouse & Spring Kinematics
      this.targetMx = 0; this.targetMy = 0;
      this.mx = 0; this.my = 0;
      this.gavelImpulse = 0; this.gavelVel = 0;
      this.shakeT = 0;
      this.shockwaves = [];

      // 7 Pixel-Locked Cover Expression Frames + 2 Original Glitch Frames (all exact 1344x756)
      this.exprSrcs = {
        idle:     "assets/cover_vault07.jpg",
        blink:    "assets/cover_expr_blink.jpg",
        blush:    "assets/cover_expr_blush.jpg",
        manic:    "assets/cover_expr_manic.jpg",
        disgust:  "assets/cover_expr_disgust.jpg",
        deadfish: "assets/cover_expr_deadfish.jpg",
        smug:     "assets/cover_expr_smug.jpg",
        glitch1:  "assets/cover_vault07_glitch1.jpg",
        glitch2:  "assets/cover_vault07_glitch2.jpg"
      };
      this.imgs = {};
      Object.entries(this.exprSrcs).forEach(([k, src]) => {
        const im = new Image();
        im.src = src;
        this.imgs[k] = im;
      });

      // Expression state & smooth crossfade
      this.curExpr = "idle";
      this.prevExpr = "idle";
      this.exprBlend = 1.0;
      this.exprBlendSpeed = 10.0;
      this.overrideExpr = null;
      this.overrideUntil = 0;
      this.nextBlinkAt = 2.6;
      this.blinkEndAt = 0;
      this.deadfishShown = false;

      // Supernatural Regional Overlays & 5 Unlisted Cover Secrets
      this.nextGlitchAt = 13.0;
      this.glitchUntil = 0;
      this.pokeHeadCount = 0;
      this.pokePinCount = 0;
      this.easelClicks = 0;
      this.paintingSlashed = false;
      this.eyesClicks = 0;
      this.eyesRevealedUntil = 0;
      this.eyesDizzyUntil = 0;
      this.handsActive = false;       // 33s idle secret or 0123 overdrive
      this.handsBlend = 0;
      this.eyesBlend = 0;
      this.slashBlend = 0;
      this.frameBlend = 0;
      this.abyssOverdrive = false;    // Blind-typed "0123"
      this.keyBuf = "";
      this.bubbleTimer = null;

      // Ambient Cellar Dust Motes & Crimson Embers
      this.particles = Array.from({ length: 48 }, () => ({
        x: Math.random(), y: Math.random(),
        r: 1.0 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * 0.00016,
        vy: -0.00010 - Math.random() * 0.00028,
        phase: Math.random() * Math.PI * 2,
        crimson: Math.random() < 0.25
      }));

      // Dynamic cover-fit mapping for exact hit-testing in image (u,v) space
      this.fit = { ox: 0, oy: 0, bw: 1344, bh: 756 };

      this.resize = this.resize.bind(this);
      this.loop = this.loop.bind(this);
      this._onKeyDown = this._onKeyDown.bind(this);

      window.addEventListener("resize", this.resize);
      window.addEventListener("orientationchange", () => setTimeout(this.resize, 160));
      document.addEventListener("fullscreenchange", () => setTimeout(this.resize, 80));
      document.addEventListener("webkitfullscreenchange", () => setTimeout(this.resize, 80));
      window.addEventListener("touchmove", (e) => {
        if (!this.running || !e.touches || !e.touches[0]) return;
        this.targetMx = (e.touches[0].clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        this.targetMy = (e.touches[0].clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      }, { passive: true });
      window.addEventListener("keydown", this._onKeyDown);
      window.addEventListener("mousemove", (e) => {
        if (!this.running) return;
        this.targetMx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        this.targetMy = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      });
      this.resize();
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.W = window.innerWidth;
      this.H = window.innerHeight;
      this.canvas.width = Math.floor(this.W * dpr);
      this.canvas.height = Math.floor(this.H * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Resize offscreen mask buffer (capped at 960px wide for ultra-fast 60fps compositing)
      const mw = Math.min(960, Math.max(320, Math.floor(this.W * 0.75)));
      const mh = Math.max(180, Math.floor(mw * (this.H / Math.max(1, this.W))));
      this.maskCanvas.width = mw;
      this.maskCanvas.height = mh;
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.idleSeconds = 0;
      this.deadfishShown = false;
      this.lastTs = performance.now();
      this.resize();
      this.raf = requestAnimationFrame(this.loop);
    }

    stop() {
      this.running = false;
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = null;
    }

    _switchExpr(key, instant = false) {
      if (key === this.curExpr) return;
      this.prevExpr = this.curExpr;
      this.curExpr = key;
      this.exprBlend = instant ? 1.0 : 0.0;
      this.exprBlendSpeed = instant ? 100.0 : 9.5;
    }

    setExpression(key, durationMs = 3000) {
      this.overrideExpr = key;
      this.overrideUntil = this.t + durationMs / 1000;
      this._switchExpr(key, false);
    }

    slamGavel() {
      this.gavelVel = -14.0;
      setTimeout(() => {
        this.gavelVel = 9.0;
        this.shakeT = 0.30;
        this.shockwaves.push({ u: 0.525, v: 0.42, age: 0, dur: 0.55 });
        if (window.sfx) window.sfx.playGavel();
      }, 150);
    }

    showBubble(text, ms = 4200) {
      const el = document.getElementById("title-akane-bubble");
      const txt = document.getElementById("title-akane-bubble-text");
      if (!el || !txt) return;
      clearTimeout(this.bubbleTimer);
      if (window.setRichText) window.setRichText(txt, text); else txt.textContent = text;
      el.classList.remove("hidden");
      if (window.sfx && window.sfx.playBubblePop) window.sfx.playBubblePop();
      this.bubbleTimer = setTimeout(() => el.classList.add("hidden"), ms);
    }

    onStartBtnHover(entering) {
      if (!this.running) return;
      if (entering) {
        this.idleSeconds = 0;
        this.gavelVel = -4.5;
        this.setExpression("manic", 2600);
        this.showBubble("「喔？終於肯翻開皮革生死狀進來陪我加班了？來吧，讓我們賭到瘋掉！⟦(ﾟ∀ﾟ)⟧」", 3200);
      }
    }

    onSubBtnHover(entering) {
      if (!this.running) return;
      if (entering) {
        this.idleSeconds = 0;
        this.setExpression("smug", 2400);
        this.showBubble("「呵～不敢直接進地窖，想先翻圖鑑偷看攻略啊？真不愧是雜魚呢 ⟦(‾◡◝)⟧。」", 3000);
      }
    }

    onLogoClick(clickCount) {
      if (!this.running) return;
      this.idleSeconds = 0;
      if (clickCount === 7) {
        this.slamGavel();
        this.setExpression("disgust", 4000);
        this.showBubble("「叩！！再敲一下招牌，我就把這款遊戲直接改名叫《無薪加班 2029》喔！！」", 4800);
        if (window.onTitleSecretEgg) window.onTitleSecretEgg("secret_logo7", "改名《無薪加班 2029》", "連敲封面標題 7 次，差點把拍賣官氣到當場改寫遊戲名！");
      } else if (clickCount === 3) {
        this.gavelVel = -4.0;
        this.setExpression("smug", 2400);
        if (window.sfx) window.sfx.playStampThud();
        this.showBubble("「別一直敲標題啦，那顆紅蠟印是我們這間地下室唯一值錢的裝潢。」", 3200);
      }
    }

    _onKeyDown(e) {
      if (!this.running) return;
      if (document.querySelector(".modal:not(.hidden)")) return;
      if (document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA" || document.activeElement.tagName === "SELECT")) return;
      if (e.key && e.key.length === 1) {
        this.keyBuf = (this.keyBuf + e.key).slice(-6);
        if (this.keyBuf.endsWith("0123")) {
          this.keyBuf = "";
          this.abyssOverdrive = !this.abyssOverdrive;
          this.handsActive = this.abyssOverdrive;
          this.paintingSlashed = this.abyssOverdrive;
          this.glitchUntil = this.t + 0.42;
          this.shakeT = 0.36;
          this.setExpression(this.abyssOverdrive ? "manic" : "idle", 4200);
          if (window.sfx) window.sfx.playPactBell();
          this.showBubble(
            this.abyssOverdrive
              ? "「……0123？居然知道地窖查扣庫的機密暗碼把深淵全開了？行，今晚算你 VIP！」"
              : "「好喔，把角魔跟提線先趕回暗處，免得把膽小的雜魚嚇跑。」",
            5200
          );
          if (window.onTitleSecretEgg) window.onTitleSecretEgg("secret_0123", "封存暗碼 0123", "盲打地窖機密暗碼喚醒深淵全開封面，獲封今晚神秘 VIP！");
        } else if (this.keyBuf.endsWith("404")) {
          this.keyBuf = "";
          this.glitchUntil = this.t + 0.55;
          this.shakeT = 0.42;
          this.setExpression("manic", 4200);
          if (window.sfx) window.sfx.playWin98Error();
          this.showBubble("「……404？誰叫你在封面亂輸錯誤代碼的！算了，紅領帶借我一下——一起腦腐吧！」", 4500);
          if (window.onTitleSecret404) window.onTitleSecret404();
        }
      }
    }

    handleCanvasClick(clientX, clientY) {
      if (!this.running) return false;
      this.idleSeconds = 0;

      const u = (clientX - this.fit.ox) / Math.max(1, this.fit.bw);
      const v = (clientY - this.fit.oy) / Math.max(1, this.fit.bh);

      // 1. Secret Egg: Top Puppeteer Hands (when active after 33s idle or 0123)
      if (this.handsBlend > 0.30 && u >= 0.50 && u <= 0.92 && v >= 0.00 && v <= 0.26) {
        this.handsActive = false;
        this.shakeT = 0.30;
        this.setExpression("blush", 3200);
        if (window.sfx) window.sfx.playGlassShatter();
        this.showBubble("「……你剛才，也看到天花板垂下來一雙手對吧？噓，別讓 0x_NULL 發現你看得見。」", 5000);
        if (window.onTitleSecretEgg) window.onTitleSecretEgg("secret_hands33", "誰在拉線（03:33）", "在封面靜置 33 秒並親手斬斷天花板垂下的操線鬼手！");
        return true;
      }

      // 2. Secret Egg: Three Geometric Red Eyes
      if (this.eyesBlend > 0.25 && u >= 0.47 && u <= 0.66 && v >= 0.02 && v <= 0.44) {
        this.eyesClicks++;
        this.eyesRevealedUntil = this.t + 6.5;
        if (window.sfx) window.sfx.playWin98Error();
        if (this.eyesClicks >= 3) {
          this.eyesClicks = 0;
          this.eyesDizzyUntil = this.t + 4.0;
          this.shakeT = 0.25;
          this.setExpression("smug", 3800);
          this.showBubble("「【系統紅字】警告：過度凝視深淵已觸發過勞保護機制，深淵決定原地罷工！」", 4800);
          if (window.onTitleSecretEgg) window.onTitleSecretEgg("secret_eyes", "深淵申請職災賠償", "連戳監視封面用的三枚幾何紅眼，把深淵戳到當機抗議！");
        } else {
          this.setExpression("disgust", 2200);
          this.showBubble(`「喂！別拿滑鼠一直戳 0x_NULL 的監視眼球啦（${this.eyesClicks}/3）！」`, 2800);
        }
        return true;
      }

      // 3. Chest White Skull Pin -> Spiral-Eye Blush!
      if (u >= 0.72 && u <= 0.81 && v >= 0.48 && v <= 0.64) {
        this.pokePinCount++;
        this.setExpression("blush", 3800);
        this.shakeT = 0.26;
        if (window.sfx) window.sfx.playComicRimshot();
        this.showBubble(
          this.pokePinCount === 1
            ? "「咿呀——！？雜、雜魚！死雜魚！！才剛開封面就在戳我胸口小骷髏啊（七地窖髒話）！？⟦(///△///)⟧」"
            : "「停、停手啦（溢價髒話）死雜魚！！看板娘是給你互動不是給你性騷擾的啦！！⟦(>///<)⟧」（整張臉紅透）",
          4600
        );
        if (window.onTitleAkanePinPoke) window.onTitleAkanePinPoke();
        return true;
      }

      // 4. Akane Face / Hair -> Disgust / Deadfish / Manic cycle!
      if (u >= 0.63 && u <= 0.81 && v >= 0.11 && v <= 0.44) {
        this.pokeHeadCount++;
        const mod = this.pokeHeadCount % 3;
        if (mod === 1) {
          this.setExpression("disgust", 3200);
          if (window.sfx) window.sfx.playUiClick();
          this.showBubble("「（看垃圾的眼神 ⟦(눈_눈)⟧）還沒簽生死狀就亂摸拍賣官的頭，你這雜魚手不想要了嗎？」", 3800);
        } else if (mod === 2) {
          this.setExpression("deadfish", 3200);
          if (window.sfx) window.sfx.playUiClick();
          this.showBubble("「……連續加班一千零九十五天還要被你戳頭，我的靈魂真的要飄走了……⟦(´-ι_-｀)⟧」", 3800);
        } else {
          this.setExpression("manic", 3200);
          this.eyesRevealedUntil = this.t + 6.0;
          if (window.sfx) window.sfx.playGlitch(0.18, 0.25);
          this.showBubble("「哈哈哈哈！繼續戳啊！再戳我就把上面的三枚監視紅眼跟 0x_NULL 一起放出來咬你！」", 4200);
        }
        return true;
      }

      // 5. Raised Gavel & Right Arm -> Slam Gavel!
      if (u >= 0.47 && u <= 0.62 && v >= 0.34 && v <= 0.68) {
        this.slamGavel();
        this.setExpression("manic", 2800);
        this.showBubble("「叩！！別亂碰我的紅木槌！要開局就點下面【步入第七地窖】簽生死狀！」", 3800);
        return true;
      }

      // 6. Haunted Demon Frame area on upper-right
      if (u >= 0.81 && u <= 0.98 && v >= 0.08 && v <= 0.56) {
        this.glitchUntil = this.t + 0.42;
        this.eyesRevealedUntil = this.t + 7.0;
        this.setExpression("disgust", 3000);
        this.slamGavel();
        if (window.sfx) window.sfx.playWin98Error();
        this.showBubble("「連封面牆角都要偷塞 90 年代病毒畫框，0x_NULL 給我滾回暗處！！⟦(╬ﾟдﾟ)⟧（上方浮出了監視紅眼）」", 4400);
        return true;
      }

      // 7. Secret Egg: Left Spotlight Easel Painting -> 5 clicks = Crimson Slash X!
      if (u >= 0.07 && u <= 0.28 && v >= 0.44 && v <= 0.92) {
        this.easelClicks++;
        if (this.easelClicks >= 5) {
          this.easelClicks = 0;
          this.paintingSlashed = true;
          this.glitchUntil = this.t + 0.35;
          this.shakeT = 0.36;
          this.setExpression("manic", 3400);
          if (window.sfx) window.sfx.playBankaiSlash();
          this.showBubble("「0x_NULL：連主選單的裝飾畫你都想拿 UV 燈照！？這張是非賣品，滾進去簽生死狀！」", 4800);
          if (window.onTitleSecretEgg) window.onTitleSecretEgg("secret_easel5", "連封面都想驗畫", "狂點封面左側畫架油畫 5 次，劈出血紅斬痕逼出 0x_NULL 怒吼！");
        } else {
          if (window.sfx) window.sfx.playPaperRustle();
          if (this.easelClicks === 2) {
            this.setExpression("smug", 2600);
            this.showBubble("「呵～別盯著畫架那幅畫了，現在還沒進遊戲，你的兩百塊紫光筆還沒掏出來呢。」", 3200);
          }
        }
        return true;
      }

      // 8. Wooden Podium click
      if (u >= 0.46 && u <= 0.90 && v >= 0.78 && v <= 0.99) {
        this.slamGavel();
        this.setExpression("smug", 2600);
        this.showBubble("「敲講台也沒辦法跳過房租跟生死狀喔，雜魚先生 ⟦(¬‿¬)⟧。」", 3000);
        return true;
      }

      return false;
    }

    // Soft radial-feathered regional blend on pure 2D Canvas (zero hard edges, 100% file:// safe!)
    _drawSoftRegion(ctx, srcImg, ox, oy, bw, bh, regions, alpha, jitterX = 0) {
      if (alpha <= 0.015 || !srcImg || !srcImg.complete || srcImg.naturalWidth === 0) return;
      const mc = this.maskCanvas;
      const mctx = this.maskCtx;
      const mw = mc.width, mh = mc.height;
      const sx = mw / this.W, sy = mh / this.H;

      mctx.clearRect(0, 0, mw, mh);
      mctx.globalCompositeOperation = "source-over";
      mctx.drawImage(srcImg, (ox + jitterX) * sx, oy * sy, bw * sx, bh * sy);

      // Build combined soft radial mask
      mctx.globalCompositeOperation = "destination-in";
      for (let i = 0; i < regions.length; i++) {
        // If multiple regions, use temporary pass via simple per-region draw
      }
      // Single clean elliptical radial gradient per region (draw directly per region for crisp multi-mask!)
      const r = regions[0];
      const cx = (ox + bw * r.u) * sx;
      const cy = (oy + bh * r.v) * sy;
      const rx = bw * r.ru * sx;
      const ry = bh * r.rv * sy;

      mctx.save();
      mctx.translate(cx, cy);
      mctx.scale(1, ry / Math.max(1, rx));
      const g = mctx.createRadialGradient(0, 0, rx * 0.42, 0, 0, rx);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.7, "rgba(255,255,255,0.82)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      mctx.fillStyle = g;
      mctx.fillRect(-rx * 1.2, -rx * 1.2, rx * 2.4, rx * 2.4);
      mctx.restore();

      ctx.save();
      ctx.globalAlpha = Math.min(0.96, alpha);
      ctx.drawImage(mc, 0, 0, this.W, this.H);
      ctx.restore();
    }

    loop(ts) {
      if (!this.running) return;
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      this.t += dt;

      // Idle timers: 12s -> Deadfish Soul Ghost; 33s -> Secret Egg Puppeteer Hands!
      const modalOpen = document.querySelector(".modal:not(.hidden)");
      if (!modalOpen) {
        this.idleSeconds += dt;
        if (this.idleSeconds >= 12 && !this.deadfishShown && this.overrideExpr === null) {
          this.deadfishShown = true;
          this.setExpression("deadfish", 5200);
          this.showBubble("「哈啊……連主選單都要陪你發呆罰站，這份無薪大夜班到底什麼時候才下班……⟦(´-ι_-｀)⟧」", 4600);
        }
        if (this.idleSeconds >= 33 && !this.handsActive && !this.abyssOverdrive) {
          this.handsActive = true;
          this.glitchUntil = this.t + 0.25;
          if (window.sfx) window.sfx.playGlitch(0.16, 0.24);
        }
      }

      // Smooth cursor & mobile autonomous camera drift
      if (this.W <= 880) {
        this.targetMx = Math.sin(this.t * 0.48) * 0.45;
        this.targetMy = Math.cos(this.t * 0.34) * 0.25;
      }
      this.mx += (this.targetMx - this.mx) * Math.min(1, dt * 4.0);
      this.my += (this.targetMy - this.my) * Math.min(1, dt * 4.0);

      // Spring physics for gavel impulse
      this.gavelVel += -this.gavelImpulse * 110 * dt;
      this.gavelVel *= Math.pow(0.04, dt);
      this.gavelImpulse += this.gavelVel * dt;
      if (this.shakeT > 0) this.shakeT = Math.max(0, this.shakeT - dt);

      // Natural blinking & glitch timing
      if (this.t >= this.nextBlinkAt) {
        this.blinkEndAt = this.t + 0.14;
        this.nextBlinkAt = this.t + 2.8 + Math.random() * 2.8;
      }
      if (this.t >= this.nextGlitchAt) {
        this.glitchUntil = this.t + 0.18;
        this.nextGlitchAt = this.t + 12.0 + Math.random() * 7.5;
      }

      // Expression state machine
      let desired = "idle";
      if (this.overrideExpr !== null && this.t < this.overrideUntil) {
        desired = this.overrideExpr;
      } else {
        this.overrideExpr = null;
        if (this.t < this.blinkEndAt) desired = "blink";
      }
      if (desired !== this.curExpr) {
        this._switchExpr(desired, desired === "blink" || this.curExpr === "blink");
      }
      if (this.exprBlend < 1.0) {
        this.exprBlend = Math.min(1.0, this.exprBlend + dt * this.exprBlendSpeed);
      }

      // Smooth regional supernatural overlay weights
      const inGlitch = this.t < this.glitchUntil;
      const tSlash = (this.paintingSlashed || this.abyssOverdrive || inGlitch) ? 1.0 : 0.0;
      const tEyes  = (this.abyssOverdrive || this.t < this.eyesRevealedUntil || inGlitch) ? 1.0 : 0.0;
      const tFrame = (this.abyssOverdrive || this.t < this.eyesRevealedUntil || inGlitch) ? 0.95 : (0.14 + Math.max(0, this.mx) * 0.22);
      const tHands = (this.handsActive || this.abyssOverdrive) ? 1.0 : 0.0;

      this.slashBlend += (tSlash - this.slashBlend) * Math.min(1, dt * 6.0);
      this.eyesBlend  += (tEyes  - this.eyesBlend)  * Math.min(1, dt * 4.5);
      this.frameBlend += (tFrame - this.frameBlend) * Math.min(1, dt * 3.5);
      this.handsBlend += (tHands - this.handsBlend) * Math.min(1, dt * 2.2);

      // ==== RENDER ON PURE 2D CANVAS ====
      const ctx = this.ctx;
      const W = this.W, H = this.H;
      const baseImg = this.imgs.idle;
      ctx.clearRect(0, 0, W, H);

      if (baseImg && baseImg.complete && baseImg.naturalWidth > 0) {
        // Gentle 2.5D breathing zoom + smooth parallax + gavel impact recoil
        const breath = Math.sin(this.t * 1.65);
        const scale = Math.max(W / baseImg.naturalWidth, H / baseImg.naturalHeight) * (1.065 + breath * 0.007);
        const bw = baseImg.naturalWidth * scale;
        const bh = baseImg.naturalHeight * scale;
        const shakeX = this.shakeT > 0 ? (Math.random() - 0.5) * 9 : 0;
        const shakeY = this.shakeT > 0 ? (Math.random() - 0.5) * 7 : 0;
        const ox = (W - bw) / 2 - this.mx * 18 + shakeX;
        const oy = (H - bh) / 2 - this.my * 11 - breath * 3.0 + this.gavelImpulse * 2.2 + shakeY;
        this.fit = { ox, oy, bw, bh };

        ctx.save();
        // Subtle 2.5D perspective roll around Akane's podium center
        ctx.translate(W * 0.5, H * 0.5);
        ctx.rotate(this.mx * 0.0075 + Math.sin(this.t * 0.72) * 0.003);
        ctx.translate(-W * 0.5, -H * 0.5);

        // 1. Draw base / previous expression frame
        const prevImg = (this.imgs[this.prevExpr] && this.imgs[this.prevExpr].complete) ? this.imgs[this.prevExpr] : baseImg;
        const curImg  = (this.imgs[this.curExpr]  && this.imgs[this.curExpr].complete)  ? this.imgs[this.curExpr]  : baseImg;

        if (this.exprBlend < 0.99 && prevImg !== curImg) {
          ctx.drawImage(prevImg, ox, oy, bw, bh);
          ctx.save();
          ctx.globalAlpha = this.exprBlend;
          ctx.drawImage(curImg, ox, oy, bw, bh);
          ctx.restore();
        } else {
          ctx.drawImage(curImg, ox, oy, bw, bh);
        }

        // 2. Subtle localized chest & head breathing lift (2.5px micro-shift with ultra-soft radial mask — zero seams!)
        this._drawSoftRegion(ctx, curImg, ox, oy - breath * 2.6, bw, bh, [{ u: 0.71, v: 0.44, ru: 0.16, rv: 0.28 }], 0.55);

        // 3. Regional Soft-Masked Overlays from original glitch1 & glitch2!
        const g1 = this.imgs.glitch1;
        const g2 = this.imgs.glitch2;
        if (this.slashBlend > 0.02) {
          this._drawSoftRegion(ctx, g1, ox, oy, bw, bh, [{ u: 0.17, v: 0.70, ru: 0.14, rv: 0.27 }], this.slashBlend);
        }
        if (this.eyesBlend > 0.02) {
          const dizzyX = this.t < this.eyesDizzyUntil ? Math.sin(this.t * 48) * 7 : 0;
          this._drawSoftRegion(ctx, g1, ox, oy, bw, bh, [{ u: 0.57, v: 0.24, ru: 0.125, rv: 0.24 }], this.eyesBlend, dizzyX);
        }
        if (this.frameBlend > 0.02) {
          this._drawSoftRegion(ctx, g1, ox, oy, bw, bh, [{ u: 0.88, v: 0.30, ru: 0.14, rv: 0.30 }], this.frameBlend);
        }
        if (this.handsBlend > 0.02) {
          this._drawSoftRegion(ctx, g2, ox, oy, bw, bh, [{ u: 0.71, v: 0.12, ru: 0.25, rv: 0.18 }], this.handsBlend);
          this._drawSoftRegion(ctx, g2, ox, oy, bw, bh, [{ u: 0.90, v: 0.50, ru: 0.15, rv: 0.35 }], this.handsBlend * 0.92);
        }

        // 4. Brief classic glitch scanline flash
        if (inGlitch && g1 && g1.complete) {
          ctx.save();
          ctx.globalAlpha = 0.38;
          ctx.drawImage(g1, ox + (Math.random() - 0.5) * 8, oy, bw, bh);
          ctx.fillStyle = "rgba(214, 51, 72, 0.18)";
          for (let k = 0; k < 6; k++) {
            ctx.fillRect(0, Math.random() * H, W, 2 + Math.random() * 5);
          }
          ctx.restore();
        }

        // 5. Swaying Overhead Volumetric Spotlight Cone on left easel
        const lampX = ox + bw * 0.06;
        const lampY = oy + bh * 0.27;
        const swayX = Math.sin(this.t * 0.58) * 20;
        const easelCx = ox + bw * 0.17 + swayX;
        const easelCy = oy + bh * 0.70;
        const spot = ctx.createRadialGradient(lampX, lampY, 12, easelCx, easelCy, bw * 0.35);
        spot.addColorStop(0, "rgba(248, 240, 224, 0.20)");
        spot.addColorStop(0.55, "rgba(180, 198, 214, 0.05)");
        spot.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = spot;
        ctx.beginPath();
        ctx.moveTo(lampX - 24, lampY);
        ctx.lineTo(lampX + 46, lampY - 12);
        ctx.lineTo(easelCx + bw * 0.22, H + 40);
        ctx.lineTo(easelCx - bw * 0.16, H + 40);
        ctx.closePath();
        ctx.fill();

        // 6. Gavel Slam Impact Shockwaves
        for (let i = this.shockwaves.length - 1; i >= 0; i--) {
          const sw = this.shockwaves[i];
          sw.age += dt;
          if (sw.age >= sw.dur) { this.shockwaves.splice(i, 1); continue; }
          const p = sw.age / sw.dur;
          const sx = ox + bw * sw.u, sy = oy + bh * sw.v;
          ctx.save();
          ctx.strokeStyle = `rgba(240, 209, 144, ${(1 - p) * 0.85})`;
          ctx.lineWidth = 4 * (1 - p) + 1;
          ctx.beginPath();
          ctx.arc(sx, sy, 16 + p * 120, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.restore();
      } else {
        ctx.fillStyle = "#080A0F";
        ctx.fillRect(0, 0, W, H);
      }

      // 7. Drifting Cellar Dust Motes & Crimson Embers
      for (const p of this.particles) {
        p.x += p.vx + Math.sin(this.t * 0.6 + p.phase) * 0.0001;
        p.y += p.vy;
        if (p.y < -0.04) { p.y = 1.04; p.x = Math.random(); }
        if (p.x < -0.04) p.x = 1.04;
        if (p.x > 1.04) p.x = -0.04;
        const alpha = 0.22 + 0.36 * (0.5 + 0.5 * Math.sin(this.t * 1.6 + p.phase));
        const isRed = p.crimson || this.abyssOverdrive;
        ctx.fillStyle = isRed ? `rgba(214, 51, 72, ${alpha.toFixed(2)})` : `rgba(242, 236, 228, ${(alpha * 0.72).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Position Akane bubble cleanly in top-right (never blocking centered Logo!)
      const bub = document.getElementById("title-akane-bubble");
      if (bub && !bub.classList.contains("hidden")) {
        if (W <= 880) {
          bub.style.left = "50%"; bub.style.right = "auto"; bub.style.top = "14px"; bub.style.transform = "translateX(-50%)";
        } else {
          bub.style.left = "auto"; bub.style.right = "24px"; bub.style.top = "22px"; bub.style.transform = "none";
        }
      }

      this.raf = requestAnimationFrame(this.loop);
    }
  }

  window.TitleLive2DStage = TitleLive2DStage;
})();

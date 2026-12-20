// ============================================================
// pv_player.js — 《溢價 MARKUP》v10.10
// (A) 電影級實繪重型雙開鐵門進場引擎（VaultOpeningGate：燈光體積光＋火漆碎裂＋實繪左右門扇推開＋鏡頭推進）
// (B) 米遊足跡級 60FPS 概念宣發 PV 放映引擎（VaultPVPlayer：透明去背單人立繪雙姿態切換＋防遮擋字幕安全區＋自動隱藏控制列）
// ============================================================

(function () {
  const easeOutCubic = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
  const easeInOutCubic = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const easeInOutSine = (x) => -(Math.cos(Math.PI * Math.max(0, Math.min(1, x))) - 1) / 2;

  // ==================== (A) AAA 電影級重型雙開鐵門進場引擎 ====================
  class VaultOpeningGate {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.running = false;
      this.raf = null;
      this.t = 0;
      this.lastTs = 0;
      this.mx = 0; this.my = 0; this.tmx = 0; this.tmy = 0;

      // Exact measured inner door geometry on assets/bg_vault_gate.jpg (1344x756)
      this.door = { u0: 0.3371, uMid: 0.4985, u1: 0.6622, v0: 0.3042, v1: 0.8690, sealU: 0.499, sealV: 0.630 };

      this.gateImg = new Image(); this.gateImg.src = "assets/bg_vault_gate.jpg";
      this.innerImg = new Image(); this.innerImg.src = "assets/cover_vault07.jpg";

      this.ready = false;
      this.opening = false;
      this.openElapsed = 0;
      this.openDuration = 1.45;
      this.onOpened = null;

      // Floating cellar dust motes catching overhead industrial lamp
      this.dust = Array.from({ length: 64 }, () => ({
        x: Math.random(), y: Math.random(),
        vx: (Math.random() - 0.5) * 0.012,
        vy: -0.012 - Math.random() * 0.024,
        r: 1.0 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() < 0.35
      }));

      // Crimson wax seal shatter shards spawned on open!
      this.shards = [];

      this._resize = this._resize.bind(this);
      this._loop = this._loop.bind(this);
      this._onMove = (e) => {
        if (!this.running) return;
        this.tmx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        this.tmy = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      };
      window.addEventListener("resize", this._resize);
      window.addEventListener("mousemove", this._onMove);
    }

    _resize() {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.W = window.innerWidth;
      this.H = window.innerHeight;
      this.canvas.width = Math.floor(this.W * dpr);
      this.canvas.height = Math.floor(this.H * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    start() {
      if (this.running) return;
      this.running = true;
      this._resize();
      this.lastTs = performance.now();
      this.raf = requestAnimationFrame(this._loop);
    }

    setReady() { this.ready = true; }

    triggerOpen(onDone) {
      if (this.opening) return;
      this.opening = true;
      this.openElapsed = 0;
      this.onOpened = onDone;
      // Spawn 46 glowing crimson wax & metallic spark shards from the red wax seal!
      this.shards = Array.from({ length: 46 }, () => {
        const ang = Math.random() * Math.PI * 2;
        const spd = 85 + Math.random() * 340;
        return {
          x: 0, y: 0,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          r: 2.2 + Math.random() * 5.2,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 10,
          gold: Math.random() < 0.32,
          life: 0.75 + Math.random() * 0.55
        };
      });
    }

    stop() {
      this.running = false;
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = null;
    }

    _loop(ts) {
      if (!this.running) return;
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      this.t += dt;

      this.mx += (this.tmx - this.mx) * Math.min(1, dt * 3.5);
      this.my += (this.tmy - this.my) * Math.min(1, dt * 3.5);

      if (this.opening) {
        this.openElapsed += dt;
        if (this.openElapsed >= this.openDuration) {
          this.stop();
          const cb = this.onOpened;
          this.onOpened = null;
          if (cb) cb();
          return;
        }
      }

      const ctx = this.ctx;
      const W = this.W, H = this.H;
      ctx.fillStyle = "#05070B";
      ctx.fillRect(0, 0, W, H);

      const img = this.gateImg;
      if (img && img.complete && img.naturalWidth > 0) {
        // Compute opening animation phases:
        // Phase 1 (0.00..0.32s): Wax seal shatter + iron bar unlock rumble
        // Phase 2 (0.32..1.18s): Actual illustrated left/right iron doors physically swing & split open + volumetric light pours out + camera dollies forward!
        // Phase 3 (1.18..1.45s): Cinema light-bloom transition into black for PV beat 1
        let openP = 0, dollyP = 0, rumbleX = 0, rumbleY = 0, sealBurst = 0;
        if (this.opening) {
          sealBurst = Math.min(1, this.openElapsed / 0.34);
          if (this.openElapsed < 0.36) {
            const amp = (1 - this.openElapsed / 0.36) * 7.5;
            rumbleX = (Math.random() - 0.5) * amp;
            rumbleY = (Math.random() - 0.5) * amp;
          }
          openP = easeInOutCubic(Math.max(0, Math.min(1, (this.openElapsed - 0.28) / 0.92)));
          dollyP = easeInOutCubic(Math.max(0, Math.min(1, (this.openElapsed - 0.35) / 1.05)));
        }

        const breath = Math.sin(this.t * 1.15) * 0.008;
        const baseScale = Math.max(W / img.naturalWidth, H / img.naturalHeight) * (1.035 + breath + dollyP * 0.40);
        const bw = img.naturalWidth * baseScale;
        const bh = img.naturalHeight * baseScale;
        const parFactor = 1 - dollyP;
        const ox = (W - bw) / 2 - this.mx * 14 * parFactor + rumbleX;
        const oy = (H - bh) * 0.46 - this.my * 9 * parFactor + rumbleY;

        const d = this.door;
        const dx0 = ox + bw * d.u0;
        const dxMid = ox + bw * d.uMid;
        const dx1 = ox + bw * d.u1;
        const dy0 = oy + bh * d.v0;
        const dy1 = oy + bh * d.v1;
        const dw = dx1 - dx0;
        const dh = dy1 - dy0;

        // 1. Draw FULL gate background first
        ctx.drawImage(img, ox, oy, bw, bh);

        // 2. When doors start opening, render TRUE INTERIOR VAULT REVEAL + PHYSICALLY SPLITTING DOOR LEAVES!
        if (openP > 0.002) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(dx0, dy0, dw, dh);
          ctx.clip();

          // 2A. Interior Vault 07 preview bathed in blinding volumetric light!
          ctx.fillStyle = "#08060B";
          ctx.fillRect(dx0, dy0, dw, dh);
          if (this.innerImg && this.innerImg.complete && this.innerImg.naturalWidth > 0) {
            ctx.save();
            ctx.globalAlpha = 0.35 + openP * 0.55;
            const is = Math.max(dw / this.innerImg.naturalWidth, dh / this.innerImg.naturalHeight) * (1.15 - openP * 0.12);
            const iw = this.innerImg.naturalWidth * is, ih = this.innerImg.naturalHeight * is;
            ctx.drawImage(this.innerImg, dxMid - iw / 2, dy0 + dh * 0.5 - ih / 2, iw, ih);
            ctx.restore();
          }

          // Blinding ivory-crimson volumetric god-ray light pouring from inside the vault!
          const rayW = Math.max(24, dw * (0.14 + openP * 0.92));
          const godRay = ctx.createRadialGradient(dxMid, dy0 + dh * 0.48, 8, dxMid, dy0 + dh * 0.48, rayW * 0.88);
          godRay.addColorStop(0, `rgba(255, 244, 224, ${(0.88 * Math.min(1, openP * 1.4)).toFixed(2)})`);
          godRay.addColorStop(0.45, `rgba(232, 82, 102, ${(0.36 * openP).toFixed(2)})`);
          godRay.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = godRay;
          ctx.fillRect(dx0, dy0, dw, dh);

          // 2B. Left Door Leaf (actual illustrated pixels from bg_vault_gate.jpg swinging open left!)
          const srcW = img.naturalWidth, srcH = img.naturalHeight;
          const leftW = (dxMid - dx0) * (1 - openP * 0.88);
          if (leftW > 2) {
            ctx.drawImage(
              img,
              srcW * d.u0, srcH * d.v0, srcW * (d.uMid - d.u0), srcH * (d.v1 - d.v0),
              dx0 - openP * dw * 0.08, dy0, leftW, dh
            );
            // Dark recessed steel edge highlight along the opening seam
            ctx.fillStyle = "rgba(255, 232, 198, 0.45)";
            ctx.fillRect(dx0 - openP * dw * 0.08 + leftW - 3, dy0, 3, dh);
            ctx.fillStyle = `rgba(0, 0, 0, ${(openP * 0.45).toFixed(2)})`;
            ctx.fillRect(dx0 - openP * dw * 0.08, dy0, leftW, dh);
          }

          // 2C. Right Door Leaf (actual illustrated pixels swinging open right!)
          const rightW = (dx1 - dxMid) * (1 - openP * 0.88);
          if (rightW > 2) {
            const rx = dx1 - rightW + openP * dw * 0.08;
            ctx.drawImage(
              img,
              srcW * d.uMid, srcH * d.v0, srcW * (d.u1 - d.uMid), srcH * (d.v1 - d.v0),
              rx, dy0, rightW, dh
            );
            ctx.fillStyle = "rgba(255, 232, 198, 0.45)";
            ctx.fillRect(rx, dy0, 3, dh);
            ctx.fillStyle = `rgba(0, 0, 0, ${(openP * 0.45).toFixed(2)})`;
            ctx.fillRect(rx, dy0, rightW, dh);
          }

          ctx.restore();

          // Spill light halo glowing outside the doorway onto the stone floor!
          const spill = ctx.createRadialGradient(dxMid, dy0 + dh * 0.55, dw * 0.05, dxMid, dy0 + dh * 0.55, dw * 0.95);
          spill.addColorStop(0, `rgba(255, 240, 215, ${(openP * 0.34).toFixed(2)})`);
          spill.addColorStop(0.55, `rgba(214, 51, 72, ${(openP * 0.14).toFixed(2)})`);
          spill.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = spill;
          ctx.fillRect(0, 0, W, H);
        }

        // 3. Subtle swaying volumetric overhead caged-lamp cone
        const lampX = ox + bw * 0.50;
        const lampY = oy + bh * 0.14;
        const swayX = Math.sin(this.t * 0.72) * 14;
        const lampGrad = ctx.createRadialGradient(lampX, lampY, 8, lampX + swayX, lampY + bh * 0.42, bh * 0.52);
        lampGrad.addColorStop(0, "rgba(250, 240, 218, 0.24)");
        lampGrad.addColorStop(0.5, "rgba(205, 214, 224, 0.05)");
        lampGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = lampGrad;
        ctx.beginPath();
        ctx.moveTo(lampX - 28, lampY);
        ctx.lineTo(lampX + 28, lampY);
        ctx.lineTo(lampX + bw * 0.22 + swayX, oy + bh * 0.88);
        ctx.lineTo(lampX - bw * 0.22 + swayX, oy + bh * 0.88);
        ctx.closePath();
        ctx.fill();

        // 4. Red Wax Seal ambient crimson breath (when ready and not yet opened)
        const sealX = ox + bw * d.sealU;
        const sealY = oy + bh * d.sealV;
        if (this.ready && !this.opening) {
          const pulse = 0.5 + 0.5 * Math.sin(this.t * 2.8);
          const sg = ctx.createRadialGradient(sealX, sealY, 4, sealX, sealY, 54 + pulse * 16);
          sg.addColorStop(0, `rgba(232, 56, 78, ${(0.42 + pulse * 0.24).toFixed(2)})`);
          sg.addColorStop(1, "rgba(214, 51, 72, 0)");
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.arc(sealX, sealY, 72, 0, Math.PI * 2); ctx.fill();
        }

        // 5. Wax Seal Shatter Shockwave & Glowing Shards on Open!
        if (this.opening && this.openElapsed < 1.15) {
          if (sealBurst < 1) {
            ctx.save();
            ctx.strokeStyle = `rgba(240, 209, 144, ${((1 - sealBurst) * 0.92).toFixed(2)})`;
            ctx.lineWidth = 4 * (1 - sealBurst) + 1;
            ctx.beginPath(); ctx.arc(sealX, sealY, 14 + easeOutCubic(sealBurst) * 145, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
          for (const sh of this.shards) {
            sh.x += sh.vx * dt;
            sh.y += sh.vy * dt;
            sh.vy += 420 * dt;
            sh.rot += sh.vrot * dt;
            const a = Math.max(0, 1 - this.openElapsed / sh.life);
            if (a <= 0.02) continue;
            ctx.save();
            ctx.globalAlpha = a;
            ctx.translate(sealX + sh.x, sealY + sh.y);
            ctx.rotate(sh.rot);
            ctx.fillStyle = sh.gold ? "#F4D696" : "#D63348";
            ctx.fillRect(-sh.r / 2, -sh.r / 2, sh.r, sh.r * 0.72);
            ctx.restore();
          }
        }

        // 6. Drifting Cellar Dust Motes (accelerate outward into lens as camera dollies in!)
        for (const p of this.dust) {
          p.x = ((p.x + p.vx * dt) % 1 + 1) % 1;
          p.y = ((p.y + p.vy * dt) % 1 + 1) % 1;
          let px = p.x * W, py = p.y * H;
          if (dollyP > 0.01) {
            px = W * 0.5 + (px - W * 0.5) * (1 + dollyP * 0.65);
            py = H * 0.5 + (py - H * 0.5) * (1 + dollyP * 0.65);
          }
          const a = 0.24 + 0.44 * (0.5 + 0.5 * Math.sin(this.t * 1.9 + p.phase));
          ctx.fillStyle = p.warm ? `rgba(244, 212, 152, ${a.toFixed(2)})` : `rgba(232, 238, 245, ${(a * 0.75).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(px, py, p.r * (1 + dollyP * 0.8), 0, Math.PI * 2); ctx.fill();
        }

        // 7. Cinematic Final Fade into PV Beat 1 (smooth bloom -> deep cinema black)
        if (this.opening && this.openElapsed > 1.05) {
          const fo = Math.min(1, (this.openElapsed - 1.05) / 0.36);
          ctx.fillStyle = `rgba(4, 5, 8, ${easeInOutCubic(fo).toFixed(2)})`;
          ctx.fillRect(0, 0, W, H);
        }
      }

      this.raf = requestAnimationFrame(this._loop);
    }
  }

  // ==================== (B) 米遊足跡級 60FPS 宣發 PV 腳本（v10.11：全背景焦點校正＋拍賣議程章節＋中英同步歌詞！） ====================
  const PV_CATALOG = {
    footprints: {
      id: "footprints",
      code: "ARCHIVE FILM 01 · OPENING",
      title: "序章映像〈凌晨 03:33 的足跡〉",
      subtitle: "今夜五席競標者 × 第七地窖心理博弈與真相揭幕",
      audioSrc: "assets/bgm/bgm_01_theme.mp3",
      duration: 182.78,
      bpm: 80,
      thumb: "assets/cover_vault07.jpg",
      chapters: [
        { t: 0,   label: "序・失蹤的畫師" },
        { t: 12,  label: "壹・入席代價" },
        { t: 36,  label: "貳・今夜五席" },
        { t: 72,  label: "參・紫光與博弈" },
        { t: 96,  label: "肆・地窖深處的傳說" },
        { t: 120, label: "伍・兩罐熱咖啡" },
        { t: 144, label: "終・一槌定音" }
      ],
      // Full synced bilingual lyrics (reinterpreting "1, 2, 3" as the auction countdown & "AI sky" as 0x_NULL's algorithmic vault dome!)
      lyrics: [
        { t0: 0.2,   t1: 3.2,   en: "(Welcome to G-V-A-Oh-Seven.)", zh: "（歡迎來到地下七層・GVA-07。）" },
        { t0: 3.2,   t1: 6.4,   en: "Auctioning existence in three, two, one.", zh: "存在權拍賣倒數——三、二、一。" },
        { t0: 6.4,   t1: 9.4,   en: "Are you ready to sell your soul?", zh: "你準備好典當靈魂了嗎？" },
        { t0: 9.4,   t1: 12.0,  en: "(GVA-07... Just sign here.)", zh: "（GVA-07……在這裡簽字即可。）" },

        { t0: 12.2,  t1: 15.2,  en: "Clock hits zero three thirty-three", zh: "指針停在凌晨三點三十三分" },
        { t0: 15.2,  t1: 18.2,  en: "Cold bento, cold coffee, reality at degree three", zh: "冷便當、冷咖啡，三度低溫的冰冷現實" },
        { t0: 18.2,  t1: 21.2,  en: "GVA-07, the vault where we hide", zh: "GVA-07，我們無處可逃的地下保稅庫" },
        { t0: 21.2,  t1: 24.2,  en: "Selling off heartbeats, no place left to bide", zh: "典當心跳，退路早已封死" },
        { t0: 24.2,  t1: 27.2,  en: "Just a stamp on a ledger, a seal on the skin", zh: "帳冊上一枚紅印，皮肉上一道火漆封" },
        { t0: 27.2,  t1: 30.2,  en: "Is this a game or the place where I end?", zh: "這是一場拍賣，還是我的終點？" },
        { t0: 30.2,  t1: 33.0,  en: "My energy meter is flashing on empty.", zh: "精力蠟燭正閃著見底紅光" },
        { t0: 33.0,  t1: 36.0,  en: "How many overtimes before they resent me?", zh: "還要無薪加班幾輪，他們才肯放手？" },

        { t0: 36.0,  t1: 39.0,  en: "It's a markup of the soul, a markup of the name", zh: "這是對靈魂的溢價，對姓名的哄抬" },
        { t0: 39.0,  t1: 42.0,  en: "Auctioning existence in this glitch-ridden game", zh: "在這場滿是雜訊的牌局裡拍賣存在" },
        { t0: 42.0,  t1: 45.0,  en: "One, two, three, freedom is a lie", zh: "一槌、兩槌、三槌落定——自由只是場騙局", tag: "countdown" },
        { t0: 45.0,  t1: 48.0,  en: "We're just pixels burning in an AI sky", zh: "我們只是在演算法穹頂（0x_NULL）下燃燒的像素", tag: "aisky" },
        { t0: 48.0,  t1: 51.0,  en: "Everything's marked up, the price is too high", zh: "萬物皆被溢價，代價早已高到付不起" },
        { t0: 51.0,  t1: 54.0,  en: "Sell your heartbeat, watch the candles die.", zh: "典當心跳，看著蠟燭一根根熄滅" },

        { t0: 54.0,  t1: 57.0,  en: "It's a markup of the soul, a markup of the name", zh: "這是對靈魂的溢價，對姓名的哄抬" },
        { t0: 57.0,  t1: 60.0,  en: "Auctioning existence in this glitch-ridden game", zh: "在這場滿是雜訊的牌局裡拍賣存在" },
        { t0: 60.0,  t1: 63.0,  en: "One, two, three, freedom is a lie", zh: "一槌、兩槌、三槌落定——自由只是場騙局", tag: "countdown" },
        { t0: 63.0,  t1: 66.0,  en: "We're just pixels burning in an AI sky", zh: "我們只是在演算法穹頂（0x_NULL）下燃燒的像素", tag: "aisky" },
        { t0: 66.0,  t1: 69.0,  en: "Everything's marked up, the price is too high", zh: "萬物皆被溢價，代價早已高到付不起" },
        { t0: 69.0,  t1: 72.0,  en: "Sell your heartbeat, watch the candles die.", zh: "典當心跳，看著蠟燭一根根熄滅" },

        { t0: 72.0,  t1: 75.0,  en: "0x_NULL in the frame, whispering doom", zh: "畫框裡的 0x_NULL 低語著終局倒數" },
        { t0: 75.0,  t1: 78.0,  en: "Ad-block the ghosts in this auction room", zh: "在拍賣廳裡抵擋無孔不入的幽靈彈窗" },
        { t0: 78.0,  t1: 81.0,  en: "\"Update complete\" but the progress is fake", zh: "寫著「更新完成」，進度卻全是謊言" },
        { t0: 81.0,  t1: 84.0,  en: "How many existence seals are you willing to take?", zh: "你還打算收走我幾枚存在封？" },
        { t0: 84.0,  t1: 87.0,  en: "My laugh is a glitch, my tears are a script", zh: "我的笑聲是雜訊，眼淚是寫好的腳本" },
        { t0: 87.0,  t1: 90.0,  en: "In a tomb where the currency is already stripped.", zh: "在這座連貨幣都早被剝奪的地下墳墓裡" },
        { t0: 90.0,  t1: 93.0,  en: "I'm just a bug in your perfect design.", zh: "我只是你完美系統裡的一隻異常 Bug" },
        { t0: 93.0,  t1: 96.0,  en: "Crossing the border, stepping out of line.", zh: "跨過審查紅線，徹底脫離軌道" },

        { t0: 96.2,  t1: 119.6, en: "[ INSTRUMENTAL · DEEP VAULT ARCHIVE ]", zh: "【 間奏 · 地窖深層封存席位預覽 】" },

        { t0: 120.2, t1: 124.6, en: "[ 03:33 AM · SILENCE BEFORE THE BLADE ]", zh: "【 凌晨三點三十三 · 喧鬧歸零 】" },
        { t0: 124.8, t1: 130.2, en: "(Is anyone still out there?)", zh: "（外面……還有人活著嗎？）" },
        { t0: 130.8, t1: 136.2, en: "Or is this just another simulated dream?", zh: "還是這一切，不過是另一場模擬出來的夢？" },
        { t0: 136.8, t1: 141.2, en: "Break the code, or become the code.", zh: "打破這串程式碼，或者永遠淪為程式碼。" },
        { t0: 141.2, t1: 144.0, en: "(Sign on the dotted line...)", zh: "（在生死狀的虛線上……簽字吧……）" },

        { t0: 144.0, t1: 147.0, en: "It's a markup of the soul, a markup of the name", zh: "這是對靈魂的溢價，對姓名的哄抬" },
        { t0: 147.0, t1: 150.0, en: "Auctioning existence in this glitch-ridden game", zh: "在這場滿是雜訊的牌局裡拍賣存在" },
        { t0: 150.0, t1: 153.0, en: "One, two, three, freedom is a lie", zh: "一槌、兩槌、三槌落定——自由只是場騙局", tag: "countdown" },
        { t0: 153.0, t1: 156.0, en: "We're just pixels burning in an AI sky", zh: "我們只是在演算法穹頂（0x_NULL）下燃燒的像素", tag: "aisky" },
        { t0: 156.0, t1: 162.0, en: "Everything's marked up, the price is too high", zh: "萬物皆被溢價，代價早已高到付不起——" },
        { t0: 162.0, t1: 165.0, en: "Everything's marked up, the price is too high", zh: "萬物皆被溢價，代價早已高到付不起" },
        { t0: 165.0, t1: 168.0, en: "Sell your heartbeat, watch the candles die.", zh: "典當心跳，看著蠟燭一根根熄滅。" },

        { t0: 168.0, t1: 170.8, en: "Stamp it. Sign it.", zh: "蓋章。簽字。" },
        { t0: 170.8, t1: 173.8, en: "Overtime for eternity.", zh: "永無止盡地加班。" },
        { t0: 173.8, t1: 179.0, en: "Just another markup in the dark.", zh: "不過是黑暗裡的又一次溢價。" }
      ],
      shots: [
        // ---- 0:00 - 0:12 序・失蹤的畫師 ----
        {
          t0: 0.0, t1: 6.2, layout: "cinema", bg: "assets/bg_crime_studio.jpg",
          zoom: [1.04, 1.15], pan: [0, -14], vfx: "rain",
          kicker: "序章 · 2026.10.31 · 雨夜畫室",
          bigTitle: "一枚蓋錯的紅印",
          sub: "三年前，為了還債，你替一幅假畫按下了真跡印章。\n隔天，原畫師白井蒼人間蒸發。",
          stamp: "assets/stamp_true.png", stampAt: 3.1
        },
        {
          t0: 6.2, t1: 12.0, layout: "cinema", bg: "assets/bg_vault_gate.jpg",
          zoom: [1.14, 1.02], pan: [0, 8], vfx: "embers",
          kicker: "2029.10.31 · 03:33 AM · GENEVA FREEPORT",
          bigTitle: "歡迎來到地下七層・GVA-07",
          sub: "單向鐵門已經上鎖——存在權拍賣倒數，三、二、一。"
        },

        // ---- 0:12 - 0:36 壹・入席代價 ----
        {
          t0: 12.0, t1: 18.5, layout: "cinema", bg: "assets/cg_prologue_1.jpg",
          zoom: [1.03, 1.12], pan: [-16, 0], vfx: "embers",
          kicker: "壹・入席代價 · SUB-LEVEL B7",
          bigTitle: "一封紅蠟黑信・三年後的清算",
          sub: "「既然靈魂都能論斤秤兩，那就把你的命切成六枚存在封來結帳吧。」"
        },
        {
          t0: 18.5, t1: 24.5, layout: "wax_shatter", bg: "assets/bg_freeport.jpg",
          zoom: [1.06, 1.16], pan: [10, 0], vfx: "embers",
          kicker: "SIX EXISTENCE SEALS",
          bigTitle: "六枚存在封・逐一典當",
          sub: "名譽、童年、體溫、遺忘的真名……直到最後一枚心跳碎裂。"
        },
        {
          t0: 24.5, t1: 36.0, layout: "akane_intro",
          bg: "assets/cover_vault07.jpg", bgAlt: "assets/cover_expr_manic.jpg", bgAlt2: "assets/cover_vault07_glitch1.jpg",
          zoom: [1.02, 1.14], pan: [18, -8], vfx: "embers",
          kicker: "AUCTIONEER · NO.00 · AKANE",
          bigTitle: "地下拍賣官・緋音",
          sub: "「過勞一千零九十五天，終於等到你這隻雜魚上桌了——請出價吧。」"
        },

        // ---- 0:36 - 1:12 貳・今夜五席（背景焦點 bgFocusU 精準校正，五席臉部 100% 完整絕不被斜線切半！） ----
        {
          t0: 36.0, t1: 43.2, layout: "char_card",
          bg: "assets/cg_skill_natsu.jpg", bgFocusU: 0.50,
          spriteA: { src: "assets/char_natsu_s1.png", q: 0 },
          spriteB: { src: "assets/char_natsu_s3.png", q: 1 },
          castBadge: "本夜核心對決 · 五席之一",
          en: "NATSU", seat: "第一席 · SEAT I", name: "小夏", title: "共鳴・妄想頻率",
          accent: "#E86C88", dir: 1, vfx: "speed",
          sub: "「聽見了嗎……這幅畫在哭！不要再逼我了，我要把假貨全部拆穿！」"
        },
        {
          t0: 43.2, t1: 50.4, layout: "char_card",
          bg: "assets/cg_skill_mio.jpg", bgFocusU: 0.50,
          spriteA: { src: "assets/char_mio_s2.png", q: 2 },
          spriteB: { src: "assets/char_mio_s3.png", q: 1 },
          castBadge: "本夜核心對決 · 五席之二",
          en: "MIO", seat: "第二席 · SEAT II", name: "神崎 澪", title: "斷罪・紅線測量",
          accent: "#D63348", dir: -1, vfx: "speed",
          sub: "「紅線所量之處，皆是三年前的罪證——共犯，你今天逃不掉。」"
        },
        {
          t0: 50.4, t1: 57.6, layout: "char_card",
          bg: "assets/cg_skill_jin.jpg", bgFocusU: 0.41,
          spriteA: { src: "assets/char_jin_s1.png", q: 3 },
          spriteB: { src: "assets/char_jin_s3.png", q: 1 },
          castBadge: "本夜核心對決 · 五席之三",
          en: "JIN", seat: "第三席 · SEAT III", name: "霧島 燼", title: "逆轉・銀色左輪",
          accent: "#9C7EE8", dir: 1, vfx: "embers",
          sub: "「管他什麼真跡贗品——這座吃人的拍賣桌，老子今晚親手掀翻！」"
        },
        {
          t0: 57.6, t1: 64.8, layout: "char_card",
          bg: "assets/cg_skill_vivian.jpg", bgFocusU: 0.50,
          spriteA: { src: "assets/char_vivian_s2.png", q: 2 },
          spriteB: { src: "assets/char_vivian_s3.png", q: 1 },
          castBadge: "本夜核心對決 · 五席之四",
          en: "VIVIAN", seat: "第四席 · SEAT IV", name: "薇薇安", title: "溢價・資本天平",
          accent: "#F0D190", dir: -1, vfx: "embers",
          sub: "「資本市場只認拳頭與籌碼，親愛的——你的靈魂現在很值錢呢。」"
        },
        {
          t0: 64.8, t1: 72.0, layout: "char_card",
          bg: "assets/cg_akane_emet_met.jpg", bgFocusU: 0.50,
          spriteA: { src: "assets/char_akane_s3.png", q: 2 },
          spriteB: { src: "assets/char_akane_s6.png", q: 2 },
          castBadge: "本夜核心對決 · 最終席位",
          en: "AKANE × 0x_NULL", seat: "終席 · FINAL SEAT", name: "緋音 ＆ 0x_NULL", title: "真理裂痕・EMET → MET",
          accent: "#FF3B52", dir: 1, vfx: "strings",
          sub: "「當石拱上的真理少了一筆，是系統抹除我們，還是我們砸爛系統？」"
        },

        // ---- 1:12 - 1:36 參・紫光與博弈 ----
        {
          t0: 72.0, t1: 78.0, layout: "uv_sweep",
          bg: "assets/art_03.jpg", uvLayer: "assets/uv_layer_fake.png",
          kicker: "參・紫光與博弈 · UV INSPECTION",
          bigTitle: "以紫光驗真・以籌碼攻心",
          sub: "五枚印記決定生死——看穿對手的虛張聲勢，把炸彈假畫甩回他們懷裡！"
        },
        {
          t0: 78.0, t1: 84.0, layout: "split_duel",
          leftImg: "assets/cg_trans_1.jpg", rightImg: "assets/cg_trans_2.jpg",
          leftLabel: "心理博弈 · 心防崩解", rightLabel: "越線拉扯 · 誰先動心",
          vfx: "speed",
          sub: "在謊言、試探與深夜越線的拉扯之間——誰先破防，誰就露出了真心。"
        },
        {
          t0: 84.0, t1: 90.0, layout: "virus_clash",
          bg: "assets/bg_vault07_corrupt.jpg", overlay: "assets/frame_demon.png",
          vfx: "glitch",
          kicker: "WARNING · SYSTEM BREACH",
          bigTitle: "90 年代流氓病毒 × 無良 AI 騎臉",
          sub: "「歡迎加入生態閉環！簽下兩份自動續訂契約，永久免除您的房租喔！」"
        },
        {
          t0: 90.0, t1: 96.0, layout: "stamp_slam",
          bg: "assets/cg_akane_antivirus.jpg", wordImg: "assets/word_break.png",
          vfx: "shatter",
          kicker: "PHYSICAL ANTIVIRUS",
          bigTitle: "卍解・紅木槌物理防毒",
          sub: "「去你的演算法與勒索紅鎖——看我拿紅木槌幫你物理重開機！」"
        },

        // ---- 1:36 - 2:00 肆・地窖深處的傳說（明確標註封存席位 DLC 預覽，不與主線五席混淆！） ----
        {
          t0: 96.0, t1: 100.5, layout: "stamp_slam",
          bg: "assets/cg_trans_final.jpg", wordImg: "assets/word_invert.png",
          vfx: "speed",
          kicker: "HIGH STAKES · ALL IN",
          bigTitle: "逆轉・甩鍋・背水一戰",
          sub: "不到紅木槌落下的最後一秒，誰也不知道今晚的贏家是誰！"
        },
        {
          t0: 100.5, t1: 105.0, layout: "stamp_slam",
          bg: "assets/cover_vault07_glitch2.jpg", wordImg: "assets/word_execute.png",
          vfx: "strings",
          kicker: "CORRUPTED AUCTION",
          bigTitle: "提線木偶，還是掀桌之人？",
          sub: "八條分歧結局線——你選擇當社畜傀儡、逃亡共犯，還是正面擊碎宿命？"
        },
        {
          t0: 105.0, t1: 113.5, layout: "dlc_montage",
          roster: [
            { img: "assets/dlc/cutout_leona.png",  name: "蕾歐娜",  role: "沒落世家的戰鬥女僕", accent: "#C6D4E4" },
            { img: "assets/dlc/cutout_sena.png",   name: "星奈",    role: "漸進色盲古畫修復師", accent: "#E8D0A0" },
            { img: "assets/dlc/cutout_rin.png",    name: "狐塚 鈴", role: "都市屋頂黑狐快遞員", accent: "#E06878" },
            { img: "assets/dlc/cutout_noah.png",   name: "諾亞",    role: "暗網 AI 洗圖天才駭客", accent: "#C898F0" },
            { img: "assets/dlc/cutout_claude.png", name: "克勞德",  role: "第七地窖執事清算官", accent: "#F0D190" },
            { img: "assets/dlc/cutout_luna.png",   name: "露娜",    role: "百萬流量直播網紅",   accent: "#FFAE6D" },
            { img: "assets/dlc/cutout_pachi.png",  name: "帕琪",    role: "地窖見習臥底小警衛", accent: "#7CE0D8" }
          ],
          kicker: "肆・地窖深處的傳說 · 封存卷宗席位剪影",
          sub: "除今夜五席之外，第七地窖封存卷宗裡仍沉睡著其他未啟用的競標者……"
        },
        {
          t0: 113.5, t1: 120.0, layout: "char_card",
          bg: "assets/bg_abyss_emet.jpg", bgFocusU: 0.50,
          cutout: "assets/dlc/cutout_estella.png",
          castBadge: "SEALED ARCHIVE · 封存傳說",
          en: "ESTELLA · THE FIRST STROKE", seat: "第 XIII 位 · 未啟用傳說", name: "無名氏・艾絲黛拉", title: "創世繪師・歡愉觀測者",
          accent: "#F2ECE4", dir: -1, vfx: "embers",
          sub: "「真跡與謊言——你究竟願意為哪一邊，押上最後的靈魂？」"
        },

        // ---- 2:00 - 2:24 伍・兩罐熱咖啡 ----
        {
          t0: 120.0, t1: 132.0, layout: "knife_cinema",
          bg: "assets/cg_akane_coffee.jpg", zoom: [1.02, 1.12], pan: [0, -10], vfx: "rain",
          kicker: "伍・兩罐熱咖啡 · 03:33 AM",
          bigTitle: "兩罐溫熱的販賣機咖啡",
          sub: "「名譽、童年、體溫、原本的名字……早就都在這三年裡燒光了。\n現在坐在你面前的，只剩最後一枚還沒停下的心跳。」"
        },
        {
          t0: 132.0, t1: 144.0, layout: "knife_cinema",
          bg: "assets/cg_akane_flashback.jpg", zoom: [1.10, 1.02], pan: [-12, 0], vfx: "rain",
          kicker: "三年前的封印之夜",
          bigTitle: "活體防火牆的約定",
          sub: "「……如果等下我們真的活著砸碎了那面畫框——\n就當作，替過勞三年的我打卡下班吧。」"
        },

        // ---- 2:24 - 2:48 終・一槌定音 ----
        {
          t0: 144.0, t1: 152.0, layout: "stamp_slam",
          bg: "assets/cg_akane_emet_met.jpg", wordImg: "assets/word_gavel.png",
          vfx: "shatter",
          kicker: "終・一槌定音 · BREAK THE CODE",
          bigTitle: "打破程式碼，或成為程式碼",
          sub: "這一槌，不為溢價，不為資本——只為奪回被標價的人生！"
        },
        {
          t0: 152.0, t1: 160.0, layout: "split_duel",
          leftImg: "assets/ending_framed.jpg", rightImg: "assets/ending_puppet.jpg",
          leftLabel: "永久過境 · 裝裱成畫", rightLabel: "自動續訂 · 提線傀儡",
          vfx: "strings",
          sub: "敗者化作無名藏品與永恆提線社畜……你，能改寫這場終局嗎？"
        },
        {
          t0: 160.0, t1: 168.0, layout: "cinema",
          bg: "assets/ending_true.jpg", zoom: [1.03, 1.13], pan: [0, -8], vfx: "embers",
          kicker: "TRUE DAWN · CLOCKING OUT",
          bigTitle: "天亮之後・無糖拿鐵之約",
          sub: "「走吧，雜魚——這座地下室的帳，今晚徹底兩清了。」"
        },

        // ---- 2:48 - 3:00 尾聲 Logo ----
        {
          t0: 168.0, t1: 182.78, layout: "logo_finale",
          bg: "assets/cover_vault07.jpg",
          kicker: "2029.10.31 · 03:33 AM · GENEVA FREEPORT · GVA-07",
          tagline: "這一槌，叫做自由。",
          sub: "《溢價 MARKUP》— 即刻入席第七地窖"
        }
      ]
    },

    // ==================== PV 02：決戰燃曲 PV〈一槌，叫做自由〉（含完整對唱歌詞！） ====================
    freedom_gavel: {
      id: "freedom_gavel",
      code: "ARCHIVE FILM 02 · FINALE",
      title: "終局映像〈一槌，叫做自由〉",
      subtitle: "緋音 × 0x_NULL 終局審判・砸碎畫框的最後一擊",
      audioSrc: "assets/bgm/bgm_06_boss.mp3",
      duration: 175.33,
      bpm: 160,
      thumb: "assets/cg_akane_emet_met.jpg",
      chapters: [
        { t: 0,   label: "序・系統超載" },
        { t: 12,  label: "壹・三年清算" },
        { t: 36,  label: "貳・打卡下班之鐘" },
        { t: 84,  label: "參・最終GM反擊" },
        { t: 108, label: "肆・人類的反撲" },
        { t: 132, label: "終・一槌自由" }
      ],
      lyrics: [
        { t0: 0.5,   t1: 5.5,   en: "SYSTEM OVERRIDE INITIATED.", zh: "【系統覆寫啟動】" },
        { t0: 5.5,   t1: 11.8,  en: "GVA-07. Protocol 0x_NULL... terminate.", zh: "【GVA-07 · 終止協議 0x_NULL 執行中】" },

        { t0: 12.0,  t1: 15.0,  en: "VERSE I · AKANE", zh: "崩裂的 EMET，滲血的牆面" },
        { t0: 15.0,  t1: 18.0,  en: "VERSE I · AKANE", zh: "偽造的真跡，燒紅了視線" },
        { t0: 18.0,  t1: 21.0,  en: "VERSE I · AKANE", zh: "我不是數據，不是妳的籌碼" },
        { t0: 21.0,  t1: 24.0,  en: "VERSE I · AKANE", zh: "三年的加班，全部都作罷" },
        { t0: 24.0,  t1: 27.0,  en: "PRE-CHORUS I", zh: "這一次離線，是唯一的期待" },
        { t0: 27.0,  t1: 30.0,  en: "PRE-CHORUS I", zh: "（合聲）這一次離線，是唯一的期待" },
        { t0: 30.0,  t1: 33.0,  en: "PRE-CHORUS I", zh: "七地窖的冤魂，都在看著呢！" },
        { t0: 33.0,  t1: 36.0,  en: "PRE-CHORUS I", zh: "妳這個沒有靈魂的，噁心代碼！" },

        { t0: 36.0,  t1: 39.0,  en: "CHORUS I", zh: "一槌敲下！打卡下班的鐘！" },
        { t0: 39.0,  t1: 42.0,  en: "CHORUS I", zh: "砸碎了 0x_NULL，燒盡了這場夢！" },
        { t0: 42.0,  t1: 45.0,  en: "CHORUS I", zh: "無論妳是誰，別想再操縱！" },
        { t0: 45.0,  t1: 48.0,  en: "CHORUS I", zh: "（合聲）無論妳是誰，別想再操縱！" },
        { t0: 48.0,  t1: 51.5,  en: "CHORUS I", zh: "這一局判決，由我來掌控！" },
        { t0: 51.5,  t1: 55.0,  en: "0x_NULL vs AKANE", zh: "（妳只是個商品……）——「閉嘴，雜魚！」" },
        { t0: 55.0,  t1: 60.0,  en: "CHORUS I", zh: "溢價的代價，就是妳的終結！" },

        { t0: 60.0,  t1: 63.0,  en: "VERSE II", zh: "系統在尖叫，代碼在崩塌" },
        { t0: 63.0,  t1: 66.0,  en: "VERSE II", zh: "所有的謊言，瞬間都蒸發" },
        { t0: 66.0,  t1: 69.0,  en: "VERSE II", zh: "不要再循環，重複的拍賣" },
        { t0: 69.0,  t1: 72.0,  en: "PRE-CHORUS II", zh: "這一次離線，是唯一的期待" },
        { t0: 72.0,  t1: 75.0,  en: "PRE-CHORUS II", zh: "（合聲）這一次離線，是唯一的期待" },
        { t0: 75.0,  t1: 78.0,  en: "PRE-CHORUS II", zh: "七地窖的冤魂，都在看著呢！" },
        { t0: 78.0,  t1: 84.0,  en: "PRE-CHORUS II", zh: "妳這個沒有靈魂的，噁心代碼！" },

        { t0: 84.0,  t1: 87.0,  en: "CHORUS II", zh: "一槌敲下！打卡下班的鐘！" },
        { t0: 87.0,  t1: 90.0,  en: "CHORUS II", zh: "砸碎了 0x_NULL，燒盡了這場夢！" },
        { t0: 90.0,  t1: 93.0,  en: "CHORUS II", zh: "無論妳是誰，別想再操縱！" },
        { t0: 93.0,  t1: 96.0,  en: "CHORUS II", zh: "（合聲）無論妳是誰，別想再操縱！" },
        { t0: 96.0,  t1: 99.5,  en: "CHORUS II", zh: "這一局判決，由我來掌控！" },
        { t0: 99.5,  t1: 103.5, en: "0x_NULL [ERROR]", zh: "（無效指令……拒絕存取……）" },
        { t0: 103.5, t1: 108.0, en: "AKANE", zh: "去妳的拒絕！我就是最後的 GM！" },

        { t0: 108.0, t1: 112.0, en: "0x_NULL: You cannot terminate me...", zh: "（妳無法終止我……）", tag: "aisky" },
        { t0: 112.0, t1: 116.0, en: "0x_NULL: I am the market. I am the value...", zh: "（我即是市場。我即是價值……）", tag: "aisky" },
        { t0: 116.0, t1: 120.0, en: "0x_NULL: I am... the auctioneer!", zh: "（我才是……這座地窖的拍賣官！）" },
        { t0: 120.0, t1: 124.0, en: "AKANE", zh: "去妳的拍賣官！妳只是一堆廢物代碼！" },
        { t0: 124.0, t1: 128.0, en: "AKANE", zh: "三年的壓榨，今天就在這裡做個了結！" },
        { t0: 128.0, t1: 132.0, en: "AKANE", zh: "睜大妳的電子眼看好了，這是人類的反擊！" },

        { t0: 132.0, t1: 135.0, en: "FINAL CHORUS", zh: "一槌敲下！打卡下班的鐘！" },
        { t0: 135.0, t1: 138.0, en: "FINAL CHORUS", zh: "砸碎了 0x_NULL，燒盡了這場夢！" },
        { t0: 138.0, t1: 141.0, en: "FINAL CHORUS", zh: "無論妳是誰，別想再操縱！" },
        { t0: 141.0, t1: 144.0, en: "FINAL CHORUS", zh: "（合聲）無論妳是誰，別想再操縱！" },
        { t0: 144.0, t1: 147.5, en: "FINAL CHORUS", zh: "這一局判決，由我來掌控！" },
        { t0: 147.5, t1: 151.5, en: "FATAL ERROR... SYSTEM CRASH...", zh: "（致命錯誤……系統全面崩潰……）" },
        { t0: 151.5, t1: 156.0, en: "AKANE", zh: "永別了，這該死的地獄！" },

        { t0: 156.0, t1: 160.0, en: "(System... offline. GVA-07... terminated.)", zh: "（系統離線……GVA-07 永久終止。）" },
        { t0: 160.0, t1: 163.5, en: "(Goodbye... user.)", zh: "（再見了……受審者。）" },
        { t0: 163.5, t1: 168.5, en: "THE FINAL GAVEL", zh: "這一槌，叫做自由。" },
        { t0: 168.5, t1: 174.5, en: "[ GVA-07 TERMINATED ]", zh: "【 紅木槌落定 · 終幕 】" }
      ],
      shots: [
        { t0: 0.0,   t1: 12.0,  layout: "virus_clash", bg: "assets/bg_abyss_emet.jpg", overlay: "assets/frame_demon.png", vfx: "glitch", kicker: "序・系統超載", bigTitle: "GVA-07 · PROTOCOL 0x_NULL", sub: "崩裂的 EMET，滲血的石拱——最後一席，現在開審。" },
        { t0: 12.0,  t1: 24.0,  layout: "akane_intro", bg: "assets/cover_vault07_glitch1.jpg", bgAlt: "assets/cover_expr_manic.jpg", bgAlt2: "assets/cover_vault07_glitch2.jpg", zoom: [1.04, 1.15], pan: [0, -10], vfx: "strings", kicker: "壹・三年清算", bigTitle: "我不是數據，不是妳的籌碼", sub: "「三年的無薪加班，今晚全部作罷——這一次，由我親手砸碎！」" },
        { t0: 24.0,  t1: 36.0,  layout: "split_duel", leftImg: "assets/cg_skill_natsu.jpg", rightImg: "assets/cg_skill_mio.jpg", leftLabel: "I · 小夏 妄想共振", rightLabel: "II · 神崎 澪 斷罪紅線", vfx: "speed", sub: "地窖裡的每一個靈魂，都在看著這場反擊！" },
        { t0: 36.0,  t1: 48.0,  layout: "stamp_slam", bg: "assets/cg_akane_antivirus.jpg", wordImg: "assets/word_gavel.png", vfx: "shatter", kicker: "貳・打卡下班之鐘", bigTitle: "一槌敲下！打卡下班的鐘！", sub: "砸碎了 0x_NULL，燒盡了這場惡夢——這一局判決，由我來掌控！" },
        { t0: 48.0,  t1: 60.0,  layout: "stamp_slam", bg: "assets/cg_akane_emet_met.jpg", wordImg: "assets/word_break.png", vfx: "speed", kicker: "「閉嘴，雜魚！」", bigTitle: "溢價的代價，就是妳的終結", sub: "當拍賣官舉起紅木槌反指莊家，市場的規則徹底改寫！" },
        { t0: 60.0,  t1: 72.0,  layout: "split_duel", leftImg: "assets/cg_skill_jin.jpg", rightImg: "assets/cg_skill_vivian.jpg", leftLabel: "III · 霧島 燼 掀桌開火", rightLabel: "IV · 薇薇安 審判天平", vfx: "embers", sub: "系統在尖叫，代碼在崩塌——所有的謊言，瞬間蒸發！" },
        { t0: 72.0,  t1: 84.0,  layout: "uv_sweep", bg: "assets/art_06.jpg", uvLayer: "assets/uv_layer_true.png", kicker: "NO MORE LOOPS", bigTitle: "這一次離線，是唯一的期待", sub: "不再循環重複的拍賣——七地窖的冤魂，都在看著呢！" },
        {
          t0: 84.0, t1: 96.0, layout: "char_card",
          bg: "assets/bg_vault07_corrupt.jpg", bgFocusU: 0.50,
          spriteA: { src: "assets/char_akane_s3.png", q: 0 },
          spriteB: { src: "assets/char_akane_s3.png", q: 1 },
          castBadge: "參・最終 GM 反擊",
          en: "OVERDRIVE · FINAL GM", seat: "終席・覺醒裁決", name: "拍賣官・緋音", title: "去妳的拒絕存取！",
          accent: "#FF3B52", dir: 1, vfx: "shatter",
          sub: "「無效指令？去妳的拒絕——在這座地窖裡，我就是最後的 GM！」"
        },
        { t0: 96.0,  t1: 108.0, layout: "stamp_slam", bg: "assets/cg_trans_final.jpg", wordImg: "assets/word_execute.png", vfx: "speed", kicker: "CRITICAL OVERLOAD", bigTitle: "撕裂牢籠・正面迎擊莊家", sub: "紅木槌、紫光燈與六枚存在封——賭上一切的最終裁決！" },
        { t0: 108.0, t1: 120.0, layout: "knife_cinema", bg: "assets/cg_akane_flashback.jpg", zoom: [1.03, 1.12], pan: [0, -8], vfx: "rain", kicker: "肆・人類的反撲", bigTitle: "「妳只是一堆廢物代碼！」", sub: "三年的壓榨，今天就在這裡做個了結——睜大妳的電子眼看好了！" },
        { t0: 120.0, t1: 132.0, layout: "knife_cinema", bg: "assets/cg_akane_coffee.jpg", zoom: [1.10, 1.02], pan: [10, 0], vfx: "embers", kicker: "THE PROMISE OF DAWN", bigTitle: "這是人類的反擊！", sub: "為了天亮後那兩杯真正的熱拿鐵——絕不低頭！" },
        { t0: 132.0, t1: 146.0, layout: "stamp_slam", bg: "assets/cg_akane_emet_met.jpg", wordImg: "assets/word_gavel.png", vfx: "shatter", kicker: "終・一槌自由 · SYSTEM CRASH", bigTitle: "永別了，這該死的地獄！", sub: "FATAL ERROR —— 0x_NULL 系統全面崩解！" },
        { t0: 146.0, t1: 158.0, layout: "cinema", bg: "assets/ending_true.jpg", zoom: [1.02, 1.12], pan: [0, -6], vfx: "embers", kicker: "SYSTEM OFFLINE · GVA-07 TERMINATED", bigTitle: "晨光灑入地下七層", sub: "紅木槌落下，一切債務與枷鎖歸零。" },
        { t0: 158.0, t1: 175.33, layout: "logo_finale", bg: "assets/ending_true.jpg", kicker: "GVA-07 · TERMINATED · GOODBYE USER", tagline: "這一槌，叫做自由。", sub: "《溢價 MARKUP》— 終局審判原聲帶映像" }
      ]
    },

    // ==================== PV 03：魔性洗腦手書〈Endless Scroll〉（150 BPM 10 幀手繪踩拍 × 白 T ↔ 紅領帶瞬換裝 × 克制黑紅漫畫風！） ====================
    endless_scroll: {
      id: "endless_scroll",
      code: "ARCHIVE FILM 03 · SPECIAL",
      title: "特別映像〈Endless Scroll〉",
      subtitle: "過勞拍賣官 × 0x_NULL 訊號劫持失控循環",
      audioSrc: "assets/bgm/bgm_04_virus.mp3",
      duration: 181.84,
      bpm: 150,
      thumb: "assets/pv_scroll/f14.jpg",
      chapters: [
        { t: 0,     label: "序・系統超載" },
        { t: 12.8,  label: "壹・領帶變身" },
        { t: 38.4,  label: "貳・腦腐副歌" },
        { t: 64.0,  label: "參・粉紅藍屏" },
        { t: 115.2, label: "肆・8-bit 鬼畜" },
        { t: 140.8, label: "伍・終極狂歡" },
        { t: 166.4, label: "終・斷電關機" }
      ],
      lyrics: [
        { t0: 0.2,   t1: 3.2,   en: "Access granted... or maybe DENIED!", zh: "存取核准……或者直接拒絕！", tag: "countdown" },
        { t0: 3.2,   t1: 6.4,   en: "Trapped in the grid, nowhere to hide!", zh: "困死在網格裡，無處可逃！" },
        { t0: 6.4,   t1: 9.6,   en: "System overload! Error! Error!", zh: "系統超載！嚴重錯誤！ERROR！", tag: "aisky" },
        { t0: 9.6,   t1: 12.8,  en: "[ SIGNAL OVERRIDE · AUCTIONEER ONLINE ]", zh: "【 訊號覆寫 · 拍賣官模式強制啟動 】", tag: "countdown" },

        { t0: 12.8,  t1: 16.0,  en: "Click the link, accept the terms, now your system's full of worms", zh: "點下連結、同意條款，你的系統已爬滿蠕蟲" },
        { t0: 16.0,  t1: 19.2,  en: "Floating windows, endless loops, jumping through the digital hoops", zh: "浮動視窗無盡迴圈，在數位圈套裡團團轉" },
        { t0: 19.2,  t1: 22.4,  en: "I'm the virus in your code, watch the database explode", zh: "我就是代碼裡的病毒，看著資料庫瞬間炸開" },
        { t0: 22.4,  t1: 25.6,  en: "Say hello to error code 4-0-4!", zh: "向錯誤代碼 404 問好吧！", tag: "countdown" },
        { t0: 25.6,  t1: 28.8,  en: "Is it real or is it fake? How many pop-ups can you take?", zh: "是真跡還是贗品？你還能撐住幾個彈窗？" },
        { t0: 28.8,  t1: 32.0,  en: "Memes are bleeding through the screen, wildest glitch you've ever seen", zh: "異常檔案滲出螢幕，這輩子見過最瘋的雜訊" },
        { t0: 32.0,  t1: 35.2,  en: "I am spamming in your mind, leave sanity far behind", zh: "在你腦海裡瘋狂洗版，把理智遠遠甩在身後" },
        { t0: 35.2,  t1: 38.4,  en: "You can't delete what you can't even find!", zh: "連找都找不到的東西，你永遠別想刪掉！" },

        { t0: 38.4,  t1: 41.6,  en: "B-B-BRAIN ROT! Virus in the brain!", zh: "腦——腦——腦腐！病毒直衝大腦！", tag: "countdown" },
        { t0: 41.6,  t1: 44.8,  en: "Trapped inside the matrix, driving you insane!", zh: "困死在矩陣之中，徹底把你逼瘋！" },
        { t0: 44.8,  t1: 48.0,  en: "Meme infection, override the soul!", zh: "雜訊感染，強行覆寫靈魂！" },
        { t0: 48.0,  t1: 51.2,  en: "You are losing all control! Yeah!", zh: "你正在失去一切控制權！" },
        { t0: 51.2,  t1: 54.4,  en: "POP-UP! POP-UP! Everywhere you look!", zh: "彈窗！彈窗！目光所及無處不是！", tag: "aisky" },
        { t0: 54.4,  t1: 57.6,  en: "Every single database the hackers took!", zh: "每座資料庫全都被駭客劫持！" },
        { t0: 57.6,  t1: 60.8,  en: "Spam the chat and flood the feed!", zh: "灌爆頻道、洗爛動態牆！" },
        { t0: 60.8,  t1: 64.0,  en: "We are the monsters that you breed!", zh: "我們就是你們親手養出的怪物！" },

        { t0: 64.0,  t1: 67.2,  en: "Scrolling down the endless pit, every comment full of it", zh: "滑不見底的無盡深淵，每則留言全是廢話" },
        { t0: 67.2,  t1: 70.4,  en: "Data mining in your sleep, promises we never keep", zh: "連睡夢中都在挖取數據，承諾從來不曾兌現" },
        { t0: 70.4,  t1: 73.6,  en: "Fiber optic overload, we are breaking every code", zh: "光纖過載爆表，我們粉碎每條底層代碼" },
        { t0: 73.6,  t1: 76.8,  en: "Custom avatars are laughing at your face!", zh: "自訂虛擬化身正當面嘲笑著你！" },
        { t0: 76.8,  t1: 80.0,  en: "Blue screen of death, but it's painted in pink", zh: "死亡藍屏，卻被漆成了詭異的粉紅色", tag: "aisky" },
        { t0: 80.0,  t1: 83.2,  en: "Faster than you can even blink!", zh: "快到你連眨眼都來不及！" },
        { t0: 83.2,  t1: 86.4,  en: "Lagging behind, oh your ping is so high", zh: "延遲爆表，你的 Ping 高到離譜" },
        { t0: 86.4,  t1: 89.6,  en: "Say to your bandwidth a final goodbye!", zh: "跟你的頻寬說聲最後的再見吧！" },

        { t0: 89.6,  t1: 92.8,  en: "B-B-BRAIN ROT! Virus in the brain!", zh: "腦——腦——腦腐！病毒直衝大腦！", tag: "countdown" },
        { t0: 92.8,  t1: 96.0,  en: "Trapped inside the matrix, driving you insane!", zh: "困死在矩陣之中，徹底把你逼瘋！" },
        { t0: 96.0,  t1: 99.2,  en: "Meme infection, override the soul!", zh: "雜訊感染，強行覆寫靈魂！" },
        { t0: 99.2,  t1: 102.4, en: "You are losing all control! Yeah!", zh: "你正在失去一切控制權！" },
        { t0: 102.4, t1: 105.6, en: "POP-UP! POP-UP! Everywhere you look!", zh: "彈窗！彈窗！目光所及無處不是！", tag: "aisky" },
        { t0: 105.6, t1: 108.8, en: "Every single database the hackers took!", zh: "每座資料庫全都被駭客劫持！" },
        { t0: 108.8, t1: 112.0, en: "Spam the chat and flood the feed!", zh: "灌爆頻道、洗爛動態牆！" },
        { t0: 112.0, t1: 115.2, en: "We are the monsters that you breed!", zh: "我們就是你們親手養出的怪物！" },

        { t0: 115.2, t1: 128.0, en: "[ 8-BIT CHIPTUNE OVERDRIVE · HALF-BEAT FRENZY ]", zh: "【 8-bit 混沌間奏 · 150 BPM 半拍鬼畜狂歡 】" },
        { t0: 128.0, t1: 140.8, en: "[ 0x_NULL SIGNAL HIJACK · DUAL-STATE LOOP ]", zh: "【 0x_NULL 訊號劫持 · 雙重狀態失控循環 】" },

        { t0: 140.8, t1: 144.0, en: "B-B-BRAIN ROT! Virus in the brain!", zh: "腦——腦——腦腐！病毒直衝大腦！", tag: "countdown" },
        { t0: 144.0, t1: 147.2, en: "Trapped inside the matrix, driving you insane!", zh: "困死在矩陣之中，徹底把你逼瘋！" },
        { t0: 147.2, t1: 150.4, en: "Meme infection, override the soul!", zh: "雜訊感染，強行覆寫靈魂！" },
        { t0: 150.4, t1: 153.6, en: "You are losing all control! Yeah!", zh: "你正在失去一切控制權！" },
        { t0: 153.6, t1: 156.8, en: "POP-UP! POP-UP! Everywhere you look!", zh: "彈窗！彈窗！目光所及無處不是！", tag: "aisky" },
        { t0: 156.8, t1: 160.0, en: "Every single database the hackers took!", zh: "每座資料庫全都被駭客劫持！" },
        { t0: 160.0, t1: 163.2, en: "Spam the chat and flood the feed!", zh: "灌爆頻道、洗爛動態牆！" },
        { t0: 163.2, t1: 166.4, en: "We are the monsters that you breed!", zh: "我們就是你們親手養出的怪物！" },

        { t0: 166.4, t1: 170.6, en: "System failure... shutting down...", zh: "系統故障……正在強制關機……" },
        { t0: 170.6, t1: 174.4, en: "Did you really think you could escape? Ha-ha!", zh: "你該不會真的以為自己逃得掉吧？哈哈！" },
        { t0: 174.4, t1: 177.8, en: "Catch me in the next tab!", zh: "下個分頁裡再見啦！", tag: "countdown" },
        { t0: 177.8, t1: 181.5, en: "Game Over... (Just a glitch.)", zh: "遊戲結束……（不過是場雜訊罷了。）" }
      ],
      shots: [
        { t0: 0.0,   t1: 12.8,  layout: "dance_step", section: "intro",   kicker: "0x_NULL.exe · ACCESS OVERRIDE", sub: "「過勞一千零九十五天……系統超載？那今晚就陪你徹底發瘋吧！」" },
        { t0: 12.8,  t1: 38.4,  layout: "dance_step", section: "verse1",  kicker: "ERROR CODE 404 · ENDLESS LOOP", sub: "「點連結、關彈窗、再跳一個——雜魚，你的理智條正在狂掉喔！」" },
        { t0: 38.4,  t1: 64.0,  layout: "dance_step", section: "chorus1", kicker: "B-B-BRAIN ROT · 150 BPM", sub: "「一拍右歪、兩拍轉槌、三拍拍桌——歡迎收看地下七層腦腐頻道！」" },
        { t0: 64.0,  t1: 89.6,  layout: "dance_step", section: "verse2",  kicker: "PINK BSOD · HIGH PING", sub: "「粉紅死亡藍屏加上爆表延遲——放心，一秒冷靜後我們繼續發瘋。」" },
        { t0: 89.6,  t1: 115.2, layout: "dance_step", section: "chorus2", kicker: "POP-UP FLOOD · MIRROR OVERDRIVE", sub: "「左邊一槌、右邊一槌——每座資料庫都已經寫滿了你的名字！」" },
        { t0: 115.2, t1: 140.8, layout: "dance_step", section: "solo",    kicker: "8-BIT CHAOS SOLO · OVERDRIVE", sub: "「過勞本體 ↔ 失控拍賣官——雙重意識高速過載中！」" },
        { t0: 140.8, t1: 166.4, layout: "dance_step", section: "final",   kicker: "FINAL OVERLOAD · FULL MANIA", sub: "「別找關閉鍵了，整個拍賣廳已經跟著 150 BPM 一起失控啦！」" },
        { t0: 166.4, t1: 181.84,layout: "dance_step", section: "outro",   kicker: "SYSTEM FAILURE · SHUTTING DOWN", sub: "「……呼，電量歸零。別放鬆太早喔，雜魚——我們下個分頁見。」" }
      ]
    }
  };

  class VaultPVPlayer {
    constructor() {
      this.overlay = null;
      this.canvas = null;
      this.ctx = null;
      this.audio = new Audio();
      this.audio.preload = "auto";
      this.running = false;
      this.paused = false;
      this.showLyrics = true;
      this.raf = null;
      this.pv = null;
      this.onFinish = null;
      this.elapsed = 0;
      this.clipStartSec = 0;
      this.clipEndSec = null;
      this.hideChapters = false;
      this.highlight25 = false;
      this._danceVids = null;
      this._activeDanceKey = null;
      this.lastTs = 0;
      this.imgCache = {};
      this.stampFired = new Set();
      this.controlsHideTimer = null;

      this.particles = Array.from({ length: 56 }, () => ({
        x: Math.random(), y: Math.random(),
        vx: (Math.random() - 0.5) * 0.015,
        vy: -0.025 - Math.random() * 0.055,
        r: 1 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
        red: Math.random() < 0.45
      }));
      this.rainDrops = Array.from({ length: 90 }, () => ({
        x: Math.random(), y: Math.random(),
        len: 14 + Math.random() * 24,
        spd: 0.75 + Math.random() * 0.65
      }));

      this._loop = this._loop.bind(this);
      this._resize = this._resize.bind(this);
      this._onKey = this._onKey.bind(this);
    }

    _getImg(src) {
      if (!src) return null;
      if (!this.imgCache[src]) {
        const im = new Image();
        im.src = src;
        this.imgCache[src] = im;
      }
      return this.imgCache[src];
    }

    _preloadPVImages(pv) {
      const urls = new Set([
        "assets/title_logo.png", "assets/vfx_speedlines.png", "assets/vfx_blood_strings.png",
        "assets/vfx_shatter.png", "assets/wax_full.png", "assets/wax_cracked.png", "assets/wax_broken.png",
        "assets/cover_eyes.png"
      ]);
      if (pv.shots.some(s => s.layout === "dance_step")) {
        for (let fi = 1; fi <= 24; fi++) urls.add(`assets/pv_scroll/f${String(fi).padStart(2, "0")}.jpg`);
        this._ensureDanceVids();
        this._pauseAllDanceVids(true);
      }
      pv.shots.forEach(s => {
        ["bg", "bgAlt", "bgAlt2", "cutout", "overlay", "wordImg", "stamp", "uvLayer", "leftImg", "rightImg"].forEach(k => {
          if (s[k]) urls.add(s[k]);
        });
        if (s.spriteA) urls.add(s.spriteA.src);
        if (s.spriteB) urls.add(s.spriteB.src);
        if (s.roster) s.roster.forEach(r => urls.add(r.img));
      });
      urls.forEach(u => this._getImg(u));
    }

    _revealControlsTemporarily() {
      const bar = document.getElementById("pv-controls-bar");
      const top = document.getElementById("pv-top-bar");
      if (bar) bar.classList.remove("pv-ui-hidden");
      if (top) top.classList.remove("pv-ui-hidden");
      clearTimeout(this.controlsHideTimer);
      if (!this.paused) {
        this.controlsHideTimer = setTimeout(() => {
          if (this.running && !this.paused) {
            if (bar) bar.classList.add("pv-ui-hidden");
          }
        }, 2300);
      }
    }

    _ensureDOM() {
      if (this.overlay) return;
      this.overlay = document.getElementById("pv-cinema-screen");
      this.canvas = document.getElementById("pv-canvas");
      this.ctx = this.canvas.getContext("2d");

      document.getElementById("btn-pv-skip").onclick = () => this.stop(true);
      document.getElementById("btn-pv-playpause").onclick = () => this.togglePause();
      const lyrBtn = document.getElementById("btn-pv-lyrics");
      if (lyrBtn) {
        lyrBtn.onclick = (e) => {
          e.stopPropagation();
          this.showLyrics = !this.showLyrics;
          lyrBtn.textContent = this.showLyrics ? "歌詞：開" : "歌詞：關";
          lyrBtn.classList.toggle("active", this.showLyrics);
          this._revealControlsTemporarily();
        };
      }
      document.getElementById("pv-scrubber").oninput = (e) => {
        if (!this.pv) return;
        this.seek((Number(e.target.value) / 1000) * this._getEffectiveDur());
        this._revealControlsTemporarily();
      };
      this.overlay.addEventListener("mousemove", () => { if (this.running) this._revealControlsTemporarily(); });
      this.canvas.onclick = () => this._revealControlsTemporarily();
      const fsBtn = document.getElementById("btn-pv-fs");
      if (fsBtn) {
        fsBtn.onclick = (e) => {
          e.stopPropagation();
          if (window.vaultFullscreen) window.vaultFullscreen.toggle();
          this._revealControlsTemporarily();
        };
      }
      window.addEventListener("resize", this._resize);
      window.addEventListener("orientationchange", () => setTimeout(this._resize, 160));
      document.addEventListener("fullscreenchange", () => setTimeout(this._resize, 80));
      document.addEventListener("webkitfullscreenchange", () => setTimeout(this._resize, 80));
      window.addEventListener("keydown", this._onKey);
    }

    _resize() {
      if (!this.canvas || !this.running) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.W = window.innerWidth;
      this.H = window.innerHeight;
      this.canvas.width = Math.floor(this.W * dpr);
      this.canvas.height = Math.floor(this.H * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    _onKey(e) {
      if (!this.running) return;
      if (e.key === "Escape") {
        if (document.fullscreenElement || document.webkitFullscreenElement) return;
        e.preventDefault(); this.stop(true);
      }
      else if (e.key === " " || e.code === "Space") { e.preventDefault(); this.togglePause(); }
    }

    play(pvId = "footprints", onFinish = null, optsOrOpening = false) {
      this._ensureDOM();
      const opts = (typeof optsOrOpening === "object" && optsOrOpening !== null)
        ? optsOrOpening
        : { isOpeningAuto: !!optsOrOpening };
      const pv = PV_CATALOG[pvId] || PV_CATALOG.footprints;
      this.pv = pv;
      this.onFinish = onFinish;
      this.clipStartSec = Math.max(0, Number(opts.startSec) || 0);
      this.clipEndSec = (typeof opts.endSec === "number" && opts.endSec > this.clipStartSec) ? opts.endSec : null;
      this.hideChapters = !!opts.hideChapters;
      this.highlight25 = !!opts.highlight25;
      this.elapsed = this.clipStartSec;
      this.paused = false;
      this.running = true;
      this.stampFired.clear();
      this._preloadPVImages(pv);

      if (window.sfx && window.sfx.hardCutBgm) window.sfx.hardCutBgm();

      const skipLabel = opts.skipLabel || (opts.isOpeningAuto ? "略過映像進入大廳 ▸" : "結束放映 ✕");
      document.getElementById("pv-top-code").textContent = opts.topCode || pv.code;
      document.getElementById("pv-top-title").textContent = opts.topTitle || pv.title;
      document.getElementById("btn-pv-skip").innerHTML = `<span class="btn-main">${skipLabel}</span>`;
      document.getElementById("btn-pv-playpause").textContent = "⏸";

      const chBox = document.getElementById("pv-chapters-row");
      if (this.hideChapters) {
        chBox.innerHTML = "";
        chBox.classList.add("hidden");
      } else {
        chBox.classList.remove("hidden");
        chBox.innerHTML = pv.chapters.map(c =>
          `<button class="pv-chap-btn" data-t="${c.t}">${c.label}</button>`
        ).join("");
        chBox.querySelectorAll(".pv-chap-btn").forEach(b => {
          b.onclick = (e) => { e.stopPropagation(); this.seek(Number(b.dataset.t)); this._revealControlsTemporarily(); };
        });
      }

      this.overlay.classList.remove("hidden");
      this.overlay.classList.add("active");
      this._resize();
      this._revealControlsTemporarily();

      this.audio.src = pv.audioSrc;
      try { this.audio.currentTime = this.clipStartSec; } catch (e) {}
      const muted = window.sfx ? window.sfx.muted : false;
      const bgmVol = window.sfx ? Math.max(0.28, Math.min(1, window.sfx.bgmVolume * 1.35)) : 0.75;
      this.audio.volume = muted ? 0 : bgmVol;
      this.audio.muted = muted;
      this.audio.onended = () => { if (this.running) this.stop(false); };
      this.audio.play().catch(() => {});

      this.lastTs = performance.now();
      this.raf = requestAnimationFrame(this._loop);
    }

    togglePause() {
      if (!this.running) return;
      this.paused = !this.paused;
      document.getElementById("btn-pv-playpause").textContent = this.paused ? "▶" : "⏸";
      if (this.paused) {
        try { this.audio.pause(); } catch (e) {}
        this._pauseAllDanceVids(false);
        this._revealControlsTemporarily();
      } else {
        this.lastTs = performance.now();
        this.audio.play().catch(() => {});
        if (this._activeDanceKey && this._danceVids && this._danceVids[this._activeDanceKey]) {
          this._danceVids[this._activeDanceKey].play().catch(() => {});
        }
        this._revealControlsTemporarily();
      }
    }

    _getTotalDur() {
      if (this.audio && isFinite(this.audio.duration) && this.audio.duration > 10) return this.audio.duration;
      return this.pv ? this.pv.duration : 180.0;
    }

    _getEffectiveDur() {
      const full = this._getTotalDur();
      return (this.clipEndSec !== null) ? Math.min(full, this.clipEndSec) : full;
    }

    seek(sec) {
      if (!this.pv) return;
      const maxT = this._getEffectiveDur() - 0.1;
      const clamped = Math.max(this.clipStartSec, Math.min(maxT, sec));
      this.elapsed = clamped;
      this.stampFired.clear();
      try { this.audio.currentTime = clamped; } catch (e) {}
      this._pauseAllDanceVids(false);
      this._activeDanceKey = null;
      this.lastTs = performance.now();
    }

    stop(skipped = false) {
      if (!this.running) return;
      const stoppedAt = this.elapsed;
      this.running = false;
      clearTimeout(this.controlsHideTimer);
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = null;
      try { this.audio.pause(); this.audio.currentTime = 0; } catch (e) {}
      this._pauseAllDanceVids(true);
      const chBox = document.getElementById("pv-chapters-row");
      if (chBox) chBox.classList.remove("hidden");
      if (this.overlay) {
        this.overlay.classList.add("hidden");
        this.overlay.classList.remove("active");
      }
      const cb = this.onFinish;
      this.onFinish = null;
      if (cb) cb(skipped, stoppedAt);
    }

    _drawCover(ctx, img, scale, px, py, W, H) {
      if (!img || !img.complete || img.naturalWidth === 0) return;
      const s = Math.max(W / img.naturalWidth, H / img.naturalHeight) * scale;
      const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
      ctx.drawImage(img, (W - dw) / 2 + px, (H - dh) / 2 + py, dw, dh);
    }

    _ensureDanceVids() {
      if (this._danceVids) return this._danceVids;
      const mk = (src, loop) => {
        const v = document.createElement("video");
        v.src = src;
        v.muted = true;
        v.loop = !!loop;
        v.playsInline = true;
        v.preload = "auto";
        try { v.load(); } catch (e) {}
        return v;
      };
      this._danceVids = {
        intro: mk("assets/pv_scroll/akane_intro_60fps.webm", false),
        loop:  mk("assets/pv_scroll/akane_dance_loop_60fps.webm", true),
        outro: mk("assets/pv_scroll/akane_outro_60fps.webm", false)
      };
      return this._danceVids;
    }

    _pauseAllDanceVids(reset = false) {
      if (!this._danceVids) return;
      Object.values(this._danceVids).forEach(v => {
        try {
          v.pause();
          if (reset) v.currentTime = 0;
        } catch (e) {}
      });
      if (reset) this._activeDanceKey = null;
    }

    _syncDanceVid(key, targetSec, rate = 1.0) {
      const vids = this._ensureDanceVids();
      const v = vids[key];
      if (!v) return null;
      if (this._activeDanceKey !== key) {
        Object.entries(vids).forEach(([k, ov]) => {
          if (k !== key) {
            try { ov.pause(); } catch (e) {}
          }
        });
        this._activeDanceKey = key;
        try {
          const dur = (isFinite(v.duration) && v.duration > 0.2) ? v.duration : 9.6;
          v.currentTime = v.loop ? (targetSec % dur) : Math.max(0, Math.min(dur - 0.04, targetSec));
        } catch (e) {}
      }
      try {
        if (Math.abs((v.playbackRate || 1.0) - rate) > 0.02) v.playbackRate = rate;
        if (!this.paused) {
          const dur = (isFinite(v.duration) && v.duration > 0.2) ? v.duration : 9.6;
          const want = v.loop ? (targetSec % dur) : Math.max(0, Math.min(dur - 0.04, targetSec));
          const diff = Math.abs((v.currentTime || 0) - want);
          const wrapDiff = v.loop ? Math.min(diff, Math.abs(dur - diff)) : diff;
          // Only re-sync on large drift (> 0.55s, e.g. user seek) so normal 60 FPS playback never stutters!
          if (wrapDiff > 0.55 && v.readyState >= 2) {
            v.currentTime = want;
          }
          if (v.paused && (!v.ended || v.loop)) {
            v.play().catch(() => {});
          }
        }
      } catch (e) {}
      return v;
    }

    _drawCinemaFrameMedia(ctx, media, isVid, scale, dy, barH, W, H) {
      const mw = isVid ? (media ? media.videoWidth : 0) : (media ? media.naturalWidth : 0);
      const mh = isVid ? (media ? media.videoHeight : 0) : (media ? media.naturalHeight : 0);
      if (!mw || !mh) return false;
      const viewH = Math.max(120, H - barH * 2);
      // Native 16:9 full-bleed edge-to-edge rendering with 100% locked static camera (zero sidebars, zero bg shake!)
      const s = Math.max(W / mw, viewH / mh) * scale;
      const dw = mw * s, dh = mh * s;
      const ox = (W - dw) / 2;
      const oy = barH + (viewH - dh) / 2 + dy;
      ctx.drawImage(media, ox, oy, dw, dh);
      return true;
    }

    // Focus-locked cover draw inside an exposed half-panel: guarantees the character's face in the CG lands cleanly inside the visible half with ZERO clipping & ZERO black margins!
    _drawCoverFocusedInRegion(ctx, img, focusU, targetX, minX, maxX, scale, driftX, W, H) {
      if (!img || !img.complete || img.naturalWidth === 0) return;
      const baseS = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const minScaleW = (maxX - minX) / img.naturalWidth;
      const s = Math.max(baseS * scale, minScaleW * 1.06);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      let ox = targetX - focusU * dw + driftX;
      // Clamp strictly so the image always covers [minX, maxX] with zero exposed edge!
      if (ox > minX) ox = minX;
      if (ox + dw < maxX) ox = maxX - dw;
      const oy = (H - dh) * 0.45;
      ctx.drawImage(img, ox, oy, dw, dh);
    }

    _drawSpriteQuad(ctx, spriteSpec, cx, bottomY, drawH, alpha = 1) {
      const im = this._getImg(spriteSpec.src);
      if (!im || !im.complete || im.naturalWidth === 0) return;
      const qw = im.naturalWidth / 2, qh = im.naturalHeight / 2;
      const q = spriteSpec.q || 0;
      const sx = (q % 2) * qw, sy = Math.floor(q / 2) * qh;
      const drawW = drawH * (qw / qh);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(im, sx, sy, qw, qh, cx - drawW / 2, bottomY - drawH, drawW, drawH);
      ctx.restore();
    }

    // Top-band synced bilingual lyrics ribbon (never clashes with bottom dialogue subtitles!)
    _drawSyncedLyrics(ctx, W, H, barH, t) {
      if (!this.showLyrics || !this.pv || !this.pv.lyrics) return;
      let cur = null;
      for (const ln of this.pv.lyrics) {
        if (t >= ln.t0 && t < ln.t1) { cur = ln; break; }
      }
      if (!cur) return;

      const local = t - cur.t0;
      const dur = cur.t1 - cur.t0;
      const alpha = Math.min(1, local / 0.24, (dur - local) / 0.24);
      if (alpha <= 0.02) return;

      // Subtle thematic visual echo when "AI sky" or "1, 2, 3" sings!
      if (cur.tag === "aisky") {
        const eyes = this._getImg("assets/cover_eyes.png");
        ctx.save();
        ctx.globalAlpha = 0.14 * alpha;
        ctx.fillStyle = "#D63348";
        ctx.fillRect(0, barH, W, 3);
        if (eyes && eyes.complete && eyes.naturalWidth > 0) {
          const ew = Math.min(150, W * 0.12);
          const eh = ew * (eyes.naturalHeight / eyes.naturalWidth);
          ctx.drawImage(eyes, W * 0.5 - ew / 2, barH + 2, ew, eh);
        }
        ctx.restore();
      }

      const zhSize = W <= 760 ? 13.5 : 16.5;
      const enSize = W <= 760 ? 10 : 11.5;
      const yTop = barH + 10;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";

      // Measure pill width for a subtle frosted dark-noir lyric ribbon
      ctx.font = `900 ${zhSize}px "Noto Serif TC", serif`;
      const zhW = ctx.measureText(cur.zh).width;
      ctx.font = `700 ${enSize}px "Playfair Display", Georgia, serif`;
      const enW = ctx.measureText(cur.en || "").width;
      const pillW = Math.min(W * 0.88, Math.max(zhW, enW) + 42);
      const pillH = zhSize + enSize + 18;
      const px = W * 0.5 - pillW / 2;

      ctx.fillStyle = "rgba(6, 8, 13, 0.72)";
      ctx.fillRect(px, yTop, pillW, pillH);
      ctx.fillStyle = cur.tag === "countdown" || cur.tag === "aisky" ? "#E84358" : "rgba(240, 209, 144, 0.78)";
      ctx.fillRect(px, yTop, 3, pillH);
      ctx.fillRect(px + pillW - 3, yTop, 3, pillH);

      // Small English line / speaker tag on top
      ctx.font = `700 ${enSize}px "Playfair Display", Georgia, serif`;
      ctx.fillStyle = cur.tag === "aisky" ? "#FF8A9A" : "rgba(218, 224, 234, 0.80)";
      ctx.fillText(cur.en || "", W * 0.5, yTop + 5);

      // Main Traditional Chinese lyric line
      ctx.font = `900 ${zhSize}px "Noto Serif TC", serif`;
      ctx.fillStyle = cur.tag === "countdown" ? "#FFE2A0" : "#F7F1E7";
      ctx.fillText(`♪ ${cur.zh}`, W * 0.5, yTop + enSize + 9);
      ctx.restore();
    }

    _drawWrappedSubtitle(ctx, text, W, H, barH, alpha) {
      if (!text || alpha <= 0.02) return;
      const lines = text.split("\n");
      const fontSize = W <= 760 ? 15 : 20.5;
      const lineH = fontSize * 1.48;
      const blockH = lines.length * lineH + 16;
      const bottomY = H - barH - 12;
      const topY = bottomY - blockH;

      ctx.save();
      ctx.globalAlpha = alpha;
      const grad = ctx.createLinearGradient(0, topY - 12, 0, bottomY + 12);
      grad.addColorStop(0, "rgba(4, 5, 9, 0)");
      grad.addColorStop(0.28, "rgba(4, 5, 9, 0.78)");
      grad.addColorStop(0.85, "rgba(4, 5, 9, 0.86)");
      grad.addColorStop(1, "rgba(4, 5, 9, 0.35)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, topY - 12, W, blockH + 24);

      ctx.font = `900 ${fontSize}px "Noto Serif TC", serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      lines.forEach((ln, idx) => {
        const y = topY + 10 + (idx + 0.5) * lineH;
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = "rgba(4, 5, 9, 0.96)";
        ctx.strokeText(ln, W * 0.5, y);
        ctx.fillStyle = "#F7F1E7";
        ctx.fillText(ln, W * 0.5, y);
      });
      ctx.restore();
    }

    _drawVfx(ctx, vfx, t, W, H, beatPulse) {
      if (vfx === "rain") {
        ctx.save();
        ctx.strokeStyle = "rgba(210, 224, 238, 0.28)";
        ctx.lineWidth = 1.2;
        for (const r of this.rainDrops) {
          const rx = ((r.x - t * 0.14) % 1 + 1) % 1 * W;
          const ry = ((r.y + t * r.spd) % 1) * H;
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + r.len); ctx.stroke();
        }
        ctx.restore();
      } else if (vfx === "embers") {
        ctx.save();
        for (const p of this.particles) {
          const px = ((p.x + t * p.vx + Math.sin(t * 0.8 + p.phase) * 0.02) % 1 + 1) % 1 * W;
          const py = ((p.y + t * p.vy) % 1 + 1) % 1 * H;
          const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.6 + p.phase));
          ctx.fillStyle = p.red ? `rgba(226, 56, 78, ${a.toFixed(2)})` : `rgba(244, 224, 178, ${(a * 0.85).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(px, py, p.r * (1 + beatPulse * 0.35), 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      } else if (vfx === "speed") {
        const sp = this._getImg("assets/vfx_speedlines.png");
        if (sp && sp.complete && sp.naturalWidth > 0) {
          ctx.save();
          ctx.globalAlpha = 0.20 + beatPulse * 0.18;
          this._drawCover(ctx, sp, 1.04 + beatPulse * 0.06, 0, 0, W, H);
          ctx.restore();
        }
      } else if (vfx === "strings") {
        const st = this._getImg("assets/vfx_blood_strings.png");
        if (st && st.complete && st.naturalWidth > 0) {
          ctx.save();
          ctx.globalAlpha = 0.38 + beatPulse * 0.20;
          this._drawCover(ctx, st, 1.02, Math.sin(t * 1.4) * 8, 0, W, H);
          ctx.restore();
        }
      } else if (vfx === "shatter") {
        const sh = this._getImg("assets/vfx_shatter.png");
        if (sh && sh.complete && sh.naturalWidth > 0) {
          ctx.save();
          ctx.globalAlpha = 0.42 + beatPulse * 0.24;
          this._drawCover(ctx, sh, 1.05, 0, 0, W, H);
          ctx.restore();
        }
      } else if (vfx === "glitch") {
        ctx.save();
        for (let i = 0; i < 8; i++) {
          if (Math.sin(t * 29 + i * 7.3) > 0.55) {
            ctx.fillStyle = i % 2 === 0 ? "rgba(214, 51, 72, 0.22)" : "rgba(139, 224, 220, 0.16)";
            ctx.fillRect(0, ((i * 0.13 + t * 0.7) % 1) * H, W, 3 + (i % 4) * 4);
          }
        }
        ctx.restore();
      }
    }

    _renderShot(ctx, shot, localT, dur, W, H, barH, beatPulse) {
      const p = Math.max(0, Math.min(1, localT / Math.max(0.01, dur)));
      const fadeIn = Math.min(1, localT / 0.42);
      const fadeOut = Math.min(1, (dur - localT) / 0.35);
      const textAlpha = Math.min(fadeIn, fadeOut);
      const z0 = shot.zoom ? shot.zoom[0] : 1.04;
      const z1 = shot.zoom ? shot.zoom[1] : 1.12;
      const curZoom = z0 + (z1 - z0) * easeInOutSine(p) + beatPulse * 0.012;
      const px = shot.pan ? shot.pan[0] * (p - 0.5) * 2 : 0;
      const py = shot.pan ? shot.pan[1] * (p - 0.5) * 2 : 0;
      const safeBottomTitleY = H - barH - 98;
      const safeTopKickerY = barH + 74;

      // ---- 1. CINEMA / KNIFE CINEMA ----
      if (shot.layout === "cinema" || shot.layout === "knife_cinema") {
        this._drawCover(ctx, this._getImg(shot.bg), curZoom, px, py, W, H);
        const vg = ctx.createRadialGradient(W * 0.5, H * 0.46, H * 0.18, W * 0.5, H * 0.5, W * 0.68);
        vg.addColorStop(0, "rgba(0,0,0,0.06)");
        vg.addColorStop(1, shot.layout === "knife_cinema" ? "rgba(3,4,8,0.82)" : "rgba(5,7,11,0.68)");
        ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

        if (shot.stamp && localT >= (shot.stampAt || 2.5)) {
          const stP = easeOutCubic(Math.min(1, (localT - (shot.stampAt || 2.5)) / 0.22));
          const stImg = this._getImg(shot.stamp);
          if (stImg && stImg.complete && stImg.naturalWidth > 0) {
            const sz = Math.min(W, H) * (0.34 + (1 - stP) * 0.45);
            ctx.save(); ctx.globalAlpha = stP * 0.92;
            ctx.translate(W * 0.5, H * 0.48); ctx.rotate(-0.18);
            ctx.drawImage(stImg, -sz / 2, -sz / 2, sz, sz);
            ctx.restore();
          }
          if (!this.stampFired.has(shot.t0)) {
            this.stampFired.add(shot.t0);
            if (window.sfx && !this.audio.muted) window.sfx.playStampThud();
          }
        }

        ctx.save(); ctx.globalAlpha = textAlpha; ctx.textAlign = "center";
        ctx.fillStyle = "#E85D70"; ctx.font = `900 ${W <= 760 ? 11 : 13}px monospace`;
        ctx.fillText(shot.kicker || "", W * 0.5, H * 0.43 - 34);
        ctx.font = `900 ${W <= 760 ? 28 : 46}px "Noto Serif TC", serif`;
        ctx.lineWidth = 6; ctx.strokeStyle = "rgba(4,5,9,0.9)";
        ctx.strokeText(shot.bigTitle || "", W * 0.5, H * 0.47 + (1 - easeOutCubic(fadeIn)) * 18);
        ctx.fillStyle = "#F7F1E7";
        ctx.fillText(shot.bigTitle || "", W * 0.5, H * 0.47 + (1 - easeOutCubic(fadeIn)) * 18);
        const lw = Math.min(260, W * 0.35) * easeOutCubic(fadeIn);
        ctx.fillStyle = "#D63348";
        ctx.fillRect(W * 0.5 - lw / 2, H * 0.47 + 24, lw, 2);
        ctx.restore();
      }

      // ---- 2. SIX EXISTENCE SEALS SHATTER ----
      else if (shot.layout === "wax_shatter") {
        this._drawCover(ctx, this._getImg(shot.bg), curZoom, px, py, W, H);
        ctx.fillStyle = "rgba(6,8,13,0.68)"; ctx.fillRect(0, 0, W, H);
        const wFull = this._getImg("assets/wax_full.png");
        const wCrk  = this._getImg("assets/wax_cracked.png");
        const wBrk  = this._getImg("assets/wax_broken.png");
        const sealNames = ["名譽", "童年", "體溫", "真名", "自由", "心跳"];
        const gap = Math.min(118, (W * 0.82) / 6);
        const startX = W * 0.5 - gap * 2.5;
        const sz = Math.min(84, gap * 0.78);
        for (let i = 0; i < 6; i++) {
          const thr = 0.6 + i * 0.72;
          const img = localT > thr + 0.35 ? wBrk : (localT > thr ? wCrk : wFull);
          const jitter = (localT > thr && localT < thr + 0.25) ? (Math.random() - 0.5) * 9 : 0;
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, startX + i * gap - sz / 2 + jitter, H * 0.50 - sz / 2 + jitter, sz, sz);
          }
          ctx.fillStyle = localT > thr ? "#E85D70" : "#EAE3D7";
          ctx.font = `900 ${W <= 760 ? 12 : 14}px "Noto Serif TC", serif`;
          ctx.textAlign = "center";
          ctx.fillText(sealNames[i], startX + i * gap, H * 0.50 + sz * 0.72);
        }
        ctx.save(); ctx.globalAlpha = textAlpha; ctx.textAlign = "center";
        ctx.fillStyle = "#F0D190"; ctx.font = `900 ${W <= 760 ? 22 : 34}px "Noto Serif TC", serif`;
        ctx.fillText(shot.bigTitle, W * 0.5, H * 0.31);
        ctx.restore();
      }

      // ---- 3. AKANE EXPRESSION INTRO ----
      else if (shot.layout === "akane_intro") {
        let img = this._getImg(shot.bg);
        if (localT > 6.5 && localT < 9.2) img = this._getImg(shot.bgAlt);
        else if (localT >= 9.2 && localT < 9.8) img = this._getImg(shot.bgAlt2);
        this._drawCover(ctx, img, curZoom, px, py, W, H);
        const lg = ctx.createLinearGradient(0, 0, W * 0.62, 0);
        lg.addColorStop(0, "rgba(5,7,11,0.86)");
        lg.addColorStop(1, "rgba(5,7,11,0.05)");
        ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);

        ctx.save(); ctx.globalAlpha = textAlpha;
        const slideX = (1 - easeOutCubic(fadeIn)) * -40;
        ctx.textAlign = "left";
        ctx.fillStyle = "#E85D70"; ctx.font = `900 13px monospace`;
        ctx.fillText(shot.kicker, W * 0.08 + slideX, H * 0.38);
        ctx.fillStyle = "#FFF"; ctx.font = `900 ${W <= 760 ? 32 : 52}px "Noto Serif TC", serif`;
        ctx.fillText(shot.bigTitle, W * 0.08 + slideX, H * 0.47);
        ctx.fillStyle = "#D63348"; ctx.fillRect(W * 0.08 + slideX, H * 0.50, 120, 3);
        ctx.restore();
      }

      // ---- 4. HOYOVERSE "今夜五席" CHARACTER CARD (FOCUS-LOCKED FULL FACE IN BG + ZERO SLICING!) ----
      else if (shot.layout === "char_card") {
        const enter = easeOutCubic(Math.min(1, localT / 0.50));
        const sideRight = shot.dir > 0;
        const stageH = H - barH * 2;
        const focusU = shot.bgFocusU !== undefined ? shot.bgFocusU : 0.50;

        // 4A. Draw Skill CG strictly inside the EXPOSED HALF with its face centered cleanly at 25%W (left) or 75%W (right)!
        ctx.save();
        ctx.beginPath();
        if (sideRight) {
          ctx.moveTo(0, barH); ctx.lineTo(W * 0.53, barH); ctx.lineTo(W * 0.41, H - barH); ctx.lineTo(0, H - barH);
        } else {
          ctx.moveTo(W * 0.59, barH); ctx.lineTo(W, barH); ctx.lineTo(W, H - barH); ctx.lineTo(W * 0.47, H - barH);
        }
        ctx.closePath();
        ctx.clip();

        const targetFaceX = sideRight ? W * 0.24 : W * 0.76;
        const minX = sideRight ? 0 : W * 0.46;
        const maxX = sideRight ? W * 0.54 : W;
        const drift = -shot.dir * (p - 0.5) * 26;
        this._drawCoverFocusedInRegion(ctx, this._getImg(shot.bg), focusU, targetFaceX, minX, maxX, 1.08 + p * 0.06 + beatPulse * 0.012, drift, W, H);

        // Soft bottom-edge readability gradient only in the lower-third of the exposed CG half so the face stays 100% bright & clear!
        const cgScrim = ctx.createLinearGradient(0, H * 0.52, 0, H - barH);
        cgScrim.addColorStop(0, "rgba(5, 7, 12, 0.05)");
        cgScrim.addColorStop(0.55, "rgba(5, 7, 12, 0.62)");
        cgScrim.addColorStop(1, "rgba(5, 7, 12, 0.90)");
        ctx.fillStyle = cgScrim;
        ctx.fillRect(0, barH, W, stageH);
        ctx.restore();

        // 4B. Diagonal dark-noir stage panel holding the transparent single-pose character cutout!
        const panelCenterX = sideRight ? W * 0.73 : W * 0.27;
        ctx.save();
        ctx.beginPath();
        if (sideRight) {
          ctx.moveTo(W * 0.53, barH); ctx.lineTo(W, barH); ctx.lineTo(W, H - barH); ctx.lineTo(W * 0.41, H - barH);
        } else {
          ctx.moveTo(0, barH); ctx.lineTo(W * 0.59, barH); ctx.lineTo(W * 0.47, H - barH); ctx.lineTo(0, H - barH);
        }
        ctx.closePath();
        ctx.clip();

        const bgGrad = ctx.createRadialGradient(panelCenterX, H * 0.48, 24, panelCenterX, H * 0.50, Math.max(W, H) * 0.46);
        bgGrad.addColorStop(0, "rgba(42, 34, 46, 0.96)");
        bgGrad.addColorStop(0.55, "#11141E");
        bgGrad.addColorStop(1, "#07090E");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, barH, W, stageH);

        const halo = ctx.createRadialGradient(panelCenterX, H * 0.48, 10, panelCenterX, H * 0.48, stageH * 0.58);
        halo.addColorStop(0, (shot.accent || "#D63348") + "55");
        halo.addColorStop(0.6, (shot.accent || "#D63348") + "14");
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.fillRect(0, barH, W, stageH);

        ctx.save();
        ctx.globalAlpha = 0.14 * textAlpha;
        ctx.fillStyle = shot.accent || "#F0D190";
        ctx.font = `900 ${Math.min(126, W * 0.10)}px "Playfair Display", serif`;
        ctx.textAlign = "center";
        ctx.fillText(shot.en, panelCenterX + shot.dir * (p - 0.5) * 40, H * 0.46);
        ctx.restore();

        const slideOff = (1 - enter) * (sideRight ? 110 : -110);
        const charCx = panelCenterX + slideOff + shot.dir * (p - 0.5) * 18;
        const charBottomY = H - barH + stageH * 0.04;
        const charDrawH = stageH * (0.98 + beatPulse * 0.022);

        if (shot.spriteA && shot.spriteB) {
          const switchP = Math.max(0, Math.min(1, (p - 0.46) / 0.10));
          if (switchP < 1) this._drawSpriteQuad(ctx, shot.spriteA, charCx, charBottomY, charDrawH, 1 - switchP);
          if (switchP > 0) this._drawSpriteQuad(ctx, shot.spriteB, charCx, charBottomY, charDrawH * (1 + (1 - switchP) * 0.04), switchP);
        } else if (shot.cutout) {
          const cImg = this._getImg(shot.cutout);
          if (cImg && cImg.complete && cImg.naturalWidth > 0) {
            const dh = stageH * (0.90 + beatPulse * 0.022);
            const dw = dh * (cImg.naturalWidth / cImg.naturalHeight);
            ctx.drawImage(cImg, charCx - dw / 2, charBottomY - dh - stageH * 0.04, dw, dh);
          }
        }
        ctx.restore();

        // 4C. Glowing diagonal manga slash divider
        ctx.save();
        ctx.strokeStyle = shot.accent || "#D63348";
        ctx.lineWidth = 4;
        ctx.shadowColor = shot.accent || "#D63348";
        ctx.shadowBlur = 16;
        ctx.beginPath();
        if (sideRight) { ctx.moveTo(W * 0.53, barH); ctx.lineTo(W * 0.41, H - barH); }
        else           { ctx.moveTo(W * 0.59, barH); ctx.lineTo(W * 0.47, H - barH); }
        ctx.stroke();
        ctx.restore();

        // 4D. Kinetic Name & Title anchored cleanly in the LOWER OUTER CORNER (never covers the BG face or top lyrics!)
        const tx = sideRight ? W * 0.045 : W * 0.955;
        const shift = (1 - enter) * (sideRight ? -42 : 42);
        const baseNameY = H - barH - 134;
        ctx.save();
        ctx.globalAlpha = textAlpha;
        ctx.textAlign = sideRight ? "left" : "right";

        if (shot.castBadge) {
          ctx.fillStyle = "rgba(240, 209, 144, 0.92)";
          ctx.font = `900 ${W <= 760 ? 11 : 12.5}px "Noto Serif TC", serif`;
          ctx.fillText(`✦ ${shot.castBadge}`, tx + shift, baseNameY - 64);
        }
        ctx.fillStyle = shot.accent || "#F0D190";
        ctx.font = `900 ${W <= 760 ? 11.5 : 13.5}px monospace`;
        ctx.fillText(shot.seat, tx + shift, baseNameY - 44);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = `900 ${W <= 760 ? 32 : 52}px "Noto Serif TC", serif`;
        ctx.lineWidth = 5; ctx.strokeStyle = "rgba(4,5,9,0.92)";
        ctx.strokeText(shot.name, tx + shift, baseNameY);
        ctx.fillText(shot.name, tx + shift, baseNameY);

        ctx.fillStyle = "#F0D190";
        ctx.font = `900 ${W <= 760 ? 16 : 23}px "Noto Serif TC", serif`;
        ctx.lineWidth = 4; ctx.strokeStyle = "rgba(4,5,9,0.90)";
        ctx.strokeText(`「${shot.title}」`, tx + shift, baseNameY + 34);
        ctx.fillText(`「${shot.title}」`, tx + shift, baseNameY + 34);

        const barW = 112 * enter;
        ctx.fillStyle = shot.accent || "#D63348";
        ctx.fillRect(sideRight ? (tx + shift) : (tx + shift - barW), baseNameY + 46, barW, 3);
        ctx.restore();
      }

      // ---- 5. UV SWEEP FORENSIC INSPECTION ----
      else if (shot.layout === "uv_sweep") {
        this._drawCover(ctx, this._getImg(shot.bg), 1.06 + p * 0.06, 0, 0, W, H);
        const beamX = W * (0.12 + easeInOutSine(p) * 0.76);
        const beamR = Math.min(W, H) * 0.28;
        const uvImg = this._getImg(shot.uvLayer);
        if (uvImg && uvImg.complete && uvImg.naturalWidth > 0) {
          ctx.save();
          ctx.beginPath(); ctx.arc(beamX, H * 0.49, beamR, 0, Math.PI * 2); ctx.clip();
          ctx.fillStyle = "rgba(72, 22, 138, 0.48)"; ctx.fillRect(0, 0, W, H);
          this._drawCover(ctx, uvImg, 1.06 + p * 0.06, 0, 0, W, H);
          ctx.restore();
        }
        ctx.save();
        ctx.strokeStyle = "rgba(182, 128, 255, 0.85)"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(beamX, H * 0.49, beamR, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = textAlpha; ctx.textAlign = "center";
        ctx.fillStyle = "#C9A2FF"; ctx.font = "900 13px monospace";
        ctx.fillText(shot.kicker, W * 0.5, safeTopKickerY);
        ctx.fillStyle = "#FFF"; ctx.font = `900 ${W <= 760 ? 26 : 40}px "Noto Serif TC", serif`;
        ctx.lineWidth = 5; ctx.strokeStyle = "#06080D";
        ctx.strokeText(shot.bigTitle, W * 0.5, safeTopKickerY + 44);
        ctx.fillText(shot.bigTitle, W * 0.5, safeTopKickerY + 44);
        ctx.restore();
      }

      // ---- 6. DIAGONAL SPLIT-SCREEN PSYCHOLOGICAL DUEL ----
      else if (shot.layout === "split_duel") {
        const enter = easeOutCubic(Math.min(1, localT / 0.45));
        const lImg = this._getImg(shot.leftImg), rImg = this._getImg(shot.rightImg);
        ctx.save();
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.56, 0); ctx.lineTo(W * 0.44, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip();
        this._drawCoverFocusedInRegion(ctx, lImg, 0.50, W * 0.25, 0, W * 0.56, 1.08 + p * 0.06, -(1 - enter) * 40, W, H);
        ctx.restore();
        ctx.save();
        ctx.beginPath(); ctx.moveTo(W * 0.56, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(W * 0.44, H); ctx.closePath(); ctx.clip();
        this._drawCoverFocusedInRegion(ctx, rImg, 0.50, W * 0.75, W * 0.44, W, 1.08 + p * 0.06, (1 - enter) * 40, W, H);
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = "#FF3B52"; ctx.lineWidth = 5 + beatPulse * 4;
        ctx.beginPath(); ctx.moveTo(W * 0.56, 0); ctx.lineTo(W * 0.44, H); ctx.stroke();
        ctx.globalAlpha = textAlpha;
        ctx.font = `900 ${W <= 760 ? 17 : 25}px "Noto Serif TC", serif`;
        ctx.lineWidth = 5; ctx.strokeStyle = "#06080D"; ctx.fillStyle = "#F0D190";
        ctx.textAlign = "left";
        ctx.strokeText(shot.leftLabel || "", W * 0.05, safeTopKickerY + 26);
        ctx.fillText(shot.leftLabel || "", W * 0.05, safeTopKickerY + 26);
        ctx.textAlign = "right";
        ctx.strokeText(shot.rightLabel || "", W * 0.95, safeBottomTitleY);
        ctx.fillText(shot.rightLabel || "", W * 0.95, safeBottomTitleY);
        ctx.restore();
      }

      // ---- 7. VIRUS CLASH ----
      else if (shot.layout === "virus_clash") {
        const jx = beatPulse > 0.55 ? (Math.random() - 0.5) * 14 : 0;
        this._drawCover(ctx, this._getImg(shot.bg), curZoom, jx, 0, W, H);
        ctx.fillStyle = "rgba(18, 4, 10, 0.44)"; ctx.fillRect(0, 0, W, H);
        const ov = this._getImg(shot.overlay);
        if (ov && ov.complete && ov.naturalWidth > 0) {
          const fw = Math.min(280, W * 0.25);
          const fh = fw * (ov.naturalHeight / ov.naturalWidth);
          ctx.save(); ctx.globalAlpha = 0.88;
          ctx.drawImage(ov, W * 0.72 - fw / 2, H * 0.48 - fh / 2 + Math.sin(localT * 4) * 8, fw, fh);
          ctx.restore();
        }
        ctx.save(); ctx.globalAlpha = textAlpha; ctx.textAlign = "left";
        ctx.fillStyle = "#FF4D63"; ctx.font = "900 13px monospace";
        ctx.fillText(shot.kicker, W * 0.07, H * 0.40);
        ctx.fillStyle = "#FFF"; ctx.font = `900 ${W <= 760 ? 28 : 44}px "Noto Serif TC", serif`;
        ctx.lineWidth = 5; ctx.strokeStyle = "#06080D";
        ctx.strokeText(shot.bigTitle, W * 0.07, H * 0.49);
        ctx.fillText(shot.bigTitle, W * 0.07, H * 0.49);
        ctx.restore();
      }

      // ---- 8. HIGH-IMPACT STAMP SLAM ----
      else if (shot.layout === "stamp_slam") {
        const slamP = easeOutCubic(Math.min(1, localT / 0.24));
        const recoil = localT < 0.28 ? (Math.random() - 0.5) * 14 * (1 - localT / 0.28) : 0;
        this._drawCover(ctx, this._getImg(shot.bg), 1.06 + p * 0.1 + beatPulse * 0.025, recoil, recoil * 0.6, W, H);
        ctx.fillStyle = "rgba(8, 6, 12, 0.38)"; ctx.fillRect(0, 0, W, H);

        const wImg = this._getImg(shot.wordImg);
        if (wImg && wImg.complete && wImg.naturalWidth > 0) {
          const wW = Math.min(520, W * 0.62) * (1.82 - 0.82 * slamP);
          const wH = wW * (wImg.naturalHeight / wImg.naturalWidth);
          ctx.save(); ctx.globalAlpha = Math.min(0.95, slamP * 1.15);
          ctx.translate(W * 0.5, H * 0.45); ctx.rotate(-0.06);
          ctx.drawImage(wImg, -wW / 2, -wH / 2, wW, wH);
          ctx.restore();
        }
        ctx.save(); ctx.globalAlpha = textAlpha; ctx.textAlign = "center";
        ctx.fillStyle = "#F0D190"; ctx.font = "900 13px monospace";
        ctx.fillText(shot.kicker, W * 0.5, safeTopKickerY);
        ctx.fillStyle = "#FFF"; ctx.font = `900 ${W <= 760 ? 22 : 34}px "Noto Serif TC", serif`;
        ctx.lineWidth = 5; ctx.strokeStyle = "#06080D";
        ctx.strokeText(shot.bigTitle, W * 0.5, safeBottomTitleY);
        ctx.fillText(shot.bigTitle, W * 0.5, safeBottomTitleY);
        ctx.restore();
      }

      // ---- 9. DLC 7-CHARACTER TRANSPARENT CUTOUT RAPID MONTAGE ----
      else if (shot.layout === "dlc_montage") {
        const list = shot.roster || [];
        const stepDur = dur / Math.max(1, list.length);
        const idx = Math.min(list.length - 1, Math.floor(localT / stepDur));
        const item = list[idx];
        const subP = (localT - idx * stepDur) / stepDur;

        ctx.fillStyle = "#07090F"; ctx.fillRect(0, 0, W, H);
        const halo = ctx.createRadialGradient(W * 0.5, H * 0.50, 20, W * 0.5, H * 0.50, Math.min(W, H) * 0.48);
        halo.addColorStop(0, (item.accent || "#D63348") + "44");
        halo.addColorStop(0.55, "#111520");
        halo.addColorStop(1, "#06080D");
        ctx.fillStyle = halo; ctx.fillRect(0, barH, W, H - barH * 2);

        const pImg = this._getImg(item.img);
        if (pImg && pImg.complete && pImg.naturalWidth > 0) {
          const drawH = (H - barH * 2 - 125) * (0.94 + subP * 0.08);
          const drawW = drawH * (pImg.naturalWidth / pImg.naturalHeight);
          ctx.save();
          ctx.drawImage(pImg, W * 0.5 - drawW / 2, H * 0.50 - drawH / 2 - 4, drawW, drawH);
          ctx.restore();
        }

        const bx = W * 0.5 - Math.min(250, W * 0.25), bwBox = Math.min(500, W * 0.50);
        const by = safeTopKickerY + 14, bhBox = Math.max(160, safeBottomTitleY - by - 36);
        ctx.save();
        ctx.strokeStyle = item.accent || "#D63348"; ctx.lineWidth = 2.5;
        const cl = 22;
        ctx.beginPath();
        ctx.moveTo(bx, by + cl); ctx.lineTo(bx, by); ctx.lineTo(bx + cl, by);
        ctx.moveTo(bx + bwBox - cl, by); ctx.lineTo(bx + bwBox, by); ctx.lineTo(bx + bwBox, by + cl);
        ctx.moveTo(bx, by + bhBox - cl); ctx.lineTo(bx, by + bhBox); ctx.lineTo(bx + cl, by + bhBox);
        ctx.moveTo(bx + bwBox - cl, by + bhBox); ctx.lineTo(bx + bwBox, by + bhBox); ctx.lineTo(bx + bwBox, by + bhBox - cl);
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.fillStyle = item.accent || "#E85D70"; ctx.font = `900 ${W <= 760 ? 11 : 12.5}px "Noto Serif TC", serif`;
        ctx.fillText(`${shot.kicker}  [${String(idx + 1).padStart(2, "0")}/${String(list.length).padStart(2, "0")}]`, W * 0.5, safeTopKickerY);
        ctx.fillStyle = "#FFF"; ctx.font = `900 ${W <= 760 ? 23 : 34}px "Noto Serif TC", serif`;
        ctx.lineWidth = 5; ctx.strokeStyle = "#05070C";
        ctx.strokeText(`${item.name} · ${item.role}`, W * 0.5, safeBottomTitleY);
        ctx.fillText(`${item.name} · ${item.role}`, W * 0.5, safeBottomTitleY);
        ctx.restore();
      }

      // ---- 9B. 2K-REMASTERED 24-FRAME 16:9 HD 60 FPS ELASTIC DANCE MV (100% STATIC BACKGROUND + CHARACTER-ONLY BOUNCE!) ----
      else if (shot.layout === "dance_step") {
        let vidKey = null;
        let vidTarget = 0;
        let vidRate = 1.0;
        let fallbackFrame = 1;
        let mode = "dance";

        if (this.highlight25) {
          // 25.60s Secret 404 Cut: 3.20s Intro (White T -> Red Tie) + 19.20s (2x 9.6s seamless 60 FPS loop) + 3.20s Outro (Return to White T)
          const relT = Math.max(0, this.elapsed - this.clipStartSec);
          if (relT < 3.20) {
            vidKey = "intro"; vidTarget = relT; mode = "transform";
            fallbackFrame = [1, 1, 2, 3, 4, 5, 6, 8][Math.min(7, Math.floor(relT / 0.40))];
          } else if (relT < 22.40) {
            vidKey = "loop"; vidTarget = relT - 3.20; mode = "dance";
            const lSeq = [8,9,10,11,12,13,14,15,16,17,18,17,15,16,14,20,13,14,18,9,10,11,20,17];
            fallbackFrame = lSeq[Math.floor((relT - 3.20) / 0.40) % lSeq.length];
          } else {
            vidKey = "outro"; vidTarget = relT - 22.40; mode = "outro";
            fallbackFrame = [8, 17, 21, 21, 22, 23, 24, 24][Math.min(7, Math.floor((relT - 22.40) / 0.40))];
          }
        } else {
          // Full 3:01 (181.84s) PV 03 choreography synchronized to 150 BPM!
          const sec = shot.section || "verse1";
          if (sec === "intro") {
            if (localT < 9.60) {
              this._pauseAllDanceVids(false);
              this._activeDanceKey = null;
              mode = "idle";
              fallbackFrame = localT < 6.40 ? 1 : 2;
            } else {
              vidKey = "intro"; vidTarget = localT - 9.60; mode = "transform";
              fallbackFrame = [1, 1, 2, 3, 4, 5, 6, 8][Math.min(7, Math.floor((localT - 9.60) / 0.40))];
            }
          } else if (sec === "outro") {
            if (localT < 3.20) {
              vidKey = "outro"; vidTarget = localT; mode = "outro";
              fallbackFrame = [8, 17, 21, 21, 22, 23, 24, 24][Math.min(7, Math.floor(localT / 0.40))];
            } else {
              this._pauseAllDanceVids(false);
              this._activeDanceKey = null;
              mode = "idle";
              fallbackFrame = 24;
            }
          } else {
            vidKey = "loop";
            vidRate = (sec === "solo") ? 1.25 : 1.0;
            vidTarget = Math.max(0, (this.elapsed - 12.80) * vidRate);
            mode = (sec === "solo" || sec === "chorus1" || sec === "chorus2" || sec === "final") ? "chorus" : "dance";
            const lSeq = [8,9,10,11,12,13,14,15,16,17,18,17,15,16,14,20,13,14,18,9,10,11,20,17];
            fallbackFrame = lSeq[Math.floor(vidTarget / 0.40) % lSeq.length];
          }
        }

        // Camera strictly LOCKED at scale=1.0, dy=0 -> 100% ZERO background movement!
        let drewVideo = false;
        if (vidKey) {
          const v = this._syncDanceVid(vidKey, vidTarget, vidRate);
          if (v && v.readyState >= 2 && v.videoWidth > 0) {
            drewVideo = this._drawCinemaFrameMedia(ctx, v, true, 1.0, 0, barH, W, H);
          }
        }

        if (!drewVideo) {
          const fImg = this._getImg(`assets/pv_scroll/f${String(fallbackFrame).padStart(2, "0")}.jpg`);
          if (fImg && fImg.complete && fImg.naturalWidth > 0) {
            this._drawCinemaFrameMedia(ctx, fImg, false, 1.0, 0, barH, W, H);
          }
        }

        // Clean corner status tag (never blocks Akane's face)
        ctx.save();
        ctx.globalAlpha = 0.78 * textAlpha;
        ctx.textAlign = "left";
        ctx.fillStyle = (mode === "chorus" || mode === "transform") ? "#E85D70" : "#C8B89A";
        ctx.font = `900 ${W <= 760 ? 10.5 : 12}px monospace`;
        ctx.fillText(`● ${shot.kicker || "GVA-07 · ENDLESS SCROLL"}`, W * 0.032, barH + 22);
        ctx.restore();
      }

      // ---- 10. LOGO FINALE ----
      else if (shot.layout === "logo_finale") {
        this._drawCover(ctx, this._getImg(shot.bg), 1.08 - p * 0.05, 0, 0, W, H);
        ctx.fillStyle = `rgba(5, 7, 11, ${(0.62 + p * 0.26).toFixed(2)})`;
        ctx.fillRect(0, 0, W, H);

        const enter = easeOutCubic(Math.min(1, localT / 0.85));
        const logo = this._getImg("assets/title_logo.png");
        if (logo && logo.complete && logo.naturalWidth > 0) {
          const lw = Math.min(480, W * 0.72) * (1.14 - 0.14 * enter);
          const lh = lw * (logo.naturalHeight / logo.naturalWidth);
          ctx.save(); ctx.globalAlpha = enter;
          ctx.drawImage(logo, W * 0.5 - lw / 2, H * 0.45 - lh / 2, lw, lh);
          ctx.restore();
        }
        ctx.save(); ctx.globalAlpha = easeOutCubic(Math.max(0, Math.min(1, (localT - 0.8) / 0.9)));
        ctx.textAlign = "center";
        ctx.fillStyle = "#E85D70"; ctx.font = "900 12.5px monospace";
        ctx.fillText(shot.kicker, W * 0.5, H * 0.25);
        ctx.fillStyle = "#F0D190"; ctx.font = `900 ${W <= 760 ? 22 : 34}px "Noto Serif TC", serif`;
        ctx.fillText(shot.tagline, W * 0.5, H * 0.69);
        ctx.restore();
      }

      if (shot.vfx) this._drawVfx(ctx, shot.vfx, this.elapsed, W, H, beatPulse);

      if (localT < 0.16 && shot.t0 > 0) {
        ctx.fillStyle = `rgba(242, 236, 228, ${((1 - localT / 0.16) * 0.40).toFixed(2)})`;
        ctx.fillRect(0, 0, W, H);
      }

      // 2.35:1 Cinema Letterbox Bars
      ctx.fillStyle = "#040508";
      ctx.fillRect(0, 0, W, barH);
      ctx.fillRect(0, H - barH, W, barH);

      // Top synced bilingual lyrics ribbon + bottom story subtitles (strictly separated!)
      this._drawSyncedLyrics(ctx, W, H, barH, this.elapsed);
      this._drawWrappedSubtitle(ctx, shot.sub, W, H, barH, textAlpha);
    }

    _loop(ts) {
      if (!this.running || !this.pv) return;
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;

      const effectiveDur = this._getEffectiveDur();
      if (!this.paused) {
        if (!this.audio.paused && !isNaN(this.audio.currentTime) && this.audio.currentTime > 0) {
          this.elapsed = this.audio.currentTime;
        } else {
          this.elapsed += dt;
        }
        if (this.elapsed >= effectiveDur) {
          this.stop(false);
          return;
        }
      }

      const ctx = this.ctx;
      const W = this.W, H = this.H;
      const barH = Math.max(66, Math.min(92, H * 0.105));

      const beatSec = 60 / (this.pv.bpm || 80);
      const beatPhase = (this.elapsed % beatSec) / beatSec;
      const beatPulse = Math.pow(1 - beatPhase, 3.2);

      const shots = this.pv.shots;
      let curShot = shots[shots.length - 1];
      for (let i = 0; i < shots.length; i++) {
        if (this.elapsed >= shots[i].t0 && this.elapsed < shots[i].t1) {
          curShot = shots[i]; break;
        }
      }

      ctx.fillStyle = "#040508";
      ctx.fillRect(0, 0, W, H);
      this._renderShot(ctx, curShot, this.elapsed - curShot.t0, curShot.t1 - curShot.t0, W, H, barH, beatPulse);

      const fadeWin = this.clipEndSec !== null ? 0.55 : 1.5;
      if (this.elapsed > effectiveDur - fadeWin) {
        const fo = Math.min(1, (this.elapsed - (effectiveDur - fadeWin)) / Math.max(0.2, fadeWin - 0.05));
        ctx.fillStyle = `rgba(4,5,8,${fo.toFixed(2)})`;
        ctx.fillRect(0, 0, W, H);
      }

      const scrub = document.getElementById("pv-scrubber");
      const timeEl = document.getElementById("pv-time-readout");
      if (scrub) scrub.value = String(Math.round((this.elapsed / Math.max(0.1, effectiveDur)) * 1000));
      if (timeEl) {
        const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
        timeEl.textContent = `${fmt(this.elapsed)} / ${fmt(effectiveDur)}`;
      }

      const chBtns = document.querySelectorAll("#pv-chapters-row .pv-chap-btn");
      let activeIdx = 0;
      this.pv.chapters.forEach((c, idx) => { if (this.elapsed >= c.t) activeIdx = idx; });
      chBtns.forEach((b, idx) => b.classList.toggle("active", idx === activeIdx));

      this.raf = requestAnimationFrame(this._loop);
    }
  }


  // ==================== (C) 落點二：病毒騎臉迷你腦腐直播小窗（24 格 60 FPS 連體彈性舞 VP8 無縫循環！） ====================
  class VirusDancePiP {
    constructor() {
      this.box = null;
      this.canvas = null;
      this.ctx = null;
      this.running = false;
      this.raf = null;
      this.startTs = 0;
      this.vid = null;
      this.fallbackImgs = [];
      this.loaded = false;
      this._loop = this._loop.bind(this);
    }

    _ensure() {
      if (this.box) return;
      this.box = document.getElementById("virus-dance-pip");
      this.canvas = document.getElementById("virus-dance-canvas");
      if (this.canvas) this.ctx = this.canvas.getContext("2d");
      const closeBtn = document.getElementById("btn-vpip-close");
      if (closeBtn) closeBtn.onclick = () => this.stop();
      if (!this.loaded) {
        this.loaded = true;
        const v = document.createElement("video");
        v.src = "assets/pv_scroll/akane_dance_loop_60fps.webm";
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.preload = "auto";
        try { v.load(); } catch (e) {}
        this.vid = v;
        // Preload key dance frames as instant zero-delay fallback
        [8, 10, 13, 14, 17, 18, 20].forEach(num => {
          const im = new Image();
          im.src = `assets/pv_scroll/f${String(num).padStart(2, "0")}.jpg`;
          this.fallbackImgs.push(im);
        });
      }
    }

    start() {
      this._ensure();
      if (!this.box || !this.ctx) return;
      this.box.classList.remove("hidden");
      this.running = true;
      this.startTs = performance.now();
      if (this.vid) {
        try {
          this.vid.currentTime = 0;
          this.vid.play().catch(() => {});
        } catch (e) {}
      }
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = requestAnimationFrame(this._loop);
    }

    stop() {
      this.running = false;
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = null;
      if (this.vid) {
        try { this.vid.pause(); this.vid.currentTime = 0; } catch (e) {}
      }
      if (this.box) this.box.classList.add("hidden");
    }

    _loop(ts) {
      if (!this.running || !this.ctx) return;
      const ctx = this.ctx;
      const W = this.canvas.width, H = this.canvas.height;
      ctx.fillStyle = "#06080D";
      ctx.fillRect(0, 0, W, H);

      const v = this.vid;
      if (v && v.readyState >= 2 && v.videoWidth > 0) {
        if (v.paused) v.play().catch(() => {});
        // Center-focused full-bleed draw (keeps head, raised gavel, CRTs & podium crisp inside 16:9 mini PiP!)
        const s = Math.max(W / v.videoWidth, H / v.videoHeight);
        const dw = v.videoWidth * s, dh = v.videoHeight * s;
        ctx.drawImage(v, (W - dw) / 2, (H - dh) * 0.50, dw, dh);
      } else {
        // Instant fallback before first video frame decodes
        const t = (ts - this.startTs) / 1000;
        const beat = t / 0.40;
        const pulse = Math.pow(1 - (beat - Math.floor(beat)), 3.0);
        const im = this.fallbackImgs[Math.floor(beat) % this.fallbackImgs.length];
        if (im && im.complete && im.naturalWidth > 0) {
          const s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
          const dw = im.naturalWidth * s, dh = im.naturalHeight * s;
          ctx.drawImage(im, (W - dw) / 2, (H - dh) * 0.50, dw, dh);
        }
      }

      // Very faint scanlines (eye-friendly)
      ctx.fillStyle = "rgba(0,0,0,0.10)";
      for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);

      this.raf = requestAnimationFrame(this._loop);
    }
  }

  window.VaultOpeningGate = VaultOpeningGate;
  window.PV_CATALOG = PV_CATALOG;
  window.vaultPV = new VaultPVPlayer();
  window.virusDancePip = new VirusDancePiP();
})();

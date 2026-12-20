// ============================================================
// uv_inspect.js — v11.6 五印制雙模式鑑識台（點擊一鍵燒灼 ＋ 拖曳紫光 ＋ 免費斜光）
// ============================================================

class UVInspectTable {
  constructor(canvas, onRevealOne, onClueSpot) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onRevealOne = onRevealOne;
    this.onClueSpot = onClueSpot;
    this.W = 760; this.H = 570;
    this.canvas.width = this.W; this.canvas.height = this.H;

    this.artImg = null;
    this.uvTrueLayer = new Image(); this.uvTrueLayer.src = "assets/uv_layer_true.png";
    this.uvFakeLayer = new Image(); this.uvFakeLayer.src = "assets/uv_layer_fake.png";
    this.stampTrue = new Image(); this.stampTrue.src = "assets/stamp_true.png";
    this.stampFake = new Image(); this.stampFake.src = "assets/stamp_fake.png";

    this.mode = "uv"; // "oblique" (free scan) | "uv" (burns 1 charge)
    this.chargesLeft = 1;
    this.cluePoint = { x: 380, y: 285, found: false, text: "" };
    this.seals = [];
    this.pointer = { x: 380, y: 285, active: false };
    this.autoBurnIdx = -1;
    this.open = false;
    this.jammed = false;
    this.lastTs = performance.now();

    this._bind();
    this._loop(performance.now());
  }

  setMode(m) {
    this.mode = m === "oblique" ? "oblique" : "uv";
    if (this.mode !== "uv") this.autoBurnIdx = -1;
  }
  addCharge(n = 1) { this.chargesLeft += n; }

  _bind() {
    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: (cx - rect.left) * (this.W / rect.width), y: (cy - rect.top) * (this.H / rect.height) };
    };
    const down = (e) => {
      if (!this.open) return;
      if (e.cancelable) e.preventDefault();
      const p = getPos(e);
      this.pointer.x = p.x; this.pointer.y = p.y; this.pointer.active = true;
      window.sfx.startUvHum();

      // Click-to-Burn: tapping any unrevealed seal ring smoothly completes burn automatically
      if (this.mode === "uv" && this.chargesLeft > 0) {
        let hit = null, bestD = 56;
        this.seals.forEach(s => {
          if (s.revealed) return;
          const d = Math.hypot(p.x - s.x, p.y - s.y);
          if (d < bestD) { bestD = d; hit = s; }
        });
        if (hit) this.autoBurnIdx = hit.idx;
      }
    };
    const move = (e) => {
      if (!this.open) return;
      const p = getPos(e); this.pointer.x = p.x; this.pointer.y = p.y;
    };
    const up = () => {
      this.pointer.active = false;
      if (this.autoBurnIdx === -1) window.sfx.stopUvHum();
    };

    this.canvas.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  prepare(artId, sealBools, oppPeekIdx, opts = {}) {
    this.chargesLeft = opts.charges || 1;
    this.jammed = !!opts.jammed;
    this.pointer.active = false;
    this.autoBurnIdx = -1;
    window.sfx.stopUvHum();

    const zones = [
      { x: 165, y: 165 },
      { x: 585, y: 165 },
      { x: 380, y: 285 },
      { x: 185, y: 410 },
      { x: 575, y: 410 }
    ];
    this.seals = sealBools.map((isTrue, i) => ({
      idx: i,
      x: zones[i].x + (Math.random() - 0.5) * 32,
      y: zones[i].y + (Math.random() - 0.5) * 28,
      isTrue, isOppPeek: i === oppPeekIdx, revealed: false, dwell: 0
    }));

    this.cluePoint = {
      x: 380 + (Math.random() - 0.5) * 220,
      y: 120 + Math.random() * 320,
      found: false,
      text: opts.clueHint || "表層顏料下有異常刮痕。"
    };

    const img = new Image();
    img.onload = () => { this.artImg = img; };
    img.src = `assets/${artId}.jpg`;
  }

  markRevealedExternally(idx) {
    if (this.seals[idx]) this.seals[idx].revealed = true;
  }

  setOpen(flag) {
    this.open = flag;
    if (!flag) { this.pointer.active = false; this.autoBurnIdx = -1; window.sfx.stopUvHum(); }
  }

  _loop(ts) {
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;

    if (this.open) {
      const ctx = this.ctx;
      const pulse = 0.5 + 0.5 * Math.sin(ts * 0.0055);
      ctx.clearRect(0, 0, this.W, this.H);
      if (this.artImg) ctx.drawImage(this.artImg, 0, 0, this.W, this.H);
      else { ctx.fillStyle = "#14171D"; ctx.fillRect(0, 0, this.W, this.H); }

      ctx.fillStyle = "rgba(8, 10, 14, 0.44)";
      ctx.fillRect(0, 0, this.W, this.H);

      this.seals.forEach((s, idx) => {
        ctx.save();
        if (s.revealed) {
          const st = s.isTrue ? this.stampTrue : this.stampFake;
          if (st.complete && st.naturalWidth > 0) ctx.drawImage(st, s.x - 32, s.y - 36, 64, 72);
        } else {
          const canBurn = (this.mode === "uv" && this.chargesLeft > 0);
          if (canBurn) {
            ctx.fillStyle = s.isOppPeek
              ? `rgba(214, 51, 72, ${(0.12 + 0.12 * pulse).toFixed(3)})`
              : `rgba(169, 123, 255, ${(0.12 + 0.14 * pulse).toFixed(3)})`;
            ctx.beginPath(); ctx.arc(s.x, s.y, 40, 0, Math.PI * 2); ctx.fill();
          }
          ctx.strokeStyle = s.isOppPeek
            ? `rgba(240, 96, 114, ${canBurn ? (0.65 + 0.35 * pulse).toFixed(2) : 0.55})`
            : (canBurn ? `rgba(216, 186, 255, ${(0.55 + 0.4 * pulse).toFixed(2)})` : "rgba(242, 236, 228, 0.32)");
          ctx.setLineDash([6, 4]); ctx.lineWidth = canBurn ? 2.4 : 1.6;
          ctx.beginPath(); ctx.arc(s.x, s.y, 40, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          if (canBurn) {
            ctx.fillStyle = "rgba(255, 245, 220, 0.92)";
            ctx.font = '700 11.5px "Noto Serif TC", serif';
            ctx.textAlign = "center";
            ctx.fillText("點此驗真", s.x, s.y + 4);
          }
        }
        ctx.fillStyle = "rgba(10, 12, 16, 0.88)";
        ctx.fillRect(s.x - 46, s.y + 42, 92, 20);
        ctx.fillStyle = s.revealed ? (s.isTrue ? "#8BE0DC" : "#FF8C9B") : (s.isOppPeek ? "#F09CA7" : "#EFE9DF");
        ctx.font = '700 11px "Noto Serif TC", serif';
        ctx.textAlign = "center";
        const lbl = s.revealed ? (s.isTrue ? `印${idx+1}·真跡` : `印${idx+1}·贗品`) : (s.isOppPeek ? `印${idx+1}·對手看過` : `印記 ${idx+1}`);
        ctx.fillText(lbl, s.x, s.y + 56);
        ctx.restore();
      });

      const autoSeal = (this.autoBurnIdx >= 0 && this.seals[this.autoBurnIdx] && !this.seals[this.autoBurnIdx].revealed && this.chargesLeft > 0)
        ? this.seals[this.autoBurnIdx] : null;
      if (!autoSeal && this.autoBurnIdx !== -1) {
        this.autoBurnIdx = -1;
        if (!this.pointer.active) window.sfx.stopUvHum();
      }

      if (this.pointer.active || autoSeal) {
        const px = autoSeal ? autoSeal.x : this.pointer.x;
        const py = autoSeal ? autoSeal.y : this.pointer.y;
        const R = this.mode === "oblique" ? 96 : 108;
        ctx.save();
        ctx.beginPath(); ctx.arc(px, py, R, 0, Math.PI * 2); ctx.clip();

        if (this.artImg) ctx.drawImage(this.artImg, 0, 0, this.W, this.H);

        if (this.mode === "oblique") {
          ctx.fillStyle = "rgba(245, 224, 175, 0.22)";
          ctx.fillRect(px - R, py - R, R * 2, R * 2);
          const dc = Math.hypot(px - this.cluePoint.x, py - this.cluePoint.y);
          if (dc < R + 20) {
            ctx.strokeStyle = "#F5D487"; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(this.cluePoint.x, this.cluePoint.y, 26, 0, Math.PI * 2); ctx.stroke();
            if (!this.cluePoint.found && dc < 44) {
              this.cluePoint.found = true;
              window.sfx.playPaperRustle();
              if (this.onClueSpot) this.onClueSpot(this.cluePoint.text);
            }
          }
        } else {
          ctx.fillStyle = "rgba(18, 8, 42, 0.76)";
          ctx.fillRect(px - R, py - R, R * 2, R * 2);

          let nearest = autoSeal || this.seals[0], minD = Infinity;
          if (!autoSeal) {
            this.seals.forEach(s => { const d = Math.hypot(px - s.x, py - s.y); if (d < minD) { minD = d; nearest = s; } });
          }
          const layer = nearest.isTrue ? this.uvTrueLayer : this.uvFakeLayer;
          if (layer.complete && layer.naturalWidth > 0) {
            ctx.save(); ctx.globalAlpha = 0.90;
            ctx.filter = nearest.isTrue ? "brightness(1.32) contrast(1.18)" : "contrast(1.35) saturate(1.28)";
            ctx.drawImage(layer, 0, 0, this.W, this.H);
            ctx.restore();
          }

          if (this.jammed) {
            for (let k = 0; k < 24; k++) {
              ctx.fillStyle = k % 2 === 0 ? "rgba(214,51,72,0.45)" : "rgba(242,236,228,0.24)";
              ctx.fillRect(px - R + Math.random() * R * 2, py - R + Math.random() * R * 2, 16 + Math.random() * 24, 4 + Math.random() * 7);
            }
          }

          if (this.chargesLeft > 0) {
            this.seals.forEach(s => {
              const dist = Math.hypot(px - s.x, py - s.y);
              if (!s.revealed && (dist < 52 || s === autoSeal)) {
                s.dwell += dt * (this.jammed ? 0.68 : 1.15);
                ctx.beginPath();
                ctx.arc(s.x, s.y, 42, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, s.dwell / 0.30));
                ctx.strokeStyle = s.isTrue ? "#8BE0DC" : "#FF5A6E"; ctx.lineWidth = 3.8; ctx.stroke();

                if (s.dwell >= 0.30) {
                  s.revealed = true;
                  this.chargesLeft = Math.max(0, this.chargesLeft - 1);
                  this.pointer.active = false;
                  this.autoBurnIdx = -1;
                  window.sfx.stopUvHum();
                  window.sfx.playSealReveal(s.isTrue);
                  this.onRevealOne(s.idx, s.isTrue, this.chargesLeft);
                }
              }
            });
          }
        }
        ctx.restore();

        ctx.save();
        ctx.beginPath(); ctx.arc(px, py, R, 0, Math.PI * 2);
        ctx.strokeStyle = this.mode === "oblique" ? "#E8C684" : (this.chargesLeft > 0 ? "#A97BFF" : "#6B7280");
        ctx.lineWidth = 2.6; ctx.stroke();
        ctx.restore();
      }
    }
    requestAnimationFrame((t) => this._loop(t));
  }
}

window.UVInspectTable = UVInspectTable;

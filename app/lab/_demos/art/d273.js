/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { TAU, stage } from "./shared/signal.js";

export function createDemo(opts = {}) {
  const {
    bars = 48,
    maxBarH = 76,
    speedScale = 1.0,
    colA = "#00f5d4",
    colB = "#00f5d4",
    modeLabel = "CARRIER 44.1kHz",
  } = opts;

  return {
    dur: 6.0, rest: 3.0, noCompare: false, levels: 3,
    mount(sp) { const c = canvas(sp); c.canvas.style.cssText = "width:640px;height:360px;display:block"; return { c }; },
    render(s, t, a, lv) {
      t = t > 0 ? t : 0;
      const L = !a ? 0 : (lv == null ? 3 : lv), on = (k) => L === 0 || L >= k;
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      stage(c);

      const cx = 320, cy = 180;

      if (!a) {
        c.fillStyle = "#4b5563";
        for (let i = 0; i < 16; i++) c.fillRect(160 + i * 20, 180 - 20, 10, 40);
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("AUDIO: FLAT", 24, 30);
        return;
      }

      const baseR = 64;

      // 1단계: 기준 링 + 방사형 이퀄라이저 막대
      if (on(1)) {
        c.strokeStyle = "rgba(255,255,255,0.12)";
        c.lineWidth = 1;
        c.beginPath(); c.arc(cx, cy, baseR + maxBarH + 4, 0, TAU); c.stroke();
        c.beginPath(); c.arc(cx, cy, baseR, 0, TAU); c.stroke();

        c.save();
        if (L >= 3) c.globalCompositeOperation = "lighter";
        for (let i = 0; i < bars; i++) {
          const ang = (i / bars) * TAU - Math.PI / 2;
          const w = Math.sin(t * 5 * speedScale + i * 0.45) * 0.5 + 0.5;
          const h = Math.cos(t * 3.1 * speedScale - i * 0.25) * 0.5 + 0.5;
          const val = Math.min(maxBarH, (w * 0.6 + h * 0.4) * maxBarH);
          const x1 = cx + Math.cos(ang) * (baseR + 4), y1 = cy + Math.sin(ang) * (baseR + 4);
          const x2 = cx + Math.cos(ang) * (baseR + 4 + val), y2 = cy + Math.sin(ang) * (baseR + 4 + val);
          c.strokeStyle = i % 2 === 0 ? colA : colB;
          c.lineWidth = bars > 52 ? 2 : 3;
          c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
        }
        c.restore();
      }

      // 2단계: 중앙 오실로스코프 파형
      if (on(2)) {
        c.strokeStyle = "#ffffff";
        c.lineWidth = 1.5;
        c.beginPath();
        for (let i = -42; i <= 42; i += 2) {
          const ox = cx + i;
          const oy = cy + Math.sin(i * 0.18 + t * 12 * speedScale) * (maxBarH * 0.21) * Math.cos(i * 0.035);
          if (i === -42) c.moveTo(ox, oy);
          else c.lineTo(ox, oy);
        }
        c.stroke();
      }

      // 3단계: 텔레메트리 라벨
      if (on(3)) {
        c.fillStyle = colA;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(`AUDIO.DSP // ${modeLabel}`, 24, 30);
        c.fillText(`BANDS: ${bars} RADIAL`, 505, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

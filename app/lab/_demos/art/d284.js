/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { TAU, CY, OR, VI, stage, glowDot } from "./shared/signal.js";

export function createDemo(opts = {}) {
  const {
    col = CY,
    secCol = VI,
    speedScale = 1.0,
    label = "TOKAMAK.FUSION // 148.2 MK CONTAINED",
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

      const cx = 320, cy = 186;

      if (!a) {
        c.strokeStyle = "#4b5563";
        c.lineWidth = 1.5;
        c.beginPath(); c.ellipse(cx, cy, 130, 84, 0, 0, TAU); c.stroke();
        c.beginPath(); c.ellipse(cx, cy, 62, 40, 0, 0, TAU); c.stroke();
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("REACTOR: COLD", 24, 30);
        return;
      }

      c.save();
      c.translate(cx, cy);

      // 1단계: 토러스 내외벽 + 12개 자기 코일 마커
      if (on(1)) {
        c.strokeStyle = "rgba(94, 231, 255, 0.25)";
        c.lineWidth = 1;
        c.beginPath(); c.ellipse(0, 0, 142, 96, 0, 0, TAU); c.stroke();
        c.beginPath(); c.ellipse(0, 0, 62, 42, 0, 0, TAU); c.stroke();

        for (let k = 0; k < 12; k++) {
          const ang = (k / 12) * TAU;
          c.strokeStyle = "rgba(94, 231, 255, 0.22)";
          c.beginPath();
          c.moveTo(Math.cos(ang) * 62, Math.sin(ang) * 42);
          c.lineTo(Math.cos(ang) * 142, Math.sin(ang) * 96);
          c.stroke();
        }
      }

      // 2단계: 꼬여서 회전하는 3중 나선 자기장(Helical field lines)
      if (on(2)) {
        c.save();
        c.globalCompositeOperation = "lighter";
        for (let sIdx = 0; sIdx < 3; sIdx++) {
          c.strokeStyle = sIdx === 0 ? col : secCol;
          c.globalAlpha = 0.72;
          c.lineWidth = sIdx === 0 ? 2 : 1.4;
          c.beginPath();
          for (let i = 0; i <= 200; i++) {
            const ang = (i / 200) * TAU;
            const r = 102 + Math.cos(ang * 6 + t * 2.8 * speedScale + sIdx * 2.1) * 28;
            const x = Math.cos(ang) * r, y = Math.sin(ang) * r * 0.68;
            if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
          }
          c.stroke();
        }
        c.restore();
      }
      c.restore();

      // 3단계: 플라즈마 이온 입자 glowDot + 격납 텔레메트리
      if (on(3)) {
        for (let p = 0; p < 6; p++) {
          const ang = t * 1.6 * speedScale + (p / 6) * TAU;
          const r = 102 + Math.cos(ang * 6 + t * 2.8 * speedScale) * 28;
          glowDot(c, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * 0.68, 3, col, 0.95);
        }

        c.fillStyle = col;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(label, 24, 30);
        c.fillText("MAG FLUX: 13.4 TESLA", 485, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

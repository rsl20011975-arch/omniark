/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { TAU, CY, OR, stage, glowDot } from "./shared/signal.js";

export function createDemo(opts = {}) {
  const {
    col = CY,
    subCol = OR,
    speedScale = 1.0,
    label = "GYRO.GIMBAL // 3-AXIS ZERO-G LOCK",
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
        c.strokeStyle = "#4b5563";
        c.lineWidth = 1.5;
        [116, 88, 60].forEach(r => { c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); });
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("GIMBAL: 2D STATIC", 24, 30);
        return;
      }

      const rings = [
        { r: 120, rx: t * 0.85 * speedScale, ry: t * 0.42 * speedScale, c: col },
        { r: 92,  rx: -t * 0.65 * speedScale, ry: t * 1.15 * speedScale, c: subCol },
        { r: 64,  rx: t * 1.25 * speedScale, ry: -t * 0.78 * speedScale, c: col },
      ];

      // 1단계 & 2단계: 3축 직교 김벌 링 3D 투영
      if (on(1)) {
        const count = L === 1 ? 1 : 3;
        c.save();
        if (L >= 2) c.globalCompositeOperation = "lighter";
        rings.slice(0, count).forEach((rg, idx) => {
          c.strokeStyle = rg.c;
          c.lineWidth = idx === 1 ? 2.2 : 1.8;
          c.globalAlpha = 0.85;
          c.beginPath();
          for (let i = 0; i <= 72; i++) {
            const ang = (i / 72) * TAU;
            const x0 = Math.cos(ang) * rg.r, y0 = Math.sin(ang) * rg.r;
            const x1 = x0 * Math.cos(rg.ry);
            const y1 = y0 * Math.cos(rg.rx) - x0 * Math.sin(rg.ry) * Math.sin(rg.rx);
            if (i === 0) c.moveTo(cx + x1, cy + y1); else c.lineTo(cx + x1, cy + y1);
          }
          c.stroke();
        });
        c.restore();
        c.globalAlpha = 1;
      }

      // 3단계: 중앙 특이점 코어 + 축 마커 + 오일러 각도 텔레메트리
      if (on(3)) {
        glowDot(c, cx, cy, 5.5, col, 1);
        c.strokeStyle = "rgba(255,255,255,0.22)";
        c.setLineDash([4, 6]);
        c.beginPath(); c.arc(cx, cy, 136, 0, TAU); c.stroke();
        c.setLineDash([]);

        c.fillStyle = col;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(label, 24, 30);
        c.fillText(`PITCH ${(Math.sin(t * 0.85) * 45).toFixed(1)}°  ROLL ${(Math.cos(t * 0.65) * 30).toFixed(1)}°`, 24, 48);
        c.fillText("STABILITY: 99.9%", 500, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

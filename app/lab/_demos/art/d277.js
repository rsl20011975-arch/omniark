/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { TAU, CY, OR, stage, glowDot } from "./shared/signal.js";

export function createDemo(opts = {}) {
  const {
    col = CY,
    hitCol = OR,
    allowShock = true,
    label = "HEX.SHIELD // BARRIER MATRIX",
  } = opts;

  return {
    dur: 6.0, rest: 2.6, noCompare: false, levels: 3,
    mount(sp) { const c = canvas(sp); c.canvas.style.cssText = "width:640px;height:360px;display:block"; return { c }; },
    render(s, t, a, lv) {
      t = t > 0 ? t : 0;
      const L = !a ? 0 : (lv == null ? 3 : lv), on = (k) => L === 0 || L >= k;
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      stage(c);

      const cx = 320, cy = 184, R = 22;
      const dx = R * 1.732, dy = R * 1.5;

      if (!a) {
        c.strokeStyle = "#4b5563";
        c.lineWidth = 1;
        c.strokeRect(180, 90, 280, 180);
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("SHIELD: FLAT", 24, 30);
        return;
      }

      const impX = cx + Math.cos(t * 1.1) * 76;
      const impY = cy + Math.sin(t * 1.1) * 38;
      const waveR = (t * 135) % 230;

      // 1단계~3단계: 육각 허니콤 격자 + 충격파 링 반응
      if (on(1)) {
        for (let row = -4; row <= 4; row++) {
          for (let colIdx = -6; colIdx <= 6; colIdx++) {
            const hx = cx + colIdx * dx + (row % 2 ? dx / 2 : 0);
            const hy = cy + row * dy;
            if (Math.hypot((hx - cx) * 0.72, hy - cy) > 142) continue;

            const dist = Math.hypot(hx - impX, hy - impY);
            const hit = (L >= 2 && allowShock)
              ? Math.max(0, 1 - Math.abs(dist - waveR) / 30)
              : (L >= 2 ? 0.25 + 0.2 * Math.sin(t * 2 + dist * 0.04) : 0);

            const cellCol = (L >= 3 && allowShock && hit > 0.35) ? hitCol : col;
            c.strokeStyle = cellCol;
            c.globalAlpha = 0.22 + hit * 0.72;
            c.lineWidth = 1 + hit * 1.4;
            c.beginPath();
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * TAU + Math.PI / 6;
              const vx = hx + Math.cos(ang) * (R - 2);
              const vy = hy + Math.sin(ang) * (R - 2);
              if (k === 0) c.moveTo(vx, vy); else c.lineTo(vx, vy);
            }
            c.closePath();
            c.stroke();

            if (L >= 3 && hit > 0.42) {
              c.save();
              c.globalCompositeOperation = "lighter";
              c.fillStyle = cellCol;
              c.globalAlpha = hit * 0.24;
              c.fill();
              c.restore();
            }
          }
        }
        c.globalAlpha = 1;
      }

      if (on(3)) {
        if (allowShock) glowDot(c, impX, impY, 3.8, hitCol, 0.95);
        c.fillStyle = col;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(label, 24, 30);
        c.fillText(`INTEGRITY: ${allowShock ? "98.4%" : "100.0%"}`, 24, 48);
        c.fillText("CELLS: 61 ACTIVE", 505, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

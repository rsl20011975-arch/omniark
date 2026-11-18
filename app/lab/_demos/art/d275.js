/* eslint-disable */
// @ts-nocheck
import { canvas, rng } from "./helpers.js";
import { TAU, CY, stage } from "./shared/signal.js";

const r = rng(266);
const allStars = Array.from({ length: 160 }, () => ({
  x: (r() - 0.5) * 2,
  y: (r() - 0.5) * 2,
  z0: r()
}));

export function createDemo(opts = {}) {
  const { allowHyper = true, speedScale = 1.0, showGrid = true, starCount = 110 } = opts;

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

      const vx = 320, vy = 180;
      const stars = allStars.slice(0, starCount);

      if (!a) {
        c.fillStyle = "#6b7280";
        stars.slice(0, 40).forEach(st => {
          c.fillRect(vx + st.x * 260, vy + st.y * 140, 2, 2);
        });
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("WARP: OFFLINE", 24, 30);
        return;
      }

      const hyper = allowHyper && L >= 3 && t > 3.0;
      const speed = (hyper ? 1.4 : 0.6) * speedScale;
      const col = hyper ? "#c084fc" : CY;

      // 1단계: Z-깊이 별빛 모션 트레일
      if (on(1)) {
        c.save();
        if (L >= 3) c.globalCompositeOperation = "lighter";
        stars.forEach(st => {
          const z = 1 - ((1 - st.z0 + t * speed) % 0.96);
          const zPrev = Math.min(1, z + 0.06 * Math.max(0.4, speed));
          const sx = vx + (st.x / z) * 280, sy = vy + (st.y / z) * 200;
          const px = vx + (st.x / zPrev) * 280, py = vy + (st.y / zPrev) * 200;

          c.strokeStyle = hyper ? `rgba(192, 132, 252, ${1 - z})` : `rgba(94, 231, 255, ${1 - z})`;
          c.lineWidth = (1 - z) * 2.4 + 0.5;
          c.beginPath(); c.moveTo(px, py); c.lineTo(sx, sy); c.stroke();
        });
        c.restore();
      }

      // 2단계: 원근 육각 격자 링
      if (on(2) && showGrid) {
        for (let i = 0; i < 5; i++) {
          const d = ((i / 5) + t * (hyper ? 0.65 : 0.25) * speedScale) % 1;
          const rad = d * 210;
          c.strokeStyle = `rgba(${hyper ? "192,132,252" : "94,231,255"}, ${(1 - d) * 0.45})`;
          c.lineWidth = 1.2;
          c.beginPath();
          for (let h = 0; h < 6; h++) {
            const ang = (h / 6) * TAU + t * 0.2 * speedScale;
            const hx = vx + Math.cos(ang) * rad, hy = vy + Math.sin(ang) * rad * 0.75;
            if (h === 0) c.moveTo(hx, hy); else c.lineTo(hx, hy);
          }
          c.closePath();
          c.stroke();
        }
      }

      // 3단계: 중심 조준 링 + 워프 텔레메트리
      if (on(3)) {
        c.strokeStyle = col;
        c.lineWidth = 1.5;
        c.beginPath(); c.arc(vx, vy, 18, 0, TAU); c.stroke();
        c.fillStyle = col;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(`WARP.NAV // ${hyper ? "HYPER-JUMP 9.8c" : "CRUISE 1.4c"}`, 24, 30);
        c.fillText(`FLUX: ${hyper ? "99.4 TW" : "24.1 TW"}`, 520, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

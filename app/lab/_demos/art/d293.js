/* eslint-disable */
// @ts-nocheck
import { canvas, rr } from "./helpers.js";
const TAU = Math.PI * 2;

export function createDemo(opts = {}) {
  const {
    cardCount = 1,
    darkGlass = false,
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

      const bg = c.createRadialGradient(320, 160, 10, 320, 180, 420);
      bg.addColorStop(0, "#192644");
      bg.addColorStop(1, "#080c16");
      c.fillStyle = bg;
      c.fillRect(0, 0, 640, 360);

      const cx = 320, cy = 180;

      if (!a) {
        rr(c, cx - 68, cy - 118, 136, 236, 22);
        c.strokeStyle = "#4b5563"; c.stroke();
        return;
      }

      // 1단계: 후면 스마트폰 + 고채도 컬러 오브(유리 투과용 광원)
      if (on(1)) {
        rr(c, cx - 68, cy - 118, 136, 236, 22);
        c.fillStyle = "#0b1120"; c.fill();
        c.strokeStyle = "#64748b"; c.lineWidth = 2; c.stroke();

        const g1 = c.createRadialGradient(cx - 24, cy - 34, 4, cx - 24, cy - 34, 48);
        g1.addColorStop(0, "#ff6b6b"); g1.addColorStop(1, "transparent");
        c.fillStyle = g1; c.beginPath(); c.arc(cx - 24, cy - 34, 48, 0, TAU); c.fill();

        const g2 = c.createRadialGradient(cx + 26, cy + 32, 4, cx + 26, cy + 32, 54);
        g2.addColorStop(0, "#38bdf8"); g2.addColorStop(1, "transparent");
        c.fillStyle = g2; c.beginPath(); c.arc(cx + 26, cy + 32, 54, 0, TAU); c.fill();
      }

      // 2단계 & 3단계: 전면 프로스티드 유리 카드 시차 슬라이드 + 하이라이트 테두리
      if (on(2)) {
        const ox = Math.sin(t * 1.1) * 22;
        for (let i = 0; i < cardCount; i++) {
          const gx = cx - 102 + ox * (1 + i * 0.35) + i * 20;
          const gy = cy - 46 + i * 38;
          rr(c, gx, gy, 204, 90, 16);
          c.fillStyle = darkGlass ? "rgba(15, 23, 42, 0.58)" : "rgba(255, 255, 255, 0.16)";
          c.fill();

          if (L >= 3) {
            c.strokeStyle = "rgba(255, 255, 255, 0.62)";
            c.lineWidth = 1.5;
            c.stroke();

            c.fillStyle = "#ffffff";
            c.font = 'bold 12px "JetBrains Mono", monospace';
            c.fillText(i === 0 ? "GLASS.PAY // +24.8%" : "VAULT.SYNC // OK", gx + 20, gy + 36);
            c.fillStyle = "rgba(255, 255, 255, 0.65)";
            c.fillRect(gx + 20, gy + 52, 120, 8);
          }
        }
      }
    }
  };
}
export default createDemo();

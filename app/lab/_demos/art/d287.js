/* eslint-disable */
// @ts-nocheck
import { seg, E, canvas, rr } from "./helpers.js";

export function createDemo(opts = {}) {
  const {
    gapScale = 1.0,
    lightFrame = false,
  } = opts;

  return {
    dur: 6.0, rest: 3.6, noCompare: false, levels: 3,
    mount(sp) { const c = canvas(sp); c.canvas.style.cssText = "width:640px;height:360px;display:block"; return { c }; },
    render(s, t, a, lv) {
      t = t > 0 ? t : 0;
      const L = !a ? 0 : (lv == null ? 3 : lv), on = (k) => L === 0 || L >= k;
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;

      const bg = c.createRadialGradient(320, 160, 10, 320, 180, 420);
      bg.addColorStop(0, "#1b2848");
      bg.addColorStop(1, "#090d18");
      c.fillStyle = bg;
      c.fillRect(0, 0, 640, 360);

      if (!a) {
        rr(c, 250, 65, 140, 230, 18);
        c.fillStyle = "#334155"; c.fill();
        rr(c, 264, 90, 112, 50, 8);
        c.fillStyle = "#1e3a8a"; c.fill();
        return;
      }

      const swayX = L >= 2 ? Math.sin(t * 1.1) * 10 : 0;
      const swayY = L >= 2 ? Math.cos(t * 0.85) * 6 : 0;
      const pop = L >= 2 ? E.outBack(seg(t, 0.4, 1.5)) : 0;

      c.save();
      c.translate(334 + swayX * 0.3, 198 + swayY * 0.3);
      if (L >= 2) c.transform(1, -0.18, 0.32, 0.86, 0, 0);

      // 1단계: 스마트폰 본체 + 베이스 화면
      rr(c, -74, -122, 148, 244, 22);
      c.fillStyle = lightFrame ? "#e2e8f0" : "#1e293b";
      c.fill();
      c.strokeStyle = lightFrame ? "#ffffff" : "#94a3b8";
      c.lineWidth = 3;
      c.stroke();

      rr(c, -65, -110, 130, 220, 16);
      c.fillStyle = "#0b1120";
      c.fill();

      const cards = [
        { z: 22 * gapScale, y: -88, h: 52, col: "#1e3a8a", border: "#38bdf8", txt: "REVENUE +42%" },
        { z: 44 * gapScale, y: -22, h: 56, col: "#172554", border: "#10ffa0", txt: "USERS 12,840" },
        { z: 68 * gapScale, y: 48,  h: 44, col: "#ea580c", border: "#ffd166", txt: "PAYMENT OK" },
      ];

      // 2단계 & 3단계: Z축 팝아웃 카드 + 그림자·시차 분리
      cards.forEach((cd, idx) => {
        const zNow = cd.z * pop;
        const ox = -zNow * 0.58 + (L >= 3 ? swayX * (idx + 1) * 0.18 : 0);
        const oy = -zNow * 0.78 + (L >= 3 ? swayY * (idx + 1) * 0.18 : 0);

        if (L >= 3 && pop > 0.1) {
          rr(c, -54, cd.y, 108, cd.h, 10);
          c.fillStyle = "rgba(0, 0, 0, 0.42)";
          c.fill();
        }

        rr(c, -54 + ox, cd.y + oy, 108, cd.h, 10);
        c.fillStyle = cd.col;
        c.fill();
        c.strokeStyle = cd.border;
        c.lineWidth = 1.6;
        c.stroke();

        c.fillStyle = "#ffffff";
        c.font = 'bold 10px "JetBrains Mono", monospace';
        c.fillText(cd.txt, -42 + ox, cd.y + oy + 28);
      });

      c.restore();
    }
  };
}
export default createDemo();

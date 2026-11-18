/* eslint-disable */
// @ts-nocheck
import { canvas, rr } from "./helpers.js";
const TAU = Math.PI * 2;

export function createDemo(opts = {}) {
  const {
    obsidian = false,
    lavender = false,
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

      const bg0 = obsidian ? "#161922" : (lavender ? "#ede9fe" : "#e2e8f0");
      const bg1 = obsidian ? "#090b10" : (lavender ? "#c4b5fd" : "#cbd5e1");
      const bg = c.createRadialGradient(320, 140, 10, 320, 180, 420);
      bg.addColorStop(0, bg0);
      bg.addColorStop(1, bg1);
      c.fillStyle = bg;
      c.fillRect(0, 0, 640, 360);

      const cx = 320, cy = 175;

      if (!a) {
        c.strokeStyle = "#64748b";
        c.strokeRect(cx - 65, cy - 115, 130, 230);
        return;
      }

      const floatY = L >= 2 ? Math.sin(t * 1.4) * 6 : 0;
      const bodyCol = obsidian ? "#1f2430" : (lavender ? "#f5f3ff" : "#f8fafc");
      const rimCol = obsidian ? "#374151" : "#ffffff";
      const scrCol = obsidian ? "#11141c" : "#eef2f9";

      // 2단계: 소프트 앰비언트 오클루전(AO) 접지 그림자
      if (on(2)) {
        c.fillStyle = obsidian ? "rgba(0,0,0,0.55)" : "rgba(51, 65, 85, 0.22)";
        c.beginPath(); c.ellipse(cx + 10, cy + 132, 82 - floatY * 0.8, 14, 0, 0, TAU); c.fill();
      }

      // 1단계: 무광 매트 클레이 바디 (카메라 구멍·광택 제거)
      if (on(1)) {
        rr(c, cx - 72, cy - 122 + floatY, 144, 236, 30);
        c.fillStyle = bodyCol;
        c.fill();
        c.strokeStyle = rimCol;
        c.lineWidth = 3;
        c.stroke();

        rr(c, cx - 60, cy - 108 + floatY, 120, 208, 22);
        c.fillStyle = scrCol;
        c.fill();
      }

      // 3단계: 100% 시선이 집중되는 고채도 앱 UI 카드
      if (on(3)) {
        rr(c, cx - 50, cy - 92 + floatY, 100, 62, 14);
        c.fillStyle = "#6366f1";
        c.fill();
        c.fillStyle = "#ffffff";
        c.font = 'bold 12px "JetBrains Mono", monospace';
        c.fillText("$48,920", cx - 36, cy - 56 + floatY);

        [0, 1].forEach((i) => {
          const wy = cy - 16 + i * 54 + floatY;
          rr(c, cx - 50, wy, 100, 44, 12);
          c.fillStyle = obsidian ? "#262c3a" : "#ffffff";
          c.fill();
          c.fillStyle = "#10b981";
          c.beginPath(); c.arc(cx - 32, wy + 22, 8, 0, TAU); c.fill();
          c.fillStyle = obsidian ? "#cbd5e1" : "#334155";
          c.fillRect(cx - 16, wy + 16, 52, 6);
          c.fillRect(cx - 16, wy + 26, 34, 5);
        });
      }
    }
  };
}
export default createDemo();

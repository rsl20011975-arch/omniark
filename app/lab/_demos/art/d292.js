/* eslint-disable */
// @ts-nocheck
import { seg, E, canvas } from "./helpers.js";
const TAU = Math.PI * 2;

export function createDemo(opts = {}) {
  const {
    maxOpen = 1.0,
    hingeCol = "#5ee7ff",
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

      const bg = c.createRadialGradient(320, 170, 10, 320, 180, 420);
      bg.addColorStop(0, "#172542");
      bg.addColorStop(1, "#070b14");
      c.fillStyle = bg;
      c.fillRect(0, 0, 640, 360);

      const cx = 320, cy = 182;

      if (!a) {
        c.strokeStyle = "#4b5563";
        c.strokeRect(cx - 110, cy - 95, 108, 190);
        c.strokeRect(cx + 2, cy - 95, 108, 190);
        return;
      }

      const open = L === 1 ? 0.35 : E.outC(seg(t, 0.3, 2.4)) * maxOpen;
      const wingW = 62 + open * 64;
      const skew = (1 - open) * 32;

      // 1단계 & 2단계: 좌·우 폴더블 윙 사다리꼴 펼침
      if (on(1)) {
        // Left wing
        c.beginPath();
        c.moveTo(cx - 3, cy - 104);
        c.lineTo(cx - 3 - wingW, cy - 104 - skew);
        c.lineTo(cx - 3 - wingW, cy + 104 - skew);
        c.lineTo(cx - 3, cy + 104);
        c.closePath();
        c.fillStyle = "#162238"; c.fill();
        c.strokeStyle = "#94a3b8"; c.lineWidth = 2; c.stroke();

        // Right wing
        c.beginPath();
        c.moveTo(cx + 3, cy - 104);
        c.lineTo(cx + 3 + wingW, cy - 104 - skew);
        c.lineTo(cx + 3 + wingW, cy + 104 - skew);
        c.lineTo(cx + 3, cy + 104);
        c.closePath();
        c.fillStyle = "#0f172a"; c.fill();
        c.strokeStyle = "#94a3b8"; c.lineWidth = 2; c.stroke();
      }

      // 2단계: 중앙 힌지 축 발광
      if (on(2)) {
        c.strokeStyle = hingeCol;
        c.lineWidth = 4;
        c.beginPath(); c.moveTo(cx, cy - 106); c.lineTo(cx, cy + 106); c.stroke();
      }

      // 3단계: 두 화면을 가로지르는 연속 와이드 UI 확장
      if (on(3)) {
        c.strokeStyle = hingeCol;
        c.lineWidth = 2.4;
        c.beginPath();
        c.ellipse(cx, cy - skew * 0.45, 58 * open + 12, 54, 0, 0, TAU);
        c.stroke();

        c.fillStyle = "rgba(94, 231, 255, 0.18)";
        c.fillRect(cx - wingW * 0.75, cy + 42 - skew * 0.5, wingW * 1.5, 22);
      }
    }
  };
}
export default createDemo();

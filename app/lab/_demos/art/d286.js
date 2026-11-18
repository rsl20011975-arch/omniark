/* eslint-disable */
// @ts-nocheck
import { seg, E, canvas, rr } from "./helpers.js";
const TAU = Math.PI * 2;

export function createDemo(opts = {}) {
  const {
    silver = false,
    slow = false,
  } = opts;

  return {
    dur: 6.0, rest: 3.8, noCompare: false, levels: 3,
    mount(sp) { const c = canvas(sp); c.canvas.style.cssText = "width:640px;height:360px;display:block"; return { c }; },
    render(s, t, a, lv) {
      t = t > 0 ? t : 0;
      const L = !a ? 0 : (lv == null ? 3 : lv), on = (k) => L === 0 || L >= k;
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;

      const bg = c.createRadialGradient(320, 140, 10, 320, 180, 420);
      bg.addColorStop(0, "#192642");
      bg.addColorStop(1, "#080c16");
      c.fillStyle = bg;
      c.fillRect(0, 0, 640, 360);

      const cx = 320, cy = 232;

      if (!a) {
        c.fillStyle = "#334155";
        c.fillRect(cx - 120, cy - 110, 240, 140);
        c.fillStyle = "#475569";
        c.fillRect(cx - 140, cy + 30, 280, 10);
        return;
      }

      const durOpen = slow ? 3.2 : 1.9;
      const ease = L === 1 ? 0.15 : E.outC(seg(t, 0.3, 0.3 + durOpen));
      const lidH = 148 * ease;
      const topSpread = (1 - ease) * 34;
      const deckCol = silver ? "#cbd5e1" : "#283447";
      const lipCol = silver ? "#f8fafc" : "#94a3b8";

      // 바닥 접지 그림자
      c.fillStyle = "rgba(0, 0, 0, 0.5)";
      c.beginPath(); c.ellipse(cx, cy + 44, 188, 18, 0, 0, TAU); c.fill();

      // 1단계 & 2단계: 상판(Lid) 사다리꼴 3D 회전 오픈
      if (on(1) && ease > 0.03) {
        c.beginPath();
        c.moveTo(cx - 134, cy);
        c.lineTo(cx + 134, cy);
        c.lineTo(cx + 134 + topSpread, cy - lidH);
        c.lineTo(cx - 134 - topSpread, cy - lidH);
        c.closePath();
        c.fillStyle = "#0b1120";
        c.fill();
        c.strokeStyle = lipCol;
        c.lineWidth = 2;
        c.stroke();

        // 3단계: 상판 열림 후 화면 UI 점등 + 키보드 상판 빛 반사
        if (on(3) && ease > 0.28) {
          const uiA = E.outC(seg(ease, 0.28, 0.92));
          c.save();
          c.globalAlpha = uiA;
          const sg = c.createLinearGradient(0, cy - lidH, 0, cy);
          sg.addColorStop(0, "#1e3a8a");
          sg.addColorStop(1, "#090f1f");
          c.fillStyle = sg;
          c.beginPath();
          c.moveTo(cx - 126, cy - 6);
          c.lineTo(cx + 126, cy - 6);
          c.lineTo(cx + 126 + topSpread * 0.9, cy - lidH + 8);
          c.lineTo(cx - 126 - topSpread * 0.9, cy - lidH + 8);
          c.closePath();
          c.fill();

          c.fillStyle = "#38bdf8";
          c.fillRect(cx - 102, cy - lidH * 0.76, 82, lidH * 0.3);
          c.fillStyle = "#ff9b4a";
          c.fillRect(cx - 8, cy - lidH * 0.76, 110, lidH * 0.3);
          c.fillStyle = "rgba(255,255,255,0.18)";
          c.fillRect(cx - 102, cy - lidH * 0.38, 204, lidH * 0.22);
          c.restore();
        }
      }

      // 하판 키보드 덱
      c.beginPath();
      c.moveTo(cx - 136, cy);
      c.lineTo(cx + 136, cy);
      c.lineTo(cx + 176, cy + 34);
      c.lineTo(cx - 176, cy + 34);
      c.closePath();
      c.fillStyle = deckCol;
      c.fill();
      c.strokeStyle = lipCol;
      c.lineWidth = 1.4;
      c.stroke();

      if (on(3) && ease > 0.35) {
        const refl = c.createLinearGradient(0, cy, 0, cy + 32);
        refl.addColorStop(0, "rgba(56, 189, 248, 0.28)");
        refl.addColorStop(1, "transparent");
        c.fillStyle = refl;
        c.fill();
      }

      rr(c, cx - 176, cy + 32, 352, 9, 4);
      c.fillStyle = lipCol;
      c.fill();
    }
  };
}
export default createDemo();

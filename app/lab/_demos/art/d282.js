/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { CY, OR, stage, glowDot } from "./shared/signal.js";

const blocks = [
  [110, 74, 82, 52], [214, 82, 98, 60], [338, 68, 118, 66], [476, 78, 74, 54],
  [124, 152, 112, 74], [258, 162, 92, 82], [374, 154, 104, 78], [494, 160, 62, 70],
  [146, 246, 94, 48], [272, 258, 128, 42], [424, 250, 96, 48],
];
const targets = [
  { x: 263, y: 112, tag: "TGT-01 // VEH" },
  { x: 304, y: 203, tag: "TGT-02 // VESSEL" },
  { x: 426, y: 193, tag: "TGT-03 // DEPOT" },
];

export function createDemo(opts = {}) {
  const {
    col = CY,
    lockCol = "#ff4466",
    allowLock = true,
    label = "SAR.RECON // APERTURE SYNTHESIS",
  } = opts;

  return {
    dur: 6.0, rest: 3.1, noCompare: false, levels: 3,
    mount(sp) { const c = canvas(sp); c.canvas.style.cssText = "width:640px;height:360px;display:block"; return { c }; },
    render(s, t, a, lv) {
      t = t > 0 ? t : 0;
      const L = !a ? 0 : (lv == null ? 3 : lv), on = (k) => L === 0 || L >= k;
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      stage(c);

      if (!a) {
        c.strokeStyle = "#4b5563";
        c.lineWidth = 1;
        blocks.slice(0, 6).forEach(([x, y, w, h]) => c.strokeRect(x, y, w, h));
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("MAP: UNSCANNED", 24, 30);
        return;
      }

      const scanY = 58 + ((t * 72) % 250);

      // 1단계: 합성개구(SAR) 지형 블록 도면
      if (on(1)) {
        c.strokeStyle = col;
        c.globalAlpha = 0.26;
        c.lineWidth = 1;
        blocks.forEach(([bx, by, bw, bh]) => {
          c.strokeRect(bx, by, bw, bh);
          c.fillStyle = col;
          c.globalAlpha = 0.04;
          c.fillRect(bx, by, bw, bh);
          c.globalAlpha = 0.26;
        });
        c.globalAlpha = 1;
      }

      // 2단계: 수평 개구 스캔 빔
      if (on(2)) {
        const g = c.createLinearGradient(0, scanY - 22, 0, scanY + 6);
        g.addColorStop(0, "transparent");
        g.addColorStop(0.8, "rgba(94, 231, 255, 0.22)");
        g.addColorStop(1, "transparent");
        c.fillStyle = g;
        c.fillRect(84, scanY - 22, 488, 28);

        c.strokeStyle = col;
        c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(84, scanY); c.lineTo(572, scanY); c.stroke();
      }

      // 3단계: 스캔 연동 자동 타겟 바운딩 브래킷
      if (on(3)) {
        targets.forEach((tg) => {
          const locked = allowLock && Math.abs(scanY - tg.y) < 58;
          const bCol = locked ? lockCol : OR;
          const sz = locked ? 20 : 24;
          const K = 7;
          c.strokeStyle = bCol;
          c.lineWidth = locked ? 2 : 1.3;
          [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([dx, dy]) => {
            const px = tg.x + dx * sz, py = tg.y + dy * sz;
            c.beginPath();
            c.moveTo(px, py - dy * K); c.lineTo(px, py); c.lineTo(px - dx * K, py);
            c.stroke();
          });
          glowDot(c, tg.x, tg.y, locked ? 3 : 2, bCol, 0.95);
          c.fillStyle = bCol;
          c.font = '10px "JetBrains Mono", monospace';
          c.fillText(tg.tag, tg.x + 26, tg.y + 3);
        });

        c.fillStyle = col;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(label, 24, 30);
        c.fillText("COORD: 37°33'N 126°58'E", 465, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

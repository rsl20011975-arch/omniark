/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { CY, OR, stage, glowDot } from "./shared/signal.js";

export function createDemo(opts = {}) {
  const {
    col = CY,
    headCol = OR,
    trackCount = 4,
    label = "CHRONO.SEQ // MULTI-TRACK TELEMETRY",
  } = opts;

  return {
    dur: 6.0, rest: 3.2, noCompare: false, levels: 3,
    mount(sp) { const c = canvas(sp); c.canvas.style.cssText = "width:640px;height:360px;display:block"; return { c }; },
    render(s, t, a, lv) {
      t = t > 0 ? t : 0;
      const L = !a ? 0 : (lv == null ? 3 : lv), on = (k) => L === 0 || L >= k;
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      stage(c);

      const x0 = 96, tw = 508;

      if (!a) {
        c.strokeStyle = "#4b5563";
        for (let i = 0; i < 3; i++) c.strokeRect(x0, 90 + i * 65, tw, 40);
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("TIMELINE: PAUSED", 24, 30);
        return;
      }

      const phU = (t * 0.18) % 1;
      const phX = x0 + phU * tw;
      const names = ["TRK_01", "TRK_02", "TRK_03", "TRK_04"];

      // 1단계 & 2단계: 다중 트랙 레인 + 게이트 블록·키프레임 다이아몬드
      if (on(1)) {
        for (let tr = 0; tr < trackCount; tr++) {
          const ty = 74 + tr * (trackCount === 2 ? 96 : 56);
          c.strokeStyle = "rgba(255,255,255,0.14)";
          c.lineWidth = 1;
          c.strokeRect(x0, ty, tw, 36);

          c.fillStyle = col;
          c.font = '10px "JetBrains Mono", monospace';
          c.fillText(names[tr], 28, ty + 22);

          if (L >= 2) {
            for (let k = 0; k < 8; k++) {
              const ku = (k + 0.5) / 8;
              const kx = x0 + ku * tw;
              const active = Math.abs(phU - ku) < 0.07;
              if ((k + tr) % 2 === 0) {
                c.fillStyle = active ? headCol : col;
                c.globalAlpha = active ? 0.85 : 0.35;
                c.fillRect(kx - 18, ty + 7, 36, 22);
              } else {
                c.strokeStyle = active ? headCol : col;
                c.globalAlpha = active ? 0.95 : 0.5;
                c.beginPath();
                c.moveTo(kx, ty + 9); c.lineTo(kx + 8, ty + 18);
                c.lineTo(kx, ty + 27); c.lineTo(kx - 8, ty + 18);
                c.closePath();
                c.stroke();
              }
            }
            c.globalAlpha = 1;
          }
        }
      }

      // 3단계: 수직 플레이헤드 스윕 + 타임코드
      if (on(3)) {
        c.strokeStyle = headCol;
        c.lineWidth = 2;
        c.beginPath(); c.moveTo(phX, 58); c.lineTo(phX, 294); c.stroke();
        glowDot(c, phX, 58, 3, headCol, 0.95);

        c.fillStyle = col;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(label, 24, 30);
        const sec = String(Math.floor(t) % 60).padStart(2, "0");
        const frm = String(Math.floor((t * 24) % 24)).padStart(2, "0");
        c.fillStyle = headCol;
        c.fillText(`TC 00:04:${sec}:${frm}`, 500, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

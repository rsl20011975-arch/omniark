/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { stage } from "./shared/signal.js";

export function createDemo(opts = {}) {
  const {
    rollAmp = 0.24,
    pitchAmp = 26,
    col = "#22ff88",
    tapeTextCol = col,
    tapeBorder = "rgba(34, 255, 136, 0.45)",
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
        c.beginPath(); c.moveTo(160, cy); c.lineTo(480, cy); c.stroke();
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("ALT: 12400", 24, 30);
        return;
      }

      const roll = Math.sin(t * 0.9) * rollAmp;
      const pitch = Math.cos(t * 0.7) * pitchAmp;

      // 1단계: 회전·이동하는 인공 지평선 + 피치 래더
      if (on(1)) {
        c.save();
        c.translate(cx, cy);
        c.rotate(-roll);
        c.strokeStyle = col;
        c.fillStyle = col;
        c.font = '10px "JetBrains Mono", monospace';
        c.lineWidth = 1.5;

        for (let p = -60; p <= 60; p += 20) {
          const y = p * 1.6 - pitch;
          if (Math.abs(y) > 125) continue;
          if (p === 0) {
            c.beginPath(); c.moveTo(-125, y); c.lineTo(-30, y); c.moveTo(30, y); c.lineTo(125, y); c.stroke();
          } else if (L >= 2) {
            c.setLineDash(p < 0 ? [5, 4] : []);
            c.beginPath(); c.moveTo(-54, y); c.lineTo(-20, y); c.moveTo(20, y); c.lineTo(54, y); c.stroke();
            c.setLineDash([]);
            c.fillText(`${Math.abs(p)}`, -74, y + 3);
            c.fillText(`${Math.abs(p)}`, 60, y + 3);
          }
        }
        c.restore();
      }

      // 2단계: 중앙 기체 보어사이트 고정 마크
      if (on(2)) {
        c.strokeStyle = col;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(cx - 18, cy); c.lineTo(cx - 6, cy);
        c.lineTo(cx, cy + 6); c.lineTo(cx + 6, cy);
        c.lineTo(cx + 18, cy);
        c.stroke();
      }

      // 3단계: 좌우 속도·고도 테이프 + 상단 방위각
      if (on(3)) {
        c.strokeStyle = tapeBorder;
        c.lineWidth = 1;
        c.strokeRect(28, 65, 68, 230);
        c.strokeRect(544, 65, 68, 230);

        const spd = Math.round(480 + Math.sin(t * 0.9) * 18);
        const alt = Math.round(12400 - pitch * 15);
        c.fillStyle = tapeTextCol;
        c.font = 'bold 14px "JetBrains Mono", monospace';
        c.fillText(`${spd}`, 42, cy + 5);
        c.fillText(`${alt}`, 554, cy + 5);

        c.font = '10px "JetBrains Mono", monospace';
        c.fillText("IAS KT", 40, 54);
        c.fillText("ALT FT", 556, 54);
        c.fillText(`HDG ${Math.round((180 + roll * 90 + 360) % 360)}°`, cx - 24, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

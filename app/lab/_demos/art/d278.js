/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { CY, OR, stage } from "./shared/signal.js";

export function createDemo(opts = {}) {
  const {
    col = CY,
    accent = OR,
    mismatch = false,
    showBrackets = true,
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
        c.beginPath(); c.moveTo(80, cy); c.lineTo(560, cy); c.stroke();
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("VOICE: NO SIGNAL", 24, 30);
        return;
      }

      const mainCol = mismatch ? "#ff4466" : col;
      const bars = 72, startX = 56, spanW = 528;

      // 1단계: 대칭 성문(Voiceprint) 수직 파형 막대
      if (on(1)) {
        c.save();
        if (L >= 2) c.globalCompositeOperation = "lighter";
        for (let i = 0; i < bars; i++) {
          const x = startX + (i / (bars - 1)) * spanW;
          const env = Math.sin((i / (bars - 1)) * Math.PI);
          const v1 = Math.abs(Math.sin(t * 6.5 + i * 0.34));
          const v2 = Math.abs(Math.cos(t * 4.1 - i * 0.22));
          const h = (v1 * 0.6 + v2 * 0.4) * 88 * env;
          const isPeak = L >= 2 && (i === 22 || i === 46);
          c.strokeStyle = isPeak ? accent : mainCol;
          c.globalAlpha = isPeak ? 0.95 : 0.35 + env * 0.55;
          c.lineWidth = isPeak ? 3.5 : 2.6;
          c.beginPath();
          c.moveTo(x, cy - h);
          c.lineTo(x, cy + h);
          c.stroke();
        }
        c.restore();
        c.globalAlpha = 1;
      }

      // 2단계: 포먼트(Formant) 주파수 락온 브래킷
      if (on(2) && showBrackets) {
        const boxes = [
          { x: 188, y: cy - 72, w: 68, h: 144, tag: "F1 640Hz" },
          { x: 364, y: cy - 60, w: 72, h: 120, tag: "F2 1820Hz" },
        ];
        boxes.forEach((b) => {
          c.strokeStyle = mismatch ? "#ff4466" : accent;
          c.lineWidth = 1.5;
          const K = 10;
          [[b.x, b.y, 1, 1], [b.x + b.w, b.y, -1, 1], [b.x + b.w, b.y + b.h, -1, -1], [b.x, b.y + b.h, 1, -1]].forEach(([px, py, dx, dy]) => {
            c.beginPath(); c.moveTo(px, py + dy * K); c.lineTo(px, py); c.lineTo(px + dx * K, py); c.stroke();
          });
          c.fillStyle = mismatch ? "#ff4466" : accent;
          c.font = '10px "JetBrains Mono", monospace';
          c.fillText(b.tag, b.x, b.y - 8);
        });
      }

      // 3단계: 화자 일치율 판정 배너
      if (on(3)) {
        c.fillStyle = mainCol;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(`VOICE.ID // ${mismatch ? "MISMATCH ALERT [41.2%]" : "BIOMETRIC VERIFIED [99.4%]"}`, 24, 30);
        c.fillText("FORMANT LOCK: F1/F2", 485, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

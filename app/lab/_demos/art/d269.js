/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { CY, OR, stage, glowDot } from "./shared/signal.js";

function ecgSample(phase) {
  const p = phase % (Math.PI * 2);
  if (p < 0.4) return Math.sin((p / 0.4) * Math.PI) * 0.2;
  if (p > 0.9 && p < 1.15) return -0.25;
  if (p >= 1.15 && p < 1.45) return 1.0;
  if (p >= 1.45 && p < 1.75) return -0.4;
  if (p > 2.2 && p < 3.0) return Math.sin(((p - 2.2) / 0.8) * Math.PI) * 0.3;
  return 0;
}

export function createDemo(opts = {}) {
  const {
    allowCritical = true,
    normalCol = "#00f5a0",
    critCol = "#ff4466",
  } = opts;

  return {
    dur: 6.0, rest: 2.2, noCompare: false, levels: 3,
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
        c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(30, 180); c.lineTo(610, 180); c.stroke();
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("BPM: 72", 30, 40);
        return;
      }

      const crit = allowCritical && L >= 3 && t > 3.5;
      const col = crit ? critCol : normalCol;
      const wx = 24, wy = 68, ww = 420, wh = 150;

      // 1단계: ECG 모니터링 박스 + 기본 심전도 파형
      if (on(1)) {
        c.strokeStyle = "rgba(255,255,255,0.14)";
        c.lineWidth = 1;
        c.strokeRect(wx, wy, ww, wh);

        c.strokeStyle = col;
        c.lineWidth = 2;
        c.beginPath();
        const pts = 160;
        let lastX = wx, lastY = wy + wh * 0.62;
        for (let i = 0; i <= pts; i++) {
          const px = wx + (i / pts) * ww;
          const v = ecgSample(t * (crit ? 6.5 : 3.5) + i * 0.08);
          const py = wy + wh * 0.62 - v * 58;
          if (i === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
          lastX = px; lastY = py;
        }
        c.stroke();
        if (L >= 2) glowDot(c, lastX, lastY, 3, col, 0.95);
      }

      // 2단계: 우측 대형 BPM & 산소포화도 텔레메트리
      const rx = 464;
      const bpm = crit ? Math.floor(148 + Math.sin(t * 8) * 6) : Math.floor(72 + Math.sin(t * 2) * 2);
      if (on(2)) {
        c.fillStyle = col;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(`BIO.LINK // ${crit ? "ALERT: ARRHYTHMIA" : "NOMINAL"}`, 24, 34);
        c.fillText("HEART RATE", rx, 84);
        c.font = 'bold 28px "JetBrains Mono", monospace';
        c.fillText(`${bpm} BPM`, rx, 118);

        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(`SpO2: ${crit ? "89%" : "99%"}`, rx, 154);
        c.fillText(`NEURAL SYNC: ${crit ? "41.2%" : "96.8%"}`, rx, 176);
      }

      // 3단계: 하단 3종 생체 게이지 바 + 경보 분기
      if (on(3)) {
        const bars = [
          { label: "ADRENAL", val: crit ? 0.91 : 0.34 },
          { label: "CORTEX", val: crit ? 0.44 : 0.88 },
          { label: "TEMP", val: crit ? 0.82 : 0.52 },
        ];
        bars.forEach((m, idx) => {
          const bx = 24 + idx * 200, by = 264;
          c.fillStyle = "rgba(255,255,255,0.75)";
          c.font = '11px "JetBrains Mono", monospace';
          c.fillText(`${m.label} ${Math.round(m.val * 100)}%`, bx, by);
          c.fillStyle = "rgba(255,255,255,0.12)";
          c.fillRect(bx, by + 10, 165, 8);
          c.fillStyle = col;
          c.fillRect(bx, by + 10, 165 * m.val, 8);
        });
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

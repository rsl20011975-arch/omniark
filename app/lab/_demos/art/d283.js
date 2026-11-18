/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { CY, OR, stage, glowDot } from "./shared/signal.js";

const lines = [
  { u: 0.12, col: "#a855f7", nm: "410nm", el: "H-δ" },
  { u: 0.27, col: "#38bdf8", nm: "434nm", el: "H-γ" },
  { u: 0.45, col: "#00f5d4", nm: "486nm", el: "H-β" },
  { u: 0.65, col: "#f5c451", nm: "587nm", el: "He-I" },
  { u: 0.84, col: "#ff4466", nm: "656nm", el: "H-α" },
];

export function createDemo(opts = {}) {
  const {
    mono = false,
    baseCol = CY,
    label = "SPECTRO.LAB // ATOMIC EMISSION",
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

      const x0 = 56, spW = 528;

      if (!a) {
        c.strokeStyle = "#4b5563";
        c.strokeRect(x0, 130, spW, 120);
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("SPECTRUM: EMPTY", 24, 30);
        return;
      }

      // 1단계: 분광 눈금 창 + 원소 방출선
      if (on(1)) {
        c.strokeStyle = "rgba(255,255,255,0.18)";
        c.lineWidth = 1;
        c.strokeRect(x0, 145, spW, 135);

        lines.forEach((ln) => {
          const lx = x0 + ln.u * spW;
          const col = mono ? baseCol : ln.col;
          const pulse = 0.72 + 0.28 * Math.sin(t * 3.8 + ln.u * 12);

          c.save();
          if (L >= 2) c.globalCompositeOperation = "lighter";
          [[10, 0.14], [4, 0.35], [2, 0.95]].forEach(([w, al]) => {
            c.strokeStyle = col;
            c.globalAlpha = al * pulse;
            c.lineWidth = w;
            c.beginPath(); c.moveTo(lx, 146); c.lineTo(lx, 279); c.stroke();
          });
          c.restore();

          c.fillStyle = col;
          c.font = '10px "JetBrains Mono", monospace';
          c.fillText(`${ln.el} ${ln.nm}`, lx - 26, 298);
        });
      }

      // 2단계: 상단 가우시안 공명 피크 곡선
      if (on(2)) {
        c.strokeStyle = baseCol;
        c.lineWidth = 1.6;
        c.beginPath();
        for (let i = 0; i <= 180; i++) {
          const u = i / 180;
          const px = x0 + u * spW;
          let sum = 0;
          lines.forEach((ln) => {
            const d = (u - ln.u) / 0.022;
            sum += Math.exp(-d * d) * (0.75 + 0.25 * Math.sin(t * 3.8 + ln.u * 12));
          });
          const py = 132 - sum * 56;
          if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
      }

      // 3단계: 피크 정점 glowDot + 조성비 텔레메트리
      if (on(3)) {
        lines.forEach((ln) => {
          const lx = x0 + ln.u * spW;
          const amp = 0.75 + 0.25 * Math.sin(t * 3.8 + ln.u * 12);
          glowDot(c, lx, 132 - amp * 56, 2.5, mono ? baseCol : ln.col, 0.9);
        });

        c.fillStyle = baseCol;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(label, 24, 30);
        c.fillText("COMP: H2 73.4% · He 24.9%", 445, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

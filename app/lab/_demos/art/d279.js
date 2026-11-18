/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { TAU, CY, OR, stage, glowDot } from "./shared/signal.js";

export function createDemo(opts = {}) {
  const {
    col = CY,
    mainArcCol = OR,
    arcHeights = [145, 190, 95],
    label = "BALLISTIC.SIM // CEP 1.2M LOCKED",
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

      const ox = 92, oy = 292, tx = 548, ty = 292;

      if (!a) {
        c.strokeStyle = "#4b5563";
        c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(ox, oy); c.lineTo(tx, ty); c.stroke();
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("ARC: LINEAR", 24, 30);
        return;
      }

      // 1단계: 원근 지면 그리드 + 포물선 궤적 곡선
      if (on(1)) {
        c.strokeStyle = "rgba(94, 231, 255, 0.2)";
        c.lineWidth = 1;
        for (let g = 0; g <= 4; g++) {
          const gy = 250 + g * 18;
          c.beginPath(); c.moveTo(50, gy); c.lineTo(590, gy); c.stroke();
        }

        arcHeights.forEach((arcH, idx) => {
          const isPrimary = idx === 0;
          c.strokeStyle = isPrimary ? mainArcCol : col;
          c.globalAlpha = isPrimary ? 0.9 : 0.42;
          c.lineWidth = isPrimary ? 2.2 : 1.2;
          c.setLineDash(isPrimary ? [] : [5, 5]);
          c.beginPath();
          for (let u = 0; u <= 1.01; u += 0.03) {
            const px = ox + (tx - ox) * u;
            const py = oy - 4 * arcH * u * (1 - u);
            if (u === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.stroke();
          c.setLineDash([]);
        });
        c.globalAlpha = 1;
      }

      // 2단계: 포물선을 따라 이동하는 탄두 glowDot + 잔상 꼬리
      if (on(2)) {
        arcHeights.forEach((arcH, idx) => {
          const isPrimary = idx === 0;
          const cCol = isPrimary ? mainArcCol : col;
          const prog = (t * (0.38 + idx * 0.07) + idx * 0.28) % 1;
          const bx = ox + (tx - ox) * prog;
          const by = oy - 4 * arcH * prog * (1 - prog);
          glowDot(c, bx, by, isPrimary ? 3.5 : 2.6, cCol, 0.95);
        });
      }

      // 3단계: 발사 원점·탄착 예상 타원(CEP) + 정점 고도 마커
      if (on(3)) {
        glowDot(c, ox, oy, 3, col, 0.9);
        const pulse = (t * 24) % 28;
        c.strokeStyle = mainArcCol;
        c.lineWidth = 1.5;
        c.beginPath(); c.ellipse(tx, ty, 24, 8, 0, 0, TAU); c.stroke();
        c.globalAlpha = 1 - pulse / 28;
        c.beginPath(); c.ellipse(tx, ty, 12 + pulse, 4 + pulse * 0.35, 0, 0, TAU); c.stroke();
        c.globalAlpha = 1;

        const apogeeY = oy - arcHeights[0];
        c.fillStyle = mainArcCol;
        c.font = '10px "JetBrains Mono", monospace';
        c.fillText(`APOGEE ${arcHeights[0] * 12}M`, 285, apogeeY - 10);

        c.fillStyle = col;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(label, 24, 30);
        c.fillText("RNG: 4,280 KM", 515, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { CY, OR, stage, glowDot } from "./shared/signal.js";

export function createDemo(opts = {}) {
  const {
    col = CY,
    peakCol = OR,
    amp = 38,
    speed = 1.0,
    label = "TOPO.MESH // ELEVATION SCAN",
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

      const cx = 320, cy = 205;

      if (!a) {
        c.strokeStyle = "#4b5563";
        c.lineWidth = 1;
        for (let r = 0; r < 6; r++) {
          const y = 130 + r * 26;
          c.beginPath(); c.moveTo(120, y); c.lineTo(520, y); c.stroke();
        }
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("TERRAIN: 2D GRID", 24, 30);
        return;
      }

      const cols = 22, rows = 13;
      const pts = [];
      for (let rz = 0; rz < rows; rz++) {
        const row = [];
        for (let cxIdx = 0; cxIdx < cols; cxIdx++) {
          const nx = (cxIdx / (cols - 1) - 0.5) * 2;
          const nz = (rz / (rows - 1) - 0.5) * 2;
          const d = Math.hypot(nx * 1.15, nz);
          const h = L === 1 ? 0 : Math.sin(nx * 3.2 + t * 1.3 * speed) * Math.cos(nz * 2.8 - t * 0.9 * speed) * amp * Math.exp(-d * 0.5);
          const persp = 1.95 / (2.45 + nz * 0.72);
          const sx = cx + nx * 265 * persp;
          const sy = cy + (nz * 110 - h) * persp;
          row.push([sx, sy, h]);
        }
        pts.push(row);
      }

      const scanRow = Math.floor((t * 3.5 * speed) % rows);

      // 1단계 & 2단계: 가로·세로 지형 와이어메쉬
      if (on(1)) {
        for (let rz = 0; rz < rows; rz++) {
          const isScan = L >= 3 && rz === scanRow;
          c.strokeStyle = isScan ? peakCol : col;
          c.globalAlpha = isScan ? 0.95 : 0.22 + (rz / rows) * 0.62;
          c.lineWidth = isScan ? 2.2 : 1;
          c.beginPath();
          for (let cIdx = 0; cIdx < cols; cIdx++) {
            const [x, y] = pts[rz][cIdx];
            if (cIdx === 0) c.moveTo(x, y); else c.lineTo(x, y);
          }
          c.stroke();
        }

        c.strokeStyle = col;
        for (let cIdx = 0; cIdx < cols; cIdx += 2) {
          c.globalAlpha = 0.28;
          c.lineWidth = 1;
          c.beginPath();
          for (let rz = 0; rz < rows; rz++) {
            const [x, y] = pts[rz][cIdx];
            if (rz === 0) c.moveTo(x, y); else c.lineTo(x, y);
          }
          c.stroke();
        }
        c.globalAlpha = 1;
      }

      // 3단계: 피크 정점 glowDot + 스캔 라인 강조 + 고도 텔레메트리
      if (on(3)) {
        for (let rz = 0; rz < rows; rz += 2) {
          for (let cIdx = 0; cIdx < cols; cIdx += 2) {
            const [x, y, h] = pts[rz][cIdx];
            if (h > amp * 0.42) glowDot(c, x, y, 2.4, peakCol, 0.9);
          }
        }

        c.fillStyle = col;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(label, 24, 30);
        c.fillText(`ELEV MAX: +${Math.round(amp * 48)}M`, 24, 48);
        c.fillText(`GRID: 22x13 PERSP`, 495, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

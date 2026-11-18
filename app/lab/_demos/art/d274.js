/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { TAU, CY, stage, glowDot } from "./shared/signal.js";

const baseNodes = [
  { x: 0.50, y: 0.50, label: "CORE-00", alert: false },
  { x: 0.25, y: 0.28, label: "AUTH-GW", alert: false },
  { x: 0.75, y: 0.26, label: "DB-MAIN", alert: false },
  { x: 0.20, y: 0.72, label: "EDGE-01", alert: false },
  { x: 0.80, y: 0.74, label: "API-EXT", alert: true },
  { x: 0.50, y: 0.18, label: "FW-SHLD", alert: false },
  { x: 0.50, y: 0.82, label: "BACKUP", alert: false },
];
const edges = [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[1,5],[2,5],[1,3],[2,4],[3,6],[4,6]];

export function createDemo(opts = {}) {
  const { alertIndices = [4], packetSpeed = 1.0, banner = null } = opts;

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

      if (!a) {
        c.strokeStyle = "#4b5563";
        c.lineWidth = 1;
        edges.forEach(([i, j]) => {
          c.beginPath();
          c.moveTo(baseNodes[i].x * 640, baseNodes[i].y * 360);
          c.lineTo(baseNodes[j].x * 640, baseNodes[j].y * 360);
          c.stroke();
        });
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("NET: STATIC GRAPH", 24, 30);
        return;
      }

      const nodes = baseNodes.map((n, idx) => ({ ...n, alert: L >= 3 && alertIndices.includes(idx) }));

      // 1단계: 토폴로지 간선 + 기본 노드
      if (on(1)) {
        edges.forEach(([i, j], idx) => {
          const n1 = nodes[i], n2 = nodes[j];
          const x1 = n1.x * 640, y1 = n1.y * 360, x2 = n2.x * 640, y2 = n2.y * 360;
          const isAlert = n1.alert || n2.alert;
          c.strokeStyle = isAlert ? "rgba(255, 70, 100, 0.5)" : "rgba(94, 231, 255, 0.28)";
          c.lineWidth = isAlert ? 1.8 : 1;
          c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();

          if (L >= 2) {
            const prog = ((t * packetSpeed * (isAlert ? 0.9 : 0.45) + idx * 0.19) % 1);
            const px = x1 + (x2 - x1) * prog, py = y1 + (y2 - y1) * prog;
            glowDot(c, px, py, 2.2, isAlert ? "#ff4466" : (alertIndices.length === 0 ? "#10ffa0" : CY), 0.95);
          }
        });
      }

      // 2단계: 회전 방화벽 실드
      if (on(2)) {
        c.save();
        c.translate(320, 180);
        c.rotate(t * 0.7);
        c.strokeStyle = alertIndices.length > 1 && L >= 3 ? "rgba(255, 138, 61, 0.8)" : "rgba(16, 255, 160, 0.65)";
        c.lineWidth = 2;
        c.setLineDash([12, 8]);
        c.beginPath(); c.arc(0, 0, 38, 0, TAU); c.stroke();
        c.restore();
      }

      // 3단계: 노드 본체 + 침입 확산 링 + 상태 배너
      nodes.forEach(n => {
        const nx = n.x * 640, ny = n.y * 360;
        const col = n.alert ? "#ff4466" : CY;
        if (n.alert) {
          const pulseR = 14 + ((t * 25) % 18);
          c.strokeStyle = `rgba(255, 68, 102, ${1 - (pulseR - 14) / 18})`;
          c.beginPath(); c.arc(nx, ny, pulseR, 0, TAU); c.stroke();
        }
        c.fillStyle = "#071122";
        c.strokeStyle = col;
        c.lineWidth = 2;
        c.beginPath(); c.arc(nx, ny, 12, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = col;
        c.font = '10px "JetBrains Mono", monospace';
        c.fillText(n.label, nx + 16, ny + 3);
      });

      if (on(3)) {
        c.fillStyle = alertIndices.length === 0 ? "#10ffa0" : "#ff4466";
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(banner || (alertIndices.length === 0 ? "NET.SEC // ALL NODES HEALTHY" : "NET.SEC // BREACH DETECTED: API-EXT"), 24, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

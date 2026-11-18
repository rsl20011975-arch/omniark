/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { TAU, CY, OR, stage, glowDot } from "./shared/signal.js";

export function createDemo(opts = {}) {
  const {
    col = CY,
    fireCol = OR,
    speedScale = 1.0,
    label = "NEURAL.SYNAPSE // INFERENCE PASS",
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

      const layers = [4, 6, 6, 3];
      const coords = layers.map((cnt, li) => {
        const lx = 88 + (li / (layers.length - 1)) * 380;
        return Array.from({ length: cnt }, (_, ni) => [
          lx,
          184 + (ni - (cnt - 1) / 2) * (210 / Math.max(cnt, 4)),
        ]);
      });

      if (!a) {
        c.strokeStyle = "#4b5563";
        c.lineWidth = 1;
        coords.flat().forEach(([nx, ny]) => {
          c.beginPath(); c.arc(nx, ny, 6, 0, TAU); c.stroke();
        });
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("NEURAL: IDLE", 24, 30);
        return;
      }

      // 1단계: 다층 퍼셉트론 시냅스 가중치 간선 + 뉴런 노드
      if (on(1)) {
        for (let li = 0; li < coords.length - 1; li++) {
          coords[li].forEach((p1, i) => {
            coords[li + 1].forEach((p2, j) => {
              const hot = (i + j + li) % 3 === 0;
              c.strokeStyle = col;
              c.globalAlpha = hot ? 0.38 : 0.11;
              c.lineWidth = hot ? 1.4 : 0.8;
              c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke();

              // 2단계: 순방향(Forward pass) 시냅스 발화 펄스
              if (L >= 2 && hot) {
                const u = (t * 0.75 * speedScale + i * 0.21 + j * 0.13 + li * 0.25) % 1;
                const px = p1[0] + (p2[0] - p1[0]) * u;
                const py = p1[1] + (p2[1] - p1[1]) * u;
                glowDot(c, px, py, 2.2, (i + j) % 2 === 0 ? fireCol : col, 0.9);
              }
            });
          });
        }
        c.globalAlpha = 1;

        coords.flat().forEach(([nx, ny], idx) => {
          const active = idx % 3 === 0;
          c.fillStyle = "#071122";
          c.strokeStyle = active && L >= 2 ? fireCol : col;
          c.lineWidth = 2;
          c.beginPath(); c.arc(nx, ny, 7.5, 0, TAU); c.fill(); c.stroke();
        });
      }

      // 3단계: 우측 출력층 클래스 확률 바 + 텔레메트리
      if (on(3)) {
        const probs = [
          { tag: "CLS_01", v: 0.94, hi: true },
          { tag: "CLS_02", v: 0.18, hi: false },
          { tag: "CLS_03", v: 0.06, hi: false },
        ];
        coords[3].forEach(([nx, ny], idx) => {
          const p = probs[idx];
          const bx = nx + 24;
          c.fillStyle = p.hi ? fireCol : col;
          c.font = '10px "JetBrains Mono", monospace';
          c.fillText(`${p.tag} ${Math.round(p.v * 100)}%`, bx, ny - 6);
          c.fillStyle = "rgba(255,255,255,0.12)";
          c.fillRect(bx, ny, 92, 6);
          c.fillStyle = p.hi ? fireCol : col;
          c.fillRect(bx, ny, 92 * p.v, 6);
        });

        c.fillStyle = col;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(label, 24, 30);
        c.fillText("LAYERS: 4x6x6x3", 505, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { TAU, CY, VI, stage, glowDot } from "./shared/signal.js";

const phi = (1 + Math.sqrt(5)) / 2;
const rawVerts = [
  [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
  [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
  [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
].map(v => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; });

const edges = [];
for (let i = 0; i < rawVerts.length; i++) {
  for (let j = i + 1; j < rawVerts.length; j++) {
    const d = Math.hypot(rawVerts[i][0] - rawVerts[j][0], rawVerts[i][1] - rawVerts[j][1], rawVerts[i][2] - rawVerts[j][2]);
    if (d < 1.15) edges.push([i, j]);
  }
}

// 내부 코어용 정팔면체
const octVerts = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const octEdges = [];
for (let i = 0; i < octVerts.length; i++) {
  for (let j = i + 1; j < octVerts.length; j++) {
    const d = Math.hypot(octVerts[i][0] - octVerts[j][0], octVerts[i][1] - octVerts[j][1], octVerts[i][2] - octVerts[j][2]);
    if (d < 1.6) octEdges.push([i, j]);
  }
}

export function createDemo(opts = {}) {
  const {
    dualCore = false,
    edgeRgb = "94, 231, 255",
    hex = CY,
    innerHex = "#38ffa8",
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

      const cx = 320, cy = 172, scale = 96;

      if (!a) {
        c.strokeStyle = "#4b5563";
        c.lineWidth = 1.2;
        c.strokeRect(cx - 60, cy - 60, 120, 120);
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("WIREFRAME: 2D", 24, 30);
        return;
      }

      const rotY = t * 0.75, rotX = t * 0.38;
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

      // 1단계: 투영 베이스 + 3D 원근 정점/간선 (기본선)
      const proj = rawVerts.map(([x, y, z]) => {
        const x1 = x * cosY - z * sinY, z1 = x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX, z2 = y * sinX + z1 * cosX;
        const persp = L === 1 ? 1 : 3.2 / (3.2 - z2);
        return [cx + x1 * scale * persp, cy + y2 * scale * persp, z2];
      });

      if (on(1)) {
        edges.forEach(([i, j]) => {
          const p1 = proj[i], p2 = proj[j];
          const depthAlpha = L === 1 ? 0.55 : Math.max(0.18, Math.min(0.95, (p1[2] + p2[2] + 2) / 3.4));
          c.strokeStyle = `rgba(${edgeRgb}, ${depthAlpha})`;
          c.lineWidth = L >= 2 && depthAlpha > 0.65 ? 1.8 : 1;
          c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke();
        });
      }

      // 2단계: 프로젝터 타원 링 + (옵션) 내부 역회전 코어
      if (on(2)) {
        c.save();
        c.globalCompositeOperation = "lighter";
        c.strokeStyle = `rgba(${edgeRgb}, 0.42)`;
        c.lineWidth = 1.5;
        c.beginPath(); c.ellipse(cx, cy + 118, 86, 17, 0, 0, TAU); c.stroke();
        c.strokeStyle = `rgba(${edgeRgb}, 0.18)`;
        c.beginPath(); c.ellipse(cx, cy + 118, 108, 22, 0, 0, TAU); c.stroke();
        c.restore();

        if (dualCore) {
          const rY2 = -t * 1.1, rX2 = t * 0.6;
          const cY2 = Math.cos(rY2), sY2 = Math.sin(rY2), cX2 = Math.cos(rX2), sX2 = Math.sin(rX2);
          const pOct = octVerts.map(([x, y, z]) => {
            const x1 = x * cY2 - z * sY2, z1 = x * sY2 + z * cY2;
            const y2 = y * cX2 - z1 * sX2, z2 = y * sX2 + z1 * cX2;
            const persp = 3.2 / (3.2 - z2 * 0.5);
            return [cx + x1 * 48 * persp, cy + y2 * 48 * persp];
          });
          c.strokeStyle = innerHex;
          c.lineWidth = 1.3;
          c.globalAlpha = 0.75;
          octEdges.forEach(([i, j]) => {
            c.beginPath(); c.moveTo(pOct[i][0], pOct[i][1]); c.lineTo(pOct[j][0], pOct[j][1]); c.stroke();
          });
          c.globalAlpha = 1;
        }
      }

      // 3단계: 전면 정점 글로우 + 바닥 투사선 + 텔레메트리
      if (on(3)) {
        proj.forEach(([px, py, pz]) => {
          if (pz > 0.15) glowDot(c, px, py, 2.5, hex, 0.9);
          else {
            c.fillStyle = `rgba(${edgeRgb}, 0.45)`;
            c.beginPath(); c.arc(px, py, 1.8, 0, TAU); c.fill();
          }
        });

        c.fillStyle = hex;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(`HOLO.PROJ // ${dualCore ? "DUAL_CORE_MESH" : "ICOSAHEDRON_V2"}`, 24, 30);
        c.fillText(`ROT X:${rotX.toFixed(2)} Y:${rotY.toFixed(2)}`, 24, 48);
        c.fillText("PROJ: PERSPECTIVE 3.2", 475, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

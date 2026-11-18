/* eslint-disable */
// @ts-nocheck
import { seg, E, canvas, rr } from "./helpers.js";
const TAU = Math.PI * 2;

export function createDemo(opts = {}) {
  const {
    duoOnly = false,
    orbitScale = 1.0,
  } = opts;

  return {
    dur: 6.0, rest: 3.5, noCompare: false, levels: 3,
    mount(sp) { const c = canvas(sp); c.canvas.style.cssText = "width:640px;height:360px;display:block"; return { c }; },
    render(s, t, a, lv) {
      t = t > 0 ? t : 0;
      const L = !a ? 0 : (lv == null ? 3 : lv), on = (k) => L === 0 || L >= k;
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;

      const bg = c.createRadialGradient(320, 160, 10, 320, 180, 420);
      bg.addColorStop(0, "#172544");
      bg.addColorStop(1, "#070b14");
      c.fillStyle = bg;
      c.fillRect(0, 0, 640, 360);

      const cx = 320, cy = 182;

      if (!a) {
        c.strokeStyle = "#4b5563";
        c.strokeRect(200, 100, 240, 150);
        return;
      }

      const sway = (L >= 2 ? Math.sin(t * 0.95) * 12 : 0) * orbitScale;
      const syncP = E.outC(seg((t * 0.55) % 1, 0, 0.8));

      // 1단계: 중앙 노트북 대시보드
      if (on(1)) {
        const lx = cx - 118 + sway * 0.35, ly = cy - 76;
        rr(c, lx, ly, 236, 144, 10);
        c.fillStyle = "#1e293b"; c.fill();
        c.strokeStyle = "#64748b"; c.lineWidth = 2; c.stroke();
        rr(c, lx + 8, ly + 8, 220, 128, 6);
        c.fillStyle = "#0b1120"; c.fill();
        c.fillStyle = "#38bdf8";
        c.fillRect(lx + 22, ly + 24, 192 * syncP, 16);
        c.fillStyle = "rgba(255,255,255,0.12)";
        c.fillRect(lx + 22, ly + 52, 90, 64);
        c.fillRect(lx + 122, ly + 52, 92, 64);
        rr(c, lx - 22, ly + 142, 280, 10, 4);
        c.fillStyle = "#94a3b8"; c.fill();
      }

      // 2단계: 좌측 태블릿 + 우측 스마트폰 시차 배치
      if (on(2)) {
        if (!duoOnly) {
          const tx = cx - 236 + sway * 0.8, ty = cy - 30;
          rr(c, tx, ty, 104, 134, 12);
          c.fillStyle = "#1e293b"; c.fill();
          c.strokeStyle = "#94a3b8"; c.lineWidth = 2; c.stroke();
          rr(c, tx + 7, ty + 7, 90, 120, 8);
          c.fillStyle = "#0f172a"; c.fill();
          c.fillStyle = "#10ffa0";
          c.fillRect(tx + 16, ty + 24, 72 * syncP, 36);
        }

        const px = cx + 132 + sway * 1.15, py = cy - 12;
        rr(c, px, py, 68, 124, 13);
        c.fillStyle = "#1e293b"; c.fill();
        c.strokeStyle = "#cbd5e1"; c.lineWidth = 2; c.stroke();
        rr(c, px + 6, py + 6, 56, 112, 9);
        c.fillStyle = "#0f172a"; c.fill();
        c.strokeStyle = "#ff9b4a";
        c.lineWidth = 4;
        c.beginPath();
        c.arc(px + 34, py + 58, 18, -Math.PI / 2, -Math.PI / 2 + TAU * syncP);
        c.stroke();
      }

      // 3단계: 크로스 디바이스 동기화 아크 & 상태 표시
      if (on(3)) {
        c.strokeStyle = "rgba(94, 231, 255, 0.45)";
        c.setLineDash([4, 4]);
        c.lineWidth = 1.5;
        c.beginPath();
        if (!duoOnly) { c.moveTo(cx - 180 + sway * 0.8, cy - 36); c.quadraticCurveTo(cx - 90, cy - 110, cx, cy - 76); }
        c.moveTo(cx, cy - 76);
        c.quadraticCurveTo(cx + 95, cy - 110, cx + 166 + sway * 1.15, cy - 16);
        c.stroke();
        c.setLineDash([]);

        c.fillStyle = "#5ee7ff";
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(`OMNI.SYNC // ${duoOnly ? "DUO LINKED" : "3 DEVICES SYNCED"}`, 24, 30);
      }
    }
  };
}
export default createDemo();

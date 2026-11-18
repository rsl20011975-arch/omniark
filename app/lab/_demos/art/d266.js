/* eslint-disable */
// @ts-nocheck
import { seg, E, canvas } from "./helpers.js";
import { TAU, CY, OR, cl, stage, glowDot } from "./shared/signal.js";

export function createDemo(opts = {}) {
  const {
    allowOverdrive = true,
    speedScale = 1.0,
    baseColor = CY,
    subColor = "rgba(94, 231, 255, 0.45)",
    overColor = OR,
    overSubColor = "rgba(255, 155, 74, 0.55)",
    labelPrefix = "SYS.CORE",
  } = opts;

  return {
    dur: 6.0, rest: 4.2, noCompare: false, levels: 3,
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
        c.beginPath(); c.arc(cx, cy, 108, 0, TAU); c.stroke();
        c.beginPath(); c.arc(cx, cy, 52, 0, TAU); c.stroke();
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("CORE: IDLE", 24, 30);
        return;
      }

      const overdrive = allowOverdrive && L >= 3 && t > 3.2;
      const mainCol = overdrive ? overColor : baseColor;
      const subCol = overdrive ? overSubColor : subColor;
      const spd = (overdrive ? 2.0 : 1.0) * speedScale;
      const intro = E.outC(seg(t, 0, 0.9));

      c.save();
      c.translate(cx, cy);

      // 1단계: 중앙 에너지 코어 + 십자 보어사이트
      if (on(1)) {
        const pulse = (24 + Math.sin(t * 4.2 * spd) * 3.2) * intro;
        c.save();
        c.globalCompositeOperation = "lighter";
        [[pulse * 2.6, 0.14], [pulse * 1.5, 0.3]].forEach(([rr, al]) => {
          const g = c.createRadialGradient(0, 0, 0, 0, 0, rr);
          g.addColorStop(0, mainCol);
          g.addColorStop(1, "transparent");
          c.globalAlpha = al;
          c.fillStyle = g;
          c.beginPath(); c.arc(0, 0, rr, 0, TAU); c.fill();
        });
        c.restore();

        const body = c.createRadialGradient(-pulse * 0.25, -pulse * 0.25, 2, 0, 0, pulse);
        body.addColorStop(0, "#ffffff");
        body.addColorStop(0.45, mainCol);
        body.addColorStop(1, "transparent");
        c.fillStyle = body;
        c.beginPath(); c.arc(0, 0, pulse, 0, TAU); c.fill();

        c.strokeStyle = "rgba(255,255,255,0.8)";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-16, 0); c.lineTo(-5, 0); c.moveTo(5, 0); c.lineTo(16, 0);
        c.moveTo(0, -16); c.lineTo(0, -5); c.moveTo(0, 5); c.lineTo(0, 16);
        c.stroke();
      }

      // 2단계: 서로 반대 방향으로 회전하는 동심원 궤도 링 + 눈금
      if (on(2)) {
        c.save();
        c.rotate(t * 0.4 * spd);
        c.strokeStyle = subCol;
        c.lineWidth = 1.4;
        c.setLineDash([8, 6, 2, 6]);
        c.beginPath(); c.arc(0, 0, 126 * intro, 0, TAU); c.stroke();
        c.restore();

        c.save();
        c.rotate(-t * 0.7 * spd);
        c.globalCompositeOperation = "lighter";
        c.strokeStyle = mainCol;
        c.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          c.beginPath();
          c.arc(0, 0, 96 * intro, i * Math.PI / 2 + 0.16, i * Math.PI / 2 + 1.15);
          c.stroke();
        }
        c.restore();

        c.save();
        c.rotate(t * 0.22 * spd);
        c.strokeStyle = mainCol;
        for (let i = 0; i < 36; i++) {
          const ang = (i / 36) * TAU;
          const r1 = i % 3 === 0 ? 70 : 75, r2 = 81;
          c.lineWidth = i % 3 === 0 ? 1.8 : 1;
          c.globalAlpha = i % 3 === 0 ? 0.9 : 0.45;
          c.beginPath();
          c.moveTo(Math.cos(ang) * r1 * intro, Math.sin(ang) * r1 * intro);
          c.lineTo(Math.cos(ang) * r2 * intro, Math.sin(ang) * r2 * intro);
          c.stroke();
        }
        c.restore();
      }
      c.restore();

      // 3단계: 궤도 위 글로우 노드 + 모서리 꺾쇠 + 텔레메트리 수치
      if (on(3)) {
        const satA = t * 0.9 * spd;
        glowDot(c, cx + Math.cos(satA) * 126 * intro, cy + Math.sin(satA) * 126 * intro, 3.2, mainCol, 0.95);

        c.strokeStyle = mainCol;
        c.lineWidth = 1.6;
        c.globalAlpha = 0.65;
        const K = 14;
        [[14, 14, 1, 1], [626, 14, -1, 1], [626, 346, -1, -1], [14, 346, 1, -1]].forEach(([x, y, dx, dy]) => {
          c.beginPath(); c.moveTo(x, y + dy * K); c.lineTo(x, y); c.lineTo(x + dx * K, y); c.stroke();
        });
        c.globalAlpha = 1;

        c.fillStyle = mainCol;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(`${labelPrefix} // ${overdrive ? "OVERDRIVE" : "STABLE"}`, 26, 32);
        c.fillText(`LOCK: ${t > 1.8 ? "ENGAGED" : "TRACKING"}`, 26, 50);
        c.fillText(`AZM ${(Math.abs(Math.sin(t * 0.5)) * 360).toFixed(1)}°`, 510, 32);
        c.fillText(`PWR ${overdrive ? "142.8%" : "98.4%"}`, 510, 50);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

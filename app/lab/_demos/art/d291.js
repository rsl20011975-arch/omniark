/* eslint-disable */
// @ts-nocheck
import { seg, E, canvas, rr } from "./helpers.js";
const TAU = Math.PI * 2;

export function createDemo(opts = {}) {
  const {
    mobile = false,
    speedScale = 1.0,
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

      const bg = c.createRadialGradient(320, 160, 10, 320, 180, 420);
      bg.addColorStop(0, "#192540");
      bg.addColorStop(1, "#080c16");
      c.fillStyle = bg;
      c.fillRect(0, 0, 640, 360);

      const cx = 320, cy = 180;
      const w = mobile ? 140 : 284, h = mobile ? 236 : 178;

      if (!a) {
        c.strokeStyle = "#4b5563";
        c.strokeRect(cx - w / 2, cy - h / 2, w, h);
        return;
      }

      const scrollY = L >= 2 ? ((t * 42 * speedScale) % 110) : 0;

      c.save();
      c.translate(cx, cy);
      if (L >= 2) c.transform(1, -0.1, 0.2, 0.92, 0, 0);

      // 1단계: 기기 프레임 + 내부 클리핑 뷰포트
      if (on(1)) {
        rr(c, -w / 2, -h / 2, w, h, 16);
        c.fillStyle = "#1e293b"; c.fill();
        c.strokeStyle = "#94a3b8"; c.lineWidth = 2.5; c.stroke();

        c.save();
        rr(c, -w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 10);
        c.fillStyle = "#0b1120"; c.fill();
        c.clip();

        for (let i = 0; i < 6; i++) {
          const cyCard = -h / 2 + 22 + i * 54 - scrollY;
          rr(c, -w / 2 + 20, cyCard, w - 40, 42, 7);
          c.fillStyle = i === 2 ? "#2563eb" : "#1e293b";
          c.fill();
          c.fillStyle = "#e2e8f0";
          c.fillRect(-w / 2 + 32, cyCard + 12, (w - 64) * 0.55, 6);
          c.fillStyle = "#64748b";
          c.fillRect(-w / 2 + 32, cyCard + 24, (w - 64) * 0.35, 5);
        }

        // 3단계: 커서 진입 및 클릭 파동(Ripple)
        if (on(3)) {
          const curP = E.outC(seg((t * speedScale) % 3.0, 0.4, 1.4));
          const cxCur = 40 - curP * 32;
          const cyCur = 50 - curP * 44;
          c.fillStyle = "#ff9b4a";
          c.beginPath(); c.arc(cxCur, cyCur, 5, 0, TAU); c.fill();
          const rip = ((t * speedScale) % 1.5) * 22;
          c.strokeStyle = `rgba(255, 155, 74, ${Math.max(0, 1 - rip / 22)})`;
          c.lineWidth = 1.8;
          c.beginPath(); c.arc(cxCur, cyCur, 5 + rip, 0, TAU); c.stroke();
        }
        c.restore();
      }
      c.restore();
    }
  };
}
export default createDemo();

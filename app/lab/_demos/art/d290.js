/* eslint-disable */
// @ts-nocheck
import { seg, E, canvas, rr } from "./helpers.js";

export function createDemo(opts = {}) {
  const {
    gold = false,
    dualLight = false,
  } = opts;

  return {
    dur: 6.0, rest: 3.4, noCompare: false, levels: 3,
    mount(sp) { const c = canvas(sp); c.canvas.style.cssText = "width:640px;height:360px;display:block"; return { c }; },
    render(s, t, a, lv) {
      t = t > 0 ? t : 0;
      const L = !a ? 0 : (lv == null ? 3 : lv), on = (k) => L === 0 || L >= k;
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;

      c.fillStyle = "#04060c";
      c.fillRect(0, 0, 640, 360);

      const cx = 320, cy = 180;

      if (!a) {
        rr(c, cx - 70, cy - 120, 140, 240, 24);
        c.fillStyle = "#1e293b"; c.fill();
        return;
      }

      const sweep = Math.sin(t * 0.95) * 0.5 + 0.5;
      const rimHex = gold ? "#f5c451" : "#5ee7ff";
      const rimRgb = gold ? "245, 196, 81" : "94, 231, 255";

      // 2단계: 이동하는 백라이트 후광
      if (on(2)) {
        const lx = cx - 150 + sweep * 300;
        const g = c.createRadialGradient(lx, cy - 60, 4, lx, cy, 210);
        g.addColorStop(0, `rgba(${rimRgb}, 0.52)`);
        g.addColorStop(1, "transparent");
        c.fillStyle = g;
        c.fillRect(0, 0, 640, 360);

        if (dualLight) {
          const lx2 = cx + 150 - sweep * 300;
          const g2 = c.createRadialGradient(lx2, cy + 60, 4, lx2, cy, 190);
          g2.addColorStop(0, "rgba(255, 155, 74, 0.42)");
          g2.addColorStop(1, "transparent");
          c.fillStyle = g2;
          c.fillRect(0, 0, 640, 360);
        }
      }

      // 1단계: 암전 실루엣 바디 + 예리한 림 라이트 테두리
      if (on(1)) {
        rr(c, cx - 72, cy - 122, 144, 244, 26);
        c.fillStyle = "#060911";
        c.fill();
        c.strokeStyle = rimHex;
        c.lineWidth = 2.4;
        c.stroke();
      }

      // 3단계: 화면 웨이크업(Wake-up) 점등
      if (on(3)) {
        const wake = E.outC(seg(t, 1.0, 2.8));
        c.save();
        c.globalAlpha = 0.15 + wake * 0.8;
        rr(c, cx - 64, cy - 112, 128, 224, 20);
        const sg = c.createLinearGradient(0, cy - 112, 0, cy + 112);
        sg.addColorStop(0, gold ? "#422006" : "#0f2942");
        sg.addColorStop(1, "#060911");
        c.fillStyle = sg;
        c.fill();

        c.fillStyle = rimHex;
        c.font = 'bold 18px "JetBrains Mono", monospace';
        c.fillText("PRO.RAW", cx - 38, cy - 6);
        c.font = '10px "JetBrains Mono", monospace';
        c.fillText("TITANIUM EDGE", cx - 40, cy + 14);
        c.restore();
      }
    }
  };
}
export default createDemo();

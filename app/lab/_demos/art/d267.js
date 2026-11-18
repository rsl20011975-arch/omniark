/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { TAU, stage, glowDot } from "./shared/signal.js";

export function createDemo(opts = {}) {
  const {
    sweepSpeed = 1.6,
    decayRate = 0.45,
    rgb = "16, 255, 160",
    hex = "#10ffa0",
    allyHex = "#10ffa0",
    hostHex = "#ff5b6e",
  } = opts;

  return {
    dur: 6.0, rest: 4.0, noCompare: false, levels: 3,
    mount(sp) { const c = canvas(sp); c.canvas.style.cssText = "width:640px;height:360px;display:block"; return { c }; },
    render(s, t, a, lv) {
      t = t > 0 ? t : 0;
      const L = !a ? 0 : (lv == null ? 3 : lv), on = (k) => L === 0 || L >= k;
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      stage(c);

      const cx = 320, cy = 180, maxR = 136;

      if (!a) {
        c.strokeStyle = "#4b5563";
        c.lineWidth = 1;
        for (let i = 1; i <= 3; i++) {
          c.beginPath(); c.arc(cx, cy, (maxR / 3) * i, 0, TAU); c.stroke();
        }
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("RADAR: STANDBY", 24, 30);
        return;
      }

      // 1단계: 동심원 거리 링 + 십자 방위축
      if (on(1)) {
        c.strokeStyle = `rgba(${rgb}, 0.25)`;
        c.lineWidth = 1;
        for (let i = 1; i <= 4; i++) {
          c.beginPath(); c.arc(cx, cy, (maxR / 4) * i, 0, TAU); c.stroke();
        }
        c.beginPath();
        c.moveTo(cx - maxR - 14, cy); c.lineTo(cx + maxR + 14, cy);
        c.moveTo(cx, cy - maxR - 14); c.lineTo(cx, cy + maxR + 14);
        c.stroke();
      }

      const sweepAngle = (t * sweepSpeed) % TAU;

      // 2단계: 회전 스윕 라인 + 18단계 부채꼴 잔상
      if (on(2)) {
        c.save();
        c.globalCompositeOperation = "lighter";
        for (let i = 0; i < 18; i++) {
          const a1 = sweepAngle - i * 0.045;
          const a2 = sweepAngle - (i + 1) * 0.045;
          c.fillStyle = `rgba(${rgb}, ${(1 - i / 18) * 0.22})`;
          c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, maxR, a2, a1); c.closePath(); c.fill();
        }
        c.strokeStyle = hex;
        c.lineWidth = 2;
        c.beginPath(); c.moveTo(cx, cy);
        c.lineTo(cx + Math.cos(sweepAngle) * maxR, cy + Math.sin(sweepAngle) * maxR); c.stroke();
        c.restore();
      }

      // 3단계: 지수 감쇠 목표 블립 + 라벨 + 텔레메트리
      if (on(3)) {
        const blips = [
          { angle: 0.7, dist: 0.42, label: "UAV-04", host: true },
          { angle: 2.3, dist: 0.74, label: "SAT-12", host: false },
          { angle: 4.1, dist: 0.56, label: "OBJ-89", host: true },
          { angle: 5.4, dist: 0.30, label: "ALLY-2", host: false },
        ];
        blips.forEach((b) => {
          let diff = sweepAngle - b.angle;
          while (diff < 0) diff += TAU;
          const fade = Math.max(0.22, Math.exp(-diff * decayRate));
          const bx = cx + Math.cos(b.angle) * (b.dist * maxR);
          const by = cy + Math.sin(b.angle) * (b.dist * maxR);
          const colHex = b.host ? hostHex : allyHex;
          glowDot(c, bx, by, 3.2, colHex, fade);

          c.strokeStyle = colHex;
          c.globalAlpha = fade * 0.55;
          c.lineWidth = 1;
          c.beginPath(); c.arc(bx, by, 8 + (1 - fade) * 6, 0, TAU); c.stroke();
          c.globalAlpha = Math.max(0.45, fade);
          c.fillStyle = colHex;
          c.font = '10px "JetBrains Mono", monospace';
          c.fillText(b.label, bx + 10, by + 3);
        });
        c.globalAlpha = 1;

        c.fillStyle = hex;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(`SONAR // ACTIVE SWEEP (${sweepSpeed.toFixed(2)} rad/s)`, 24, 30);
        c.fillText("CONTACTS: 04", 24, 48);
        c.fillText("RNG: 25.0 KM", 525, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

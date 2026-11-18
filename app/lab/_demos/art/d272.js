/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { TAU, stage, glowDot } from "./shared/signal.js";

export function createDemo(opts = {}) {
  const {
    col = "#38bdf8",
    glowRgb = "56, 189, 248",
    rotSpeed = 0.7,
    multiOrbit = false,
    statusText = "ORBITAL // TELEMETRY NOMINAL",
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

      const cx = 320, cy = 180, R = 92;

      if (!a) {
        c.strokeStyle = "#4b5563";
        c.lineWidth = 1.5;
        c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("ORBIT: FLAT", 24, 30);
        return;
      }

      const tilt = 0.35;
      const rotY = t * rotSpeed;
      const cosT = Math.cos(tilt), sinT = Math.sin(tilt);

      // 1단계: 와이어프레임 행성(전면부 컬링)
      if (on(1)) {
        if (L >= 2) {
          const grad = c.createRadialGradient(cx, cy, R * 0.7, cx, cy, R + 28);
          grad.addColorStop(0, `rgba(${glowRgb}, 0.18)`);
          grad.addColorStop(1, "transparent");
          c.fillStyle = grad;
          c.beginPath(); c.arc(cx, cy, R + 28, 0, TAU); c.fill();
        }

        c.strokeStyle = col;
        c.lineWidth = 1;
        for (let lat = -60; lat <= 60; lat += 30) {
          const phi = (lat * Math.PI) / 180;
          const rLat = Math.cos(phi) * R, yLat = Math.sin(phi) * R;
          c.beginPath();
          for (let ang = 0; ang <= TAU + 0.1; ang += 0.15) {
            const x = Math.cos(ang) * rLat, z = Math.sin(ang) * rLat;
            const yR = yLat * cosT - z * sinT, zR = yLat * sinT + z * cosT;
            if (zR > -10) {
              if (ang === 0) c.moveTo(cx + x, cy + yR);
              else c.lineTo(cx + x, cy + yR);
            } else c.moveTo(cx + x, cy + yR);
          }
          c.globalAlpha = 0.45;
          c.stroke();
        }

        for (let lon = 0; lon < 6; lon++) {
          const theta = (lon / 6) * Math.PI + rotY;
          c.beginPath();
          let started = false;
          for (let ang = -Math.PI / 2; ang <= Math.PI / 2 + 0.05; ang += 0.12) {
            const x0 = Math.cos(ang) * Math.cos(theta) * R;
            const z0 = Math.cos(ang) * Math.sin(theta) * R;
            const y0 = Math.sin(ang) * R;
            const yR = y0 * cosT - z0 * sinT, zR = y0 * sinT + z0 * cosT;
            if (zR >= 0) {
              if (!started) { c.moveTo(cx + x0, cy + yR); started = true; }
              else c.lineTo(cx + x0, cy + yR);
            } else started = false;
          }
          c.globalAlpha = 0.6;
          c.stroke();
        }
        c.globalAlpha = 1;
        c.lineWidth = 1.8;
        c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
      }

      // 2단계: 기울어진 타원 궤도 + 공전 위성
      if (on(2)) {
        const orbits = multiOrbit
          ? [{ rot: -0.22, rx: 175, ry: 44, spd: 1.15, tag: "HUB-APAC", col: "#10ffa0" },
             { rot: 0.32, rx: 155, ry: 38, spd: -0.9, tag: "HUB-US", col: "#38bdf8" },
             { rot: 0.05, rx: 195, ry: 50, spd: 0.7, tag: "HUB-EU", col: "#ffd166" }]
          : [{ rot: -0.22, rx: 175, ry: 44, spd: 1.15, tag: "SAT-ALPHA", col: "#10ffa0" },
             { rot: -0.22, rx: 175, ry: 44, spd: -0.85, tag: "RELAY-7", col: "#ffd166", off: 2.5 }];

        orbits.forEach((o, idx) => {
          c.save();
          c.translate(cx, cy);
          c.rotate(o.rot);
          if (!multiOrbit ? idx === 0 : true) {
            c.strokeStyle = "rgba(255,255,255,0.24)";
            c.setLineDash([4, 4]);
            c.beginPath(); c.ellipse(0, 0, o.rx, o.ry, 0, 0, TAU); c.stroke();
            c.setLineDash([]);
          }
          const sa = t * o.spd + (o.off || 0);
          const sx = Math.cos(sa) * o.rx, sy = Math.sin(sa) * o.ry;
          glowDot(c, sx, sy, 3.2, o.col, 0.95);
          if (L >= 3) {
            c.fillStyle = o.col;
            c.font = '10px "JetBrains Mono", monospace';
            c.fillText(o.tag, sx + 9, sy + 3);
          }
          c.restore();
        });
      }

      // 3단계: 텔레메트리 수치
      if (on(3)) {
        c.fillStyle = col;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(statusText, 24, 30);
        c.fillText("INCL: 20.1°", 24, 48);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

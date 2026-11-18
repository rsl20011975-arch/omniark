/* eslint-disable */
// @ts-nocheck
import { canvas } from "./helpers.js";
import { TAU, CY, stage, glowDot } from "./shared/signal.js";

export function createDemo(opts = {}) {
  const { allowMutation = true, vertical = false } = opts;

  return {
    dur: 6.0, rest: 2.2, noCompare: false, levels: 3,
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
        c.beginPath();
        for (let i = 0; i < 16; i++) {
          const px = 140 + i * 24;
          c.moveTo(px, cy - 30); c.lineTo(px, cy + 30);
        }
        c.stroke();
        c.fillStyle = "#6b7280";
        c.font = '12px "JetBrains Mono", monospace';
        c.fillText("DNA: STATIC", 24, 30);
        return;
      }

      const mut = allowMutation && L >= 3 && t > 3.2;
      const mainCol = mut ? "#ff4d8d" : CY;
      const secCol = mut ? "#ffb84d" : "#38ffa8";
      const pairs = 24;

      if (vertical) {
        const spanY = 260, amp = 56;
        if (on(2)) {
          const scanY = cy - spanY / 2 + ((t * 85) % spanY);
          const scanGrad = c.createLinearGradient(0, scanY - 18, 0, scanY + 18);
          scanGrad.addColorStop(0, "transparent");
          scanGrad.addColorStop(0.5, "rgba(94, 231, 255, 0.25)");
          scanGrad.addColorStop(1, "transparent");
          c.fillStyle = scanGrad;
          c.fillRect(cx - 86, scanY - 18, 172, 36);
          c.strokeStyle = mainCol; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(cx - 86, scanY); c.lineTo(cx + 86, scanY); c.stroke();
        }
        for (let i = 0; i < pairs; i++) {
          const py = cy - spanY / 2 + (i / (pairs - 1)) * spanY;
          const phase = i * 0.45 + t * 2.4;
          const x1 = cx + Math.sin(phase) * amp, z1 = Math.cos(phase);
          const x2 = cx + Math.sin(phase + Math.PI) * amp, z2 = Math.cos(phase + Math.PI);
          if (on(2)) {
            c.strokeStyle = "rgba(120, 230, 255, 0.35)"; c.lineWidth = 1.2;
            c.beginPath(); c.moveTo(x1, py); c.lineTo(x2, py); c.stroke();
          }
          const r1 = L === 1 ? 3.5 : Math.max(2.2, 3.8 + z1 * 1.6);
          const r2 = L === 1 ? 3.5 : Math.max(2.2, 3.8 + z2 * 1.6);
          c.fillStyle = mainCol; c.beginPath(); c.arc(x1, py, r1, 0, TAU); c.fill();
          c.fillStyle = secCol; c.beginPath(); c.arc(x2, py, r2, 0, TAU); c.fill();
        }
      } else {
        const spanX = 380, amp = 56;
        if (on(2)) {
          const scanX = cx - spanX / 2 + ((t * 110) % spanX);
          const scanGrad = c.createLinearGradient(scanX - 20, 0, scanX + 20, 0);
          scanGrad.addColorStop(0, "transparent");
          scanGrad.addColorStop(0.5, mut ? "rgba(255, 77, 141, 0.25)" : "rgba(94, 231, 255, 0.25)");
          scanGrad.addColorStop(1, "transparent");
          c.fillStyle = scanGrad;
          c.fillRect(scanX - 20, 44, 40, 272);
          c.strokeStyle = mainCol; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(scanX, 44); c.lineTo(scanX, 316); c.stroke();
        }
        for (let i = 0; i < pairs; i++) {
          const px = cx - spanX / 2 + (i / (pairs - 1)) * spanX;
          const phase = i * 0.45 + t * 2.4;
          const y1 = cy + Math.sin(phase) * amp, z1 = Math.cos(phase);
          const y2 = cy + Math.sin(phase + Math.PI) * amp, z2 = Math.cos(phase + Math.PI);
          const isMut = mut && (i === 7 || i === 15);
          if (on(2)) {
            c.strokeStyle = isMut ? "#ff3355" : "rgba(120, 230, 255, 0.35)";
            c.lineWidth = isMut ? 2.5 : 1.2;
            c.beginPath(); c.moveTo(px, y1); c.lineTo(px, y2); c.stroke();
          }
          const r1 = L === 1 ? 3.5 : Math.max(2.2, 3.8 + z1 * 1.6);
          const r2 = L === 1 ? 3.5 : Math.max(2.2, 3.8 + z2 * 1.6);
          if (L >= 3 && z1 > 0.5) glowDot(c, px, y1, r1 * 0.7, isMut ? "#ff3355" : mainCol, 0.85);
          else { c.fillStyle = isMut ? "#ff3355" : mainCol; c.beginPath(); c.arc(px, y1, r1, 0, TAU); c.fill(); }
          c.fillStyle = isMut ? "#ffaa00" : secCol; c.beginPath(); c.arc(px, y2, r2, 0, TAU); c.fill();
        }
      }

      if (on(3)) {
        c.fillStyle = mainCol;
        c.font = '11px "JetBrains Mono", monospace';
        c.fillText(`GENOME.SCAN // ${mut ? "MUTATION DETECTED [LOC 07, 15]" : "HELIX INTEGRITY 99.9%"}`, 24, 30);
        c.fillText("BASE PAIRS: 3.2G", 505, 30);
      }

      c.fillStyle = "rgba(0,0,0,.14)";
      for (let y = 0; y < 360; y += 3) c.fillRect(0, y, 640, 1);
    }
  };
}
export default createDemo();

// 신호 흐름·FUI 화면 데모가 같이 쓰는 그림 도구(640×360 무대 좌표). 화면은 모두 시간 t 의 함수다.
export const TAU = Math.PI * 2;
export const CY = "#5ee7ff", OR = "#ff9b4a", VI = "#b79bff", BG = "#070b14";
export const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** 어두운 바탕 + 중앙 은은한 빛 + 점 격자. light 가 켜지면 밝은 회색 바탕(검정 바탕을 껐을 때) */
export function stage(c, light) {
  if (light) { c.fillStyle = "#cfd2dc"; c.fillRect(0, 0, 640, 360); return; }
  c.fillStyle = BG; c.fillRect(0, 0, 640, 360);
  const g = c.createRadialGradient(320, 180, 0, 320, 180, 450);
  g.addColorStop(0, "rgba(40,70,110,.28)"); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(0, 0, 640, 360);
  c.fillStyle = "rgba(160,200,255,.07)";
  for (let i = 16; i < 640; i += 24) for (let j = 16; j < 360; j += 24) c.fillRect(i, j, 1.5, 1.5);
}

export function pathLen(p) {
  const c = [0];
  for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return c;
}
/** 경로 p(누적 길이 c) 위에서 거리 s 만큼 간 점 */
export function at(p, c, s) {
  s = cl(s, 0, c[c.length - 1]);
  let i = 1;
  while (i < c.length - 1 && c[i] < s) i++;
  const k = (s - c[i - 1]) / ((c[i] - c[i - 1]) || 1);
  return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k];
}
export function strokePath(c, p, w, col, a) {
  c.save(); c.lineJoin = "round"; c.lineCap = "round"; c.lineWidth = w; c.strokeStyle = col; c.globalAlpha = a;
  c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); c.restore();
}
/** 반경이 다른 세 겹의 빛 + 흰 중심 */
export function glowDot(c, x, y, r, col, a = 1) {
  c.save(); c.globalCompositeOperation = "lighter";
  [[r * 5, 0.06], [r * 3, 0.14], [r * 1.6, 0.4]].forEach(([rr, al]) => { c.fillStyle = col; c.globalAlpha = al * a; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); });
  c.globalAlpha = a; c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, r * 0.7, 0, TAU); c.fill();
  c.restore();
}
export function ring(c, x, y, r, col, a, w = 1.5) {
  c.save(); c.strokeStyle = col; c.globalAlpha = a; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.restore();
}
export function rngS(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

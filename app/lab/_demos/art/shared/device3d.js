/* eslint-disable */
// @ts-nocheck
import { rr, rng } from "../helpers.js";

export const SANS = "'IBM Plex Sans KR','Malgun Gothic',sans-serif";
export const MONO = "'JetBrains Mono',monospace";

export const T = (c, s, x, y, size, col, w = 500, al = "left", f = SANS) => {
  c.save();
  c.fillStyle = col;
  c.font = `${w} ${size}px ${f}`;
  c.textAlign = al;
  c.textBaseline = "alphabetic";
  c.fillText(s, x, y);
  c.restore();
};

export const lg = (c, x0, y0, x1, y1, stops) => {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  return g;
};

export const mk = (w, h) => {
  const k = document.createElement("canvas");
  k.width = w;
  k.height = h;
  return k;
};

const GRAIN_CACHE = new Map();
export function grainTile(seed = 11) {
  if (GRAIN_CACHE.has(seed)) return GRAIN_CACHE.get(seed);
  const g = mk(128, 128),
    x = g.getContext("2d"),
    im = x.createImageData(128, 128),
    r = rng(seed);
  for (let i = 0; i < im.data.length; i += 4) {
    const v = r() * 255;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
    im.data[i + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  GRAIN_CACHE.set(seed, g);
  return g;
}

export function rrPoly(w, h, r, n = 7) {
  return rrPolyAsym(w, h, r, r, 0, n);
}

export function rrPolyAsym(w, h, rL, rR, ox = 0, n = 7) {
  const pts = [],
    hw = w / 2,
    hh = h / 2,
    crL = Math.min(rL, hw - 0.5, hh - 0.5),
    crR = Math.min(rR, hw - 0.5, hh - 0.5);
  [
    [ox + hw - crR, -hh + crR, crR, -90],
    [ox + hw - crR, hh - crR, crR, 0],
    [ox - hw + crL, hh - crL, crL, 90],
    [ox - hw + crL, -hh + crL, crL, 180],
  ].forEach(([cx, cy, cr, a0]) => {
    for (let i = 0; i <= n; i++) {
      const a = ((a0 + (90 * i) / n) * Math.PI) / 180;
      pts.push([cx + cr * Math.cos(a), cy + cr * Math.sin(a)]);
    }
  });
  return pts;
}

export function makeBodyMesh(w, h, r, bz = 7, n = 7, innerFlush = null) {
  if (innerFlush === "right") {
    const sw = w - bz - 0.8,
      sh = h - 2 * bz,
      sxOff = (bz - 0.8) / 2;
    return {
      w,
      h,
      r,
      bz,
      sw,
      sh,
      sxOff,
      out: rrPolyAsym(w, h, r, 2.5, 0, n),
      mid: rrPolyAsym(w - 2.4, h - 3.2, Math.max(1.5, r - 1.4), 1.5, 0.4, n),
      scr: rrPolyAsym(sw, sh, Math.max(1.5, r - bz), 1.2, sxOff, n),
    };
  }
  if (innerFlush === "left") {
    const sw = w - bz - 0.8,
      sh = h - 2 * bz,
      sxOff = -(bz - 0.8) / 2;
    return {
      w,
      h,
      r,
      bz,
      sw,
      sh,
      sxOff,
      out: rrPolyAsym(w, h, 2.5, r, 0, n),
      mid: rrPolyAsym(w - 2.4, h - 3.2, 1.5, Math.max(1.5, r - 1.4), -0.4, n),
      scr: rrPolyAsym(sw, sh, 1.2, Math.max(1.5, r - bz), sxOff, n),
    };
  }
  return {
    w,
    h,
    r,
    bz,
    sw: w - 2 * bz,
    sh: h - 2 * bz,
    sxOff: 0,
    out: rrPoly(w, h, r, n),
    mid: rrPoly(w - 3.2, h - 3.2, Math.max(1.5, r - 1.6), n),
    scr: rrPoly(w - 2 * bz, h - 2 * bz, Math.max(1.5, r - bz), n),
  };
}

// 아핀 삼각형 텍스처 매핑 (d171과 동일한 심리스 확장 클리핑 적용)
export function tri(c, img, s, d, pad = 0.7) {
  const [x0, y0] = s[0],
    [x1, y1] = s[1],
    [x2, y2] = s[2],
    [u0, v0] = d[0],
    [u1, v1] = d[1],
    [u2, v2] = d[2];
  const det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
  if (Math.abs(det) < 1e-6) return;
  const a = ((u1 - u0) * (y2 - y0) - (u2 - u0) * (y1 - y0)) / det,
    b = ((v1 - v0) * (y2 - y0) - (v2 - v0) * (y1 - y0)) / det;
  const cc = ((x1 - x0) * (u2 - u0) - (x2 - x0) * (u1 - u0)) / det,
    dd = ((x1 - x0) * (v2 - v0) - (x2 - x0) * (v1 - v0)) / det;
  const mx = (u0 + u1 + u2) / 3,
    my = (v0 + v1 + v2) / 3;
  c.save();
  c.beginPath();
  d.forEach(([u, v], i) => {
    const dx = u - mx,
      dy = v - my,
      l = Math.hypot(dx, dy) || 1,
      X = u + (dx / l) * pad,
      Y = v + (dy / l) * pad;
    i ? c.lineTo(X, Y) : c.moveTo(X, Y);
  });
  c.closePath();
  c.clip();
  c.transform(a, b, cc, dd, u0 - a * x0 - cc * y0, v0 - b * x0 - dd * y0);
  c.drawImage(img, 0, 0);
  c.restore();
}

export const NORM_LV = (() => {
  const v = [-0.5, -0.6, -0.62],
    n = Math.hypot(...v);
  return v.map((x) => x / n);
})();

// 3D 변환 생성기 (로컬 힌지 회전 + 오프셋 + 씬 Yaw/Pitch/Roll + 원근 투영)
export function makeCamera(opts = {}) {
  const {
    cx = 352,
    cy = 164,
    yaw = 0,
    pitch = 8,
    roll = 0,
    persp = 700,
    zoom = 1,
    ox = 0,
    oy = 0,
    oz = 0,
    localRot = null,
  } = opts;
  const ya = (yaw * Math.PI) / 180,
    pa = (pitch * Math.PI) / 180,
    ra = (roll * Math.PI) / 180;
  const cy_ = Math.cos(ya),
    sy_ = Math.sin(ya),
    cp = Math.cos(pa),
    sp_ = Math.sin(pa),
    cr = Math.cos(ra),
    sr = Math.sin(ra);

  const sceneRot = (x, y, z) => {
    const xr = x * cr - y * sr,
      yr = x * sr + y * cr;
    const x1 = xr * cy_ + z * sy_,
      z1 = -xr * sy_ + z * cy_;
    return [x1, yr * cp - z1 * sp_, yr * sp_ + z1 * cp];
  };

  const dirv = (nx, ny, nz) => {
    let [x, y, z] = localRot ? localRot(nx, ny, nz, true) : [nx, ny, nz];
    return sceneRot(x, y, z);
  };

  const rotv = (lx, ly, lz) => {
    let [x, y, z] = localRot ? localRot(lx, ly, lz, false) : [lx, ly, lz];
    return sceneRot(x + ox, y + oy, z + oz);
  };

  const proj = (lx, ly, lz) => {
    const r = rotv(lx, ly, lz);
    const k = (persp / Math.max(80, persp + r[2])) * zoom;
    return [cx + r[0] * k, cy + r[1] * k, r[2]];
  };

  return { cx, cy, yaw, pitch, persp, zoom, cy_, sy_, cp, sp_, rotv, dirv, proj };
}

// 3D 압출 기기 본체 렌더링 (옆면 법선 음영 + 금속/클레이 테두리 + 베젤 + 삼각형 메쉬 화면 + 유리 반사 + 카메라 홀)
export function drawExtrudedDevice(g, mesh, cam, opts = {}) {
  const {
    depth = 10,
    tex = null,
    srcRect = null, // [sx, sy, sw, sh] in tex pixels
    gx = 6,
    gy = 12,
    glare = true,
    glarePos = 0.5,
    glareAlpha = 0.22,
    cameraHole = true,
    bezelCol = "#070d24",
    rimStops = [
      [0, "#8496cf"],
      [0.5, "#2a3a78"],
      [1, "#0c1534"],
    ],
    sideDark = [16, 28, 70],
    sideLight = [196, 210, 248],
    rimStroke = "rgba(255,255,255,.28)",
    rimWidth = 0.85,
    lv = NORM_LV,
    screenAlpha = 1,
    backFill = "#15234d",
  } = opts;

  const { rotv, dirv, proj, persp } = cam;
  const poly = (pts, z) => pts.map(([x, y]) => proj(x, y, z));
  const path = (P) => {
    g.beginPath();
    P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  };

  const zf = -depth / 2,
    zb = depth / 2;

  // 1) 3D 옆면 두께 (Back-face culling + Depth sort + Directional normal shading)
  if (depth > 1.2) {
    const n = mesh.out.length,
      faces = [];
    for (let i = 0; i < n; i++) {
      const p = mesh.out[i],
        q = mesh.out[(i + 1) % n],
        ex = q[0] - p[0],
        ey = q[1] - p[1],
        l = Math.hypot(ex, ey) || 1;
      const nn = dirv(ey / l, -ex / l, 0),
        rm = rotv((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0);
      if (nn[0] * -rm[0] + nn[1] * -rm[1] + nn[2] * (-persp - rm[2]) > 0) {
        const dif = Math.max(0, nn[0] * lv[0] + nn[1] * lv[1] + nn[2] * lv[2]);
        faces.push({
          P: [
            proj(p[0], p[1], zf),
            proj(q[0], q[1], zf),
            proj(q[0], q[1], zb),
            proj(p[0], p[1], zb),
          ],
          dif,
          z: rm[2],
        });
      }
    }
    faces
      .sort((u, v) => v.z - u.z)
      .forEach((f) => {
        const k = Math.min(1, 0.12 + 0.95 * f.dif);
        const col = sideDark.map((v, i) => v + (sideLight[i] - v) * k);
        path(f.P);
        g.fillStyle = `rgb(${col.map(Math.round)})`;
        g.fill();
        g.strokeStyle = `rgba(255,255,255,${(0.26 * f.dif).toFixed(2)})`;
        g.lineWidth = 0.65;
        g.stroke();
      });
  }

  // 앞면이 카메라를 향하는지 확인
  const fn = dirv(0, 0, -1),
    fc = rotv(0, 0, zf);
  const frontVisible = fn[0] * -fc[0] + fn[1] * -fc[1] + fn[2] * (-persp - fc[2]) >= -20;

  if (!frontVisible) {
    const B = poly(mesh.out, zb),
      xs = B.map((p) => p[0]),
      ys = B.map((p) => p[1]),
      x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      y0 = Math.min(...ys),
      y1 = Math.max(...ys);
    path(B);
    g.fillStyle = lg(g, x0, y0, x1, y1, rimStops);
    g.fill();
    // 상판 외부 금속 커버 스페큘러 하이라이트 및 중앙 미니멀 엠블럼
    g.save();
    path(B);
    g.clip();
    g.globalCompositeOperation = "screen";
    g.fillStyle = lg(g, x0, y0, x1, y1, [
      [0, "rgba(255,255,255,.22)"],
      [0.45, "rgba(255,255,255,.04)"],
      [1, "rgba(255,255,255,0)"],
    ]);
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const em = proj(0, 0, zb + 0.1);
    g.fillStyle = "rgba(255,255,255,.28)";
    g.beginPath();
    g.arc(em[0], em[1], 7, 0, Math.PI * 2);
    g.fill();
    g.restore();
    path(B);
    g.strokeStyle = rimStroke;
    g.lineWidth = rimWidth;
    g.stroke();
    return;
  }

  // 2) 앞면 금속 프레임 + 이너 베젤
  const F = poly(mesh.out, zf),
    xs = F.map((p) => p[0]),
    ys = F.map((p) => p[1]),
    x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys);
  path(F);
  g.fillStyle = lg(g, x0, y0, x1, y1, rimStops);
  g.fill();

  path(poly(mesh.mid, zf));
  g.fillStyle = bezelCol;
  g.fill();

  // 3) 3D 원근 분할 삼각형 메쉬(tri)로 화면 텍스처 매핑
  const sw = mesh.sw,
    sh = mesh.sh,
    sxOff = mesh.sxOff || 0,
    S = poly(mesh.scr, zf - 0.1);
  g.save();
  path(S);
  g.clip();
  if (tex && screenAlpha > 0.01) {
    if (screenAlpha < 1) {
      g.fillStyle = backFill;
      g.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
    g.save();
    g.globalAlpha *= screenAlpha;
    const [tx0, ty0, tw, th] = srcRect || [0, 0, tex.width, tex.height];
    const grid = [];
    for (let j = 0; j <= gy; j++) {
      grid.push([]);
      for (let i = 0; i <= gx; i++) {
        grid[j].push(proj(sxOff - sw / 2 + (sw * i) / gx, -sh / 2 + (sh * j) / gy, zf - 0.1));
      }
    }
    for (let j = 0; j < gy; j++) {
      for (let i = 0; i < gx; i++) {
        const u0 = tx0 + (i * tw) / gx,
          u1 = tx0 + ((i + 1) * tw) / gx,
          v0 = ty0 + (j * th) / gy,
          v1 = ty0 + ((j + 1) * th) / gy;
        const A = grid[j][i],
          B = grid[j][i + 1],
          C = grid[j + 1][i + 1],
          Dd = grid[j + 1][i];
        tri(g, tex, [[u0, v0], [u1, v0], [u1, v1]], [A, B, C]);
        tri(g, tex, [[u0, v0], [u1, v1], [u0, v1]], [A, C, Dd]);
      }
    }
    g.restore();
  } else {
    g.fillStyle = backFill;
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
  }

  // 4) 화면 유리 스페큘러 반사 (screen 블렌딩)
  if (glare && glareAlpha > 0) {
    g.save();
    g.globalCompositeOperation = "screen";
    const q = glarePos;
    g.fillStyle = lg(
      g,
      x0 + (x1 - x0) * (q - 0.42),
      y0,
      x0 + (x1 - x0) * (q + 0.12),
      y0 + (y1 - y0) * 0.55,
      [
        [0, "rgba(255,255,255,0)"],
        [0.5, `rgba(255,255,255,${glareAlpha})`],
        [1, "rgba(255,255,255,0)"],
      ]
    );
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.restore();
  }
  g.restore();

  // 5) 전면 카메라 홀 & 외곽 스페큘러 림 하이라이트
  if (cameraHole) {
    const camPt = proj(0, -mesh.h / 2 + mesh.bz + 8.5, zf - 0.2);
    g.fillStyle = "#040817";
    g.beginPath();
    g.arc(camPt[0], camPt[1], 3.3, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(127,224,255,.22)";
    g.lineWidth = 0.6;
    g.stroke();
  }

  path(F);
  g.strokeStyle = rimStroke;
  g.lineWidth = rimWidth;
  g.stroke();
}

// 3D 공간에 떠 있는 UI 카드 (원근 삼각형 메쉬 매핑 + 선택적 바닥 그림자)
export function drawFloatingCard3D(g, cardImg, cam, opts = {}) {
  const {
    px = 0,
    py = 0,
    pz = -36,
    w = 104,
    h = 46,
    alpha = 1,
    castShadowZ = null,
    shadowAlpha = 0.28,
    pad = 0.65,
  } = opts;
  if (alpha <= 0.01) return;
  const { proj } = cam;
  const GX = 6,
    GY = 3;

  // 기기 화면 위에 드리워지는 카드 그림자
  if (castShadowZ != null) {
    const sPts = [
      proj(px - w / 2 + 3, py - h / 2 + 5, castShadowZ),
      proj(px + w / 2 + 3, py - h / 2 + 5, castShadowZ),
      proj(px + w / 2 + 3, py + h / 2 + 5, castShadowZ),
      proj(px - w / 2 + 3, py + h / 2 + 5, castShadowZ),
    ];
    g.save();
    g.globalAlpha *= alpha * shadowAlpha;
    g.beginPath();
    sPts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = "#020614";
    g.fill();
    g.restore();
  }

  const gr = [];
  for (let j = 0; j <= GY; j++) {
    gr.push([]);
    for (let i = 0; i <= GX; i++) {
      gr[j].push(proj(px - w / 2 + (w * i) / GX, py - h / 2 + (h * j) / GY, pz));
    }
  }
  g.save();
  g.globalAlpha *= alpha;
  const tw = cardImg.width,
    th = cardImg.height;
  for (let j = 0; j < GY; j++) {
    for (let i = 0; i < GX; i++) {
      const u0 = (i * tw) / GX,
        u1 = ((i + 1) * tw) / GX,
        v0 = (j * th) / GY,
        v1 = ((j + 1) * th) / GY;
      tri(g, cardImg, [[u0, v0], [u1, v0], [u1, v1]], [gr[j][i], gr[j][i + 1], gr[j + 1][i + 1]], pad);
      tri(g, cardImg, [[u0, v0], [u1, v1], [u0, v1]], [gr[j][i], gr[j + 1][i + 1], gr[j + 1][i]], pad);
    }
  }
  g.restore();
}

// 바닥 접지 그림자 + 상하 반전 바닥 반사 (d171과 동일한 오프스크린 destination-in 페이드)
export function drawFloorReflectionAndShadow(c, rcx, rc, drawScene, cx, fy, halfWidth = 86, reflAlpha = 0.34) {
  c.save();
  c.translate(cx, fy + 2);
  c.scale(1, 0.12);
  const sg = c.createRadialGradient(0, 0, 4, 0, 0, halfWidth * 1.55);
  sg.addColorStop(0, "rgba(0,0,0,.62)");
  sg.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = sg;
  c.beginPath();
  c.arc(0, 0, halfWidth * 1.55, 0, Math.PI * 2);
  c.fill();
  c.restore();

  if (rcx && rc && reflAlpha > 0) {
    rcx.setTransform(1, 0, 0, 1, 0, 0);
    rcx.globalCompositeOperation = "source-over";
    rcx.globalAlpha = 1;
    rcx.clearRect(0, 0, 1280, 720);
    rcx.setTransform(2, 0, 0, -2, 0, 4 * fy);
    drawScene(rcx);
    rcx.setTransform(1, 0, 0, 1, 0, 0);
    rcx.globalCompositeOperation = "destination-in";
    rcx.fillStyle = lg(rcx, 0, fy * 2, 0, fy * 2 + 150, [
      [0, `rgba(0,0,0,${reflAlpha})`],
      [1, "rgba(0,0,0,0)"],
    ]);
    rcx.fillRect(0, 0, 1280, 720);
    rcx.globalCompositeOperation = "destination-out";
    rcx.fillStyle = "#000";
    rcx.fillRect(0, 0, 1280, fy * 2 + 2);
    rcx.globalCompositeOperation = "source-over";
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(rc, 0, 0);
    c.restore();
  }
}

// 필름 그레인 + 좌측 단계 세로 표시줄 (d171, d170과 동일한 규격)
export function drawFilmAndStages(c, grain, names, L, ink = "#f3f6ff", muted = "#aebcf0", line = "rgba(243,246,255,.3)") {
  if (grain) {
    c.save();
    c.globalCompositeOperation = "overlay";
    c.globalAlpha = 0.06;
    c.fillStyle = c.createPattern(grain, "repeat");
    c.fillRect(0, 0, 640, 360);
    c.restore();
  }
  c.save();
  c.font = `500 12px ${SANS}`;
  if ("letterSpacing" in c) c.letterSpacing = "2px";
  c.textBaseline = "middle";
  c.fillStyle = line;
  c.fillRect(9, 16, 1, 308);
  const widths = names.map((n) => c.measureText(n).width);
  const totalW = widths.reduce((a, b) => a + b, 0);
  const gap = Math.max(10, Math.min(16, (306 - totalW) / Math.max(1, names.length - 1)));
  let yy = 18;
  names.forEach((n, i) => {
    const w = widths[i];
    c.save();
    c.translate(24, yy);
    c.rotate(Math.PI / 2);
    c.fillStyle = i === L ? ink : muted;
    c.globalAlpha = i === L ? 1 : 0.82;
    c.fillText(n, 0, 0);
    c.restore();
    yy += w + gap;
  });
  c.restore();
}

// ============================================================================
// 고해상도(2x) 한국어 앱 & 대시보드 & 플로팅 카드 텍스처 생성기
// ============================================================================

export function makePhoneAppTex(opts = {}) {
  const {
    bgTop = "#f3f6ff",
    bgBot = "#d3ddfa",
    ink = "#172a63",
    sub = "#3b4c8a",
    accent = "#1f3a8a",
    accent2 = "#2f86d6",
    title = "오늘",
    subtitle = "목표 3개 중 2개 완료",
    pct = 0.72,
    pctLabel = "72%",
    stats = [
      ["걸음", "6,420"],
      ["수면", "7.2h"],
    ],
    darkMode = false,
    orbs = false,
  } = opts;

  const k = mk(192, 424),
    c = k.getContext("2d");
  c.scale(2, 2);
  c.fillStyle = lg(c, 0, 0, 96, 212, [
    [0, bgTop],
    [1, bgBot],
  ]);
  c.fillRect(0, 0, 96, 212);

  if (orbs) {
    const g1 = c.createRadialGradient(26, 78, 2, 26, 78, 44);
    g1.addColorStop(0, "rgba(255,107,107,.75)");
    g1.addColorStop(1, "rgba(255,107,107,0)");
    c.fillStyle = g1;
    c.fillRect(0, 0, 96, 212);
    const g2 = c.createRadialGradient(72, 134, 2, 72, 134, 48);
    g2.addColorStop(0, "rgba(56,189,248,.75)");
    g2.addColorStop(1, "rgba(56,189,248,0)");
    c.fillStyle = g2;
    c.fillRect(0, 0, 96, 212);
  } else {
    c.fillStyle = darkMode ? "rgba(127,224,255,.08)" : "rgba(31,58,138,.07)";
    c.beginPath();
    c.arc(84, 28, 52, 0, Math.PI * 2);
    c.fill();
  }

  T(c, "09:41", 12, 17, 7.5, sub, 600, "left", MONO);
  rr(c, 68, 11, 16, 6, 3);
  c.fillStyle = darkMode ? "rgba(255,255,255,.28)" : "rgba(31,58,138,.22)";
  c.fill();

  T(c, title, 12, 40, 16.5, ink, 700);
  T(c, subtitle, 12, 55, 8.2, sub, 500);

  c.lineWidth = 8.5;
  c.lineCap = "round";
  c.strokeStyle = darkMode ? "rgba(255,255,255,.12)" : "rgba(31,58,138,.15)";
  c.beginPath();
  c.arc(48, 103, 29, 0, Math.PI * 2);
  c.stroke();

  c.strokeStyle = lg(c, 18, 78, 78, 130, [
    [0, accent],
    [1, accent2],
  ]);
  c.beginPath();
  c.arc(48, 103, 29, -1.5708, -1.5708 + 6.2832 * pct);
  c.stroke();
  T(c, pctLabel, 48, 108, 14.5, ink, 700, "center", MONO);

  stats.forEach(([a, b], i) => {
    rr(c, 10 + i * 40, 146, 36, 32, 7);
    c.fillStyle = darkMode ? "rgba(255,255,255,.09)" : "rgba(31,58,138,.1)";
    c.fill();
    T(c, a, 15 + i * 40, 158, 7.5, sub, 500);
    T(c, b, 15 + i * 40, 171, 9.2, ink, 700, "left", MONO);
  });

  rr(c, 22, 192, 52, 11, 5.5);
  c.fillStyle = darkMode ? "rgba(255,255,255,.22)" : "rgba(31,58,138,.2)";
  c.fill();
  return k;
}

export function makeCardTex(opts = {}) {
  const {
    kind = "light", // 'light' | 'dark' | 'accent' | 'glass' | 'darkGlass'
    label = "방문",
    val = "1,284",
    badge = "+12%",
    sub = "주문이 도착했어요",
    accentCol = "#2f86d6",
    dotCol = "#ffd166",
    spark = true,
  } = opts;

  const k = mk(220, 96),
    c = k.getContext("2d");
  c.scale(2, 2);
  const W = 110,
    H = 48;

  if (kind === "light") {
    rr(c, 0, 0, W, H, 10);
    c.fillStyle = "#f3f6ff";
    c.fill();
    c.strokeStyle = "rgba(31,58,138,.18)";
    c.lineWidth = 1;
    rr(c, 0.5, 0.5, W - 1, H - 1, 10);
    c.stroke();
    T(c, label, 10, 16, 8.5, "#3b4c8a", 600);
    T(c, val, 10, 36, 15, "#172a63", 700, "left", MONO);
    T(c, badge, W - 10, 36, 8.5, accentCol, 700, "right", MONO);
    if (spark) {
      c.strokeStyle = accentCol;
      c.lineWidth = 1.7;
      c.beginPath();
      [
        [62, 21],
        [69, 15],
        [76, 18],
        [84, 11],
        [94, 13],
      ].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
    }
  } else if (kind === "glass" || kind === "darkGlass") {
    rr(c, 0, 0, W, H, 11);
    c.fillStyle =
      kind === "darkGlass"
        ? lg(c, 0, 0, W, H, [
            [0, "rgba(22,34,76,.88)"],
            [1, "rgba(12,20,48,.78)"],
          ])
        : lg(c, 0, 0, W, H, [
            [0, "rgba(74,116,214,.64)"],
            [0.5, "rgba(52,88,184,.54)"],
            [1, "rgba(38,68,158,.48)"],
          ]);
    c.fill();
    // 유리 내부 컬러 굴절 블룸 + 상단 스페큘러 광택
    c.save();
    rr(c, 0, 0, W, H, 11);
    c.clip();
    const rg1 = c.createRadialGradient(22, 14, 2, 22, 14, 38);
    rg1.addColorStop(0, "rgba(255,140,140,.35)");
    rg1.addColorStop(1, "rgba(255,140,140,0)");
    c.fillStyle = rg1;
    c.fillRect(0, 0, W, H);
    const rg2 = c.createRadialGradient(84, 34, 2, 84, 34, 42);
    rg2.addColorStop(0, "rgba(127,224,255,.35)");
    rg2.addColorStop(1, "rgba(127,224,255,0)");
    c.fillStyle = rg2;
    c.fillRect(0, 0, W, H);
    c.fillStyle = lg(c, 0, 0, W * 0.7, H * 0.6, [
      [0, "rgba(255,255,255,.34)"],
      [1, "rgba(255,255,255,0)"],
    ]);
    c.fillRect(0, 0, W, H * 0.55);
    c.restore();
    c.strokeStyle = kind === "darkGlass" ? "rgba(127,224,255,.65)" : "rgba(255,255,255,.82)";
    c.lineWidth = 1.25;
    rr(c, 0.6, 0.6, W - 1.2, H - 1.2, 10.4);
    c.stroke();
    c.fillStyle = dotCol;
    c.beginPath();
    c.arc(13, 15, 4, 0, Math.PI * 2);
    c.fill();
    T(c, label, 22, 18, 8.8, "#ffffff", 700);
    T(c, val, 10, 37, 13.5, "#ffffff", 700, "left", MONO);
    T(c, badge, W - 10, 37, 8.5, dotCol, 700, "right", MONO);
  } else {
    rr(c, 0, 0, W, H, 10);
    c.fillStyle =
      kind === "accent"
        ? lg(c, 0, 0, W, H, [
            [0, "#2563eb"],
            [1, "#1d4ed8"],
          ])
        : lg(c, 0, 0, 0, H, [
            [0, "#2a4392"],
            [1, "#162960"],
          ]);
    c.fill();
    c.strokeStyle = "rgba(255,255,255,.22)";
    c.lineWidth = 1;
    rr(c, 0.5, 0.5, W - 1, H - 1, 10);
    c.stroke();
    c.fillStyle = dotCol;
    c.beginPath();
    c.arc(14, 15, 4.2, 0, Math.PI * 2);
    c.fill();
    T(c, label, 23, 18, 8.8, "#f3f6ff", 700);
    T(c, sub, 10, 35, 8.5, "#aebcf0", 500);
    if (badge) T(c, badge, W - 10, 18, 8.2, dotCol, 700, "right", MONO);
  }
  return k;
}

export function makeLaptopDashTex(opts = {}) {
  const {
    accent = "#1f3a8a",
    accent2 = "#2f86d6",
    hi = "#ffd166",
    title = "이번 주 매출 요약",
    scrollY = 0,
  } = opts;

  const k = mk(480, 300),
    c = k.getContext("2d");
  c.scale(2, 2);
  const W = 240,
    H = 150;
  c.fillStyle = "#e8eefc";
  c.fillRect(0, 0, W, H);

  // 좌측 네비게이션 사이드바
  const sb = 32;
  c.fillStyle = lg(c, 0, 0, 0, H, [
    [0, "#162758"],
    [1, "#0d183a"],
  ]);
  c.fillRect(0, 0, sb, H);
  for (let i = 0; i < 4; i++) {
    c.fillStyle = i === 0 ? hi : "rgba(255,255,255,.24)";
    rr(c, 9, 14 + i * 22, 14, 14, 4);
    c.fill();
  }

  const mx = sb,
    mw = W - sb;
  c.save();
  c.beginPath();
  c.rect(mx, 0, mw, H);
  c.clip();
  c.translate(0, -scrollY);

  // 상단 헤더 바
  c.fillStyle = lg(c, mx, 0, mx + mw, 34, [
    [0, accent],
    [1, "#15275e"],
  ]);
  c.fillRect(mx, 0, mw, 34);
  T(c, title, mx + 12, 22, 11.5, "#f3f6ff", 700);
  T(c, "LIVE · 72%", mx + mw - 12, 21, 8, hi, 700, "right", MONO);

  // 3개 요약 지표 카드
  const stats = [
    ["방문", "1,284", "+12%"],
    ["주문", "342", "+8%"],
    ["전환", "4.8%", "+1.2%"],
  ];
  const gap = 6,
    cw = (mw - 20 - gap * 2) / 3,
    cy = 42;
  stats.forEach(([l, v, b], i) => {
    const cx = mx + 10 + i * (cw + gap);
    rr(c, cx, cy, cw, 38, 6);
    c.fillStyle = "#ffffff";
    c.fill();
    T(c, l, cx + 6, cy + 12, 7.5, "#4a5d99", 600);
    T(c, v, cx + 6, cy + 27, 11.5, "#12204d", 700, "left", MONO);
    T(c, b, cx + cw - 5, cy + 34, 7.2, accent2, 700, "right", MONO);
  });

  // 주간 막대 차트 카드
  const by = cy + 44,
    bh = 56;
  rr(c, mx + 10, by, mw - 20, bh, 6);
  c.fillStyle = "#ffffff";
  c.fill();
  T(c, "일별 추이", mx + 17, by + 13, 7.5, "#4a5d99", 600);
  const bars = [0.42, 0.62, 0.52, 0.8, 0.68, 0.94, 0.78],
    bw = (mw - 38) / 7;
  bars.forEach((v, i) => {
    const hh = 34 * v;
    c.fillStyle = lg(c, 0, by + bh - 7 - hh, 0, by + bh - 7, [
      [0, accent2],
      [1, accent],
    ]);
    rr(c, mx + 18 + i * bw + 2, by + bh - 7 - hh, bw - 5, hh, 2.5);
    c.fill();
  });

  // 스크롤 시 나타나는 하단 주문 내역 리스트
  const rows = [
    "주문 #1042 엔터프라이즈 결제 완료",
    "주문 #1041 프로 플랜 연간 구독",
    "주문 #1040 팀 워크스페이스 추가",
    "주문 #1039 클라우드 스토리지 갱신",
  ];
  rows.forEach((r, i) => {
    const ry = by + bh + 6 + i * 26;
    rr(c, mx + 10, ry, mw - 20, 22, 5);
    c.fillStyle = "#ffffff";
    c.fill();
    c.fillStyle = i % 2 === 0 ? accent2 : hi;
    c.beginPath();
    c.arc(mx + 20, ry + 11, 4, 0, Math.PI * 2);
    c.fill();
    T(c, r, mx + 30, ry + 14, 8, "#12204d", 600);
  });

  c.restore();
  return k;
}

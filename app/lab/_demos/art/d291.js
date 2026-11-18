/* eslint-disable */
// @ts-nocheck
import { seg, lerp, E, el, rr } from "./helpers.js";
import {
  T,
  lg,
  mk,
  MONO,
  grainTile,
  makeBodyMesh,
  makeCamera,
  drawExtrudedDevice,
  drawFloatingCard3D,
  drawFloorReflectionAndShadow,
  drawFilmAndStages,
  makeCardTex,
} from "./shared/device3d.js";

const PAL = {
  bg0: "#1d3784",
  bg1: "#132458",
  ink: "#f3f6ff",
  muted: "#aebcf0",
  accent: "#ffd166",
  accent2: "#7fe0ff",
  line: "rgba(243,246,255,.3)",
};

// 스크롤 시연용 긴 세로 화면 텍스처 (2x 고해상도)
function makeTallScrollTex(mobile = false) {
  if (mobile) {
    const W = 98,
      H = 380;
    const k = mk(W * 2, H * 2),
      c = k.getContext("2d");
    c.scale(2, 2);
    c.fillStyle = lg(c, 0, 0, W, H, [
      [0, "#f3f6ff"],
      [1, "#d5e0fc"],
    ]);
    c.fillRect(0, 0, W, H);
    c.fillStyle = lg(c, 0, 0, W, 52, [
      [0, "#1f3a8a"],
      [1, "#172a63"],
    ]);
    c.fillRect(0, 0, W, 52);
    T(c, "09:41", 10, 14, 7.5, "#aebcf0", 600, "left", MONO);
    T(c, "이번 주 요약", 10, 38, 13, "#f3f6ff", 700);

    const stats = [
      ["방문", "1,284", "+12%"],
      ["주문", "342", "+8%"],
    ];
    stats.forEach(([l, v, b], i) => {
      const cx = 8 + i * 43;
      rr(c, cx, 60, 39, 42, 7);
      c.fillStyle = "#ffffff";
      c.fill();
      T(c, l, cx + 6, 73, 7.5, "#4a5d99", 600);
      T(c, v, cx + 6, 88, 10.5, "#12204d", 700, "left", MONO);
      T(c, b, cx + 34, 97, 7, "#2563eb", 700, "right", MONO);
    });

    // 주간 차트
    rr(c, 8, 110, W - 16, 66, 7);
    c.fillStyle = "#ffffff";
    c.fill();
    T(c, "주간 매출 추이", 14, 124, 7.5, "#4a5d99", 600);
    const bars = [0.42, 0.65, 0.5, 0.82, 0.7, 0.95, 0.78],
      bw = (W - 28) / 7;
    bars.forEach((v, i) => {
      const hh = 38 * v;
      c.fillStyle = lg(c, 0, 168 - hh, 0, 168, [
        [0, "#2f86d6"],
        [1, "#1f3a8a"],
      ]);
      rr(c, 14 + i * bw + 1, 168 - hh, bw - 3, hh, 2);
      c.fill();
    });

    // 스크롤 시 올라오는 하단 카드 목록
    const rows = [
      ["#1042 결제", "+₩128,000", "#2563eb"],
      ["#1041 배송", "출고 완료", "#10b981"],
      ["#1040 구독", "연간 플랜", "#f59e0b"],
      ["#1039 정산", "+₩840,000", "#2563eb"],
      ["#1038 승인", "팀 워크스페이스", "#6366f1"],
    ];
    rows.forEach(([title, sub, col], i) => {
      const ry = 184 + i * 34;
      rr(c, 8, ry, W - 16, 28, 6);
      c.fillStyle = "#ffffff";
      c.fill();
      c.fillStyle = col;
      c.beginPath();
      c.arc(17, ry + 14, 4, 0, Math.PI * 2);
      c.fill();
      T(c, title, 25, ry + 13, 8, "#12204d", 700);
      T(c, sub, 25, ry + 23, 7, "#4a5d99", 500, "left", MONO);
    });
    return { canvas: k, viewW: W * 2, viewH: 212 * 2, maxScroll: 140 };
  }

  // 노트북 와이드 대시보드 스크롤 텍스처
  const W = 228,
    H = 290;
  const k = mk(W * 2, H * 2),
    c = k.getContext("2d");
  c.scale(2, 2);
  c.fillStyle = "#e8eefc";
  c.fillRect(0, 0, W, H);

  const sb = 30;
  c.fillStyle = lg(c, 0, 0, 0, H, [
    [0, "#162758"],
    [1, "#0d183a"],
  ]);
  c.fillRect(0, 0, sb, H);
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i === 0 ? "#ffd166" : "rgba(255,255,255,.24)";
    rr(c, 8, 14 + i * 22, 14, 14, 4);
    c.fill();
  }

  const mx = sb,
    mw = W - sb;
  c.fillStyle = lg(c, mx, 0, mx + mw, 34, [
    [0, "#1f3a8a"],
    [1, "#15275e"],
  ]);
  c.fillRect(mx, 0, mw, 34);
  T(c, "이번 주 요약 · 실시간 대시보드", mx + 12, 22, 11, "#f3f6ff", 700);

  const stats = [
    ["방문", "1,284", "+12%"],
    ["주문", "342", "+8%"],
    ["환불", "8", "-2%"],
  ];
  const gap = 6,
    cw = (mw - 20 - gap * 2) / 3;
  stats.forEach(([l, v, b], i) => {
    const cx = mx + 10 + i * (cw + gap);
    rr(c, cx, 42, cw, 38, 6);
    c.fillStyle = "#ffffff";
    c.fill();
    T(c, l, cx + 6, 54, 7.5, "#4a5d99", 600);
    T(c, v, cx + 6, 70, 11.5, "#12204d", 700, "left", MONO);
    T(c, b, cx + cw - 5, 76, 7.2, "#2f86d6", 700, "right", MONO);
  });

  rr(c, mx + 10, 86, mw - 20, 56, 6);
  c.fillStyle = "#ffffff";
  c.fill();
  T(c, "일별 매출 추이", mx + 17, 99, 7.5, "#4a5d99", 600);
  const bars = [0.42, 0.62, 0.52, 0.8, 0.68, 0.94, 0.78],
    bw = (mw - 38) / 7;
  bars.forEach((v, i) => {
    const hh = 34 * v;
    c.fillStyle = lg(c, 0, 136 - hh, 0, 136, [
      [0, "#2f86d6"],
      [1, "#1f3a8a"],
    ]);
    rr(c, mx + 18 + i * bw + 2, 136 - hh, bw - 5, hh, 2.5);
    c.fill();
  });

  const rows = [
    ["주문 #1042 엔터프라이즈 결제", "+₩1,280,000", "#2563eb"],
    ["주문 #1041 프로 연간 구독", "+₩420,000", "#10b981"],
    ["주문 #1040 팀 워크스페이스", "+₩240,000", "#f59e0b"],
    ["주문 #1039 클라우드 백업", "+₩96,000", "#6366f1"],
    ["주문 #1038 신규 온보딩", "+₩310,000", "#2563eb"],
  ];
  rows.forEach(([r, amt, col], i) => {
    const ry = 148 + i * 26;
    rr(c, mx + 10, ry, mw - 20, 22, 5);
    c.fillStyle = "#ffffff";
    c.fill();
    c.fillStyle = col;
    c.beginPath();
    c.arc(mx + 20, ry + 11, 4, 0, Math.PI * 2);
    c.fill();
    T(c, r, mx + 30, ry + 14, 8, "#12204d", 600);
    T(c, amt, mx + mw - 16, ry + 14, 7.8, "#1f3a8a", 700, "right", MONO);
  });

  return { canvas: k, viewW: W * 2, viewH: 142 * 2, maxScroll: 124 };
}

export function createDemo(opts = {}) {
  const { mobile = false, speedScale = 1.0 } = opts;

  const W = mobile ? 112 : 240,
    H = mobile ? 226 : 154,
    R = mobile ? 20 : 10,
    BZ = mobile ? 7 : 6;
  const CX = 350,
    CY = 162,
    PERSP = 700,
    ROT = 26;

  return {
    dur: 5.4,
    rest: 3.8,
    noCompare: false,
    levels: 4,
    mount(sp) {
      const cv = el("canvas", null, sp);
      cv.width = 1280;
      cv.height = 720;
      cv.style.cssText = "position:absolute;left:0;top:0;width:640px;height:360px";
      const rc = mk(1280, 720);
      return {
        c: cv.getContext("2d"),
        rc,
        rcx: rc.getContext("2d"),
        grain: grainTile(37),
        scrollData: makeTallScrollTex(mobile),
        cards: [
          makeCardTex({ kind: "light", label: "주문 #1042", val: "1.28M", badge: "결제완료" }),
          makeCardTex({ kind: "dark", label: "실시간 피드", sub: "새 내역 5건 스크롤됨", badge: "LIVE" }),
        ],
        mesh: makeBodyMesh(W, H, R, BZ),
        baseMesh: makeBodyMesh(264, 10, 4, 1.5),
      };
    },
    render(s, t, a, lv) {
      const L = !a ? 0 : lv == null ? 4 : lv; // 1=정면 정지, 2=+회전 원근·내부 스크롤, 3=+두께·유리 빛, 4=+바닥 반사·팝아웃 카드
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";

      c.fillStyle = lg(c, 0, 0, 0, 360, [
        [0, PAL.bg0],
        [1, PAL.bg1],
      ]);
      c.fillRect(0, 0, 640, 360);
      const gl = c.createRadialGradient(340, 140, 10, 340, 140, 290);
      gl.addColorStop(0, "rgba(127,224,255,.22)");
      gl.addColorStop(1, "rgba(127,224,255,0)");
      c.fillStyle = gl;
      c.fillRect(0, 0, 640, 360);

      const rot = L >= 2;
      const yaw = rot
        ? t < 3.1
          ? lerp(-ROT, ROT * 0.85, E.inOutC(seg(t, 0.25, 3.1)))
          : lerp(ROT * 0.85, -18, E.outC(seg(t, 3.1, 4.6)))
        : 0;
      const pitch = rot ? 9 : 0;
      const zoom = L >= 4 ? 1 + 0.05 * E.inOutC(seg(t, 0, 4.8)) : 1;
      const D = L >= 3 ? 10 : rot ? 1.5 : 0;

      // 2단계 이상에서 3D 원근 화면 내부가 부드럽게 아래로 스크롤됨
      const scDur = 2.6 / speedScale;
      const scProg = rot ? E.inOutC(seg(t, 0.7, 0.7 + scDur)) : 0;
      const scrollPx = scProg * s.scrollData.maxScroll;

      const cam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP, zoom });
      const baseCam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP, zoom, oy: H / 2 + 5, oz: -4 });
      const fy = (mobile ? cam.proj(0, H / 2, 0)[1] : baseCam.proj(0, 5, 0)[1]) + 2;

      const drawScene = (g) => {
        g.save();
        drawExtrudedDevice(g, s.mesh, cam, {
          depth: D,
          tex: s.scrollData.canvas,
          srcRect: [0, scrollPx * 2, s.scrollData.viewW, s.scrollData.viewH],
          gx: mobile ? 6 : 8,
          gy: mobile ? 12 : 7,
          glare: L >= 3,
          glarePos: (-yaw / ROT) * 0.5 + 0.5,
          glareAlpha: 0.22,
          cameraHole: true,
        });

        if (!mobile) {
          drawExtrudedDevice(g, s.baseMesh, baseCam, {
            depth: D * 1.2,
            tex: null,
            glare: false,
            cameraHole: false,
            bezelCol: "#8a9cd4",
            backFill: "#9eb0e5",
            rimStops: [
              [0, "#c8d6fc"],
              [0.5, "#6c80bd"],
              [1, "#27376e"],
            ],
          });
        }

        if (L >= 4) {
          const zf = -D / 2;
          const px0 = mobile ? 66 : 104,
            px1 = mobile ? -68 : -106;
          [
            [0, px0, -44, -36, 1.3],
            [1, px1, 44, -58, 1.75],
          ].forEach(([k, px, py, pz, d0]) => {
            const q = E.outBack(seg(t, d0, d0 + 0.7)),
              al = Math.min(1, seg(t, d0, d0 + 0.35));
            if (al <= 0) return;
            drawFloatingCard3D(g, s.cards[k], cam, {
              px,
              py,
              pz: lerp(zf - 2, pz, q),
              w: 104 * lerp(0.7, 1, q),
              h: 45 * lerp(0.7, 1, q),
              alpha: al,
              castShadowZ: zf - 0.5,
            });
          });
        }
        g.restore();
      };

      if (L >= 4) {
        const half = Math.abs(cam.cy_) * (W / 2) + Math.abs(cam.sy_) * (D / 2) + 22;
        drawFloorReflectionAndShadow(c, s.rcx, s.rc, drawScene, CX, fy, half, 0.33);
      }
      drawScene(c);

      const names = ["연출 전", "평면", "원근 스크롤", "두께 빛", "반사 카드"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

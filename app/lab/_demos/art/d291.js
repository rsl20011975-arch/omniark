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
  bg0: "#17326e",
  bg1: "#0c1b3d",
  ink: "#f3f6ff",
  muted: "#a3b8e8",
  accent: "#ffd166",
  accent2: "#7fe0ff",
  line: "rgba(243,246,255,.28)",
};

// 고정 상단 브라우저 바 + 우측 실시간 스크롤바 + 내부 클리핑 스크롤 뷰포트 렌더링
function renderViewportTex(targetCanvas, scrollY, clickRip, mobile = false) {
  const c = targetCanvas.getContext("2d");
  c.setTransform(2, 0, 0, 2, 0, 0);

  if (mobile) {
    const W = 98,
      H = 212;
    c.fillStyle = "#e8effd";
    c.fillRect(0, 0, W, H);

    // 스크롤되는 내부 본문 영역 (상단 고정 헤더 아래 y=36..212)
    c.save();
    c.beginPath();
    c.rect(0, 36, W, H - 36);
    c.clip();
    c.translate(0, -scrollY);

    const stats = [
      ["방문", "1,284", "+12%"],
      ["주문", "342", "+8%"],
    ];
    stats.forEach(([l, v, b], i) => {
      const cx = 7 + i * 43;
      rr(c, cx, 42, 40, 40, 6);
      c.fillStyle = "#ffffff";
      c.fill();
      T(c, l, cx + 6, 54, 7.2, "#4a5d99", 600);
      T(c, v, cx + 6, 68, 10, "#12204d", 700, "left", MONO);
      T(c, b, cx + 35, 77, 6.8, "#2563eb", 700, "right", MONO);
    });

    rr(c, 7, 88, W - 16, 62, 6);
    c.fillStyle = "#ffffff";
    c.fill();
    T(c, "일별 매출 추이", 13, 101, 7.2, "#4a5d99", 600);
    const bars = [0.42, 0.65, 0.5, 0.82, 0.7, 0.95, 0.78],
      bw = (W - 28) / 7;
    bars.forEach((v, i) => {
      const hh = 34 * v;
      c.fillStyle = lg(c, 0, 143 - hh, 0, 143, [
        [0, "#2f86d6"],
        [1, "#1f3a8a"],
      ]);
      rr(c, 13 + i * bw + 1, 143 - hh, bw - 3, hh, 2);
      c.fill();
    });

    const rows = [
      ["#1042 결제 완료", "+₩128k", "#2563eb"],
      ["#1041 배송 출발", "출고됨", "#10b981"],
      ["#1040 연간 구독", "+₩420k", "#f59e0b"],
      ["#1039 팀 플랜", "+₩240k", "#6366f1"],
      ["#1038 정산 승인", "+₩840k", "#2563eb"],
    ];
    rows.forEach(([title, sub, col], i) => {
      const ry = 156 + i * 32;
      rr(c, 7, ry, W - 16, 26, 6);
      c.fillStyle = i === 1 && clickRip > 0 ? "#dbeafe" : "#ffffff";
      c.fill();
      if (i === 1 && clickRip > 0) {
        c.strokeStyle = "#2563eb";
        c.lineWidth = 1;
        c.stroke();
      }
      c.fillStyle = col;
      c.beginPath();
      c.arc(15, ry + 13, 3.8, 0, Math.PI * 2);
      c.fill();
      T(c, title, 23, ry + 12, 7.5, "#12204d", 700);
      T(c, sub, 23, ry + 21, 6.8, "#2563eb", 600, "left", MONO);
    });
    c.restore();

    // 상단 고정 앱 헤더 (스크롤해도 항상 상단에 고정됨!)
    c.fillStyle = lg(c, 0, 0, W, 36, [
      [0, "#1f3a8a"],
      [1, "#15275e"],
    ]);
    c.fillRect(0, 0, W, 36);
    T(c, "09:41", 9, 13, 7, "#aebcf0", 600, "left", MONO);
    T(c, "실시간 매출 피드", 9, 28, 10.5, "#ffffff", 700);

    // 우측 스크롤바 트랙 및 썸(Thumb)
    rr(c, W - 4.5, 40, 2.5, H - 46, 1.2);
    c.fillStyle = "rgba(31,58,138,.12)";
    c.fill();
    const thumbY = 40 + (scrollY / 110) * (H - 82);
    rr(c, W - 4.5, thumbY, 2.5, 34, 1.2);
    c.fillStyle = "#2563eb";
    c.fill();
    return;
  }

  // 노트북 와이드 브라우저 뷰포트 (232 x 142)
  const W = 232,
    H = 142;
  c.fillStyle = "#e8eefc";
  c.fillRect(0, 0, W, H);

  // 좌측 고정 사이드바
  const sb = 30;
  c.fillStyle = lg(c, 0, 0, 0, H, [
    [0, "#142454"],
    [1, "#0b1536"],
  ]);
  c.fillRect(0, 0, sb, H);
  for (let i = 0; i < 4; i++) {
    c.fillStyle = i === 0 ? "#ffd166" : "rgba(255,255,255,.22)";
    rr(c, 8, 26 + i * 22, 14, 14, 4);
    c.fill();
  }

  const mx = sb,
    mw = W - sb;

  // 스크롤되는 메인 대시보드 영역 (상단 고정 브라우저 바 y=22 아래에서만 스크롤!)
  c.save();
  c.beginPath();
  c.rect(mx, 22, mw, H - 22);
  c.clip();
  c.translate(0, -scrollY);

  const stats = [
    ["방문", "1,284", "+12%"],
    ["주문", "342", "+8%"],
    ["전환", "4.82%", "+1.2%"],
  ];
  const gap = 5,
    cw = (mw - 22 - gap * 2) / 3;
  stats.forEach(([l, v, b], i) => {
    const cx = mx + 8 + i * (cw + gap);
    rr(c, cx, 28, cw, 36, 5.5);
    c.fillStyle = "#ffffff";
    c.fill();
    T(c, l, cx + 6, 39, 7, "#4a5d99", 600);
    T(c, v, cx + 6, 54, 11, "#12204d", 700, "left", MONO);
    T(c, b, cx + cw - 5, 59, 6.8, "#2563eb", 700, "right", MONO);
  });

  // 주간 매출 막대 차트
  rr(c, mx + 8, 70, mw - 22, 54, 6);
  c.fillStyle = "#ffffff";
  c.fill();
  T(c, "일별 매출 추이 (₩48,920,000)", mx + 15, 82, 7.2, "#4a5d99", 600);
  const bars = [0.42, 0.62, 0.52, 0.8, 0.68, 0.95, 0.78],
    bw = (mw - 38) / 7;
  bars.forEach((v, i) => {
    const hh = 32 * v;
    c.fillStyle = lg(c, 0, 118 - hh, 0, 118, [
      [0, "#38bdf8"],
      [1, "#1f3a8a"],
    ]);
    rr(c, mx + 16 + i * bw + 2, 118 - hh, bw - 5, hh, 2.2);
    c.fill();
  });

  // 스크롤 시 아래에서 올라오는 실시간 주문 내역 리스트
  const rows = [
    ["주문 #1042 엔터프라이즈 결제", "+₩1,280,000", "#2563eb"],
    ["주문 #1041 프로 연간 구독", "+₩420,000", "#10b981"],
    ["주문 #1040 팀 워크스페이스", "+₩240,000", "#f59e0b"],
    ["주문 #1039 클라우드 백업", "+₩96,000", "#6366f1"],
  ];
  rows.forEach(([r, amt, col], i) => {
    const ry = 130 + i * 24;
    const isHit = i === 0 && clickRip > 0;
    rr(c, mx + 8, ry, mw - 22, 20, 5);
    c.fillStyle = isHit ? "#dbeafe" : "#ffffff";
    c.fill();
    if (isHit) {
      c.strokeStyle = "#2563eb";
      c.lineWidth = 1;
      c.stroke();
    }
    c.fillStyle = col;
    c.beginPath();
    c.arc(mx + 17, ry + 10, 3.8, 0, Math.PI * 2);
    c.fill();
    T(c, r, mx + 26, ry + 13, 7.6, "#12204d", 600);
    T(c, amt, mx + mw - 20, ry + 13, 7.5, "#1f3a8a", 700, "right", MONO);
  });
  c.restore();

  // 상단 고정(Sticky) 브라우저 크롬 바
  c.fillStyle = lg(c, 0, 0, W, 22, [
    [0, "#1c3378"],
    [1, "#132459"],
  ]);
  c.fillRect(0, 0, W, 22);
  [
    ["#ff5f56", 9],
    ["#ffbd2e", 16],
    ["#27c93f", 23],
  ].forEach(([col, x]) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, 11, 2.3, 0, Math.PI * 2);
    c.fill();
  });
  rr(c, 36, 4.5, 134, 13, 6.5);
  c.fillStyle = "rgba(255,255,255,.12)";
  c.fill();
  T(c, "omniark.co/studio-analytics", 44, 13.5, 6.8, "#dbeafe", 500, "left", MONO);
  T(c, "SCROLL · LIVE", W - 8, 13.5, 6.8, "#ffd166", 700, "right", MONO);

  // 우측 실시간 스크롤바 트랙 및 이동하는 썸(Thumb)
  rr(c, W - 5, 26, 3, H - 30, 1.5);
  c.fillStyle = "rgba(31,58,138,.15)";
  c.fill();
  const thumbY = 26 + (scrollY / 92) * (H - 64);
  rr(c, W - 5, thumbY, 3, 32, 1.5);
  c.fillStyle = "#2563eb";
  c.fill();

  // 4단계: 화면 내부 인터랙션 커서 및 클릭 파동(Ripple)
  if (clickRip > 0) {
    const cxCur = mx + 124,
      cyCur = 92;
    c.save();
    c.strokeStyle = `rgba(37,99,235,${(1 - clickRip) * 0.85})`;
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(cxCur, cyCur, 3 + clickRip * 16, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = "#ff9b4a";
    c.beginPath();
    c.arc(cxCur, cyCur, 4, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#ffffff";
    c.lineWidth = 1.2;
    c.stroke();
    c.restore();
  }
}

export function createDemo(opts = {}) {
  const { mobile = false, speedScale = 1.0 } = opts;

  const W = mobile ? 112 : 244,
    H = mobile ? 226 : 154,
    R = mobile ? 20 : 10,
    BZ = mobile ? 7 : 6;
  const CX = 348,
    CY = 160,
    PERSP = 700,
    ROT = 25;

  return {
    dur: 5.4,
    rest: 4.0,
    noCompare: false,
    levels: 4,
    mount(sp) {
      const cv = el("canvas", null, sp);
      cv.width = 1280;
      cv.height = 720;
      cv.style.cssText = "position:absolute;left:0;top:0;width:640px;height:360px";
      const rc = mk(1280, 720);
      const vpTex = mk(mobile ? 98 * 2 : 232 * 2, mobile ? 212 * 2 : 142 * 2);
      return {
        c: cv.getContext("2d"),
        rc,
        rcx: rc.getContext("2d"),
        grain: grainTile(37),
        vpTex,
        card: makeCardTex({ kind: "light", label: "주문 #1042 승인", val: "₩1.28M", badge: "+24%" }),
        mesh: makeBodyMesh(W, H, R, BZ),
        baseMesh: makeBodyMesh(266, 10, 4, 1.5),
      };
    },
    render(s, t, a, lv) {
      const L = !a ? 0 : lv == null ? 4 : lv; // 1=정면 정지, 2=+3D 원근·내부 스크롤, 3=+두께·유리 빛, 4=+커서 클릭·반사·콜아웃
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";

      c.fillStyle = lg(c, 0, 0, 0, 360, [
        [0, PAL.bg0],
        [1, PAL.bg1],
      ]);
      c.fillRect(0, 0, 640, 360);
      const gl = c.createRadialGradient(344, 138, 10, 344, 138, 295);
      gl.addColorStop(0, "rgba(127,224,255,.22)");
      gl.addColorStop(1, "rgba(127,224,255,0)");
      c.fillStyle = gl;
      c.fillRect(0, 0, 640, 360);

      const rot = L >= 2;
      const yaw = rot
        ? t < 3.1
          ? lerp(-ROT, ROT * 0.8, E.inOutC(seg(t, 0.25, 3.1)))
          : lerp(ROT * 0.8, -18, E.outC(seg(t, 3.1, 4.6)))
        : 0;
      const pitch = rot ? 9 : 0;
      const zoom = L >= 4 ? 1 + 0.05 * E.inOutC(seg(t, 0, 4.8)) : 1;
      const D = L >= 3 ? 10 : rot ? 1.5 : 0;

      // 상단 고정 헤더는 그대로 두고 내부 본문과 우측 스크롤바만 부드럽게 스크롤
      const scDur = 2.4 / speedScale;
      const scProg = rot ? E.inOutC(seg(t, 0.55, 0.55 + scDur)) : 0;
      const maxSc = mobile ? 108 : 88;
      const scrollY = scProg * maxSc;
      const clickRip = L >= 4 && t > 2.2 ? ((t - 2.2) % 1.4) / 1.4 : 0;

      renderViewportTex(s.vpTex, scrollY, clickRip, mobile);

      const cam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP, zoom });
      const baseCam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP, zoom, oy: H / 2 + 5, oz: -4 });
      const fy = (mobile ? cam.proj(0, H / 2, 0)[1] : baseCam.proj(0, 5, 0)[1]) + 2;

      const drawScene = (g) => {
        g.save();
        drawExtrudedDevice(g, s.mesh, cam, {
          depth: D,
          tex: s.vpTex,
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

        // 화면 중앙 스크롤을 가리지 않도록 우상단 바깥쪽으로 1개의 클릭 콜아웃 카드만 팝아웃
        if (L >= 4) {
          const zf = -D / 2;
          const q = E.outBack(seg(t, 2.2, 2.9)),
            al = Math.min(1, seg(t, 2.2, 2.55));
          if (al > 0) {
            drawFloatingCard3D(g, s.card, cam, {
              px: mobile ? 68 : 114,
              py: -46,
              pz: lerp(zf - 2, -40, q),
              w: 102 * lerp(0.7, 1, q),
              h: 44 * lerp(0.7, 1, q),
              alpha: al,
              castShadowZ: zf - 0.5,
            });
          }
        }
        g.restore();
      };

      if (L >= 4) {
        const half = Math.abs(cam.cy_) * (W / 2) + Math.abs(cam.sy_) * (D / 2) + 22;
        drawFloorReflectionAndShadow(c, s.rcx, s.rc, drawScene, CX, fy, half, 0.32);
      }
      drawScene(c);

      const names = ["연출 전", "평면", "원근 스크롤", "두께 빛", "반사 카드"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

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
  bg0: "#132358",
  bg1: "#08102b",
  ink: "#f3f6ff",
  muted: "#9eb0e5",
  accent: "#ffd166",
  accent2: "#7fe0ff",
  line: "rgba(243,246,255,.28)",
};

function makeProLaptopScreenTex() {
  const W = 250,
    H = 152;
  const k = mk(W * 2, H * 2),
    c = k.getContext("2d");
  c.scale(2, 2);

  // 딥 다크 프로 스튜디오 OS 배경
  c.fillStyle = lg(c, 0, 0, W, H, [
    [0, "#0f1e4a"],
    [1, "#081029"],
  ]);
  c.fillRect(0, 0, W, H);

  // 상단 메뉴바
  c.fillStyle = "rgba(255,255,255,.07)";
  c.fillRect(0, 0, W, 14);
  [
    ["#ff5f56", 9],
    ["#ffbd2e", 16],
    ["#27c93f", 23],
  ].forEach(([col, x]) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, 7, 2.2, 0, Math.PI * 2);
    c.fill();
  });
  T(c, "OMNI STUDIO PRO", 32, 10, 6.5, "#dbe6ff", 700);
  T(c, "09:41  LIVE", W - 8, 10, 6.5, "#7fe0ff", 600, "right", MONO);

  // 좌측 글래스 사이드바
  c.fillStyle = "rgba(255,255,255,.05)";
  rr(c, 6, 19, 44, H - 25, 6);
  c.fill();
  ["대시보드", "매출분석", "구독관리", "클라우드"].forEach((lbl, i) => {
    if (i === 0) {
      rr(c, 9, 24 + i * 20, 38, 15, 4);
      c.fillStyle = "#2563eb";
      c.fill();
    }
    T(c, lbl, 14, 34 + i * 20, 6.8, i === 0 ? "#ffffff" : "#8ea2db", i === 0 ? 700 : 500);
  });

  // 메인 히어로 차트 패널
  const mx = 56,
    mw = W - 62;
  rr(c, mx, 19, mw, 76, 7);
  c.fillStyle = lg(c, mx, 19, mx, 95, [
    [0, "#172b69"],
    [1, "#0f1d47"],
  ]);
  c.fill();
  c.strokeStyle = "rgba(127,224,255,.22)";
  c.lineWidth = 0.8;
  c.stroke();

  T(c, "이번 주 실시간 매출 추이", mx + 10, 32, 8, "#9eb0e5", 600);
  T(c, "₩48,920,000", mx + 10, 48, 13.5, "#ffffff", 700, "left", MONO);
  rr(c, mx + mw - 42, 24, 34, 14, 7);
  c.fillStyle = "rgba(16,185,129,.22)";
  c.fill();
  T(c, "+18.4%", mx + mw - 25, 34, 7, "#34d399", 700, "center", MONO);

  // 에이리어 스파크 곡선
  const pts = [
    [mx + 10, 82],
    [mx + 38, 72],
    [mx + 66, 76],
    [mx + 96, 58],
    [mx + 126, 63],
    [mx + 154, 44],
    [mx + mw - 10, 38],
  ];
  c.save();
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.lineTo(mx + mw - 10, 89);
  c.lineTo(mx + 10, 89);
  c.closePath();
  c.fillStyle = lg(c, 0, 38, 0, 89, [
    [0, "rgba(56,189,248,.42)"],
    [1, "rgba(56,189,248,0)"],
  ]);
  c.fill();
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = "#38bdf8";
  c.lineWidth = 2;
  c.stroke();
  c.restore();

  // 하단 3개 KPI 카드
  const stats = [
    ["활성 사용자", "12,840", "+12%", "#7fe0ff"],
    ["결제 전환율", "4.82%", "+0.9%", "#ffd166"],
    ["서버 응답", "1.2ms", "99.9%", "#34d399"],
  ];
  const cw = (mw - 10) / 3;
  stats.forEach(([l, v, b, col], i) => {
    const cx = mx + i * (cw + 5);
    rr(c, cx, 100, cw, 45, 6);
    c.fillStyle = "#14255c";
    c.fill();
    c.strokeStyle = "rgba(255,255,255,.1)";
    c.lineWidth = 0.7;
    c.stroke();
    T(c, l, cx + 7, 113, 6.8, "#9eb0e5", 500);
    T(c, v, cx + 7, 129, 10.5, "#ffffff", 700, "left", MONO);
    T(c, b, cx + cw - 6, 139, 6.8, col, 700, "right", MONO);
  });

  return k;
}

function makeKeyboardDeckTex(silver = false) {
  const k = mk(512, 308),
    c = k.getContext("2d");
  c.scale(2, 2);
  const W = 256,
    H = 154;
  c.fillStyle = lg(
    c,
    0,
    0,
    W,
    H,
    silver
      ? [
          [0, "#e2e9fa"],
          [0.5, "#c5d2ef"],
          [1, "#9fb1dc"],
        ]
      : [
          [0, "#2c3d75"],
          [0.5, "#1d2a57"],
          [1, "#131c3d"],
        ]
  );
  c.fillRect(0, 0, W, H);

  // 좌·우 스피커 타공 그릴
  c.fillStyle = silver ? "rgba(20,32,68,.25)" : "rgba(0,0,0,.35)";
  for (let y = 18; y < 86; y += 4) {
    for (let x = 8; x <= 14; x += 3) {
      c.fillRect(x, y, 1.3, 1.3);
      c.fillRect(W - x - 1.3, y, 1.3, 1.3);
    }
  }

  // 키보드 웰 (힌지 쪽 상단)
  rr(c, 20, 12, W - 40, 80, 5);
  c.fillStyle = silver ? "#152044" : "#070c1f";
  c.fill();
  c.strokeStyle = "rgba(255,255,255,.15)";
  c.lineWidth = 0.7;
  c.stroke();

  // 백라이트 키캡 그리드
  const cols = 13,
    rows = 5,
    kw = (W - 48) / cols,
    kh = 72 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      // 스페이스바 병합 표현
      if (r === 4 && col >= 4 && col <= 8) {
        if (col === 4) {
          rr(c, 24 + col * kw + 1, 16 + r * kh + 1, kw * 5 - 2.2, kh - 2.2, 2);
          c.fillStyle = "#141e42";
          c.fill();
          c.strokeStyle = "rgba(127,224,255,.32)";
          c.lineWidth = 0.55;
          c.stroke();
        }
        continue;
      }
      const kx = 24 + col * kw + 1,
        ky = 16 + r * kh + 1;
      rr(c, kx, ky, kw - 2.2, kh - 2.2, 1.8);
      c.fillStyle = "#121b3d";
      c.fill();
      c.strokeStyle = "rgba(127,224,255,.28)";
      c.lineWidth = 0.5;
      c.stroke();
    }
  }

  // 전면 포스 터치 트랙패드 (카메라에 가까운 하단)
  rr(c, W / 2 - 42, 98, 84, 46, 5.5);
  c.fillStyle = silver ? "rgba(25,38,78,.12)" : "rgba(255,255,255,.06)";
  c.fill();
  c.strokeStyle = silver ? "rgba(255,255,255,.45)" : "rgba(127,224,255,.25)";
  c.lineWidth = 0.9;
  c.stroke();

  // 앞쪽 상판 오픈용 썸 노치(Thumb Notch) 홈
  rr(c, W / 2 - 20, H - 4, 40, 4, 2);
  c.fillStyle = "rgba(0,0,0,.45)";
  c.fill();

  return k;
}

export function createDemo(opts = {}) {
  const { silver = false, slow = false } = opts;

  const LW = 250,
    LH = 152,
    LR = 10,
    LBZ = 5.5;
  const BW = 256,
    BH = 154,
    BR = 10;
  const CX = 344,
    CY = 156,
    PERSP = 700;

  return {
    dur: 5.4,
    rest: 4.2,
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
        grain: grainTile(17),
        scrTex: makeProLaptopScreenTex(),
        deckTex: makeKeyboardDeckTex(silver),
        card: makeCardTex({ kind: "light", label: "실시간 매출", val: "48.9M", badge: "+18.4%" }),
        lidMesh: makeBodyMesh(LW, LH, LR, LBZ),
        baseMesh: makeBodyMesh(BW, BH, BR, 3.5),
      };
    },
    render(s, t, a, lv) {
      const L = !a ? 0 : lv == null ? 4 : lv; // 1=정면 평면, 2=+3D 리드 오픈·원근, 3=+두께·키보드 반사빛, 4=+바닥 반사·우상단 위젯
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";

      c.fillStyle = lg(c, 0, 0, 0, 360, [
        [0, PAL.bg0],
        [1, PAL.bg1],
      ]);
      c.fillRect(0, 0, 640, 360);
      const gl = c.createRadialGradient(344, 130, 10, 344, 136, 300);
      gl.addColorStop(0, "rgba(127,224,255,.22)");
      gl.addColorStop(1, "rgba(127,224,255,0)");
      c.fillStyle = gl;
      c.fillRect(0, 0, 640, 360);

      const rot = L >= 2;
      const openDur = slow ? 3.1 : 2.0;
      const openQ = rot ? E.inOutC(seg(t, 0.2, 0.2 + openDur)) : 1;

      // 노트북 열림 각도 openDeg:
      // 8° (앞쪽 키보드 위로 거의 닫혀 알루미늄 상판 커버가 보이는 상태) → 102° (뒤쪽 힌지를 축으로 세워져 완전히 열린 상태)
      const openDeg = rot ? lerp(8, 102, openQ) : 90;
      const phiDeg = rot ? 90 - openDeg : 0;

      const yaw = rot
        ? t < 3.1
          ? lerp(-24, 20, E.inOutC(seg(t, 0.2, 3.1)))
          : lerp(20, -16, E.outC(seg(t, 3.1, 4.6)))
        : 0;
      const pitch = rot ? 18 : 0;
      const zoom = L >= 4 ? 1 + 0.05 * E.inOutC(seg(t, 0, 4.8)) : 1;
      const D = L >= 3 ? 8 : rot ? 1.8 : 0;

      // 뒤쪽 힌지 축 위치: 하판 키보드 덱은 이 뒤쪽 힌지(z = +54)에서 카메라 앞쪽(z = -100)으로 뻗어 나온다!
      const hingeY = rot ? 40 : 72;
      const hingeZ = rot ? 54 : 0;

      const rimStops = silver
        ? [
            [0, "#f3f7ff"],
            [0.5, "#94a6d4"],
            [1, "#32447a"],
          ]
        : [
            [0, "#9ab0ea"],
            [0.5, "#314588"],
            [1, "#0d1636"],
          ];
      const sideLight = silver ? [240, 246, 255] : [206, 220, 255];
      const sideDark = silver ? [58, 76, 132] : [18, 30, 74];

      // 1) 하판(Base Keyboard Deck) 3D 카메라: 뒤쪽 힌지(z = +54)에서 앞쪽(z = -100)으로 수평하게 뻗음
      const baseCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        localRot: (lx, ly, lz, isDir) => {
          if (!rot) {
            if (isDir) return [lx, ly, lz];
            return [lx, hingeY + (ly + BH / 2) * 0.05, lz];
          }
          if (isDir) return [lx, lz, -ly];
          const dy = ly + BH / 2;
          return [lx, hingeY + D / 2 + lz, hingeZ - dy];
        },
      });

      // 2) 상판(Display Lid) 3D 카메라: 뒤쪽 힌지를 축으로 앞쪽 키보드 위에서 위로 들려 열림
      const phiRad = (phiDeg * Math.PI) / 180;
      const cPhi = Math.cos(phiRad),
        sPhi = Math.sin(phiRad);
      const lidCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        localRot: (lx, ly, lz, isDir) => {
          if (isDir) return [lx, ly * cPhi - lz * sPhi, ly * sPhi + lz * cPhi];
          const dy = ly - LH / 2;
          const ry = dy * cPhi - lz * sPhi;
          const rz = dy * sPhi + lz * cPhi;
          return [lx, hingeY + ry, hingeZ + rz];
        },
      });

      const fy = rot ? baseCam.proj(0, BH / 2, D / 2)[1] + 2 : lidCam.proj(0, LH / 2, 0)[1] + 10;

      const drawScene = (g) => {
        g.save();
        // 하판 키보드 덱
        drawExtrudedDevice(g, s.baseMesh, baseCam, {
          depth: D,
          tex: s.deckTex,
          gx: 6,
          gy: 6,
          glare: L >= 3,
          glarePos: 0.5 - yaw / 55,
          glareAlpha: L >= 3 ? 0.24 * openQ : 0, // 상판 화면이 열릴수록 키보드 덱에 푸른 반사광이 맺힘
          cameraHole: false,
          bezelCol: silver ? "#98a9d4" : "#16234d",
          rimStops,
          sideDark,
          sideLight,
        });

        // 상판 디스플레이 리드
        const scrWake = L >= 3 ? Math.min(1, 0.2 + 0.8 * E.outC(seg(openQ, 0.12, 0.82))) : 1;
        drawExtrudedDevice(g, s.lidMesh, lidCam, {
          depth: D * 0.82,
          tex: s.scrTex,
          gx: 8,
          gy: 6,
          glare: L >= 3,
          glarePos: (-yaw / 52) * 0.5 + 0.5,
          glareAlpha: 0.24,
          cameraHole: true,
          rimStops,
          sideDark,
          sideLight,
          screenAlpha: scrWake,
        });

        // 4단계: 화면과 키보드를 가리지 않도록 우상단 모서리 바깥으로 1개의 요약 위젯만 깔끔하게 팝아웃
        if (L >= 4) {
          const d0 = 0.2 + openDur * 0.72;
          const q = E.outBack(seg(t, d0, d0 + 0.7)),
            al = Math.min(1, seg(t, d0, d0 + 0.35));
          if (al > 0) {
            drawFloatingCard3D(g, s.card, lidCam, {
              px: 112,
              py: -42,
              pz: lerp(-D / 2 - 2, -42, q),
              w: 102 * lerp(0.72, 1, q),
              h: 44 * lerp(0.72, 1, q),
              alpha: al,
              castShadowZ: -D / 2 - 0.5,
            });
          }
        }
        g.restore();
      };

      if (L >= 4) {
        drawFloorReflectionAndShadow(c, s.rcx, s.rc, drawScene, CX, fy, 168, 0.3);
      }
      drawScene(c);

      const names = ["연출 전", "평면", "리드 오픈", "두께 빛", "반사 카드"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

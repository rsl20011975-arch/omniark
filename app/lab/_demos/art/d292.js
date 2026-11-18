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
  bg0: "#1e3888",
  bg1: "#14255c",
  ink: "#f3f6ff",
  muted: "#aebcf0",
  accent: "#ffd166",
  accent2: "#7fe0ff",
  line: "rgba(243,246,255,.3)",
};

// 좌·우 두 화면을 가로지르는 파노라마 와이드 한국어 멀티태스킹 UI (2x 고해상도)
function makeFoldablePanoramaTex(hingeCol = "#5ee7ff") {
  const W = 172,
    H = 186;
  const k = mk(W * 2, H * 2),
    c = k.getContext("2d");
  c.scale(2, 2);

  c.fillStyle = lg(c, 0, 0, W, H, [
    [0, "#f3f6ff"],
    [1, "#d3defa"],
  ]);
  c.fillRect(0, 0, W, H);

  // 좌·우를 하나로 잇는 상단 파노라마 헤더
  c.fillStyle = lg(c, 0, 0, W, 38, [
    [0, "#1f3a8a"],
    [0.5, "#2850b8"],
    [1, "#172a63"],
  ]);
  c.fillRect(0, 0, W, 38);
  T(c, "듀얼 워크스페이스", 10, 23, 10.5, "#f3f6ff", 700);
  T(c, "WIDE · 120Hz", W - 10, 22, 7.5, hingeCol, 700, "right", MONO);

  // 좌측 윙: 원형 진행 링 + 요약 타일
  T(c, "오늘의 목표", 10, 54, 9, "#172a63", 700);
  c.lineWidth = 7.5;
  c.lineCap = "round";
  c.strokeStyle = "rgba(31,58,138,.15)";
  c.beginPath();
  c.arc(43, 94, 24, 0, Math.PI * 2);
  c.stroke();
  c.strokeStyle = lg(c, 18, 70, 68, 118, [
    [0, "#1f3a8a"],
    [1, "#2f86d6"],
  ]);
  c.beginPath();
  c.arc(43, 94, 24, -1.5708, -1.5708 + 6.2832 * 0.78);
  c.stroke();
  T(c, "78%", 43, 98, 12, "#172a63", 700, "center", MONO);

  [
    ["걸음", "6,420"],
    ["집중", "5.4h"],
  ].forEach(([a, b], i) => {
    rr(c, 8 + i * 36, 132, 33, 30, 6);
    c.fillStyle = "rgba(31,58,138,.1)";
    c.fill();
    T(c, a, 12 + i * 36, 143, 7, "#3b4c8a", 600);
    T(c, b, 12 + i * 36, 155, 8.5, "#172a63", 700, "left", MONO);
  });

  // 우측 윙: 실시간 분석 막대 차트 + 연속 카드
  rr(c, 92, 46, 72, 66, 7);
  c.fillStyle = "#ffffff";
  c.fill();
  T(c, "주간 생산성", 98, 58, 7.5, "#3b4c8a", 600);
  const bars = [0.45, 0.68, 0.54, 0.85, 0.72, 0.96],
    bw = 60 / 6;
  bars.forEach((v, i) => {
    const hh = 34 * v;
    c.fillStyle = lg(c, 0, 105 - hh, 0, 105, [
      [0, "#2f86d6"],
      [1, "#1f3a8a"],
    ]);
    rr(c, 98 + i * bw + 1, 105 - hh, bw - 3, hh, 2);
    c.fill();
  });

  [
    ["와이드 뷰", "+24%"],
    ["멀티 윈도우", "OK"],
  ].forEach(([t, b], i) => {
    const ry = 118 + i * 24;
    rr(c, 92, ry, 72, 20, 5);
    c.fillStyle = "#ffffff";
    c.fill();
    T(c, t, 97, ry + 13, 6.8, "#172a63", 600);
    T(c, b, 159, ry + 13, 6.8, "#2563eb", 700, "right", MONO);
  });

  // 중앙 힌지 경계를 가로지르는 하단 컨트롤 바
  rr(c, 36, 170, 100, 9, 4.5);
  c.fillStyle = "rgba(31,58,138,.22)";
  c.fill();

  return k;
}

export function createDemo(opts = {}) {
  const { maxOpen = 1.0, hingeCol = "#7fe0ff" } = opts;

  const WW = 96,
    WH = 198,
    WR = 14,
    WBZ = 5;
  const CX = 350,
    CY = 164,
    PERSP = 700,
    ROT = 26;

  return {
    dur: 5.2,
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
        grain: grainTile(41),
        panoTex: makeFoldablePanoramaTex(hingeCol),
        cards: [
          makeCardTex({ kind: "light", label: "화면 확장률", val: "200%", badge: "+WIDE" }),
          makeCardTex({
            kind: "dark",
            label: "듀얼 태스킹",
            sub: "양쪽 화면 연속 동기화",
            badge: "FOLD",
            dotCol: hingeCol,
          }),
        ],
        wingMesh: makeBodyMesh(WW, WH, WR, WBZ),
      };
    },
    render(s, t, a, lv) {
      const L = !a ? 0 : lv == null ? 4 : lv; // 1=정면 평면, 2=+3D 힌지 언폴드·원근, 3=+두께·양면 각도별 빛, 4=+바닥 반사·와이드 카드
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
      const openQ = rot ? E.inOutC(seg(t, 0.25, 2.5)) : 1;
      // 각 윙이 중앙 힌지(x=0)를 기준으로 앞쪽(-Z)으로 접혀 있는 각도 (52도 접힘 → 6도 거의 평평하게 펼쳐짐)
      const targetFold = 6 + (1 - maxOpen) * 28;
      const foldDeg = rot ? lerp(52, targetFold, openQ) : 0;

      const yaw = rot
        ? t < 3.1
          ? lerp(-ROT, ROT, E.inOutC(seg(t, 0.25, 3.1)))
          : lerp(ROT, ROT * 0.65, E.outC(seg(t, 3.1, 4.5)))
        : 0;
      const pitch = rot ? 9 : 0;
      const zoom = L >= 4 ? 1 + 0.06 * E.inOutC(seg(t, 0, 4.6)) : 1;
      const D = L >= 3 ? 9 : rot ? 1.5 : 0;

      const foldRad = (foldDeg * Math.PI) / 180;
      const cf = Math.cos(foldRad),
        sf = Math.sin(foldRad);

      // 좌측 윙: 오른쪽 가장자리(lx = +WW/2)가 힌지(x = -1.5)에 붙어 앞쪽(-Z)으로 foldDeg 회전
      const leftCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        localRot: (lx, ly, lz, isDir) => {
          if (isDir) {
            return [lx * cf + lz * sf, ly, -lx * sf + lz * cf];
          }
          const dx = lx - WW / 2; // 음수 (왼쪽으로 뻗음)
          const rx = dx * cf + lz * sf;
          const rz = dx * sf + lz * cf; // dx < 0 이고 sf > 0 이므로 rz < 0 (카메라 쪽으로 접힘)
          return [-1.2 + rx, ly, rz];
        },
      });

      // 우측 윙: 왼쪽 가장자리(lx = -WW/2)가 힌지(x = +1.5)에 붙어 앞쪽(-Z)으로 foldDeg 회전
      const rightCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        localRot: (lx, ly, lz, isDir) => {
          if (isDir) {
            return [lx * cf - lz * sf, ly, lx * sf + lz * cf];
          }
          const dx = lx + WW / 2; // 양수 (오른쪽으로 뻗음)
          const rx = dx * cf - lz * sf;
          const rz = -dx * sf + lz * cf; // dx > 0 이고 sf > 0 이므로 rz < 0 (카메라 쪽으로 접힘)
          return [1.2 + rx, ly, rz];
        },
      });

      const sceneCam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP, zoom });
      const fy = sceneCam.proj(0, WH / 2, 0)[1] + 2;

      const drawScene = (g) => {
        g.save();
        // 먼 쪽 윙부터 먼저 그려서 3D 깊이 순서 유지
        const leftZ = leftCam.rotv(0, 0, 0)[2],
          rightZ = rightCam.rotv(0, 0, 0)[2];

        const drawLeft = () =>
          drawExtrudedDevice(g, s.wingMesh, leftCam, {
            depth: D,
            tex: s.panoTex,
            srcRect: [0, 0, 172, 372],
            gx: 5,
            gy: 10,
            glare: L >= 3,
            glarePos: (-(yaw - foldDeg) / 50) * 0.5 + 0.5,
            glareAlpha: 0.24,
            cameraHole: false,
          });

        const drawRight = () =>
          drawExtrudedDevice(g, s.wingMesh, rightCam, {
            depth: D,
            tex: s.panoTex,
            srcRect: [172, 0, 172, 372],
            gx: 5,
            gy: 10,
            glare: L >= 3,
            glarePos: (-(yaw + foldDeg) / 50) * 0.5 + 0.5,
            glareAlpha: 0.24,
            cameraHole: true,
          });

        if (leftZ > rightZ) {
          drawLeft();
          drawRight();
        } else {
          drawRight();
          drawLeft();
        }

        // 중앙 3D 금속 힌지 스파인 하이라이트
        if (L >= 2) {
          const hTop = sceneCam.proj(0, -WH / 2 + 2, -D / 2),
            hBot = sceneCam.proj(0, WH / 2 - 2, -D / 2);
          g.save();
          g.strokeStyle = hingeCol;
          g.globalAlpha = 0.65;
          g.lineWidth = 2.2;
          g.beginPath();
          g.moveTo(hTop[0], hTop[1]);
          g.lineTo(hBot[0], hBot[1]);
          g.stroke();
          g.restore();
        }

        if (L >= 4) {
          const zf = -D / 2;
          [
            [0, 82, -58, -42, 1.15],
            [1, -84, 54, -64, 1.55],
          ].forEach(([k, px, py, pz, d0]) => {
            const q = E.outBack(seg(t, d0, d0 + 0.7)),
              al = Math.min(1, seg(t, d0, d0 + 0.35));
            if (al <= 0) return;
            drawFloatingCard3D(g, s.cards[k], sceneCam, {
              px,
              py,
              pz: lerp(zf - 4, pz, q),
              w: 104 * lerp(0.7, 1, q),
              h: 44 * lerp(0.7, 1, q),
              alpha: al,
            });
          });
        }
        g.restore();
      };

      if (L >= 4) {
        const half = Math.abs(sceneCam.cy_) * (WW * cf) + 26;
        drawFloorReflectionAndShadow(c, s.rcx, s.rc, drawScene, CX, fy, half, 0.34);
      }
      drawScene(c);

      const names = ["연출 전", "평면", "힌지 언폴드", "두께 빛", "반사 카드"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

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
  bg0: "#1b2e75",
  bg1: "#0e1842",
  ink: "#f3f6ff",
  muted: "#a5b5eb",
  accent: "#ffd166",
  accent2: "#7fe0ff",
  line: "rgba(243,246,255,.28)",
};

// 중앙 검은 베젤 없이 좌·우 두 윙을 하나로 가로지르는 심리스 플렉서블 OLED 파노라마 UI (2x 고해상도)
function makeSeamlessFoldableTex(hingeCol = "#7fe0ff") {
  const W = 180,
    H = 188;
  const k = mk(W * 2, H * 2),
    c = k.getContext("2d");
  c.scale(2, 2);

  c.fillStyle = lg(c, 0, 0, W, H, [
    [0, "#f4f7ff"],
    [1, "#d6e2fc"],
  ]);
  c.fillRect(0, 0, W, H);

  // 좌·우를 하나로 잇는 상단 파노라마 헤더
  c.fillStyle = lg(c, 0, 0, W, 34, [
    [0, "#1c347e"],
    [0.5, "#2850b8"],
    [1, "#162863"],
  ]);
  c.fillRect(0, 0, W, 34);
  T(c, "듀얼 캔버스 스튜디오", 10, 21, 10.5, "#ffffff", 700);
  T(c, "FOLD · 120Hz", W - 10, 20, 7.2, hingeCol, 700, "right", MONO);

  // 중앙 폴딩 주름(x = W/2)을 가로질러 흐르는 연속 파노라마 에이리어 차트 카드!
  rr(c, 8, 40, W - 16, 62, 8);
  c.fillStyle = "#ffffff";
  c.fill();
  T(c, "와이드 연속 타임라인 · 실시간 매출", 15, 53, 7.5, "#3b4c8a", 600);
  T(c, "₩48,920,000", W - 15, 53, 8.5, "#172a63", 700, "right", MONO);

  const pts = [
    [14, 90],
    [38, 78],
    [62, 83],
    [88, 66], // 중앙 힌지 통과!
    [114, 71],
    [140, 58],
    [W - 14, 54],
  ];
  c.save();
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.lineTo(W - 14, 96);
  c.lineTo(14, 96);
  c.closePath();
  c.fillStyle = lg(c, 0, 54, 0, 96, [
    [0, "rgba(37,99,235,.32)"],
    [1, "rgba(37,99,235,0)"],
  ]);
  c.fill();
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = "#2563eb";
  c.lineWidth = 2.2;
  c.stroke();
  c.restore();

  // 하단 좌측 윙: 원형 달성률 게이지 + 스탯
  rr(c, 8, 108, 78, 60, 8);
  c.fillStyle = "#ffffff";
  c.fill();
  c.lineWidth = 6.5;
  c.lineCap = "round";
  c.strokeStyle = "rgba(31,58,138,.14)";
  c.beginPath();
  c.arc(32, 138, 18, 0, Math.PI * 2);
  c.stroke();
  c.strokeStyle = "#2563eb";
  c.beginPath();
  c.arc(32, 138, 18, -1.57, -1.57 + 6.28 * 0.78);
  c.stroke();
  T(c, "78%", 32, 141, 8.5, "#172a63", 700, "center", MONO);
  T(c, "목표 달성", 55, 133, 7, "#3b4c8a", 600);
  T(c, "12.8k", 55, 146, 9, "#172a63", 700, "left", MONO);

  // 하단 우측 윙: 멀티태스킹 윈도우 카드 2개
  [
    ["와이드 뷰 전환", "+200%", "#2563eb"],
    ["멀티 윈도우 동기화", "ACTIVE", "#10b981"],
  ].forEach(([t, b, col], i) => {
    const ry = 108 + i * 32;
    rr(c, 94, ry, 78, 28, 7);
    c.fillStyle = "#ffffff";
    c.fill();
    c.fillStyle = col;
    c.beginPath();
    c.arc(103, ry + 14, 3.8, 0, Math.PI * 2);
    c.fill();
    T(c, t, 110, ry + 12, 7, "#172a63", 700);
    T(c, b, 110, ry + 22, 6.8, col, 700, "left", MONO);
  });

  // 플렉서블 글래스 중앙 접힘선(Crease) 미세 음영과 하이라이트
  c.fillStyle = lg(c, W / 2 - 4, 0, W / 2 + 4, 0, [
    [0, "rgba(15,23,66,0)"],
    [0.38, "rgba(15,23,66,.14)"],
    [0.62, "rgba(255,255,255,.35)"],
    [1, "rgba(255,255,255,0)"],
  ]);
  c.fillRect(W / 2 - 4, 0, 8, H);

  rr(c, 50, 175, 80, 6, 3);
  c.fillStyle = "rgba(31,58,138,.22)";
  c.fill();

  return k;
}

export function createDemo(opts = {}) {
  const { maxOpen = 1.0, hingeCol = "#7fe0ff" } = opts;

  const WW = 96,
    WH = 200,
    WR = 15,
    WBZ = 5.5;
  const CX = 348,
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
        panoTex: makeSeamlessFoldableTex(hingeCol),
        card: makeCardTex({ kind: "light", label: "화면 확장률", val: "200%", badge: "+WIDE" }),
        // 중앙 힌지 쪽 내부 베젤을 제거한 심리스 폴더블 좌·우 윙 메쉬!
        leftWingMesh: makeBodyMesh(WW, WH, WR, WBZ, 7, "right"),
        rightWingMesh: makeBodyMesh(WW, WH, WR, WBZ, 7, "left"),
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
      const gl = c.createRadialGradient(344, 140, 10, 344, 140, 295);
      gl.addColorStop(0, "rgba(127,224,255,.22)");
      gl.addColorStop(1, "rgba(127,224,255,0)");
      c.fillStyle = gl;
      c.fillRect(0, 0, 640, 360);

      const rot = L >= 2;
      const openQ = rot ? E.inOutC(seg(t, 0.25, 2.5)) : 1;
      const targetFold = 6 + (1 - maxOpen) * 28;
      const foldDeg = rot ? lerp(56, targetFold, openQ) : 0;

      const yaw = rot
        ? t < 3.1
          ? lerp(-ROT, ROT, E.inOutC(seg(t, 0.25, 3.1)))
          : lerp(ROT, ROT * 0.65, E.outC(seg(t, 3.1, 4.5)))
        : 0;
      const pitch = rot ? 9 : 0;
      const zoom = L >= 4 ? 1 + 0.05 * E.inOutC(seg(t, 0, 4.6)) : 1;
      const D = L >= 3 ? 9 : rot ? 1.5 : 0;

      const foldRad = (foldDeg * Math.PI) / 180;
      const cf = Math.cos(foldRad),
        sf = Math.sin(foldRad);

      // 좌·우 두 윙이 x=0 힌지에서 빈틈 없이 맞닿아 펼쳐짐
      const leftCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        localRot: (lx, ly, lz, isDir) => {
          if (isDir) return [lx * cf + lz * sf, ly, -lx * sf + lz * cf];
          const dx = lx - WW / 2;
          return [dx * cf + lz * sf, ly, dx * sf + lz * cf];
        },
      });

      const rightCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        localRot: (lx, ly, lz, isDir) => {
          if (isDir) return [lx * cf - lz * sf, ly, lx * sf + lz * cf];
          const dx = lx + WW / 2;
          return [dx * cf - lz * sf, ly, -dx * sf + lz * cf];
        },
      });

      const sceneCam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP, zoom });
      const fy = sceneCam.proj(0, WH / 2, 0)[1] + 2;

      const drawScene = (g) => {
        g.save();
        const leftZ = leftCam.rotv(0, 0, 0)[2],
          rightZ = rightCam.rotv(0, 0, 0)[2];

        const drawLeft = () =>
          drawExtrudedDevice(g, s.leftWingMesh, leftCam, {
            depth: D,
            tex: s.panoTex,
            srcRect: [0, 0, 180, 376],
            gx: 5,
            gy: 10,
            glare: L >= 3,
            glarePos: (-(yaw - foldDeg) / 50) * 0.5 + 0.5,
            glareAlpha: 0.24,
            cameraHole: false,
          });

        const drawRight = () =>
          drawExtrudedDevice(g, s.rightWingMesh, rightCam, {
            depth: D,
            tex: s.panoTex,
            srcRect: [180, 0, 180, 376],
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

        // 중앙 플렉서블 글래스 폴딩 주름(Crease) 반사광
        if (L >= 2) {
          const hTop = sceneCam.proj(0, -WH / 2 + WBZ, -D / 2 - 0.15),
            hBot = sceneCam.proj(0, WH / 2 - WBZ, -D / 2 - 0.15);
          g.save();
          g.strokeStyle = hingeCol;
          g.globalAlpha = 0.22 + (foldDeg / 56) * 0.35;
          g.lineWidth = 1.6;
          g.beginPath();
          g.moveTo(hTop[0], hTop[1]);
          g.lineTo(hBot[0], hBot[1]);
          g.stroke();
          g.restore();
        }

        // 파노라마 중앙 화면을 가리지 않도록 우상단 바깥으로 1개의 확장 지표 카드만 팝아웃
        if (L >= 4) {
          const zf = -D / 2;
          const q = E.outBack(seg(t, 1.15, 1.85)),
            al = Math.min(1, seg(t, 1.15, 1.5));
          if (al > 0) {
            drawFloatingCard3D(g, s.card, sceneCam, {
              px: 88,
              py: -64,
              pz: lerp(zf - 4, -40, q),
              w: 102 * lerp(0.7, 1, q),
              h: 44 * lerp(0.7, 1, q),
              alpha: al,
            });
          }
        }
        g.restore();
      };

      if (L >= 4) {
        const half = Math.abs(sceneCam.cy_) * (WW * cf) + 26;
        drawFloorReflectionAndShadow(c, s.rcx, s.rc, drawScene, CX, fy, half, 0.33);
      }
      drawScene(c);

      const names = ["연출 전", "평면", "힌지 언폴드", "두께 빛", "반사 카드"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

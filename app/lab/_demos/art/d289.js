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

function makeClayFintechScreenTex(obsidian = false, lavender = false) {
  const W = 98,
    H = 210;
  const k = mk(W * 2, H * 2),
    c = k.getContext("2d");
  c.scale(2, 2);

  c.fillStyle = obsidian ? "#131826" : "#f4f7fe";
  c.fillRect(0, 0, W, H);

  T(c, "자산 포트폴리오", 10, 22, 10.5, obsidian ? "#f3f6ff" : "#15224a", 700);
  T(c, "CLAY EDITION · 2026", 10, 33, 6.5, obsidian ? "#7c8db8" : "#6474a3", 600, "left", MONO);

  // 고채도 히어로 자산 카드 (무광 클레이 바디와 강렬한 대비)
  rr(c, 8, 41, W - 16, 62, 11);
  c.fillStyle = lg(
    c,
    8,
    41,
    W - 8,
    103,
    lavender
      ? [
          [0, "#7c3aed"],
          [1, "#4f46e5"],
        ]
      : [
          [0, "#2563eb"],
          [1, "#1d4ed8"],
        ]
  );
  c.fill();
  T(c, "총 운용 자산", 15, 55, 7.2, "rgba(255,255,255,.8)", 500);
  T(c, "₩4,892만", 15, 73, 13.5, "#ffffff", 700, "left", MONO);
  rr(c, 15, 81, 36, 14, 7);
  c.fillStyle = "rgba(255,255,255,.22)";
  c.fill();
  T(c, "+18.4%", 33, 91, 7, "#ffffff", 700, "center", MONO);

  // 하단 2개의 깔끔한 카드 리스트
  [
    ["ETF 자동 적립", "+₩1,240,000", "#10b981"],
    ["월간 배당 수익", "+₩380,000", "#f59e0b"],
  ].forEach(([title, amt, col], i) => {
    const ry = 111 + i * 40;
    rr(c, 8, ry, W - 16, 34, 9);
    c.fillStyle = obsidian ? "#1e263c" : "#ffffff";
    c.fill();
    c.fillStyle = col;
    c.beginPath();
    c.arc(19, ry + 17, 5.5, 0, Math.PI * 2);
    c.fill();
    T(c, title, 29, ry + 15, 7.8, obsidian ? "#f3f6ff" : "#15224a", 700);
    T(c, amt, 29, ry + 26, 7.5, col, 700, "left", MONO);
  });

  rr(c, 26, 196, 46, 7, 3.5);
  c.fillStyle = obsidian ? "rgba(255,255,255,.18)" : "rgba(21,34,74,.15)";
  c.fill();
  return k;
}

export function createDemo(opts = {}) {
  const { obsidian = false, lavender = false } = opts;

  const PW = 116,
    PH = 228,
    PR = 24,
    BZ = 8.5;
  const CX = 348,
    CY = 160,
    PERSP = 700,
    ROT = 30;

  const PAL = obsidian
    ? {
        bg0: "#1c2338",
        bg1: "#0e121f",
        ink: "#f3f6ff",
        muted: "#9aa8d1",
        line: "rgba(243,246,255,.26)",
      }
    : lavender
    ? {
        bg0: "#392b73",
        bg1: "#211748",
        ink: "#f7f5ff",
        muted: "#c6b8f2",
        line: "rgba(247,245,255,.28)",
      }
    : {
        bg0: "#2e4278",
        bg1: "#1b2850",
        ink: "#f3f6ff",
        muted: "#b8c7ed",
        line: "rgba(243,246,255,.3)",
      };

  return {
    dur: 5.0,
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
        grain: grainTile(29),
        tex: makeClayFintechScreenTex(obsidian, lavender),
        card: makeCardTex({
          kind: "light",
          label: "월간 수익률",
          val: "+18.4%",
          badge: "CLAY",
          accentCol: lavender ? "#7c3aed" : "#2563eb",
        }),
        mesh: makeBodyMesh(PW, PH, PR, BZ),
      };
    },
    render(s, t, a, lv) {
      const L = !a ? 0 : lv == null ? 4 : lv; // 1=정면 평면, 2=+회전 원근, 3=+15px 매트 클레이 바디, 4=+클레이 단상·AO 반사·카드
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";

      c.fillStyle = lg(c, 0, 0, 0, 360, [
        [0, PAL.bg0],
        [1, PAL.bg1],
      ]);
      c.fillRect(0, 0, 640, 360);
      const gl = c.createRadialGradient(340, 134, 10, 340, 134, 295);
      gl.addColorStop(0, lavender ? "rgba(216,180,254,.24)" : "rgba(219,234,254,.22)");
      gl.addColorStop(1, "rgba(219,234,254,0)");
      c.fillStyle = gl;
      c.fillRect(0, 0, 640, 360);

      const rot = L >= 2;
      const yaw = rot
        ? t < 3.0
          ? lerp(-ROT, ROT, E.inOutC(seg(t, 0.3, 3.0)))
          : lerp(ROT, ROT * 0.68, E.outC(seg(t, 3.0, 4.4)))
        : 0;
      const pitch = rot ? 9 : 0;
      const zoom = L >= 4 ? 1 + 0.05 * E.inOutC(seg(t, 0, 4.6)) : 1;
      const D = L >= 3 ? 15 : rot ? 1.5 : 0; // 클레이 목업 특유의 도톰하고 부드러운 15px 조형 두께

      const cam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP, zoom });
      const fy = cam.proj(0, PH / 2, 0)[1];

      const rimStops = obsidian
        ? [
            [0, "#3b4563"],
            [0.5, "#252c42"],
            [1, "#151926"],
          ]
        : lavender
        ? [
            [0, "#faf8ff"],
            [0.5, "#e2dafc"],
            [1, "#b4a3eb"],
          ]
        : [
            [0, "#ffffff"],
            [0.5, "#e4ecfc"],
            [1, "#b5c4e6"],
          ];
      const sideLight = obsidian ? [96, 110, 150] : lavender ? [248, 244, 255] : [253, 254, 255];
      const sideDark = obsidian ? [22, 27, 44] : lavender ? [138, 120, 196] : [152, 168, 206];
      const bezelCol = obsidian ? "#1c2234" : lavender ? "#e9e3fc" : "#edf2fc";

      // 4단계: 기기 아래에 놓인 3D 원형 매트 클레이 포디움(단상)
      if (L >= 4) {
        c.save();
        // 단상 아래 바닥 그림자
        c.fillStyle = "rgba(6,10,26,.45)";
        c.beginPath();
        c.ellipse(CX, fy + 15, 116, 17, 0, 0, Math.PI * 2);
        c.fill();
        // 단상 옆면 두께
        c.fillStyle = lg(
          c,
          CX - 104,
          fy,
          CX + 104,
          fy,
          obsidian
            ? [
                [0, "#171c2b"],
                [0.5, "#2b344f"],
                [1, "#121624"],
              ]
            : [
                [0, "#9ab0db"],
                [0.5, "#d8e3f8"],
                [1, "#8298c7"],
              ]
        );
        c.beginPath();
        c.ellipse(CX, fy + 10, 104, 14, 0, 0, Math.PI * 2);
        c.fill();
        // 단상 윗면
        c.fillStyle = lg(
          c,
          CX - 104,
          fy - 10,
          CX + 104,
          fy + 10,
          obsidian
            ? [
                [0, "#2c3654"],
                [1, "#1b2236"],
              ]
            : [
                [0, "#f5f8ff"],
                [1, "#cad7f2"],
              ]
        );
        c.beginPath();
        c.ellipse(CX, fy + 3, 104, 13, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }

      const drawScene = (g) => {
        g.save();
        drawExtrudedDevice(g, s.mesh, cam, {
          depth: D,
          tex: s.tex,
          gx: 6,
          gy: 12,
          glare: L >= 3,
          glarePos: (-yaw / ROT) * 0.5 + 0.5,
          glareAlpha: 0.07, // 무광 매트 세라믹 질감
          cameraHole: false, // 클레이 목업 핵심: 카메라 구멍 생략
          bezelCol,
          rimStops,
          sideDark,
          sideLight,
          rimStroke: obsidian ? "rgba(255,255,255,.18)" : "rgba(255,255,255,.75)",
          rimWidth: 1.1,
        });

        // 우상단 어깨 쪽에 1개의 클레이 카드만 깔끔하게 부양시켜 메인 UI 가독성 보존
        if (L >= 4) {
          const zf = -D / 2;
          const q = E.outBack(seg(t, 1.0, 1.7)),
            al = Math.min(1, seg(t, 1.0, 1.35));
          if (al > 0) {
            drawFloatingCard3D(g, s.card, cam, {
              px: 70,
              py: -62,
              pz: lerp(zf - 2, -36, q),
              w: 100 * lerp(0.7, 1, q),
              h: 44 * lerp(0.7, 1, q),
              alpha: al,
              castShadowZ: zf - 0.4,
              shadowAlpha: 0.16,
            });
          }
        }
        g.restore();
      };

      if (L >= 4) {
        const half = Math.abs(cam.cy_) * (PW / 2) + Math.abs(cam.sy_) * (D / 2) + 16;
        drawFloorReflectionAndShadow(c, s.rcx, s.rc, drawScene, CX, fy, half, 0.22);
      }
      drawScene(c);

      const names = ["연출 전", "평면", "회전 원근", "클레이 두께", "단상 AO 반사"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

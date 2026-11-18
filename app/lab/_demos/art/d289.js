/* eslint-disable */
// @ts-nocheck
import { seg, lerp, E, el } from "./helpers.js";
import {
  lg,
  mk,
  grainTile,
  makeBodyMesh,
  makeCamera,
  drawExtrudedDevice,
  drawFloatingCard3D,
  drawFloorReflectionAndShadow,
  drawFilmAndStages,
  makePhoneAppTex,
  makeCardTex,
} from "./shared/device3d.js";

export function createDemo(opts = {}) {
  const { obsidian = false, lavender = false } = opts;

  const PW = 114,
    PH = 226,
    PR = 22,
    BZ = 8;
  const CX = 352,
    CY = 164,
    PERSP = 700,
    ROT = 30;

  const PAL = obsidian
    ? {
        bg0: "#1b233b",
        bg1: "#0e1322",
        ink: "#f3f6ff",
        muted: "#9aa8d1",
        line: "rgba(243,246,255,.26)",
      }
    : lavender
    ? {
        bg0: "#322668",
        bg1: "#1d1542",
        ink: "#f7f5ff",
        muted: "#c6b8f2",
        line: "rgba(247,245,255,.28)",
      }
    : {
        bg0: "#24376e",
        bg1: "#16234a",
        ink: "#f3f6ff",
        muted: "#b4c3eb",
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
        tex: makePhoneAppTex({
          bgTop: obsidian ? "#161d34" : "#ffffff",
          bgBot: obsidian ? "#0e1324" : "#e6edfc",
          ink: obsidian ? "#f3f6ff" : "#152352",
          sub: obsidian ? "#95a5d6" : "#485a96",
          accent: lavender ? "#6d28d9" : "#2563eb",
          accent2: lavender ? "#a855f7" : "#38bdf8",
          title: "자산 분석",
          subtitle: "이번 달 목표 86% 달성",
          pct: 0.86,
          pctLabel: "86%",
          stats: [
            ["수익률", "+18%"],
            ["배당", "1.4M"],
          ],
          darkMode: obsidian,
        }),
        cards: [
          makeCardTex({
            kind: "light",
            label: "순자산 증가",
            val: "4,820만",
            badge: "+18.4%",
            accentCol: lavender ? "#7c3aed" : "#2563eb",
          }),
          makeCardTex({
            kind: "dark",
            label: "리밸런싱 완료",
            sub: "포트폴리오 최적화됨",
            badge: "CLAY",
          }),
        ],
        mesh: makeBodyMesh(PW, PH, PR, BZ),
      };
    },
    render(s, t, a, lv) {
      const L = !a ? 0 : lv == null ? 4 : lv; // 1=정면 평면, 2=+회전 원근, 3=+매트 클레이 두께·음영, 4=+소프트 AO 반사·카드
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";

      c.fillStyle = lg(c, 0, 0, 0, 360, [
        [0, PAL.bg0],
        [1, PAL.bg1],
      ]);
      c.fillRect(0, 0, 640, 360);
      const gl = c.createRadialGradient(330, 138, 10, 330, 138, 290);
      gl.addColorStop(0, lavender ? "rgba(196,181,253,.22)" : "rgba(186,210,255,.2)");
      gl.addColorStop(1, "rgba(186,210,255,0)");
      c.fillStyle = gl;
      c.fillRect(0, 0, 640, 360);

      const rot = L >= 2;
      const yaw = rot
        ? t < 3.0
          ? lerp(-ROT, ROT, E.inOutC(seg(t, 0.3, 3.0)))
          : lerp(ROT, ROT * 0.68, E.outC(seg(t, 3.0, 4.4)))
        : 0;
      const pitch = rot ? 9 : 0;
      const zoom = L >= 4 ? 1 + 0.06 * E.inOutC(seg(t, 0, 4.6)) : 1;
      const D = L >= 3 ? 13 : rot ? 1.5 : 0;

      const cam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP, zoom });
      const fy = cam.proj(0, PH / 2, 0)[1];

      // 무광 세라믹/옵시디언/라벤더 클레이 바디 팔레트 (카메라 구멍 없음, 부드러운 매트 음영)
      const rimStops = obsidian
        ? [
            [0, "#3b4563"],
            [0.5, "#232a3e"],
            [1, "#141824"],
          ]
        : lavender
        ? [
            [0, "#f5f2ff"],
            [0.5, "#d8cff8"],
            [1, "#a695e0"],
          ]
        : [
            [0, "#f8faff"],
            [0.5, "#dce4f7"],
            [1, "#a9b8dc"],
          ];
      const sideLight = obsidian ? [92, 106, 145] : lavender ? [246, 242, 255] : [250, 252, 255];
      const sideDark = obsidian ? [20, 25, 40] : lavender ? [126, 108, 182] : [132, 148, 188];
      const bezelCol = obsidian ? "#1c2234" : lavender ? "#e4ddfc" : "#e8effc";

      const drawScene = (g) => {
        g.save();
        drawExtrudedDevice(g, s.mesh, cam, {
          depth: D,
          tex: s.tex,
          gx: 6,
          gy: 12,
          glare: L >= 3,
          glarePos: (-yaw / ROT) * 0.5 + 0.5,
          glareAlpha: 0.09, // 매트 클레이: 날카로운 유리 반사 대신 은은한 새틴 확산광
          cameraHole: false, // 클레이 목업 핵심: 카메라 홀·버튼 생략
          bezelCol,
          rimStops,
          sideDark,
          sideLight,
          rimStroke: obsidian ? "rgba(255,255,255,.18)" : "rgba(255,255,255,.65)",
          rimWidth: 1.0,
        });

        if (L >= 4) {
          const zf = -D / 2;
          [
            [0, 64, -58, -36, 1.0],
            [1, -66, 54, -60, 1.45],
          ].forEach(([k, px, py, pz, d0]) => {
            const q = E.outBack(seg(t, d0, d0 + 0.7)),
              al = Math.min(1, seg(t, d0, d0 + 0.35));
            if (al <= 0) return;
            drawFloatingCard3D(g, s.cards[k], cam, {
              px,
              py,
              pz: lerp(zf - 2, pz, q),
              w: 102 * lerp(0.7, 1, q),
              h: 44 * lerp(0.7, 1, q),
              alpha: al,
              castShadowZ: zf - 0.4,
              shadowAlpha: 0.18,
            });
          });
        }
        g.restore();
      };

      if (L >= 4) {
        const half = Math.abs(cam.cy_) * (PW / 2) + Math.abs(cam.sy_) * (D / 2) + 18;
        drawFloorReflectionAndShadow(c, s.rcx, s.rc, drawScene, CX, fy, half, 0.28);
      }
      drawScene(c);

      const names = ["연출 전", "평면", "회전 원근", "클레이 두께", "반사 카드"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

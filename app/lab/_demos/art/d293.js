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

const PAL = {
  bg0: "#1e3785",
  bg1: "#142459",
  ink: "#f3f6ff",
  muted: "#aebcf0",
  accent: "#ffd166",
  accent2: "#7fe0ff",
  line: "rgba(243,246,255,.3)",
};

export function createDemo(opts = {}) {
  const { cardCount = 2, darkGlass = false } = opts;

  const PW = 112,
    PH = 226,
    PR = 20,
    BZ = 7;
  const CX = 352,
    CY = 164,
    PERSP = 700,
    ROT = 32;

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
      const gk = darkGlass ? "darkGlass" : "glass";
      return {
        c: cv.getContext("2d"),
        rc,
        rcx: rc.getContext("2d"),
        grain: grainTile(43),
        tex: makePhoneAppTex({
          title: "글래스 페이",
          subtitle: "한도 76% · 컬러 오브 투과",
          pct: 0.76,
          pctLabel: "76%",
          stats: [
            ["결제", "128만"],
            ["적립", "4.2만"],
          ],
          orbs: true,
        }),
        cards: [
          makeCardTex({
            kind: gk,
            label: "글래스 카드 결제",
            val: "₩128,400",
            badge: "+12%",
            dotCol: "#7fe0ff",
          }),
          makeCardTex({
            kind: gk,
            label: "볼트 금고 예치금",
            val: "₩4.82M",
            badge: "SAFE",
            dotCol: "#ffd166",
          }),
          makeCardTex({
            kind: gk,
            label: "리워드 캐시백",
            val: "+₩14,200",
            badge: "76%",
            dotCol: "#a7f3d0",
          }),
        ],
        mesh: makeBodyMesh(PW, PH, PR, BZ),
      };
    },
    render(s, t, a, lv) {
      const L = !a ? 0 : lv == null ? 4 : lv; // 1=정면 평면, 2=+회전 원근, 3=+두께·유리 빛, 4=+반투명 글래스 카드·바닥 반사
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";

      c.fillStyle = lg(c, 0, 0, 0, 360, [
        [0, PAL.bg0],
        [1, PAL.bg1],
      ]);
      c.fillRect(0, 0, 640, 360);
      const gl = c.createRadialGradient(330, 140, 10, 330, 140, 290);
      gl.addColorStop(0, "rgba(127,224,255,.24)");
      gl.addColorStop(1, "rgba(127,224,255,0)");
      c.fillStyle = gl;
      c.fillRect(0, 0, 640, 360);

      const rot = L >= 2;
      const yaw = rot
        ? t < 3.0
          ? lerp(-ROT, ROT, E.inOutC(seg(t, 0.3, 3.0)))
          : lerp(ROT, ROT * 0.7, E.outC(seg(t, 3.0, 4.4)))
        : 0;
      const pitch = rot ? 8 : 0;
      const zoom = L >= 4 ? 1 + 0.06 * E.inOutC(seg(t, 0, 4.6)) : 1;
      const D = L >= 3 ? 10 : rot ? 1.5 : 0;

      const cam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP, zoom });
      const fy = cam.proj(0, PH / 2, 0)[1];

      const drawScene = (g) => {
        g.save();
        drawExtrudedDevice(g, s.mesh, cam, {
          depth: D,
          tex: s.tex,
          gx: 6,
          gy: 12,
          glare: L >= 3,
          glarePos: (-yaw / ROT) * 0.5 + 0.5,
          glareAlpha: 0.24,
          cameraHole: true,
        });

        // 4단계: 폰 앞쪽 깊이에 떠서 회전 시차로 배경 컬러 오브를 투과시키는 프로스티드 글래스 카드
        if (L >= 4) {
          const zf = -D / 2;
          const specs =
            cardCount >= 3
              ? [
                  [0, 56, -58, -32, 0.85],
                  [1, -56, 4, -56, 1.15],
                  [2, 48, 64, -80, 1.45],
                ]
              : [
                  [0, 54, -46, -38, 0.95],
                  [1, -56, 44, -64, 1.38],
                ];
          specs.forEach(([k, px, py, pz, d0]) => {
            const q = E.outBack(seg(t, d0, d0 + 0.72)),
              al = Math.min(1, seg(t, d0, d0 + 0.35));
            if (al <= 0) return;
            drawFloatingCard3D(g, s.cards[k], cam, {
              px,
              py,
              pz: lerp(zf - 2, pz, q),
              w: 114 * lerp(0.72, 1, q),
              h: 50 * lerp(0.72, 1, q),
              alpha: al,
              castShadowZ: zf - 0.5,
              shadowAlpha: 0.2,
              pad: 0.05,
            });
          });
        }
        g.restore();
      };

      if (L >= 4) {
        const half = Math.abs(cam.cy_) * (PW / 2) + Math.abs(cam.sy_) * (D / 2) + 18;
        drawFloorReflectionAndShadow(c, s.rcx, s.rc, drawScene, CX, fy, half, 0.34);
      }
      drawScene(c);

      const names = ["연출 전", "평면", "회전 원근", "두께 빛", "글래스 반사"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

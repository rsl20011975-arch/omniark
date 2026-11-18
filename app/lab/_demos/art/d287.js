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
  bg0: "#1f3a8a",
  bg1: "#162860",
  ink: "#f3f6ff",
  muted: "#aebcf0",
  accent: "#ffd166",
  accent2: "#7fe0ff",
  line: "rgba(243,246,255,.3)",
};

export function createDemo(opts = {}) {
  const { gapScale = 1.0, lightFrame = false } = opts;

  const PW = 112,
    PH = 226,
    PR = 20,
    BZ = 7;
  const CX = 352,
    CY = 164,
    PERSP = 700,
    ROT = 30;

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
        grain: grainTile(19),
        tex: makePhoneAppTex({
          title: "매출 요약",
          subtitle: "실시간 목표 84% 달성",
          pct: 0.84,
          pctLabel: "84%",
          stats: [
            ["방문", "12.8k"],
            ["전환", "4.9%"],
          ],
        }),
        cards: [
          makeCardTex({ kind: "light", label: "실시간 매출", val: "48.9M", badge: "+42%" }),
          makeCardTex({ kind: "accent", label: "활성 구독자", sub: "12,840명 접속 중", badge: "+18%" }),
          makeCardTex({ kind: "dark", label: "정산 완료", sub: "주문이 도착했어요", badge: "완료" }),
        ],
        mesh: makeBodyMesh(PW, PH, PR, BZ),
      };
    },
    render(s, t, a, lv) {
      const L = !a ? 0 : lv == null ? 4 : lv; // 1=정면 평면, 2=+회전 원근, 3=+두께 빛, 4=+3단 레이어 팝아웃·반사
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";

      c.fillStyle = lg(c, 0, 0, 0, 360, [
        [0, PAL.bg0],
        [1, PAL.bg1],
      ]);
      c.fillRect(0, 0, 640, 360);
      const gl = c.createRadialGradient(330, 140, 10, 330, 140, 285);
      gl.addColorStop(0, "rgba(127,224,255,.22)");
      gl.addColorStop(1, "rgba(127,224,255,0)");
      c.fillStyle = gl;
      c.fillRect(0, 0, 640, 360);

      const rot = L >= 2;
      const yaw = rot
        ? t < 3.0
          ? lerp(-ROT, ROT, E.inOutC(seg(t, 0.25, 3.0)))
          : lerp(ROT, -22, E.outC(seg(t, 3.0, 4.5)))
        : 0;
      const pitch = rot ? 10 : 0;
      const zoom = L >= 4 ? 1 + 0.06 * E.inOutC(seg(t, 0, 4.6)) : 1;
      const D = L >= 3 ? 11 : rot ? 1.5 : 0;

      const cam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP, zoom });
      const fy = cam.proj(0, PH / 2, 0)[1];

      const rimStops = lightFrame
        ? [
            [0, "#f8faff"],
            [0.5, "#94a6d8"],
            [1, "#2f417d"],
          ]
        : [
            [0, "#8496cf"],
            [0.5, "#2a3a78"],
            [1, "#0c1534"],
          ];
      const sideLight = lightFrame ? [242, 246, 255] : [196, 210, 248];
      const sideDark = lightFrame ? [64, 82, 138] : [16, 28, 70];

      const drawScene = (g) => {
        g.save();
        drawExtrudedDevice(g, s.mesh, cam, {
          depth: D,
          tex: s.tex,
          gx: 6,
          gy: 12,
          glare: L >= 3,
          glarePos: (-yaw / ROT) * 0.5 + 0.5,
          glareAlpha: 0.22,
          cameraHole: true,
          rimStops,
          sideDark,
          sideLight,
        });

        // 4단계: 3단 Z축 깊이(-26, -50, -74)로 계단식 팝아웃되는 UI 카드 레이어
        if (L >= 4) {
          const zf = -D / 2;
          [
            [0, 56, -58, -28 * gapScale, 0.85],
            [1, -54, 2, -52 * gapScale, 1.15],
            [2, 48, 62, -76 * gapScale, 1.45],
          ].forEach(([k, px, py, pz, d0]) => {
            const q = E.outBack(seg(t, d0, d0 + 0.72)),
              al = Math.min(1, seg(t, d0, d0 + 0.35));
            if (al <= 0) return;
            const z = lerp(zf - 2, pz, q);
            drawFloatingCard3D(g, s.cards[k], cam, {
              px,
              py,
              pz: z,
              w: 104 * lerp(0.72, 1, q),
              h: 45 * lerp(0.72, 1, q),
              alpha: al,
              castShadowZ: zf - 0.5,
              shadowAlpha: 0.24,
            });
          });
        }
        g.restore();
      };

      if (L >= 4) {
        const half = Math.abs(cam.cy_) * (PW / 2) + Math.abs(cam.sy_) * (D / 2) + 20;
        drawFloorReflectionAndShadow(c, s.rcx, s.rc, drawScene, CX, fy, half, 0.34);
      }
      drawScene(c);

      const names = ["연출 전", "평면", "회전 원근", "두께 빛", "카드 팝아웃"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

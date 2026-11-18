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
  makeLaptopDashTex,
  makeCardTex,
} from "./shared/device3d.js";

const PAL = {
  bg0: "#1d3682",
  bg1: "#132357",
  ink: "#f3f6ff",
  muted: "#aebcf0",
  accent: "#ffd166",
  accent2: "#7fe0ff",
  line: "rgba(243,246,255,.3)",
};

export function createDemo(opts = {}) {
  const { duoOnly = false, orbitScale = 1.0 } = opts;

  const CX = 348,
    CY = 162,
    PERSP = 720;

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
        grain: grainTile(23),
        lapTex: makeLaptopDashTex({ title: "클라우드 통합 대시보드" }),
        tabTex: makePhoneAppTex({
          title: "워크스페이스",
          subtitle: "팀 보드 실시간 연동",
          pct: 0.72,
          pctLabel: "72%",
          stats: [
            ["문서", "24개"],
            ["팀원", "18명"],
          ],
        }),
        phnTex: makePhoneAppTex({
          title: "오늘",
          subtitle: "모든 기기 동기화 완료",
          pct: 0.72,
          pctLabel: "72%",
          stats: [
            ["걸음", "6,420"],
            ["수면", "7.2h"],
          ],
        }),
        cards: [
          makeCardTex({ kind: "light", label: "동기화 속도", val: "1.2ms", badge: "100%" }),
          makeCardTex({
            kind: "dark",
            label: duoOnly ? "2대 기기 연결됨" : "3대 기기 연결됨",
            sub: "실시간 데이터 미러링",
            badge: "SYNC",
          }),
        ],
        lapMesh: makeBodyMesh(216, 136, 9, 5.5),
        baseMesh: makeBodyMesh(236, 9, 4, 1.5),
        tabMesh: makeBodyMesh(104, 146, 13, 5.5),
        phnMesh: makeBodyMesh(82, 166, 15, 5),
      };
    },
    render(s, t, a, lv) {
      const L = !a ? 0 : lv == null ? 4 : lv; // 1=정면 평면, 2=+다중 기기 3D 원근·시차, 3=+두께·모서리 빛, 4=+바닥 반사·동기화 카드
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";

      c.fillStyle = lg(c, 0, 0, 0, 360, [
        [0, PAL.bg0],
        [1, PAL.bg1],
      ]);
      c.fillRect(0, 0, 640, 360);
      const gl = c.createRadialGradient(340, 140, 10, 340, 140, 300);
      gl.addColorStop(0, "rgba(127,224,255,.22)");
      gl.addColorStop(1, "rgba(127,224,255,0)");
      c.fillStyle = gl;
      c.fillRect(0, 0, 640, 360);

      const rot = L >= 2;
      const maxYaw = 24 * orbitScale;
      const yaw = rot
        ? t < 3.1
          ? lerp(-maxYaw, maxYaw, E.inOutC(seg(t, 0.25, 3.1)))
          : lerp(maxYaw, maxYaw * 0.65, E.outC(seg(t, 3.1, 4.6)))
        : 0;
      const pitch = rot ? 8 : 0;
      const zoom = L >= 4 ? 1 + 0.05 * E.inOutC(seg(t, 0, 4.8)) : 1;
      const D = L >= 3 ? 9 : rot ? 1.5 : 0;

      // 1) 중앙 후면 노트북 (z = +26)
      const lapCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        ox: duoOnly ? -26 : 6,
        oy: -12,
        oz: rot ? 26 : 0,
      });
      const baseCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        ox: duoOnly ? -26 : 6,
        oy: 60,
        oz: rot ? 22 : 0,
      });

      // 2) 좌측 중경 태블릿 (z = -16, 안쪽으로 살짝 회전)
      const tabAngle = ((rot ? 12 : 0) * Math.PI) / 180;
      const cTab = Math.cos(tabAngle),
        sTab = Math.sin(tabAngle);
      const tabCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        ox: -128,
        oy: 16,
        oz: rot ? -18 : 0,
        localRot: (lx, ly, lz) => [lx * cTab + lz * sTab, ly, -lx * sTab + lz * cTab],
      });

      // 3) 우측 전경 스마트폰 (z = -46, 안쪽으로 살짝 회전)
      const phnAngle = ((rot ? -15 : 0) * Math.PI) / 180;
      const cPhn = Math.cos(phnAngle),
        sPhn = Math.sin(phnAngle);
      const phnCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        ox: duoOnly ? 104 : 124,
        oy: 22,
        oz: rot ? -46 : 0,
        localRot: (lx, ly, lz) => [lx * cPhn + lz * sPhn, ly, -lx * sPhn + lz * cPhn],
      });

      const fy = phnCam.proj(0, 83, 0)[1] + 2;

      const drawScene = (g) => {
        g.save();
        // 후면 노트북 + 하판 베이스 립
        drawExtrudedDevice(g, s.lapMesh, lapCam, {
          depth: D * 0.85,
          tex: s.lapTex,
          gx: 8,
          gy: 5,
          glare: L >= 3,
          glarePos: (-yaw / 28) * 0.5 + 0.5,
          glareAlpha: 0.2,
          cameraHole: true,
        });
        drawExtrudedDevice(g, s.baseMesh, baseCam, {
          depth: D * 1.1,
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

        // 좌측 태블릿
        if (!duoOnly) {
          drawExtrudedDevice(g, s.tabMesh, tabCam, {
            depth: D * 0.9,
            tex: s.tabTex,
            gx: 5,
            gy: 8,
            glare: L >= 3,
            glarePos: (-yaw / 28) * 0.5 + 0.45,
            glareAlpha: 0.22,
            cameraHole: true,
          });
        }

        // 우측 전경 스마트폰
        drawExtrudedDevice(g, s.phnMesh, phnCam, {
          depth: D,
          tex: s.phnTex,
          gx: 5,
          gy: 10,
          glare: L >= 3,
          glarePos: (-yaw / 28) * 0.5 + 0.55,
          glareAlpha: 0.24,
          cameraHole: true,
        });

        // 4단계: 기기 사이에 떠오르는 3D 동기화 상태 카드
        if (L >= 4) {
          [
            [0, -48, -68, -42, 0.95],
            [1, 36, 68, -64, 1.35],
          ].forEach(([k, px, py, pz, d0]) => {
            const q = E.outBack(seg(t, d0, d0 + 0.7)),
              al = Math.min(1, seg(t, d0, d0 + 0.35));
            if (al <= 0) return;
            drawFloatingCard3D(g, s.cards[k], lapCam, {
              px,
              py,
              pz: lerp(-6, pz, q),
              w: 104 * lerp(0.72, 1, q),
              h: 44 * lerp(0.72, 1, q),
              alpha: al,
            });
          });
        }
        g.restore();
      };

      if (L >= 4) {
        drawFloorReflectionAndShadow(c, s.rcx, s.rc, drawScene, CX, fy, 185, 0.32);
      }
      drawScene(c);

      const names = ["연출 전", "평면", "다중 원근", "두께 빛", "반사 동기화"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

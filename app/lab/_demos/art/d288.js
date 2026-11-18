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
  bg0: "#122f54",
  bg1: "#08182e",
  ink: "#f3f6ff",
  muted: "#9ec2e6",
  accent: "#34d399",
  accent2: "#7fe0ff",
  line: "rgba(243,246,255,.28)",
};

export function createDemo(opts = {}) {
  const { duoOnly = false, orbitScale = 1.0 } = opts;

  const CX = 346,
    CY = 160,
    PERSP = 740;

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
        lapTex: makeLaptopDashTex({
          title: "클라우드 연속성 허브 · 실시간 미러링",
          accent: "#0f2e5a",
          accent2: "#0ea5e9",
          hi: "#34d399",
        }),
        tabTex: makePhoneAppTex({
          title: "태블릿 보드",
          subtitle: "캔버스 실시간 동기화",
          accent: "#0284c7",
          accent2: "#34d399",
          pct: 0.84,
          pctLabel: "84%",
          stats: [
            ["문서", "24개"],
            ["팀원", "18명"],
          ],
        }),
        phnTex: makePhoneAppTex({
          title: "모바일",
          subtitle: "핸드오프 전송 완료",
          accent: "#0284c7",
          accent2: "#34d399",
          pct: 0.84,
          pctLabel: "84%",
          stats: [
            ["지연", "1.2ms"],
            ["상태", "SYNC"],
          ],
        }),
        handoffCard: makeCardTex({
          kind: "light",
          label: "연속성 핸드오프",
          val: "1.2ms",
          badge: "SYNC",
          accentCol: "#0284c7",
        }),
        lapMesh: makeBodyMesh(220, 138, 9, 5.5),
        baseMesh: makeBodyMesh(240, 9, 4, 1.5),
        tabMesh: makeBodyMesh(104, 146, 13, 5.5),
        phnMesh: makeBodyMesh(80, 162, 15, 5),
      };
    },
    render(s, t, a, lv) {
      const L = !a ? 0 : lv == null ? 4 : lv; // 1=정면 평면, 2=+다중 기기 3D 시차, 3=+두께·모서리 빛, 4=+핸드오프 비행·바닥 반사
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";

      c.fillStyle = lg(c, 0, 0, 0, 360, [
        [0, PAL.bg0],
        [1, PAL.bg1],
      ]);
      c.fillRect(0, 0, 640, 360);
      const gl = c.createRadialGradient(346, 138, 10, 346, 138, 310);
      gl.addColorStop(0, "rgba(52,211,153,.2)");
      gl.addColorStop(0.5, "rgba(56,189,248,.1)");
      gl.addColorStop(1, "rgba(56,189,248,0)");
      c.fillStyle = gl;
      c.fillRect(0, 0, 640, 360);

      const rot = L >= 2;
      const maxYaw = 22 * orbitScale;
      const yaw = rot
        ? t < 3.1
          ? lerp(-maxYaw, maxYaw, E.inOutC(seg(t, 0.25, 3.1)))
          : lerp(maxYaw, maxYaw * 0.65, E.outC(seg(t, 3.1, 4.6)))
        : 0;
      const pitch = rot ? 8 : 0;
      const zoom = L >= 4 ? 1 + 0.04 * E.inOutC(seg(t, 0, 4.8)) : 1;
      const D = L >= 3 ? 9 : rot ? 1.5 : 0;

      // 3대 기기가 서로 가리지 않도록 좌(-154)·중앙(0)·우(+148)와 깊이(+30, -18, -42)로 넓게 배치
      const lapCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        ox: duoOnly ? -32 : 0,
        oy: -18,
        oz: rot ? 30 : 0,
      });
      const baseCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        ox: duoOnly ? -32 : 0,
        oy: 55,
        oz: rot ? 26 : 0,
      });

      const tabAngle = ((rot ? 16 : 0) * Math.PI) / 180;
      const cTab = Math.cos(tabAngle),
        sTab = Math.sin(tabAngle);
      const tabCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        ox: -154,
        oy: 18,
        oz: rot ? -18 : 0,
        localRot: (lx, ly, lz) => [lx * cTab + lz * sTab, ly, -lx * sTab + lz * cTab],
      });

      const phnAngle = ((rot ? -18 : 0) * Math.PI) / 180;
      const cPhn = Math.cos(phnAngle),
        sPhn = Math.sin(phnAngle);
      const phnCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        ox: duoOnly ? 114 : 148,
        oy: 24,
        oz: rot ? -42 : 0,
        localRot: (lx, ly, lz) => [lx * cPhn + lz * sPhn, ly, -lx * sPhn + lz * cPhn],
      });

      const fy = phnCam.proj(0, 81, 0)[1] + 2;

      const drawScene = (g) => {
        g.save();
        // 후면 노트북 + 하판 베이스 립
        drawExtrudedDevice(g, s.lapMesh, lapCam, {
          depth: D * 0.85,
          tex: s.lapTex,
          gx: 8,
          gy: 5,
          glare: L >= 3,
          glarePos: (-yaw / 26) * 0.5 + 0.5,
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
            glarePos: (-yaw / 26) * 0.5 + 0.45,
            glareAlpha: 0.22,
            cameraHole: true,
          });
        }

        // 우측 스마트폰
        drawExtrudedDevice(g, s.phnMesh, phnCam, {
          depth: D,
          tex: s.phnTex,
          gx: 5,
          gy: 10,
          glare: L >= 3,
          glarePos: (-yaw / 26) * 0.5 + 0.55,
          glareAlpha: 0.24,
          cameraHole: true,
        });

        // 4단계: 스마트폰에서 노트북 상단으로 이동하는 3D 핸드오프 카드 & 기기 간 광선 아크
        if (L >= 4) {
          const pLap = lapCam.proj(0, -68, -10),
            pPhn = phnCam.proj(0, -54, -10);
          g.save();
          g.strokeStyle = "rgba(52,211,153,.55)";
          g.lineWidth = 1.4;
          g.setLineDash([4, 4]);
          g.beginPath();
          g.moveTo(pPhn[0], pPhn[1]);
          g.quadraticCurveTo((pPhn[0] + pLap[0]) / 2, Math.min(pPhn[1], pLap[1]) - 36, pLap[0], pLap[1]);
          g.stroke();
          if (!duoOnly) {
            const pTab = tabCam.proj(0, -58, -10);
            g.beginPath();
            g.moveTo(pTab[0], pTab[1]);
            g.quadraticCurveTo((pTab[0] + pLap[0]) / 2, Math.min(pTab[1], pLap[1]) - 32, pLap[0], pLap[1]);
            g.stroke();
          }
          g.restore();

          // 핸드오프 카드가 우측 스마트폰 위에서 출발해 중앙 노트북 상단 공간(노트북 화면을 가리지 않는 상단!)으로 안착
          const flyQ = E.outC(seg(t, 0.85, 2.1));
          const al = Math.min(1, seg(t, 0.85, 1.2));
          if (al > 0) {
            const px = lerp(128, 0, flyQ),
              py = lerp(4, -76, flyQ) - Math.sin(flyQ * Math.PI) * 26,
              pz = lerp(-56, -32, flyQ);
            drawFloatingCard3D(g, s.handoffCard, lapCam, {
              px,
              py,
              pz,
              w: 102,
              h: 44,
              alpha: al,
            });
          }
        }
        g.restore();
      };

      if (L >= 4) {
        drawFloorReflectionAndShadow(c, s.rcx, s.rc, drawScene, CX, fy, 200, 0.3);
      }
      drawScene(c);

      const names = ["연출 전", "평면", "다중 원근", "두께 빛", "핸드오프 반사"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

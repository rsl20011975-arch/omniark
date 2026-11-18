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
  const { gold = false, dualLight = false } = opts;

  const PW = 112,
    PH = 226,
    PR = 20,
    BZ = 7;
  const CX = 352,
    CY = 164,
    PERSP = 700,
    ROT = 32;

  const PAL = gold
    ? {
        bg0: "#21180b",
        bg1: "#0c0804",
        ink: "#fff8eb",
        muted: "#d8c39c",
        line: "rgba(255,248,235,.28)",
      }
    : {
        bg0: "#10204d",
        bg1: "#070e26",
        ink: "#f3f6ff",
        muted: "#9eb0e5",
        line: "rgba(243,246,255,.28)",
      };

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
        grain: grainTile(31),
        tex: makePhoneAppTex({
          bgTop: gold ? "#241909" : "#122459",
          bgBot: gold ? "#120c04" : "#091332",
          ink: "#f8faff",
          sub: gold ? "#e4c687" : "#98b2f5",
          accent: gold ? "#f59e0b" : "#38bdf8",
          accent2: gold ? "#fde047" : "#818cf8",
          title: "프로 스튜디오",
          subtitle: "티타늄 디스플레이 활성",
          pct: 0.92,
          pctLabel: "92%",
          stats: [
            ["주사율", "120Hz"],
            ["밝기", "2000n"],
          ],
          darkMode: true,
        }),
        cards: [
          makeCardTex({
            kind: "light",
            label: "피크 휘도",
            val: "2,000",
            badge: "NITS",
            accentCol: gold ? "#d97706" : "#2563eb",
          }),
          makeCardTex({
            kind: "dark",
            label: "림 라이트 스윕",
            sub: "티타늄 베젤 점등 완료",
            badge: "PRO",
            dotCol: gold ? "#fbbf24" : "#5ee7ff",
          }),
        ],
        mesh: makeBodyMesh(PW, PH, PR, BZ),
      };
    },
    render(s, t, a, lv) {
      const L = !a ? 0 : lv == null ? 4 : lv; // 1=정면 평면, 2=+회전 원근, 3=+두께·림 라이트 스윕, 4=+화면 웨이크업·반사·카드
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";

      c.fillStyle = lg(c, 0, 0, 0, 360, [
        [0, PAL.bg0],
        [1, PAL.bg1],
      ]);
      c.fillRect(0, 0, 640, 360);

      // 3단계 이상: 기기 뒤를 가로지르는 이동형 백라이트 후광
      const sweep = L >= 3 ? E.inOutC(seg(t, 0.15, 3.2)) : 0.5;
      const lx = lerp(CX - 135, CX + 135, sweep);
      const gl = c.createRadialGradient(lx, 136, 8, lx, 148, 270);
      gl.addColorStop(0, gold ? "rgba(251,191,36,.32)" : "rgba(94,231,255,.32)");
      gl.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = gl;
      c.fillRect(0, 0, 640, 360);

      if (dualLight && L >= 3) {
        const lx2 = lerp(CX + 135, CX - 135, sweep);
        const gl2 = c.createRadialGradient(lx2, 195, 8, lx2, 195, 220);
        gl2.addColorStop(0, "rgba(255,138,76,.26)");
        gl2.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = gl2;
        c.fillRect(0, 0, 640, 360);
      }

      const rot = L >= 2;
      const yaw = rot
        ? t < 3.0
          ? lerp(-ROT, ROT, E.inOutC(seg(t, 0.25, 3.0)))
          : lerp(ROT, ROT * 0.68, E.outC(seg(t, 3.0, 4.4)))
        : 0;
      const pitch = rot ? 8 : 0;
      const zoom = L >= 4 ? 1 + 0.06 * E.inOutC(seg(t, 0, 4.6)) : 1;
      const D = L >= 3 ? 11 : rot ? 1.5 : 0;

      // 동적 조명 방향 벡터 LV (백라이트 스윕에 맞춰 옆면 금속 하이라이트가 이동)
      const lvRaw = [lerp(-0.75, 0.75, sweep), -0.52, -0.58];
      const lvNorm = Math.hypot(...lvRaw) || 1;
      const dynLV = lvRaw.map((v) => v / lvNorm);

      const cam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP, zoom });
      const fy = cam.proj(0, PH / 2, 0)[1];

      const rimStops = gold
        ? [
            [0, "#fde68a"],
            [0.45, "#926218"],
            [1, "#1c1204"],
          ]
        : [
            [0, "#a5f3fc"],
            [0.45, "#28468c"],
            [1, "#081029"],
          ];
      const sideLight = gold ? [254, 230, 150] : [185, 238, 255];
      const sideDark = gold ? [28, 19, 7] : [10, 18, 46];

      // 화면 웨이크업 점등 (L=3에서는 암전 실루엣에서 서서히 켜지고, L=4에서는 완연히 점등)
      const wakeAlpha = L <= 2 ? 1 : L === 3 ? 0.35 + 0.65 * E.outC(seg(t, 0.8, 2.5)) : 0.2 + 0.8 * E.outC(seg(t, 0.5, 2.1));

      const drawScene = (g) => {
        g.save();
        drawExtrudedDevice(g, s.mesh, cam, {
          depth: D,
          tex: s.tex,
          gx: 6,
          gy: 12,
          glare: L >= 3,
          glarePos: sweep,
          glareAlpha: 0.28,
          cameraHole: true,
          bezelCol: "#040814",
          backFill: "#060b1c",
          rimStops,
          sideDark,
          sideLight,
          rimStroke: gold ? "rgba(253,224,71,.58)" : "rgba(127,224,255,.55)",
          rimWidth: 1.1,
          lv: dynLV,
          screenAlpha: wakeAlpha,
        });

        if (L >= 4) {
          const zf = -D / 2;
          [
            [0, 66, -60, -34, 1.15],
            [1, -68, 56, -60, 1.55],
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
              castShadowZ: zf - 0.5,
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

      const names = ["연출 전", "평면", "회전 원근", "림 라이트", "웨이크업 반사"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

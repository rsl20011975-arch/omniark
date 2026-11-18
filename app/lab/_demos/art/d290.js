/* eslint-disable */
// @ts-nocheck
import { seg, lerp, E, el, rr, rng } from "./helpers.js";
import {
  T,
  lg,
  mk,
  SANS,
  MONO,
  grainTile,
  makeBodyMesh,
  makeCamera,
  drawExtrudedDevice,
  drawFloorReflectionAndShadow,
  drawFilmAndStages,
} from "./shared/device3d.js";

function makeKeynoteLockScreenTex(gold = false) {
  const W = 108,
    H = 224;
  const k = mk(W * 2, H * 2),
    c = k.getContext("2d");
  c.scale(2, 2);

  // 딥 OLED 블랙 바탕
  c.fillStyle = "#03050c";
  c.fillRect(0, 0, W, H);

  // 키노트 티타늄 오로라 웨이브 배경광
  const g1 = c.createRadialGradient(W * 0.5, H * 0.54, 4, W * 0.5, H * 0.54, 64);
  g1.addColorStop(0, gold ? "rgba(245,158,11,.78)" : "rgba(56,189,248,.78)");
  g1.addColorStop(0.5, gold ? "rgba(180,83,9,.32)" : "rgba(37,99,235,.35)");
  g1.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g1;
  c.fillRect(0, 0, W, H);

  // 입체 리본 곡선 그래픽
  c.save();
  c.strokeStyle = gold ? "rgba(253,224,71,.65)" : "rgba(127,224,255,.68)";
  c.lineWidth = 2.2;
  for (let i = 0; i < 3; i++) {
    const yy = 116 + i * 11;
    c.beginPath();
    c.moveTo(10, yy + 10);
    c.bezierCurveTo(38, yy - 18, 70, yy + 22, W - 10, yy - 8);
    c.stroke();
  }
  c.restore();

  // 상단 잠금화면 날짜 & 대형 시계 타이포
  T(c, "11월 19일 목요일", W / 2, 34, 7.2, gold ? "#fde68a" : "#bae6fd", 600, "center");
  T(c, "09:41", W / 2, 64, 27, "#ffffff", 700, "center", MONO);

  // 하단 프로 하드웨어 스펙 위젯
  rr(c, 10, 162, W - 20, 38, 9);
  c.fillStyle = "rgba(255,255,255,.09)";
  c.fill();
  c.strokeStyle = gold ? "rgba(253,224,71,.35)" : "rgba(127,224,255,.35)";
  c.lineWidth = 0.8;
  c.stroke();
  T(c, "PRO DISPLAY · 120Hz", 17, 176, 6.8, gold ? "#fde047" : "#7fe0ff", 700, "left", MONO);
  T(c, "2,000 NITS PEAK", 17, 190, 8.2, "#ffffff", 700, "left", MONO);

  rr(c, 32, 211, 44, 5, 2.5);
  c.fillStyle = "rgba(255,255,255,.38)";
  c.fill();
  return k;
}

export function createDemo(opts = {}) {
  const { gold = false, dualLight = false } = opts;

  const PW = 120,
    PH = 236,
    PR = 22,
    BZ = 6.5;
  const CX = 412,
    CY = 162,
    PERSP = 680,
    ROT = 34;

  const PAL = gold
    ? {
        bg0: "#140e06",
        bg1: "#050302",
        ink: "#fff8eb",
        muted: "#cbb286",
        line: "rgba(255,248,235,.26)",
      }
    : {
        bg0: "#0a132c",
        bg1: "#030611",
        ink: "#f3f6ff",
        muted: "#8ea4d8",
        line: "rgba(243,246,255,.26)",
      };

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
      const r = rng(73);
      const dust = Array.from({ length: 34 }, () => ({
        x: 240 + r() * 320,
        y: r() * 340,
        s: 0.6 + r() * 1.5,
        v: 6 + r() * 11,
        ph: r() * 6.28,
      }));
      return {
        c: cv.getContext("2d"),
        rc,
        rcx: rc.getContext("2d"),
        grain: grainTile(31),
        tex: makeKeynoteLockScreenTex(gold),
        mesh: makeBodyMesh(PW, PH, PR, BZ),
        dust,
      };
    },
    render(s, t, a, lv) {
      const L = !a ? 0 : lv == null ? 4 : lv; // 1=정면 평면, 2=+회전 원근, 3=+역광 림 라이트·티타늄 옆면, 4=+OLED 웨이크업·바닥 반사·타이포
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";

      c.fillStyle = lg(c, 0, 0, 0, 360, [
        [0, PAL.bg0],
        [1, PAL.bg1],
      ]);
      c.fillRect(0, 0, 640, 360);

      // 3단계 이상: 암전 속에서 기기 뒤를 가로지르는 강렬한 역광 림 라이트 후광
      const sweep = L >= 3 ? E.inOutC(seg(t, 0.15, 3.3)) : 0.5;
      const lx = lerp(CX - 135, CX + 135, sweep);
      if (L >= 3) {
        const gl = c.createRadialGradient(lx, 144, 6, lx, 152, 255);
        gl.addColorStop(0, gold ? "rgba(251,191,36,.42)" : "rgba(56,189,248,.42)");
        gl.addColorStop(0.45, gold ? "rgba(180,83,9,.14)" : "rgba(29,78,216,.16)");
        gl.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = gl;
        c.fillRect(0, 0, 640, 360);

        if (dualLight) {
          const lx2 = lerp(CX + 135, CX - 135, sweep);
          const gl2 = c.createRadialGradient(lx2, 198, 6, lx2, 198, 210);
          gl2.addColorStop(0, "rgba(255,120,60,.32)");
          gl2.addColorStop(1, "rgba(0,0,0,0)");
          c.fillStyle = gl2;
          c.fillRect(0, 0, 640, 360);
        }
      }

      const rot = L >= 2;
      const yaw = rot
        ? t < 3.1
          ? lerp(-ROT, ROT * 0.85, E.inOutC(seg(t, 0.2, 3.1)))
          : lerp(ROT * 0.85, -22, E.outC(seg(t, 3.1, 4.6)))
        : 0;
      const pitch = rot ? 10 : 0;
      const zoom = L >= 4 ? lerp(0.95, 1.05, E.outC(seg(t, 0, 4.6))) : 1;
      const D = L >= 3 ? 13 : rot ? 1.5 : 0;

      // 백라이트 이동에 따라 실시간으로 변하는 3D 조명 법선 벡터
      const lvRaw = [lerp(-0.85, 0.85, sweep), -0.45, -0.52];
      const lvNorm = Math.hypot(...lvRaw) || 1;
      const dynLV = lvRaw.map((v) => v / lvNorm);

      const cam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP, zoom });
      const fy = cam.proj(0, PH / 2, 0)[1];

      const rimStops = gold
        ? [
            [0, "#fef08a"],
            [0.35, "#b4781c"],
            [0.7, "#291a05"],
            [1, "#fde047"],
          ]
        : [
            [0, "#e0f2fe"],
            [0.35, "#2b5299"],
            [0.7, "#070e24"],
            [1, "#7fe0ff"],
          ];
      const sideLight = gold ? [255, 236, 160] : [205, 244, 255];
      const sideDark = gold ? [18, 12, 4] : [6, 11, 28];

      // L=3에서는 암전 실루엣에서 티타늄 림만 먼저 빛나고, L=4에서 OLED 화면이 서서히 깨어남(Wake-up)
      const wakeAlpha = L <= 2 ? 1 : L === 3 ? 0.14 + 0.35 * E.outC(seg(t, 1.2, 2.8)) : E.inOutC(seg(t, 0.85, 2.4));

      const drawScene = (g) => {
        g.save();
        drawExtrudedDevice(g, s.mesh, cam, {
          depth: D,
          tex: s.tex,
          gx: 6,
          gy: 12,
          glare: L >= 3,
          glarePos: sweep,
          glareAlpha: 0.34 * wakeAlpha,
          cameraHole: true,
          bezelCol: "#02040a",
          backFill: "#03050c",
          rimStops,
          sideDark,
          sideLight,
          rimStroke: gold ? "rgba(254,240,138,.82)" : "rgba(165,243,252,.82)",
          rimWidth: 1.25,
          lv: dynLV,
          screenAlpha: wakeAlpha,
        });
        g.restore();
      };

      if (L >= 4) {
        const half = Math.abs(cam.cy_) * (PW / 2) + Math.abs(cam.sy_) * (D / 2) + 20;
        drawFloorReflectionAndShadow(c, s.rcx, s.rc, drawScene, CX, fy, half, 0.36);
      }
      drawScene(c);

      // 4단계: 역광 속을 부유하는 스튜디오 미세 먼지 입자 + 좌측 키노트 히어로 타이포 리빌 (d08 제품 히어로 스타일)
      if (L >= 3) {
        s.dust.forEach((d) => {
          const y = (((d.y - t * d.v) % 340) + 340) % 340;
          const x = d.x + Math.sin(t * 0.9 + d.ph) * 6;
          const dist = Math.hypot(x - lx, y - 155) / 190;
          const al = Math.max(0, 1 - dist) * (0.45 + 0.55 * Math.sin(t * 2.2 + d.ph));
          if (al > 0.02) {
            c.fillStyle = gold
              ? `rgba(253,224,138,${(al * 0.75).toFixed(3)})`
              : `rgba(165,243,252,${(al * 0.75).toFixed(3)})`;
            c.beginPath();
            c.arc(x, y, d.s, 0, Math.PI * 2);
            c.fill();
          }
        });
      }

      if (L >= 4) {
        const tp = E.outC(seg(t, 1.1, 2.5));
        if (tp > 0) {
          c.save();
          c.globalAlpha = tp;
          T(c, "KEYNOTE TEASER · RIM LIGHT", 58, 128, 9.5, gold ? "#fbbf24" : "#7fe0ff", 700, "left", MONO);
          T(c, "TITANIUM PRO", 56, 162, 30, PAL.ink, 700, "left", SANS);
          T(c, "어둠 속에서 윤곽이 먼저 깨어나다", 58, 188, 13, PAL.muted, 500, "left", SANS);
          c.fillStyle = gold ? "rgba(251,191,36,.35)" : "rgba(127,224,255,.35)";
          c.fillRect(58, 204, 140 * tp, 1.5);
          T(c, "PEAK 2,000 NITS · 120Hz OLED", 58, 222, 8.5, PAL.muted, 600, "left", MONO);
          c.restore();
        }
      }

      const names = ["연출 전", "평면", "회전 원근", "림 라이트", "웨이크업 반사"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

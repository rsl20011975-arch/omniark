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
} from "./shared/device3d.js";

const PAL = {
  bg0: "#1a2368",
  bg1: "#0d1238",
  ink: "#f3f6ff",
  muted: "#a5b4eb",
  accent: "#ffd166",
  accent2: "#7fe0ff",
  line: "rgba(243,246,255,.28)",
};

// 기기 본체 바닥 화면 (카드들이 Z축으로 분리되어 떠오른 자리의 베이스 슬롯 도면)
function makeLayerBaseScreenTex() {
  const W = 104,
    H = 216;
  const k = mk(W * 2, H * 2),
    c = k.getContext("2d");
  c.scale(2, 2);

  c.fillStyle = lg(c, 0, 0, W, H, [
    [0, "#101a42"],
    [1, "#090f28"],
  ]);
  c.fillRect(0, 0, W, H);

  // 미세 블루프린트 격자
  c.strokeStyle = "rgba(127,224,255,.07)";
  c.lineWidth = 0.5;
  for (let x = 8; x < W; x += 12) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x, H);
    c.stroke();
  }
  for (let y = 8; y < H; y += 12) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(W, y);
    c.stroke();
  }

  T(c, "09:41", 10, 16, 7, "#7fe0ff", 600, "left", MONO);
  T(c, "UI LAYER STACK", 10, 30, 8.5, "#dbe6ff", 700, "left", MONO);

  // 3개의 슬롯 흔적 (점선 테두리)
  [
    [38, 56, "SLOT 01 · HERO CHART"],
    [102, 46, "SLOT 02 · KPI METRICS"],
    [156, 36, "SLOT 03 · ACTION BAR"],
  ].forEach(([sy, sh, lbl]) => {
    rr(c, 8, sy, W - 16, sh, 8);
    c.fillStyle = "rgba(6,10,26,.65)";
    c.fill();
    c.save();
    c.setLineDash([2.5, 2.5]);
    c.strokeStyle = "rgba(127,224,255,.28)";
    c.lineWidth = 0.8;
    c.stroke();
    c.restore();
    T(c, lbl, W / 2, sy + sh / 2 + 2.5, 6.2, "rgba(127,224,255,.45)", 600, "center", MONO);
  });

  rr(c, 28, 201, 48, 8, 4);
  c.fillStyle = "rgba(127,224,255,.18)";
  c.fill();
  return k;
}

// Z축으로 분리되어 떠오르는 3단 고해상도 UI 레이어 텍스처
function makeStratumTex(idx) {
  if (idx === 0) {
    // Layer 1: 히어로 매출 차트 카드 (92 x 56)
    const W = 92,
      H = 56,
      k = mk(W * 2, H * 2),
      c = k.getContext("2d");
    c.scale(2, 2);
    rr(c, 0, 0, W, H, 9);
    c.fillStyle = lg(c, 0, 0, W, H, [
      [0, "#f5f8ff"],
      [1, "#dce6fc"],
    ]);
    c.fill();
    c.strokeStyle = "rgba(37,99,235,.25)";
    c.lineWidth = 1;
    c.stroke();
    T(c, "이번 달 총매출", 8, 13, 7.2, "#3b4c8a", 600);
    T(c, "+42%", W - 8, 13, 7.5, "#2563eb", 700, "right", MONO);
    T(c, "₩48.9M", 8, 28, 13.5, "#111f4d", 700, "left", MONO);
    const pts = [
      [8, 48],
      [22, 41],
      [36, 44],
      [50, 34],
      [66, 37],
      [84, 27],
    ];
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = "#2563eb";
    c.lineWidth = 2;
    c.stroke();
    return { tex: k, w: W, h: H, py: -42, pz: -28, tag: "Z +28px" };
  }
  if (idx === 1) {
    // Layer 2: 중간 KPI 지표 카드 (92 x 46)
    const W = 92,
      H = 46,
      k = mk(W * 2, H * 2),
      c = k.getContext("2d");
    c.scale(2, 2);
    rr(c, 0, 0, W, H, 9);
    c.fillStyle = lg(c, 0, 0, W, H, [
      [0, "#2563eb"],
      [1, "#1d4ed8"],
    ]);
    c.fill();
    c.strokeStyle = "rgba(127,224,255,.55)";
    c.lineWidth = 1;
    c.stroke();
    T(c, "활성 구독자", 8, 13, 7.2, "#bfdbfe", 600);
    T(c, "12,840명", 8, 27, 11.5, "#ffffff", 700, "left", MONO);
    T(c, "+18.4%", W - 8, 27, 7.5, "#ffd166", 700, "right", MONO);
    rr(c, 8, 34, W - 16, 5, 2.5);
    c.fillStyle = "rgba(0,0,0,.28)";
    c.fill();
    rr(c, 8, 34, (W - 16) * 0.82, 5, 2.5);
    c.fillStyle = "#7fe0ff";
    c.fill();
    return { tex: k, w: W, h: H, py: 17, pz: -54, tag: "Z +54px" };
  }
  // Layer 3: 최상단 실시간 액션 바 (92 x 36)
  const W = 92,
    H = 36,
    k = mk(W * 2, H * 2),
    c = k.getContext("2d");
  c.scale(2, 2);
  rr(c, 0, 0, W, H, 9);
  c.fillStyle = lg(c, 0, 0, 0, H, [
    [0, "#1e3278"],
    [1, "#111c4a"],
  ]);
  c.fill();
  c.strokeStyle = "#ffd166";
  c.lineWidth = 1;
  c.stroke();
  c.fillStyle = "#ffd166";
  c.beginPath();
  c.arc(11, 13, 3.5, 0, Math.PI * 2);
  c.fill();
  T(c, "실시간 정산 완료", 18, 16, 7.8, "#ffffff", 700);
  T(c, "방금 전 · ₩3,420,000", 8, 28, 7, "#9eb0e5", 500, "left", MONO);
  return { tex: k, w: W, h: H, py: 66, pz: -80, tag: "Z +80px" };
}

export function createDemo(opts = {}) {
  const { gapScale = 1.0, lightFrame = false } = opts;

  const PW = 118,
    PH = 230,
    PR = 20,
    BZ = 7;
  const CX = 358,
    CY = 168,
    PERSP = 680;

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
        grain: grainTile(19),
        baseTex: makeLayerBaseScreenTex(),
        strata: [makeStratumTex(0), makeStratumTex(1), makeStratumTex(2)],
        mesh: makeBodyMesh(PW, PH, PR, BZ),
      };
    },
    render(s, t, a, lv) {
      const L = !a ? 0 : lv == null ? 4 : lv; // 1=정면 평면, 2=+아이소메트릭 회전 원근, 3=+두께 빛, 4=+Z축 3단 분해 팝아웃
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
      // 분해 조감도(Exploded Isometric View)가 가장 잘 보이도록 좌측 사선(-34° ~ -24°) + 상단 부감(18°) 유지
      const yaw = rot
        ? t < 3.0
          ? lerp(-36, -18, E.inOutC(seg(t, 0.2, 3.0)))
          : lerp(-18, -28, E.outC(seg(t, 3.0, 4.6)))
        : 0;
      const pitch = rot ? 18 : 0;
      const zoom = L >= 4 ? 1 + 0.05 * E.inOutC(seg(t, 0, 4.6)) : 1;
      const D = L >= 3 ? 11 : rot ? 1.5 : 0;

      const cam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP, zoom });
      const fy = cam.proj(0, PH / 2, 0)[1] + 2;

      const rimStops = lightFrame
        ? [
            [0, "#f8faff"],
            [0.5, "#94a6d8"],
            [1, "#2f417d"],
          ]
        : [
            [0, "#8fa3df"],
            [0.5, "#2d3f82"],
            [1, "#0c1534"],
          ];
      const sideLight = lightFrame ? [242, 246, 255] : [200, 214, 252];
      const sideDark = lightFrame ? [64, 82, 138] : [16, 28, 70];

      const drawScene = (g) => {
        g.save();
        drawExtrudedDevice(g, s.mesh, cam, {
          depth: D,
          tex: s.baseTex,
          gx: 6,
          gy: 12,
          glare: L >= 3,
          glarePos: (-yaw / 36) * 0.5 + 0.4,
          glareAlpha: 0.18,
          cameraHole: true,
          rimStops,
          sideDark,
          sideLight,
        });

        const zf = -D / 2;
        // L <= 3에서는 카드 3장이 폰 화면 표면(z = zf - 0.6)에 착 붙어 있고,
        // L === 4에서는 Z축 공중(-28, -54, -80)으로 계단식 분해 팝아웃!
        s.strata.forEach((st, idx) => {
          const d0 = 0.55 + idx * 0.28;
          const popQ = L >= 4 ? E.outBack(seg(t, d0, d0 + 0.75)) : 0;
          const z = lerp(zf - 0.6, st.pz * gapScale, popQ);

          // 4단계: 슬롯 네 모서리에서 부양한 카드 네 모서리로 이어지는 3D Z축 투영 가이드선
          if (L >= 4 && popQ > 0.08) {
            g.save();
            g.strokeStyle = "rgba(127,224,255,.38)";
            g.lineWidth = 0.8;
            g.setLineDash([2.5, 2.5]);
            [
              [-st.w / 2 + 4, st.py - st.h / 2 + 4],
              [st.w / 2 - 4, st.py - st.h / 2 + 4],
              [st.w / 2 - 4, st.py + st.h / 2 - 4],
              [-st.w / 2 + 4, st.py + st.h / 2 - 4],
            ].forEach(([cx, cy]) => {
              const p0 = cam.proj(cx, cy, zf - 0.4),
                p1 = cam.proj(cx, cy, z);
              g.beginPath();
              g.moveTo(p0[0], p0[1]);
              g.lineTo(p1[0], p1[1]);
              g.stroke();
            });
            g.restore();
          }

          drawFloatingCard3D(g, st.tex, cam, {
            px: 0,
            py: st.py,
            pz: z,
            w: st.w,
            h: st.h,
            alpha: 1,
            castShadowZ: L >= 4 && popQ > 0.05 ? zf - 0.4 : null,
            shadowAlpha: 0.35 * Math.min(1, popQ),
          });

          // Z축 고도 태그 (Z +28px, Z +54px, Z +80px)
          if (L >= 4 && popQ > 0.35) {
            const tagPt = cam.proj(st.w / 2 + 8, st.py, z);
            T(g, st.tag, tagPt[0], tagPt[1] + 3, 7.5, idx === 2 ? "#ffd166" : "#7fe0ff", 700, "left", MONO);
          }
        });

        g.restore();
      };

      if (L >= 4) {
        const half = Math.abs(cam.cy_) * (PW / 2) + Math.abs(cam.sy_) * (D / 2) + 22;
        drawFloorReflectionAndShadow(c, s.rcx, s.rc, drawScene, CX, fy, half, 0.32);
      }
      drawScene(c);

      const names = ["연출 전", "평면", "사선 원근", "두께 빛", "Z축 팝아웃"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

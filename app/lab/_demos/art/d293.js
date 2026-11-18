/* eslint-disable */
// @ts-nocheck
import { seg, lerp, E, el, rr } from "./helpers.js";
import {
  T,
  lg,
  mk,
  MONO,
  rrPoly,
  tri,
  grainTile,
  makeBodyMesh,
  makeCamera,
  drawExtrudedDevice,
  drawFloorReflectionAndShadow,
  drawFilmAndStages,
} from "./shared/device3d.js";

const PAL = {
  bg0: "#151e4d",
  bg1: "#090d26",
  ink: "#f3f6ff",
  muted: "#a5b5eb",
  accent: "#ffd166",
  accent2: "#7fe0ff",
  line: "rgba(243,246,255,.28)",
};

// 유리 카드 뒤에서 강렬한 색채가 투과되도록 설계된 고채도 핀테크 앱 화면
function makeVividBacklitPhoneTex() {
  const W = 98,
    H = 212;
  const k = mk(W * 2, H * 2),
    c = k.getContext("2d");
  c.scale(2, 2);

  c.fillStyle = lg(c, 0, 0, W, H, [
    [0, "#10183b"],
    [1, "#080c22"],
  ]);
  c.fillRect(0, 0, W, H);

  // 유리 투과용 3색 고채도 광원 오브 (코랄 핑크 · 일렉트릭 시안 · 앰버 골드)
  [
    [24, 72, 46, "rgba(255,94,126,.88)"],
    [74, 114, 50, "rgba(56,189,248,.88)"],
    [30, 154, 42, "rgba(251,191,36,.82)"],
  ].forEach(([ox, oy, rad, col]) => {
    const g = c.createRadialGradient(ox, oy, 2, ox, oy, rad);
    g.addColorStop(0, col);
    g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  });

  T(c, "09:41", 10, 16, 7.2, "#dbeafe", 600, "left", MONO);
  T(c, "글래스 페이", 10, 35, 14.5, "#ffffff", 700);
  T(c, "실시간 컬러 오브 광원 투과", 10, 47, 7.5, "#bae6fd", 500);

  // 중앙 네온 링
  c.lineWidth = 8;
  c.lineCap = "round";
  c.strokeStyle = "rgba(255,255,255,.16)";
  c.beginPath();
  c.arc(49, 102, 28, 0, Math.PI * 2);
  c.stroke();
  c.strokeStyle = lg(c, 20, 74, 78, 130, [
    [0, "#ff5e7e"],
    [0.5, "#ffd166"],
    [1, "#38bdf8"],
  ]);
  c.beginPath();
  c.arc(49, 102, 28, -1.57, -1.57 + 6.28 * 0.78);
  c.stroke();
  T(c, "78%", 49, 107, 14, "#ffffff", 700, "center", MONO);

  [
    ["결제", "128만"],
    ["적립", "4.2만"],
  ].forEach(([a, b], i) => {
    rr(c, 10 + i * 41, 146, 37, 32, 7);
    c.fillStyle = "rgba(255,255,255,.14)";
    c.fill();
    T(c, a, 15 + i * 41, 158, 7.2, "#e0f2fe", 600);
    T(c, b, 15 + i * 41, 171, 9, "#ffffff", 700, "left", MONO);
  });

  rr(c, 26, 193, 46, 8, 4);
  c.fillStyle = "rgba(255,255,255,.28)";
  c.fill();
  return k;
}

// 투명 바탕 위에 글자와 아이콘만 선명하게 그린 유리 카드 텍스트 오버레이 텍스처
function makeGlassOverlayTextTex(label, val, badge, dotCol) {
  const W = 122,
    H = 54;
  const k = mk(W * 2, H * 2),
    c = k.getContext("2d");
  c.scale(2, 2);

  c.fillStyle = dotCol;
  c.beginPath();
  c.arc(14, 16, 4.2, 0, Math.PI * 2);
  c.fill();

  T(c, label, 23, 19, 9.2, "#ffffff", 700);
  T(c, "GLASS", W - 11, 18, 6.5, "rgba(255,255,255,.72)", 600, "right", MONO);
  T(c, val, 12, 41, 15.5, "#ffffff", 700, "left", MONO);

  rr(c, W - 40, 29, 29, 15, 7.5);
  c.fillStyle = "rgba(255,255,255,.2)";
  c.fill();
  T(c, badge, W - 25.5, 39.5, 7.8, dotCol, 700, "center", MONO);
  return k;
}

export function createDemo(opts = {}) {
  const { cardCount = 2, darkGlass = false } = opts;

  const PW = 116,
    PH = 228,
    PR = 20,
    BZ = 7;
  const CX = 350,
    CY = 162,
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
      // d52(유리 카드)와 동일한 다단계 다운샘플 실시간 백드롭 블러 버퍼
      const b1 = mk(320, 180),
        b2 = mk(128, 72),
        b3 = mk(64, 36);
      return {
        cv,
        c: cv.getContext("2d"),
        rc,
        rcx: rc.getContext("2d"),
        b1,
        b2,
        b3,
        grain: grainTile(43),
        tex: makeVividBacklitPhoneTex(),
        cardPolyLocal: rrPoly(122, 54, 12, 6),
        cardOverlays: [
          makeGlassOverlayTextTex("글래스 카드 결제", "₩128,400", "+12%", "#7fe0ff"),
          makeGlassOverlayTextTex("볼트 금고 예치금", "₩4.82M", "SAFE", "#ffd166"),
          makeGlassOverlayTextTex("리워드 캐시백", "+₩14,200", "78%", "#ff8da1"),
        ],
        mesh: makeBodyMesh(PW, PH, PR, BZ),
      };
    },
    render(s, t, a, lv) {
      const L = !a ? 0 : lv == null ? 4 : lv; // 1=정면 평면, 2=+회전 원근, 3=+두께·유리 빛, 4=+실시간 백드롭 블러 3D 유리 카드
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";

      c.fillStyle = lg(c, 0, 0, 0, 360, [
        [0, PAL.bg0],
        [1, PAL.bg1],
      ]);
      c.fillRect(0, 0, 640, 360);

      // 배경 네온 오브 광원 (유리 카드 가장자리에서도 굴절·투과되도록 배치)
      [
        [310, 125, 160, "rgba(255,94,126,.22)"],
        [395, 185, 175, "rgba(56,189,248,.24)"],
      ].forEach(([ox, oy, rad, col]) => {
        const g = c.createRadialGradient(ox, oy, 6, ox, oy, rad);
        g.addColorStop(0, col);
        g.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g;
        c.fillRect(0, 0, 640, 360);
      });

      const rot = L >= 2;
      const yaw = rot
        ? t < 3.0
          ? lerp(-ROT, ROT, E.inOutC(seg(t, 0.3, 3.0)))
          : lerp(ROT, ROT * 0.68, E.outC(seg(t, 3.0, 4.4)))
        : 0;
      const pitch = rot ? 8 : 0;
      const zoom = L >= 4 ? 1 + 0.06 * E.inOutC(seg(t, 0, 4.6)) : 1;
      const D = L >= 3 ? 10 : rot ? 1.5 : 0;

      const cam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP, zoom });
      const fy = cam.proj(0, PH / 2, 0)[1];

      const drawPhoneOnly = (g) => {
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
        g.restore();
      };

      if (L >= 4) {
        const half = Math.abs(cam.cy_) * (PW / 2) + Math.abs(cam.sy_) * (D / 2) + 18;
        drawFloorReflectionAndShadow(c, s.rcx, s.rc, drawPhoneOnly, CX, fy, half, 0.34);
      }
      drawPhoneOnly(c);

      // 4단계: d52와 동일한 실시간 다단계 다운샘플 백드롭 블러(Backdrop Blur) + 3D 원근 프로스티드 글래스 카드
      if (L >= 4) {
        // 현재 그려진 3D 스마트폰 화면을 3단계 다운샘플링하여 진짜 가우시안 블러 버퍼 생성
        [
          [s.cv, s.b1],
          [s.b1, s.b2],
          [s.b2, s.b3],
        ].forEach(([src, dst]) => {
          const dx = dst.getContext("2d");
          dx.globalCompositeOperation = "copy";
          dx.imageSmoothingEnabled = true;
          dx.imageSmoothingQuality = "high";
          dx.drawImage(src, 0, 0, dst.width, dst.height);
        });

        const zf = -D / 2;
        const specs =
          cardCount >= 3
            ? [
                [0, 52, -56, -34, 0.8],
                [1, -54, 4, -56, 1.1],
                [2, 46, 62, -78, 1.4],
              ]
            : [
                [0, 48, -42, -38, 0.85],
                [1, -50, 44, -64, 1.25],
              ];

        const CW = 122,
          CH = 54;
        specs.forEach(([k, px, py, pz, d0]) => {
          const q = E.outBack(seg(t, d0, d0 + 0.72)),
            al = Math.min(1, seg(t, d0, d0 + 0.35));
          if (al <= 0.01) return;
          const z = lerp(zf - 2, pz, q);
          const sc = lerp(0.72, 1, q);

          // 3D 공간에 투영된 둥근 유리 카드 윤곽선
          const P = s.cardPolyLocal.map(([lx, ly]) => cam.proj(px + lx * sc, py + ly * sc, z));
          const xs = P.map((p) => p[0]),
            ys = P.map((p) => p[1]),
            x0 = Math.min(...xs),
            x1 = Math.max(...xs),
            y0 = Math.min(...ys),
            y1 = Math.max(...ys);

          // 기기 위에 드리워지는 부드러운 유리 그림자
          const SP = s.cardPolyLocal.map(([lx, ly]) => cam.proj(px + lx * sc + 3, py + ly * sc + 5, zf - 0.5));
          c.save();
          c.globalAlpha = al * 0.24;
          c.beginPath();
          SP.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
          c.closePath();
          c.fillStyle = "#020512";
          c.fill();
          c.restore();

          // 1) 3D 유리 카드 내부: 실시간 블러 처리된 뒤쪽 3D 폰 이미지(s.b3) 투과 + 프로스티드 코팅 + 빛 줄기
          c.save();
          c.globalAlpha = al;
          c.beginPath();
          P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
          c.closePath();
          c.clip();

          // 뒤쪽 3D 스마트폰 배경을 실시간 블러+굴절(Refraction offset +3px)시켜 그린다!
          c.imageSmoothingEnabled = true;
          c.imageSmoothingQuality = "high";
          c.drawImage(s.b3, -2, -2, 644, 364);
          c.globalAlpha = al * 0.45;
          c.drawImage(s.b2, -1, -1, 642, 362);
          c.globalAlpha = al;

          // 프로스티드 유리 반투명 틴트
          c.fillStyle = darkGlass
            ? lg(c, x0, y0, x1, y1, [
                [0, "rgba(15,23,54,.62)"],
                [1, "rgba(8,13,34,.48)"],
              ])
            : lg(c, x0, y0, x1, y1, [
                [0, "rgba(255,255,255,.26)"],
                [0.5, "rgba(210,230,255,.12)"],
                [1, "rgba(255,255,255,.18)"],
              ]);
          c.fillRect(x0, y0, x1 - x0, y1 - y0);

          // 미세 유리 입자 노이즈
          c.globalAlpha = al * 0.06;
          c.fillStyle = c.createPattern(s.grain, "repeat");
          c.fillRect(x0, y0, x1 - x0, y1 - y0);
          c.globalAlpha = al;

          // 유리 표면을 스쳐 지나가는 사선 스페큘러 광택
          const sw = (-yaw / ROT) * 0.5 + 0.5;
          const sx = lerp(x0 - 20, x1 + 20, sw);
          c.fillStyle = lg(c, sx - 28, y0, sx + 28, y1, [
            [0, "rgba(255,255,255,0)"],
            [0.5, "rgba(255,255,255,.28)"],
            [1, "rgba(255,255,255,0)"],
          ]);
          c.fillRect(x0, y0, x1 - x0, y1 - y0);

          // 2) 3D 원근 삼각형 메쉬(tri)로 카드 위 한글 타이포그래피 매핑 (pad=0으로 격자 이음선 완벽 제거)
          const GX = 4,
            GY = 2,
            gr = [];
          for (let j = 0; j <= GY; j++) {
            gr.push([]);
            for (let i = 0; i <= GX; i++) {
              gr[j].push(
                cam.proj(px + (-CW / 2 + (CW * i) / GX) * sc, py + (-CH / 2 + (CH * j) / GY) * sc, z - 0.1)
              );
            }
          }
          const ov = s.cardOverlays[k];
          for (let j = 0; j < GY; j++) {
            for (let i = 0; i < GX; i++) {
              const u0 = (i * ov.width) / GX,
                u1 = ((i + 1) * ov.width) / GX,
                v0 = (j * ov.height) / GY,
                v1 = ((j + 1) * ov.height) / GY;
              tri(c, ov, [[u0, v0], [u1, v0], [u1, v1]], [gr[j][i], gr[j][i + 1], gr[j + 1][i + 1]], 0);
              tri(c, ov, [[u0, v0], [u1, v1], [u0, v1]], [gr[j][i], gr[j + 1][i + 1], gr[j + 1][i]], 0);
            }
          }
          c.restore();

          // 3) 유리 모서리 스페큘러 림 보더 (1.3px 그라디언트 광택 테두리)
          c.save();
          c.globalAlpha = al;
          c.beginPath();
          P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
          c.closePath();
          c.strokeStyle = lg(c, x0, y0, x1, y1, [
            [0, "rgba(255,255,255,.88)"],
            [0.5, "rgba(127,224,255,.28)"],
            [1, "rgba(255,255,255,.62)"],
          ]);
          c.lineWidth = 1.3;
          c.stroke();
          c.restore();
        });
      }

      const names = ["연출 전", "평면", "회전 원근", "두께 빛", "글래스 반사"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

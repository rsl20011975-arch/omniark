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
  makeLaptopDashTex,
  makeCardTex,
} from "./shared/device3d.js";

const PAL = {
  bg0: "#1c3580",
  bg1: "#122254",
  ink: "#f3f6ff",
  muted: "#aebcf0",
  accent: "#ffd166",
  accent2: "#7fe0ff",
  line: "rgba(243,246,255,.3)",
};

function makeKeyboardDeckTex(silver = false) {
  const k = mk(492, 312),
    c = k.getContext("2d");
  c.scale(2, 2);
  const W = 246,
    H = 156;
  c.fillStyle = lg(c, 0, 0, W, H, silver ? [[0, "#e2e8f8"], [1, "#b4c2e4"]] : [[0, "#2b3d78"], [1, "#182552"]]);
  c.fillRect(0, 0, W, H);
  // 키보드 웰(움푹 들어간 키 영역)
  rr(c, 18, 14, W - 36, 84, 5);
  c.fillStyle = silver ? "#1e2b56" : "#0b122c";
  c.fill();
  // 키캡 그리드
  const cols = 12,
    rows = 4,
    kw = (W - 44) / cols,
    kh = 76 / rows;
  c.fillStyle = silver ? "rgba(255,255,255,.16)" : "rgba(174,188,240,.14)";
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      rr(c, 22 + col * kw + 1, 18 + r * kh + 1, kw - 2.5, kh - 2.5, 2);
      c.fill();
    }
  }
  // 트랙패드
  rr(c, W / 2 - 36, 106, 72, 40, 5);
  c.fillStyle = silver ? "rgba(30,43,86,.12)" : "rgba(255,255,255,.07)";
  c.fill();
  c.strokeStyle = "rgba(255,255,255,.18)";
  c.lineWidth = 0.8;
  c.stroke();
  return k;
}

export function createDemo(opts = {}) {
  const { silver = false, slow = false } = opts;

  const LW = 236,
    LH = 148,
    LR = 10,
    LBZ = 6;
  const BW = 246,
    BH = 154,
    BR = 10;
  const CX = 344,
    CY = 166,
    PERSP = 700;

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
        grain: grainTile(17),
        scrTex: makeLaptopDashTex({ title: "이번 주 매출 요약" }),
        deckTex: makeKeyboardDeckTex(silver),
        cards: [
          makeCardTex({ kind: "light", label: "이번 달 매출", val: "48.9M", badge: "+18%" }),
          makeCardTex({ kind: "dark", label: "실시간 동기화", sub: "대시보드 준비 완료", badge: "LIVE" }),
        ],
        lidMesh: makeBodyMesh(LW, LH, LR, LBZ),
        baseMesh: makeBodyMesh(BW, BH, BR, 4),
      };
    },
    render(s, t, a, lv) {
      const L = !a ? 0 : lv == null ? 4 : lv; // 1=정면 평면, 2=+3D 리드 오픈·원근, 3=+두께·상판 빛, 4=+바닥 반사·카드 팝아웃
      const c = s.c;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";

      c.fillStyle = lg(c, 0, 0, 0, 360, [
        [0, PAL.bg0],
        [1, PAL.bg1],
      ]);
      c.fillRect(0, 0, 640, 360);
      const gl = c.createRadialGradient(340, 136, 10, 340, 136, 290);
      gl.addColorStop(0, "rgba(127,224,255,.22)");
      gl.addColorStop(1, "rgba(127,224,255,0)");
      c.fillStyle = gl;
      c.fillRect(0, 0, 640, 360);

      const rot = L >= 2;
      const openDur = slow ? 3.2 : 2.1;
      const openQ = rot ? E.inOutC(seg(t, 0.25, 0.25 + openDur)) : 1;
      // 리드 열림 각도: 0도(수직 완전히 열림) ~ 74도(앞으로 덮여 닫힘)
      const foldDeg = rot ? lerp(72, -5, openQ) : 0;
      const yaw = rot
        ? t < 3.1
          ? lerp(-26, 22, E.inOutC(seg(t, 0.2, 3.1)))
          : lerp(22, 16, E.outC(seg(t, 3.1, 4.6)))
        : 0;
      const pitch = rot ? 16 : 0;
      const zoom = L >= 4 ? 1 + 0.05 * E.inOutC(seg(t, 0, 4.8)) : 1;
      const D = L >= 3 ? 8 : rot ? 1.8 : 0;

      const hingeY = 26; // 힌지 기준선 Y (하판 키보드 덱과 상판 화면이 모두 입체적으로 보이도록 배치)
      const rimStops = silver
        ? [
            [0, "#eef3ff"],
            [0.5, "#8a9cc9"],
            [1, "#2b3b6e"],
          ]
        : [
            [0, "#8fa2dc"],
            [0.5, "#2d3f80"],
            [1, "#0d1636"],
          ];
      const sideLight = silver ? [235, 242, 255] : [198, 212, 250];
      const sideDark = silver ? [54, 72, 126] : [18, 30, 74];

      // 1) 하판(Base Deck) 3D 카메라: 힌지(y = hingeY)에서 앞쪽(-Z)으로 66도 눕혀진 상태
      const deckTilt = ((rot ? 66 : 86) * Math.PI) / 180;
      const cDeck = Math.cos(deckTilt),
        sDeck = Math.sin(deckTilt);
      const baseCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        localRot: (lx, ly, lz, isDir) => {
          if (isDir) {
            return [lx, ly * cDeck - lz * sDeck, ly * sDeck + lz * cDeck];
          }
          const dy = ly + BH / 2; // 힌지(상단 가장자리 ly = -BH/2)를 원점으로
          const ry = dy * cDeck - lz * sDeck;
          const rz = dy * sDeck + lz * cDeck;
          return [lx, hingeY + ry, rz];
        },
      });

      // 2) 상판(Display Lid) 3D 카메라: 힌지(y = hingeY)를 축으로 foldDeg 만큼 앞으로 숙여진 상태
      const lidRad = (foldDeg * Math.PI) / 180;
      const cLid = Math.cos(lidRad),
        sLid = Math.sin(lidRad);
      const lidCam = makeCamera({
        cx: CX,
        cy: CY,
        yaw,
        pitch,
        persp: PERSP,
        zoom,
        localRot: (lx, ly, lz, isDir) => {
          if (isDir) {
            return [lx, ly * cLid - lz * sLid, ly * sLid + lz * cLid];
          }
          const dy = ly - LH / 2; // 힌지(하단 가장자리 ly = +LH/2)를 원점으로 (음수 위쪽)
          const ry = dy * cLid - lz * sLid;
          const rz = dy * sLid + lz * cLid;
          return [lx, hingeY + ry, rz];
        },
      });

      const fy = baseCam.proj(0, BH / 2, 0)[1] + 4;

      const drawScene = (g) => {
        g.save();
        // 하판 키보드 덱
        drawExtrudedDevice(g, s.baseMesh, baseCam, {
          depth: D,
          tex: s.deckTex,
          gx: 6,
          gy: 6,
          glare: L >= 3,
          glarePos: 0.5 - yaw / 60,
          glareAlpha: L >= 3 ? 0.16 * openQ : 0,
          cameraHole: false,
          bezelCol: silver ? "#98a9d4" : "#16234d",
          rimStops,
          sideDark,
          sideLight,
        });

        // 상판 디스플레이 리드 (열리면서 화면이 밝아짐)
        const scrWake = L >= 3 ? Math.min(1, 0.25 + 0.75 * E.outC(seg(openQ, 0.15, 0.85))) : 1;
        drawExtrudedDevice(g, s.lidMesh, lidCam, {
          depth: D * 0.85,
          tex: s.scrTex,
          gx: 8,
          gy: 6,
          glare: L >= 3,
          glarePos: -yaw / 52 * 0.5 + 0.5,
          glareAlpha: 0.24,
          cameraHole: true,
          rimStops,
          sideDark,
          sideLight,
          screenAlpha: scrWake,
        });

        // 4단계: 상판이 열린 뒤 화면 앞으로 튀어나오는 3D 플로팅 카드 2개
        if (L >= 4) {
          const t0 = 0.25 + openDur * 0.68;
          [
            [0, -96, -24, -36, t0],
            [1, 98, 22, -54, t0 + 0.35],
          ].forEach(([k, px, py, pz, d0]) => {
            const q = E.outBack(seg(t, d0, d0 + 0.7)),
              al = Math.min(1, seg(t, d0, d0 + 0.35));
            if (al <= 0) return;
            drawFloatingCard3D(g, s.cards[k], lidCam, {
              px,
              py,
              pz: lerp(-D / 2 - 2, pz, q),
              w: 106 * lerp(0.72, 1, q),
              h: 46 * lerp(0.72, 1, q),
              alpha: al,
              castShadowZ: -D / 2 - 0.5,
            });
          });
        }
        g.restore();
      };

      if (L >= 4) {
        drawFloorReflectionAndShadow(c, s.rcx, s.rc, drawScene, CX, fy, 148, 0.32);
      }
      drawScene(c);

      const names = ["연출 전", "평면", "리드 오픈", "두께 빛", "반사 카드"];
      drawFilmAndStages(c, s.grain, names, L, PAL.ink, PAL.muted, PAL.line);
    },
  };
}

export default createDemo();

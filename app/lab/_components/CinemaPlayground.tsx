"use client";

import { useEffect, useRef, useState } from "react";
import {
  lg,
  mk,
  grainTile,
  makeBodyMesh,
  makeCamera,
  drawExtrudedDevice,
  drawFloatingCard3D,
  drawFloorReflectionAndShadow,
  makePhoneAppTex,
  makeLaptopDashTex,
  makeCardTex,
} from "../_demos/art/shared/device3d.js";

const MODES = [
  { id: 0, tab: "1. 노트북 리드 오픈", desc: "상판(Lid)이 3D 힌지를 따라 열리며 대시보드와 플로팅 카드가 떠오르는 오프닝 리빌", hint: "마우스 상하: 리드 열림 각도 · 좌우: 3D 회전(Yaw)" },
  { id: 1, tab: "2. UI 레이어 팝아웃", desc: "3D 스마트폰 위로 핵심 카드 3장이 서로 다른 Z축 깊이로 분리 부양", hint: "마우스 이동: 3D 요(Yaw)·피치(Pitch) 시차 조작" },
  { id: 2, tab: "3. 다중 기기 동기화", desc: "노트북·태블릿·스마트폰 3대가 3D 공간에서 시차 회전하며 실시간 연동", hint: "마우스 좌우: 3대 기기 3D 시차 회전" },
  { id: 3, tab: "4. 클레이 미니멀 목업", desc: "카메라 홀을 덜어낸 무광 매트 세라믹 3D 바디로 UI 가독성 극대화", hint: "마우스 이동: 매트 클레이 법선 음영 회전" },
  { id: 4, tab: "5. 림 라이트 실루엣", desc: "암전 속에서 3D 티타늄 옆면 림 라이트가 먼저 흐른 뒤 화면이 깨어나는 티저", hint: "마우스 좌우: 백라이트 광원 및 금속 반사 이동" },
  { id: 5, tab: "6. 사선 화면 스크롤", desc: "3D 원근 투영된 기기 화면 내부에서 대시보드가 부드럽게 스크롤", hint: "마우스 상하: 화면 내부 스크롤 · 좌우: 3D 회전" },
  { id: 6, tab: "7. 폴더블 힌지 언폴드", desc: "중앙 3D 힌지를 축으로 좌·우 윙이 펼쳐지며 파노라마 UI로 확장", hint: "마우스 좌우: 폴더블 펼침 각도 제어" },
  { id: 7, tab: "8. 글래스 카드 투과", desc: "컬러 오브가 켜진 3D 스마트폰 앞으로 반투명 프로스티드 유리 카드가 부양", hint: "마우스 이동: 3D 유리 카드 시차 회전" },
];

export default function CinemaPlayground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);
  const [headline, setHeadline] = useState("매출 48.9M");
  const [subline, setSubline] = useState("목표 84% 달성");
  const [accentColor, setAccentColor] = useState("#2563eb");
  const [copied, setCopied] = useState(false);

  const stateRef = useRef({ active, headline, subline, accentColor });
  stateRef.current = { active, headline, subline, accentColor };
  const ptrRef = useRef({ x: 0.5, y: 0.35, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 1280;
    canvas.height = 720;
    const rc = mk(1280, 720);
    const rcx = rc.getContext("2d");
    const grain = grainTile(11);

    const phoneMesh = makeBodyMesh(112, 226, 20, 7);
    const lapMesh = makeBodyMesh(232, 146, 10, 6);
    const baseMesh = makeBodyMesh(244, 150, 10, 4);
    const tabMesh = makeBodyMesh(104, 146, 13, 5.5);
    const smPhoneMesh = makeBodyMesh(84, 168, 15, 5);
    const wingMesh = makeBodyMesh(96, 196, 14, 5);

    let cachedKey = "";
    let phoneTex: HTMLCanvasElement;
    let glassPhoneTex: HTMLCanvasElement;
    let darkPhoneTex: HTMLCanvasElement;
    let lapTex: HTMLCanvasElement;
    let cardLight: HTMLCanvasElement;
    let cardDark: HTMLCanvasElement;
    let cardGlass: HTMLCanvasElement;

    const ensureTextures = (hTxt: string, sTxt: string, acc: string) => {
      const key = `${hTxt}||${sTxt}||${acc}`;
      if (key === cachedKey) return;
      cachedKey = key;
      phoneTex = makePhoneAppTex({
        title: hTxt.slice(0, 8) || "오늘",
        subtitle: sTxt.slice(0, 14) || "실시간 동기화 완료",
        accent: acc,
        accent2: "#38bdf8",
        pct: 0.84,
        pctLabel: "84%",
      });
      glassPhoneTex = makePhoneAppTex({
        title: hTxt.slice(0, 8) || "글래스 페이",
        subtitle: sTxt.slice(0, 14) || "컬러 오브 투과",
        accent: acc,
        accent2: "#38bdf8",
        pct: 0.78,
        pctLabel: "78%",
        orbs: true,
      });
      darkPhoneTex = makePhoneAppTex({
        bgTop: "#142458",
        bgBot: "#091230",
        ink: "#f8faff",
        sub: "#9bb4f5",
        accent: acc,
        accent2: "#7fe0ff",
        title: hTxt.slice(0, 8) || "프로 스튜디오",
        subtitle: sTxt.slice(0, 14) || "티타늄 디스플레이",
        pct: 0.92,
        pctLabel: "92%",
        darkMode: true,
      });
      lapTex = makeLaptopDashTex({
        title: `${hTxt} · ${sTxt}`,
        accent: "#1f3a8a",
        accent2: acc,
      });
      cardLight = makeCardTex({
        kind: "light",
        label: sTxt.slice(0, 10) || "실시간 지표",
        val: hTxt.slice(0, 8) || "1,284",
        badge: "+18%",
        accentCol: acc,
      });
      cardDark = makeCardTex({
        kind: "dark",
        label: hTxt.slice(0, 10) || "새 알림",
        sub: sTxt.slice(0, 14) || "동기화가 완료되었어요",
        badge: "LIVE",
      });
      cardGlass = makeCardTex({
        kind: "glass",
        label: sTxt.slice(0, 10) || "글래스 카드",
        val: hTxt.slice(0, 9) || "₩128,400",
        badge: "+24%",
      });
    };

    let raf = 0;
    let t = 0;

    const loop = () => {
      t += 0.016;
      const { active: mode, headline: hTxt, subline: sTxt, accentColor: acc } = stateRef.current;
      ensureTextures(hTxt, sTxt, acc);
      const ptr = ptrRef.current;

      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      const bg0 = mode === 4 ? "#10204d" : "#1f3a8a";
      const bg1 = mode === 4 ? "#070e26" : "#15275e";
      ctx.fillStyle = lg(ctx, 0, 0, 0, 360, [
        [0, bg0],
        [1, bg1],
      ]);
      ctx.fillRect(0, 0, 640, 360);

      const spotX = mode === 4 && ptr.active ? 180 + ptr.x * 280 : 320;
      const gl = ctx.createRadialGradient(spotX, 136, 10, spotX, 140, 280);
      gl.addColorStop(0, "rgba(127,224,255,.24)");
      gl.addColorStop(1, "rgba(127,224,255,0)");
      ctx.fillStyle = gl;
      ctx.fillRect(0, 0, 640, 360);

      const CX = 320,
        CY = 162,
        PERSP = 700;
      const yaw = ptr.active ? (ptr.x - 0.5) * 56 : Math.sin(t * 0.95) * 24;
      const pitch = ptr.active ? 4 + ptr.y * 16 : 9;

      if (mode === 0) {
        const openQ = ptr.active ? Math.max(0.1, 1 - ptr.y) : 0.65 + 0.35 * Math.sin(t * 1.1);
        const foldDeg = 72 * (1 - openQ) - 5 * openQ;
        const hingeY = 26;
        const dRad = (66 * Math.PI) / 180,
          cD = Math.cos(dRad),
          sD = Math.sin(dRad);
        const baseCam = makeCamera({
          cx: CX,
          cy: CY,
          yaw,
          pitch: 15,
          persp: PERSP,
          localRot: (lx: number, ly: number, lz: number, isDir: boolean) => {
            if (isDir) return [lx, ly * cD - lz * sD, ly * sD + lz * cD];
            const dy = ly + 75;
            return [lx, hingeY + dy * cD - lz * sD, dy * sD + lz * cD];
          },
        });
        const lRad = (foldDeg * Math.PI) / 180,
          cL = Math.cos(lRad),
          sL = Math.sin(lRad);
        const lidCam = makeCamera({
          cx: CX,
          cy: CY,
          yaw,
          pitch: 15,
          persp: PERSP,
          localRot: (lx: number, ly: number, lz: number, isDir: boolean) => {
            if (isDir) return [lx, ly * cL - lz * sL, ly * sL + lz * cL];
            const dy = ly - 73;
            return [lx, hingeY + dy * cL - lz * sL, dy * sL + lz * cL];
          },
        });
        const fy = baseCam.proj(0, 75, 0)[1] + 4;
        const drawScene = (g: CanvasRenderingContext2D) => {
          drawExtrudedDevice(g, baseMesh, baseCam, { depth: 8, tex: null, cameraHole: false, backFill: "#20326e" });
          drawExtrudedDevice(g, lapMesh, lidCam, { depth: 7, tex: lapTex, gx: 7, gy: 5, glarePos: -yaw / 56 + 0.5 });
          drawFloatingCard3D(g, cardLight, lidCam, { px: -96, py: -20, pz: -36, w: 104, h: 45, castShadowZ: -4 });
          drawFloatingCard3D(g, cardDark, lidCam, { px: 96, py: 24, pz: -52, w: 104, h: 45, castShadowZ: -4 });
        };
        drawFloorReflectionAndShadow(ctx, rcx, rc, drawScene, CX, fy, 145, 0.3);
        drawScene(ctx);
      } else if (mode === 2) {
        const lapCam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP, ox: 4, oy: -12, oz: 24 });
        const tabCam = makeCamera({ cx: CX, cy: CY, yaw: yaw + 10, pitch, persp: PERSP, ox: -126, oy: 16, oz: -18 });
        const phnCam = makeCamera({ cx: CX, cy: CY, yaw: yaw - 12, pitch, persp: PERSP, ox: 122, oy: 22, oz: -44 });
        const fy = phnCam.proj(0, 84, 0)[1] + 2;
        const drawScene = (g: CanvasRenderingContext2D) => {
          drawExtrudedDevice(g, lapMesh, lapCam, { depth: 8, tex: lapTex, gx: 7, gy: 5 });
          drawExtrudedDevice(g, tabMesh, tabCam, { depth: 8, tex: phoneTex, gx: 5, gy: 8 });
          drawExtrudedDevice(g, smPhoneMesh, phnCam, { depth: 9, tex: phoneTex, gx: 5, gy: 10 });
          drawFloatingCard3D(g, cardLight, lapCam, { px: -44, py: -66, pz: -40, w: 102, h: 44 });
        };
        drawFloorReflectionAndShadow(ctx, rcx, rc, drawScene, CX, fy, 175, 0.3);
        drawScene(ctx);
      } else if (mode === 5) {
        const scrollY = ptr.active ? ptr.y * 55 : (Math.sin(t * 1.2) * 0.5 + 0.5) * 55;
        const scrollTex = makeLaptopDashTex({ title: `${hTxt} · ${sTxt}`, accent: "#1f3a8a", accent2: acc, scrollY });
        const cam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP });
        const fy = cam.proj(0, 76, 0)[1] + 10;
        const drawScene = (g: CanvasRenderingContext2D) => {
          drawExtrudedDevice(g, lapMesh, cam, { depth: 9, tex: scrollTex, gx: 8, gy: 6, glarePos: -yaw / 56 + 0.5 });
          drawFloatingCard3D(g, cardLight, cam, { px: 102, py: -40, pz: -38, w: 104, h: 44, castShadowZ: -5 });
          drawFloatingCard3D(g, cardDark, cam, { px: -102, py: 42, pz: -56, w: 104, h: 44, castShadowZ: -5 });
        };
        drawFloorReflectionAndShadow(ctx, rcx, rc, drawScene, CX, fy, 140, 0.32);
        drawScene(ctx);
      } else if (mode === 6) {
        const openQ = ptr.active ? ptr.x : 0.65 + 0.35 * Math.sin(t * 1.1);
        const foldDeg = 48 * (1 - openQ) + 6;
        const fRad = (foldDeg * Math.PI) / 180,
          cf = Math.cos(fRad),
          sf = Math.sin(fRad);
        const leftCam = makeCamera({
          cx: CX,
          cy: CY,
          yaw,
          pitch,
          persp: PERSP,
          localRot: (lx: number, ly: number, lz: number, isDir: boolean) => {
            if (isDir) return [lx * cf + lz * sf, ly, -lx * sf + lz * cf];
            const dx = lx - 48;
            return [-1.2 + dx * cf + lz * sf, ly, dx * sf + lz * cf];
          },
        });
        const rightCam = makeCamera({
          cx: CX,
          cy: CY,
          yaw,
          pitch,
          persp: PERSP,
          localRot: (lx: number, ly: number, lz: number, isDir: boolean) => {
            if (isDir) return [lx * cf - lz * sf, ly, lx * sf + lz * cf];
            const dx = lx + 48;
            return [1.2 + dx * cf - lz * sf, ly, -dx * sf + lz * cf];
          },
        });
        const sCam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP });
        const fy = sCam.proj(0, 98, 0)[1] + 2;
        const drawScene = (g: CanvasRenderingContext2D) => {
          drawExtrudedDevice(g, wingMesh, leftCam, { depth: 8, tex: phoneTex, gx: 5, gy: 9, cameraHole: false });
          drawExtrudedDevice(g, wingMesh, rightCam, { depth: 8, tex: phoneTex, gx: 5, gy: 9, cameraHole: true });
          drawFloatingCard3D(g, cardLight, sCam, { px: 78, py: -54, pz: -42, w: 102, h: 44 });
          drawFloatingCard3D(g, cardDark, sCam, { px: -78, py: 52, pz: -62, w: 102, h: 44 });
        };
        drawFloorReflectionAndShadow(ctx, rcx, rc, drawScene, CX, fy, 115, 0.32);
        drawScene(ctx);
      } else {
        // modes 1 (Layer popout), 3 (Clay), 4 (Rim light), 7 (Glass card)
        const cam = makeCamera({ cx: CX, cy: CY, yaw, pitch, persp: PERSP });
        const fy = cam.proj(0, 113, 0)[1];
        const isClay = mode === 3;
        const isRim = mode === 4;
        const isGlass = mode === 7;
        const drawScene = (g: CanvasRenderingContext2D) => {
          drawExtrudedDevice(g, phoneMesh, cam, {
            depth: isClay ? 13 : 10,
            tex: isRim ? darkPhoneTex : isGlass ? glassPhoneTex : phoneTex,
            gx: 6,
            gy: 12,
            glarePos: -yaw / 56 + 0.5,
            glareAlpha: isClay ? 0.08 : 0.24,
            cameraHole: !isClay,
            bezelCol: isClay ? "#e8effc" : "#070d24",
            rimStops: isClay
              ? [
                  [0, "#f8faff"],
                  [0.5, "#dce4f7"],
                  [1, "#a9b8dc"],
                ]
              : [
                  [0, "#8496cf"],
                  [0.5, "#2a3a78"],
                  [1, "#0c1534"],
                ],
            sideLight: isClay ? [250, 252, 255] : [196, 210, 248],
            sideDark: isClay ? [132, 148, 188] : [16, 28, 70],
          });
          drawFloatingCard3D(g, isGlass ? cardGlass : cardLight, cam, {
            px: 62,
            py: -54,
            pz: -34,
            w: 108,
            h: 46,
            castShadowZ: -5.5,
            pad: isGlass ? 0.05 : 0.65,
          });
          drawFloatingCard3D(g, isGlass ? cardGlass : cardDark, cam, {
            px: -64,
            py: 50,
            pz: -60,
            w: 108,
            h: 46,
            castShadowZ: -5.5,
            pad: isGlass ? 0.05 : 0.65,
          });
        };
        drawFloorReflectionAndShadow(ctx, rcx, rc, drawScene, CX, fy, 82, 0.34);
        drawScene(ctx);
      }

      ctx.save();
      ctx.globalCompositeOperation = "overlay";
      ctx.globalAlpha = 0.06;
      ctx.fillStyle = ctx.createPattern(grain, "repeat")!;
      ctx.fillRect(0, 0, 640, 360);
      ctx.restore();

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const copyPrompt = () => {
    const m = MODES[active];
    const txt = [
      `Canvas 2D 기반 "${m.tab.replace(/^\d+\.\s*/, "")}" 3D 기기 목업 장면을 만들어줘.`,
      `- 카메라 원근 거리(PERSP): 700, 둥근 사각 폴리곤(rrPoly) 3D 압출 두께 10px + 옆면 법선 조명(dot(normal, lightDir)) 적용`,
      `- 화면 및 플로팅 카드 텍스처: 2배 고해상도 오프스크린 캔버스를 삼각형 아핀 메쉬(tri)로 3D 원근 투영 매핑`,
      `- 화면 메인 문구: "${headline}" / 보조 지표: "${subline}" / 포인트 컬러: ${accentColor}`,
      `- 바닥 접지 타원 그림자와 상하 반전(destination-in 34%→0%) 바닥 반사 포함.`,
    ].join("\n");
    navigator.clipboard?.writeText(txt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      style={{
        margin: "24px 0 32px",
        padding: "24px",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-l)",
        background: "var(--panel)",
        display: "grid",
        gap: "16px",
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: "8px" }}>
        <div>
          <span className="kicker ko">실전 커스터마이저 · 3D 기기 목업 8종</span>
          <h2 style={{ fontSize: "var(--t20)", marginTop: "4px" }}>내 앱·서비스 문구와 브랜드 컬러로 3D 목업 바로 맞춰 보기</h2>
        </div>
        <span style={{ fontSize: "var(--t12)", color: "var(--faint)", fontFamily: "var(--mono)" }}>{MODES[active].hint}</span>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="fchip"
            aria-pressed={active === m.id}
            onClick={() => setActive(m.id)}
          >
            {m.tab}
          </button>
        ))}
      </div>

      <div className="artstage" style={{ aspectRatio: "16 / 9", maxHeight: 360, borderRadius: "var(--r-m)", border: "1px solid var(--line)", overflow: "hidden" }}>
        <canvas
          ref={canvasRef}
          style={{ width: "100%", height: "100%", display: "block", cursor: "grab" }}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            ptrRef.current.x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
            ptrRef.current.y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
            ptrRef.current.active = true;
          }}
          onPointerLeave={() => {
            ptrRef.current.active = false;
          }}
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "12px",
          alignItems: "end",
          fontSize: "var(--t12)",
        }}
      >
        <label style={{ display: "grid", gap: "6px" }}>
          <span style={{ color: "var(--faint)", fontWeight: 600 }}>화면 메인 문구/지표</span>
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            style={{ height: 36, padding: "0 10px", borderRadius: "var(--r-s)", border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)", fontFamily: "var(--mono)" }}
          />
        </label>

        <label style={{ display: "grid", gap: "6px" }}>
          <span style={{ color: "var(--faint)", fontWeight: 600 }}>보조 카드 문구</span>
          <input
            type="text"
            value={subline}
            onChange={(e) => setSubline(e.target.value)}
            style={{ height: 36, padding: "0 10px", borderRadius: "var(--r-s)", border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)", fontFamily: "var(--mono)" }}
          />
        </label>

        <label style={{ display: "grid", gap: "6px" }}>
          <span style={{ color: "var(--faint)", fontWeight: 600 }}>브랜드 포인트 컬러</span>
          <input
            type="color"
            value={accentColor}
            onChange={(e) => setAccentColor(e.target.value)}
            style={{ width: 48, height: 36, borderRadius: "var(--r-s)", border: "1px solid var(--line)", background: "transparent", cursor: "pointer" }}
          />
        </label>

        <button type="button" className="btn" onClick={copyPrompt} style={{ height: 38 }}>
          {copied ? "✓ 3D 목업 지시문 복사됨" : "맞춤 3D 목업 지시문 복사"}
        </button>
      </div>
    </section>
  );
}

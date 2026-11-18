"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const MODES = [
  { id: 0, tab: "1. 노트북 리드 오픈", desc: "상판(Lid)이 열리며 키보드 반사광과 대시보드가 켜지는 오프닝 리빌", hint: "마우스 상하: 상판 열림 각도 조작" },
  { id: 1, tab: "2. UI 레이어 팝아웃", desc: "기울어진 스마트폰 위로 핵심 카드 3장이 Z축 공중으로 분리 부양", hint: "마우스 이동: 3D 시차 기울기 조작" },
  { id: 2, tab: "3. 다중 기기 동기화", desc: "노트북·태블릿·스마트폰 3대가 시차 유영하며 동일 상태를 공유", hint: "마우스 좌우: 3대 기기 시차 이동" },
  { id: 3, tab: "4. 클레이 미니멀 목업", desc: "광택과 카메라 구멍을 덜어낸 무광 세라믹 바디로 UI 가독성 극대화", hint: "마우스 이동: 소프트 음영 이동" },
  { id: 4, tab: "5. 림 라이트 실루엣", desc: "암전 속에서 티타늄 테두리 윤곽선만 먼저 비춘 뒤 화면이 깨어나는 티저", hint: "마우스 좌우: 역광 후광 위치 이동" },
  { id: 5, tab: "6. 사선 화면 스크롤", desc: "기울어진 기기 안쪽(clip)에서만 웹 카드가 스크롤되고 커서가 클릭", hint: "마우스 상하: 내부 스크롤 위치 제어" },
  { id: 6, tab: "7. 폴더블 힌지 언폴드", desc: "중앙 발광 힌지를 축으로 좌우 화면이 펼쳐지며 와이드 UI로 확장", hint: "마우스 좌우: 폴더블 펼침 각도 제어" },
  { id: 7, tab: "8. 글래스 카드 투과", desc: "컬러 오브가 켜진 스마트폰 앞으로 반투명 유리 카드가 미끄러지며 투과", hint: "마우스 좌우: 유리 카드 슬라이드" },
];

export default function CinemaPlayground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);
  const [headline, setHeadline] = useState("REVENUE +42%");
  const [subline, setSubline] = useState("ACTIVE 12,840");
  const [accentColor, setAccentColor] = useState("#38bdf8");
  const [copied, setCopied] = useState(false);

  const stateRef = useRef({ active, headline, subline, accentColor });
  stateRef.current = { active, headline, subline, accentColor };
  const ptrRef = useRef({ x: 0.5, y: 0.5, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 640;
    const height = 320;
    let raf = 0;
    let t = 0;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(300, rect.width);
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);
    syncSize();

    const rr = (x: number, y: number, w: number, h: number, r: number) => {
      r = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    };

    const loop = () => {
      t += 0.016;
      const { active: mode, headline: hTxt, subline: sTxt, accentColor: acc } = stateRef.current;
      const ptr = ptrRef.current;
      const cx = width / 2, cy = height / 2;

      const bg = ctx.createRadialGradient(cx, cy - 30, 10, cx, cy, width * 0.7);
      bg.addColorStop(0, mode === 3 ? "#dde3f0" : "#162238");
      bg.addColorStop(1, mode === 3 ? "#b8c2d8" : "#080c16");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      if (mode === 0) {
        const openP = ptr.active ? 1 - ptr.y : Math.min(1, (t * 0.45) % 1.4);
        const ease = 1 - Math.pow(1 - Math.min(1, openP), 3);
        const lidH = 136 * ease, topSpread = (1 - ease) * 30;
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.beginPath(); ctx.ellipse(cx, cy + 86, 172, 16, 0, 0, Math.PI * 2); ctx.fill();
        if (ease > 0.05) {
          ctx.beginPath();
          ctx.moveTo(cx - 124, cy + 48); ctx.lineTo(cx + 124, cy + 48);
          ctx.lineTo(cx + 124 + topSpread, cy + 48 - lidH); ctx.lineTo(cx - 124 - topSpread, cy + 48 - lidH);
          ctx.closePath();
          ctx.fillStyle = "#0b1120"; ctx.fill(); ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 2; ctx.stroke();
          if (ease > 0.25) {
            ctx.fillStyle = acc;
            ctx.fillRect(cx - 94, cy + 48 - lidH * 0.72, 82, lidH * 0.3);
            ctx.fillStyle = "#ff9b4a";
            ctx.fillRect(cx - 2, cy + 48 - lidH * 0.72, 96, lidH * 0.3);
            ctx.fillStyle = "#ffffff"; ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.fillText(hTxt, cx - 88, cy + 48 - lidH * 0.52);
          }
        }
        ctx.beginPath();
        ctx.moveTo(cx - 126, cy + 48); ctx.lineTo(cx + 126, cy + 48);
        ctx.lineTo(cx + 162, cy + 80); ctx.lineTo(cx - 162, cy + 80);
        ctx.closePath();
        ctx.fillStyle = "#334155"; ctx.fill();
      } else if (mode === 1) {
        const tx = ptr.active ? (ptr.x - 0.5) * 28 : Math.sin(t * 1.2) * 14;
        const ty = ptr.active ? (ptr.y - 0.5) * 18 : Math.cos(t * 0.9) * 8;
        ctx.save();
        ctx.translate(cx + tx * 0.3, cy + 20 + ty * 0.3);
        ctx.transform(1, -0.18, 0.32, 0.86, 0, 0);
        rr(-68, -110, 136, 220, 20); ctx.fillStyle = "#1e293b"; ctx.fill(); ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 3; ctx.stroke();
        rr(-60, -100, 120, 200, 14); ctx.fillStyle = "#0f172a"; ctx.fill();
        [
          { z: 20, y: -76, h: 48, c: "#1e3a8a", b: acc, txt: hTxt },
          { z: 42, y: -16, h: 52, c: "#1e293b", b: "#10ffa0", txt: sTxt },
          { z: 64, y: 48,  h: 40, c: "#ea580c", b: "#ffffff", txt: "SYNC OK" },
        ].forEach((ly) => {
          const ox = -ly.z * 0.55, oy = -ly.z * 0.75;
          rr(-50, ly.y, 100, ly.h, 9); ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.fill();
          rr(-50 + ox, ly.y + oy, 100, ly.h, 9); ctx.fillStyle = ly.c; ctx.fill(); ctx.strokeStyle = ly.b; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = "#ffffff"; ctx.font = 'bold 9px "JetBrains Mono", monospace';
          ctx.fillText(ly.txt, -38 + ox, ly.y + oy + 24);
        });
        ctx.restore();
      } else if (mode === 2) {
        const rot = ptr.active ? (ptr.x - 0.5) * 24 : Math.sin(t * 0.9) * 10;
        const p = (t * 0.65) % 1;
        rr(cx - 110 + rot * 0.4, cy - 68, 220, 132, 10); ctx.fillStyle = "#1e293b"; ctx.fill(); ctx.strokeStyle = "#64748b"; ctx.lineWidth = 2; ctx.stroke();
        rr(cx - 102 + rot * 0.4, cy - 60, 204, 116, 6); ctx.fillStyle = "#0f172a"; ctx.fill();
        ctx.fillStyle = acc; ctx.fillRect(cx - 88 + rot * 0.4, cy - 44, 176 * Math.min(1, p * 1.4), 14);
        ctx.fillStyle = "#ffffff"; ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.fillText(hTxt, cx - 88 + rot * 0.4, cy - 12);
        rr(cx - 210 + rot * 0.8, cy - 28, 96, 124, 12); ctx.fillStyle = "#1e293b"; ctx.fill(); ctx.strokeStyle = "#94a3b8"; ctx.stroke();
        rr(cx + 122 + rot * 1.1, cy - 10, 62, 112, 12); ctx.fillStyle = "#1e293b"; ctx.fill(); ctx.strokeStyle = "#cbd5e1"; ctx.stroke();
      } else if (mode === 3) {
        const ox = ptr.active ? (ptr.x - 0.5) * 16 : Math.sin(t) * 6;
        ctx.fillStyle = "rgba(55,75,115,0.22)";
        ctx.beginPath(); ctx.ellipse(cx + ox + 10, cy + 116, 78, 13, 0, 0, Math.PI * 2); ctx.fill();
        rr(cx - 64 + ox, cy - 112, 128, 216, 28); ctx.fillStyle = "#f8fafc"; ctx.fill(); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.stroke();
        rr(cx - 54 + ox, cy - 100, 108, 192, 20); ctx.fillStyle = "#e6ebf5"; ctx.fill();
        rr(cx - 44 + ox, cy - 84, 88, 54, 12); ctx.fillStyle = acc; ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.fillText(hTxt, cx - 36 + ox, cy - 54);
      } else if (mode === 4) {
        ctx.fillStyle = "#03050a"; ctx.fillRect(0, 0, width, height);
        const sweep = ptr.active ? ptr.x : Math.sin(t * 0.9) * 0.5 + 0.5;
        const lx = cx - 140 + sweep * 280;
        const g = ctx.createRadialGradient(lx, cy - 60, 4, lx, cy, 185);
        g.addColorStop(0, acc); g.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.5; ctx.fillStyle = g; ctx.fillRect(0, 0, width, height); ctx.globalAlpha = 1;
        rr(cx - 68, cy - 114, 136, 228, 24); ctx.fillStyle = "#060911"; ctx.fill(); ctx.strokeStyle = acc; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.fillStyle = acc; ctx.font = 'bold 14px "JetBrains Mono", monospace';
        ctx.fillText(hTxt, cx - 44, cy + 4);
      } else if (mode === 5) {
        const scrollY = ptr.active ? ptr.y * 90 : (t * 38) % 95;
        ctx.save(); ctx.translate(cx, cy + 6); ctx.transform(1, -0.1, 0.2, 0.92, 0, 0);
        rr(-130, -82, 260, 164, 14); ctx.fillStyle = "#1e293b"; ctx.fill(); ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.save(); rr(-122, -74, 244, 148, 8); ctx.fillStyle = "#0f172a"; ctx.fill(); ctx.clip();
        for (let i = 0; i < 5; i++) {
          const cyCard = -64 + i * 52 - scrollY;
          rr(-110, cyCard, 220, 40, 6); ctx.fillStyle = i === 1 ? acc : "#1e293b"; ctx.fill();
        }
        ctx.restore(); ctx.restore();
      } else if (mode === 6) {
        const open = ptr.active ? ptr.x : Math.sin(t * 1.1) * 0.35 + 0.65;
        const wingW = 58 + open * 58, skew = (1 - open) * 28;
        ctx.beginPath(); ctx.moveTo(cx - 3, cy - 96); ctx.lineTo(cx - 3 - wingW, cy - 96 - skew); ctx.lineTo(cx - 3 - wingW, cy + 96 - skew); ctx.lineTo(cx - 3, cy + 96); ctx.closePath();
        ctx.fillStyle = "#1e293b"; ctx.fill(); ctx.strokeStyle = "#94a3b8"; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + 3, cy - 96); ctx.lineTo(cx + 3 + wingW, cy - 96 - skew); ctx.lineTo(cx + 3 + wingW, cy + 96 - skew); ctx.lineTo(cx + 3, cy + 96); ctx.closePath();
        ctx.fillStyle = "#0f172a"; ctx.fill(); ctx.strokeStyle = "#94a3b8"; ctx.stroke();
        ctx.strokeStyle = acc; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy - 98); ctx.lineTo(cx, cy + 98); ctx.stroke();
        ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(cx, cy - skew * 0.4, 48 * open + 10, 48, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (mode === 7) {
        const ox = ptr.active ? (ptr.x - 0.5) * 38 : Math.sin(t * 1.1) * 18;
        rr(cx - 64, cy - 112, 128, 224, 22); ctx.fillStyle = "#0f172a"; ctx.fill(); ctx.strokeStyle = "#64748b"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#ff6b6b"; ctx.beginPath(); ctx.arc(cx - 20, cy - 30, 36, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(cx + 22, cy + 28, 40, 0, Math.PI * 2); ctx.fill();
        const gx = cx - 96 + ox, gy = cy - 42;
        rr(gx, gy, 192, 84, 16); ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.62)"; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = "#ffffff"; ctx.font = 'bold 12px "JetBrains Mono", monospace';
        ctx.fillText(hTxt, gx + 18, gy + 36);
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(sTxt, gx + 18, gy + 56);
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  const copyPrompt = () => {
    const m = MODES[active];
    const txt = [
      `Canvas 2D 기반 "${m.tab.replace(/^\d+\.\s*/, "")}" 3D 기기 목업 장면을 만들어줘.`,
      `- 화면 안의 메인 타이틀 문구: "${headline}" / 보조 지표: "${subline}"`,
      `- 강조 포인트 컬러: ${accentColor}`,
      `- 기기 외형: 상표/로고가 없는 깔끔한 둥근 사각 하드웨어, easeOutCubic 감속과 접지 그림자 적용.`,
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
          <h2 style={{ fontSize: "var(--t20)", marginTop: "4px" }}>내 앱·서비스 문구와 브랜드 컬러로 목업 바로 맞춰 보기</h2>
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

      <div className="artstage" style={{ aspectRatio: "auto", height: 320, borderRadius: "var(--r-m)", border: "1px solid var(--line)" }}>
        <canvas
          ref={canvasRef}
          style={{ width: "100%", height: "320px", display: "block", cursor: "pointer" }}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            ptrRef.current.x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
            ptrRef.current.y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
            ptrRef.current.active = true;
          }}
          onPointerLeave={() => { ptrRef.current.active = false; }}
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
          {copied ? "✓ 목업 지시문 복사됨" : "맞춤 목업 지시문 복사"}
        </button>
      </div>
    </section>
  );
}

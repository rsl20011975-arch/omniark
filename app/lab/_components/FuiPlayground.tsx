"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type ModeMeta = {
  id: number;
  tab: string;
  desc: string;
  hint: string;
  defaultTitle: string;
  defaultColor: string;
  defaultData: string;
  dataHint: string;
  b1Label: () => string;
  b2Label: () => string;
};

function hexToRgb(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "94, 231, 255";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

export default function FuiPlayground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);
  const [, setTick] = useState(0);

  const [primaryColor, setPrimaryColor] = useState("#5ee7ff");
  const [alertColor, setAlertColor] = useState("#ff9b4a");
  const [speed, setSpeed] = useState(1.0);
  const [customTitle, setCustomTitle] = useState("OMNIARK.CORE");
  const [customData, setCustomData] = useState("PWR 98.4%, SYNC OK, LAT 12ms");
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const customRef = useRef({ primaryColor, alertColor, speed, customTitle, customData });
  customRef.current = { primaryColor, alertColor, speed, customTitle, customData };

  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false, down: false });
  const lastDragRef = useRef<{ x: number; y: number } | null>(null);
  const activeRef = useRef(0);
  activeRef.current = active;

  const stateRef = useRef({
    core: { overdrive: false, locked: true },
    radar: {
      fast: false,
      blips: [
        { angle: 0.7, dist: 0.42, label: "UAV-04", host: true, fade: 1 },
        { angle: 2.3, dist: 0.72, label: "SAT-12", host: false, fade: 1 },
        { angle: 4.1, dist: 0.56, label: "OBJ-89", host: true, fade: 1 },
        { angle: 5.4, dist: 0.30, label: "ALLY-2", host: false, fade: 1 },
      ],
    },
    holo: { dualCore: false, auto: true, rotX: 0.4, rotY: 0.6 },
    bio: { critical: false, paused: false, wave: new Array(220).fill(0) as number[] },
    flight: { auto: true, roll: 0, pitch: 0 },
    dna: { mutation: false, fast: false },
    planet: { rotY: 0, tilt: 0.35, flare: false, auto: true },
    spec: { boost: false, encrypt: false },
    cyber: {
      defense: true,
      trace: false,
      nodes: [
        { x: 0.50, y: 0.50, label: "CORE-00", status: "ok" },
        { x: 0.25, y: 0.28, label: "AUTH-GW", status: "ok" },
        { x: 0.75, y: 0.26, label: "DB-MAIN", status: "ok" },
        { x: 0.20, y: 0.72, label: "EDGE-01", status: "ok" },
        { x: 0.80, y: 0.74, label: "API-EXT", status: "alert" },
        { x: 0.50, y: 0.18, label: "FW-SHLD", status: "ok" },
        { x: 0.50, y: 0.82, label: "BACKUP", status: "ok" },
      ],
    },
    warp: {
      hyper: false,
      grid: true,
      stars: Array.from({ length: 110 }, () => ({
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.5) * 2,
        z: Math.random(),
      })),
    },
    extra: { alt: new Array(10).fill(false) as boolean[] },
  });

  const modes: ModeMeta[] = [
    {
      id: 0,
      tab: "1. 코어 타겟팅",
      desc: "서로 다른 속도와 방향으로 역회전하는 동심원 궤도 링과 맥동 코어",
      hint: "마우스 이동: 조준점 추적 · 클릭: 타겟 락온",
      defaultTitle: "OMNIARK.CORE",
      defaultColor: "#5ee7ff",
      defaultData: "PWR 98.4%, SYNC OK, LAT 12ms",
      dataHint: "우측 텔레메트리 태그(쉼표 구분)",
      b1Label: () => (stateRef.current.core.overdrive ? "MODE: OVERDRIVE" : "MODE: NORMAL"),
      b2Label: () => (stateRef.current.core.locked ? "TARGET: LOCKED" : "TARGET: FREE"),
    },
    {
      id: 1,
      tab: "2. 전술 레이더",
      desc: "360° 소나 스윕 잔상과 각도 차 기반 지수 감쇠 블립 레이더",
      hint: "캔버스 클릭: 임의 신호(Blip) 추가",
      defaultTitle: "SONAR.SCAN",
      defaultColor: "#10ffa0",
      defaultData: "SEOUL-HQ, BUSAN-01, TOKYO-EDGE, LA-RELAY",
      dataHint: "블립 식별 라벨(쉼표 구분)",
      b1Label: () => (stateRef.current.radar.fast ? "SWEEP: 2.5x" : "SWEEP: 1.0x"),
      b2Label: () => "CLEAR BLIPS",
    },
    {
      id: 2,
      tab: "3. 3D 홀로그램",
      desc: "원근 투영과 Z-깊이 투명도 차등으로 빚어낸 3D 정이십면체 홀로그램",
      hint: "드래그: 3D 오브젝트 직접 회전",
      defaultTitle: "HOLO.PROJ",
      defaultColor: "#5ee7ff",
      defaultData: "ICOSAHEDRON_V2, PERSPECTIVE 3.2",
      dataHint: "상단 스캔 정보(쉼표 구분)",
      b1Label: () => (stateRef.current.holo.dualCore ? "CORE: DUAL MESH" : "CORE: SINGLE"),
      b2Label: () => (stateRef.current.holo.auto ? "SPIN: AUTO" : "SPIN: MANUAL"),
    },
    {
      id: 3,
      tab: "4. 생체 텔레메트리",
      desc: "P-QRS-T 위상 분기 심전도(ECG) 파형과 실시간 상태 임계치 전환",
      hint: "버튼으로 정상/경보 상태 테스트",
      defaultTitle: "BIO.LINK",
      defaultColor: "#00f5a0",
      defaultData: "USER-01, SpO2 99%, SYNC 96.8%",
      dataHint: "우측 생체 지표(쉼표 구분)",
      b1Label: () => (stateRef.current.bio.critical ? "STATUS: CRITICAL" : "STATUS: NOMINAL"),
      b2Label: () => (stateRef.current.bio.paused ? "RESUME" : "FREEZE"),
    },
    {
      id: 4,
      tab: "5. 기체 피치 HUD",
      desc: "움직이는 인공 지평선·피치 래더와 고정 속도·고도 테이프 분리",
      hint: "마우스 상하좌우 이동: 기체 피치/롤 제어",
      defaultTitle: "DRONE.FPV",
      defaultColor: "#22ff88",
      defaultData: "480, 12400, KT, FT",
      dataHint: "기준속도, 기준고도, 속도단위, 고도단위",
      b1Label: () => (stateRef.current.flight.auto ? "PILOT: AUTO" : "PILOT: MANUAL"),
      b2Label: () => "LEVEL RESET",
    },
    {
      id: 5,
      tab: "6. DNA 분자 스캔",
      desc: "180° 위상차 이중 나선과 수직 레이저 스캔 빔 바이오 홀로그램",
      hint: "버튼으로 돌연변이 탐지 및 스캔 속도 전환",
      defaultTitle: "GENOME.SCAN",
      defaultColor: "#5ee7ff",
      defaultData: "HELIX 99.9%, BASE 3.2G",
      dataHint: "상단 분석 정보(쉼표 구분)",
      b1Label: () => (stateRef.current.dna.mutation ? "SEQ: ANOMALY" : "SEQ: STABLE"),
      b2Label: () => (stateRef.current.dna.fast ? "SCAN: 2.5x" : "SCAN: 1.0x"),
    },
    {
      id: 6,
      tab: "7. 궤도 행성 맵",
      desc: "전면부 컬링 와이어프레임 행성과 기울어진 타원 위성 궤도",
      hint: "드래그: 행성 자전축 직접 회전",
      defaultTitle: "GLOBAL.HUB",
      defaultColor: "#38bdf8",
      defaultData: "SEOUL-HUB, US-WEST, EU-FRANKFURT",
      dataHint: "공전 위성/거점명(쉼표 구분)",
      b1Label: () => (stateRef.current.planet.flare ? "SOLAR: ALERT" : "SOLAR: CALM"),
      b2Label: () => (stateRef.current.planet.auto ? "ORBIT: AUTO" : "ORBIT: MANUAL"),
    },
    {
      id: 7,
      tab: "8. 원형 스펙트럼",
      desc: "48분할 극좌표 이퀄라이저와 코사인 엔벨로프 중앙 오실로스코프",
      hint: "마우스 위치: 주파수 대역·공명 변조",
      defaultTitle: "VOICE.AI",
      defaultColor: "#00f5d4",
      defaultData: "44.1kHz, STEREO",
      dataHint: "오디오/음성 상태 태그(쉼표 구분)",
      b1Label: () => (stateRef.current.spec.boost ? "GAIN: +12dB" : "GAIN: 0dB"),
      b2Label: () => (stateRef.current.spec.encrypt ? "SIGNAL: CIPHER" : "SIGNAL: CLEAR"),
    },
    {
      id: 8,
      tab: "9. 사이버 노드망",
      desc: "선형 보간 패킷 흐름과 회전 방화벽 실드, 침입 노드 경보 파동",
      hint: "노드 클릭: 보안 상태(정상/침해) 토글",
      defaultTitle: "ARCH.MESH",
      defaultColor: "#5ee7ff",
      defaultData: "CORE-00, AUTH-GW, DB-MAIN, EDGE-01, API-EXT, FW-SHLD, BACKUP",
      dataHint: "노드 7개 이름(쉼표 구분)",
      b1Label: () => (stateRef.current.cyber.defense ? "FIREWALL: ON" : "FIREWALL: OFF"),
      b2Label: () => (stateRef.current.cyber.trace ? "TRACE: ACTIVE" : "TRACE: IDLE"),
    },
    {
      id: 9,
      tab: "10. 워프 코어 터널",
      desc: "Z-깊이 모션 트레일 스타필드와 원근 육각 격자 항법 코어",
      hint: "마우스 이동: 워프 소실점 조향",
      defaultTitle: "WARP.NAV",
      defaultColor: "#5ee7ff",
      defaultData: "24.1 TW, CRUISE 1.4c, HYPER 9.8c",
      dataHint: "출력, 순항라벨, 하이퍼라벨(쉼표 구분)",
      b1Label: () => (stateRef.current.warp.hyper ? "DRIVE: HYPER" : "DRIVE: CRUISE"),
      b2Label: () => (stateRef.current.warp.grid ? "MATRIX: ON" : "MATRIX: OFF"),
    },
    {
      id: 10,
      tab: "11. 3D 지형 메쉬",
      desc: "2차원 하이트맵 함수를 원근 투영 격자로 엮고 스캔 단면선을 얹은 지형 FUI",
      hint: "마우스 상하 이동: 지형 시점 기울기 조절",
      defaultTitle: "TOPO.MESH",
      defaultColor: "#5ee7ff",
      defaultData: "ELEV +1824M, GRID 22x13",
      dataHint: "고도·격자 정보(쉼표 구분)",
      b1Label: () => (stateRef.current.extra.alt[0] ? "TERRAIN: FLAT" : "TERRAIN: PEAK"),
      b2Label: () => "RESET VIEW",
    },
    {
      id: 11,
      tab: "12. 육각 방어 실드",
      desc: "허니콤 육각 격자 위에서 충격파 반경에 닿은 셀만 점등되는 에너지 방어막",
      hint: "마우스 이동: 충격파 발생 지점 이동",
      defaultTitle: "HEX.SHIELD",
      defaultColor: "#5ee7ff",
      defaultData: "INTEGRITY 98.4%, CELLS 61",
      dataHint: "방어막 상태 수치(쉼표 구분)",
      b1Label: () => (stateRef.current.extra.alt[1] ? "WAVE: CALM" : "WAVE: IMPACT"),
      b2Label: () => "CENTER PULSE",
    },
    {
      id: 12,
      tab: "13. 성문 스펙트로그램",
      desc: "위아래 대칭 72개 성문 기둥과 F1·F2 포먼트 잠금 꺾쇠 화자 인증 FUI",
      hint: "마우스 좌우: 공명 주파수 변조",
      defaultTitle: "VOICE.ID",
      defaultColor: "#5ee7ff",
      defaultData: "VERIFIED 99.4%, F1 640Hz, F2 1820Hz",
      dataHint: "인증율, 제1포먼트, 제2포먼트(쉼표 구분)",
      b1Label: () => (stateRef.current.extra.alt[2] ? "AUTH: MISMATCH" : "AUTH: VERIFIED"),
      b2Label: () => "BRACKETS ON",
    },
    {
      id: 13,
      tab: "14. 탄도 포물선",
      desc: "2차 포물선 궤적 3개와 탄착 예상 타원(CEP)을 그리는 궤도 시뮬레이터",
      hint: "마우스 좌우: 목표 탄착 지점 이동",
      defaultTitle: "BALLISTIC.SIM",
      defaultColor: "#5ee7ff",
      defaultData: "APOGEE 1740M,RNG 4280KM",
      dataHint: "정점고도, 사거리 라벨(쉼표 구분)",
      b1Label: () => (stateRef.current.extra.alt[3] ? "ARC: SINGLE" : "ARC: TRIPLE"),
      b2Label: () => "RESET TARGET",
    },
    {
      id: 14,
      tab: "15. 신경망 시냅스",
      desc: "4개 층(4×6×6×3) 활성 시냅스로 추론 펄스가 흐르는 딥러닝 FUI",
      hint: "실시간 순방향(Forward-pass) 추론 시각화",
      defaultTitle: "NEURAL.SYNAPSE",
      defaultColor: "#5ee7ff",
      defaultData: "CLS_01 94%, CLS_02 18%, CLS_03 6%",
      dataHint: "출력층 3개 분류 확률 라벨(쉼표 구분)",
      b1Label: () => (stateRef.current.extra.alt[4] ? "PASS: SLOW" : "PASS: NORMAL"),
      b2Label: () => "LAYERS 4x6x6x3",
    },
    {
      id: 15,
      tab: "16. 3축 자이로 김벌",
      desc: "직교하는 X·Y·Z 회전축으로 3중 고리를 3D 투영해 맞물려 돌리는 항법 자이로",
      hint: "3차원 세차운동 및 무중력 코어",
      defaultTitle: "GYRO.GIMBAL",
      defaultColor: "#5ee7ff",
      defaultData: "STABILITY 99.9%, ZERO-G LOCK",
      dataHint: "자이로 상태 태그(쉼표 구분)",
      b1Label: () => (stateRef.current.extra.alt[5] ? "SPIN: HIGH-G" : "SPIN: NOMINAL"),
      b2Label: () => "3-AXIS LOCK",
    },
    {
      id: 16,
      tab: "17. 위성 SAR 타겟",
      desc: "도시 블록 도면 위로 수평 스캔선이 지날 때 타겟 꺾쇠가 조여지는 정찰 FUI",
      hint: "스캔선 근접 시 자동 타겟 락온",
      defaultTitle: "SAR.RECON",
      defaultColor: "#5ee7ff",
      defaultData: "TGT-01 VEH, TGT-02 VESSEL, TGT-03 DEPOT",
      dataHint: "타겟 3개 식별명(쉼표 구분)",
      b1Label: () => (stateRef.current.extra.alt[6] ? "LOCK: PASSIVE" : "LOCK: ACTIVE"),
      b2Label: () => "37°33'N 126°58'E",
    },
    {
      id: 17,
      tab: "18. 분광 스펙트럼",
      desc: "원소 고유 방출선 5개(3겹 빛번짐)와 상단 가우시안 공명 곡선 분광기 FUI",
      hint: "방출선 위치와 공명 피크 수직 정렬",
      defaultTitle: "SPECTRO.LAB",
      defaultColor: "#5ee7ff",
      defaultData: "H-δ 410, H-γ 434, H-β 486, He-I 587, H-α 656",
      dataHint: "5개 방출선 라벨(쉼표 구분)",
      b1Label: () => (stateRef.current.extra.alt[7] ? "COLOR: MONO" : "COLOR: SPECTRUM"),
      b2Label: () => "PEAK LOCK",
    },
    {
      id: 18,
      tab: "19. 토카막 플라즈마",
      desc: "도넛형 토러스 챔버 안에서 3가닥 나선 자기장이 소용돌이치는 핵융합 코어 HUD",
      hint: "헬리컬 자기장 궤적 + 플라즈마 이온 공전",
      defaultTitle: "TOKAMAK.FUSION",
      defaultColor: "#5ee7ff",
      defaultData: "148.2 MK, 13.4 TESLA",
      dataHint: "노심 온도, 자속 밀도(쉼표 구분)",
      b1Label: () => (stateRef.current.extra.alt[8] ? "CORE: OVERHEAT" : "CORE: STABLE"),
      b2Label: () => "COILS: 12",
    },
    {
      id: 19,
      tab: "20. 크로노 시퀀서",
      desc: "4트랙 위로 수직 플레이헤드가 스윕하며 게이트와 마름모 키프레임을 점등하는 FUI",
      hint: "플레이헤드 통과 시 키프레임 즉시 점등",
      defaultTitle: "CHRONO.SEQ",
      defaultColor: "#5ee7ff",
      defaultData: "TRK_01, TRK_02, TRK_03, TRK_04",
      dataHint: "4개 트랙 이름(쉼표 구분)",
      b1Label: () => (stateRef.current.extra.alt[9] ? "TRACKS: 2" : "TRACKS: 4"),
      b2Label: () => "24 FPS SYNC",
    },
  ];

  const handleSelectTab = (id: number) => {
    setActive(id);
    const m = modes[id];
    setPrimaryColor(m.defaultColor);
    setCustomTitle(m.defaultTitle);
    setCustomData(m.defaultData);
  };

  const handleAction1 = useCallback(() => {
    const st = stateRef.current;
    switch (activeRef.current) {
      case 0: st.core.overdrive = !st.core.overdrive; break;
      case 1: st.radar.fast = !st.radar.fast; break;
      case 2: st.holo.dualCore = !st.holo.dualCore; break;
      case 3: st.bio.critical = !st.bio.critical; break;
      case 4: st.flight.auto = !st.flight.auto; break;
      case 5: st.dna.mutation = !st.dna.mutation; break;
      case 6: st.planet.flare = !st.planet.flare; break;
      case 7: st.spec.boost = !st.spec.boost; break;
      case 8: st.cyber.defense = !st.cyber.defense; break;
      case 9: st.warp.hyper = !st.warp.hyper; break;
      default:
        if (activeRef.current >= 10) {
          const k = activeRef.current - 10;
          st.extra.alt[k] = !st.extra.alt[k];
        }
        break;
    }
    setTick((n) => n + 1);
  }, []);

  const handleAction2 = useCallback(() => {
    const st = stateRef.current;
    switch (activeRef.current) {
      case 0: st.core.locked = !st.core.locked; break;
      case 1: st.radar.blips = []; break;
      case 2: st.holo.auto = !st.holo.auto; break;
      case 3: st.bio.paused = !st.bio.paused; break;
      case 4:
        st.flight.roll = 0;
        st.flight.pitch = 0;
        pointerRef.current.x = 0.5;
        pointerRef.current.y = 0.5;
        break;
      case 5: st.dna.fast = !st.dna.fast; break;
      case 6: st.planet.auto = !st.planet.auto; break;
      case 7: st.spec.encrypt = !st.spec.encrypt; break;
      case 8: st.cyber.trace = !st.cyber.trace; break;
      case 9: st.warp.grid = !st.warp.grid; break;
    }
    setTick((n) => n + 1);
  }, []);

  const copyCustomPrompt = () => {
    const m = modes[active];
    const promptText = [
      `Canvas 2D 기반 "${m.tab.replace(/^\d+\.\s*/, "")}" FUI/HUD 화면이 필요하다. 640×360 어두운 바탕(#070b14)에 주색 ${primaryColor}, 강조·경보색 ${alertColor} 두 가지만 쓰고 폰트는 JetBrains Mono 를 사용한다.`,
      ``,
      `1. 좌상단 식별 타이틀은 "${customTitle}" 로 표시한다.`,
      `2. 화면에 표시할 내 실제 데이터·라벨 목록: [${customData}].`,
      `3. 전체 움직임 속도 배율은 ${speed.toFixed(1)}x 로 맞추고, 가산 혼합(lighter) 발광과 devicePixelRatio 레티나 스케일링을 적용한다.`,
      `4. 3px 간격 스캔선(rgba(0,0,0,.14))을 얹어 홀로그램 질감을 살린다.`,
    ].join("\n");
    navigator.clipboard?.writeText(promptText);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 1800);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 640;
    const height = 340;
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

    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ].map((v) => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; });
    const edges: [number, number][] = [];
    for (let i = 0; i < rawVerts.length; i++) {
      for (let j = i + 1; j < rawVerts.length; j++) {
        const d = Math.hypot(rawVerts[i][0] - rawVerts[j][0], rawVerts[i][1] - rawVerts[j][1], rawVerts[i][2] - rawVerts[j][2]);
        if (d < 1.15) edges.push([i, j]);
      }
    }
    const octVerts = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    const octEdges: [number, number][] = [];
    for (let i = 0; i < octVerts.length; i++) {
      for (let j = i + 1; j < octVerts.length; j++) {
        const d = Math.hypot(octVerts[i][0] - octVerts[j][0], octVerts[i][1] - octVerts[j][1], octVerts[i][2] - octVerts[j][2]);
        if (d < 1.6) octEdges.push([i, j]);
      }
    }
    const netEdges: [number, number][] = [
      [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
      [1, 5], [2, 5], [1, 3], [2, 4], [3, 6], [4, 6],
    ];

    const glow = (x: number, y: number, r: number, hex: string, alpha = 1) => {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      [[r * 4.2, 0.08], [r * 2.2, 0.2]].forEach(([rr, al]) => {
        ctx.fillStyle = hex;
        ctx.globalAlpha = al * alpha;
        ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(x, y, r * 0.75, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    };

    const loop = () => {
      const cu = customRef.current;
      const pHex = cu.primaryColor;
      const aHex = cu.alertColor;
      const pRgb = hexToRgb(pHex);
      const aRgb = hexToRgb(aHex);
      const items = cu.customData.split(",").map((s) => s.trim()).filter(Boolean);

      t += 0.016 * cu.speed;
      ctx.clearRect(0, 0, width, height);

      // Visual Lab 공통 어두운 무대 + 방사형 빛 + 점 격자
      ctx.fillStyle = "#070b14";
      ctx.fillRect(0, 0, width, height);
      const bgGrad = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width * 0.65);
      bgGrad.addColorStop(0, "rgba(40, 70, 110, 0.25)");
      bgGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "rgba(160, 200, 255, 0.065)";
      for (let i = 16; i < width; i += 24) for (let j = 16; j < height; j += 24) ctx.fillRect(i, j, 1.5, 1.5);

      const st = stateRef.current;
      const ptr = pointerRef.current;
      const mode = activeRef.current;

      if (mode === 0) {
        const ov = st.core.overdrive;
        const mainCol = ov ? aHex : pHex;
        const subCol = ov ? `rgba(${aRgb}, 0.5)` : `rgba(${pRgb}, 0.45)`;
        const spd = ov ? 2.0 : 1.0;
        const tx = ptr.active && !st.core.locked ? ptr.x * width : width * 0.5 + (ptr.active ? (ptr.x - 0.5) * 40 : 0);
        const ty = ptr.active && !st.core.locked ? ptr.y * height : height * 0.5 + (ptr.active ? (ptr.y - 0.5) * 30 : 0);

        ctx.save();
        ctx.translate(tx, ty);
        ctx.save();
        ctx.rotate(t * 0.35 * spd);
        ctx.strokeStyle = subCol;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([8, 6, 2, 6]);
        ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.rotate(-t * 0.65 * spd);
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = mainCol;
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.arc(0, 0, 92, (i * Math.PI) / 2 + 0.15, (i * Math.PI) / 2 + 1.1);
          ctx.stroke();
        }
        ctx.restore();

        const pulse = 24 + Math.sin(t * 4 * spd) * 3;
        const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, pulse + 18);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.35, mainCol);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(0, 0, pulse + 18, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        const satA = t * 0.9 * spd;
        glow(tx + Math.cos(satA) * 118, ty + Math.sin(satA) * 118, 3, mainCol, 0.9);

        ctx.fillStyle = mainCol;
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`${cu.customTitle} // ${ov ? "OVERDRIVE" : "STABLE"}`, 16, 24);
        ctx.fillText(`LOCK: ${st.core.locked ? "ENGAGED" : "TRACKING"}`, 16, 42);
        items.slice(0, 3).forEach((lbl, idx) => ctx.fillText(lbl, width - 140, 24 + idx * 16));
      } else if (mode === 1) {
        const cx = width / 2, cy = height / 2;
        const maxR = Math.min(width, height) * 0.42;
        const sweepAngle = (t * (st.radar.fast ? 2.5 : 1.1)) % (Math.PI * 2);
        ctx.strokeStyle = `rgba(${pRgb}, 0.25)`;
        ctx.lineWidth = 1;
        for (let i = 1; i <= 4; i++) { ctx.beginPath(); ctx.arc(cx, cy, (maxR / 4) * i, 0, Math.PI * 2); ctx.stroke(); }
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 18; i++) {
          const a1 = sweepAngle - i * 0.045, a2 = sweepAngle - (i + 1) * 0.045;
          ctx.fillStyle = `rgba(${pRgb}, ${(1 - i / 18) * 0.22})`;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, maxR, a2, a1); ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = pHex; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(sweepAngle) * maxR, cy + Math.sin(sweepAngle) * maxR); ctx.stroke();
        ctx.restore();

        st.radar.blips.forEach((b, idx) => {
          let diff = sweepAngle - b.angle;
          while (diff < 0) diff += Math.PI * 2;
          b.fade = diff < 0.15 ? 1 : Math.max(0.22, b.fade - 0.005);
          const bx = cx + Math.cos(b.angle) * (b.dist * maxR), by = cy + Math.sin(b.angle) * (b.dist * maxR);
          const col = b.host ? aHex : pHex;
          glow(bx, by, 3, col, b.fade);
          ctx.fillStyle = col;
          ctx.globalAlpha = Math.max(0.45, b.fade);
          ctx.font = '10px "JetBrains Mono", monospace';
          ctx.fillText(items[idx] || b.label, bx + 9, by + 3);
        });
        ctx.globalAlpha = 1;
        ctx.fillStyle = pHex;
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`${cu.customTitle} // CONTACTS: ${st.radar.blips.length}`, 16, 24);
      } else if (mode === 2) {
        if (st.holo.auto) { st.holo.rotY += 0.012 * cu.speed; st.holo.rotX += 0.006 * cu.speed; }
        const cx = width / 2, cy = height / 2 - 6, scale = 92;
        const cosY = Math.cos(st.holo.rotY), sinY = Math.sin(st.holo.rotY);
        const cosX = Math.cos(st.holo.rotX), sinX = Math.sin(st.holo.rotX);

        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = `rgba(${pRgb}, 0.42)`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(cx, cy + 114, 82, 16, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = `rgba(${pRgb}, 0.18)`;
        ctx.beginPath(); ctx.ellipse(cx, cy + 114, 104, 21, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        const proj = rawVerts.map(([x, y, z]) => {
          const x1 = x * cosY - z * sinY, z1 = x * sinY + z * cosY;
          const y2 = y * cosX - z1 * sinX, z2 = y * sinX + z1 * cosX;
          const persp = 3.2 / (3.2 - z2);
          return [cx + x1 * scale * persp, cy + y2 * scale * persp, z2];
        });
        edges.forEach(([a, b]) => {
          const p1 = proj[a], p2 = proj[b];
          const alpha = Math.max(0.18, Math.min(0.95, (p1[2] + p2[2] + 2) / 3.4));
          ctx.strokeStyle = `rgba(${pRgb}, ${alpha})`;
          ctx.lineWidth = alpha > 0.65 ? 1.8 : 1;
          ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
        });
        proj.forEach(([px, py, pz]) => {
          if (pz > 0.15) glow(px, py, 2.4, pHex, 0.9);
          else {
            ctx.fillStyle = `rgba(${pRgb}, 0.45)`;
            ctx.beginPath(); ctx.arc(px, py, 1.8, 0, Math.PI * 2); ctx.fill();
          }
        });

        if (st.holo.dualCore) {
          const rY2 = -t * 1.1, rX2 = t * 0.6;
          const cY2 = Math.cos(rY2), sY2 = Math.sin(rY2), cX2 = Math.cos(rX2), sX2 = Math.sin(rX2);
          const pOct = octVerts.map(([x, y, z]) => {
            const x1 = x * cY2 - z * sY2, z1 = x * sY2 + z * cY2;
            const y2 = y * cX2 - z1 * sX2, z2 = y * sX2 + z1 * cX2;
            const persp = 3.2 / (3.2 - z2 * 0.5);
            return [cx + x1 * 45 * persp, cy + y2 * 45 * persp];
          });
          ctx.strokeStyle = aHex;
          ctx.lineWidth = 1.3;
          ctx.globalAlpha = 0.78;
          octEdges.forEach(([i, j]) => {
            ctx.beginPath(); ctx.moveTo(pOct[i][0], pOct[i][1]); ctx.lineTo(pOct[j][0], pOct[j][1]); ctx.stroke();
          });
          ctx.globalAlpha = 1;
        }

        ctx.fillStyle = pHex;
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`${cu.customTitle} // ${items[0] || "ICOSAHEDRON_V2"}`, 16, 24);
        if (items[1]) ctx.fillText(items[1], 16, 42);
      } else if (mode === 3) {
        const crit = st.bio.critical;
        const col = crit ? aHex : pHex;
        if (!st.bio.paused) {
          const phase = (t * (crit ? 2.4 : 1.3)) % (Math.PI * 2);
          let val = 0;
          if (phase < 0.4) val = Math.sin((phase / 0.4) * Math.PI) * 0.2;
          else if (phase > 0.9 && phase < 1.15) val = -0.25;
          else if (phase >= 1.15 && phase < 1.45) val = 1.0;
          else if (phase >= 1.45 && phase < 1.75) val = -0.4;
          else if (phase > 2.2 && phase < 3.0) val = Math.sin(((phase - 2.2) / 0.8) * Math.PI) * 0.3;
          st.bio.wave.push(val + (Math.random() - 0.5) * (crit ? 0.14 : 0.03));
          if (st.bio.wave.length > 220) st.bio.wave.shift();
        }
        const wx = 20, wy = 62, ww = width - 190, wh = 150;
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.strokeRect(wx, wy, ww, wh);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        st.bio.wave.forEach((v, i) => {
          const px = wx + (i / (st.bio.wave.length - 1)) * ww;
          const py = wy + wh * 0.6 - v * 52;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
        ctx.stroke();
        const bpm = crit ? Math.floor(148 + Math.sin(t * 7) * 8) : Math.floor(72 + Math.sin(t * 2) * 2);
        ctx.fillStyle = col;
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`${cu.customTitle} // ${crit ? "ALERT: ARRHYTHMIA" : (items[0] || "NOMINAL")}`, 20, 28);
        ctx.font = 'bold 26px "JetBrains Mono", monospace';
        ctx.fillText(`${bpm} BPM`, width - 150, 112);
        ctx.font = '11px "JetBrains Mono", monospace';
        items.slice(1, 4).forEach((lbl, idx) => ctx.fillText(lbl, width - 150, 144 + idx * 18));
      } else if (mode === 4) {
        const col = pHex;
        const cx = width / 2, cy = height / 2;
        if (st.flight.auto) {
          st.flight.roll = Math.sin(t * 0.8) * 0.25;
          st.flight.pitch = Math.cos(t * 0.6) * 24;
        } else if (ptr.active) {
          st.flight.roll = (ptr.x - 0.5) * 0.9;
          st.flight.pitch = (ptr.y - 0.5) * 80;
        }
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-st.flight.roll);
        ctx.strokeStyle = col; ctx.fillStyle = col;
        ctx.font = '10px "JetBrains Mono", monospace'; ctx.lineWidth = 1.5;
        for (let p = -60; p <= 60; p += 20) {
          const y = p * 1.5 - st.flight.pitch;
          if (Math.abs(y) > 120) continue;
          if (p === 0) {
            ctx.beginPath(); ctx.moveTo(-120, y); ctx.lineTo(-28, y); ctx.moveTo(28, y); ctx.lineTo(120, y); ctx.stroke();
          } else {
            ctx.setLineDash(p < 0 ? [5, 4] : []);
            ctx.beginPath(); ctx.moveTo(-50, y); ctx.lineTo(-18, y); ctx.moveTo(18, y); ctx.lineTo(50, y); ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillText(`${Math.abs(p)}`, -70, y + 3);
            ctx.fillText(`${Math.abs(p)}`, 56, y + 3);
          }
        }
        ctx.restore();
        ctx.strokeStyle = col; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - 16, cy); ctx.lineTo(cx - 6, cy); ctx.lineTo(cx, cy + 6); ctx.lineTo(cx + 6, cy); ctx.lineTo(cx + 16, cy); ctx.stroke();
        const baseSpd = Number(items[0]) || 480;
        const baseAlt = Number(items[1]) || 12400;
        ctx.font = 'bold 13px "JetBrains Mono", monospace';
        ctx.fillStyle = col;
        ctx.fillText(`${Math.round(baseSpd + Math.sin(t * 0.9) * 18)} ${items[2] || "KT"}`, 22, cy + 4);
        ctx.fillText(`${Math.round(baseAlt - st.flight.pitch * 15)} ${items[3] || "FT"}`, width - 98, cy + 4);
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(cu.customTitle, 20, 24);
      } else if (mode === 5) {
        const cx = width * 0.5, cy = height / 2;
        const spd = st.dna.fast ? 2.5 : 1.0;
        const mut = st.dna.mutation;
        const mainCol = mut ? aHex : pHex;
        const secCol = mut ? "#ffb84d" : "#38ffa8";
        const spanX = 360, amp = 52, pairs = 22;
        const scanX = cx - spanX / 2 + ((t * 95 * spd) % spanX);
        ctx.strokeStyle = mainCol; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(scanX, 40); ctx.lineTo(scanX, height - 40); ctx.stroke();
        for (let i = 0; i < pairs; i++) {
          const px = cx - spanX / 2 + (i / (pairs - 1)) * spanX;
          const phase = i * 0.45 + t * 2.2 * spd;
          const y1 = cy + Math.sin(phase) * amp, z1 = Math.cos(phase);
          const y2 = cy + Math.sin(phase + Math.PI) * amp, z2 = Math.cos(phase + Math.PI);
          const isMut = mut && (i === 7 || i === 14);
          ctx.strokeStyle = isMut ? aHex : `rgba(${pRgb}, 0.35)`;
          ctx.beginPath(); ctx.moveTo(px, y1); ctx.lineTo(px, y2); ctx.stroke();
          if (z1 > 0.5) glow(px, y1, 3, isMut ? aHex : mainCol, 0.9);
          else { ctx.fillStyle = isMut ? aHex : mainCol; ctx.beginPath(); ctx.arc(px, y1, Math.max(2.2, 3.6 + z1 * 1.4), 0, Math.PI * 2); ctx.fill(); }
          ctx.fillStyle = isMut ? "#ffaa00" : secCol;
          ctx.beginPath(); ctx.arc(px, y2, Math.max(2.2, 3.6 + z2 * 1.4), 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = mainCol;
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`${cu.customTitle} // ${mut ? "ANOMALY DETECTED" : (items[0] || "HELIX 99.9%")}`, 16, 24);
        if (items[1]) ctx.fillText(items[1], width - 120, 24);
      } else if (mode === 6) {
        const cx = width / 2, cy = height / 2, R = 86;
        if (st.planet.auto) st.planet.rotY += 0.01 * cu.speed;
        const col = st.planet.flare ? aHex : pHex;
        const cosT = Math.cos(st.planet.tilt), sinT = Math.sin(st.planet.tilt);
        ctx.strokeStyle = col; ctx.lineWidth = 1;
        for (let lon = 0; lon < 6; lon++) {
          const theta = (lon / 6) * Math.PI + st.planet.rotY;
          ctx.beginPath();
          let started = false;
          for (let ang = -Math.PI / 2; ang <= Math.PI / 2 + 0.05; ang += 0.14) {
            const x0 = Math.cos(ang) * Math.cos(theta) * R, z0 = Math.cos(ang) * Math.sin(theta) * R, y0 = Math.sin(ang) * R;
            const yR = y0 * cosT - z0 * sinT, zR = y0 * sinT + z0 * cosT;
            if (zR >= 0) { if (!started) { ctx.moveTo(cx + x0, cy + yR); started = true; } else ctx.lineTo(cx + x0, cy + yR); }
            else started = false;
          }
          ctx.globalAlpha = 0.55; ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.22);
        ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.ellipse(0, 0, 165, 42, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        const sats = items.slice(0, 3);
        (sats.length ? sats : ["SAT-ALPHA", "RELAY-7"]).forEach((name, k) => {
          const sa = t * (k % 2 === 0 ? 1.1 : -0.8) + k * 2.1;
          const sx = Math.cos(sa) * 165, sy = Math.sin(sa) * 42;
          glow(sx, sy, 3, k === 0 ? "#10ffa0" : "#ffd166", 0.95);
          ctx.fillStyle = k === 0 ? "#10ffa0" : "#ffd166";
          ctx.font = '10px "JetBrains Mono", monospace';
          ctx.fillText(name, sx + 8, sy + 3);
        });
        ctx.restore();
        ctx.fillStyle = col;
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`${cu.customTitle} // ${st.planet.flare ? "SOLAR STORM WARNING" : "TELEMETRY NOMINAL"}`, 16, 24);
      } else if (mode === 7) {
        const cx = width / 2, cy = height / 2, bars = 48, baseR = 60;
        const boost = st.spec.boost ? 1.55 : 1.0;
        const col = st.spec.encrypt ? aHex : pHex;
        const mx = ptr.active ? ptr.x : 0.5, my = ptr.active ? 1 - ptr.y : 0.5;
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < bars; i++) {
          const ang = (i / bars) * Math.PI * 2 - Math.PI / 2;
          const val = Math.min(76, (Math.sin(t * 5 + i * 0.45 * (0.5 + mx)) * 0.5 + 0.5) * (0.4 + my * 0.8) * 68 * boost);
          ctx.strokeStyle = col; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * (baseR + 4), cy + Math.sin(ang) * (baseR + 4));
          ctx.lineTo(cx + Math.cos(ang) * (baseR + 4 + val), cy + Math.sin(ang) * (baseR + 4 + val));
          ctx.stroke();
        }
        ctx.restore();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = -38; i <= 38; i += 2) {
          const ox = cx + i, oy = cy + Math.sin(i * 0.18 + t * 12) * 14 * Math.cos(i * 0.04);
          if (i === -38) ctx.moveTo(ox, oy); else ctx.lineTo(ox, oy);
        }
        ctx.stroke();
        ctx.fillStyle = col; ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`${cu.customTitle} // ${st.spec.encrypt ? "CIPHER" : (items[0] || "44.1kHz")}`, 16, 24);
      } else if (mode === 8) {
        const nodes = st.cyber.nodes;
        netEdges.forEach(([a, b], idx) => {
          const n1 = nodes[a], n2 = nodes[b];
          const x1 = n1.x * width, y1 = n1.y * height, x2 = n2.x * width, y2 = n2.y * height;
          const isAlert = n1.status === "alert" || n2.status === "alert";
          ctx.strokeStyle = isAlert ? `rgba(${aRgb}, 0.5)` : `rgba(${pRgb}, 0.28)`;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          const prog = (t * (isAlert ? 0.9 : 0.45) + idx * 0.19) % 1;
          glow(x1 + (x2 - x1) * prog, y1 + (y2 - y1) * prog, 2.2, isAlert ? aHex : pHex, 0.9);
        });
        if (st.cyber.defense) {
          ctx.save(); ctx.translate(nodes[0].x * width, nodes[0].y * height); ctx.rotate(t * 0.7);
          ctx.strokeStyle = "rgba(16, 255, 160, 0.65)"; ctx.lineWidth = 2; ctx.setLineDash([12, 8]);
          ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
        nodes.forEach((n, idx) => {
          const nx = n.x * width, ny = n.y * height;
          const col = n.status === "alert" ? aHex : pHex;
          ctx.fillStyle = "#071122"; ctx.strokeStyle = col; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(nx, ny, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = col; ctx.font = '10px "JetBrains Mono", monospace';
          ctx.fillText(items[idx] || n.label, nx + 15, ny + 3);
        });
        ctx.fillStyle = pHex; ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(cu.customTitle, 16, 24);
      } else if (mode === 9) {
        const vx = width * (ptr.active ? ptr.x : 0.5), vy = height * (ptr.active ? ptr.y : 0.5);
        const speedVal = (st.warp.hyper ? 0.036 : 0.014) * cu.speed;
        const col = st.warp.hyper ? aHex : pHex;
        const activeRgb = st.warp.hyper ? aRgb : pRgb;
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        st.warp.stars.forEach((s) => {
          s.z -= speedVal;
          if (s.z <= 0.02) { s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2; s.z = 1; }
          const sx = vx + (s.x / s.z) * (width * 0.45), sy = vy + (s.y / s.z) * (height * 0.55);
          const px = vx + (s.x / (s.z + speedVal * 2.5)) * (width * 0.45), py = vy + (s.y / (s.z + speedVal * 2.5)) * (height * 0.55);
          ctx.strokeStyle = `rgba(${activeRgb}, ${1 - s.z})`;
          ctx.lineWidth = (1 - s.z) * 2.2 + 0.5;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(sx, sy); ctx.stroke();
        });
        ctx.restore();
        if (st.warp.grid) {
          for (let i = 0; i < 5; i++) {
            const d = (i / 5 + t * (st.warp.hyper ? 0.7 : 0.25)) % 1, r = d * 190;
            ctx.strokeStyle = `rgba(${activeRgb}, ${(1 - d) * 0.45})`;
            ctx.beginPath();
            for (let h = 0; h < 6; h++) {
              const a = (h / 6) * Math.PI * 2 + t * 0.2;
              const hx = vx + Math.cos(a) * r, hy = vy + Math.sin(a) * r * 0.75;
              if (h === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
            }
            ctx.closePath(); ctx.stroke();
          }
        }
        ctx.fillStyle = col; ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`${cu.customTitle} // ${st.warp.hyper ? (items[2] || "HYPER 9.8c") : (items[1] || "CRUISE 1.4c")}`, 16, 24);
        ctx.fillText(items[0] || "24.1 TW", width - 95, 24);
      } else if (mode === 10) {
        const cx = width / 2, cy = height * 0.6;
        const alt = st.extra.alt[0];
        const amp = alt ? 14 : 36;
        const tilt = ptr.active ? (ptr.y - 0.5) * 35 : 0;
        const cols = 20, rows = 12;
        const pts: [number, number, number][][] = [];
        for (let rz = 0; rz < rows; rz++) {
          const row: [number, number, number][] = [];
          for (let cIdx = 0; cIdx < cols; cIdx++) {
            const nx = (cIdx / (cols - 1) - 0.5) * 2, nz = (rz / (rows - 1) - 0.5) * 2;
            const d = Math.hypot(nx * 1.15, nz);
            const h = Math.sin(nx * 3.2 + t * 1.3) * Math.cos(nz * 2.8 - t * 0.9) * amp * Math.exp(-d * 0.5);
            const persp = 1.9 / (2.4 + nz * 0.7);
            row.push([cx + nx * (width * 0.42) * persp, cy + (nz * 100 + tilt - h) * persp, h]);
          }
          pts.push(row);
        }
        const scanRow = Math.floor((t * 3.5) % rows);
        for (let rz = 0; rz < rows; rz++) {
          const isScan = rz === scanRow;
          ctx.strokeStyle = isScan ? aHex : pHex;
          ctx.globalAlpha = isScan ? 0.95 : 0.22 + (rz / rows) * 0.62;
          ctx.lineWidth = isScan ? 2 : 1;
          ctx.beginPath();
          for (let cIdx = 0; cIdx < cols; cIdx++) {
            const [x, y] = pts[rz][cIdx];
            if (cIdx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = pHex; ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`${cu.customTitle} // ${items[0] || "ELEV +1824M"}`, 16, 24);
      } else if (mode === 11) {
        const cx = width / 2, cy = height / 2, R = 21, dx = R * 1.732, dy = R * 1.5;
        const impX = ptr.active ? ptr.x * width : cx + Math.cos(t * 1.1) * 72;
        const impY = ptr.active ? ptr.y * height : cy + Math.sin(t * 1.1) * 36;
        const waveR = (t * 135) % 220;
        const calm = st.extra.alt[1];
        for (let row = -4; row <= 4; row++) {
          for (let colIdx = -6; colIdx <= 6; colIdx++) {
            const hx = cx + colIdx * dx + (row % 2 ? dx / 2 : 0), hy = cy + row * dy;
            if (Math.hypot((hx - cx) * 0.72, hy - cy) > 136) continue;
            const dist = Math.hypot(hx - impX, hy - impY);
            const hit = calm ? 0.2 + 0.15 * Math.sin(t * 2 + dist * 0.04) : Math.max(0, 1 - Math.abs(dist - waveR) / 28);
            ctx.strokeStyle = !calm && hit > 0.35 ? aHex : pHex;
            ctx.globalAlpha = 0.22 + hit * 0.72;
            ctx.lineWidth = 1 + hit * 1.3;
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const ang = (k / 6) * Math.PI * 2 + Math.PI / 6;
              const vx = hx + Math.cos(ang) * (R - 2), vy = hy + Math.sin(ang) * (R - 2);
              if (k === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
            }
            ctx.closePath(); ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
        if (!calm) glow(impX, impY, 3.5, aHex, 0.95);
        ctx.fillStyle = pHex; ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`${cu.customTitle} // ${items[0] || "INTEGRITY 98.4%"}`, 16, 24);
      } else if (mode === 12) {
        const cx = width / 2, cy = height / 2, bars = 68, spanW = width - 96, startX = 48;
        const mismatch = st.extra.alt[2];
        const mainCol = mismatch ? aHex : pHex;
        const fMod = ptr.active ? 0.6 + ptr.x : 1.0;
        for (let i = 0; i < bars; i++) {
          const x = startX + (i / (bars - 1)) * spanW;
          const env = Math.sin((i / (bars - 1)) * Math.PI);
          const h = (Math.abs(Math.sin(t * 6.5 + i * 0.34 * fMod)) * 0.6 + Math.abs(Math.cos(t * 4.1 - i * 0.22)) * 0.4) * 82 * env;
          ctx.strokeStyle = i === 22 || i === 44 ? aHex : mainCol;
          ctx.globalAlpha = 0.35 + env * 0.55;
          ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(x, cy - h); ctx.lineTo(x, cy + h); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = aHex; ctx.lineWidth = 1.4;
        ctx.strokeRect(cx - 95, cy - 64, 62, 128);
        ctx.strokeRect(cx + 28, cy - 54, 66, 108);
        ctx.fillStyle = mainCol; ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`${cu.customTitle} // ${mismatch ? "MISMATCH ALERT" : (items[0] || "VERIFIED 99.4%")}`, 16, 24);
      } else if (mode === 13) {
        const ox = 84, oy = height - 48, tx = ptr.active ? Math.max(240, ptr.x * width) : width - 84, ty = oy;
        const heights = st.extra.alt[3] ? [145] : [140, 182, 92];
        heights.forEach((arcH, idx) => {
          const cCol = idx === 0 ? aHex : pHex;
          ctx.strokeStyle = cCol;
          ctx.globalAlpha = idx === 0 ? 0.9 : 0.42;
          ctx.setLineDash(idx === 0 ? [] : [5, 5]);
          ctx.lineWidth = idx === 0 ? 2 : 1.2;
          ctx.beginPath();
          for (let u = 0; u <= 1.01; u += 0.04) {
            const px = ox + (tx - ox) * u, py = oy - 4 * arcH * u * (1 - u);
            if (u === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke(); ctx.setLineDash([]);
          const prog = (t * (0.38 + idx * 0.07) + idx * 0.28) % 1;
          glow(ox + (tx - ox) * prog, oy - 4 * arcH * prog * (1 - prog), 3.2, cCol, 0.95);
        });
        ctx.globalAlpha = 1;
        ctx.strokeStyle = aHex; ctx.beginPath(); ctx.ellipse(tx, ty, 22, 7, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = pHex; ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`${cu.customTitle} // ${items[0] || "APOGEE 1740M"}`, 16, 24);
      } else if (mode === 14) {
        const layers = [4, 6, 6, 3], cy = height / 2;
        const spd = st.extra.alt[4] ? 0.45 : 1.0;
        const coords = layers.map((cnt, li) => {
          const lx = 78 + (li / (layers.length - 1)) * (width - 190);
          return Array.from({ length: cnt }, (_, ni) => [lx, cy + (ni - (cnt - 1) / 2) * (190 / Math.max(cnt, 4))]);
        });
        for (let li = 0; li < coords.length - 1; li++) {
          coords[li].forEach((p1, i) => {
            coords[li + 1].forEach((p2, j) => {
              const hot = (i + j + li) % 3 === 0;
              ctx.strokeStyle = pHex; ctx.globalAlpha = hot ? 0.36 : 0.1; ctx.lineWidth = hot ? 1.3 : 0.8;
              ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
              if (hot) {
                const u = (t * 0.75 * spd + i * 0.21 + j * 0.13 + li * 0.25) % 1;
                glow(p1[0] + (p2[0] - p1[0]) * u, p1[1] + (p2[1] - p1[1]) * u, 2, (i + j) % 2 === 0 ? aHex : pHex, 0.9);
              }
            });
          });
        }
        ctx.globalAlpha = 1;
        coords.flat().forEach(([nx, ny], idx) => {
          ctx.fillStyle = "#071122"; ctx.strokeStyle = idx % 3 === 0 ? aHex : pHex; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(nx, ny, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        coords[3].forEach(([nx, ny], idx) => {
          ctx.fillStyle = idx === 0 ? aHex : pHex; ctx.font = '10px "JetBrains Mono", monospace';
          ctx.fillText(items[idx] || `CLS_0${idx + 1}`, nx + 18, ny + 3);
        });
        ctx.fillStyle = pHex; ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(cu.customTitle, 16, 24);
      } else if (mode === 15) {
        const cx = width / 2, cy = height / 2, spd = st.extra.alt[5] ? 1.8 : 1.0;
        const rings = [
          { r: 112, rx: t * 0.85 * spd, ry: t * 0.42 * spd, c: pHex },
          { r: 86,  rx: -t * 0.65 * spd, ry: t * 1.15 * spd, c: aHex },
          { r: 60,  rx: t * 1.25 * spd, ry: -t * 0.78 * spd, c: pHex },
        ];
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        rings.forEach((rg) => {
          ctx.strokeStyle = rg.c; ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i <= 64; i++) {
            const a = (i / 64) * Math.PI * 2;
            const x0 = Math.cos(a) * rg.r, y0 = Math.sin(a) * rg.r;
            const x1 = x0 * Math.cos(rg.ry), y1 = y0 * Math.cos(rg.rx) - x0 * Math.sin(rg.ry) * Math.sin(rg.rx);
            if (i === 0) ctx.moveTo(cx + x1, cy + y1); else ctx.lineTo(cx + x1, cy + y1);
          }
          ctx.stroke();
        });
        ctx.restore();
        glow(cx, cy, 5, pHex, 1);
        ctx.fillStyle = pHex; ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`${cu.customTitle} // ${items[0] || "3-AXIS LOCK"}`, 16, 24);
      } else if (mode === 16) {
        const scanY = 52 + ((t * 72) % (height - 90));
        ctx.strokeStyle = `rgba(${pRgb}, 0.25)`;
        [[100,68,78,48],[204,76,92,56],[324,64,110,60],[124,148,108,70],[256,156,88,76],[372,150,98,74]].forEach(([bx,by,bw,bh]) => ctx.strokeRect(bx, by, bw, bh));
        ctx.strokeStyle = pHex; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(74, scanY); ctx.lineTo(width - 74, scanY); ctx.stroke();
        [[250, 104, items[0] || "TGT-01"], [300, 194, items[1] || "TGT-02"], [420, 186, items[2] || "TGT-03"]].forEach(([tx, ty, lbl]) => {
          const locked = !st.extra.alt[6] && Math.abs(scanY - Number(ty)) < 52;
          ctx.strokeStyle = locked ? aHex : pHex; ctx.lineWidth = locked ? 2 : 1.2;
          ctx.strokeRect(Number(tx) - 18, Number(ty) - 18, 36, 36);
          ctx.fillStyle = ctx.strokeStyle; ctx.font = '10px "JetBrains Mono", monospace';
          ctx.fillText(String(lbl), Number(tx) + 22, Number(ty) + 3);
        });
        ctx.fillStyle = pHex; ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(cu.customTitle, 16, 24);
      } else if (mode === 17) {
        const x0 = 52, spW = width - 104, mono = st.extra.alt[7];
        const lns = [
          { u: 0.12, c: "#a855f7" }, { u: 0.27, c: "#38bdf8" }, { u: 0.45, c: "#00f5d4" }, { u: 0.65, c: "#f5c451" }, { u: 0.84, c: "#ff4466" },
        ];
        ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.strokeRect(x0, 136, spW, 130);
        lns.forEach((ln, idx) => {
          const lx = x0 + ln.u * spW, cCol = mono ? pHex : ln.c;
          ctx.save(); ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = cCol; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(lx, 138); ctx.lineTo(lx, 264); ctx.stroke();
          ctx.restore();
          ctx.fillStyle = cCol; ctx.font = '10px "JetBrains Mono", monospace';
          ctx.fillText(items[idx] || `L-${idx + 1}`, lx - 22, 284);
        });
        ctx.strokeStyle = pHex; ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i <= 160; i++) {
          const u = i / 160, px = x0 + u * spW;
          let sum = 0;
          lns.forEach(ln => { const d = (u - ln.u) / 0.022; sum += Math.exp(-d * d); });
          const py = 124 - sum * 48;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.fillStyle = pHex; ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(cu.customTitle, 16, 24);
      } else if (mode === 18) {
        const cx = width / 2, cy = height / 2 + 6, ov = st.extra.alt[8];
        const mainC = ov ? aHex : pHex;
        ctx.save(); ctx.translate(cx, cy); ctx.globalCompositeOperation = "lighter";
        for (let sIdx = 0; sIdx < 3; sIdx++) {
          ctx.strokeStyle = sIdx === 0 ? mainC : "#b79bff";
          ctx.lineWidth = sIdx === 0 ? 2 : 1.4;
          ctx.beginPath();
          for (let i = 0; i <= 180; i++) {
            const ang = (i / 180) * Math.PI * 2;
            const r = 96 + Math.cos(ang * 6 + t * 2.8 + sIdx * 2.1) * 26;
            const x = Math.cos(ang) * r, y = Math.sin(ang) * r * 0.68;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();
        ctx.fillStyle = mainC; ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`${cu.customTitle} // ${items[0] || "148.2 MK"}`, 16, 24);
      } else if (mode === 19) {
        const x0 = 86, tw = width - 116, trCnt = st.extra.alt[9] ? 2 : 4;
        const phU = (t * 0.18) % 1, phX = x0 + phU * tw;
        for (let tr = 0; tr < trCnt; tr++) {
          const ty = 66 + tr * (trCnt === 2 ? 92 : 52);
          ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.strokeRect(x0, ty, tw, 34);
          ctx.fillStyle = pHex; ctx.font = '10px "JetBrains Mono", monospace';
          ctx.fillText(items[tr] || `TRK_0${tr + 1}`, 20, ty + 21);
          for (let k = 0; k < 8; k++) {
            const ku = (k + 0.5) / 8, kx = x0 + ku * tw, act = Math.abs(phU - ku) < 0.07;
            ctx.fillStyle = act ? aHex : pHex; ctx.globalAlpha = act ? 0.85 : 0.35;
            ctx.fillRect(kx - 14, ty + 7, 28, 20);
          }
          ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = aHex; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(phX, 52); ctx.lineTo(phX, 282); ctx.stroke();
        ctx.fillStyle = pHex; ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(cu.customTitle, 16, 24);
      }

      // 미세 스캔선
      ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
      for (let y = 0; y < height; y += 3) ctx.fillRect(0, y, width, 1);

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  const current = modes[active];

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
          <span className="kicker ko">실전 커스터마이저 · FUI · 홀로그램 20종</span>
          <h2 style={{ fontSize: "var(--t20)", marginTop: "4px" }}>내 자료·입맛에 맞게 바로 바꿔 보기</h2>
        </div>
        <span style={{ fontSize: "var(--t12)", color: "var(--faint)", fontFamily: "var(--mono)" }}>{current.hint}</span>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            className="fchip"
            aria-pressed={active === m.id}
            onClick={() => handleSelectTab(m.id)}
          >
            {m.tab}
          </button>
        ))}
      </div>

      <div className="artstage" style={{ aspectRatio: "auto", height: 340, borderRadius: "var(--r-m)", border: "1px solid var(--line)" }}>
        <canvas
          ref={canvasRef}
          style={{ width: "100%", height: "340px", display: "block", cursor: "crosshair" }}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            pointerRef.current.x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            pointerRef.current.y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
            pointerRef.current.active = true;
            if (pointerRef.current.down && lastDragRef.current) {
              if (activeRef.current === 2) {
                stateRef.current.holo.auto = false;
                stateRef.current.holo.rotY += (e.clientX - lastDragRef.current.x) * 0.012;
                stateRef.current.holo.rotX += (e.clientY - lastDragRef.current.y) * 0.012;
              } else if (activeRef.current === 6) {
                stateRef.current.planet.auto = false;
                stateRef.current.planet.rotY += (e.clientX - lastDragRef.current.x) * 0.01;
                stateRef.current.planet.tilt = Math.max(-0.9, Math.min(0.9, stateRef.current.planet.tilt + (e.clientY - lastDragRef.current.y) * 0.008));
              }
              lastDragRef.current = { x: e.clientX, y: e.clientY };
            }
          }}
          onPointerDown={(e) => {
            pointerRef.current.down = true;
            lastDragRef.current = { x: e.clientX, y: e.clientY };
            const rect = e.currentTarget.getBoundingClientRect();
            const mx = ((e.clientX - rect.left) / rect.width) * rect.width;
            const my = ((e.clientY - rect.top) / rect.height) * rect.height;
            if (activeRef.current === 0) {
              stateRef.current.core.locked = !stateRef.current.core.locked;
              setTick((n) => n + 1);
            } else if (activeRef.current === 1) {
              const cx = rect.width / 2, cy = rect.height / 2;
              const maxR = Math.min(rect.width, rect.height) * 0.42;
              const dist = Math.min(0.92, Math.hypot(mx - cx, my - cy) / maxR);
              let angle = Math.atan2(my - cy, mx - cx);
              if (angle < 0) angle += Math.PI * 2;
              stateRef.current.radar.blips.push({
                angle,
                dist,
                label: `SIG-${Math.floor(10 + Math.random() * 89)}`,
                host: Math.random() > 0.4,
                fade: 1,
              });
            } else if (activeRef.current === 8) {
              stateRef.current.cyber.nodes.forEach((n) => {
                if (Math.hypot(mx - n.x * rect.width, my - n.y * rect.height) < 22) {
                  n.status = n.status === "ok" ? "alert" : "ok";
                }
              });
            }
          }}
          onPointerUp={() => { pointerRef.current.down = false; lastDragRef.current = null; }}
          onPointerLeave={() => { pointerRef.current.active = false; pointerRef.current.down = false; }}
        />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px", paddingBottom: "14px", borderBottom: "1px solid var(--line)" }}>
        <span style={{ fontSize: "var(--t14)", color: "var(--muted)" }}>{current.desc}</span>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button type="button" className="btn small" onClick={handleAction1}>{current.b1Label()}</button>
          <button type="button" className="btn small" onClick={handleAction2}>{current.b2Label()}</button>
        </div>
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
          <span style={{ color: "var(--faint)", fontWeight: 600 }}>내 서비스/시스템 이름</span>
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            style={{
              height: 36,
              padding: "0 10px",
              borderRadius: "var(--r-s)",
              border: "1px solid var(--line)",
              background: "var(--bg)",
              color: "var(--ink)",
              fontFamily: "var(--mono)",
            }}
          />
        </label>

        <label style={{ display: "grid", gap: "6px" }}>
          <span style={{ color: "var(--faint)", fontWeight: 600 }}>{current.dataHint}</span>
          <input
            type="text"
            value={customData}
            onChange={(e) => setCustomData(e.target.value)}
            style={{
              height: 36,
              padding: "0 10px",
              borderRadius: "var(--r-s)",
              border: "1px solid var(--line)",
              background: "var(--bg)",
              color: "var(--ink)",
              fontFamily: "var(--mono)",
            }}
          />
        </label>

        <div style={{ display: "flex", gap: "10px", alignItems: "end" }}>
          <label style={{ display: "grid", gap: "6px" }}>
            <span style={{ color: "var(--faint)", fontWeight: 600 }}>주색</span>
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              style={{ width: 38, height: 36, borderRadius: "var(--r-s)", border: "1px solid var(--line)", background: "transparent", cursor: "pointer" }}
            />
          </label>
          <label style={{ display: "grid", gap: "6px" }}>
            <span style={{ color: "var(--faint)", fontWeight: 600 }}>강조색</span>
            <input
              type="color"
              value={alertColor}
              onChange={(e) => setAlertColor(e.target.value)}
              style={{ width: 38, height: 36, borderRadius: "var(--r-s)", border: "1px solid var(--line)", background: "transparent", cursor: "pointer" }}
            />
          </label>
          <label style={{ display: "grid", gap: "6px", flex: 1 }}>
            <span style={{ color: "var(--faint)", fontWeight: 600 }}>속도 {speed.toFixed(1)}x</span>
            <input
              type="range"
              min="0.3"
              max="2.5"
              step="0.1"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--accent)" }}
            />
          </label>
        </div>

        <button type="button" className="btn" onClick={copyCustomPrompt} style={{ height: 38 }}>
          {copiedPrompt ? "✓ 맞춤 지시문 복사됨" : "맞춤 AI 지시문 복사"}
        </button>
      </div>
    </section>
  );
}

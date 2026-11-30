/* eslint-disable */
// @ts-nocheck
// 만들어진 파일 — 원본: source/pages/easing-feel/demo.js (build_pages.py). 직접 고치지 않는다
import { seg, lerp, E, el } from "./helpers.js";

const PAL = { bg0: '#0b1226', bg1: '#16213f', ink: '#eef2ff', muted: '#9aa8cc', accent: '#6ea8ff', accent2: '#ffd37a', surface: '#1b2748', line: '#30406e' };
const rgba = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
const GRAIN = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='160' height='160' filter='url(%23n)' opacity='.5'/></svg>\")";
const box = (e, o) => Object.assign(e.style, o);

// 같은 버튼·카드·알림이 'AI 에게 애니메이션 넣어 줘 만 시킨 것'(연출 전)과 '값을 말해 시킨 것'(연출 후)으로 움직인다. 화면은 시간 t 의 함수다.
const BTN_PRESS = 0.97;           // 버튼: 누르는 순간 줄어드는 크기(97%)
const CARD_LIFT = 12;              // 카드: 마우스를 올렸을 때 뜨는 높이(픽셀)
const TOAST_HOLD = 2;             // 알림: 화면에 머무는 시간(초)
const TOAST_IN = 0.3, TOAST_OUT = 0.2;   // 알림: 들어오는 시간 · 나가는 시간(초)
const DURT = 6.4;
const T_DOWN = 0.9, T_UP = 1.2;   // 버튼을 누르고 떼는 시각
const T_HOV0 = 2.3, T_HOV1 = 3.8; // 카드에 마우스를 올려 두는 구간
const T_TOAST = 2.4;              // 알림이 들어오기 시작하는 시각

const COLS = [{ x: 14, n: '버튼', s: '누를 때' }, { x: 224, n: '카드', s: '마우스를 올릴 때' }, { x: 434, n: '알림', s: '들어왔다 나갈 때' }];
const ARROW = "<svg width='22' height='26' viewBox='0 0 22 26'><path d='M3 2 L3 20 L8 15.5 L11.5 23 L15 21.5 L11.6 14.2 L18 14 Z' fill='#fff' stroke='#0b1226' stroke-width='1.6' stroke-linejoin='round'/></svg>";

function panel(sp, c) {
  const p = el('div', null, sp);
  box(p, { position: 'absolute', left: c.x + 'px', top: '58px', width: '192px', height: '232px', borderRadius: '14px', overflow: 'hidden', background: `linear-gradient(170deg,${PAL.surface} 0%,${rgba(PAL.bg1, .9)} 100%)`, border: `1px solid ${PAL.line}`, boxShadow: '0 1px 0 rgba(255,255,255,.06) inset, 0 10px 24px rgba(0,0,0,.35), 0 2px 6px rgba(0,0,0,.4)' });
  const nm = el('div', null, sp, c.n);
  box(nm, { position: 'absolute', left: c.x + 4 + 'px', top: '30px', font: "700 16px/1 'IBM Plex Sans KR',sans-serif", color: PAL.ink, letterSpacing: '-.01em' });
  const sb = el('div', null, sp, c.s);
  box(sb, { position: 'absolute', left: c.x + 4 + 'px', top: '300px', font: "500 12px/1.2 'IBM Plex Sans KR',sans-serif", color: PAL.muted });
  const val = el('div', null, sp, '');
  box(val, { position: 'absolute', left: c.x + 4 + 'px', top: '320px', width: '190px', font: "500 11px/1.4 'JetBrains Mono',monospace", color: PAL.accent2 });
  return { p, val };
}
function cursor(p) {
  const c = el('div', null, p, ARROW);
  box(c, { position: 'absolute', left: '0', top: '0', willChange: 'transform', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.55))', zIndex: '5' });
  return c;
}

const demo = {
  dur: DURT, rest: 5.9, noCompare: false, levels: 3,
  mount(sp) {
    const bg = el('div', null, sp);
    box(bg, { position: 'absolute', inset: '0', background: `linear-gradient(160deg,${PAL.bg0} 0%,${PAL.bg1} 100%)` });
    const gr = el('div', null, bg);
    box(gr, { position: 'absolute', inset: '0', backgroundImage: GRAIN, opacity: '.06', mixBlendMode: 'overlay' });
    const pill = el('div', null, sp);
    box(pill, { position: 'absolute', right: '14px', top: '8px', padding: '6px 12px', borderRadius: '999px', font: "700 12px/1 'IBM Plex Sans KR',sans-serif", background: rgba(PAL.accent, .16), color: PAL.ink, border: `1px solid ${rgba(PAL.accent, .5)}` });
    const ttl = el('div', null, sp, '같은 화면, 두 가지 시킴');
    box(ttl, { position: 'absolute', left: '18px', top: '8px', font: "400 22px/1.1 'Black Han Sans',sans-serif", color: PAL.accent2 });

    const B = panel(sp, COLS[0]), C = panel(sp, COLS[1]), T = panel(sp, COLS[2]);

    // 버튼
    const bw = el('div', null, B.p);
    box(bw, { position: 'absolute', left: '14px', top: '88px', width: '164px', height: '56px' });
    const btn = el('div', null, bw, '무료로 시작하기');
    box(btn, { position: 'absolute', inset: '0', borderRadius: '12px', background: `linear-gradient(135deg,#5b9bff,#2f63e6)`, color: '#fff', font: "700 15px/56px 'IBM Plex Sans KR',sans-serif", textAlign: 'center', letterSpacing: '-.01em', boxShadow: '0 8px 18px rgba(37,99,235,.4), 0 1px 0 rgba(255,255,255,.35) inset' });
    const rip = el('div', null, bw);
    box(rip, { position: 'absolute', left: '70px', top: '14px', width: '26px', height: '26px', marginLeft: '-13px', marginTop: '-13px', borderRadius: '50%', background: 'rgba(255,255,255,.5)', opacity: '0' });
    const cb = cursor(B.p);

    // 카드
    const cw = el('div', null, C.p);
    box(cw, { position: 'absolute', left: '14px', top: '48px', width: '164px', height: '136px' });
    const card = el('div', null, cw);
    box(card, { position: 'absolute', inset: '0', borderRadius: '14px', background: 'linear-gradient(170deg,#1d2b52,#15203f)', border: '1px solid rgba(110,168,255,.18)', padding: '16px', boxSizing: 'border-box' });
    const ic = el('div', null, card);
    box(ic, { width: '34px', height: '34px', borderRadius: '9px', background: 'linear-gradient(135deg,#6ea8ff,#4a74e0)', boxShadow: '0 1px 0 rgba(255,255,255,.35) inset', marginBottom: '14px' });
    const t1 = el('div', null, card, '빠른 정리');
    box(t1, { font: "700 16px/1.2 'IBM Plex Sans KR',sans-serif", color: PAL.ink });
    const t2 = el('div', null, card, '회의록을 자동으로 정리해요');
    box(t2, { marginTop: '6px', font: "500 12px/1.4 'IBM Plex Sans KR',sans-serif", color: PAL.muted, wordBreak: 'keep-all' });
    const glow = el('div', null, cw);
    box(glow, { position: 'absolute', inset: '0', borderRadius: '14px', boxShadow: '0 0 26px rgba(56,189,248,.28)', opacity: '0', pointerEvents: 'none' });
    const cc = cursor(C.p);

    // 알림
    const toast = el('div', null, T.p);
    box(toast, { position: 'absolute', left: '12px', top: '40px', width: '168px', height: '58px', borderRadius: '12px', background: 'linear-gradient(170deg,#4a63b0,#334a8f)', border: '1px solid rgba(180,200,255,.45)', boxShadow: '0 10px 22px rgba(0,0,0,.45), 0 1px 0 rgba(255,255,255,.08) inset', display: 'flex', alignItems: 'center', gap: '10px', padding: '0 14px', boxSizing: 'border-box' });
    const dot = el('div', null, toast, '<svg width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="9" r="9" fill="#34d399"/><path d="M5 9.2 L8 12 L13 6.4" fill="none" stroke="#0b1226" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
    const tx = el('div', null, toast, '저장되었습니다');
    box(tx, { font: "700 14px/1 'IBM Plex Sans KR',sans-serif", color: PAL.ink });
    const hint = el('div', null, T.p, '3단계에서 알림이<br>들어옵니다');
    box(hint, { position: 'absolute', left: '0', right: '0', top: '110px', textAlign: 'center', font: "500 12px/1.5 'IBM Plex Sans KR',sans-serif", color: PAL.muted });
    return { B, C, T, btn, rip, cb, card, ic, glow, cc, toast, hint, pill };
  },
  render(s, t, a, lv) {
    const L = !a ? 0 : (lv == null ? 3 : lv);   // 0·1 = AI 에게 '애니메이션 넣어 줘'만 시킨 모습, 2 = + 버튼·카드를 값으로 시킴, 3 = + 알림
    const tuned = L >= 2, toastOn = L >= 3;
    s.pill.textContent = L <= 1 ? '연출 전 · 애니메이션 넣어 줘' : (toastOn ? '값을 말해 시킴 · 3곳' : '값을 말해 시킴 · 버튼·카드');

    // ── 버튼
    const hov = seg(t, 0.35, 0.75, E.outC) - seg(t, 1.5, 1.9, E.outC);
    const cbx = lerp(150, 98, E.outC(seg(t, 0.35, 0.75))) + lerp(0, 60, E.inOutC(seg(t, 1.5, 1.95)));
    const cby = lerp(206, 124, E.outC(seg(t, 0.35, 0.75))) + lerp(0, 70, E.inOutC(seg(t, 1.5, 1.95)));
    s.cb.style.transform = `translate(${cbx.toFixed(1)}px,${cby.toFixed(1)}px)`;
    let bs = 1, by = 0, bg = 0;
    if (tuned) {
      const dn = E.outC(seg(t, T_DOWN, T_DOWN + 0.1)), up = E.outC(seg(t, T_UP, T_UP + 0.15));
      bs = 1 - (1 - BTN_PRESS) * (dn - up);
      s.rip.style.opacity = '0';
    } else {
      const dn = E.outC(seg(t, T_DOWN, T_DOWN + 0.05)), up = E.outC(seg(t, T_UP, T_UP + 0.3));
      bs = 1 + 0.02 * hov + (0.94 - 1.02) * (dn - up) * 1;
      by = -2 * hov + 4 * (dn - up);
      bg = hov * (1 - Math.min(1, dn * 0.5));
      const rp = seg(t, T_DOWN, T_DOWN + 0.7);
      s.rip.style.opacity = rp > 0 && rp < 1 ? (0.5 * (1 - rp)).toFixed(3) : '0';
      s.rip.style.transform = `scale(${(1 + 5 * E.outC(rp)).toFixed(3)})`;
    }
    s.btn.style.transform = `translateY(${by.toFixed(2)}px) scale(${bs.toFixed(4)})`;
    s.btn.style.filter = tuned ? 'none' : `brightness(${(1 + 0.12 * bg).toFixed(3)})`;
    s.B.val.textContent = tuned ? `누르면 ${Math.round(BTN_PRESS * 100)}% · 0.1초 → 0.15초` : '물결이 퍼지고 크기가 출렁인다';

    // ── 카드
    const hv = seg(t, T_HOV0, T_HOV0 + (tuned ? 0.2 : 0.3), E.outC) - seg(t, T_HOV1, T_HOV1 + (tuned ? 0.2 : 0.3), E.outC);
    const ccx = lerp(150, 100, E.outC(seg(t, 1.9, 2.3))) + lerp(0, 60, E.inOutC(seg(t, 3.8, 4.2)));
    const ccy = lerp(210, 112, E.outC(seg(t, 1.9, 2.3))) + lerp(0, 90, E.inOutC(seg(t, 3.8, 4.2)));
    s.cc.style.transform = `translate(${ccx.toFixed(1)}px,${ccy.toFixed(1)}px)`;
    const lift = tuned ? CARD_LIFT : 11;
    s.card.style.transform = `translateY(${(-lift * hv).toFixed(2)}px)`;
    s.card.style.boxShadow = tuned ? `0 ${(4 + 3 * hv).toFixed(1)}px ${(10 + 4 * hv).toFixed(1)}px rgba(0,0,0,${(0.28 + 0.12 * hv).toFixed(3)})` : `0 ${(4 + 16 * hv).toFixed(1)}px ${(10 + 20 * hv).toFixed(1)}px rgba(0,0,0,${(0.28 + 0.3 * hv).toFixed(3)})`;
    s.glow.style.opacity = tuned ? '0' : hv.toFixed(3);
    s.glow.style.transform = `translateY(${(-lift * hv).toFixed(2)}px)`;
    s.ic.style.transform = tuned ? 'none' : `scale(${(1 + 0.1 * hv).toFixed(3)})`;
    s.C.val.textContent = tuned ? `${CARD_LIFT}픽셀 · 0.2초 · 천천히 멈춤` : '10~12픽셀 뜨고 빛이 번지고 아이콘이 커진다';

    // ── 알림
    const enter = seg(t, T_TOAST, T_TOAST + TOAST_IN), exit = seg(t, T_TOAST + TOAST_IN + TOAST_HOLD, T_TOAST + TOAST_IN + TOAST_HOLD + TOAST_OUT);
    const px = 192 - 12;
    const x = lerp(px, 0, E.outC(enter)) + lerp(0, px, E.inC(exit));
    s.toast.style.transform = `translateX(${x.toFixed(2)}px)`;
    s.toast.style.opacity = toastOn ? '1' : '0';
    s.hint.style.opacity = toastOn ? '0' : '1';
    s.T.val.textContent = toastOn ? `들어올 때 ${TOAST_IN}초 · 나갈 때 ${TOAST_OUT}초` : '아직 시키지 않았다';
  }
};
export default demo;

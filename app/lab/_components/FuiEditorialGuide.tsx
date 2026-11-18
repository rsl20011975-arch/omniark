import Link from "next/link";

export default function FuiEditorialGuide() {
  return (
    <article style={{ marginTop: "64px" }}>
      <section className="blk" style={{ marginTop: 0 }}>
        <h2>
          <i>01</i>내 서비스·자료에 맞게 응용하는 실전 방법
        </h2>
        <p className="sub">
          FUI·HUD 홀로그램은 똑같은 그림을 그대로 붙이는 것이 아니라, 내 브랜드 색·내 실제 데이터·영상/웹 배치 맥락에 맞게 고쳐 써야 가치가 납니다.
          아래 네 가지 기준에 따라 위 커스터마이저와 각 항목의 <strong>응용 팁</strong>을 조합해 보세요.
        </p>

        <div className="term-grid">
          <div className="term">
            <div className="term-h">
              <b>01. AI 챗봇 · 보이스 에이전트</b>
              <span>AI Assistant</span>
            </div>
            <p>
              <Link href="/lab/fui/fui-orbital-core" style={{ color: "var(--accent)", textDecoration: "underline" }}>코어 타겟팅 FUI</Link>와{" "}
              <Link href="/lab/fui/fui-radial-spectrum" style={{ color: "var(--accent)", textDecoration: "underline" }}>원형 주파수 스펙트럼</Link>을 씁니다.
              단, 주황색 오버드라이브가 불쑥 뜨면 에러처럼 보이므로 <strong>경고 전환을 끄고(calm 팁)</strong>, 음성 반응 파동은 막대를 64개로 늘려 높이를 낮추세요(<strong>voice 팁</strong>).
            </p>
            <div className="say">
              <i>응용 포인트</i>경고색 분기를 끄고 0.6배 속도로 유지
            </div>
          </div>

          <div className="term">
            <div className="term-h">
              <b>02. SaaS · 클라우드 · 보안 관제</b>
              <span>Architecture &amp; SOC</span>
            </div>
            <p>
              <Link href="/lab/fui/fui-cyber-mesh" style={{ color: "var(--accent)", textDecoration: "underline" }}>사이버 보안 노드망</Link>은 회사 소개용인지 보안 제품 시연용인지에 따라 반대로 씁니다.
              소개 페이지에서는 <strong>붉은 침해 경보를 전부 끄고(healthy 팁)</strong>, 위협 시연에서는 다중 격리 경보(<strong>lockdown 팁</strong>)로 대비를 주세요.
            </p>
            <div className="say">
              <i>응용 포인트</i>노드 배열만 내 실제 API·서버명으로 치환
            </div>
          </div>

          <div className="term">
            <div className="term-h">
              <b>03. 헬스케어 · 바이오 · 뷰티</b>
              <span>Bio &amp; Wellness</span>
            </div>
            <p>
              <Link href="/lab/fui/fui-biometric-telemetry" style={{ color: "var(--accent)", textDecoration: "underline" }}>생체 텔레메트리 FUI</Link>와{" "}
              <Link href="/lab/fui/fui-quantum-dna" style={{ color: "var(--accent)", textDecoration: "underline" }}>DNA 분자 스캔</Link>은 기본 설정에 부정맥·돌연변이 붉은 경고가 있습니다.
              웰니스·화장품·영양제 서비스에서는 <strong>경보 분기를 제거(steady / clean 팁)</strong>하고, 모바일 세로 배너는 <strong>수직 나선(vertical 팁)</strong>으로 세워 씁니다.
            </p>
            <div className="say">
              <i>응용 포인트</i>붉은 경보 제거 + 클리닉 블루/민트 단일 톤
            </div>
          </div>

          <div className="term">
            <div className="term-h">
              <b>04. 글로벌 물류 · 드론 · 모빌리티</b>
              <span>Mobility &amp; Fleet</span>
            </div>
            <p>
              <Link href="/lab/fui/fui-orbital-planet" style={{ color: "var(--accent)", textDecoration: "underline" }}>궤도 행성 텔레메트리</Link>는 3개 다중 허브 궤도(<strong>network 팁</strong>)로 바꾸면 글로벌 물류·CDN 맵이 됩니다.
              드론·자율주행 관제에는 <Link href="/lab/fui/fui-flight-pitch" style={{ color: "var(--accent)", textDecoration: "underline" }}>항공 피치 HUD</Link>의 기울기 진폭을 1/3로 줄여서(<strong>steady 팁</strong>) 적용하세요.
            </p>
            <div className="say">
              <i>응용 포인트</i>실시간 고도·속도·허브 좌표를 JSON 으로 바인딩
            </div>
          </div>
        </div>
      </section>

      <section className="blk">
        <h2>
          <i>02</i>내 데이터(JSON·API)를 캔버스에 꽂는 3단계
        </h2>
        <p className="sub">
          FUI 화면은 그림 그리는 코드와 숫자·라벨 데이터가 분리되어 있으므로, 아래 세 부분만 바꾸면 내 사이트·영상용으로 바로 탈바꿈합니다.
        </p>

        <ol className="steps">
          <li>
            <b>예시 배열을 내 API 응답으로 바꾼다</b>
            <p>
              레이더의 <code>blips</code>, 노드망의 <code>nodes</code>, 궤도 행성의 위성 이름 배열에 내 서버 상태나 지점 좌표를 그대로 매핑합니다.
            </p>
            <pre className="steps-code">{`const nodes = apiServers.map(s => ({\n  label: s.name,\n  status: s.latency > 300 ? "alert" : "ok"\n}));`}</pre>
          </li>
          <li>
            <b>검은 배경을 투명하게 빼서 영상·사진 위에 얹는다</b>
            <p>
              유튜브·OBS 방송이나 제품 사진 위에 홀로그램만 띄우려면 어두운 바탕 채우기 대신 <code>clearRect</code> 와 CSS <code>mix-blend-mode: screen</code> 을 씁니다.
            </p>
            <pre className="steps-code">{`ctx.clearRect(0, 0, width, height);\n// canvas 스타일: pointer-events: none; mix-blend-mode: screen;`}</pre>
          </li>
          <li>
            <b>선 두께 위계와 색 수를 2가지로 묶는다</b>
            <p>
              내 브랜드 주색 1개와 경보·강조색 1개만 남기고, 얇은 기준선(1px)과 굵은 데이터선(2.5px)을 분리하면 어떤 색을 써도 고급스러움이 유지됩니다.
            </p>
            <pre className="steps-code">{`const PRIMARY = "#5ee7ff"; // 내 브랜드 주색\nconst ALERT   = "#ff9b4a"; // 오직 경보·임계치에만 사용`}</pre>
          </li>
          <li>
            <b>위 커스터마이저에서 조건을 확정한 뒤 AI에게 넘긴다</b>
            <p>
              상단 커스터마이저에 내 서비스 이름과 라벨·주색·속도를 넣어 미리 눈으로 확인한 다음 “맞춤 AI 지시문 복사” 버튼을 누르면 그대로 코드가 나옵니다.
            </p>
            <pre className="steps-code">{`// 복사된 지시문에 내 요구사항(예: React 컴포넌트 / OBS 브라우저 소스)을\n// 한 줄만 덧붙여 붙여 넣으세요.`}</pre>
          </li>
        </ol>
      </section>
    </article>
  );
}

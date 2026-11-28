import type { Metadata } from "next";
import Link from "next/link";
import { release } from "../release";
import styles from "../page.module.css";

export const metadata: Metadata = { title: "OmniPDF 다운로드 및 검증", description: "OmniPDF Windows 0.13.0과 Mac 0.6.0의 다운로드, 검증 범위와 SHA-256.", alternates: { canonical: "https://omniark.co/tools/omnipdf/releases" } };

export default function ReleasesPage(){return <div data-product-page lang="ko" className={`${styles.page} ${styles.release}`}><Link href="/tools/omnipdf">← OmniPDF 소개</Link><h1>다운로드 및 검증</h1><p>OmniPDF {release.version}은 모든 기능을 무료로 제공합니다. 설치본은 제작자 코드 서명을 적용하지 않은 개발 배포본입니다.</p>
  <section><p className={styles.eyebrow}>{release.date} · WINDOWS VERSION {release.version}</p><h2>확인한 기능</h2><p>Windows 0.13.0은 단위 테스트 96개와, 설치용 패키지 앱에서 사람이 누르는 순서대로 돌린 시험(꾸미기·링크·암호·가리기·전자 서명)을 통과했습니다. 저장한 파일을 다시 열어 확인했고, 암호는 다른 PDF 엔진(PDFium)으로, 전자 서명은 openssl로 따로 검증했습니다. 설치 파일의 크기와 SHA-256도 확인했습니다. 실제 종이 인쇄와 모든 PDF 변형을 검증한 것은 아닙니다. Mac 공개 버전은 0.6.0이라 새 기능이 아직 없습니다.</p><p>Windows x64 설치본은 관리자 권한 확인 후 컴퓨터의 모든 사용자에게 설치되며 PDF 연결 프로그램도 컴퓨터 전체에 등록됩니다. 실제 종이 인쇄, 모든 PDF 변형과 모든 운영체제 환경을 보증하는 검사는 아닙니다.</p></section>
  <section><h2>Windows 10/11 x64</h2><a className={styles.primary} href={release.windows.file}>설치 파일 다운로드 ↓</a><p>{release.windows.size} · {release.windows.bytes.toLocaleString("en-US")} bytes · 코드 서명 미적용</p><h3>SHA-256</h3><code className={styles.hash}>{release.windows.sha256}</code></section>
  <section><h2>Mac {release.macArm.version} · Apple Silicon</h2><a className={styles.primary} href={release.macArm.file}>M 시리즈용 DMG 다운로드 ↓</a><p>{release.macArm.size} · Apple Developer ID 서명·공증 미적용</p><h3>SHA-256</h3><code className={styles.hash}>{release.macArm.sha256}</code></section>
  <section><h2>Mac {release.macIntel.version} · Intel</h2><a className={styles.primary} href={release.macIntel.file}>Intel용 DMG 다운로드 ↓</a><p>{release.macIntel.size} · Apple Developer ID 서명·공증 미적용</p><h3>SHA-256</h3><code className={styles.hash}>{release.macIntel.sha256}</code></section>
  <section><h2>파일 확인 방법</h2><p>Windows PowerShell에서는 <code>Get-FileHash 파일경로 -Algorithm SHA256</code>으로 계산한 값을 위 항목과 비교할 수 있습니다. 해시는 파일이 바뀌지 않았는지 확인하는 값이며 제작자 신원을 인증하는 코드 서명은 아닙니다.</p><p><Link href="/tools/omnipdf/terms">무료 이용 조건</Link> · <Link href="/contact">오류 문의</Link></p></section>
</div>}

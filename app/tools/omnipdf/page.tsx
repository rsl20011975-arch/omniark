import type { Metadata } from 'next';
import StudioEffects from '@/app/components/studio-effects';
import { omnipdfContent } from './content';
export const metadata: Metadata = {title:{absolute:"옴니PDF — OMNIARK"},description:"구독·워터마크·횟수 제한 없이 PDF 페이지 정리, 글자·그림 고치기, 도장·서명, 꾸미기, 암호, 민감정보 가리기, 전자 서명, OCR을 기기에서 처리하는 OMNIARK의 무료 도구입니다.",alternates:{canonical:"https://omniark.co/tools/omnipdf"}};
// 본문은 content.ts(신뢰된 제품 문구, 사용자 입력으로 채우지 않음).
export default function Page(){return <div lang="ko" className="omni-studio product-detail"><div dangerouslySetInnerHTML={{__html:omnipdfContent}}/><StudioEffects kind="detail"/></div>;}

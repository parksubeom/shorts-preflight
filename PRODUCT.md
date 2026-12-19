# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
delegated: Next.js (App Router), TypeScript, Tailwind CSS v4 with bumpist-design tokens, Supabase. The Bumpist pipeline's standard (bumpist-code Next.js track).

## Users
쇼츠를 직접 편집해서 올리는 개인 크리에이터와 소규모 팀. 한국어, 일본어, 영어 사용자. 쓰는 순간은 편집을 마치고 업로드하기 직전이다.

## Product Purpose
(가정) 크리에이터는 올린 뒤에야 검은 화면, 소리 빠짐, 비율 오류를 발견하고, 다시 올리면서 쌓인 조회수와 댓글을 잃는다. 최종 제품은 업로드 전에 브라우저 안에서 영상을 검사하는 도구다. 이번 버전(v0)의 일은 하나다. 3개 언어 소개 페이지로 출시 알림 신청을 받아 언어별 수요를 잰다. 성공 기준: 공개 후 7일 동안 한 언어 이상에서 방문자 100명당 5명 이상 신청(H1), 일본어와 영어 각각 5명 이상(H2), 신청자 중 30% 이상이 유료 일괄 검사 관심 버튼을 누름(H3).

## Positioning
Undecided.

## Operating Context
방문자는 커뮤니티 글이나 링크로 소개 페이지에 들어온다. 브라우저 언어에 맞는 페이지(/ko, /ja, /en)에서 검사 항목과 결과 예시를 보고 이메일로 출시 알림을 신청한다. 봇 확인을 통과하면 신청이 저장되고, 완료 화면에서 유료 일괄 검사 관심 버튼을 누를 수 있다. 같은 브라우저로 다시 오면 신청 상태를 보고 취소할 수 있다.

## Capabilities and Constraints
- Must: 3개 언어 소개 페이지와 언어 전환, 검사 항목 설명과 정적 결과 예시, 이메일 신청 폼과 개인정보 안내와 Turnstile 봇 확인, 신청 완료 상태와 관심 버튼, Vercel Web Analytics 언어별 방문 기록, 오류 상태(이메일 형식, 봇 확인 실패, 네트워크 오류, 이미 신청함).
- Won't: 검사 기능 자체(v1), 로그인과 계정 화면, 결제, LLM 호출, 영상 업로드와 저장, 플랫폼 API와 스크레이핑, 자동 메일 발송.
- Non-functional: 정적 생성, 모바일 LCP 2.5초 이하 목표, WCAG 2.2 AA, 자기 행만 다루는 RLS, 개인정보 안내(이메일·언어·관심 여부·유입 경로, 목적은 출시 알림, 출시 메일 발송 후 30일 보관), next-intl로 한국어 기준·영어 폴백.

## Brand Commitments
- Name: 쇼츠 프리플라이트 (working name).
- Voice: 짧고 담백하게 (design-voice-v2, replaces 친근한 해요체). Headings, labels, criteria and sources are noun phrases (검사 항목 6가지, 신청 완료). Body text is one or two short 해요체 sentences without softeners such as 드려요 or 드릴게요. Japanese uses short noun headings and short です・ます sentences; English uses short noun headings and plain sentences.
- Binding reference, from the person (2026-12-18): "실제 엔터프라이즈급 기업들의 서비스처럼 디자인해". The quality bar is the craft level of 토스 · 토스페이먼츠 and Descript · Frame.io (design-reference). The page shows the real product working, not illustrations of it.
- Colors: bumpist-design theme `preflight`, blue primary and red accent, so 통과 reads blue and 확인 필요 reads red (design-theme-v2). Dark screen by default, like a video editing tool (design-mode).

## Evidence on Hand
No users, testimonials, customers or logos yet. Do not invent them.

Measured by the team and usable with their context:
- Day-0 test (shorts-preflight-spike/README.md, results.json): a 60-second 720×1280 synthetic video was checked in 1.9~5.3s on Chrome, 2.3~3.1s on Edge and 5.9~8.3s on Firefox, on one Windows PC. H.264, VP9, AAC and Opus decoded in all three; HEVC only in Chrome and Edge. On Firefox 142 the HEVC file's video check could not run, and the audio check still found the silence at 40~43s and the clipping at 50~51s.
- Demo video for the landing page (.bumpist/comps/landing/source/): the detector found black 10.0~13.0s, freeze 25.1~28.0s, silence 40.0~43.0s and clipping 50.0~50.6s (475 samples), checking 601 frames. The run shown on the page took 3.3s on Chrome; three runs took 3.3~5.0s.

The only measured fact is from the team's own day-0 test: a 60-second vertical video was checked in the browser in 1.9 to 5.3 seconds on Chrome (Windows PC, synthetic test videos). It may be cited only with that context.

## Product Principles
- 업로드 직전의 크리에이터가 10초 안에 무엇을 검사해 주는지 알아야 한다.
- 결과 예시는 실제로 검사하는 항목만 보여 준다. 없는 기능을 약속하지 않는다.
- 파일이 서버로 올라가지 않는다는 점을 숨기지 않고 앞에 둔다.
- 세 언어는 같은 내용과 같은 무게로 보여 준다. 언어별 반응을 비교해야 하기 때문이다.
- 신청은 이메일 한 칸이면 끝난다. 그 밖의 요청은 신청 뒤로 미룬다.

(derived from .bumpist/brief.md)

## Accessibility & Inclusion
WCAG 2.2 AA (bumpist-code rules/35-accessibility.md). Text contrast is enforced by bumpist-design's token gate.

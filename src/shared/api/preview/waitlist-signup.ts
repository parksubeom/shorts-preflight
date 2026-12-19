import type { routing } from '@/shared/config/i18n/routing'

// .bumpist/data-model.json의 waitlist_signup과 같은 모양. seed 3건.
// 이메일은 예시용 도메인(example.com)만 쓴다.

export type Locale = (typeof routing.locales)[number]

export type WaitlistSignup = {
  id: string
  user_id: string
  email: string
  locale: Locale
  /** utm_source 또는 referrer 도메인. 직접 들어오면 null. */
  source: string | null
  batch_interest: boolean
  batch_interest_at: string | null
  created_at: string
}

export const previewWaitlistSignups: readonly WaitlistSignup[] = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    user_id: '00000000-0000-4000-8000-000000000001',
    email: 'preview-ko@example.com',
    locale: 'ko',
    source: 'preview-post',
    batch_interest: true,
    batch_interest_at: '2026-12-19T01:12:40.000Z',
    created_at: '2026-12-19T01:12:05.000Z',
  },
  {
    id: '10000000-0000-4000-8000-000000000002',
    user_id: '00000000-0000-4000-8000-000000000002',
    email: 'preview-ja@example.com',
    locale: 'ja',
    source: 'example.com',
    batch_interest: false,
    batch_interest_at: null,
    created_at: '2026-12-19T03:40:18.000Z',
  },
  {
    id: '10000000-0000-4000-8000-000000000003',
    user_id: '00000000-0000-4000-8000-000000000003',
    email: 'preview-en@example.com',
    locale: 'en',
    source: null,
    batch_interest: false,
    batch_interest_at: null,
    created_at: '2026-12-19T06:02:51.000Z',
  },
]

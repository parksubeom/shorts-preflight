// 앱이 어떤 데이터를 쓸지 고르는 스위치 하나.
// - BUMPIST_DATA=preview: src/shared/api/preview의 메모리 데이터(테스트·e2e는 항상 이쪽).
// - 그 밖: NEXT_PUBLIC_SUPABASE_URL이 있으면 Supabase.
// - 둘 다 아니면 미리보기 데이터로 돈다. 운영(VERCEL_ENV=production)에서는 미리보기 데이터로 시작하지 않는다.
// BUMPIST_DATA는 NEXT_PUBLIC_이 아니라서 서버에서만 읽힌다. 화면에는 서버가 고른 값을 넘긴다.

export type DataSource = 'preview' | 'supabase'

type Env = Readonly<Record<string, string | undefined>>

export function resolveDataSource(env: Env = process.env): DataSource {
  const source: DataSource =
    env.BUMPIST_DATA === 'preview' || !env.NEXT_PUBLIC_SUPABASE_URL ? 'preview' : 'supabase'

  if (source === 'preview' && env.VERCEL_ENV === 'production') {
    throw new Error(
      '운영 환경에서는 미리보기 데이터로 시작할 수 없어요. BUMPIST_DATA를 지우고 NEXT_PUBLIC_SUPABASE_URL을 설정하세요.',
    )
  }

  return source
}

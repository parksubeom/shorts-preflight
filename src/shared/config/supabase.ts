// Supabase 공개 설정. 브라우저 번들에 들어가는 값이라 공개(anon) 키만 둔다.
// service_role 키는 이 앱에 두지 않는다.

export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL과 NEXT_PUBLIC_SUPABASE_ANON_KEY가 없어요. .env.example을 보고 .env.local에 넣으세요.',
    )
  }

  return { url, anonKey }
}

import 'server-only'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

import { getSupabaseEnv } from '@/shared/config'

// 서버 컴포넌트·Server Action·Route Handler용. 요청마다 새로 만든다(@supabase/ssr 권장).
export async function createSupabaseServerClient() {
  const { url, anonKey } = getSupabaseEnv()
  const cookieStore = await cookies()

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // 서버 컴포넌트 렌더 중에는 쿠키를 쓸 수 없다. 세션 갱신은 Server Action과 proxy에서 한다.
        }
      },
    },
  })
}

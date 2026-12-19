import { createBrowserClient } from '@supabase/ssr'

import { getSupabaseEnv } from '@/shared/config'

// 브라우저(클라이언트 컴포넌트)용. 세션은 쿠키로 서버 클라이언트와 공유한다.
export function createSupabaseBrowserClient() {
  const { url, anonKey } = getSupabaseEnv()
  return createBrowserClient(url, anonKey)
}

// 클라이언트에서 써도 안전한 것만 내보낸다. 서버 클라이언트는 '@/shared/api/supabase/server'로 직접 import한다.
export { createSupabaseBrowserClient } from './browser'

import { resolveDataSource } from '@/shared/config'

// 서버가 뜰 때 한 번 돈다. 운영에서 미리보기 데이터로 시작하려 하면 여기서 멈춘다.
export function register() {
  resolveDataSource()
}

// 미리보기용 사람. 이 서비스는 Supabase 익명 로그인을 쓰므로 모두 역할 creator인 익명 사용자다.
// 실제 사람의 데이터는 넣지 않는다.

export type PreviewPerson = {
  id: string
  role: 'creator'
  label: string
}

export const previewPeople: readonly PreviewPerson[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    role: 'creator',
    label: '미리보기 사용자 1 (한국어)',
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    role: 'creator',
    label: '미리보기 사용자 2 (일본어)',
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    role: 'creator',
    label: '미리보기 사용자 3 (영어)',
  },
]

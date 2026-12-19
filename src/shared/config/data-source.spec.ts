import { describe, expect, it } from 'vitest'

import { resolveDataSource } from './data-source'

const URL = 'https://example.supabase.co'

describe('resolveDataSource', () => {
  it('BUMPIST_DATA=preview면 Supabase URL이 있어도 미리보기 데이터를 쓴다', () => {
    expect(resolveDataSource({ BUMPIST_DATA: 'preview', NEXT_PUBLIC_SUPABASE_URL: URL })).toBe(
      'preview',
    )
  })

  it('Supabase URL이 있으면 Supabase를 쓴다', () => {
    expect(resolveDataSource({ NEXT_PUBLIC_SUPABASE_URL: URL })).toBe('supabase')
  })

  it('둘 다 없으면 개발 중에는 미리보기 데이터를 쓴다', () => {
    expect(resolveDataSource({})).toBe('preview')
  })

  it('운영에서는 미리보기 데이터로 시작하지 않는다', () => {
    expect(() => resolveDataSource({ VERCEL_ENV: 'production', BUMPIST_DATA: 'preview' })).toThrow()
    expect(() => resolveDataSource({ VERCEL_ENV: 'production' })).toThrow()
    expect(resolveDataSource({ VERCEL_ENV: 'production', NEXT_PUBLIC_SUPABASE_URL: URL })).toBe(
      'supabase',
    )
  })
})

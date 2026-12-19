import { describe, expect, it } from 'vitest'

import { routing } from '@/shared/config/i18n/routing'

import dataModel from '../../../../.bumpist/data-model.json'

import { previewPeople, previewWaitlistSignups } from '.'

const entity = dataModel.entities.find((e) => e.name === 'waitlist_signup')

describe('미리보기 waitlist_signup', () => {
  it('데이터 모델의 seed 수와 필드를 그대로 따른다', () => {
    expect(entity).toBeDefined()
    expect(previewWaitlistSignups).toHaveLength(entity?.seed ?? -1)
    const fields = entity?.fields.map((f) => f.name).sort()
    for (const row of previewWaitlistSignups) {
      expect(Object.keys(row).sort()).toEqual(fields)
    }
  })

  it('한 사람당 한 건이고 모두 미리보기 사람의 것이다', () => {
    const userIds = previewWaitlistSignups.map((row) => row.user_id)
    expect(new Set(userIds).size).toBe(userIds.length)
    const people = new Set(previewPeople.map((p) => p.id))
    expect(userIds.every((id) => people.has(id))).toBe(true)
  })

  it('언어는 지원 언어 중 하나이고 예시 도메인 이메일만 쓴다', () => {
    for (const row of previewWaitlistSignups) {
      expect(routing.locales).toContain(row.locale)
      expect(row.email.endsWith('@example.com')).toBe(true)
    }
  })

  it('관심 시각은 관심을 눌렀을 때만 있다', () => {
    for (const row of previewWaitlistSignups) {
      expect(row.batch_interest_at !== null).toBe(row.batch_interest)
    }
  })
})

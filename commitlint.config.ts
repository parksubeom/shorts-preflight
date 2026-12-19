// cz-git의 UserConfig는 commitlint 설정에 prompt(alias 등)를 더한 타입이다.
import type { UserConfig } from 'cz-git'

/**
 * Conventional Commits enforcement (commit-msg hook) + cz-git prompt config
 * (`pnpm run commit`). Allowed types are kept in sync between both.
 */
const config: UserConfig = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'perf',
        'test',
        'build',
        'ci',
        'chore',
        'revert',
      ],
    ],
  },
  prompt: {
    alias: { fd: 'docs: fix typos' },
    useEmoji: false,
    allowEmptyScopes: true,
  },
}

export default config

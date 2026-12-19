import path from 'node:path'

// bumpist-code templates/root/.lintstagedrc.json과 같은 단계다.
// 다른 도구가 관리하는 .claude(bumpist-code 허브 복사본)와 .bumpist(Bumpist 파이프라인 파일)는 넘기지 않는다.
// oxlint는 넘겨받은 파일이 모두 ignore 대상이면 "No files found to lint"로 실패해 커밋을 막는다.
const managed = /^\.(claude|bumpist)[\\/]/

const run =
  (...commands) =>
  (files) => {
    const own = files.filter((file) => !managed.test(path.relative(process.cwd(), file)))
    if (own.length === 0) return []
    const list = own.map((file) => `"${file}"`).join(' ')
    return commands.map((command) => `${command} ${list}`)
  }

export default {
  '*.{ts,mts,tsx,vue}': run('oxlint --fix', 'eslint --fix', 'prettier --write'),
  '*.{js,cjs,mjs}': run('eslint --fix', 'prettier --write'),
  '*.{json,md,css,html,yml,yaml}': run('prettier --write'),
}

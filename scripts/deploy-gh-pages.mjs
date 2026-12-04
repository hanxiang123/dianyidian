// 把 dist/ 以 gh-pages 分支形式推送到 GitHub Pages
// 用法：npm run deploy （先构建，再推送）
import { execSync } from 'node:child_process'
import { cpSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'

function run(cmd, opts = {}) {
  return execSync(cmd, { stdio: 'pipe', encoding: 'utf8', ...opts }).trim()
}

const repoRoot = resolve(process.cwd())
const remoteUrl = run('git config --get remote.origin.url', { cwd: repoRoot })
const tmp = resolve(repoRoot, '.gh-pages-deploy')

// 1. 清理临时目录，复制构建产物
rmSync(tmp, { recursive: true, force: true })
cpSync(resolve(repoRoot, 'dist'), tmp, { recursive: true })

// 2. 在临时目录里做成一个单提交的 gh-pages 分支并强推
const commitMsg = `deploy ${new Date().toISOString()}`
run('git init -b gh-pages', { cwd: tmp })
run('git add -A', { cwd: tmp })
run(`git commit -q -m "${commitMsg}"`, { cwd: tmp })
run(`git push --force --no-verify "${remoteUrl}" gh-pages`, { cwd: tmp })

// 3. 清理
rmSync(tmp, { recursive: true, force: true })
console.log('✓ dist 已推送到 gh-pages 分支')
console.log('站点地址: https://<用户名>.github.io/<仓库名>/（首次需在仓库设置里开启 Pages）')

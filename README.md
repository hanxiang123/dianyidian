# 点一点

给孩子的随机练习小助手，跑在网页上，可安装到平板桌面。

- 学科分类：语文 / 数学 / 英语，点击学科卡片后弹窗选题型
- 题型：汉字、拼音、英语单词、英语短句、数字、加减法（内置题库 1100+ 题，数学题实时生成）
- 难度分级：幼儿园（默认）/ 一年级 / 二年级 / 三年级
- 分层出题：错题本优先 → 自建题 → 内置题库 → 实时生成，最近 10 题不重复
- 加减法范围可选：10 / 20 / 30 / 50 / 100 以内；数字题为 2~5 位随机数
- 英语单词：大号英文 + 图片 + 中文选项，配语音朗读，适合不识字的孩子
- 连续答错自动降难度
- 错题本 + 复习模式
- 家长设置：手动添加题目、清空记录、重置数据
- 离线可用（Service Worker 缓存）

## 开发

```bash
npm install
npm run dev      # 启动开发服务器
```

## 常用命令一览

| 命令 | 作用 |
|------|------|
| `npm run dev` | 本地开发调试 |
| `npm run bank` | 从素材 JSON 重新生成题库 `src/data/generated.json` |
| `npm run build` | 构建到 `dist/` |
| `npm run preview` | 本地预览构建结果 |
| `npm run deploy` | 构建 + 推送到 GitHub Pages（gh-pages 分支） |
| `npm run pack` | 构建 + 生成单文件 HTML（离线版） |

## 题库

内置题库由 `scripts/build-bank.mjs` 从 `scripts/source/` 下的素材文件生成：

- `bank-source.json`：汉字 / 拼音 / 英语单词 / 数字基础素材
- `picture-words.json`：带图片的具象词（英语单词配图选项）
- `sentence-words.json`：英语短句素材

```bash
npm run bank     # 重新生成 src/data/generated.json
```

要扩展题目，编辑对应的素材 JSON 后重新运行即可。加减法和数字题由代码实时生成，无需素材。

## 扩展题目后的发布流程

**改了题库素材**（`scripts/source/*.json`），需要两步：

```bash
npm run bank     # ① 重新生成题库
npm run deploy   # ② 构建并推送到 gh-pages 分支
```

> `npm run deploy` 不会自动跑题库生成脚本，改素材后必须先 `npm run bank`，否则线上还是旧题库。

**只改代码 / 界面**，一步就够：

```bash
npm run deploy
```

推送后 GitHub Pages 会在一两分钟内自动更新。

**建议顺手提交源码**：`npm run deploy` 只推构建产物到 gh-pages 分支，`main` 分支上的源码（包括新生成的 `generated.json`）不会自动提交：

```bash
git add -A && git commit -m "扩充题库" && git push
```

**单文件离线版单独打包**：

```bash
npm run pack     # 构建 + 生成单文件 HTML
```

生成的单文件 HTML 需要手动拷贝到平板上替换旧文件，不会自动更新。

## 线上地址

- GitHub Pages：`https://hanxiang123.github.io/dianyidian/`
- 仓库：`https://github.com/hanxiang123/dianyidian`（部署走 gh-pages 分支，部署脚本见 `scripts/deploy-gh-pages.mjs`）

在华为平板上用浏览器打开网址，菜单中选择「添加至桌面」，就能像 App 一样使用。

## 目录结构

```
src/
  components/   界面组件（首页/答题/结算/家长设置）
  engine/       抽题引擎、数学题生成、本地存储
  data/         生成的内置题库（generated.json）
  types.ts      数据类型定义
public/
  manifest.webmanifest  PWA 配置
  sw.js                 Service Worker
  icons/                应用图标
scripts/
  source/               题库素材 JSON
  build-bank.mjs        题库生成脚本
  pack-single.mjs       单文件打包脚本
  deploy-gh-pages.mjs   GitHub Pages 部署脚本
  gen-icons.py          图标生成脚本
```

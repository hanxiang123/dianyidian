# 点一点

给孩子的随机练习小助手，跑在网页上，可安装到平板桌面。

## 功能

- 四类知识点：汉字、拼音、英语单词、数字、加减法（共 496 道内置题 + 数学题实时生成）
- 难度分级：幼儿园（默认）/ 一年级 / 二年级 / 三年级
- 分层出题：自建错题优先 → 内置题库托底 → 最近 10 题不重复
- 语音朗读题目，大按钮作答，适合不识字的孩子
- 连续答错自动降难度
- 错题本 + 复习模式
- 家长设置：手动添加题目、清空记录、重置数据
- 离线可用（Service Worker 缓存）

## 开发

```bash
npm install
npm run dev      # 启动开发服务器
```

## 题库

内置题库由 `scripts/build-bank.mjs` 从 `scripts/source/bank-source.json` 生成：

```bash
npm run bank     # 重新生成 src/data/generated.json
```

要扩展汉字/拼音/英语/数字题目，编辑 `bank-source.json` 后重新运行即可。加减法由代码实时生成，无需素材。

## 构建与部署

```bash
npm run build    # 输出到 dist/
npm run preview  # 本地预览构建结果
```

把 `dist/` 目录部署到任意静态托管（如腾讯云 CloudBase、EdgeOne Pages、GitHub Pages）即可。在华为平板上用浏览器打开网址，菜单中选择「添加至桌面」，就能像 App 一样使用。

## 目录结构

```
src/
  components/   界面组件（首页/答题/结算/家长设置）
  engine/       抽题引擎、数学题生成、本地存储
  data/         生成的内置题库
  types.ts      数据类型定义
public/
  manifest.webmanifest  PWA 配置
  sw.js                 Service Worker
  icons/                应用图标
scripts/
  build-bank.mjs        题库生成脚本
  gen-icons.py          图标生成脚本
```

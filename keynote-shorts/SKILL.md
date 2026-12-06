---
name: keynote-shorts
description: >-
  Generate, preview, and render new 9:16 60fps Apple-Keynote-style editorial
  AI-tool & tech-news short videos using the workspace `keynote-shorts`
  Remotion template. Use when the user provides an AI news item, article,
  product launch, tool review, or script and wants to turn it into a new
  short-video episode JSON, register its Remotion composition, preview frames,
  or render an MP4.
---

# Keynote Shorts 出片流水线（AI 工具与科技资讯竖屏模板）

本 Skill 用于把一篇 AI 资讯、工具评测或口播大纲，快速转化为可预览、可渲染的 9:16（1080×1920，60fps）极简浅色杂志风 Remotion 短视频。

## 适用前提与关联 Skill
- 模板位于 [template/](template/)（复制到你的 Remotion 项目 `src/templates/keynote-shorts/` 使用），数据协议见 [types.ts](template/types.ts)。
- 演示范例见 [ep01-ai-workflow.json](template/episodes/ep01-ai-workflow.json)。
- 本项目已安装 Remotion，**禁止**运行 `npx create-video`。
- **已安装辅助 Skill 联动（修改模板或新增动效时必须参考）**：
  - 口播节奏与反幻灯片镜头规范：`.agents/skills/video-talkcraft/SKILL.md`
  - 进度驱动微动效词典：`.agents/skills/remotion-effects-library/SKILL.md`（完整清单见同目录 `llms-components.txt`）

---

## 模板硬性设计规范（改版或新建组件必须遵守）

### 1. 抖音 1:1 实测安全区与统一基线
- 画幅固定 `1080×1920 @ 60fps`（[theme.ts](template/theme.ts)）：
  - `SAFE_AREA.top = 136`（适配长屏黑边与短屏保底）；
  - `SAFE_AREA.bottom = 360`（避开底部 `@作者`、两行文案与 AI 声明）；
  - `SAFE_AREA.rightInteractionWidth = 152`（避开右侧头像 `+`、点赞/评论/收藏/分享列，`rightInteractionTop = 740`）。
- **全场景统一顶对齐**：所有场景容器必须使用 `justifyContent: "flex-start"`、`paddingTop: 44`、`paddingRight: 88`（叠加外边距 `64px` = `152px`），禁止各场景在居中与顶对齐之间来回跳动。
- **可读性与防裁切**：
  - 卡片说明小字 `>= 31–36px`，副标题 `>= 34–40px`；
  - `KaraokeSubtitle` 必须将连续英文/数字 token 作为不可拆分的整体渲染，禁止 `Agent` 等英文词跨行断字；
  - `ShowcaseScene` 的 `mockup` 变体缩放上限锁定 `1.03x` 且偏移归零，防止多栏卡片左右出框。

### 2. 网页级前端组件标准
- **严格配色纪律**：每集仅允许「`1` 个主强调色（`accent`）+ 中性灰阶 + 最多 `1` 个警示红」，禁止在 `ChangelogScene` 等清单卡中使用五颜六色徽章。
- **禁止叠层穿帮**：像 `WorkflowScene` 这类带连接线的 Stepper 组件，连线放 `zIndex: 0` 且止于首末节点圆心之间；节点圆圈保持 **100% 不透明** 并用与背景同色的 `6px outline` 隔离连线，禁止对含实心背景和连线的父容器直接压低 `opacity`。

### 3. 口播动效与反幻灯片镜头铁律
- **按解说节奏逐条出现**：清单、步骤、对比与总结场景必须调用 [motion.ts](template/motion.ts) 的 `getCueSyncedItemTiming`，依据 `scene.subtitles` 的 `startSec`/`endSec` 逐条弹入；当前讲解项高亮，讲完的旧卡柔和退暗至 `0.72`（仅作用于卡片，不作用于 Stepper 节点圆圈）。
- **极缓推拉呼吸感**：`getSceneEnvelope` 默认叠加 `1.0 → 1.022` 连续极缓推近（`cameraDrift`），消除画面长时间静止。
- **换章先退后进（禁叠影）**：转场前 `42%` 由旧幕上移淡出，留约 2 帧呼吸空隙，后 `48%` 再推入新幕。
- **棚拍扫光**：深色数据条（`HookScene`）与 CTA 横幅（`SummaryScene`）使用 `getSpecularSweepPercent` 实现按帧驱动的 `112°` 斜向扫光。
- **全确定性渲染**：所有动画与 Three.js 旋转/材质均由 `useCurrentFrame()` 驱动，禁止 CSS `transition`、`@keyframes` 或 `requestAnimationFrame`。

---

## 制作新一期视频的标准步骤

### 1. 拆解内容为高节奏镜头脚本（按需 25–60 秒）
从 **10 种镜头积木**中挑选最契合的组合（保持“紧—松—紧”节奏起伏）：
- `hook`（2.5–3.5s）：强反差痛点或惊人结论开场，主标题 ≤ 16 字，用 `**词**` 标出 1–2 个核心高亮词。
- `compare`（4.5–6.0s）：旧方式 vs 新工具对比，每侧 2–3 条短句，每条 ≤ 18 字。
- `changelog`（4.5–6.0s）：版本更新日志或核心特性清单，3–4 条卡片配语义标签（`NEW` / `FAST` / `FREE` / `PRO` / `FIX`）。
- `showcase`（5.0–7.0s）：产品界面/录屏/截图聚焦放大。支持 `image`（优先使用真实截图）、`video` 或 `mockup` 模式，自带聚光灯压暗遮罩与曲线箭头标注。
- `metric-chart`（4.5–5.5s）：有量化数据时使用，2–4 根对比柱 + `deltaBadge`。
- `workflow`（5.0–6.5s）：3–4 步工作流，带 SVG 垂直路径描边连线与不透明节点。
- `big-stat`（3.0–4.0s）：动能巨幅数字爆发卡（支持 `darkMode: true`），制造视觉呼吸。
- `quote`（3.0–4.0s）：深石墨黑高对比反转金句卡。
- `stage-3d`（4.5–6.5s）：Three.js 3D 舞台（支持内置 `preset: "orb" | "device" | "prism"`，或通过 `modelSrc: "models/<name>.glb"` 加载 `public/models/` 下的免费 CC0 `.glb`/`.gltf` 模型，内置本地 `public/draco/` 解码器）。
- `summary`（4.5–5.5s）：结尾 3 要点总结 + 深色扫光 CTA 横幅。

### 2. 配置字幕、BGM、SFX 与品牌默认项
- 每个镜头在 `subtitles` 中填写 1–3 句短口播文案（每句建议 10–18 字），用 `**关键词**` 标记高亮词。
- 顶层支持 `subtitleStyle`（`"karaoke"` / `"glass"` / `"pop"`）、`sfx: { enabled: true, volume: 0.45 }` 以及 `bgm: { src: "keynote-shorts/bgm/<track>.mp3", volume: 0.1 }`（自带循环与首尾淡入淡出）。

### 3. 创建 Episode JSON 并注册 Composition
1. 在 `src/templates/keynote-shorts/episodes/` 下新建 `epXX-<slug>.json`。
2. 在 `src/templates/keynote-shorts/episodes/index.ts` 中导入并加入 `KEYNOTE_SHORT_EPISODES` 列表（`src/Root.tsx` 会自动注册 `KeynoteShorts-<id>`）。

### 4. 生成豆包 2.0 配音并自动对轨
已配置 `VOLC_TTS_APP_ID` 与 `VOLC_TTS_ACCESS_TOKEN` 时，运行脚本按每句 `subtitles` 合成配音并用 `ffprobe` 自动回写精确 `startSec`/`endSec` 与镜头时长：
```powershell
node scripts/generate-keynote-voice.mjs src/templates/keynote-shorts/episodes/epXX-<slug>.json
```

### 5. 校验、抖音仿真抽帧与渲染
1. 类型与 ESLint 检查：
   ```powershell
   npx eslint src/templates/keynote-shorts src/Root.tsx
   npx tsc --noEmit
   ```
2. **必做：带 1:1 抖音推荐流仿真遮罩批量抽帧自检**（遵循官方 `remotion-render` 单次批量抽帧，省去重复打包）：
   ```powershell
   '{"showSafeArea":true}' | Set-Content -Encoding utf8 out\sim-props.json
   npx remotion render KeynoteShorts-<id> out\<slug>-sim-frames --frames=60,1500,2720,3500 --image-format=png --props=out\sim-props.json --gl=swiftshader
   ```
3. 确认画面无溢出、无遮挡后渲染正式 MP4（自动隐藏仿真遮罩）：
   - 常规剧集（防 Windows 内存溢出建议 `--concurrency=1` 或 `2`）：
     ```powershell
     npx remotion render KeynoteShorts-<id> out\<slug>.mp4 --concurrency=1
     ```
   - 含 `stage-3d` 3D 镜头剧集（Windows 无头 WebGL 必须使用 SwiftShader，避免 ANGLE 上下文崩溃）：
     ```powershell
     npx remotion render KeynoteShorts-<id> out\<slug>.mp4 --gl=swiftshader --concurrency=2
     ```
   - 如需拉齐平台响度（`-14` ~ `-16 LUFS`），可在渲染后对 `out\<slug>.mp4` 做 `ffmpeg loudnorm` 处理并人工试听齿音/底噪。

# Keynote Shorts · AI 工具与科技资讯竖屏模板 Skill（V1.0）

用于在 Remotion 制作 9:16（`1080×1920 @ 60fps`）极简杂志风 AI 工具测评、开源项目拆解与科技资讯竖屏短视频。本仓库提供可直接交给 Agent 使用的制作 Skill、React/Remotion 模板组件与配音对轨脚本，不包含个人视频成片、个人配音文件、商业字体文件或账号密钥配置。

## 核心特性

- **10 种结构化镜头积木**：`hook`、`compare`、`changelog`、`showcase`、`metric-chart`、`workflow`、`big-stat`、`quote`、`stage-3d`（Three.js 内置 3D 与 `.glb`/`.gltf` 模型加载）、`summary`。
- **抖音推荐流 1:1 仿真安全区**：内置 [SafeAreaOverlay.tsx](keynote-shorts/template/components/SafeAreaOverlay.tsx)，按实测比例还原右侧互动列（`152px`）与底部文案/AI 声明区（`360px`），抽帧传 `--props='{"showSafeArea":true}'` 即可自检，正式导出自动隐藏。
- **网页级组件纪律与防穿帮**：
  - 全场景统一顶对齐（`SAFE_AREA.top = 136px`，`paddingTop: 44px`，`paddingRight: 88px`）；
  - 配色严格收拢为「1 主强调色 + 灰阶 + 最多 1 警示红」；
  - `WorkflowScene` Stepper 节点 100% 不透明 + 同色 `outline` 隔离连线；
  - `KaraokeSubtitle` 英文/数字词整体不跨行断字。
- **反幻灯片口播动效**：
  - 清单/步骤/对比/总结卡走 `getCueSyncedItemTiming`，按 `subtitles` 逐句弹入 + 当前项高亮 + 旧卡柔和退暗（`0.72`）；
  - 每幕叠加 `1.0 → 1.022` 连续极缓推近呼吸感（`cameraDrift`），换章严格先退后进（无标题叠影）；
  - 根节点隔离 `useCurrentFrame()`（`<StageCanvasLayer>`），避免整棵合成树每帧重渲染。

## 目录结构

- [keynote-shorts/SKILL.md](keynote-shorts/SKILL.md)：Agent 出片流水线与模板硬规范。
- [keynote-shorts/template/](keynote-shorts/template/)：完整 Remotion 模板源码（含演示剧集 `ep01-ai-workflow.json`）。
- [keynote-shorts/scripts/](keynote-shorts/scripts/)：豆包 2.0 逐句配音对轨脚本（`generate-keynote-voice.mjs`）与音效生成脚本（`generate-keynote-sfx.mjs`）。
- [keynote-shorts/assets/](keynote-shorts/assets/)：4 个轻量化本地转场音效（`.wav`）与 1 个 CC0 示例 3D 模型（`react-logo.gltf`，来源 `pmndrs/market-assets`）。

## 使用方式

1. 将整个 [keynote-shorts](keynote-shorts/) 目录放入你的 Agent Skills 目录（如 `.agents/skills/keynote-shorts/`）。
2. 将 `keynote-shorts/template/` 拷入你的 Remotion 项目的 `src/templates/keynote-shorts/`，将 `assets/sfx/` 放入 `public/keynote-shorts/sfx/`。
3. 如需使用本地 `.glb`/`.gltf` 3D 模型，安装 `three`、`@react-three/fiber`、`@remotion/three`，并将 `node_modules/three/examples/jsm/libs/draco/gltf/*` 拷至 `public/draco/`。
4. 让 Agent 先读 [SKILL.md](keynote-shorts/SKILL.md)，再提供选题、资料与口播大纲即可生成新剧集 JSON、抽帧自检并渲染 MP4。

## 署名与许可

维护者：[@datongcfl](https://github.com/datongcfl)。

本仓库原创 Skill、模板代码与脚本采用 [MIT 许可证](LICENSE)。示例 3D 模型 `react-logo.gltf` 来自 `pmndrs/market-assets`（CC0）。MIT 许可证不替代第三方字体（如 MiSans）、配音服务或 Remotion 框架本身的授权条款（Remotion 个人与 ≤3 人团队免费，4 人以上企业或批量自动化产品需遵守 Remotion License）。

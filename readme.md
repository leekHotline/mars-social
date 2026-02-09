# Mars Social（Expo MVP）

基于 `docs/prd.md` 的 v1.0/P0 范围实现的前端 MVP，聚焦黑客松演示链路：
- 边划边答（三观卡牌）
- 匹配度计算与 Soul Match 标识
- 基础文本聊天
- 女性治理（扔炸弹 + 血条禁言）

## 技术栈
- Expo Router + React Native
- TypeScript（strict）
- Zustand（状态管理）
- Vitest（单元测试）
- pnpm（依赖管理）

## 快速开始
1. 安装依赖：`pnpm install`
2. 启动项目：`pnpm start`
3. 类型检查：`pnpm typecheck`
4. 运行测试：`pnpm test`

## 目录结构
- `app/(tabs)`：发现 / 匹配 / 聊天 / 治理 页面
- `src/types`：核心业务类型
- `src/domain`：匹配、答题模式、治理规则等纯逻辑
- `src/store`：全局状态与业务 action
- `src/data`：本地 mock 数据（后续可替换 API）
- `docs/prd.md`：产品需求文档
- `docs/plans/2026-02-08-mars-social-mvp-design.md`：本次实现设计

## 后续对接约定
- 前后端共享文档：`D:\develop\shared\community-docs`
- 契约对接目录：`packages/contracts`

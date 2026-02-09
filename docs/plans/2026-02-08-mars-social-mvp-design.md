# 2026-02-08 Mars Social MVP 设计（v1.0 / P0）

## 背景与目标
基于 `docs/prd.md` 的 v1.0 里程碑，本次交付目标是完成可运行、可演示的 Expo 前端 MVP 骨架：支持“边划边答”、匹配度计算展示、基础聊天、女性治理（扔炸弹/血条禁言）四个 P0 核心链路。当前阶段不接入后端，采用本地 mock 数据与 TypeScript 领域模型，确保流程可演示、逻辑可测试、后续易替换成真实 API。

## 架构决策
- 客户端框架：Expo Router + React Native（tabs 模板）
- 包管理：pnpm
- 语言：TypeScript（严格模式）
- 状态管理：轻量 `zustand`
- 测试：Vitest（仅覆盖领域逻辑与流程函数）

## 模块拆分
- `src/types/domain.ts`：用户、卡牌、回答、匹配、聊天、治理等核心类型
- `src/data/mock.ts`：候选用户、卡牌题库、预置答案
- `src/domain/*`：
  - `answer-mode.ts`：答题模式规则（默认15、自定义0-99）
  - `matching.ts`：匹配度与 Soul Match 判定
  - `governance.ts`：扔炸弹、血条、禁言判定
- `src/store/useMarsStore.ts`：跨页面共享状态与业务 action
- `app/(tabs)/*`：发现、匹配、聊天、治理四个演示页面

## 关键流程
1. 用户在发现页左右滑，按答题模式触发卡牌必答。
2. 回答卡牌后更新用户画像，实时重算匹配度。
3. 匹配页展示匹配分与 Soul Match 标识。
4. 聊天页完成基础文字聊天。
5. 治理页对男性用户扔炸弹，血条归零后禁言。

## 非目标（本次不做）
实名认证、真实算法服务、AI分析报告、付费点、仲裁团、后端持久化与消息队列。

## 验证标准
- `pnpm test` 通过（Vitest）
- `pnpm typecheck` 通过
- `pnpm start` 可进入 4 个核心页面并完成完整演示链路

---
type: "agent_requested"
description: "Example description"
---
# Project Rules: Next.js & React

- **组件结构:** 采用原子设计思想，组件分为`atoms`, `molecules`, `organisms`, `templates`。
- **状态管理:** 简单场景使用`useState`/`useContext`。跨页面的复杂状态使用`Zustand`。
- **数据获取:** 使用`TanStack Query (React Query)`来管理服务端数据缓存、重新获取和状态。
- **API路由:** Next.js的API路由仅用于简单的后端代理或认证，核心业务逻辑在FastAPI中。
- **样式:** 使用`Tailwind CSS`进行快速开发，自定义组件样式封装在CSS Modules中。
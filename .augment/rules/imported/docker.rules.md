---
type: "agent_requested"
description: "Example description"
---
# Project Rules: Docker

- **多阶段构建:** 后端和前端的Dockerfile都必须使用多阶段构建，以减小最终镜像体积。
- **基础镜像:** 选择官方的`slim`版本镜像作为基础 (e.g., `python:3.10-slim`)。
- **非Root用户:** 容器内应用必须以非Root用户运行，以增强安全性。
- **编排:** 使用`docker-compose.yml`来定义和管理开发环境下的多服务应用。
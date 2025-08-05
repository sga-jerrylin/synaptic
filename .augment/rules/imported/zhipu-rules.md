---
type: "agent_requested"
description: "Example description"
---
# 智谱API（BigModel）功能与接口规则

## 1. 主要API能力一览

- 对话补全（同步/异步）
- 生成视频（异步）
- 查询异步结果
- 图像生成
- 文本转语音 / 语音转文本
- 文本嵌入 / 文本重排序
- 网络搜索
- 内容安全检测
- 智能体对话
- 文件管理（上传/下载/删除/列表）
- 批处理任务管理
- 个人知识库管理（增删改查、上传文档、用量统计等）
- 实时API（音视频通话与多模态交互）

---

## 2. 典型API调用示例

### 对话补全（同步）

```bash
curl --request POST \
  --url https://open.bigmodel.cn/api/paas/v4/chat/completions \
  --header 'Authorization: Bearer <token>' \
  --header 'Content-Type: application/json' \
  --data '{
    "model": "glm-4.5",
    "messages": [
      { "role": "user", "content": "What opportunities and challenges will the Chinese large model industry face in 2025?" }
    ]
  }'
```

### 对话补全（异步）

```bash
curl --request POST \
  --url https://open.bigmodel.cn/api/paas/v4/async/chat/completions \
  --header 'Authorization: Bearer <token>' \
  --header 'Content-Type: application/json' \
  --data '{
    "model": "glm-4.5",
    "messages": [
      { "role": "user", "content": "What opportunities and challenges will the Chinese large model industry face in 2025?" }
    ]
  }'
```

### 查询异步结果

```bash
curl --request GET \
  --url https://open.bigmodel.cn/api/paas/v4/async-result/{id} \
  --header 'Authorization: Bearer <token>'
```

### 图像生成

```bash
curl --request POST \
  --url https://open.bigmodel.cn/api/paas/v4/images/generations \
  --header 'Authorization: Bearer <token>' \
  --header 'Content-Type: application/json' \
  --data '{
    "model": "cogview-4-250304",
    "prompt": "一只可爱的小猫咪"
  }'
```

### 文本转语音

```bash
curl --request POST \
  --url https://open.bigmodel.cn/api/paas/v4/audio/speech \
  --header 'Authorization: Bearer <token>' \
  --header 'Content-Type: application/json' \
  --data '{
    "model": "cogtts",
    "input": "你好，欢迎使用智谱AI。",
    "voice": "tongtong"
  }'
```

### 语音转文本

```bash
curl --request POST \
  --url https://open.bigmodel.cn/api/paas/v4/audio/transcriptions \
  --header 'Authorization: Bearer <token>' \
  --header 'Content-Type: multipart/form-data' \
  --form model=glm-asr \
  --form file=@example-file
```

### 文本嵌入

```bash
curl --request POST \
  --url https://open.bigmodel.cn/api/paas/v4/embeddings \
  --header 'Authorization: Bearer <token>' \
  --header 'Content-Type: application/json' \
  --data '{
    "model": "embedding-3",
    "input": "文本内容"
  }'
```

### 网络搜索

```bash
curl --request POST \
  --url https://open.bigmodel.cn/api/paas/v4/web_search \
  --header 'Authorization: Bearer <token>' \
  --header 'Content-Type: application/json' \
  --data '{
    "search_query": "中国大模型产业2025",
    "search_engine": "search_std",
    "search_intent": false
  }'
```

### 内容安全检测

```bash
curl --request POST \
  --url https://open.bigmodel.cn/api/paas/v4/moderations \
  --header 'Authorization: Bearer <token>' \
  --header 'Content-Type: application/json' \
  --data '{
    "model": "moderation",
    "input": "审核内容安全样例字符串。"
  }'
```

### 智能体对话

```bash
curl --request POST \
  --url https://open.bigmodel.cn/api/v1/agents \
  --header 'Authorization: Bearer <token>' \
  --header 'Content-Type: application/json' \
  --data '{
    "agent_id": "doc_translation_agent",
    "messages": [
      {
        "role": "user",
        "content": [
          {
            "type": "file_id",
            "file_id": "agent_1750681215_9b92722d788f4b32bab28cc333293584"
          }
        ]
      }
    ]
  }'
```

---

## 3. 个人知识库API（增删改查/上传/用量）

- 创建知识库
- 编辑知识库
- 删除知识库
- 上传文档到知识库
- 获取知识库文档列表
- 查询知识库用量

---

## 4. 主要参数与通用规则

- 所有API均需 `Authorization: Bearer <your api key>` 头部鉴权
- 支持同步/异步/流式（部分接口）
- 支持多模态（文本、图片、音频、视频）
- 支持多模型选择（如glm-4.5、cogview-4-250304、embedding-3等）
- 支持自定义参数（如temperature、top_p、max_tokens等）
- 支持批处理、文件管理、实时音视频等高级能力

---

## 5. Deprecated/已废弃接口说明

- 助理API、智能体API（旧）、部分文件上传/解析/推理接口等已废弃，建议使用新版API。

---

## 6. 参考

- [智谱AI开放平台文档](https://open.bigmodel.cn/docs)
- [API Key申请与管理](https://open.bigmodel.cn/console/apikey)
- [常见问题与支持](https://open.bigmodel.cn/faq)

---
## 7. 模型能力与参数说明

### 文本模型

| 模型           | 定位           | 特点                        | 上下文 | 最大输出 |
|----------------|----------------|-----------------------------|--------|----------|
| GLM-4.5        | 高智能旗舰      | 性能最优、强推理、代码生成   | 128K   | 96K      |
| GLM-4.5-X      | 极速版         | 推理速度快，适合时效场景     | 128K   | 96K      |
| GLM-4.5-Air    | 高性价比        | 性能优、推理/编码/智能体强   | 128K   | 96K      |
| GLM-4.5-AirX   | 极速高性价比    | 速度快、适合高时效场景       | 128K   | 96K      |
| GLM-4-Plus     | 性能优秀        | 语言理解、推理、长文本强     | 128K   | 4K       |
| GLM-4-Air-250414| 高性价比       | 复杂任务快、工具/联网/代码强 | 128K   | 16K      |
| GLM-4-Long     | 超长输入        | 支持1M上下文，复杂记忆任务   | 1M     | 4K       |
| GLM-4-AirX     | 极速推理        | 超快推理速度，强推理效果     | 8K     | 4K       |
| GLM-4-FlashX-250414 | 高速低价    | Flash增强，推理快并发高      | 128K   | 16K      |
| GLM-Z1-Air     | 高性价比        | 深度思考、数理推理增强       | 128K   | 32K      |
| GLM-Z1-AirX    | 极速推理        | 国内最快推理速度，8倍速      | 32K    | 30K      |
| GLM-Z1-FlashX  | 高速低价        | 超快推理、极致性价比         | 128K   | 32K      |
| GLM-4.5-Flash  | 免费模型        | 最新基座模型普惠版           | 128K   | 96K      |
| GLM-4-Flash-250414 | 免费模型    | 超长上下文、多语言、工具调用 | 128K   | 16K      |
| GLM-Z1-Flash   | 免费模型        | 复杂推理、轻量应用           | 128K   | 32K      |

### 视觉模型

| 模型                         | 定位         | 特点                       | 上下文 | 最大输出/备注      |
|------------------------------|--------------|----------------------------|--------|--------------------|
| GLM-4.1V-Thinking-FlashX     | 视觉理解     | 推理、复杂场景、多步分析    | 64K    | /                  |
| GLM-4V-Plus-0111             | 视觉推理     | 图像理解、图文对话、场景识别| 16K    | 动态计算           |
| GLM-4.1V-Thinking-Flash      | 免费模型     | 视觉推理、复杂场景、多步分析| 64K    | /                  |
| GLM-4V-Flash                 | 免费模型     | 图像理解、视觉推理、多语言  | 16K    | 动态计算           |

### 图像生成模型

| 模型             | 定位         | 特点                     | 多分辨率 |
|------------------|--------------|--------------------------|----------|
| CogView-4        | 图像生成     | 高质量、风格多样、细节丰富| 支持     |
| CogView-3-Flash  | 免费模型     | 创意丰富、推理快          | 支持     |

### 视频生成模型

| 模型           | 定位         | 特点/支持                | 多模态支持 | 多分辨率 |
|----------------|--------------|--------------------------|------------|----------|
| CogVideoX-3    | 高智能旗舰   | 主观清晰、指令/物理真实  | 图像、文本、首尾帧 | 支持   |
| CogVideoX-2    | 高性价比     | 大幅运动、多艺术风格      | 图像、文本 | 支持     |
| Vidu Q1        | 质量较优     | 影视级画质、转场流畅      | 图像、文本、首尾帧 | 不支持 |
| Vidu 2         | 高速低价     | 速度优、语义首尾衔接      | 图像、参考、首尾帧 | 不支持 |
| CogVideoX-Flash| 免费模型     | AI音效、4K、10秒、60fps   | 图像、文本 | 支持     |

### 音视频模型

| 模型         | 定位         | 特点/支持                | 多模态支持    |
|--------------|--------------|--------------------------|---------------|
| GLM-4-Voice  | 语音模型     | 实时语音对话、情感调节    | 文本、音频    |
| GLM-Realtime | 实时音视频   | 实时通话、跨模态推理      | 视频、音频、文本 |
| GLM-ASR      | 语音识别     | 上下文理解、抗噪、多语言  | 音频          |

### 向量模型

| 模型         | 定位         | 上下文 |
|--------------|--------------|--------|
| Embedding-3  | V3           | 8K     |
| Embedding-2  | V2           | 8K     |

### 其他模型

| 模型         | 定位         | 特点/备注         | 上下文 | 最大输出 |
|--------------|--------------|------------------|--------|----------|
| CharGLM-4    | 拟人模型     | 情感陪伴/虚拟角色 | 8K     | 4K       |
| Emohaa       | 心理模型     | 专业咨询能力      | 8K     | 4K       |
| CodeGeeX-4   | 代码模型     | 代码自动补全      | 128K   | 32K      |
| Rerank       | 重排序模型   | 文本相关性score   | 4K     | -        |

---

## 8. API通用说明

- 所有API均需 `Authorization: Bearer <your api key>` 头部鉴权
- 支持同步/异步/流式（部分接口）
- 支持多模态（文本、图片、音频、视频）
- 支持多模型选择
- 支持自定义参数（如temperature、top_p、max_tokens等）
- 支持批处理、文件管理、实时音视频等高级能力

---

## 9. 已废弃接口说明

- 助理API、智能体API（旧）、部分文件上传/解析/推理接口等已废弃，建议使用新版API。

---

## 10. 参考

- [智谱AI开放平台文档](https://open.bigmodel.cn/docs)
- [API Key申请与管理](https://open.bigmodel.cn/console/apikey)
- [常见问题与支持](https://open.bigmodel.cn/faq)

---

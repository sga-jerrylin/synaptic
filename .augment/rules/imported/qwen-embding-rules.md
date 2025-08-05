---
type: "agent_requested"
description: "Example description"
---
# 阿里云百炼（千问）向量模型API调用方法梳理

## 一、通用文本向量模型（text-embedding）

### 1. 模型概览

| 模型名称             | 向量维度                                      | 最大行数/单次请求 | 单行最大Token数 | 单价（每千Token） | Batch调用单价 | 支持语种 | 免费额度         | 有效期                |
|----------------------|-----------------------------------------------|-------------------|-----------------|-------------------|--------------|----------|------------------|-----------------------|
| text-embedding-v4    | 2048、1536、1024（默认）、768、512、256、128、64 | 10                | 8192            | 0.0005元          | 0.00025元    | 100+主流语种及多种编程语言 | 各100万Token   | 百炼开通后180天内      |
| text-embedding-v3    | 1024（默认）、768、512、256、128、64           | 10                | 8192            | 0.0006元          | 0.0003元     | 50+主流语种      | 各50万Token      | 百炼开通后180天内      |
| text-embedding-v2    | 1536                                          | 25                | 2048            | 0.0007元          | 0.00035元    | 10种主流语种     | 各50万Token      | 百炼开通后180天内      |
| text-embedding-v1    | 1024                                          | 25                | 2048            | 0.0008元          | 0.0004元     | 6种主流语种      | 各50万Token      | 百炼开通后180天内      |

### 2. 支持的调用方式

#### 2.1 OpenAI 兼容模式
- base_url: `https://dashscope.aliyuncs.com/compatible-mode/v1`
- endpoint: `POST https://dashscope.aliyuncs.com/compatible-mode/v1/embeddings`

**Python 示例：**
```python
import os
from openai import OpenAI

client = OpenAI(
    api_key=os.getenv("DASHSCOPE_API_KEY"),
    base_url="https://dashscope.aliyuncs.com/compatible-mode/v1"
)
completion = client.embeddings.create(
    model="text-embedding-v4",
    input='衣服的质量杠杠的，很漂亮，不枉我等了这么久啊，喜欢，以后还来这里买',
    dimensions=1024,  # 仅v3/v4支持
    encoding_format="float"
)
print(completion.model_dump_json())
```

**批量输入：**
```python
completion = client.embeddings.create(
    model="text-embedding-v4",
    input=['风急天高猿啸哀', '渚清沙白鸟飞回', '无边落木萧萧下', '不尽长江滚滚来'],
    dimensions=1024,
    encoding_format="float"
)
```

**文件输入：**
```python
with open('texts_to_embedding.txt', 'r', encoding='utf-8') as f:
    completion = client.embeddings.create(
        model="text-embedding-v4",
        input=f,
        dimensions=1024,
        encoding_format="float"
    )
print(completion.model_dump_json())
```

#### 2.2 DashScope SDK 调用
- base_url: `https://dashscope.aliyuncs.com/api/v1`
- endpoint: `POST https://dashscope.aliyuncs.com/api/v1/services/embeddings/text-embedding/text-embedding`

**Python 示例：**
```python
import dashscope
from http import HTTPStatus

resp = dashscope.TextEmbedding.call(
    model="text-embedding-v4",
    input='衣服的质量杠杠的，很漂亮，不枉我等了这么久啊，喜欢，以后还来这里买',
    dimension=1024,  # 仅v3/v4支持
    output_type="dense&sparse"
)
print(resp) if resp.status_code == HTTPStatus.OK else print(resp)
```

**批量处理（分批）：**
```python
DASHSCOPE_MAX_BATCH_SIZE = 25
inputs = ['风急天高猿啸哀', '渚清沙白鸟飞回', ...]
result = None
batch_counter = 0
for i in range(0, len(inputs), DASHSCOPE_MAX_BATCH_SIZE):
    batch = inputs[i:i + DASHSCOPE_MAX_BATCH_SIZE]
    resp = dashscope.TextEmbedding.call(
        model="text-embedding-v4",
        input=batch,
        dimension=1024
    )
    # 合并结果略
```

### 3. 参数说明
- `model` (string, 必选)：模型名称（如 text-embedding-v4）
- `input` (string/array/file, 必选)：输入文本/文本列表/文件
- `dimension` (integer, 可选)：输出向量维度，仅v3/v4支持
- `encoding_format` (string, 可选)：返回格式，当前仅支持 float
- `output_type` (string, 可选)：dense、sparse、dense&sparse，仅v3/v4支持
- `text_type` (string, 可选)：query/document，检索任务建议区分

### 4. 输入限制
- 单字符串最长 2048 Token（v3/v4为8192 Token）
- 字符串列表：最多25条，每条最长2048 Token（v3/v4为10条，每条8192 Token）
- 文件：最多25行，每行最长2048 Token（v3/v4为10行，每行8192 Token）

### 5. 响应格式
**OpenAI兼容模式：**
```json
{
  "data": [
    {
      "embedding": [ ... ],
      "index": 0,
      "object": "embedding"
    }
  ],
  "model": "text-embedding-v3",
  "object": "list",
  "usage": {
    "prompt_tokens": 184,
    "total_tokens": 184
  },
  "id": "73591b79-d194-9bca-8bb5-xxxxxxxxxxxx"
}
```
**DashScope SDK模式：**
```json
{
  "status_code": 200,
  "request_id": "...",
  "output": {
    "embeddings": [
      {
        "sparse_embedding": [ ... ],
        "embedding": [ ... ],
        "text_index": 0
      }
    ]
  },
  "usage": {
    "total_tokens": 27
  }
}
```

## 二、通用文本向量批处理接口（异步）

### 1. HTTP异步调用
- endpoint: `POST https://dashscope.aliyuncs.com/api/v1/services/embeddings/text-embedding/text-embedding`
- 需设置Header：`X-DashScope-Async: enable`

**创建任务：**
```bash
curl -X POST 'https://dashscope.aliyuncs.com/api/v1/services/embeddings/text-embedding/text-embedding' \
    -H "Authorization: Bearer $DASHSCOPE_API_KEY" \
    -H 'Content-Type: application/json' \
    -H 'X-DashScope-Async: enable' \
    -d '{
        "model": "text-embedding-async-v2",
        "input": {
            "url": "https://modelscope.oss-cn-beijing.aliyuncs.com/resource/text_embedding_file.txt"
        },
        "parameters": {
            "text_type": "query"
        }
    }'
```

**查询任务结果：**
```bash
curl -X GET \
--header "Authorization: Bearer $DASHSCOPE_API_KEY" \
https://dashscope.aliyuncs.com/api/v1/tasks/<task_id>
```

**响应示例：**
```json
{
    "output": {
        "task_status": "SUCCEEDED",
        "task_id": "<Your Task ID>",
        "url": "<包含输出结果的url>"
    },
    "usage": {
        "total_tokens": 258
    }
}
```
- 输出文件为 `.gz` 压缩包，解压后为 jsonl，每行一个json结构，包含输入行的向量化输出。

### 2. SDK批处理调用
**Python 示例：**
```python
from dashscope import BatchTextEmbedding

result = BatchTextEmbedding.call(
    BatchTextEmbedding.Models.text_embedding_async_v1,
    url="https://help-static-aliyun-doc.aliyuncs.com/file-manage-files/zh-CN/20241016/nigwvr/text_embedding_file.txt",
    text_type="document"
)
print(result)
```

## 三、多模态向量模型（Multimodal-Embedding）

### 1. 模型概览
| 模型名称                | 数据类型 | 向量维度 | 单价     | 免费额度 | 限流         |
|-------------------------|----------|----------|----------|----------|--------------|
| multimodal-embedding-v1 | float(32)| 1024     | 免费试用 | 无加权条目数限制 | 每分钟120次 |

### 2. 输入类型与限制
- 文本：中/英文，最长512 Token
- 图片：JPG/PNG/BMP，Base64或URL，最大3MB
- 视频：MP4/MPEG/MPG/WEBM/AVI/FLV/MKV/MOV，最大10MB
- 每次调用仅限一种组合形式，内容需符合上述要求

### 3. HTTP调用
- endpoint: `POST https://dashscope.aliyuncs.com/api/v1/services/embeddings/multimodal-embedding/multimodal-embedding`

**Curl 示例：**
```bash
curl --location --request POST 'https://dashscope.aliyuncs.com/api/v1/services/embeddings/multimodal-embedding/multimodal-embedding' \
--header 'Authorization: Bearer $DASHSCOPE_API_KEY' \
--header 'Content-Type: application/json' \
--data '{
    "model": "multimodal-embedding-v1",
    "input": {
        "contents": [ 
            {"text": "通用多模态表征模型"},
            {"image": "https://xxxx.com/xxx/images/xxx.jpg"},
            {"video": "https://xxx.com/xxx/video/xxx.mp4"}
        ]
    },
    "parameters": {
    }
}'
```

### 4. SDK调用
**Python 示例：**
```python
import dashscope
import json
from http import HTTPStatus

text = "通用多模态表征模型示例"
input = [{'text': text}]
resp = dashscope.MultiModalEmbedding.call(
    model="multimodal-embedding-v1",
    input=input
)
if resp.status_code == HTTPStatus.OK:
    result = {
        "status_code": resp.status_code,
        "request_id": getattr(resp, "request_id", ""),
        "code": getattr(resp, "code", ""),
        "message": getattr(resp, "message", ""),
        "output": resp.output,
        "usage": resp.usage
    }
    print(json.dumps(result, ensure_ascii=False, indent=4))
```

### 5. 响应格式
```json
{
    "output": {
        "embeddings": [
            {
                "index": 0,
                "embedding": [ ... ],
                "type": "text"
            },
            {
                "index": 1,
                "embedding": [ ... ],
                "type": "image"
            },
            {
                "index": 2,
                "embedding": [ ... ],
                "type": "video"
            }
        ]
    },
    "usage": {
        "input_tokens": 10,
        "image_tokens": 896
    },
    "request_id": "1fff9502-a6c5-9472-9ee1-73930fdd04c5"
}
```

## 四、常见问题与限制
- 输入文件需为 UTF-8 编码文本文件，每行一个字符串，最大200MB，最多100,000行，单行最长2048 Token。
- 空行会被自动跳过，但输出文件保留行号。
- 输出文件为 `.gz` 压缩包，解压后为 jsonl 格式。
- 任务数据仅保留24小时，请及时保存结果。
- 限流规则详见官方文档。

## 五、错误码与排查
- 响应中 `code` 和 `message` 字段指明错误原因。
- 典型错误如 `InvalidApiKey`、参数错误、限流等。

---

如需进一步细节或代码示例，请参考官方文档或上述代码片段。
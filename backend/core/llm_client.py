"""
大语言模型客户端
支持DeepSeek和其他兼容OpenAI API的模型
"""

import asyncio
import aiohttp
import json
import logging
from typing import List, Dict, Any, Optional
from dataclasses import dataclass

logger = logging.getLogger(__name__)

@dataclass
class LLMConfig:
    provider: str = "deepseek"
    api_key: str = "sk-ea98b5da86954ddcaa2ff10e5bbba2b4"
    base_url: str = "https://api.deepseek.com"
    model: str = "deepseek-chat"
    max_tokens: int = 2000
    temperature: float = 0.7

@dataclass
class ChatMessage:
    role: str  # system, user, assistant
    content: str

class LLMClient:
    def __init__(self, config: LLMConfig):
        self.config = config
        self.session = None
    
    async def _get_session(self):
        """获取或创建HTTP会话"""
        if self.session is None or self.session.closed:
            self.session = aiohttp.ClientSession()
        return self.session
    
    async def close(self):
        """关闭HTTP会话"""
        if self.session and not self.session.closed:
            await self.session.close()
    
    async def chat_completion(
        self,
        messages: List[ChatMessage],
        stream: bool = False,
        **kwargs
    ):
        """
        调用大语言模型进行对话

        Args:
            messages: 对话消息列表
            stream: 是否流式返回
            **kwargs: 其他参数

        Returns:
            模型响应或流式生成器
        """
        try:
            session = await self._get_session()

            # 构建请求数据
            request_data = {
                "model": self.config.model,
                "messages": [{"role": msg.role, "content": msg.content} for msg in messages],
                "max_tokens": kwargs.get("max_tokens", self.config.max_tokens),
                "temperature": kwargs.get("temperature", self.config.temperature),
                "stream": stream
            }

            # 构建请求头
            headers = {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self.config.api_key}"
            }

            # 构建URL
            url = f"{self.config.base_url.rstrip('/')}/chat/completions"

            logger.info(f"调用LLM API: {url} (stream={stream})")
            logger.debug(f"请求数据: {json.dumps(request_data, ensure_ascii=False)}")

            if stream:
                # 流式输出
                return self._stream_chat_completion(session, url, request_data, headers)
            else:
                # 非流式输出
                async with session.post(url, json=request_data, headers=headers) as response:
                    if response.status != 200:
                        error_text = await response.text()
                        logger.error(f"LLM API调用失败: {response.status} - {error_text}")
                        raise Exception(f"LLM API调用失败: {response.status} - {error_text}")

                    result = await response.json()
                    logger.info("LLM API调用成功")
                    return result

        except Exception as e:
            logger.error(f"LLM API调用异常: {e}")
            raise

    async def _stream_chat_completion(self, session, url, request_data, headers):
        """流式聊天完成"""
        async with session.post(url, json=request_data, headers=headers) as response:
            if response.status != 200:
                error_text = await response.text()
                logger.error(f"LLM流式API调用失败: {response.status} - {error_text}")
                raise Exception(f"LLM流式API调用失败: {response.status} - {error_text}")

            logger.info("开始接收LLM流式响应")
            async for line in response.content:
                line = line.decode('utf-8').strip()
                if line.startswith('data: '):
                    data_str = line[6:]  # 移除 'data: ' 前缀
                    if data_str == '[DONE]':
                        logger.info("LLM流式响应完成")
                        break
                    try:
                        data = json.loads(data_str)
                        yield data
                    except json.JSONDecodeError:
                        continue
    
    async def simple_chat(self, user_message: str, system_prompt: Optional[str] = None) -> str:
        """
        简单的单轮对话
        
        Args:
            user_message: 用户消息
            system_prompt: 系统提示词
        
        Returns:
            模型回复
        """
        messages = []
        
        if system_prompt:
            messages.append(ChatMessage(role="system", content=system_prompt))
        
        messages.append(ChatMessage(role="user", content=user_message))
        
        try:
            response = await self.chat_completion(messages)
            
            if "choices" in response and len(response["choices"]) > 0:
                return response["choices"][0]["message"]["content"]
            else:
                logger.error(f"LLM响应格式异常: {response}")
                return "抱歉，我无法理解您的问题。"
                
        except Exception as e:
            logger.error(f"简单对话失败: {e}")
            return f"抱歉，服务暂时不可用: {str(e)}"
    
    async def rag_chat(
        self, 
        user_question: str, 
        context_chunks: List[str], 
        chat_history: Optional[List[ChatMessage]] = None
    ) -> str:
        """
        基于检索增强生成(RAG)的对话
        
        Args:
            user_question: 用户问题
            context_chunks: 相关文档片段
            chat_history: 聊天历史
        
        Returns:
            模型回复
        """
        # 构建上下文
        context = "\n\n".join([f"文档片段{i+1}:\n{chunk}" for i, chunk in enumerate(context_chunks)])
        
        # 构建系统提示词
        system_prompt = f"""你是一个智能助手，请基于以下文档内容回答用户的问题。

相关文档内容：
{context}

请注意：
1. 优先基于提供的文档内容回答问题
2. 如果文档中没有相关信息，请明确说明
3. 保持回答的准确性和相关性
4. 可以结合你的知识进行补充，但要明确区分
"""

        # 构建消息列表
        messages = [ChatMessage(role="system", content=system_prompt)]
        
        # 添加聊天历史（最近5轮对话）
        if chat_history:
            recent_history = chat_history[-10:]  # 最近10条消息
            messages.extend(recent_history)
        
        # 添加当前问题
        messages.append(ChatMessage(role="user", content=user_question))
        
        try:
            response = await self.chat_completion(messages)
            
            if "choices" in response and len(response["choices"]) > 0:
                return response["choices"][0]["message"]["content"]
            else:
                logger.error(f"RAG对话响应格式异常: {response}")
                return "抱歉，我无法基于提供的文档回答您的问题。"
                
        except Exception as e:
            logger.error(f"RAG对话失败: {e}")
            return f"抱歉，服务暂时不可用: {str(e)}"

    async def simple_chat_stream(self, user_message: str, system_prompt: Optional[str] = None):
        """简单对话（流式输出）"""
        messages = []
        if system_prompt:
            messages.append(ChatMessage(role="system", content=system_prompt))
        messages.append(ChatMessage(role="user", content=user_message))

        try:
            stream = await self.chat_completion(messages, stream=True)
            async for chunk in stream:
                if "choices" in chunk and len(chunk["choices"]) > 0:
                    delta = chunk["choices"][0].get("delta", {})
                    if "content" in delta:
                        yield {"content": delta["content"]}
        except Exception as e:
            logger.error(f"简单对话流式输出失败: {e}")
            yield {"error": f"抱歉，服务暂时不可用: {str(e)}"}

    async def rag_chat_stream(
        self,
        user_question: str,
        context_chunks: List[str],
        chat_history: Optional[List[ChatMessage]] = None
    ):
        """RAG对话（流式输出）"""
        # 构建上下文
        context = "\n\n".join(context_chunks)

        # 构建系统提示
        system_prompt = f"""你是一个智能助手，请基于提供的文档内容回答用户的问题。

相关文档内容：
{context}

请注意：
1. 优先基于提供的文档内容回答问题
2. 如果文档中没有相关信息，请明确说明
3. 保持回答的准确性和相关性
4. 可以结合你的知识进行补充，但要明确区分
"""

        # 构建消息列表
        messages = [ChatMessage(role="system", content=system_prompt)]

        # 添加聊天历史（最近5轮对话）
        if chat_history:
            recent_history = chat_history[-10:]  # 最近10条消息
            messages.extend(recent_history)

        # 添加当前问题
        messages.append(ChatMessage(role="user", content=user_question))

        try:
            stream = await self.chat_completion(messages, stream=True)
            async for chunk in stream:
                if "choices" in chunk and len(chunk["choices"]) > 0:
                    delta = chunk["choices"][0].get("delta", {})
                    if "content" in delta:
                        yield {"content": delta["content"]}
        except Exception as e:
            logger.error(f"RAG对话流式输出失败: {e}")
            yield {"error": f"抱歉，服务暂时不可用: {str(e)}"}

# 全局LLM客户端实例
_llm_client: Optional[LLMClient] = None

def get_llm_client() -> LLMClient:
    """获取LLM客户端实例"""
    global _llm_client
    if _llm_client is None:
        # 这里可以从设置中加载配置
        config = LLMConfig()
        _llm_client = LLMClient(config)
    return _llm_client

async def update_llm_config(config: LLMConfig):
    """更新LLM配置"""
    global _llm_client
    if _llm_client:
        await _llm_client.close()
    _llm_client = LLMClient(config)

# 测试函数
async def test_llm_client():
    """测试LLM客户端"""
    client = get_llm_client()
    
    try:
        response = await client.simple_chat("你好，请介绍一下你自己。")
        print(f"LLM回复: {response}")
        return True
    except Exception as e:
        print(f"LLM测试失败: {e}")
        return False
    finally:
        await client.close()

if __name__ == "__main__":
    # 运行测试
    asyncio.run(test_llm_client())

"""
Copyright 2024, Zep Software, Inc.

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
"""

import typing

from openai import AsyncOpenAI
from openai.types.chat import ChatCompletionMessageParam
from pydantic import BaseModel

from .config import DEFAULT_MAX_TOKENS, LLMConfig
from .openai_base_client import BaseOpenAIClient


class OpenAIClient(BaseOpenAIClient):
    """
    OpenAIClient is a client class for interacting with OpenAI's language models.

    This class extends the BaseOpenAIClient and provides OpenAI-specific implementation
    for creating completions.

    Attributes:
        client (AsyncOpenAI): The OpenAI client used to interact with the API.
    """

    def __init__(
        self,
        config: LLMConfig | None = None,
        cache: bool = False,
        client: typing.Any = None,
        max_tokens: int = DEFAULT_MAX_TOKENS,
    ):
        """
        Initialize the OpenAIClient with the provided configuration, cache setting, and client.

        Args:
            config (LLMConfig | None): The configuration for the LLM client, including API key, model, base URL, temperature, and max tokens.
            cache (bool): Whether to use caching for responses. Defaults to False.
            client (Any | None): An optional async client instance to use. If not provided, a new AsyncOpenAI client is created.
        """
        super().__init__(config, cache, max_tokens)

        if config is None:
            config = LLMConfig()

        if client is None:
            self.client = AsyncOpenAI(api_key=config.api_key, base_url=config.base_url)
        else:
            self.client = client

    async def _create_structured_completion(
        self,
        model: str,
        messages: list[ChatCompletionMessageParam],
        temperature: float | None,
        max_tokens: int,
        response_model: type[BaseModel],
    ):
        """Create a structured completion using OpenAI's beta parse API."""
        # 检查是否是DeepSeek API，如果是则使用普通completion并模拟parsed属性
        if hasattr(self.client, 'base_url') and 'deepseek' in str(self.client.base_url):
            # DeepSeek不支持structured completion，需要在提示词中明确要求JSON格式
            # 修改最后一条消息，添加JSON格式要求
            modified_messages = messages.copy()
            if modified_messages and response_model:
                # 获取Pydantic模型的JSON schema
                schema = response_model.model_json_schema()
                json_instruction = f"\n\nIMPORTANT: You must respond with valid JSON that matches this exact schema:\n{schema}\n\nRespond ONLY with valid JSON, no additional text or explanation."

                # 修改最后一条用户消息
                if modified_messages[-1]['role'] == 'user':
                    modified_messages[-1]['content'] += json_instruction
                else:
                    # 如果最后一条不是用户消息，添加一条新的用户消息
                    modified_messages.append({
                        'role': 'user',
                        'content': json_instruction
                    })

            # DeepSeek不支持structured completion，降级到普通completion
            response = await self._create_completion(
                model=model,
                messages=modified_messages,
                temperature=temperature,
                max_tokens=max_tokens,
                response_model=response_model,
            )

            # 为DeepSeek响应添加模拟的parsed属性
            import json

            # 创建一个模拟的parsed对象类
            class MockParsed:
                def __init__(self, data):
                    self._data = data

                def model_dump(self):
                    return self._data

            try:
                # 尝试解析JSON内容
                content = response.choices[0].message.content or '{}'
                parsed_data = json.loads(content)

                # 添加parsed属性到message对象
                response.choices[0].message.parsed = MockParsed(parsed_data)
                response.choices[0].message.refusal = None

            except json.JSONDecodeError as e:
                # 如果JSON解析失败，记录详细错误信息
                import logging
                logger = logging.getLogger(__name__)
                logger.error(f"DeepSeek JSON解析失败: {e}")
                logger.error(f"原始响应内容: {content}")

                # 尝试清理响应内容
                cleaned_content = content.strip()
                if cleaned_content.startswith('```json'):
                    cleaned_content = cleaned_content[7:]
                if cleaned_content.endswith('```'):
                    cleaned_content = cleaned_content[:-3]
                cleaned_content = cleaned_content.strip()

                try:
                    parsed_data = json.loads(cleaned_content)
                    response.choices[0].message.parsed = MockParsed(parsed_data)
                    response.choices[0].message.refusal = None
                    logger.info("成功解析清理后的JSON内容")
                except json.JSONDecodeError:
                    # 最终失败，创建空的parsed对象
                    response.choices[0].message.parsed = None
                    response.choices[0].message.refusal = f"Failed to parse JSON response: {e}"

            return response
        else:
            return await self.client.beta.chat.completions.parse(
                model=model,
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens,
                response_format=response_model,  # type: ignore
            )

    async def _create_completion(
        self,
        model: str,
        messages: list[ChatCompletionMessageParam],
        temperature: float | None,
        max_tokens: int,
        response_model: type[BaseModel] | None = None,
    ):
        """Create a regular completion with JSON format."""
        # 检查是否是DeepSeek API，如果是则不使用response_format
        request_params = {
            'model': model,
            'messages': messages,
            'temperature': temperature,
            'max_tokens': max_tokens,
        }

        # 只有非DeepSeek API才使用response_format
        if not (hasattr(self.client, 'base_url') and 'deepseek' in str(self.client.base_url)):
            request_params['response_format'] = {'type': 'json_object'}

        return await self.client.chat.completions.create(**request_params)

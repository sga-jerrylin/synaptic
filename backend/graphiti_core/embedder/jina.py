"""
Jina AI Embedder Client

This client implements the Jina AI embedding API format.
"""

import asyncio
import httpx
import logging
from collections.abc import Iterable
from typing import List, Dict, Any

from .client import EmbedderClient, EmbedderConfig

logger = logging.getLogger(__name__)

DEFAULT_JINA_MODEL = 'jina-embeddings-v4'


class JinaEmbedderConfig(EmbedderConfig):
    embedding_model: str = DEFAULT_JINA_MODEL
    api_key: str | None = None
    base_url: str = "https://api.jina.ai/v1"
    task: str = "text-matching"


class JinaEmbedder(EmbedderClient):
    """
    Jina AI Embedder Client
    
    This client implements the Jina AI specific API format for embeddings.
    """

    def __init__(self, config: JinaEmbedderConfig | None = None):
        if config is None:
            config = JinaEmbedderConfig()
        self.config = config

    async def create(
        self, input_data: str | list[str] | Iterable[int] | Iterable[Iterable[int]]
    ) -> list[float]:
        """Create embeddings for a single input"""
        try:
            logger.debug(f"Jina create called with input_data type: {type(input_data)}")

            if isinstance(input_data, str):
                text = input_data
            elif isinstance(input_data, list) and len(input_data) > 0 and isinstance(input_data[0], str):
                text = input_data[0]  # Take first string if list of strings
            else:
                raise ValueError(f"Unsupported input type: {type(input_data)}")

            logger.debug(f"Jina embedding text: {text[:100]}...")

            # Jina API format
            payload = {
                "model": self.config.embedding_model,
                "task": self.config.task,
                "input": [{"text": text}]
            }

            headers = {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self.config.api_key}"
            }

            logger.debug(f"Jina API request: {self.config.base_url}/embeddings")

            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.config.base_url}/embeddings",
                    json=payload,
                    headers=headers,
                    timeout=30.0
                )

                logger.debug(f"Jina API response status: {response.status_code}")

                if response.status_code != 200:
                    logger.error(f"Jina API error {response.status_code}: {response.text}")
                    raise Exception(f"Jina API error {response.status_code}: {response.text}")

                result = response.json()
                logger.debug(f"Jina API response keys: {list(result.keys())}")

                # Extract embedding from Jina response format
                if "data" in result and len(result["data"]) > 0:
                    embedding = result["data"][0]["embedding"]
                    logger.debug(f"Jina embedding length: {len(embedding)}")
                    return embedding[: self.config.embedding_dim]
                else:
                    logger.error(f"Unexpected Jina API response format: {result}")
                    raise Exception(f"Unexpected Jina API response format: {result}")

        except Exception as e:
            logger.error(f"Jina create error: {e}")
            raise

    async def create_batch(self, input_data_list: list[str]) -> list[list[float]]:
        """Create embeddings for multiple inputs"""
        # Jina API format for batch
        payload = {
            "model": self.config.embedding_model,
            "task": self.config.task,
            "input": [{"text": text} for text in input_data_list]
        }
        
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.config.api_key}"
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.config.base_url}/embeddings",
                json=payload,
                headers=headers,
                timeout=60.0
            )
            
            if response.status_code != 200:
                raise Exception(f"Jina API error {response.status_code}: {response.text}")
            
            result = response.json()
            
            # Extract embeddings from Jina response format
            if "data" in result:
                embeddings = []
                for item in result["data"]:
                    embedding = item["embedding"]
                    embeddings.append(embedding[: self.config.embedding_dim])
                return embeddings
            else:
                raise Exception(f"Unexpected Jina API response format: {result}")

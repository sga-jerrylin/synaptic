"""
文件分析相关的数据模型
"""

from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class ExtractedEntity(BaseModel):
    """提取的实体"""
    id: str = Field(..., description="实体ID")
    text: str = Field(..., description="实体文本")
    label: str = Field(..., description="实体标签/类型")
    start_pos: int = Field(..., description="在文档中的起始位置")
    end_pos: int = Field(..., description="在文档中的结束位置")
    confidence: float = Field(default=1.0, description="置信度")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="额外元数据")


class EntityRelation(BaseModel):
    """实体关系"""
    id: str = Field(..., description="关系ID")
    source_entity_id: str = Field(..., description="源实体ID")
    target_entity_id: str = Field(..., description="目标实体ID")
    relation_type: str = Field(..., description="关系类型")
    confidence: float = Field(default=1.0, description="置信度")
    context: str = Field(default="", description="关系上下文")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="额外元数据")


class GraphNode(BaseModel):
    """图谱节点"""
    id: str = Field(..., description="节点ID")
    name: str = Field(..., description="节点名称")
    type: str = Field(..., description="节点类型")
    value: int = Field(default=10, description="节点大小值")
    color: str = Field(default="#3b82f6", description="节点颜色")
    isTemporary: bool = Field(default=True, description="是否为临时节点")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="节点元数据")


class GraphEdge(BaseModel):
    """图谱边"""
    id: str = Field(..., description="边ID")
    source: str = Field(..., description="源节点ID")
    target: str = Field(..., description="目标节点ID")
    type: str = Field(..., description="边类型")
    label: str = Field(default="", description="边标签")
    isTemporary: bool = Field(default=True, description="是否为临时边")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="边元数据")


class GraphData(BaseModel):
    """图谱数据"""
    nodes: List[GraphNode] = Field(default_factory=list, description="节点列表")
    edges: List[GraphEdge] = Field(default_factory=list, description="边列表")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="图谱元数据")


class FileAnalysisResult(BaseModel):
    """文件分析结果"""
    file_id: str = Field(..., description="文件ID")
    filename: str = Field(..., description="文件名")
    content: str = Field(..., description="文件内容")
    content_preview: str = Field(..., description="内容预览（前500字符）")
    entities: List[ExtractedEntity] = Field(default_factory=list, description="提取的实体")
    relations: List[EntityRelation] = Field(default_factory=list, description="实体关系")
    graph_data: GraphData = Field(default_factory=GraphData, description="图谱数据")
    analysis_status: str = Field(default="processing", description="分析状态")
    created_at: datetime = Field(default_factory=datetime.now, description="创建时间")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="分析元数据")


class AnalysisRequest(BaseModel):
    """分析请求"""
    extract_entities: bool = Field(default=True, description="是否提取实体")
    extract_relations: bool = Field(default=True, description="是否提取关系")
    generate_graph: bool = Field(default=True, description="是否生成图谱")
    max_entities: int = Field(default=50, description="最大实体数量")
    confidence_threshold: float = Field(default=0.5, description="置信度阈值")


class ContextualChatRequest(BaseModel):
    """上下文聊天请求"""
    message: str = Field(..., description="用户消息")
    file_ids: List[str] = Field(default_factory=list, description="相关文件ID列表")
    session_id: Optional[str] = Field(None, description="会话ID")
    use_graph_context: bool = Field(default=True, description="是否使用图谱上下文")
    max_context_length: int = Field(default=4000, description="最大上下文长度")


class ContextualChatResponse(BaseModel):
    """上下文聊天响应"""
    message: str = Field(..., description="AI回复")
    sources: List[str] = Field(default_factory=list, description="信息来源")
    related_entities: List[str] = Field(default_factory=list, description="相关实体")
    graph_highlights: List[str] = Field(default_factory=list, description="需要高亮的图谱节点")
    confidence: float = Field(default=1.0, description="回答置信度")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="响应元数据")


class AnalysisProgress(BaseModel):
    """分析进度"""
    file_id: str = Field(..., description="文件ID")
    stage: str = Field(..., description="当前阶段")
    progress: float = Field(..., description="进度百分比 (0-100)")
    message: str = Field(..., description="进度消息")
    timestamp: datetime = Field(default_factory=datetime.now, description="时间戳")


class EntityExtractionConfig(BaseModel):
    """实体提取配置"""
    use_spacy: bool = Field(default=True, description="使用spaCy")
    use_llm: bool = Field(default=True, description="使用LLM")
    entity_types: List[str] = Field(
        default_factory=lambda: ["PERSON", "ORG", "GPE", "PRODUCT", "EVENT"],
        description="要提取的实体类型"
    )
    min_confidence: float = Field(default=0.5, description="最小置信度")
    max_entities_per_type: int = Field(default=20, description="每种类型的最大实体数")


class RelationExtractionConfig(BaseModel):
    """关系提取配置"""
    relation_types: List[str] = Field(
        default_factory=lambda: ["works_for", "located_in", "part_of", "related_to"],
        description="要提取的关系类型"
    )
    max_distance: int = Field(default=100, description="实体间最大距离（字符数）")
    min_confidence: float = Field(default=0.3, description="最小置信度")
    use_llm_extraction: bool = Field(default=True, description="使用LLM进行关系提取")

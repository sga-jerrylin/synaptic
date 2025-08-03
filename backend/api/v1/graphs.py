"""
图谱可视化API
"""

import logging
from typing import Optional, List, Dict, Any

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from core.hybrid_engine import CIPHybridEngine

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1/graphs", tags=["Graph Visualization"])

class GraphNode(BaseModel):
    id: str
    label: str
    type: str
    properties: Dict[str, Any]
    style: Dict[str, Any]

class GraphEdge(BaseModel):
    id: str
    source: str
    target: str
    label: str
    style: Dict[str, Any]

class GraphData(BaseModel):
    nodes: List[GraphNode]
    edges: List[GraphEdge]

class GraphResponse(BaseModel):
    status: str
    permanent: GraphData
    temporary: Optional[GraphData] = None
    metadata: Optional[Dict[str, Any]] = None

def get_engine() -> CIPHybridEngine:
    """获取引擎实例"""
    from main import get_engine as main_get_engine
    return main_get_engine()

def convert_node_to_viz_format(node_data: Dict[str, Any], is_temp: bool = False) -> GraphNode:
    """转换节点数据为可视化格式"""
    node_id = node_data.get("id", "unknown")
    node_name = node_data.get("name", "Unknown")
    node_type = node_data.get("type", "Unknown")
    
    # 为临时节点添加前缀
    if is_temp:
        node_id = f"temp_{node_id}"
    
    return GraphNode(
        id=node_id,
        label=node_name,
        type=node_type,
        properties=node_data.get("properties", {}),
        style={
            "border": "2px dashed #ff7875" if is_temp else "2px solid #1890ff",
            "backgroundColor": "#fff2f0" if is_temp else "#e6f7ff",
            "opacity": 0.8 if is_temp else 1.0,
            "color": "#ff4d4f" if is_temp else "#1890ff"
        }
    )

def convert_edge_to_viz_format(edge_data: Dict[str, Any], is_temp: bool = False) -> GraphEdge:
    """转换边数据为可视化格式"""
    edge_id = edge_data.get("id", "unknown")
    source = edge_data.get("source", "unknown")
    target = edge_data.get("target", "unknown")
    edge_type = edge_data.get("type", "RELATED_TO")
    
    # 为临时边添加前缀
    if is_temp:
        edge_id = f"temp_{edge_id}"
        source = f"temp_{source}"
        target = f"temp_{target}"
    
    return GraphEdge(
        id=edge_id,
        source=source,
        target=target,
        label=edge_type,
        style={
            "strokeDasharray": "5,5" if is_temp else "none",
            "stroke": "#ff7875" if is_temp else "#1890ff",
            "strokeWidth": 2
        }
    )

@router.get("/permanent", response_model=GraphResponse)
async def get_permanent_graph(
    limit: int = Query(100, ge=1, le=500, description="节点数量限制"),
    node_types: Optional[str] = Query(None, description="节点类型过滤，逗号分隔"),
    engine: CIPHybridEngine = Depends(get_engine)
):
    """获取永久知识图谱"""
    try:
        logger.info(f"获取永久图谱，限制: {limit} 节点")
        
        if not engine.permanent_graphiti:
            await engine.initialize()
        
        # 获取节点和边数据
        try:
            # 使用 Graphiti 的搜索功能获取图谱数据
            search_result = await engine.permanent_graphiti.search(
                query="",  # 空查询获取所有数据
                num_results=limit
            )

            # 转换节点数据（暂时为空，因为新API主要返回边）
            nodes = []

            # 转换边数据
            edges = []
            for edge in search_result:
                edge_data = engine._serialize_edge(edge)
                viz_edge = convert_edge_to_viz_format(edge_data, is_temp=False)
                edges.append(viz_edge)
            
            # 如果没有搜索结果，尝试直接获取图谱数据
            if not nodes and not edges:
                # 创建示例数据以便测试
                nodes = [
                    GraphNode(
                        id="sample_1",
                        label="示例节点",
                        type="Entity",
                        properties={"description": "这是一个示例节点"},
                        style={
                            "border": "2px solid #1890ff",
                            "backgroundColor": "#e6f7ff",
                            "opacity": 1.0,
                            "color": "#1890ff"
                        }
                    )
                ]
                edges = []
            
        except Exception as e:
            logger.warning(f"获取图谱数据时出错: {e}，返回空图谱")
            nodes = []
            edges = []
        
        # 应用节点类型过滤
        if node_types:
            allowed_types = [t.strip() for t in node_types.split(",")]
            nodes = [node for node in nodes if node.type in allowed_types]
        
        permanent_data = GraphData(nodes=nodes, edges=edges)
        
        metadata = {
            "total_nodes": len(nodes),
            "total_edges": len(edges),
            "node_types": list(set(node.type for node in nodes)),
            "applied_filters": {
                "limit": limit,
                "node_types": node_types
            }
        }
        
        logger.info(f"永久图谱数据获取完成: {len(nodes)} 节点, {len(edges)} 边")
        
        return GraphResponse(
            status="success",
            permanent=permanent_data,
            temporary=None,
            metadata=metadata
        )
        
    except Exception as e:
        logger.error(f"获取永久图谱失败: {e}")
        raise HTTPException(status_code=500, detail=f"获取永久图谱失败: {str(e)}")

@router.get("/combined/{session_id}", response_model=GraphResponse)
async def get_combined_graph(
    session_id: str,
    limit: int = Query(100, ge=1, le=500, description="节点数量限制"),
    engine: CIPHybridEngine = Depends(get_engine)
):
    """获取组合图谱（永久+临时）"""
    try:
        logger.info(f"获取组合图谱，会话: {session_id}")
        
        # 验证会话
        if session_id not in engine.session_contexts:
            raise HTTPException(status_code=404, detail="会话不存在或已过期")
        
        # 获取永久图谱数据
        permanent_response = await get_permanent_graph(limit=limit//2, engine=engine)
        permanent_data = permanent_response.permanent

        # 获取临时图谱数据
        temporary_data = None
        if session_id in engine.temporary_graphitis:
            try:
                temp_graphiti = engine.temporary_graphitis[session_id]
                temp_search_result = await temp_graphiti.search(
                    query="",
                    num_results=limit//2
                )

                # 转换临时节点和边
                temp_nodes = []

                temp_edges = []
                for edge in temp_search_result:
                    edge_data = engine._serialize_edge(edge)
                    viz_edge = convert_edge_to_viz_format(edge_data, is_temp=True)
                    temp_edges.append(viz_edge)

                temporary_data = GraphData(nodes=temp_nodes, edges=temp_edges)
                
            except Exception as e:
                logger.warning(f"获取临时图谱数据失败: {e}")
                temporary_data = GraphData(nodes=[], edges=[])
        
        metadata = {
            "session_id": session_id,
            "permanent_stats": {
                "nodes": len(permanent_data.nodes),
                "edges": len(permanent_data.edges)
            },
            "temporary_stats": {
                "nodes": len(temporary_data.nodes) if temporary_data else 0,
                "edges": len(temporary_data.edges) if temporary_data else 0
            },
            "total_stats": {
                "nodes": len(permanent_data.nodes) + (len(temporary_data.nodes) if temporary_data else 0),
                "edges": len(permanent_data.edges) + (len(temporary_data.edges) if temporary_data else 0)
            }
        }
        
        logger.info(f"组合图谱获取完成: 永久({len(permanent_data.nodes)}节点), 临时({len(temporary_data.nodes) if temporary_data else 0}节点)")
        
        return GraphResponse(
            status="success",
            permanent=permanent_data,
            temporary=temporary_data,
            metadata=metadata
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"获取组合图谱失败: {e}")
        raise HTTPException(status_code=500, detail=f"获取组合图谱失败: {str(e)}")

@router.get("/stats")
async def get_graph_stats(
    session_id: Optional[str] = None,
    engine: CIPHybridEngine = Depends(get_engine)
):
    """获取图谱统计信息"""
    try:
        stats = {
            "permanent_graph": {
                "initialized": engine.permanent_graphiti is not None,
                "estimated_nodes": 0,
                "estimated_edges": 0
            },
            "temporary_graphs": {
                "active_sessions": len(engine.temporary_graphitis),
                "session_details": []
            }
        }
        
        # 添加会话详情
        for sid, context in engine.session_contexts.items():
            session_detail = {
                "session_id": sid,
                "created_at": context.created_at.isoformat(),
                "expires_at": context.expires_at.isoformat(),
                "documents": context.documents,
                "is_active": sid in engine.temporary_graphitis
            }
            stats["temporary_graphs"]["session_details"].append(session_detail)
        
        return {
            "status": "success",
            "stats": stats
        }
        
    except Exception as e:
        logger.error(f"获取图谱统计失败: {e}")
        raise HTTPException(status_code=500, detail=f"获取图谱统计失败: {str(e)}")

@router.get("/health")
async def graphs_health():
    """图谱服务健康检查"""
    return {
        "status": "healthy",
        "service": "graphs",
        "endpoints": [
            "GET /api/v1/graphs/permanent",
            "GET /api/v1/graphs/combined/{session_id}",
            "GET /api/v1/graphs/stats"
        ]
    }

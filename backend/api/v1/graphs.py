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
            logger.info("开始Graphiti搜索...")

            # 使用Graphiti的正确API方法获取图谱数据
            nodes_data = []
            edges_data = []

            try:
                # 使用search_方法获取完整的搜索结果
                logger.info("使用Graphiti search_方法获取图谱数据...")

                # 使用高级搜索方法，获取完整的SearchResults对象
                from graphiti_core.search.search_config_recipes import COMBINED_HYBRID_SEARCH_CROSS_ENCODER

                search_results = await engine.permanent_graphiti.search_(
                    query="",  # 空查询获取所有数据
                    config=COMBINED_HYBRID_SEARCH_CROSS_ENCODER
                )

                if search_results:
                    if hasattr(search_results, 'nodes') and search_results.nodes:
                        nodes_data = search_results.nodes
                        logger.info(f"获取到 {len(nodes_data)} 个节点")

                    if hasattr(search_results, 'edges') and search_results.edges:
                        edges_data = search_results.edges
                        logger.info(f"获取到 {len(edges_data)} 条边")

            except Exception as e:
                logger.warning(f"search_方法失败: {e}")

                # 如果search_失败，尝试基础search方法
                try:
                    logger.info("回退到基础search方法...")
                    search_result = await engine.permanent_graphiti.search(
                        query="",
                        num_results=limit
                    )
                    if search_result:
                        edges_data = search_result
                        logger.info(f"基础搜索方法返回 {len(edges_data)} 条边")
                except Exception as search_e:
                    logger.warning(f"基础搜索方法也失败: {search_e}")

            logger.info(f"最终获取到: {len(nodes_data)} 个节点, {len(edges_data)} 条边")

            # 转换节点数据
            nodes = []
            for node in nodes_data:
                try:
                    node_data = engine._serialize_node(node)
                    viz_node = convert_node_to_viz_format(node_data, is_temp=False)
                    nodes.append(viz_node)
                except Exception as e:
                    logger.warning(f"转换节点失败: {e}")

            # 转换边数据
            edges = []
            for edge in edges_data:
                try:
                    edge_data = engine._serialize_edge(edge)
                    viz_edge = convert_edge_to_viz_format(edge_data, is_temp=False)
                    edges.append(viz_edge)
                except Exception as e:
                    logger.warning(f"转换边失败: {e}")

            logger.info(f"成功转换 {len(nodes)} 个节点和 {len(edges)} 条边")

            # 如果仍然没有数据，记录警告但不返回示例数据
            if not nodes and not edges:
                logger.warning("未能获取到任何图谱数据，返回空图谱")
            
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

@router.post("/test-jina-embedding")
async def test_jina_embedding(
    engine: CIPHybridEngine = Depends(get_engine)
):
    """测试Jina AI embedding的实际输出维度"""
    try:
        if not engine.permanent_graphiti:
            await engine.initialize()

        # 测试embedding
        test_text = "测试文本"
        embedding = await engine.permanent_graphiti.embedder.create(test_text)

        logger.info(f"Jina AI embedding测试结果:")
        logger.info(f"  输入文本: {test_text}")
        logger.info(f"  输出维度: {len(embedding)}")
        logger.info(f"  前5个值: {embedding[:5]}")

        return {
            "success": True,
            "text": test_text,
            "dimension": len(embedding),
            "sample_values": embedding[:5]
        }
    except Exception as e:
        logger.error(f"测试Jina AI embedding失败: {e}")
        return {"success": False, "message": f"测试失败: {str(e)}"}

@router.post("/clear-embeddings")
async def clear_embeddings(
    engine: CIPHybridEngine = Depends(get_engine)
):
    """彻底清理数据库中的所有embedding向量"""
    try:
        if not engine.permanent_graphiti:
            await engine.initialize()

        # 清理所有embedding向量
        driver = engine.permanent_graphiti.driver

        # 检查清理前的状态
        edge_count_before, _, _ = await driver.execute_query(
            "MATCH ()-[e:RELATES_TO]->() WHERE e.fact_embedding IS NOT NULL RETURN count(*) as count",
            routing_='r'
        )
        node_count_before, _, _ = await driver.execute_query(
            "MATCH (n:Entity) WHERE n.name_embedding IS NOT NULL RETURN count(*) as count",
            routing_='r'
        )

        logger.info(f"清理前: {edge_count_before[0]['count'] if edge_count_before else 0} 条边有embedding, {node_count_before[0]['count'] if node_count_before else 0} 个节点有embedding")

        # 彻底清理边的embedding
        await driver.execute_query(
            "MATCH ()-[e:RELATES_TO]->() REMOVE e.fact_embedding",
            routing_='w'
        )

        # 彻底清理节点的embedding
        await driver.execute_query(
            "MATCH (n:Entity) REMOVE n.name_embedding",
            routing_='w'
        )

        # 检查清理后的状态
        edge_count_after, _, _ = await driver.execute_query(
            "MATCH ()-[e:RELATES_TO]->() WHERE e.fact_embedding IS NOT NULL RETURN count(*) as count",
            routing_='r'
        )
        node_count_after, _, _ = await driver.execute_query(
            "MATCH (n:Entity) WHERE n.name_embedding IS NOT NULL RETURN count(*) as count",
            routing_='r'
        )

        logger.info(f"清理后: {edge_count_after[0]['count'] if edge_count_after else 0} 条边有embedding, {node_count_after[0]['count'] if node_count_after else 0} 个节点有embedding")
        logger.info("已彻底清理所有embedding向量")

        return {
            "success": True,
            "message": "已彻底清理所有embedding向量",
            "before": {
                "edges": edge_count_before[0]['count'] if edge_count_before else 0,
                "nodes": node_count_before[0]['count'] if node_count_before else 0
            },
            "after": {
                "edges": edge_count_after[0]['count'] if edge_count_after else 0,
                "nodes": node_count_after[0]['count'] if node_count_after else 0
            }
        }

    except Exception as e:
        logger.error(f"清理embedding向量失败: {e}")
        return {"success": False, "message": f"清理失败: {str(e)}"}

@router.post("/rebuild-embeddings")
async def rebuild_embeddings(
    engine: CIPHybridEngine = Depends(get_engine)
):
    """重新生成所有embedding向量"""
    try:
        if not engine.permanent_graphiti:
            await engine.initialize()

        logger.info("开始重新生成所有embedding向量...")

        # 获取所有需要embedding的数据
        driver = engine.permanent_graphiti.driver
        embedder = engine.permanent_graphiti.embedder

        # 重新生成边的embedding
        edge_records, _, _ = await driver.execute_query(
            "MATCH ()-[e:RELATES_TO]->() WHERE e.fact IS NOT NULL RETURN e.uuid as uuid, e.fact as fact LIMIT 50",
            routing_='r'
        )

        logger.info(f"找到 {len(edge_records)} 条边需要重新生成embedding")

        for i, record in enumerate(edge_records):
            try:
                uuid = record["uuid"]
                fact = record["fact"]

                # 生成新的embedding
                embedding = await embedder.create(fact)

                # 更新数据库
                await driver.execute_query(
                    "MATCH ()-[e:RELATES_TO]->() WHERE e.uuid = $uuid SET e.fact_embedding = $embedding",
                    uuid=uuid,
                    embedding=embedding,
                    routing_='w'
                )

                if (i + 1) % 10 == 0:
                    logger.info(f"已处理 {i + 1}/{len(edge_records)} 条边")

            except Exception as e:
                logger.warning(f"处理边 {uuid} 失败: {e}")
                continue

        # 重新生成节点的embedding
        node_records, _, _ = await driver.execute_query(
            "MATCH (n:Entity) WHERE n.name IS NOT NULL RETURN n.uuid as uuid, n.name as name LIMIT 50",
            routing_='r'
        )

        logger.info(f"找到 {len(node_records)} 个节点需要重新生成embedding")

        for i, record in enumerate(node_records):
            try:
                uuid = record["uuid"]
                name = record["name"]

                # 生成新的embedding
                embedding = await embedder.create(name)

                # 更新数据库
                await driver.execute_query(
                    "MATCH (n:Entity) WHERE n.uuid = $uuid SET n.name_embedding = $embedding",
                    uuid=uuid,
                    embedding=embedding,
                    routing_='w'
                )

                if (i + 1) % 10 == 0:
                    logger.info(f"已处理 {i + 1}/{len(node_records)} 个节点")

            except Exception as e:
                logger.warning(f"处理节点 {uuid} 失败: {e}")
                continue

        logger.info("所有embedding向量重新生成完成")
        return {
            "success": True,
            "message": f"成功重新生成 {len(edge_records)} 条边和 {len(node_records)} 个节点的embedding向量"
        }

    except Exception as e:
        logger.error(f"重新生成embedding向量失败: {e}")
        return {"success": False, "message": f"重新生成失败: {str(e)}"}

@router.post("/reinitialize")
async def reinitialize_graphiti(
    engine: CIPHybridEngine = Depends(get_engine)
):
    """重新初始化Graphiti引擎"""
    try:
        logger.info("开始重新初始化Graphiti引擎...")
        result = await engine.initialize()
        if result.success:
            logger.info("Graphiti引擎重新初始化成功")
            return {"success": True, "message": "Graphiti引擎重新初始化成功"}
        else:
            logger.error(f"Graphiti引擎重新初始化失败: {result.error}")
            return {"success": False, "message": f"重新初始化失败: {result.error}"}
    except Exception as e:
        logger.error(f"重新初始化过程中出错: {e}")
        return {"success": False, "message": f"重新初始化出错: {str(e)}"}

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

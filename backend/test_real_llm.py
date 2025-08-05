#!/usr/bin/env python3
"""
测试真实的LLM和Embedding功能
"""

import asyncio
import logging
from pathlib import Path
import sys

# 添加项目根目录到Python路径
sys.path.append(str(Path(__file__).parent))

from core.llm_client import get_llm_client, test_llm_client
from core.embedding_client import get_embedding_client, test_embedding_client
from core.document_processor import get_document_processor
from core.vector_store import get_vector_store

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

async def test_llm_functionality():
    """测试LLM功能"""
    print("\n" + "="*50)
    print("🧠 测试DeepSeek LLM功能")
    print("="*50)
    
    try:
        success = await test_llm_client()
        if success:
            print("✅ LLM测试成功")
        else:
            print("❌ LLM测试失败")
        return success
    except Exception as e:
        print(f"❌ LLM测试异常: {e}")
        return False

async def test_embedding_functionality():
    """测试Embedding功能"""
    print("\n" + "="*50)
    print("🔍 测试Jina Embedding功能")
    print("="*50)
    
    try:
        success = await test_embedding_client()
        if success:
            print("✅ Embedding测试成功")
        else:
            print("❌ Embedding测试失败")
        return success
    except Exception as e:
        print(f"❌ Embedding测试异常: {e}")
        return False

async def test_document_processing():
    """测试文档处理功能"""
    print("\n" + "="*50)
    print("📄 测试文档处理功能")
    print("="*50)
    
    try:
        processor = get_document_processor()
        
        # 测试文档
        test_content = """
        人工智能（Artificial Intelligence，AI）是计算机科学的一个分支，它企图了解智能的实质，并生产出一种新的能以人类智能相似的方式做出反应的智能机器。

        机器学习是人工智能的一个重要分支，它通过算法使计算机能够从数据中学习并做出决策或预测。深度学习是机器学习的一个子集，它使用神经网络来模拟人脑的工作方式。

        自然语言处理（NLP）是人工智能的另一个重要领域，它致力于让计算机理解、解释和生成人类语言。
        """
        
        # 处理文档
        processed_doc = await processor.process_document(
            content=test_content,
            filename="ai_introduction.txt",
            content_type="text/plain"
        )
        
        print(f"✅ 文档处理成功:")
        print(f"   - 文档ID: {processed_doc.id}")
        print(f"   - 原始长度: {len(processed_doc.content)} 字符")
        print(f"   - 分段数量: {len(processed_doc.chunks)}")
        print(f"   - 有embedding: {processed_doc.metadata['has_embeddings']}")
        
        # 测试搜索
        if processed_doc.chunks:
            search_results = await processor.search_similar_chunks(
                query="什么是机器学习？",
                document_chunks=processed_doc.chunks,
                top_k=3
            )
            
            print(f"   - 搜索结果: {len(search_results)} 个相关片段")
            for i, (chunk, similarity) in enumerate(search_results):
                print(f"     {i+1}. 相似度: {similarity:.3f} - {chunk.content[:50]}...")
        
        return True
        
    except Exception as e:
        print(f"❌ 文档处理测试失败: {e}")
        return False

async def test_vector_store():
    """测试向量存储功能"""
    print("\n" + "="*50)
    print("🗄️ 测试向量存储功能")
    print("="*50)
    
    try:
        vector_store = get_vector_store()
        processor = get_document_processor()
        
        # 创建测试文档
        test_docs = [
            {
                "content": "SGA公司是一家专注于人工智能技术的创新企业，致力于开发智能知识图谱和问答系统。",
                "filename": "sga_company.txt"
            },
            {
                "content": "知识图谱是一种结构化的知识表示方法，它将现实世界中的实体及其关系以图的形式进行建模。",
                "filename": "knowledge_graph.txt"
            }
        ]
        
        # 处理并添加文档
        for doc_info in test_docs:
            processed_doc = await processor.process_document(
                content=doc_info["content"],
                filename=doc_info["filename"]
            )
            vector_store.add_document(processed_doc)
        
        # 获取统计信息
        stats = vector_store.get_stats()
        print(f"✅ 向量存储测试成功:")
        print(f"   - 总记录数: {stats['total_records']}")
        print(f"   - 总文档数: {stats['total_documents']}")
        
        # 测试搜索
        search_results = await vector_store.search(
            query="SGA公司是做什么的？",
            top_k=3
        )
        
        print(f"   - 搜索结果: {len(search_results)} 个相关记录")
        for i, (record, similarity) in enumerate(search_results):
            print(f"     {i+1}. 相似度: {similarity:.3f} - {record.content[:50]}...")
        
        return True
        
    except Exception as e:
        print(f"❌ 向量存储测试失败: {e}")
        return False

async def test_rag_pipeline():
    """测试完整的RAG流程"""
    print("\n" + "="*50)
    print("🔄 测试完整RAG流程")
    print("="*50)
    
    try:
        llm_client = get_llm_client()
        vector_store = get_vector_store()
        
        # 测试问题
        question = "SGA公司的主要业务是什么？"
        
        # 搜索相关文档
        search_results = await vector_store.search(
            query=question,
            top_k=3
        )
        
        if search_results:
            # 提取上下文
            context_chunks = [record.content for record, _ in search_results]
            
            # 使用RAG生成回答
            response = await llm_client.rag_chat(
                user_question=question,
                context_chunks=context_chunks
            )
            
            print(f"✅ RAG流程测试成功:")
            print(f"   - 问题: {question}")
            print(f"   - 找到 {len(context_chunks)} 个相关文档片段")
            print(f"   - AI回答: {response[:200]}...")
            
            return True
        else:
            print("❌ 未找到相关文档，无法测试RAG")
            return False
            
    except Exception as e:
        print(f"❌ RAG流程测试失败: {e}")
        return False

async def main():
    """主测试函数"""
    print("🚀 开始测试真实LLM和Embedding功能")
    
    results = []
    
    # 测试各个组件
    results.append(await test_llm_functionality())
    results.append(await test_embedding_functionality())
    results.append(await test_document_processing())
    results.append(await test_vector_store())
    results.append(await test_rag_pipeline())
    
    # 总结结果
    print("\n" + "="*50)
    print("📊 测试结果总结")
    print("="*50)
    
    test_names = [
        "DeepSeek LLM",
        "Jina Embedding", 
        "文档处理",
        "向量存储",
        "RAG流程"
    ]
    
    success_count = 0
    for i, (name, result) in enumerate(zip(test_names, results)):
        status = "✅ 成功" if result else "❌ 失败"
        print(f"{i+1}. {name}: {status}")
        if result:
            success_count += 1
    
    print(f"\n总体结果: {success_count}/{len(results)} 项测试通过")
    
    if success_count == len(results):
        print("🎉 所有测试都通过了！系统已准备好进行真实的LLM问答。")
    else:
        print("⚠️ 部分测试失败，请检查配置和网络连接。")
    
    # 清理资源
    try:
        llm_client = get_llm_client()
        await llm_client.close()
        
        embedding_client = get_embedding_client()
        await embedding_client.close()
    except:
        pass

if __name__ == "__main__":
    asyncio.run(main())

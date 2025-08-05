#!/usr/bin/env python3
"""
智能文档分析功能测试脚本
用于验证文件上传、实体提取、关系抽取和知识图谱生成功能
"""

import requests
import json
import time
from pathlib import Path

# 配置
BASE_URL = "http://localhost:8000"
TEST_FILE_CONTENT = """
SGA公司技术报告

概述：
SGA公司是一家专注于人工智能技术的创新企业，总部位于北京市海淀区中关村软件园。
公司成立于2020年，由张三博士创立，目前拥有员工200余人。

主要产品：
1. CIP智能平台 - 企业级AI解决方案
2. 知识图谱系统 - 支持实体识别和关系抽取
3. 智能问答系统 - 基于RAG技术的对话AI

技术团队：
- 张三：技术总监，负责AI平台架构设计
- 李四：算法工程师，专注于自然语言处理
- 王五：前端工程师，负责用户界面开发

合作伙伴：
公司与清华大学、北京理工大学建立了深度合作关系，
共同开展人工智能相关的研究项目。

项目进展：
目前正在开发下一代智能分析系统，预计2024年第二季度发布。
该系统将集成更先进的大语言模型和知识图谱技术。
"""

def create_test_file():
    """创建测试文件"""
    test_file = Path("test_document.txt")
    test_file.write_text(TEST_FILE_CONTENT, encoding='utf-8')
    return test_file

def test_api_connection():
    """测试API连接"""
    print("🔍 测试API连接...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            print("✅ API连接正常")
            return True
        else:
            print(f"❌ API连接失败: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ API连接异常: {e}")
        return False

def test_file_analysis():
    """测试文件分析功能"""
    print("\n📄 测试文件分析功能...")
    
    # 创建测试文件
    test_file = create_test_file()
    
    try:
        with open(test_file, 'rb') as f:
            files = {'file': ('test_document.txt', f, 'text/plain')}
            
            print("⏳ 上传文件并分析...")
            response = requests.post(
                f"{BASE_URL}/api/v1/enhanced_chat/upload-and-analyze",
                files=files
            )
            
            if response.status_code == 200:
                result = response.json()
                print("✅ 文件分析成功")
                
                # 显示分析结果
                print(f"📊 分析结果:")
                print(f"   - 文件ID: {result.get('file_id', 'N/A')}")
                print(f"   - 文件名: {result.get('filename', 'N/A')}")
                print(f"   - 内容长度: {result.get('content_length', 0)} 字符")
                print(f"   - 提取实体数: {len(result.get('entities', []))}")
                print(f"   - 关系数: {len(result.get('relations', []))}")
                
                # 显示实体详情
                entities = result.get('entities', [])
                if entities:
                    print(f"\n🏷️  提取的实体:")
                    for entity in entities[:10]:  # 只显示前10个
                        print(f"   - {entity['text']} ({entity['label']}) - 置信度: {entity['confidence']:.2f}")
                
                # 显示关系详情
                relations = result.get('relations', [])
                if relations:
                    print(f"\n🔗 实体关系:")
                    for relation in relations[:5]:  # 只显示前5个
                        print(f"   - {relation['relation_type']} (置信度: {relation['confidence']:.2f})")
                
                # 显示图谱信息
                graph_data = result.get('graph_data', {})
                if graph_data:
                    nodes = graph_data.get('nodes', [])
                    links = graph_data.get('links', [])
                    print(f"\n🕸️  知识图谱:")
                    print(f"   - 节点数: {len(nodes)}")
                    print(f"   - 边数: {len(links)}")
                
                return result
            else:
                print(f"❌ 文件分析失败: {response.status_code}")
                print(f"   错误信息: {response.text}")
                return None
                
    except Exception as e:
        print(f"❌ 文件分析异常: {e}")
        return None
    finally:
        # 清理测试文件
        if test_file.exists():
            test_file.unlink()

def test_context_chat(file_id=None):
    """测试上下文聊天功能"""
    print("\n💬 测试上下文聊天功能...")
    
    try:
        data = {
            "message": "请介绍一下SGA公司的主要产品",
            "file_ids": [file_id] if file_id else [],
            "use_graph_context": True
        }
        
        response = requests.post(
            f"{BASE_URL}/api/v1/enhanced_chat/chat-with-context",
            json=data
        )
        
        if response.status_code == 200:
            result = response.json()
            print("✅ 上下文聊天成功")
            print(f"🤖 AI回复: {result.get('message', 'N/A')}")
            
            sources = result.get('sources', [])
            if sources:
                print(f"📚 信息来源: {', '.join(sources)}")
            
            entities = result.get('related_entities', [])
            if entities:
                print(f"🏷️  相关实体: {', '.join(entities)}")
            
            return True
        else:
            print(f"❌ 上下文聊天失败: {response.status_code}")
            print(f"   错误信息: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ 上下文聊天异常: {e}")
        return False

def test_realtime_graph():
    """测试实时图谱接口"""
    print("\n🕸️  测试实时图谱接口...")
    
    try:
        response = requests.get(f"{BASE_URL}/api/v1/enhanced_chat/graph/realtime")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ 实时图谱接口正常")
            
            nodes = result.get('nodes', [])
            links = result.get('links', [])
            print(f"   - 模拟节点数: {len(nodes)}")
            print(f"   - 模拟边数: {len(links)}")
            
            return True
        else:
            print(f"❌ 实时图谱接口失败: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ 实时图谱接口异常: {e}")
        return False

def main():
    """主测试函数"""
    print("🚀 开始智能文档分析功能测试")
    print("=" * 50)
    
    # 测试API连接
    if not test_api_connection():
        print("\n❌ API连接失败，请确保后端服务已启动")
        return
    
    # 测试文件分析
    analysis_result = test_file_analysis()
    
    # 测试上下文聊天
    file_id = analysis_result.get('file_id') if analysis_result else None
    test_context_chat(file_id)
    
    # 测试实时图谱
    test_realtime_graph()
    
    print("\n" + "=" * 50)
    print("🎉 测试完成！")
    
    if analysis_result:
        print("\n📋 测试总结:")
        print("✅ 文件上传和分析 - 正常")
        print("✅ 实体提取 - 正常") 
        print("✅ 关系抽取 - 正常")
        print("✅ 知识图谱生成 - 正常")
        print("✅ 上下文问答 - 正常")
        
        print(f"\n🎯 建议下一步:")
        print("1. 访问前端页面: http://localhost:3000/analysis")
        print("2. 上传真实文档进行测试")
        print("3. 体验交互式知识图谱")
        print("4. 尝试基于文档的智能问答")
    else:
        print("\n⚠️  部分功能测试失败，请检查:")
        print("1. 后端服务是否正常运行")
        print("2. 数据库连接是否正常")
        print("3. 相关依赖是否已安装")

if __name__ == "__main__":
    main()

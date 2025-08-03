#!/usr/bin/env python3
"""
SGA-CIP API 测试脚本
"""

import requests
import json
import time

BASE_URL = "http://localhost:8000"

def test_health():
    """测试健康检查"""
    print("🔍 测试健康检查...")
    response = requests.get(f"{BASE_URL}/health")
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    print()

def test_upload_permanent_document():
    """测试永久文档上传"""
    print("📄 测试永久文档上传...")
    
    with open("test_document.txt", "rb") as f:
        files = {"file": ("test_document.txt", f, "text/plain")}
        response = requests.post(f"{BASE_URL}/api/v1/documents/permanent", files=files)
    
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")
    print()
    
    return response.json()

def test_upload_temporary_document():
    """测试临时文档上传"""
    print("📄 测试临时文档上传...")
    
    with open("test_document.txt", "rb") as f:
        files = {"file": ("temp_test.txt", f, "text/plain")}
        response = requests.post(f"{BASE_URL}/api/v1/documents/temporary", files=files)
    
    print(f"状态码: {response.status_code}")
    result = response.json()
    print(f"响应: {result}")
    print()
    
    return result

def test_question_answering(session_id=None):
    """测试问答功能"""
    print("❓ 测试问答功能...")
    
    data = {
        "query": "SGA公司是做什么的？",
        "session_id": session_id,
        "search_limit": 5
    }
    
    response = requests.post(f"{BASE_URL}/api/v1/qa/", json=data)
    print(f"状态码: {response.status_code}")
    result = response.json()
    print(f"问题: {result.get('query', 'N/A')}")
    print(f"答案: {result.get('answer', 'N/A')}")
    print(f"处理时间: {result.get('processing_time', 'N/A')}秒")
    print()
    
    return result

def test_get_permanent_graph():
    """测试获取永久图谱"""
    print("🕸️ 测试获取永久图谱...")
    
    response = requests.get(f"{BASE_URL}/api/v1/graphs/permanent?limit=20")
    print(f"状态码: {response.status_code}")
    result = response.json()
    
    if result.get("status") == "success":
        permanent = result.get("permanent", {})
        print(f"永久图谱节点数: {len(permanent.get('nodes', []))}")
        print(f"永久图谱边数: {len(permanent.get('edges', []))}")
    else:
        print(f"错误: {result}")
    print()
    
    return result

def test_get_combined_graph(session_id):
    """测试获取组合图谱"""
    print("🕸️ 测试获取组合图谱...")
    
    response = requests.get(f"{BASE_URL}/api/v1/graphs/combined/{session_id}?limit=20")
    print(f"状态码: {response.status_code}")
    result = response.json()
    
    if result.get("status") == "success":
        permanent = result.get("permanent", {})
        temporary = result.get("temporary", {})
        print(f"永久图谱节点数: {len(permanent.get('nodes', []))}")
        print(f"永久图谱边数: {len(permanent.get('edges', []))}")
        if temporary:
            print(f"临时图谱节点数: {len(temporary.get('nodes', []))}")
            print(f"临时图谱边数: {len(temporary.get('edges', []))}")
    else:
        print(f"错误: {result}")
    print()
    
    return result

def test_list_sessions():
    """测试获取会话列表"""
    print("📋 测试获取会话列表...")
    
    response = requests.get(f"{BASE_URL}/api/v1/documents/sessions")
    print(f"状态码: {response.status_code}")
    result = response.json()
    print(f"活跃会话数: {result.get('total', 0)}")
    print()
    
    return result

def main():
    """主测试函数"""
    print("🚀 开始 SGA-CIP API 测试")
    print("=" * 50)
    
    try:
        # 1. 健康检查
        test_health()
        
        # 2. 上传永久文档
        permanent_result = test_upload_permanent_document()
        
        # 等待一下让后台处理完成
        print("⏳ 等待永久文档处理...")
        time.sleep(5)
        
        # 3. 上传临时文档
        temp_result = test_upload_temporary_document()
        session_id = temp_result.get("session_id")
        
        # 4. 测试问答（仅永久文档）
        test_question_answering()
        
        # 5. 测试问答（包含临时文档）
        if session_id:
            test_question_answering(session_id)
        
        # 6. 获取永久图谱
        test_get_permanent_graph()
        
        # 7. 获取组合图谱
        if session_id:
            test_get_combined_graph(session_id)
        
        # 8. 获取会话列表
        test_list_sessions()
        
        print("✅ 所有测试完成！")
        
    except Exception as e:
        print(f"❌ 测试过程中出现错误: {e}")

if __name__ == "__main__":
    main()

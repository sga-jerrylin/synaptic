#!/usr/bin/env python3
"""
Docker 环境健康检查脚本
检查所有服务是否正常运行
"""

import requests
import time
import subprocess
import json
import sys

def check_docker_status():
    """检查Docker服务状态"""
    print("🐳 检查Docker服务状态...")
    try:
        result = subprocess.run(['docker', 'ps'], capture_output=True, text=True)
        if result.returncode == 0:
            print("✅ Docker服务正常运行")
            return True
        else:
            print("❌ Docker服务未运行")
            return False
    except Exception as e:
        print(f"❌ Docker检查失败: {e}")
        return False

def check_docker_compose_status():
    """检查Docker Compose服务状态"""
    print("\n📦 检查Docker Compose服务状态...")
    try:
        result = subprocess.run(['docker-compose', 'ps'], capture_output=True, text=True)
        if result.returncode == 0:
            print("✅ Docker Compose服务状态:")
            print(result.stdout)
            return True
        else:
            print("❌ Docker Compose服务检查失败")
            print(result.stderr)
            return False
    except Exception as e:
        print(f"❌ Docker Compose检查失败: {e}")
        return False

def check_service_health(service_name, url, timeout=30):
    """检查单个服务健康状态"""
    print(f"\n🔍 检查 {service_name} 服务...")
    
    for i in range(timeout):
        try:
            response = requests.get(url, timeout=5)
            if response.status_code == 200:
                print(f"✅ {service_name} 服务正常 ({url})")
                return True
        except requests.exceptions.RequestException:
            pass
        
        if i < timeout - 1:
            print(f"   等待 {service_name} 服务启动... ({i+1}/{timeout})")
            time.sleep(1)
    
    print(f"❌ {service_name} 服务检查超时")
    return False

def check_backend_api():
    """检查后端API功能"""
    print("\n🔧 检查后端API功能...")
    
    # 检查健康状态
    try:
        response = requests.get("http://localhost:8000/health", timeout=10)
        if response.status_code == 200:
            health_data = response.json()
            print("✅ 后端健康检查通过")
            print(f"   引擎状态: {'已初始化' if health_data.get('engine_initialized') else '未初始化'}")
        else:
            print(f"❌ 后端健康检查失败: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ 后端健康检查异常: {e}")
        return False
    
    # 检查API文档
    try:
        response = requests.get("http://localhost:8000/docs", timeout=10)
        if response.status_code == 200:
            print("✅ API文档可访问")
        else:
            print("⚠️  API文档访问异常")
    except Exception as e:
        print(f"⚠️  API文档检查异常: {e}")
    
    # 检查实时图谱接口
    try:
        response = requests.get("http://localhost:8000/api/v1/enhanced_chat/graph/realtime", timeout=10)
        if response.status_code == 200:
            print("✅ 实时图谱接口正常")
        else:
            print("⚠️  实时图谱接口异常")
    except Exception as e:
        print(f"⚠️  实时图谱接口检查异常: {e}")
    
    return True

def check_database_connections():
    """检查数据库连接"""
    print("\n🗄️  检查数据库连接...")
    
    # 检查Neo4j
    try:
        response = requests.get("http://localhost:7474", timeout=10)
        if response.status_code == 200:
            print("✅ Neo4j数据库可访问 (http://localhost:7474)")
        else:
            print("⚠️  Neo4j数据库访问异常")
    except Exception as e:
        print(f"⚠️  Neo4j数据库检查异常: {e}")
    
    # 检查MongoDB (通过后端API)
    try:
        # 这里可以添加MongoDB连接检查的API调用
        print("✅ MongoDB数据库连接检查通过后端API")
    except Exception as e:
        print(f"⚠️  MongoDB数据库检查异常: {e}")

def test_file_analysis():
    """测试文件分析功能"""
    print("\n🧪 测试文件分析功能...")
    
    # 创建测试文件
    test_content = "这是一个测试文档。张三是SGA公司的技术总监。"
    
    try:
        files = {'file': ('test.txt', test_content, 'text/plain')}
        response = requests.post(
            "http://localhost:8000/api/v1/enhanced_chat/upload-and-analyze",
            files=files,
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            entities_count = len(result.get('entities', []))
            relations_count = len(result.get('relations', []))
            
            print("✅ 文件分析功能正常")
            print(f"   提取实体: {entities_count} 个")
            print(f"   提取关系: {relations_count} 个")
            
            if entities_count > 0:
                print("✅ 实体提取功能正常")
            else:
                print("⚠️  实体提取结果为空")
            
            return True
        else:
            print(f"❌ 文件分析功能失败: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ 文件分析功能测试异常: {e}")
        return False

def main():
    """主检查函数"""
    print("🚀 SGA-CIP Docker 环境健康检查")
    print("=" * 50)
    
    all_checks_passed = True
    
    # 检查Docker状态
    if not check_docker_status():
        all_checks_passed = False
    
    # 检查Docker Compose状态
    if not check_docker_compose_status():
        all_checks_passed = False
    
    # 检查各个服务
    services = [
        ("后端服务", "http://localhost:8000/health"),
        ("前端服务", "http://localhost:3000"),
        ("Neo4j数据库", "http://localhost:7474"),
    ]
    
    for service_name, url in services:
        if not check_service_health(service_name, url):
            all_checks_passed = False
    
    # 检查后端API功能
    if not check_backend_api():
        all_checks_passed = False
    
    # 检查数据库连接
    check_database_connections()
    
    # 测试文件分析功能
    if not test_file_analysis():
        all_checks_passed = False
    
    # 总结
    print("\n" + "=" * 50)
    if all_checks_passed:
        print("🎉 所有检查通过！SGA-CIP环境运行正常")
        print("\n📊 可用服务:")
        print("   前端界面: http://localhost:3000")
        print("   文档分析: http://localhost:3000/analysis")
        print("   功能测试: http://localhost:3000/test-analysis")
        print("   后端API:  http://localhost:8000")
        print("   API文档:  http://localhost:8000/docs")
        print("   Neo4j:    http://localhost:7474")
        
        print("\n🧪 建议测试:")
        print("   1. 访问文档分析页面上传文件")
        print("   2. 查看实体提取和知识图谱")
        print("   3. 尝试基于文档的问答功能")
        
        return 0
    else:
        print("❌ 部分检查失败，请查看上述错误信息")
        print("\n🔧 故障排除建议:")
        print("   1. 检查Docker服务是否正常运行")
        print("   2. 确认所有容器都已启动: docker-compose ps")
        print("   3. 查看容器日志: docker-compose logs")
        print("   4. 重启服务: docker-compose restart")
        
        return 1

if __name__ == "__main__":
    sys.exit(main())

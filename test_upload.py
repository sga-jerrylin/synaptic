#!/usr/bin/env python3
"""
测试文档上传
"""

import requests

def test_upload():
    url = "http://localhost:8000/api/v1/documents/permanent"
    
    with open("test_document.txt", "rb") as f:
        files = {"file": ("test_document.txt", f, "text/plain")}
        response = requests.post(url, files=files)
    
    print(f"状态码: {response.status_code}")
    print(f"响应: {response.json()}")

if __name__ == "__main__":
    test_upload()
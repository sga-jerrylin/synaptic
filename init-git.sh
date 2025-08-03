#!/bin/bash

echo "🧠 Initializing Synaptic Git Repository..."

# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "🧠 Initial commit: Synaptic - 智能知识图谱可视化平台

✨ Features:
- 🎨 Beautiful D3.js knowledge graph visualization
- 🔍 Interactive node selection and sidebar details  
- 📱 Responsive design with Tailwind CSS
- 🚀 Next.js + React + TypeScript frontend
- ⚡ FastAPI backend with MongoDB + Neo4j
- 🤖 AI-powered knowledge management
- 📊 Real-time graph updates and filtering

🎯 Core Capabilities:
- Knowledge graph construction and visualization
- Document upload and processing
- Intelligent Q&A system
- Node relationship mapping
- Temporary and core node management
- File association and preview

🛠️ Tech Stack:
- Frontend: Next.js, React, TypeScript, D3.js, Tailwind CSS
- Backend: FastAPI, Python
- Database: MongoDB, Neo4j
- Deployment: Docker Compose

🧠 Synaptic - Connecting minds, weaving wisdom"

echo "✅ Git repository initialized successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Create a new repository on GitHub named 'synaptic'"
echo "2. Run: git remote add origin https://github.com/YOUR_USERNAME/synaptic.git"
echo "3. Run: git push -u origin main"
echo ""
echo "🚀 Happy coding with Synaptic!"

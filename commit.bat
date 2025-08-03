@echo off
cd /d "%~dp0"
git init
git add .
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

echo Git repository initialized and first commit created!
pause

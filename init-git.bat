@echo off
chcp 65001 >nul
echo 🧠 Initializing Synaptic Git Repository...
echo.

REM Initialize git repository
git init

REM Add all files
git add .

REM Create initial commit with simple message
git commit -m "🧠 Initial commit: Synaptic - 智能知识图谱可视化平台"

echo.
echo ✅ Git repository initialized successfully!
echo.
echo 📋 Next steps:
echo 1. Create a new repository on GitHub named 'synaptic'
echo 2. Run: git remote add origin https://github.com/sga-jerrylin/synaptic.git
echo 3. Run: git push -u origin main
echo.
echo 🚀 Happy coding with Synaptic!
echo.
pause

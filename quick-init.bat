@echo off
echo Initializing Synaptic Git Repository...
echo.

git init
git add .
git commit -m "Initial commit: Synaptic - Knowledge Graph Platform"

echo.
echo Git repository initialized successfully!
echo.
echo Next steps:
echo 1. Create repository on GitHub named 'synaptic'
echo 2. Run: git remote add origin https://github.com/sga-jerrylin/synaptic.git
echo 3. Run: git push -u origin main
echo.
pause

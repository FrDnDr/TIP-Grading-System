# TIP Grading System - All-in-One Start Script

Write-Host "🚀 Starting TIP Grading System..." -ForegroundColor Cyan

# 1. Start the Backend (FastAPI) in a new window
Write-Host "📦 Launching Backend on http://localhost:8000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; python main.py"

# 2. Start the Frontend (Next.js) in a new window
Write-Host "💻 Launching Frontend on http://localhost:3000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host "✅ Both servers are launching! Check the new windows for status." -ForegroundColor Cyan

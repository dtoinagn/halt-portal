@echo off
echo Starting Trading Halt Portal Frontend...
cd frontend
if not exist node_modules (
    echo Installing dependencies...
    npm install
)
npm start
pause
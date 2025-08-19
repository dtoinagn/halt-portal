#!/bin/bash
echo "Starting Trading Halt Portal Frontend..."
cd frontend
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi
npm start
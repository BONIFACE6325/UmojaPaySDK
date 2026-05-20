#!/bin/bash

echo ""
echo "🚀 Starting UmojaPay Infrastructure..."
echo "-------------------------------------------------------"

# 1. Stop and remove only this project's containers (safe cleanup)
echo "🧹 Cleaning up old project containers..."
sudo docker-compose down --remove-orphans > /dev/null 2>&1
sudo docker rm -f tzpaylibrary_frontend_v2_1 tzpaylibrary_backend_v2_1 tzpaylibrary_ngrok_1 > /dev/null 2>&1

# 2. Start all services fresh
echo "📦 Launching all services..."
sudo docker-compose up -d

echo ""
echo "✅ SUCCESS! Your project is now running."
echo "-------------------------------------------------------"
echo "🌐 Developer Portal: http://localhost:5174"
echo "🔌 Backend API:      http://localhost:4001"
echo "-------------------------------------------------------"
echo ""

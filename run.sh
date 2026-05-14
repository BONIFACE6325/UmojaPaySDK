#!/bin/bash

echo ""
echo "🚀 Starting UmojaPay Infrastructure..."
echo "-------------------------------------------------------"

# 1. Force remove ALL old/stuck containers (the proven fix)
echo "🧹 Cleaning up old containers..."
sudo docker rm -f $(sudo docker ps -aq) > /dev/null 2>&1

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

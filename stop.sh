#!/bin/bash

echo ""
echo "🛑 Force Stopping UmojaPay Infrastructure..."
echo "-------------------------------------------------------"

# 1. Try normal stop
if ! sudo docker-compose down --remove-orphans; then
    echo "⚠️ Docker permission error detected! Applying AppArmor & Docker service fixes..."
    sudo aa-remove-unknown >/dev/null 2>&1
    sudo systemctl daemon-reload >/dev/null 2>&1
    sudo systemctl restart docker >/dev/null 2>&1
    sleep 2
    # Retry stopping
    sudo docker-compose down --remove-orphans
fi

# 2. If containers still exist, force remove them
echo "🧹 Cleaning up any stuck containers..."
if ! sudo docker rm -f tzpaylibrary_frontend_v2_1 tzpaylibrary_backend_v2_1 tzpaylibrary_ngrok_1 2>/dev/null; then
    echo "⚠️ Force-removing failed. Retrying after Docker service restart..."
    sudo aa-remove-unknown >/dev/null 2>&1
    sudo systemctl restart docker >/dev/null 2>&1
    sleep 2
    sudo docker rm -f tzpaylibrary_frontend_v2_1 tzpaylibrary_backend_v2_1 tzpaylibrary_ngrok_1 2>/dev/null
fi

# 3. Cleanup networks
sudo docker network prune -f

echo ""
echo "✅ Infrastructure cleaned successfully."
echo "-------------------------------------------------------"

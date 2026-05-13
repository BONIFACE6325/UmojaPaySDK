# UmojaPay SDK & Developer Portal

This project is a modular payment SDK and developer portal for Tanzanian payment gateways (M-Pesa, TigoPesa, AirtelMoney, ClickPesa, etc.).

## 🚀 Dockerized Development Environment

The project is fully dockerized for easy setup. It includes a backend service, a frontend developer portal, and an integrated Ngrok tunnel for testing webhooks.

### Quick Start

1. **Configure Environment Variables**
   Ensure you have a `.env` file in the root directory with your Ngrok token:
   ```env
   NGROK_AUTHTOKEN=your_ngrok_token_here
   ```

2. **Start the Services**
   ```bash
   docker-compose up -d --build
   ```

### 🛠 Service Access

| Service | Host URL | Container URL |
|---------|----------|---------------|
| **Developer Portal** | [http://localhost:5174](http://localhost:5174) | Port 5173 |
| **Platform Backend** | [http://localhost:4001](http://localhost:4001) | Port 4000 |
| **Backend Health** | [http://localhost:4001/health](http://localhost:4001/health) | - |

> **Note:** Due to a common issue with Snap Docker on Linux where containers can become "stuck" (Permission Denied to kill), we are currently using ports **4001** and **5174** to avoid conflicts.

### 📁 Project Structure

- `platform-backend/`: Node.js/Express API with SQLite persistence.
- `developer-portal/`: Vite/React-based management dashboard.
- `sdk-js/`: Shared JavaScript/TypeScript SDK used by the backend.
- `sdk-php/`, `sdk-py/`, `sdk-java/`: Language-specific SDK libraries.

## 🛠 Troubleshooting

### Stuck Containers (Permission Denied)
If you encounter errors saying `cannot kill container: permission denied`, your Docker daemon (especially Snap-based) might have locked the old containers. 
To resolve this:
1. Restart your Docker service: `sudo snap restart docker` (if using snap) or `sudo systemctl restart docker`.
2. Or simply reboot your machine.

### TypeScript Errors
The backend uses `TS_NODE_TRANSPILE_ONLY=true` and `strict: false` in `tsconfig.json` to ensure smooth development across the shared SDK mounts.

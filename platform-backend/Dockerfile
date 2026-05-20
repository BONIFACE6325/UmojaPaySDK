FROM node:22-slim

WORKDIR /app

# 1. Install system essentials (Debian equivalent of Alpine packages)
RUN apt-get update && apt-get install -y psmisc && rm -rf /var/lib/apt/lists/*

# 2. Copy source code (dependencies are run from host volume in dev)
COPY . .

EXPOSE 4000

# Use npx to avoid binary path issues
CMD ["npx", "ts-node-dev", "--poll", "--respawn", "--transpile-only", "src/server.ts"]

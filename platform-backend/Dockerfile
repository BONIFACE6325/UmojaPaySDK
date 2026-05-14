FROM node:22-alpine

WORKDIR /app

# 1. Install system essentials
RUN apk add --no-cache psmisc

# 2. Copy and install dependencies INSIDE the container
COPY package*.json ./
RUN npm install

# 3. Copy source code
COPY . .

EXPOSE 4000

# Use npx to avoid binary path issues
CMD ["npx", "ts-node-dev", "--poll", "--respawn", "--transpile-only", "src/server.ts"]

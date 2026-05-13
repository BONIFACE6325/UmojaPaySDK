# 1. Tumia Node.js image ya kisasa (LTS)
FROM node:22-alpine

# 2. Tengeneza folder la mradi ndani ya container
WORKDIR /app

# 3. Copy package.json na package-lock.json kwanza (optimization)
COPY package*.json ./

# 4. Install dependencies (Ongeza timeout kwa ajili ya network ya VPN)
RUN apk add --no-cache psmisc && \
    npm config set fetch-retries 5 && \
    npm config set fetch-retry-mintimeout 20000 && \
    npm config set fetch-retry-maxtimeout 120000 && \
    npm install

# 5. Copy kodi zingine zote
COPY . .

# 6. Expose port ambayo backend inatumia
EXPOSE 4000

# 7. Amri ya kuwasha mradi (inatumia nodemon kwa ajili ya dev mode)
CMD ["npm", "run", "dev"]

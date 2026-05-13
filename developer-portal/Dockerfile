# 1. Tumia Node.js image ya kisasa (LTS)
FROM node:22-alpine

# 2. Tengeneza folder la mradi ndani ya container
WORKDIR /app

# 3. Copy package.json na package-lock.json
COPY package*.json ./

# 4. Install dependencies
RUN npm install

# 5. Copy kodi zingine zote
COPY . .

# 6. Expose port ya Vite
EXPOSE 5173

# 7. Amri ya kuwasha Vite ikiwa na --host ili iweze kuonekana nje ya container
CMD ["npm", "run", "dev", "--", "--host"]

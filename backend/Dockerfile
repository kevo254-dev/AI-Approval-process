FROM node:18-slim
WORKDIR /app

# install dependencies as non-root user later
COPY package*.json ./
RUN npm ci --production

# copy source
COPY . .

# Create uploads dir (runtime)
RUN mkdir -p uploads && chown -R node:node /app

# run as non-root
USER node

EXPOSE 5000
CMD ["node", "src/server.js"]

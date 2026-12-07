FROM node:20-alpine

WORKDIR /app

# Install server dependencies
COPY server/package*.json ./server/
RUN npm install --prefix server --omit=dev

# Install client dependencies and build frontend
COPY client/package*.json ./client/
RUN npm install --prefix client
COPY client ./client
RUN npm run build --prefix client

# Copy server source
COPY server ./server

ENV NODE_ENV=production
ENV PORT=7860

EXPOSE 7860

CMD ["node", "server/server.js"]

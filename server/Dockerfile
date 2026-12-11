# Debian slim (glibc) so bcrypt's prebuilt native binary works without a compiler.
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production

# Install dependencies first: this layer is cached until package*.json changes.
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src
USER node
EXPOSE 4000
CMD ["node", "src/server.js"]

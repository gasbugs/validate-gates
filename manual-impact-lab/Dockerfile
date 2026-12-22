FROM node:22.24.0-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY server.mjs request.mjs ./
USER node
ENTRYPOINT ["node", "server.mjs"]

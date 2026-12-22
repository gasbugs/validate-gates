FROM node:22.24.0-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY app.mjs ./
USER node
ENTRYPOINT ["node", "/app/app.mjs"]

# Not used right now (render.yaml runs plain Node). Server image for the
# website version with Chromium installed, so the hidden
# browser works (needed for Culturalyst and other pages behind bot checks).
# To use it, set runtime: docker in render.yaml. The local tool (npm start) doesn't use it.
FROM node:20-bookworm-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends chromium fonts-liberation ca-certificates \
 && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production \
    CHROME_PATH=/usr/bin/chromium \
    CHROME_IN_CONTAINER=true

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .

CMD ["node", "server.js"]
